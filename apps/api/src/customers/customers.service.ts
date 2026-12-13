import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type {
  AdminCustomer,
  AdminCustomerDetail,
  CustomerStatus,
  CustomerStatusCounts,
  Paginated,
} from '@ecommerce/types';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashPassword } from '../auth/password.js';
import { adminCustomerOrderBy } from './admin-sort.js';
import type { CustomerInputDto, CustomerStatusDto } from './customer-input.dto.js';

// Customers are users with the CUSTOMER role. Admins and vendors never show up here,
// and every route answers 404 for their ids.

export type AdminCustomerListQuery = {
  page: number;
  limit: number;
  q?: string;
  status?: CustomerStatus;
  sort?: string; // one of ADMIN_CUSTOMER_SORTS; anything else means newest first
  order?: string; // "asc" | "desc"
};

// Orders that count towards "total spent"
const SPENDING: Prisma.OrderWhereInput = { status: { notIn: ['CANCELLED', 'RETURNED'] } };

const rowSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  avatarUrl: true,
  status: true,
  emailVerifiedAt: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;
type Row = Prisma.UserGetPayload<{ select: typeof rowSelect }>;

type OrderStats = { orderCount: number; totalSpent: number; lastOrderAt?: string };
const NO_ORDERS: OrderStats = { orderCount: 0, totalSpent: 0 };

