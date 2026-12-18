export default function OrdersSkeleton() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="h-3 w-28 animate-pulse rounded bg-gray-200" />
              <div className="h-3 w-36 animate-pulse rounded bg-gray-100" />
            </div>
            <div className="h-6 w-16 animate-pulse rounded-full bg-gray-100" />
          </div>

          <div className="mt-3 h-16 animate-pulse rounded-xl bg-gray-100" />

          <div className="mt-3 flex items-center justify-between">
            <div className="h-3 w-24 animate-pulse rounded bg-gray-100" />
            <div className="h-5 w-16 animate-pulse rounded bg-gray-200" />
          </div>

          <div className="mt-3 h-10 animate-pulse rounded-xl bg-gray-100" />
        </div>
      ))}
    </div>
  );
}
