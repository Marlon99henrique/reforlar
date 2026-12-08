# Site da Reforlar: plano de implementação

> **Substituído em 2026-12-08.** Este plano era do rascunho da manhã. O site agora segue o design [2026-12-08-reforlar-luz-de-sanca-design.md](../specs/2026-12-08-reforlar-luz-de-sanca-design.md) e o plano novo dele.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir um site de uma página para a Reforlar (reformas residenciais: elétrica, gesso e pintura), com botão de WhatsApp como ação principal e movimento suave.

**Architecture:** HTML, CSS e JavaScript puros, sem build. GSAP carregado por CDN para o movimento. Uma página (`index.html`), um arquivo de estilos e um de scripts. Um script de checagem em Node, sem dependências, verifica a estrutura do HTML.

**Tech Stack:** HTML5, CSS3 (variáveis, grid, flexbox), JavaScript (ES2020), GSAP 3 com ScrollTrigger via CDN, Node.js (apenas para o script de checagem, sem pacotes). Publicação: GitHub Pages.

**Spec:** [docs/superpowers/specs/2026-12-07-reforlar-site-design.md](../specs/2026-12-07-reforlar-site-design.md)

## Global Constraints

- Sem framework e sem etapa de build.
- Idioma da página: `lang="pt-BR"`.
- Número do WhatsApp fica em um único lugar: a constante `WHATSAPP_NUMBER` em `js/main.js`. Número real: `5561981964972` (55 = Brasil, 61 = DDD, 981964972 = celular). Todos os links `wa.me` são montados a partir dela.
- Mensagem pré-preenchida do WhatsApp: `Olá! Vi o site da Reforlar e gostaria de um orçamento.`
- O movimento deve respeitar `prefers-reduced-motion`.
- Nenhuma imagem real é usada. Espaços reservados têm proporção fixa.

## Review Focus

- Celular estreito (320px): o botão fixo do WhatsApp não cobre o conteúdo nem o rodapé.
- JavaScript desligado ou GSAP não carregado: o conteúdo continua visível, sem sumir por animação.
- Usuário com `prefers-reduced-motion`: nenhuma animação de entrada, o conteúdo aparece direto.
- Textos longos de serviços e depoimentos não quebram o layout em telas pequenas.
- Links `wa.me` com a mensagem codificada corretamente (espaços e acentos).

---

## File Structure

- `index.html`: estrutura de todas as seções, links de WhatsApp, carregamento de CSS, GSAP e JS.
- `css/styles.css`: variáveis de cor e tipografia, layout responsivo, botão fixo, estados de hover, regra de movimento reduzido.
- `js/main.js`: constante `WHATSAPP_NUMBER`, função que monta o link, animações com GSAP e ScrollTrigger.
- `tests/check-site.mjs`: script Node que lê `index.html`, `css/styles.css` e `js/main.js` e verifica as regras do plano.
- `assets/placeholders/`: vazio por enquanto; espaços reservados são feitos em CSS.

## Interfaces entre arquivos

- IDs de seção usados em JS e nos links: `#topo`, `#servicos`, `#como-funciona`, `#obras`, `#depoimentos`, `#atendimento`.
- Classe `.whatsapp-link` marca todo link de WhatsApp. O script de checagem conta essas ocorrências.
- Classe `.reveal` marca elementos que entram com animação ao rolar.
- `js/main.js` expõe `WHATSAPP_NUMBER` e `buildWhatsAppUrl(message)`, que retorna a URL `https://wa.me/<numero>?text=<mensagem codificada>`.

---

### Task 0: Repositório local

**Files:**
- Create: `.gitignore`

- [ ] **Step 1: Verificar o Node.js**

Run: `node --version`
Expected: uma versão 18 ou superior. Se não estiver instalado, instale antes de seguir.

- [ ] **Step 2: Iniciar o repositório**

Run: `git init` (na pasta `d:\Estudos e projetos\sites\Reforlar`)
Expected: "Initialized empty Git repository".

- [ ] **Step 3: Criar `.gitignore`**

```
node_modules/
.DS_Store
Thumbs.db
```

- [ ] **Step 4: Commit inicial**

```bash
git add .gitignore docs/
git commit -m "chore: inicia repositório e registra design do site"
```

---

### Task 1: Esqueleto HTML com todas as seções e o script de checagem

**Files:**
- Create: `index.html`
- Create: `tests/check-site.mjs`

**Interfaces:**
- Consumes: nada.
- Produces: IDs de seção listados em "Interfaces entre arquivos"; classe `.whatsapp-link` em cada link de WhatsApp.

- [ ] **Step 1: Escrever o script de checagem (falha primeiro)**

