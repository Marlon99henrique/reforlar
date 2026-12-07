// Checagem estrutural do site. Sem dependências: só Node e node:assert.
// Uso: node tests/check-site.mjs
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');

const html = read('index.html');

// Idioma
assert.match(html, /<html[^>]*lang="pt-BR"/, 'html deve ter lang="pt-BR"');

// Seções obrigatórias
for (const id of ['topo', 'servicos', 'como-funciona', 'obras', 'depoimentos', 'atendimento']) {
  assert.match(html, new RegExp(`id="${id}"`), `falta a seção id="${id}"`);
}

// Links de WhatsApp: pelo menos três, todos com a classe whatsapp-link
const linkTags = html.match(/<a\b[^>]*whatsapp-link[^>]*>/g) ?? [];
assert.ok(linkTags.length >= 3, `esperava >= 3 links .whatsapp-link, achei ${linkTags.length}`);

// Cada link de WhatsApp aponta para '#' (JS preenche depois) ou para wa.me
for (const tag of linkTags) {
  const href = tag.match(/href="([^"]*)"/);
  assert.ok(href, `link de WhatsApp sem href: ${tag}`);
  assert.ok(
    href[1] === '#' || href[1].startsWith('https://wa.me/'),
    `href inesperado em link de WhatsApp: ${href[1]}`,
  );
}

// Botão fixo
assert.match(html, /class="[^"]*whatsapp-float[^"]*"/, 'falta o botão fixo .whatsapp-float');

// Recursos: exatamente um CSS local e um JS local
const cssTags = html.match(/<link[^>]*rel="stylesheet"[^>]*>/g) ?? [];
assert.equal(
  cssTags.filter((t) => t.includes('href="css/styles.css"')).length,
  1,
  'deve haver exatamente um <link rel="stylesheet" href="css/styles.css">',
);
const mainScripts = html.match(/<script[^>]*src="js\/main\.js"[^>]*>/g) ?? [];
assert.equal(mainScripts.length, 1, 'deve haver exatamente um <script src="js/main.js">');

// GSAP via CDN
assert.match(html, /cdn\.jsdelivr\.net\/npm\/gsap@3\/dist\/gsap\.min\.js/, 'falta o GSAP via CDN');
assert.match(html, /ScrollTrigger\.min\.js/, 'falta o ScrollTrigger via CDN');

console.log('check-site: estrutura OK');
