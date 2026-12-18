import { APP_CONFIG } from "./config";

export function formatBDT(amount: number): string {
  const roundedAmount = Math.round(amount);

  return `${APP_CONFIG.currencySymbol}${roundedAmount.toLocaleString("en-US")}`;
}
