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

// Estilos (Task 2)
const css = readFileSync(join(root, 'css/styles.css'), 'utf8');
assert.match(css, /:root\s*\{[^}]*--cor-acento\s*:/s, 'css: --cor-acento deve estar em :root');
for (const v of ['--cor-fundo', '--cor-texto', '--cor-madeira', '--fonte-titulo', '--fonte-texto']) {
  assert.match(css, new RegExp(`${v}\\s*:`), `css: falta a variável ${v}`);
}
assert.match(css, /@media\s*\(min-width:\s*768px\)/, 'css: falta breakpoint de 768px');
assert.match(css, /\.whatsapp-float\s*\{[^}]*position:\s*fixed/s, 'css: .whatsapp-float deve ser position: fixed');
assert.match(css, /prefers-reduced-motion/, 'css: falta regra prefers-reduced-motion');

// Script (Task 3)
const js = readFileSync(join(root, 'js/main.js'), 'utf8');
assert.ok(js.includes("const WHATSAPP_NUMBER = '5561981964972'"), 'js: número do WhatsApp deve ser 5561981964972');
assert.match(js, /function buildWhatsAppUrl\s*\(/, 'js: falta function buildWhatsAppUrl');
assert.match(js, /encodeURIComponent/, 'js: mensagem do WhatsApp deve ser codificada');

// Movimento (Task 4)
assert.match(js, /matchMedia\(\s*'\(prefers-reduced-motion: reduce\)'\s*\)/, 'js: falta checagem de prefers-reduced-motion');
assert.match(js, /ScrollTrigger/, 'js: falta ScrollTrigger');
const revealCount = (html.match(/class="[^"]*\breveal\b[^"]*"/g) ?? []).length;
assert.ok(revealCount >= 6, `html: esperava >= 6 elementos .reveal, achei ${revealCount}`);

// Publicação (Task 5)
assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/, 'html: falta meta viewport');
assert.match(html, /<meta name="description"/, 'html: falta meta description');
assert.ok(!html.includes('5561981964972'), 'html: o número não deve estar escrito no HTML (só em js/main.js)');
const todos = (html.match(/TODO/g) ?? []).length;
console.log(`check-site: ${todos} marcadores TODO no HTML (textos provisórios)`);

console.log('check-site: estrutura, estilos e script OK');
