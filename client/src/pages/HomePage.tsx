import { useProducts } from "../hooks/useProducts";
import { formatBDT } from "../lib/format";

export default function HomePage() {
  const { data: products, isLoading, isError, error } = useProducts();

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
      <h1 className="text-xl font-semibold">Grocery Home</h1>

      <p className="mt-2 text-sm text-gray-600">
        {products.length} products loaded.
      </p>

      <ul className="mt-4 space-y-2">
        {products.slice(0, 5).map((product) => (
          <li
            key={product.id}
            className="rounded-lg border border-gray-200 bg-white p-3 text-sm"
          >
            <p className="font-medium">{product.title}</p>
            <p className="mt-1 text-gray-600">
              {formatBDT(product.bdtPrice)} / {product.unit}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
