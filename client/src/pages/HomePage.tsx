import { useProducts } from "../hooks/useProducts";
import { useCartStore } from "../store/cartStore";
import { useCartTotals } from "../hooks/useCartTotals";
import { formatBDT } from "../lib/format";

export default function HomePage() {
  const { data: products, isLoading, isError, error } = useProducts();

  const addItem = useCartStore((state) => state.addItem);
  const { itemCount, subtotal, missingMinOrder } = useCartTotals();

  if (isLoading) {
    return (
      <main className="mx-auto max-w-md px-4 py-10">
        <p className="text-sm text-gray-600">Loading products...</p>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="mx-auto max-w-md px-4 py-10">
        <p className="text-sm text-red-600">
          Failed to load products: {error.message}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-lg border border-gray-200 bg-white p-3">
        <p className="text-sm font-medium">Cart items: {itemCount}</p>
        <p className="mt-1 text-sm text-gray-600">
          Subtotal: {formatBDT(subtotal)}
        </p>

        {missingMinOrder > 0 ? (
          <p className="mt-1 text-xs text-amber-700">
            Add {formatBDT(missingMinOrder)} more to reach the minimum order.
          </p>
        ) : (
          <p className="mt-1 text-xs text-green-700">
            Minimum order requirement met.
          </p>
        )}
      </div>

      <h1 className="mt-6 text-xl font-semibold">Grocery Home</h1>

      <p className="mt-2 text-sm text-gray-600">
        {products.length} products loaded.
      </p>

      <ul className="mt-4 space-y-2">
        {products.slice(0, 8).map((product) => (
          <li
            key={product.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-3"
          >
            <div>
              <p className="text-sm font-medium">{product.title}</p>
              <p className="mt-1 text-xs text-gray-600">
                {formatBDT(product.bdtPrice)} / {product.unit}
              </p>
            </div>

            <button
              type="button"
              onClick={() => addItem(product)}
              disabled={product.stock <= 0}
              className="rounded-md bg-green-600 px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              Add
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
