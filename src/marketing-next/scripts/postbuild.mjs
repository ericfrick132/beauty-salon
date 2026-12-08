// Después de `next build` (output: export): cada landing de país declara su idioma en <html lang>.
// Next fija el <html> en el layout raíz (es-AR) y no se puede variar por ruta sin un layout raíz por país.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'out');
const LANGS = { uy: 'es-UY', mx: 'es-MX', es: 'es-ES' };

for (const [slug, lang] of Object.entries(LANGS)) {
  for (const file of [join(out, `${slug}.html`), join(out, slug, 'index.html')]) {
    if (!existsSync(file)) continue;
    const html = readFileSync(file, 'utf8');
    const next = html.replace(/<html lang="[^"]*"/, `<html lang="${lang}"`);
    if (next === html) throw new Error(`postbuild: no encontré <html lang> en ${file}`);
    writeFileSync(file, next);
    console.log(`postbuild: ${slug} → lang="${lang}"`);
  }
}
