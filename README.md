# india-business-utils

MIT-licensed TypeScript utilities for Indian business applications. Zero runtime dependencies. Version 1.0.0 candidate; not published to npm.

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

Amounts are rounded to paise using JavaScript numbers; odd tax paise are allocated to SGST. This is a simplified arithmetic library, not tax advice or a statutory invoice engine. It does not determine applicable rates, place of supply, cess, exemptions or registration validity. Review rounding and legal requirements before production use.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under [MIT](LICENSE).
