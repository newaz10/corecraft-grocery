import { useNavigate } from "react-router-dom";
import { useCartTotals } from "../hooks/useCartTotals";
import { formatBDT } from "../lib/format";

export default function CartBottomBar() {
  const navigate = useNavigate();

  const {
    itemCount,
    subtotal,
    missingMinOrder,
    missingFreeDelivery,
    isMinOrderMet,
    isFreeDeliveryMet,
  } = useCartTotals();

  if (itemCount === 0) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-md md:max-w-4xl lg:max-w-6xl px-4 pb-4 pt-3">
        {!isMinOrderMet ? (
          <p className="text-xs font-medium text-amber-700">
            Add {formatBDT(missingMinOrder)} more to meet the minimum order.
          </p>
        ) : !isFreeDeliveryMet ? (
          <p className="text-xs font-medium text-green-700">
            Add {formatBDT(missingFreeDelivery)} more for free delivery.
          </p>
        ) : (
          <p className="text-xs font-medium text-green-700">
            You unlocked free delivery.
          </p>
        )}

        <div className="mt-2 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-gray-500">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </p>
            <p className="text-base font-bold text-gray-900">
              {formatBDT(subtotal)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/checkout")}
            disabled={!isMinOrderMet}
            className="rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform active:scale-95 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {isMinOrderMet ? "Checkout" : "Add more items"}
          </button>
        </div>
      </div>
    </div>
  );
}