const page = (n: number) => Math.max(1, n);
const limit = (n: number) => Math.min(Math.max(1, n), 100);

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async listAdmin(query: AdminCustomerListQuery): Promise<Paginated<AdminCustomer>> {
    const q = query.q?.trim();
    const where: Prisma.UserWhereInput = {
      role: 'CUSTOMER',
      ...(query.status && { status: query.status }),
      ...(q && {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { email: { contains: q, mode: 'insensitive' } },
          { phone: { contains: q.replace(/[\s-]/g, '') } },
        ],
      }),
    };
    const p = page(query.page);
    const l = limit(query.limit);
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        select: rowSelect,
        orderBy: adminCustomerOrderBy(query.sort, query.order),
        skip: (p - 1) * l,
        take: l,
      }),
      this.prisma.user.count({ where }),
    ]);
    const stats = await this.orderStats(rows.map((r) => r.id));
    return { items: rows.map((r) => toCustomer(r, stats.get(r.id) ?? NO_ORDERS)), total, page: p, limit: l };
  }

  // How many customers are in each status (for the tabs above the admin table)
  async statusCounts(): Promise<CustomerStatusCounts> {
    const groups = await this.prisma.user.groupBy({
      by: ['status'],
      where: { role: 'CUSTOMER' },
      _count: { _all: true },
    });
    const counts: CustomerStatusCounts = { ALL: 0, ACTIVE: 0, BLOCKED: 0 };
    for (const g of groups) {
      counts[g.status] = g._count._all;
      counts.ALL += g._count._all;
    }
    return counts;
  }

  async findAdmin(id: string): Promise<AdminCustomerDetail> {
    const user = await this.prisma.user.findFirst({
      where: { id, role: 'CUSTOMER' },
      select: {
        ...rowSelect,
        dateOfBirth: true,
        bio: true,
        passwordHash: true,
        addresses: { orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }] },
        orders: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true,
            orderNumber: true,
            status: true,
            paymentStatus: true,
            grandTotal: true,
            createdAt: true,
            _count: { select: { items: true } },
          },
        },
        walletTransactions: { orderBy: { createdAt: 'desc' }, take: 1, select: { balanceAfter: true } },
        rewardPoints: { orderBy: { createdAt: 'desc' }, take: 1, select: { balanceAfter: true } },
        _count: { select: { reviews: true } },
      },
    });
    if (!user) throw new NotFoundException('Customer not found');
    const stats = (await this.orderStats([id])).get(id) ?? NO_ORDERS;

    return {
      ...toCustomer(user, stats),
      dateOfBirth: user.dateOfBirth?.toISOString().slice(0, 10),
      bio: user.bio ?? undefined,
      hasPassword: Boolean(user.passwordHash),
      walletBalance: user.walletTransactions[0]?.balanceAfter.toNumber() ?? 0,
      rewardPoints: user.rewardPoints[0]?.balanceAfter ?? 0,
      reviewCount: user._count.reviews,
      addresses: user.addresses.map((a) => ({
        id: a.id,
        label: a.label ?? undefined,
        recipientName: a.recipientName,
        phone: a.phone,
        line1: a.line1,
        line2: a.line2 ?? undefined,
        area: a.area,
        city: a.city,
        district: a.district,
        division: a.division ?? undefined,
        postalCode: a.postalCode ?? undefined,
        isDefault: a.isDefault,
      })),
      recentOrders: user.orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        paymentStatus: o.paymentStatus,
        grandTotal: o.grandTotal.toNumber(),
        itemCount: o._count.items,
        createdAt: o.createdAt.toISOString(),
      })),
    };
  }

  async create(dto: CustomerInputDto, actorId: string): Promise<AdminCustomerDetail> {
    if (!dto.password) throw new BadRequestException('Set a password for the new customer');
    const phone = normalizePhone(dto.phone);
    await this.checkUnique(dto.email, phone, null);
    const passwordHash = await hashPassword(dto.password);

    const id = await this.saving(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: dto.name,
          email: dto.email,
          phone,
          passwordHash,
          role: 'CUSTOMER',
          status: dto.status ?? 'ACTIVE',
          dateOfBirth: toDate(dto.dateOfBirth),
          bio: dto.bio ?? null,
        },
        select: { id: true },
      });
      await audit(tx, actorId, 'customer.create', user.id, { name: dto.name, email: dto.email });
      return user.id;
    });
    return this.findAdmin(id);
  }

  // The whole form. A password is changed only when one is given.
  async update(id: string, dto: CustomerInputDto, actorId: string): Promise<AdminCustomerDetail> {
    await this.mustExist(id);
    const phone = dto.phone === undefined ? undefined : normalizePhone(dto.phone);
    await this.checkUnique(dto.email, phone ?? null, id);
    const passwordHash = dto.password ? await hashPassword(dto.password) : undefined;

    await this.saving(async (tx) => {
      await tx.user.update({
        where: { id },
        data: {
          name: dto.name,
          email: dto.email,
          phone,
          ...(passwordHash && { passwordHash }),
          ...(dto.status && { status: dto.status }),
          ...(dto.dateOfBirth !== undefined && { dateOfBirth: toDate(dto.dateOfBirth) }),
          ...(dto.bio !== undefined && { bio: dto.bio }),
        },
      });
      await audit(tx, actorId, 'customer.update', id, {
        name: dto.name,
        email: dto.email,
        ...(dto.status && { status: dto.status }),
        passwordChanged: Boolean(passwordHash),
      });
    });
    return this.findAdmin(id);
  }

  // Block or unblock. A blocked customer can't sign in.
  async setStatus(id: string, dto: CustomerStatusDto, actorId: string): Promise<AdminCustomerDetail> {
    const existing = await this.mustExist(id);
    if (existing.status !== dto.status) {
      await this.prisma.$transaction(async (tx) => {
        await tx.user.update({ where: { id }, data: { status: dto.status } });
        await audit(tx, actorId, 'customer.status', id, { from: existing.status, to: dto.status });
      });
    }
    return this.findAdmin(id);
  }

  // Only customers who never ordered can be deleted, so order history stays complete.
  async remove(id: string, actorId: string): Promise<void> {
    const customer = await this.prisma.user.findFirst({
      where: { id, role: 'CUSTOMER' },
      select: { name: true, email: true, _count: { select: { orders: true } } },
    });
    if (!customer) throw new NotFoundException('Customer not found');
    if (customer._count.orders > 0) {
      const n = customer._count.orders;
      throw new ConflictException(`This customer has ${n} order${n === 1 ? '' : 's'}, so they can’t be deleted. Block them instead.`);
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.user.delete({ where: { id } });
      await audit(tx, actorId, 'customer.delete', id, { name: customer.name, email: customer.email });
    });
  }

  // ─── Helpers ───────────────────────────────────────────────────────────────

  private async mustExist(id: string) {
    const user = await this.prisma.user.findFirst({ where: { id, role: 'CUSTOMER' }, select: { status: true } });
    if (!user) throw new NotFoundException('Customer not found');
    return user;
  }

  // Emails and phones are unique across every account, admins and vendors included.
  private async checkUnique(email: string, phone: string | null, exceptId: string | null) {
    const taken = await this.prisma.user.findFirst({
      where: {
        OR: [{ email }, ...(phone ? [{ phone }] : [])],
        ...(exceptId && { NOT: { id: exceptId } }),
      },
      select: { email: true },
    });
    if (!taken) return;
    throw new ConflictException(
      taken.email === email ? 'Another account already uses this email' : 'Another account already uses this phone number',
    );
  }

  // Order count, money spent and last order date for each of the given customers
  private async orderStats(userIds: string[]): Promise<Map<string, OrderStats>> {
    const stats = new Map<string, OrderStats>();
    if (userIds.length === 0) return stats;
    const [all, spending] = await Promise.all([
      this.prisma.order.groupBy({
        by: ['userId'],
        where: { userId: { in: userIds } },
        _count: { _all: true },
        _max: { createdAt: true },
      }),
      this.prisma.order.groupBy({
        by: ['userId'],
        where: { userId: { in: userIds }, ...SPENDING },
        _sum: { grandTotal: true },
      }),
    ]);
    for (const g of all) {
      if (!g.userId) continue;
      stats.set(g.userId, {
        orderCount: g._count._all,
        totalSpent: spending.find((s) => s.userId === g.userId)?._sum.grandTotal?.toNumber() ?? 0,
        lastOrderAt: g._max.createdAt?.toISOString(),
      });
    }
    return stats;
  }

  // Runs a save in one transaction and turns a duplicate email / phone (a race the
  // check above can miss) into a readable message.
  private async saving<T>(work: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    try {
      return await this.prisma.$transaction(work);
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('Another account already uses this email or phone number');
      }
      throw err;
    }
  }
}

// "017-1234 5678" → "01712345678", so the same number is always stored the same way
export function normalizePhone(phone: string | null | undefined): string | null {
  return phone ? phone.replace(/[\s-]/g, '') : null;
}

const toDate = (value: string | null | undefined) => (value ? new Date(`${value.slice(0, 10)}T00:00:00Z`) : null);

function toCustomer(row: Row, stats: OrderStats): AdminCustomer {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? undefined,
    avatarUrl: row.avatarUrl ?? undefined,
    status: row.status,
    emailVerified: Boolean(row.emailVerifiedAt),
    orderCount: stats.orderCount,
    totalSpent: stats.totalSpent,
    lastOrderAt: stats.lastOrderAt,
    lastLoginAt: row.lastLoginAt?.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function audit(tx: Prisma.TransactionClient, actorId: string, action: string, entityId: string, changes: Prisma.InputJsonValue) {
  return tx.auditLog.create({ data: { actorId, action, entityType: 'customer', entityId, changes } });
}
