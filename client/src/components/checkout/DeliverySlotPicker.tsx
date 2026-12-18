import type { DeliveryDay } from "../../types/checkout";

interface DeliverySlotPickerProps {
  days: DeliveryDay[];
  selectedSlotId: string | null;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onSelect: (slotId: string) => void;
  onRetry: () => void;
}

export default function DeliverySlotPicker({
  days,
  selectedSlotId,
  isLoading,
  isError,
  errorMessage,
  onSelect,
  onRetry,
}: DeliverySlotPickerProps) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-bold text-gray-900">Delivery slot</h2>
        <span className="text-[11px] font-medium text-gray-500">
          Dhaka time · 2h lead
        </span>
      </div>

      {isLoading && (
        <div className="mt-3 space-y-3">
          {[0, 1].map((row) => (
            <div key={row}>
              <div className="h-3 w-16 animate-pulse rounded bg-gray-200" />
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[0, 1, 2, 3].map((cell) => (
                  <div
                    key={cell}
                    className="h-14 animate-pulse rounded-xl bg-gray-100"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {isError && (
        <div className="mt-3 rounded-xl border border-red-100 bg-red-50 p-3">
          <p className="text-xs font-semibold text-red-800">
            Could not load delivery slots
          </p>
          <p className="mt-1 text-xs text-red-700">
            {errorMessage ?? "Check your connection and try again."}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {!isLoading && !isError && (
        <div className="mt-3 space-y-4">
          {days.map((day) => (
            <div key={day.date}>
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold uppercase tracking-wide text-gray-700">
                  {day.label}
                </p>
                <span className="text-[11px] text-gray-400">{day.date}</span>
              </div>

              {day.slots.length === 0 ? (
                <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-medium text-amber-800">
                  Today&apos;s delivery window has closed. Pick a slot for
                  tomorrow.
                </p>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {day.slots.map((slot) => {
                    const isSelected = slot.id === selectedSlotId;
                    const isLow = !slot.isFull && slot.remaining <= 3;

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={slot.isFull}
                        onClick={() => onSelect(slot.id)}
                        aria-pressed={isSelected}
                        className={[
                          "flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-all",
                          slot.isFull
                            ? "cursor-not-allowed border-gray-200 bg-gray-50 opacity-70"
                            : isSelected
                              ? "border-green-600 bg-green-600 text-white shadow-sm"
                              : "border-gray-200 bg-white text-gray-800 hover:border-green-400 hover:bg-green-50 active:scale-[0.98]",
                        ].join(" ")}
                      >
                        <span className="text-xs font-bold leading-tight">
                          {slot.startTime} – {slot.endTime}
                        </span>

                        {slot.isFull ? (
                          <span className="mt-1 rounded bg-gray-200 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gray-600">
                            Full
                          </span>
                        ) : isLow ? (
                          <span
                            className={[
                              "mt-1 text-[10px] font-bold",
                              isSelected ? "text-amber-200" : "text-amber-600",
                            ].join(" ")}
                          >
                            {slot.remaining} left
                          </span>
                        ) : (
                          <span
                            className={[
                              "mt-1 text-[10px] font-medium",
                              isSelected ? "text-green-100" : "text-gray-400",
                            ].join(" ")}
                          >
                            Available
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
