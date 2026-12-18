export default function ProductSkeleton() {
  return (
    <div className="flex flex-col rounded-xl border border-gray-100 bg-white p-2 shadow-sm">
      <div className="aspect-square w-full animate-pulse rounded-lg bg-gray-200" />
      <div className="mt-3 space-y-2 px-1">
        <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-gray-200" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-5 w-16 animate-pulse rounded bg-gray-200" />
          <div className="h-8 w-8 animate-pulse rounded-full bg-gray-200" />
        </div>
      </div>
    </div>
  );
}
