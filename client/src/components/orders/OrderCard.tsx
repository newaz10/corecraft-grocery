import { useState } from "react";
import type { Order } from "../../types/checkout";
import { formatBDT, formatOrderDateTime } from "../../lib/format";

interface OrderCardProps {
  order: Order;
}

const STATUS_STYLES: Record<string, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  confirmed: "border-green-200 bg-green-50 text-green-700",
  delivered: "border-green-200 bg-green-50 text-green-700",
  cancelled: "border-red-200 bg-red-50 text-red-700",
};

function formatStatus(status: string): string {
  const normalized = status.replace(/_/g, " ");

  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export default function OrderCard({ order }: OrderCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const statusStyle =
    STATUS_STYLES[order.status] ?? "border-gray-200 bg-gray-50 text-gray-700";

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-xs font-bold text-gray-900">
              {order.id}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {formatOrderDateTime(order.createdAt)}
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold ${statusStyle}`}
          >
            {formatStatus(order.status)}
          </span>
        </div>

        <div className="mt-3 rounded-xl bg-gray-50 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
            Delivery slot
          </p>
          <p className="mt-1 text-sm font-semibold text-gray-900">
            {order.deliverySlot.label}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            {order.items.length} {order.items.length === 1 ? "item" : "items"} ·
            Cash on delivery
          </p>

          <p className="text-base font-bold text-gray-900">
            {formatBDT(order.total)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded((value) => !value)}
          aria-expanded={isExpanded}
          className="mt-3 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
        >
          {isExpanded ? "Hide order details" : "View order details"}
        </button>
      </div>

      {isExpanded && (
        <div className="border-t border-gray-100 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500">
            Items
          </h3>

          <ul className="mt-2 divide-y divide-gray-100">
            {order.items.map((item) => (
              <li
                key={`${order.id}-${item.id}`}
                className="flex items-center gap-3 py-2.5"
              >
                {item.thumbnail ? (
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    loading="lazy"
                    className="h-10 w-10 shrink-0 rounded-lg border border-gray-100 object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs font-bold text-gray-500">
                    {item.title.charAt(0)}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {formatBDT(item.price)}
                    {item.unit ? ` / ${item.unit}` : ""} · qty {item.quantity}
                  </p>
                </div>

                <p className="shrink-0 text-sm font-semibold text-gray-900">
                  {formatBDT(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 rounded-xl bg-gray-50 p-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-gray-600">Subtotal</dt>
              <dd className="font-semibold text-gray-900">
                {formatBDT(order.subtotal)}
              </dd>
            </div>

            {order.discount > 0 && (
              <div className="flex items-center justify-between">
                <dt className="text-green-700">
                  Coupon {order.couponCode ?? ""}
                </dt>
                <dd className="font-semibold text-green-700">
                  −{formatBDT(order.discount)}
                </dd>
              </div>
            )}

            <div className="flex items-center justify-between">
              <dt className="text-gray-600">Delivery</dt>
              <dd className="font-semibold text-gray-900">
                {order.deliveryFee === 0
                  ? "Free"
                  : formatBDT(order.deliveryFee)}
              </dd>
            </div>

            <div className="flex items-center justify-between border-t border-dashed border-gray-200 pt-2">
              <dt className="font-bold text-gray-900">Total</dt>
              <dd className="text-base font-bold text-gray-900">
                {formatBDT(order.total)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 rounded-xl border border-gray-200 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
              Delivered to
            </p>
            <p className="mt-1 text-sm font-semibold text-gray-900">
              {order.customer.name}
            </p>
            <p className="mt-0.5 text-xs text-gray-600">
              {order.customer.phone}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-gray-600">
              {order.customer.address}
            </p>
          </div>
        </div>
      )}
    </article>
  );
}
