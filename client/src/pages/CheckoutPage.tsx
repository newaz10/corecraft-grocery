import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import DeliverySlotPicker from "../components/checkout/DeliverySlotPicker";
import CouponField from "../components/checkout/CouponField";
import OrderSummary from "../components/checkout/OrderSummary";
import { useCartStore } from "../store/cartStore";
import { useAuthStore } from "../store/authStore";
import { useCheckoutStore } from "../store/checkoutStore";
import { useCartTotals } from "../hooks/useCartTotals";
import { useCreateOrder, useDeliverySlots } from "../hooks/useCheckout";
import { validateCoupon } from "../services/checkoutService";
import { formatBDT } from "../lib/format";
import { APP_CONFIG } from "../lib/config";
import type { Order } from "../types/checkout";

const BD_PHONE_PATTERN = /^(?:\+?88)?01[3-9]\d{8}$/;

export default function CheckoutPage() {
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const deliveryProfile = useAuthStore((state) => state.deliveryProfile);
  const saveDeliveryProfile = useAuthStore(
    (state) => state.saveDeliveryProfile,
  );

  const clearCart = useCartStore((state) => state.clearCart);

  const selectedSlotId = useCheckoutStore((state) => state.selectedSlotId);
  const coupon = useCheckoutStore((state) => state.coupon);
  const setSlot = useCheckoutStore((state) => state.setSlot);
  const setCoupon = useCheckoutStore((state) => state.setCoupon);
  const clearCoupon = useCheckoutStore((state) => state.clearCoupon);
  const resetCheckout = useCheckoutStore((state) => state.resetCheckout);

  const {
    items,
    itemCount,
    subtotal,
    isCartEmpty,
    isMinOrderMet,
    missingMinOrder,
    isFreeDeliveryMet,
    missingFreeDelivery,
    deliveryFee,
  } = useCartTotals();

  const slotsQuery = useDeliverySlots();
  const createOrderMutation = useCreateOrder();

  const [name, setName] = useState(deliveryProfile.name);
  const [phone, setPhone] = useState(deliveryProfile.phone);
  const [address, setAddress] = useState(deliveryProfile.address);
  const [formError, setFormError] = useState("");
  const [couponNotice, setCouponNotice] = useState("");
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const discount = coupon?.discount ?? 0;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  const allSlots = useMemo(
    () => slotsQuery.data?.days.flatMap((day) => day.slots) ?? [],
    [slotsQuery.data],
  );

  const selectedSlot = allSlots.find((slot) => slot.id === selectedSlotId);

  useEffect(() => {
    if (!slotsQuery.data) {
      return;
    }

    const current = allSlots.find((slot) => slot.id === selectedSlotId);

    if (current && !current.isFull) {
      return;
    }

    const earliest = allSlots.find((slot) => !slot.isFull);
    setSlot(earliest ? earliest.id : null);
  }, [slotsQuery.data, allSlots, selectedSlotId, setSlot]);

  useEffect(() => {
    if (!coupon) {
      return;
    }

    let cancelled = false;
    const code = coupon.code;

    validateCoupon(code, subtotal)
      .then((result) => {
        if (cancelled) {
          return;
        }
        setCouponNotice("");
        if (result.discount !== coupon.discount) {
          setCoupon(result);
        }
      })
      .catch((error: Error) => {
        if (cancelled) {
          return;
        }
        clearCoupon();
        setCouponNotice(error.message);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal, coupon?.code]);

  const handlePlaceOrder = () => {
    if (!user) {
      return;
    }

    const trimmedName = name.trim();
    const normalizedPhone = phone.replace(/[\s-]/g, "");
    const trimmedAddress = address.trim();

    if (!trimmedName) {
      setFormError("Enter the recipient name.");
      return;
    }

    if (!BD_PHONE_PATTERN.test(normalizedPhone)) {
      setFormError(
        "Enter a valid Bangladeshi mobile number, e.g. 01712345678.",
      );
      return;
    }

    if (trimmedAddress.length < 10) {
      setFormError("Add a fuller delivery address so the rider can find you.");
      return;
    }

    if (!selectedSlot || selectedSlot.isFull) {
      setFormError("Choose an available delivery slot.");
      return;
    }

    if (!isMinOrderMet) {
      setFormError(
        `Minimum order is ${formatBDT(APP_CONFIG.minOrderAmount)}. Add ${formatBDT(missingMinOrder)} more.`,
      );
      return;
    }

    setFormError("");

    createOrderMutation.mutate(
      {
        userId: user.id,
        customer: {
          name: trimmedName,
          phone: normalizedPhone,
          address: trimmedAddress,
        },
        deliverySlotId: selectedSlot.id,
        ...(coupon ? { couponCode: coupon.code } : {}),
        paymentMethod: "cash_on_delivery",
        items: items.map((item) => ({
          id: item.id,
          title: item.title,
          price: item.bdtPrice,
          quantity: item.quantity,
          unit: item.unit,
          thumbnail: item.thumbnail,
        })),
      },
      {
        onSuccess: (order) => {
          saveDeliveryProfile({
            name: trimmedName,
            phone: normalizedPhone,
            address: trimmedAddress,
          });
          setPlacedOrder(order);
          clearCart();
          resetCheckout();
          setCouponNotice("");
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      },
    );
  };

  if (placedOrder) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />

        <main className="mx-auto max-w-md md:max-w-2xl px-4 py-8">
          <div className="rounded-2xl border border-green-200 bg-white p-5 shadow-sm">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-600 text-white">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                className="h-6 w-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m4.5 12.75 6 6 9-13.5"
                />
              </svg>
            </span>

            <h1 className="mt-4 text-lg font-bold text-gray-900">
              Order confirmed
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Pay {formatBDT(placedOrder.total)} in cash when your groceries
              arrive.
            </p>

            <dl className="mt-4 space-y-2.5 rounded-xl bg-gray-50 p-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-gray-500">Order ID</dt>
                <dd className="font-mono text-xs font-bold text-gray-900">
                  {placedOrder.id}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-3">
                <dt className="shrink-0 text-gray-500">Slot</dt>
                <dd className="text-right text-xs font-semibold text-gray-900">
                  {placedOrder.deliverySlot.label}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-3">
                <dt className="shrink-0 text-gray-500">Deliver to</dt>
                <dd className="text-right text-xs text-gray-700">
                  {placedOrder.customer.address}
                </dd>
              </div>

              {placedOrder.discount > 0 && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-gray-500">Coupon</dt>
                  <dd className="text-xs font-bold text-green-700">
                    {placedOrder.couponCode} · −
                    {formatBDT(placedOrder.discount)}
                  </dd>
                </div>
              )}
            </dl>

            <button
              type="button"
              onClick={() => navigate("/orders")}
              className="mt-5 w-full rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700"
            >
              View my orders
            </button>

            <Link
              to="/"
              className="mt-2.5 block w-full rounded-xl border border-gray-200 px-4 py-3 text-center text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              Continue shopping
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (isCartEmpty) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />

        <main className="mx-auto max-w-md md:max-w-2xl px-4 py-12">
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center">
            <h1 className="text-base font-bold text-gray-900">
              Your cart is empty
            </h1>
            <p className="mt-1.5 text-sm text-gray-600">
              Add a few groceries and checkout takes under a minute.
            </p>

            <Link
              to="/"
              className="mt-5 inline-block rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700"
            >
              Browse groceries
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const isSubmitting = createOrderMutation.isPending;
  const canPlaceOrder = isMinOrderMet && Boolean(selectedSlot) && !isSubmitting;

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      <Header />

      <main className="mx-auto max-w-md md:max-w-2xl space-y-3 px-4 py-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-lg font-bold text-gray-900">Checkout</h1>
          <Link
            to="/"
            className="text-xs font-semibold text-green-700 transition-colors hover:text-green-800"
          >
            Add more items
          </Link>
        </div>

        {!isMinOrderMet && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-800">
            Minimum order is {formatBDT(APP_CONFIG.minOrderAmount)}. Add{" "}
            {formatBDT(missingMinOrder)} more to place this order.
          </p>
        )}

        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-bold text-gray-900">Your items</h2>

          <ul className="mt-3 divide-y divide-gray-100">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-gray-900">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {formatBDT(item.bdtPrice)}
                    {item.unit ? ` / ${item.unit}` : ""} · qty {item.quantity}
                  </p>
                </div>

                <p className="shrink-0 text-sm font-semibold text-gray-900">
                  {formatBDT(item.bdtPrice * item.quantity)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-bold text-gray-900">
              Delivery details
            </h2>
            {deliveryProfile.phone && (
              <span className="text-[11px] font-medium text-green-700">
                Saved details filled in
              </span>
            )}
          </div>

          <div className="mt-3 space-y-3">
            <div>
              <label
                htmlFor="checkout-name"
                className="block text-xs font-semibold text-gray-700"
              >
                Recipient name
              </label>
              <input
                id="checkout-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-phone"
                className="block text-xs font-semibold text-gray-700"
              >
                Mobile number
              </label>
              <input
                id="checkout-phone"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="01712345678"
                autoComplete="tel"
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-address"
                className="block text-xs font-semibold text-gray-700"
              >
                Delivery address
              </label>
              <textarea
                id="checkout-address"
                rows={3}
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="House, road, area — e.g. House 12, Road 5, Mirpur 10, Dhaka"
                autoComplete="street-address"
                className="mt-1.5 w-full resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </div>
          </div>
        </section>

        <DeliverySlotPicker
          days={slotsQuery.data?.days ?? []}
          selectedSlotId={selectedSlotId}
          isLoading={slotsQuery.isLoading}
          isError={slotsQuery.isError}
          errorMessage={slotsQuery.error?.message}
          onSelect={(slotId) => {
            setSlot(slotId);
            setFormError("");
          }}
          onRetry={() => slotsQuery.refetch()}
        />

        <CouponField
          subtotal={subtotal}
          coupon={coupon}
          notice={couponNotice}
          onApply={(result) => {
            setCoupon(result);
            setCouponNotice("");
          }}
          onRemove={() => {
            clearCoupon();
            setCouponNotice("");
          }}
        />

        <OrderSummary
          itemCount={itemCount}
          subtotal={subtotal}
          discount={discount}
          deliveryFee={deliveryFee}
          total={total}
          isFreeDeliveryMet={isFreeDeliveryMet}
          missingFreeDelivery={missingFreeDelivery}
        />

        <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-bold text-gray-900">Payment</h2>

          <div className="mt-3 flex items-center gap-3 rounded-xl border border-green-600 bg-green-50 px-3 py-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-600 text-white">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="h-5 w-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                />
              </svg>
            </span>

            <div>
              <p className="text-sm font-semibold text-gray-900">
                Cash on delivery
              </p>
              <p className="text-xs text-gray-500">
                Pay the rider when your order arrives
              </p>
            </div>
          </div>
        </section>

        {(formError || createOrderMutation.isError) && (
          <p
            role="alert"
            className="rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700"
          >
            {formError || createOrderMutation.error?.message}
          </p>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-md md:max-w-2xl px-4 pb-4 pt-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[11px] text-gray-500">
                {selectedSlot
                  ? `${selectedSlot.startTime} – ${selectedSlot.endTime}`
                  : "Select a delivery slot"}
              </p>
              <p className="text-base font-bold text-gray-900">
                {formatBDT(total)}
              </p>
            </div>

            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={!canPlaceOrder}
              className="shrink-0 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform active:scale-95 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {isSubmitting ? "Placing order…" : "Place order"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
