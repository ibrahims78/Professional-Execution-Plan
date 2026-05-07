export function sanitizeForCodeInjection(str: string): string {
  return str
    .replace(/`/g,    "'")
    .replace(/\\/g,   '\\\\')
    .replace(/\$\{/g, '\\${')
    .replace(/</g,    '&lt;')
    .replace(/>/g,    '&gt;')
    .replace(/"/g,    '\\"')
    .trim()
    .slice(0, 200);
}

export function sanitizeForJson(str: string): string {
  return JSON.stringify(str).slice(1, -1);
}

export function sanitizeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}
