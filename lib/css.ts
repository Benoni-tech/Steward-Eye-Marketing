/**
 * A link made safe for CSS `url("...")`. Only escapes what could break out of the quotes.
 * Don't encodeURI it: Firebase Storage links already hold %2F, and re-encoding turns them into %252F (a 404).
 */
export const cssUrl = (u: string) => `url("${u.replace(/["\\\n\r]/g, (c) => '\\' + c.charCodeAt(0).toString(16) + ' ')}")`;
