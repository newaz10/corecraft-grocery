import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useCoupons } from "../../hooks/useCheckout";
import { validateCoupon } from "../../services/checkoutService";
import { formatBDT } from "../../lib/format";
import type { AppliedCoupon } from "../../types/checkout";

interface CouponFieldProps {
  subtotal: number;
  coupon: AppliedCoupon | null;
  notice: string;
  onApply: (coupon: AppliedCoupon) => void;
  onRemove: () => void;
}

export default function CouponField({
  subtotal,
  coupon,
  notice,
  onApply,
  onRemove,
}: CouponFieldProps) {
  const [code, setCode] = useState("");
  const { data: coupons } = useCoupons();

  const applyMutation = useMutation({
    mutationFn: (value: string) => validateCoupon(value, subtotal),
    onSuccess: (result) => {
      onApply(result);
      setCode("");
    },
  });

  const handleApply = (value: string) => {
    if (!value.trim()) {
      return;
    }
    applyMutation.mutate(value);
  };

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-bold text-gray-900">Coupon</h2>

      {coupon ? (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-3 py-2.5">
          <div className="min-w-0">
            <p className="font-mono text-xs font-bold text-green-800">
              {coupon.code}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-green-700">
              You saved {formatBDT(coupon.discount)}
            </p>
          </div>

          <button
            type="button"
            onClick={onRemove}
            className="shrink-0 rounded-lg border border-green-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-green-700 transition-colors hover:bg-green-100"
          >
            Remove
          </button>
        </div>
      ) : (
        <>
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleApply(code);
                }
              }}
              placeholder="Enter code"
              aria-label="Coupon code"
              className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-3 py-2.5 font-mono text-sm uppercase outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />

            <button
              type="button"
              onClick={() => handleApply(code)}
              disabled={!code.trim() || applyMutation.isPending}
              className="shrink-0 rounded-xl bg-gray-900 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {applyMutation.isPending ? "Checking…" : "Apply"}
            </button>
          </div>

          {coupons && coupons.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {coupons.map((item) => {
                const eligible = subtotal >= item.minSubtotal;

                return (
                  <button
                    key={item.code}
                    type="button"
                    disabled={!eligible || applyMutation.isPending}
                    onClick={() => handleApply(item.code)}
                    title={item.description}
                    className={[
                      "rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors",
                      eligible
                        ? "border-dashed border-green-400 bg-green-50 text-green-700 hover:bg-green-100"
                        : "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-400",
                    ].join(" ")}
                  >
                    {item.code}
                    {!eligible && (
                      <span className="ml-1 font-medium">
                        · min {formatBDT(item.minSubtotal)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {applyMutation.isError && (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
        >
          {applyMutation.error?.message ?? "Coupon validation failed"}
        </p>
      )}

      {notice && !applyMutation.isError && (
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          {notice}
        </p>
      )}
    </section>
  );
}
