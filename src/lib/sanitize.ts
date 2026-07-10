/**
 * Função utilitária de higienização para prevenir ataques de Cross-Site Scripting (XSS).
 * Escapa caracteres HTML perigosos e remove tags scripts.
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return ''
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim()
}
