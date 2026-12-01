// One way of writing money everywhere: the same digits on server and client in
// every language, with the currency name from the translations.
const group = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function moneyText(value: number, currency: string) {
  // The left-to-right mark keeps a minus sign in front inside RTL text.
  return `‎${value < 0 ? "−" : ""}${group.format(Math.abs(value))} ${currency}`;
}
