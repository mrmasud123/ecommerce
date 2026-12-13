import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { AdminOrder, AdminOrderDetail, CustomerOrder, OrderStatus, OrderStatusCounts, Paginated, PlacedOrder } from '@ecommerce/types';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { OrderStatusDto, OrderUpdateDto } from './admin-order.dto.js';
import { canChangeStatus, givesStockBack, nextStatuses } from './order-status-rules.js';
import type { PlaceOrderDto } from './place-order.dto.js';

// Delivery charges in BDT. Keep these the same as `delivery` in apps/web/src/lib/site.ts.
const DELIVERY_INSIDE_DHAKA = 60;
const DELIVERY_OUTSIDE_DHAKA = 120;

const FIRST_ORDER_NUMBER = 100001; // order numbers look like AE-100001

export function deliveryCharge(district: string) {
  return district.trim().toLowerCase() === 'dhaka' ? DELIVERY_INSIDE_DHAKA : DELIVERY_OUTSIDE_DHAKA;
}

// "AE-100041" → "AE-100042"; the first order is AE-100001
export function nextOrderNumber(last: string | undefined) {
  const n = Number(last?.replace(/^AE-/, ''));
  return `AE-${Number.isInteger(n) && n >= FIRST_ORDER_NUMBER ? n + 1 : FIRST_ORDER_NUMBER}`;
}

export const ORDER_STATUSES: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED'];

export type AdminOrderListQuery = { page: number; limit: number; q?: string; status?: OrderStatus };

