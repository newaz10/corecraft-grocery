import { APP_CONFIG } from "./config";

export function formatBDT(amount: number): string {
  const roundedAmount = Math.round(amount);

  return `${APP_CONFIG.currencySymbol}${roundedAmount.toLocaleString("en-US")}`;
}

export function formatOrderDateTime(isoString: string): string {
  const date = new Date(isoString);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}
