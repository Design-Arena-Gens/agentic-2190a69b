export type CurrencyDescriptor = {
  code: string;
  name: string;
  symbol: string;
  perEuro: number;
};

export const currencies: CurrencyDescriptor[] = [
  { code: "EUR", name: "Euro", symbol: "€", perEuro: 1 },
  { code: "USD", name: "US Dollar", symbol: "$", perEuro: 1.08 },
  { code: "GBP", name: "British Pound", symbol: "£", perEuro: 0.86 },
  { code: "CAD", name: "Canadian Dollar", symbol: "$", perEuro: 1.47 },
  { code: "AUD", name: "Australian Dollar", symbol: "$", perEuro: 1.63 },
  { code: "CHF", name: "Swiss Franc", symbol: "CHF", perEuro: 0.95 },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", perEuro: 169 },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥", perEuro: 7.8 },
  { code: "SAR", name: "Saudi Riyal", symbol: "﷼", perEuro: 4.05 },
  { code: "MAD", name: "Moroccan Dirham", symbol: "د.م.", perEuro: 10.85 },
  { code: "TND", name: "Tunisian Dinar", symbol: "د.ت", perEuro: 3.37 },
  { code: "TRY", name: "Turkish Lira", symbol: "₺", perEuro: 34.5 },
  { code: "AED", name: "Emirati Dirham", symbol: "د.إ", perEuro: 3.97 },
  { code: "QAR", name: "Qatari Riyal", symbol: "ر.ق", perEuro: 3.95 },
  { code: "EGP", name: "Egyptian Pound", symbol: "£", perEuro: 50 },
  { code: "INR", name: "Indian Rupee", symbol: "₹", perEuro: 90 },
  { code: "PKR", name: "Pakistani Rupee", symbol: "₨", perEuro: 298 },
  { code: "KWD", name: "Kuwaiti Dinar", symbol: "د.ك", perEuro: 0.33 },
  { code: "BHD", name: "Bahraini Dinar", symbol: "د.ب", perEuro: 0.39 },
  { code: "OMR", name: "Omani Rial", symbol: "ر.ع.", perEuro: 0.41 },
  { code: "NOK", name: "Norwegian Krone", symbol: "kr", perEuro: 11.4 },
  { code: "SEK", name: "Swedish Krona", symbol: "kr", perEuro: 11.5 },
  { code: "DKK", name: "Danish Krone", symbol: "kr", perEuro: 7.46 },
  { code: "BRL", name: "Brazilian Real", symbol: "R$", perEuro: 5.88 },
  { code: "ZAR", name: "South African Rand", symbol: "R", perEuro: 21.2 },
  { code: "NGN", name: "Nigerian Naira", symbol: "₦", perEuro: 1650 },
  { code: "ARS", name: "Argentine Peso", symbol: "$", perEuro: 995 },
  { code: "MXN", name: "Mexican Peso", symbol: "$", perEuro: 19.3 },
  { code: "KRW", name: "South Korean Won", symbol: "₩", perEuro: 1450 },
  { code: "SGD", name: "Singapore Dollar", symbol: "$", perEuro: 1.46 },
];

export const currencyLookup = new Map(
  currencies.map((currency) => [currency.code, currency] as const),
);