// What one row of the admin list needs: the order plus the quantities of its items
const listSelect = {
  id: true,
  orderNumber: true,
  customerName: true,
  customerPhone: true,
  customerEmail: true,
  userId: true,
  status: true,
  paymentStatus: true,
  paymentMethod: true,
  grandTotal: true,
  shippingDistrict: true,
  createdAt: true,
  items: { select: { quantity: true } },
} satisfies Prisma.OrderSelect;
type ListRow = Prisma.OrderGetPayload<{ select: typeof listSelect }>;

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Admin panel ───

  // Newest orders first. q matches the order number, customer name or phone.
  async listAdmin(query: AdminOrderListQuery): Promise<Paginated<AdminOrder>> {
    const q = query.q?.trim();
    const where: Prisma.OrderWhereInput = {
      ...(query.status && { status: query.status }),
      ...(q && {
        OR: [
          { orderNumber: { contains: q, mode: 'insensitive' } },
          { customerName: { contains: q, mode: 'insensitive' } },
          { customerPhone: { contains: q.replace(/[\s-]/g, '') } },
        ],
      }),
    };
    const page = Math.max(1, query.page);
    const limit = Math.min(Math.max(1, query.limit), 100);
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        select: listSelect,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.order.count({ where }),
    ]);
    return { items: rows.map(toAdminOrder), total, page, limit };
  }

  // How many orders are in each status (for the tabs above the admin list)
  async statusCounts(): Promise<OrderStatusCounts> {
    const groups = await this.prisma.order.groupBy({ by: ['status'], _count: { _all: true } });
    const counts = { ALL: 0 } as OrderStatusCounts;
    for (const status of ORDER_STATUSES) counts[status] = 0;
    for (const g of groups) {
      counts[g.status] = g._count._all;
      counts.ALL += g._count._all;
    }
    return counts;
  }

  async findAdmin(id: string): Promise<AdminOrderDetail> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: { include: { vendorOrder: { select: { vendor: { select: { shopName: true } } } } }, orderBy: { createdAt: 'asc' } },
        statusHistory: { include: { changedBy: { select: { name: true } } }, orderBy: { createdAt: 'asc' } },
        vendorOrders: { select: { courier: true, trackingNumber: true }, take: 1 },
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    const delivery = order.vendorOrders[0];

    return {
      ...toAdminOrder(order),
      subtotal: order.subtotal.toNumber(),
      discountTotal: order.discountTotal.toNumber(),
      shippingTotal: order.shippingTotal.toNumber(),
      shipping: {
        name: order.shippingName,
        phone: order.shippingPhone,
        address: [order.shippingLine1, order.shippingLine2].filter(Boolean).join(', '),
        area: order.shippingArea,
        district: order.shippingDistrict,
        division: order.shippingDivision ?? undefined,
      },
      customerNote: order.customerNote ?? undefined,
      adminNote: order.adminNote ?? undefined,
      items: order.items.map((item) => ({
        id: item.id,
        productId: item.productId ?? undefined,
        productName: item.productName,
        variantTitle: item.variantTitle,
        sku: item.sku,
        imageUrl: item.imageUrl ?? undefined,
        unitPrice: item.unitPrice.toNumber(),
        quantity: item.quantity,
        lineTotal: item.lineTotal.toNumber(),
        vendorName: item.vendorOrder.vendor.shopName,
      })),
      history: order.statusHistory.map((h) => ({
        status: h.status,
        note: h.note ?? undefined,
        changedBy: h.changedBy?.name,
        createdAt: h.createdAt.toISOString(),
      })),
      courier: delivery?.courier ?? undefined,
      trackingNumber: delivery?.trackingNumber ?? undefined,
      cancelReason: order.cancelReason ?? undefined,
      updatedAt: order.updatedAt.toISOString(),
    };
  }

  // Move an order to a new status (see order-status-rules.ts for what's allowed).
  // Cancelling or returning puts the items back in stock.
  async setStatus(id: string, dto: OrderStatusDto, actorId: string): Promise<AdminOrderDetail> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: { select: { productId: true, variantId: true, quantity: true } } },
    });
    if (!order) throw new NotFoundException('Order not found');

    const from = order.status;
    const to = dto.status;
    if (!canChangeStatus(from, to)) {
      throw new BadRequestException(`A ${label(from)} order can't be changed to ${label(to)}`);
    }

    const now = new Date();
    // Cash on delivery is paid when the courier hands the parcel over
    const paidOnDelivery = to === 'DELIVERED' && order.paymentMethod === 'CASH_ON_DELIVERY' && order.paymentStatus === 'UNPAID';

    await this.prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id },
        data: {
          status: to,
          ...(to === 'CANCELLED' && { cancelledAt: now, cancelReason: dto.note ?? null }),
          ...(to === 'DELIVERED' && { deliveredAt: now }),
          ...(paidOnDelivery && { paymentStatus: 'PAID' }),
        },
      });

      // Each shop's part of the order follows the main status
      await tx.vendorOrder.updateMany({ where: { orderId: id }, data: { status: VENDOR_STATUS[to] } });
      if (to === 'SHIPPED' || to === 'DELIVERED') {
        await tx.vendorOrder.updateMany({ where: { orderId: id, shippedAt: null }, data: { shippedAt: now } });
      }
      if (to === 'DELIVERED') {
        await tx.vendorOrder.updateMany({ where: { orderId: id }, data: { deliveredAt: now } });
      }

      if (paidOnDelivery) {
        await tx.payment.updateMany({ where: { orderId: id, status: 'PENDING' }, data: { status: 'SUCCEEDED', paidAt: now } });
      }

      await tx.orderStatusHistory.create({ data: { orderId: id, status: to, note: dto.note ?? null, changedById: actorId } });

      for (const item of order.items) {
        // Put the items back on the shelf
        if (givesStockBack(to) && item.variantId) {
          const variant = await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
            select: { stock: true },
          });
          await tx.stockMovement.create({
            data: {
              variantId: item.variantId,
              change: item.quantity,
              stockAfter: variant.stock,
              reason: to === 'CANCELLED' ? 'ORDER_CANCELLED' : 'RETURN',
              orderId: id,
              createdById: actorId,
            },
          });
        }
        // "Sold" counts delivered items, so best sellers are real sales
        if (item.productId && to === 'DELIVERED') {
          await tx.product.update({ where: { id: item.productId }, data: { soldCount: { increment: item.quantity } } });
        }
        if (item.productId && to === 'RETURNED' && from === 'DELIVERED') {
          await tx.product.update({ where: { id: item.productId }, data: { soldCount: { decrement: item.quantity } } });
        }
      }

      await tx.auditLog.create({
        data: { actorId, action: 'order.status', entityType: 'order', entityId: id, changes: { from, to, note: dto.note ?? null } },
      });
    });

    return this.findAdmin(id);
  }

  // Correct an order's details after checkout: contact, delivery address and charge,
  // payment status, courier and the admin's own note. The items stay as they are.
  async update(id: string, dto: OrderUpdateDto, actorId: string): Promise<AdminOrderDetail> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      select: { subtotal: true, discountTotal: true, paymentStatus: true },
    });
    if (!order) throw new NotFoundException('Order not found');

    const grandTotal = order.subtotal.sub(order.discountTotal).add(dto.shippingTotal);

    await this.prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id },
        data: {
          customerName: dto.customerName,
          customerPhone: dto.customerPhone,
          customerEmail: dto.customerEmail ?? null,
          shippingName: dto.shippingName,
          shippingPhone: dto.shippingPhone,
          shippingLine1: dto.address,
          shippingLine2: null,
          shippingArea: dto.area,
          shippingCity: dto.district,
          shippingDistrict: dto.district,
          shippingDivision: dto.division ?? null,
          shippingTotal: dto.shippingTotal,
          grandTotal,
          paymentStatus: dto.paymentStatus,
          adminNote: dto.adminNote ?? null,
        },
      });

      // Courier and tracking number are kept on each shop's part of the order
      await tx.vendorOrder.updateMany({
        where: { orderId: id },
        data: { courier: dto.courier ?? null, trackingNumber: dto.trackingNumber ?? null },
      });

      // Keep the payment record in step when the admin marks the order paid
      if (dto.paymentStatus === 'PAID' && order.paymentStatus !== 'PAID') {
        await tx.payment.updateMany({ where: { orderId: id, status: 'PENDING' }, data: { status: 'SUCCEEDED', paidAt: new Date(), amount: grandTotal } });
      } else {
        await tx.payment.updateMany({ where: { orderId: id, status: 'PENDING' }, data: { amount: grandTotal } });
      }

      await tx.auditLog.create({
        data: {
          actorId,
          action: 'order.update',
          entityType: 'order',
          entityId: id,
          changes: { shippingTotal: dto.shippingTotal, paymentStatus: dto.paymentStatus, district: dto.district },
        },
      });
    });

    return this.findAdmin(id);
  }

  // ─── My account ───

  // The logged-in customer's own orders, newest first (the latest 50)
  async listMine(userId: string): Promise<CustomerOrder[]> {
    const orders = await this.prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        items: {
          orderBy: { createdAt: 'asc' },
          include: { product: { select: { slug: true, category: { select: { slug: true } } } } },
        },
        vendorOrders: { select: { courier: true, trackingNumber: true }, take: 1 },
      },
    });

    return orders.map((order) => ({
      orderNumber: order.orderNumber,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      items: order.items.map((item) => ({
        productSlug: item.product?.slug,
        categorySlug: item.product?.category.slug,
        name: item.variantTitle ? `${item.productName} (${item.variantTitle})` : item.productName,
        imageUrl: item.imageUrl ?? undefined,
        quantity: item.quantity,
        unitPrice: item.unitPrice.toNumber(),
      })),
      subtotal: order.subtotal.toNumber(),
      discountTotal: order.discountTotal.toNumber(),
      deliveryCharge: order.shippingTotal.toNumber(),
      total: order.grandTotal.toNumber(),
      address: [order.shippingLine1, order.shippingLine2, order.shippingArea, order.shippingDistrict].filter(Boolean).join(', '),
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      courier: order.vendorOrders[0]?.courier ?? undefined,
      trackingNumber: order.vendorOrders[0]?.trackingNumber ?? undefined,
    }));
  }

  // ─── Checkout ───

  // Places an order from the checkout. userId is set when the customer is logged in,
  // and null for a guest. Prices and stock come from the database, never from the browser.
  async place(dto: PlaceOrderDto, userId: string | null, ipAddress?: string): Promise<PlacedOrder> {
    // The same product twice in the cart counts as one line
    const quantities = new Map<string, number>();
    for (const item of dto.items) {
      quantities.set(item.slug, (quantities.get(item.slug) ?? 0) + item.qty);
    }

    // Two customers can get the same next number at the same moment: try again with a fresh one.
    for (let attempt = 1; ; attempt++) {
      try {
        return await this.prisma.$transaction((tx) => this.create(tx, dto, quantities, userId, ipAddress));
      } catch (err) {
        const numberTaken = err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002';
        if (!numberTaken || attempt === 3) throw err;
      }
    }
  }

  private async create(
    tx: Prisma.TransactionClient,
    dto: PlaceOrderDto,
    quantities: Map<string, number>,
    userId: string | null,
    ipAddress?: string,
  ): Promise<PlacedOrder> {
    // ─── Load the products, each with the variant we sell ───
    const products = await tx.product.findMany({
      where: { slug: { in: [...quantities.keys()] }, status: 'ACTIVE' },
      include: {
        vendor: { select: { commissionRate: true } },
        category: { select: { commissionRate: true } },
        variants: { where: { isActive: true }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }], take: 1 },
      },
    });

    const lines = [...quantities].map(([slug, qty]) => {
      const product = products.find((p) => p.slug === slug);
      const variant = product?.variants[0];
      if (!product || !variant) {
        throw new BadRequestException('A product in your cart is no longer available. Please remove it and try again.');
      }
      if (variant.stock < qty) {
        throw new ConflictException(
          variant.stock > 0
            ? `Only ${variant.stock} of “${product.name}” left in stock. Please lower the quantity.`
            : `“${product.name}” is out of stock. Please remove it from your cart.`,
        );
      }
      // A category's commission wins over the vendor's own rate
      const commissionRate = product.category.commissionRate ?? product.vendor.commissionRate;
      return { product, variant, qty, lineTotal: variant.price.mul(qty), commissionRate };
    });

    // ─── Totals ───
    const subtotal = lines.reduce((sum, l) => sum.add(l.lineTotal), new Prisma.Decimal(0));
    const shipping = deliveryCharge(dto.district);
    const grandTotal = subtotal.add(shipping);

    // ─── Order ───
    const last = await tx.order.findFirst({ orderBy: { createdAt: 'desc' }, select: { orderNumber: true } });
    const order = await tx.order.create({
      data: {
        orderNumber: nextOrderNumber(last?.orderNumber),
        userId,
        customerName: dto.name,
        customerEmail: dto.email ?? null,
        customerPhone: dto.phone,
        paymentMethod: dto.paymentMethod,
        subtotal,
        shippingTotal: shipping,
        grandTotal,
        shippingName: dto.name,
        shippingPhone: dto.phone,
        shippingLine1: dto.address,
        shippingArea: dto.area ?? dto.district,
        shippingCity: dto.district,
        shippingDistrict: dto.district,
        shippingDivision: dto.division,
        customerNote: dto.note ?? null,
        ipAddress: ipAddress ?? null,
        statusHistory: { create: { status: 'PENDING', note: userId ? 'Placed by customer' : 'Placed as guest', changedById: userId } },
        payments: { create: { method: dto.paymentMethod, provider: 'courier', amount: grandTotal } },
      },
    });

    // ─── One vendor order per shop, with its items ───
    const vendorIds = [...new Set(lines.map((l) => l.product.vendorId))];
    for (const vendorId of vendorIds) {
      const vendorLines = lines.filter((l) => l.product.vendorId === vendorId);
      const vendorSubtotal = vendorLines.reduce((sum, l) => sum.add(l.lineTotal), new Prisma.Decimal(0));
      const commission = vendorLines.reduce((sum, l) => sum.add(l.lineTotal.mul(l.commissionRate).div(100)), new Prisma.Decimal(0));

      const vendorOrder = await tx.vendorOrder.create({
        data: {
          orderId: order.id,
          vendorId,
          subtotal: vendorSubtotal,
          commissionAmount: commission.toDecimalPlaces(2),
          vendorEarning: vendorSubtotal.sub(commission).toDecimalPlaces(2),
        },
      });

      for (const { product, variant, qty, lineTotal, commissionRate } of vendorLines) {
        await tx.orderItem.create({
          data: {
            orderId: order.id,
            vendorOrderId: vendorOrder.id,
            productId: product.id,
            variantId: variant.id,
            productName: product.name,
            variantTitle: variant.title,
            sku: variant.sku,
            imageUrl: product.imageUrl,
            unitPrice: variant.price,
            oldUnitPrice: variant.oldPrice,
            quantity: qty,
            lineTotal,
            commissionRate,
          },
        });
      }
    }

    // ─── Take the items out of stock ───
    for (const { product, variant, qty } of lines) {
      // Only if there is still enough: another order may have taken it a moment ago
      const taken = await tx.productVariant.updateMany({
        where: { id: variant.id, stock: { gte: qty } },
        data: { stock: { decrement: qty } },
      });
      if (taken.count === 0) {
        throw new ConflictException(`“${product.name}” just sold out. Please update your cart and try again.`);
      }
      await tx.stockMovement.create({
        data: { variantId: variant.id, change: -qty, stockAfter: variant.stock - qty, reason: 'ORDER', orderId: order.id },
      });
    }

    return {
      orderNumber: order.orderNumber,
      name: order.customerName,
      phone: order.customerPhone,
      subtotal: subtotal.toNumber(),
      deliveryCharge: shipping,
      total: grandTotal.toNumber(),
      paymentMethod: 'Cash on Delivery',
    };
  }
}

// Each shop's part of an order follows the main status
const VENDOR_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'PACKED',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
  RETURNED: 'RETURNED',
} as const satisfies Record<OrderStatus, string>;

// "PENDING" → "pending", for messages
const label = (status: OrderStatus) => status.toLowerCase();

function toAdminOrder(row: ListRow): AdminOrder {
  return {
    id: row.id,
    orderNumber: row.orderNumber,
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    customerEmail: row.customerEmail ?? undefined,
    userId: row.userId ?? undefined,
    status: row.status,
    paymentStatus: row.paymentStatus,
    paymentMethod: row.paymentMethod,
    grandTotal: row.grandTotal.toNumber(),
    itemCount: row.items.reduce((n, item) => n + item.quantity, 0),
    district: row.shippingDistrict,
    nextStatuses: nextStatuses(row.status),
    createdAt: row.createdAt.toISOString(),
  };
}
