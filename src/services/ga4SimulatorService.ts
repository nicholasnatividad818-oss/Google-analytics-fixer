// Offline only: no fetch, Google SDK, dataLayer, destination IDs or dispatch.
export const EVENT_NAMES = ['page_view','view_item','add_to_cart','view_cart','begin_checkout','purchase','search'] as const;
export type EventName = typeof EVENT_NAMES[number];
type JsonObject = Record<string,unknown>;
const record = (v: unknown): v is JsonObject => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown, limit = 100): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= limit;
const money = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1e9;
const currency = (v: unknown): v is string => typeof v === 'string' && /^[A-Z]{3}$/.test(v) && Intl.supportedValuesOf('currency').includes(v);
export type ValidationResult = {mode:'offline'; status:'valid'|'invalid'; errors:string[]; delivery:'not_attempted'; payload:unknown};

export function validateEvent(input: unknown): ValidationResult {
  const errors: string[] = [];
  const result = () : ValidationResult => ({mode:'offline',status:errors.length?'invalid':'valid',errors,delivery:'not_attempted',payload:input});
  if (!record(input)) {errors.push('Event must be a JSON object.');return result();}
  if (Object.keys(input).some(k => k !== 'name' && k !== 'params')) errors.push('Only name and params are allowed at the event root.');
  const name = input.name;
  if (typeof name !== 'string' || !EVENT_NAMES.includes(name as EventName)) {errors.push('Unsupported event name.');return result();}
  if (!record(input.params)) {errors.push('params must be an object.');return result();}
  const p = input.params;
  if (name === 'page_view' || name === 'search') {
    const allowed = name === 'page_view' ? ['page_location','page_title'] : ['search_term'];
    if (Object.keys(p).some(k => !allowed.includes(k))) errors.push('Unsupported parameter.');
    if (name === 'page_view') {
      try {if (!text(p.page_location,1000) || !['http:','https:'].includes(new URL(p.page_location).protocol)) throw Error();}
      catch {errors.push('page_location must be an HTTP(S) URL.');}
      if (p.page_title !== undefined && !text(p.page_title,300)) errors.push('page_title must be text.');
    } else if (!text(p.search_term)) errors.push('search_term is required.');
    return result();
  }
  const allowed = ['currency','value','items','coupon',...(name === 'purchase' ? ['transaction_id','tax','shipping'] : [])];
  if (Object.keys(p).some(k => !allowed.includes(k))) errors.push('Unsupported parameter; destination and debug overrides are forbidden.');
  if (!currency(p.currency)) errors.push('currency must be a supported ISO currency code.');
  if (!money(p.value)) errors.push('value must be a finite nonnegative number.');
  if (p.coupon !== undefined && !text(p.coupon)) errors.push('coupon must be text.');
  if (name === 'purchase') {
    if (!text(p.transaction_id)) errors.push('A stable transaction_id is required.');
    for (const key of ['tax','shipping']) if (p[key] !== undefined && !money(p[key])) errors.push(`${key} must be a finite nonnegative number.`);
  }
  if (!Array.isArray(p.items) || p.items.length === 0 || p.items.length > 200) {
    errors.push('items must contain 1–200 products.'); return result();
  }
  let total = 0;
  let validItems = true;
  for (const [i,item] of p.items.entries()) {
    if (!record(item)) {errors.push(`Item ${i+1} must be an object.`);validItems=false;continue;}
    if (Object.keys(item).some(k => !['item_id','item_name','price','quantity','discount','item_brand','item_category'].includes(k))) errors.push(`Item ${i+1} has an unsupported parameter.`);
    if (!text(item.item_id) && !text(item.item_name)) errors.push(`Item ${i+1} needs item_id or item_name.`);
    for (const key of ['item_id','item_name','item_brand','item_category']) if (item[key] !== undefined && !text(item[key])) errors.push(`Item ${i+1} ${key} must be text.`);
    if (item.discount !== undefined && !money(item.discount)) errors.push(`Item ${i+1} discount must be a nonnegative number.`);
    const quantity = item.quantity ?? 1;
    if (!money(item.price) || typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000000) {
      errors.push(`Item ${i+1} needs numeric net unit price and positive integer quantity.`); validItems=false;continue;
    }
    total += item.price * quantity;
  }
  if (validItems && money(p.value) && currency(p.currency)) {
    const digits = new Intl.NumberFormat('en',{style:'currency',currency:p.currency}).resolvedOptions().maximumFractionDigits ?? 2;
    const factor = 10 ** digits;
    if (Math.round(total*factor) !== Math.round(p.value*factor)) errors.push('value must equal the sum of net item prices × quantities, excluding tax and shipping.');
  }
  return result();
}
export function sampleEvent(name: EventName) {
  const items = [{item_id:'TEST-SKU-001',item_name:'Example item (test)',price:25,quantity:2}];
  return {name, params: name==='page_view' ? {page_location:'https://example.invalid/test',page_title:'Offline fixture'} :
    name==='search' ? {search_term:'test product'} :
    {currency:'USD',value:50,items,...(name==='purchase'?{transaction_id:'TEST-ORDER-001',tax:4,shipping:6}:{})}};
}
