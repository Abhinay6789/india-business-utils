/** Format validation only; does not establish registration or identity. */
export function isPAN(value: string): boolean {
  return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value);
}
const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function isGSTIN(value: string): boolean {
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(value)) return false;
  let sum = 0, factor = 2;
  for (let i = 13; i >= 0; i--) {
    const product = alphabet.indexOf(value[i]) * factor;
    sum += Math.floor(product / 36) + product % 36;
    factor = factor === 2 ? 1 : 2;
  }
  return alphabet[(36 - sum % 36) % 36] === value[14];
}
/** Calendar date interpreted in India, independent of host timezone. */
export function financialYear(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {timeZone:"Asia/Kolkata",year:"numeric",month:"numeric"}).formatToParts(date);
  const year = Number(parts.find(p => p.type === "year")!.value);
  const month = Number(parts.find(p => p.type === "month")!.value);
  const start = month >= 4 ? year : year - 1;
  return start + "-" + String((start + 1) % 100).padStart(2,"0");
}
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) throw new RangeError("Invalid amount");
  return new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(amount);
}
function money(value: number): number {
  if (!Number.isFinite(value) || value < 0 || value > 1e9) throw new RangeError("Invalid monetary amount");
  return Math.round((value + Number.EPSILON) * 100);
}
export function calculateGST(amount: number, rate: number, options: {inclusive?: boolean; interstate?: boolean} = {}) {
  const paise = money(amount);
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) throw new RangeError("Invalid tax rate");
  const tax = Math.round(options.inclusive ? paise * rate / (100 + rate) : paise * rate / 100);
  const base = options.inclusive ? paise - tax : paise;
  const cgst = options.interstate ? 0 : Math.floor(tax / 2);
  return {base:base/100,tax:tax/100,cgst:cgst/100,sgst:options.interstate?0:(tax-cgst)/100,igst:options.interstate?tax/100:0,total:(base+tax)/100};
}
export function calculateInvoice(lines: readonly {amount:number; discount?:number; rate:number}[], interstate = false) {
  const totals = {base:0,tax:0,cgst:0,sgst:0,igst:0,total:0};
  for (const line of lines) {
    const amount = money(line.amount), discount = money(line.discount ?? 0);
    if (discount > amount) throw new RangeError("Discount exceeds amount");
    const result = calculateGST((amount-discount)/100,line.rate,{interstate});
    for (const key of Object.keys(totals) as (keyof typeof totals)[]) {
      totals[key] += Math.round(result[key]*100);
      if (!Number.isSafeInteger(totals[key])) throw new RangeError("Invoice too large");
    }
  }
  for (const key of Object.keys(totals) as (keyof typeof totals)[]) totals[key] /= 100;
  return totals;
}
