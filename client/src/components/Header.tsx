import { Link, useNavigate } from "react-router-dom";
import { useCartTotals } from "../hooks/useCartTotals";
import { useAuthStore } from "../store/authStore";

export default function Header() {
  const navigate = useNavigate();

  const { itemCount } = useCartTotals();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-md md:max-w-4xl lg:max-w-6xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-600 text-lg font-bold text-white">
            C
          </span>

          <span className="min-w-0">
            <span className="block truncate text-sm font-bold leading-tight text-gray-900">
              CoreCraft Grocery
            </span>
            <span className="block truncate text-xs text-gray-500">
              {user ? `Hi, ${user.firstName}` : "Delivery in Dhaka"}
            </span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5">
          <Link
            to="/orders"
            className="rounded-lg border border-gray-200 px-2.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50"
          >
            Orders
          </Link>

          <Link
            to="/checkout"
            className="relative rounded-lg border border-gray-200 p-2 text-gray-700 transition-colors hover:bg-gray-50"
            aria-label={`Cart, ${itemCount} items`}
          >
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
                d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"
              />
            </svg>

            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-green-600 px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg border border-gray-200 p-2 text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
            >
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
                  d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9"
                />
              </svg>
            </button>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-green-600 px-2.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-green-700"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
