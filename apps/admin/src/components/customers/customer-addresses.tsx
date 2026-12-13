import type { CustomerAddress } from "@ecommerce/types";
import { FormCard } from "@/components/common/form-card";
import { Badge } from "@/components/ui/badge";

interface CustomerAddressesProps {
  addresses: CustomerAddress[];
}

// The delivery addresses the customer saved on the store (read-only)
export default function CustomerAddresses({ addresses }: CustomerAddressesProps) {
  return (
    <FormCard title="Addresses" subtitle="Saved by the customer at checkout or in their account.">
      {addresses.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">No saved addresses yet.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <li key={a.id} className="rounded-xl border border-gray-200 p-4 text-sm dark:border-gray-800">
              <div className="mb-2 flex items-center gap-2">
                <span className="font-medium text-gray-800 dark:text-white/90">{a.label ?? "Address"}</span>
                {a.isDefault && (
                  <Badge variant="light" color="primary" size="sm">
                    Default
                  </Badge>
                )}
              </div>
              <p className="text-gray-700 dark:text-gray-300">
                {a.recipientName} · {a.phone}
              </p>
              <p className="text-gray-500 dark:text-gray-400">
                {[a.line1, a.line2, a.area, a.city, a.district, a.division, a.postalCode].filter(Boolean).join(", ")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </FormCard>
  );
}
