export function formatPrice(amount: number, currency = "EUR"): string {
  const code = (currency || "EUR").toUpperCase();
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: code === "LKR" ? 0 : 2,
      maximumFractionDigits: code === "LKR" ? 0 : 2,
    }).format(amount);
  } catch {
    const symbol = code === "USD" ? "$" : code === "GBP" ? "£" : "€";
    return `${symbol}${amount.toFixed(2)}`;
  }
}

export function formatPriceCents(
  cents: number | null | undefined,
  currency = "EUR"
): string {
  if (cents === null || cents === undefined) return "Contact for price";
  return formatPrice(cents / 100, currency);
}
