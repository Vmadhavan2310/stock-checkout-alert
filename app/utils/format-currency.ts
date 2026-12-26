/** A price in the shop's currency, such as "$32.00" or "₹1,500.00". */
export const formatCurrency = (amount: number | string, currencyCode: string) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
  }).format(Number(amount));
