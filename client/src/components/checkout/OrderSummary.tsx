import { APP_CONFIG } from "../../lib/config";
import { formatBDT } from "../../lib/format";

interface OrderSummaryProps {
  itemCount: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  isFreeDeliveryMet: boolean;
  missingFreeDelivery: number;
}

export default function OrderSummary({
  itemCount,
  subtotal,
  discount,
  deliveryFee,
  total,
  isFreeDeliveryMet,
  missingFreeDelivery,
}: OrderSummaryProps) {
  const progress = Math.min(
    100,
    Math.round((subtotal / APP_CONFIG.freeDeliveryAbove) * 100),
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="bg-gradient-to-r from-green-700 via-green-600 to-lime-600 px-4 py-3">
        <p className="text-xs font-semibold text-green-50">
          {isFreeDeliveryMet
            ? "Free delivery unlocked"
            : `${formatBDT(missingFreeDelivery)} away from free delivery`}
        </p>

        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-green-900/30">
          <div
            className="h-full rounded-full bg-lime-300 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="p-4">
        <h2 className="text-sm font-bold text-gray-900">Order summary</h2>

        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-gray-600">
              Subtotal
              <span className="ml-1 text-xs text-gray-400">
                ({itemCount} {itemCount === 1 ? "item" : "items"})
              </span>
            </dt>
            <dd className="font-semibold text-gray-900">
              {formatBDT(subtotal)}
            </dd>
          </div>

          {discount > 0 && (
            <div className="flex items-center justify-between">
              <dt className="text-green-700">Coupon discount</dt>
              <dd className="font-semibold text-green-700">
                −{formatBDT(discount)}
              </dd>
            </div>
          )}

          <div className="flex items-center justify-between">
            <dt className="text-gray-600">Delivery</dt>
            <dd
              className={
                deliveryFee === 0
                  ? "font-semibold text-green-700"
                  : "font-semibold text-gray-900"
              }
            >
              {deliveryFee === 0 ? "Free" : formatBDT(deliveryFee)}
            </dd>
          </div>

          <div className="mt-1 flex items-center justify-between border-t border-dashed border-gray-200 pt-3">
            <dt className="text-sm font-bold text-gray-900">Total payable</dt>
            <dd className="text-lg font-bold text-gray-900">
              {formatBDT(total)}
            </dd>
          </div>
        </dl>

        <p className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-[11px] leading-relaxed text-gray-500">
          Minimum order applies to the subtotal before discount, so a coupon
          never blocks a qualifying basket.
        </p>
      </div>
    </section>
  );
}