`tests/check-site.mjs` lê `index.html` e confere, com `assert` do módulo `node:assert`:
- `<html lang="pt-BR">`.
- Os seis IDs de seção existem.
- Há pelo menos três ocorrências de `class="... whatsapp-link ..."`.
- Os links apontam para `href="#"` ou para `wa.me` (nenhum link quebrado de outro tipo).
- Existe exatamente um `<script src="js/main.js">` e um `<link rel="stylesheet" href="css/styles.css">`.

- [ ] **Step 2: Rodar e ver falhar**

Run: `node tests/check-site.mjs`
Expected: FAIL, porque `index.html` ainda não existe.

- [ ] **Step 3: Criar `index.html`**

Estrutura, de cima para baixo, com textos provisórios marcados como `TODO`:
- `<header id="topo">`: nome "Reforlar", frase de apresentação, botão `.whatsapp-link` "Chamar no WhatsApp".
- `<section id="servicos">`: três cartões (Elétrica, Gesso, Pintura), cada um com título e um parágrafo.
- `<section id="como-funciona">`: quatro passos (Contato, Visita, Orçamento, Execução).
- `<section id="obras">`: galeria com seis espaços reservados (`<div class="placeholder">`).
- `<section id="depoimentos">`: três cartões com texto `TODO: depoimento de cliente` e marcados como provisórios.
- `<section id="atendimento">`: cidade e bairros como `TODO`, e um link `.whatsapp-link`.
- `<footer>`: nome, ano e um link `.whatsapp-link`.
- Botão fixo `.whatsapp-link.whatsapp-float` fora das seções.
- `<link rel="stylesheet" href="css/styles.css">` no `<head>`, `<script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js">` e `<script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/ScrollTrigger.min.js">` antes do fechamento do `<body>`, e `<script src="js/main.js" defer>`.

- [ ] **Step 4: Rodar e ver passar**

Run: `node tests/check-site.mjs`
Expected: PASS, sem saída de erro.

- [ ] **Step 5: Commit**

```bash
git add index.html tests/check-site.mjs
git commit -m "feat: adiciona esqueleto HTML com seções e checagem de estrutura"
```

---

### Task 2: Estilos, layout responsivo e botão fixo

**Files:**
- Create: `css/styles.css`
- Modify: `tests/check-site.mjs` (acrescentar checagens de CSS)

**Interfaces:**
- Consumes: classes e IDs da Task 1.
- Produces: variáveis CSS `--cor-fundo`, `--cor-texto`, `--cor-madeira`, `--cor-acento` (WhatsApp), `--fonte-titulo`, `--fonte-texto`.

- [ ] **Step 1: Acrescentar checagens de CSS ao script (falham primeiro)**

Em `tests/check-site.mjs`, verificar que `css/styles.css` existe e contém:
- `--cor-acento` declarado em `:root`.
- `@media (min-width: 768px)`.
- `position: fixed` aplicado a `.whatsapp-float`.
- `prefers-reduced-motion`.

- [ ] **Step 2: Rodar e ver falhar**

Run: `node tests/check-site.mjs`
Expected: FAIL com mensagem sobre `css/styles.css` ausente.

- [ ] **Step 3: Escrever `css/styles.css`**

Paleta inicial: fundo creme, texto madeira escura, acento quente para o WhatsApp. Layout mobile primeiro, com grid de duas colunas a partir de 768px. O botão `.whatsapp-float` fica fixo no canto inferior direito e ganha `padding-bottom` na `body` para não cobrir o rodapé. Espaços reservados (`.placeholder`) usam `aspect-ratio: 4 / 3` e fundo com gradiente neutro.

- [ ] **Step 4: Rodar e ver passar**

Run: `node tests/check-site.mjs`
Expected: PASS.

- [ ] **Step 5: Verificação visual**

Abrir `index.html` no navegador e conferir em largura de celular (320px) e de desktop. Conferir se o botão fixo não cobre o rodapé nem o último parágrafo.
Expected: layout legível nas duas larguras, sem rolagem horizontal.

- [ ] **Step 6: Commit**

```bash
git add css/styles.css tests/check-site.mjs
git commit -m "feat: adiciona estilos responsivos e botão fixo do WhatsApp"
```

---

### Task 3: Número e link do WhatsApp em JavaScript

**Files:**
- Create: `js/main.js`
- Modify: `tests/check-site.mjs` (acrescentar checagens de JS)

**Interfaces:**
- Consumes: classe `.whatsapp-link` da Task 1.
- Produces: `WHATSAPP_NUMBER` (string) e `buildWhatsAppUrl(message)` (retorna string).

- [ ] **Step 1: Acrescentar checagens de JS ao script (falham primeiro)**

Verificar que `js/main.js` existe e contém `const WHATSAPP_NUMBER = '5500000000000'` e `function buildWhatsAppUrl`.

