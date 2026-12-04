/** Ghana phone numbers: accepts 024 123 4567, +233 24 123 4567 or 233241234567 and returns 0241234567. */
export function normalisePhone(v: string): string {
  let d = v.replace(/[\s\-().]/g, '');
  if (d.startsWith('+233')) d = '0' + d.slice(4);
  else if (d.startsWith('233') && d.length === 12) d = '0' + d.slice(3);
  return d;
}

/** Mobile prefixes in use in Ghana start 02, 03 or 05 followed by 8 digits. */
export const GH_PHONE = /^0[235]\d{8}$/;

export const isGhanaPhone = (v: string) => GH_PHONE.test(normalisePhone(v));
