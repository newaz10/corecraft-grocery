import { useCartStore } from "../store/cartStore";
import { formatBDT } from "../lib/format";
import type { Product } from "../types/product";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const cartItems = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const increaseQuantity = useCartStore((state) => state.increaseQuantity);
  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);

  const cartItem = cartItems.find((item) => item.id === product.id);
  const quantity = cartItem?.quantity ?? 0;
  const isOutOfStock = product.stock <= 0;

  return (
    <div className="relative flex flex-col rounded-xl border border-gray-100 bg-white p-2 shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-50">
        <img
          src={product.thumbnail}
          alt={product.title}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-gray-900">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-1 flex-col px-1">
        <h3 className="line-clamp-2 text-sm font-medium text-gray-900">
          {product.title}
        </h3>

        {product.unit && (
          <p className="mt-1 text-xs text-gray-500">{product.unit}</p>
        )}

        <div className="mt-auto flex items-center justify-between pt-3">
          <p className="text-base font-bold text-gray-900">
            {formatBDT(product.bdtPrice)}
          </p>

          {quantity === 0 ? (
            <button
              type="button"
              onClick={() => addItem(product)}
              disabled={isOutOfStock}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white shadow-sm transition-transform active:scale-95 disabled:bg-gray-300"
              aria-label={`Add ${product.title} to cart`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-5 w-5"
              >
                <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
              </svg>
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-full border border-green-600 bg-green-50 px-1 py-0.5">
              <button
                type="button"
                onClick={() => decreaseQuantity(product.id)}
                className="flex h-6 w-6 items-center justify-center rounded-full text-green-700 transition-colors hover:bg-green-100"
                aria-label="Decrease quantity"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-4 w-4"
                >
                  <path
                    fillRule="evenodd"
                    d="M4 10a.75.75 0 0 1 .75-.75h10.5a.75.75 0 0 1 0 1.5H4.75A.75.75 0 0 1 4 10Z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
              <span className="min-w-5 text-center text-sm font-bold text-green-700">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => increaseQuantity(product.id)}
                disabled={quantity >= product.stock}
                className="flex h-6 w-6 items-center justify-center rounded-full text-green-700 transition-colors hover:bg-green-100 disabled:text-gray-400"
                aria-label="Increase quantity"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-4 w-4"
                >
                  <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