- [ ] **Step 2: Rodar e ver falhar**

Run: `node tests/check-site.mjs`
Expected: FAIL, porque `js/main.js` ainda não existe.

- [ ] **Step 3: Implementar `js/main.js` (parte do WhatsApp)**

- `const WHATSAPP_NUMBER = '5500000000000';`
- `function buildWhatsAppUrl(message)` retorna `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`.
- Ao carregar, percorre `document.querySelectorAll('.whatsapp-link')` e define `href` com `buildWhatsAppUrl('Olá! Vi o site da Reforlar e gostaria de um orçamento.')`.

- [ ] **Step 4: Rodar e ver passar**

Run: `node tests/check-site.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add js/main.js tests/check-site.mjs
git commit -m "feat: monta links de WhatsApp a partir de um único número"
```

---

### Task 4: Movimento com GSAP e reveal ao rolar

**Files:**
- Modify: `js/main.js`
- Modify: `tests/check-site.mjs` (checagens de movimento)

**Interfaces:**
- Consumes: classe `.reveal` (acrescentada no HTML nesta task), `gsap` e `ScrollTrigger` globais do CDN.
- Produces: nada consumido por outra task.

- [ ] **Step 1: Acrescentar checagens (falham primeiro)**

Verificar que `js/main.js` contém `matchMedia('(prefers-reduced-motion: reduce)')` e `ScrollTrigger`, e que `index.html` tem pelo menos seis elementos com `class="reveal"`.

- [ ] **Step 2: Rodar e ver falhar**

Run: `node tests/check-site.mjs`
Expected: FAIL nas novas checagens.

- [ ] **Step 3: Implementar o movimento**

- Adicionar `class="reveal"` aos cartões de serviço, passos, obras, depoimentos e blocos de atendimento em `index.html`.
- Em `js/main.js`: se `matchMedia('(prefers-reduced-motion: reduce)').matches` for verdadeiro, sair sem animar. Se `window.gsap` não existir, sair também, para que o conteúdo continue visível.
- Caso contrário, registrar `ScrollTrigger`, animar o topo na entrada (`opacity` e `y`) e animar cada `.reveal` quando entrar na tela (`start: 'top 85%'`), com duração de 0,6s.

- [ ] **Step 4: Rodar e ver passar**

Run: `node tests/check-site.mjs`
Expected: PASS.

- [ ] **Step 5: Verificação no navegador**

Abrir a página com e sem "reduzir movimento" no sistema. Com GSAP desligado (bloquear o CDN no DevTools), o conteúdo precisa continuar visível.
Expected: animação suave com movimento normal; sem animação com movimento reduzido; conteúdo visível sem GSAP.

- [ ] **Step 6: Commit**

```bash
git add index.html js/main.js tests/check-site.mjs
git commit -m "feat: adiciona movimento de entrada e reveal ao rolar"
```

---

### Task 5: Textos, revisão e prontidão para o GitHub Pages

**Files:**
- Modify: `index.html`
- Modify: `js/main.js` (apenas se a Review Focus pedir ajuste)

**Interfaces:**
- Consumes: todas as anteriores.
- Produces: site pronto para publicação.

- [ ] **Step 1: Acrescentar checagens finais ao script**

Verificar que `index.html` não contém `5561981964972` escrito diretamente (o número deve vir só de `js/main.js`), que `index.html` tem `<meta name="viewport">`, e que não há `TODO` fora dos textos marcados como provisórios (contar e exibir).

- [ ] **Step 2: Rodar e ver falhar**

Run: `node tests/check-site.mjs`
Expected: FAIL se o número estiver escrito no HTML ou se faltar o viewport.

- [ ] **Step 3: Ajustar `index.html`**

Adicionar `<meta name="viewport" content="width=device-width, initial-scale=1">`, `<title>Reforlar | Reformas residenciais</title>` e `<meta name="description">`. Trocar qualquer número escrito direto por links que usam `.whatsapp-link` sem `href` fixo.

- [ ] **Step 4: Rodar e ver passar**

Run: `node tests/check-site.mjs`
Expected: PASS.

- [ ] **Step 5: Conferir cada item da Review Focus**

Para cada linha da seção "Review Focus", verificar no navegador ou no código e registrar o resultado. Corrigir o que falhar.
Expected: os cinco itens verificados e documentados.

- [ ] **Step 6: Commit**

```bash
git add index.html js/main.js
git commit -m "chore: finaliza metadados e checagens para publicação"
```

---

## Publicação (fora deste plano)

Criar o repositório no GitHub e ativar o GitHub Pages só depois da aprovação do seu irmão. Isso envolve sua conta do GitHub e tornar o site público, então pedirei confirmação antes.
