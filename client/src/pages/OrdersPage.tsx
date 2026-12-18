import { Link } from "react-router-dom";
import Header from "../components/Header";
import OrderCard from "../components/orders/OrderCard";
import OrdersSkeleton from "../components/orders/OrdersSkeleton";
import { useOrders } from "../hooks/useCheckout";
import { useAuthStore } from "../store/authStore";
import { formatBDT } from "../lib/format";

export default function OrdersPage() {
  const user = useAuthStore((state) => state.user);
  const ordersQuery = useOrders(user?.id);

  const orders = ordersQuery.data ?? [];

  const totalSpent = orders.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <Header />

      <main className="mx-auto max-w-md px-4 py-4 md:max-w-4xl lg:max-w-6xl">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-gray-900">My Orders</h1>
            <p className="mt-0.5 text-xs text-gray-500">
              Track your grocery deliveries
            </p>
          </div>

          <button
            type="button"
            onClick={() => ordersQuery.refetch()}
            disabled={ordersQuery.isFetching}
            className="shrink-0 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {ordersQuery.isFetching ? "Refreshing…" : "Refresh"}
          </button>
        </div>

        {!ordersQuery.isLoading &&
          !ordersQuery.isError &&
          orders.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-2 md:max-w-sm">
              <div className="rounded-xl border border-gray-200 bg-white p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                  Orders
                </p>
                <p className="mt-1 text-lg font-bold text-gray-900">
                  {orders.length}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                  Total spent
                </p>
                <p className="mt-1 text-lg font-bold text-gray-900">
                  {formatBDT(totalSpent)}
                </p>
              </div>
            </div>
          )}

        <div className="mt-4">
          {ordersQuery.isLoading && <OrdersSkeleton />}

          {ordersQuery.isError && (
            <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
              <p className="text-sm font-semibold text-red-800">
                Could not load your orders
              </p>
              <p className="mt-1 text-sm text-red-700">
                {ordersQuery.error?.message ?? "Unknown error"}
              </p>

              <button
                type="button"
                onClick={() => ordersQuery.refetch()}
                className="mt-3 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          )}

          {!ordersQuery.isLoading &&
            !ordersQuery.isError &&
            orders.length === 0 && (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center">
                <p className="text-base font-bold text-gray-900">
                  No orders yet
                </p>
                <p className="mt-1.5 text-sm text-gray-600">
                  Your confirmed grocery orders will appear here.
                </p>

                <Link
                  to="/"
                  className="mt-5 inline-block rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700"
                >
                  Start shopping
                </Link>
              </div>
            )}

          {!ordersQuery.isLoading &&
            !ordersQuery.isError &&
            orders.length > 0 && (
              <div className="grid gap-3 md:grid-cols-2">
                {orders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            )}
        </div>
      </main>
    </div>
  );
}
