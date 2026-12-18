import { useMemo, useState } from "react";
import Header from "../components/Header";
import ProductCard from "../components/ProductCard";
import ProductSkeleton from "../components/ProductSkeleton";
import CartBottomBar from "../components/CartBottomBar";
import { useProducts } from "../hooks/useProducts";

export default function HomePage() {
  const { data: products, isLoading, isError, error } = useProducts();
  const [search, setSearch] = useState("");

  const filteredProducts = useMemo(() => {
    if (!products) {
      return [];
    }

    const query = search.trim().toLowerCase();

    if (!query) {
      return products;
    }

    return products.filter((product) => {
      const title = product.title.toLowerCase();
      const category = product.category.toLowerCase();
      const tags = product.tags.map((tag) => tag.toLowerCase());

      return (
        title.includes(query) ||
        category.includes(query) ||
        tags.some((tag) => tag.includes(query))
      );
    });
  }, [products, search]);

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <Header />

      <main className="mx-auto max-w-md px-4 md:max-w-4xl lg:max-w-6xl">
        <section className="mt-4 rounded-xl bg-green-700 p-4 text-white">
          <p className="text-sm font-semibold">
            Fresh groceries, delivered fast
          </p>
          <p className="mt-1 text-xs text-green-100">
            Minimum order ৳500 • Free delivery above ৳1,500
          </p>
        </section>

        <div className="mt-4">
          <label htmlFor="product-search" className="sr-only">
            Search groceries
          </label>

          <div className="relative md:max-w-xl">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 21-4.35-4.35m1.35-5.15a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z"
              />
            </svg>

            <input
              id="product-search"
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search rice, milk, eggs, oil..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-9 pr-3 text-sm shadow-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>
        </div>

        {isLoading && (
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        )}

        {isError && (
          <div className="mt-8 rounded-xl border border-red-100 bg-red-50 p-4">
            <p className="text-sm font-semibold text-red-800">
              Could not load products
            </p>
            <p className="mt-1 text-sm text-red-700">
              {error?.message ?? "Unknown error"}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-3 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !isError && filteredProducts.length === 0 && (
          <div className="mt-8 rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center">
            <p className="text-sm font-semibold text-gray-900">
              No products found
            </p>
            <p className="mt-1 text-sm text-gray-600">
              Try searching for something else.
            </p>

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-4 rounded-lg bg-green-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Clear search
              </button>
            )}
          </div>
        )}

        {!isLoading && !isError && filteredProducts.length > 0 && (
          <>
            <p className="mt-4 text-xs font-medium text-gray-500">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "product" : "products"} found
            </p>

            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </main>

      <CartBottomBar />
    </div>
  );
}
