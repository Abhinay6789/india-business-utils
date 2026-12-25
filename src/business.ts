/** Syntax checks only, not registry lookups. */
export const isTAN = (v:string) => /^[A-Z]{4}\d{5}[A-Z]$/.test(v);
export const isIFSC = (v:string) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v);
export const isHSN = (v:string) => /^(\d{4}|\d{6}|\d{8})$/.test(v);
export const isSAC = (v:string) => /^99\d{4}$/.test(v);
const states: Readonly<Record<string,string>> = Object.freeze({"01":"Jammu and Kashmir","02":"Himachal Pradesh","03":"Punjab","04":"Chandigarh","05":"Uttarakhand","06":"Haryana","07":"Delhi","08":"Rajasthan","09":"Uttar Pradesh","10":"Bihar","11":"Sikkim","12":"Arunachal Pradesh","13":"Nagaland","14":"Manipur","15":"Mizoram","16":"Tripura","17":"Meghalaya","18":"Assam","19":"West Bengal","20":"Jharkhand","21":"Odisha","22":"Chhattisgarh","23":"Madhya Pradesh","24":"Gujarat","26":"Dadra and Nagar Haveli and Daman and Diu","27":"Maharashtra","29":"Karnataka","30":"Goa","31":"Lakshadweep","32":"Kerala","33":"Tamil Nadu","34":"Puducherry","35":"Andaman and Nicobar Islands","36":"Telangana","37":"Andhra Pradesh","38":"Ladakh"});
export function gstStateName(code:string): string | undefined {return /^\d{2}$/.test(code)?states[code]:undefined;}
export function financialQuarter(date:Date): number {
  const month=Number(new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Kolkata",month:"numeric"}).format(date));
  return Math.floor(((month+8)%12)/3)+1;
}
const small=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const tens=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
function words(n:number):string {
  if(n<20)return small[n];
  if(n<100)return tens[Math.floor(n/10)]+(n%10?" "+words(n%10):"");
  for(const [size,name] of [[10000000,"crore"],[100000,"lakh"],[1000,"thousand"],[100,"hundred"]] as const) {
    if(n>=size)return words(Math.floor(n/size))+" "+name+(n%size?" "+words(n%size):"");
  }
  throw new RangeError("Invalid amount");
}
/** Whole rupees only, 0 to 99,99,99,999. */
export function amountToWords(amount:number):string {
  if(!Number.isInteger(amount)||amount<0||amount>999999999)throw new RangeError("Expected whole rupees");
  return words(amount)+" rupees only";
}
