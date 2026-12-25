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
/** Exact decimal conversion, half-up to paise; numbers use their decimal string representation. */
export function toPaise(value: number | string): bigint {
  if (typeof value === "number" && !Number.isFinite(value)) throw new RangeError("Invalid amount");
  const s = String(value);
  if (!/^\d{1,12}(\.\d{1,12})?$/.test(s)) throw new RangeError("Invalid decimal amount");
  const [whole, fraction = ""] = s.split(".");
  const f = fraction.padEnd(3,"0");
  return BigInt(whole)*100n + BigInt(f.slice(0,2)) + (Number(f[2]) >= 5 ? 1n : 0n);
}
function money(value: number): bigint {
  if (!Number.isFinite(value) || value < 0 || value > 1e9) throw new RangeError("Invalid monetary amount");
  return toPaise(value);
}
function rateRatio(rate: number): [bigint,bigint] {
  if (!Number.isFinite(rate) || rate < 0 || rate > 100 || !/^\d+(\.\d{1,6})?$/.test(String(rate))) throw new RangeError("Invalid tax rate");
  const [w,f=""] = String(rate).split(".");
  return [BigInt(w+f),100n*10n**BigInt(f.length)];
}
function gstPaise(paise: bigint, rate: number, options: {inclusive?:boolean;interstate?:boolean} = {}) {
  const [n,d] = rateRatio(rate);
  const divisor = options.inclusive ? d+n : d;
  const tax = (2n*paise*n+divisor)/(2n*divisor);
  const base = options.inclusive ? paise-tax : paise;
  const cgst = options.interstate ? 0n : tax/2n;
  return {base,tax,cgst,sgst:options.interstate?0n:tax-cgst,igst:options.interstate?tax:0n,total:base+tax};
}
function rupees(v: ReturnType<typeof gstPaise>) {
  const convert = (n: bigint) => {
    if (n > BigInt(Number.MAX_SAFE_INTEGER)) throw new RangeError("Amount exceeds safe integer paise");
    return Number(n)/100;
  };
  return {base:convert(v.base),tax:convert(v.tax),cgst:convert(v.cgst),sgst:convert(v.sgst),igst:convert(v.igst),total:convert(v.total)};
}
export function calculateGST(amount: number, rate: number, options: {inclusive?:boolean;interstate?:boolean} = {}) {
  return rupees(gstPaise(money(amount),rate,options));
}
export function calculateInvoice(lines: readonly {amount:number;discount?:number;rate:number}[], interstate=false) {
  const totals = {base:0n,tax:0n,cgst:0n,sgst:0n,igst:0n,total:0n};
  for (const line of lines) {
    const amount=money(line.amount), discount=money(line.discount??0);
    if (discount>amount) throw new RangeError("Discount exceeds amount");
    const result=gstPaise(amount-discount,line.rate,{interstate});
    for (const key of Object.keys(totals) as (keyof typeof totals)[]) totals[key]+=result[key];
  }
  return rupees(totals);
}
/** Credit note amounts are positive magnitudes, not accounting postings. */
export const calculateCreditNote = calculateInvoice;
export {isTAN,isIFSC,isHSN,isSAC,gstStateName,financialQuarter,amountToWords} from "./business";
