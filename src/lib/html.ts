import sanitizeHtml from 'sanitize-html';

/**
 * Limpia el HTML que sale del editor antes de guardarlo: solo sobreviven las
 * etiquetas que el editor sabe producir. Nada de scripts ni atributos raros.
 */
export function cleanHtml(dirty: string): string {
  const clean = sanitizeHtml(dirty, {
    allowedTags: ['p', 'h2', 'h3', 'blockquote', 'ul', 'ol', 'li', 'strong', 'em', 'u', 's', 'a', 'img', 'br', 'hr'],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt', 'title'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer' }),
    },
  });

  // El editor siempre deja un párrafo vacío al final para poder seguir escribiendo.
  return clean.replace(/(?:<p>(?:\s|<br\s*\/?>)*<\/p>\s*)+$/, '');
}

export function plainText(html: string): string {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} });
}

const WORDS_PER_MINUTE = 200;

export function readingMinutes(html: string): number {
  const words = plainText(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** "Una libreta en el bolsillo" → "una-libreta-en-el-bolsillo" */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');
}

export interface Heading {
  id: string;
  text: string;
}

/** Pone un id a cada título (h2) para que el índice lateral pueda enlazarlo. */
export function withHeadingIds(html: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const used = new Set<string>();

  const result = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_match, inner: string) => {
    const text = plainText(inner).trim();
    const base = slugify(text) || 'seccion';
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    headings.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });

  return { html: result, headings };
}
