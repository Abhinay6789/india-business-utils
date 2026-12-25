# india-business-utils

MIT-licensed TypeScript utilities for Indian business applications. Zero runtime dependencies. Version 1.2.0 candidate; not published to npm.

## Local usage

```sh
git clone https://github.com/Abhinay6789/india-business-utils.git
cd india-business-utils
npm install
npm test
```

```js
const { isPAN, isGSTIN, financialYear, calculateGST, calculateInvoice, formatINR } = require('./dist');
isPAN('ABCDE1234F'); // true (format only)
financialYear(new Date('2026-04-01')); // '2026-27'
calculateGST(100, 18); // base 100, tax 18, total 118
calculateGST(118, 18, { inclusive: true, interstate: true });
calculateInvoice([{ amount: 100, discount: 10, rate: 18 }]);
formatINR(123456.78);
```

## API and limits

- `isPAN(value)` checks uppercase format only.
- `isGSTIN(value)` checks uppercase standard PAN-based format and checksum, not registration, state-code validity or identity.
- `financialYear(date)` uses Asia/Kolkata and returns YYYY-YY.
- `calculateGST(amount, rate, options)` accepts rupees and percentage rates, defaults to exclusive intrastate tax.
- `calculateInvoice(lines, interstate)` sums exclusive-tax lines with optional absolute discounts in rupees.
- `formatINR(amount)` uses Indian currency formatting.

Amounts are converted to integer paise using decimal half-up rounding; tax uses BigInt rational arithmetic with up to six decimal places in percentage rates. Returned rupee values are JavaScript numbers. Odd tax paise are allocated to SGST. Monetary inputs are limited to 1 billion rupees per line. This is a simplified arithmetic library, not tax advice or a statutory invoice engine. It does not determine applicable rates, place of supply, cess, exemptions or registration validity. Review rounding and legal requirements before production use.

## Additional utilities

```js
const u = require('./dist');
u.toPaise('10.075'); // 1008n
u.isTAN('ABCD12345E'); // true
u.isIFSC('ABCD0123456'); // true
u.isHSN('1234'); // true
u.isSAC('998313'); // true
u.gstStateName('09'); // Uttar Pradesh
u.financialQuarter(new Date('2026-04-01')); // 1
u.amountToWords(100000); // one lakh rupees only
u.calculateCreditNote([{amount:100,rate:18}]); // positive magnitudes
```

TAN, IFSC, HSN and SAC checks are syntax only, not official verification. State lookup covers listed geographic codes, not historical or special jurisdiction codes. Quarter uses India time. Amount-to-words supports whole nonnegative rupees through 999999999. Credit notes are arithmetic summaries, not statutory documents. Decimal conversion accepts nonnegative plain decimal strings with up to 12 digits on each side of the decimal point; numbers use their string representation.

TypeScript consumers can import named functions from the compiled package; JavaScript consumers can use CommonJS require.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under [MIT](LICENSE).
