# Site da Reforlar "Luz de sanca": plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir o site de uma página da Reforlar na identidade "Luz de sanca", a partir do modelo aprovado, e publicar a prévia no GitHub Pages.

**Architecture:** É a mesma base do site da Upgrade Lab. HTML, CSS e JavaScript puros ficam em `site/`, e o GitHub Actions publica essa pasta depois dos testes.
- `config.js` guarda o número, as mensagens e as chaves.
- `whatsapp.js` tem as funções puras, testadas no Node.
- `main.js` liga as partes da página, cada uma protegida, e tira a classe `sem-js` no fim.
- O HTML já traz o estado final de tudo, então funciona sem JavaScript. O JavaScript prepara o começo das animações e anima.

**Tech Stack:**
- HTML5, CSS3 e JavaScript em scripts clássicos com `defer`.
- Python 3.12 com `unittest` (testes da página) e Node 26 com `node --test` (testes das funções).
- Pillow 13 (imagens).
- GitHub Actions, GitHub Pages e `gh`.

**Spec:** [docs/superpowers/specs/2026-12-08-reforlar-luz-de-sanca-design.md](../specs/2026-12-08-reforlar-luz-de-sanca-design.md).
- **Modelo:** [docs/superpowers/specs/2026-12-08-reforlar-luz-de-sanca-modelo.html](../specs/2026-12-08-reforlar-luz-de-sanca-modelo.html). As "linhas do modelo" citadas abaixo são desse arquivo.
- **Projeto de referência:** `d:\Estudos e projetos\sites\site minha loja`, chamado aqui de **UL**.

## Global Constraints

- **Tecnologia:** HTML, CSS e JS puros. Sem biblioteca, sem build e nada carregado de fora (sem Google Fonts, sem CDN).
- **Publicação:** só a pasta `site/` vai para a internet, pelo `.github/workflows/publicar.yml`. Antes, rodam `python -m unittest discover -s testes -v` e `node --test testes/`.
- **WhatsApp:**
  - o número fica em `config.js` como `61981964972`;
  - o link é `https://wa.me/5561981964972?text=...`;
  - toda mensagem começa com `Olá! Vi o site da Reforlar`.
- **Cores:** Noite #15110E, Cartão #1F1914, Gesso #F4EEE6, Texto #CBBFB2, Apoio #9C8F82, Âmbar #FFB45E, Âmbar claro #FFC27A, Argila #E39A72.
  - Texto sobre botão âmbar: #1A120B.
  - Verde do WhatsApp: #25D366.
  - Marcador da prévia: #C2D0D6.
  - Fundo do rodapé: #0F0C0A.
  - Contraste mínimo de 4.5:1 em todo texto.
- **Letras:**
  - Fraunces 600 e Fraunces itálico 500 nos títulos;
  - Manrope 400, 600 e 700 no texto;
  - arquivos woff2 locais, subconjunto latin, com `font-display: swap`.
- **Sem JavaScript:**
  - o `<html class="sem-js">` começa com essa classe;
  - `main.js` só tira `sem-js` no fim de `iniciar()`, se todas as partes iniciaram;
  - cada parte começa com `if (!alvo) return;`, porque a Política de Privacidade também carrega o `main.js`.
- **Movimento:**
  - O CSS padrão é o **estado final**.
  - Estados de começo de animação só valem dentro de `@media (prefers-reduced-motion: no-preference)` e com `html:not(.sem-js)`.
  - A exceção é a cena do início, que usa `html.tocar` (Task 4).
  - Animação `infinite` só dentro de `@media (prefers-reduced-motion: no-preference)`.
- **Telas:** cabe em 1366×768 e em 360 px de largura. Alvos de toque com pelo menos 44 px.
- **Nada inventado:**
  - sem "R$", sem estrelas (★, ☆) e sem `aggregateRating`;
  - nenhum texto de exemplo visível;
  - conteúdo de exemplo só dentro de seção com `hidden`, marcado com `data-exemplo`.
- **Segurança:** o que a pessoa digita nunca vira HTML. O `main.js` não usa `innerHTML` nem `insertAdjacentHTML`.
- **Voz:** "você" para o cliente e "a gente" para a Reforlar, em português do Brasil.
- **Endereço:** `https://marlon99henrique.github.io/reforlar/`. A fase atual é a prévia, com `<meta name="robots" content="noindex">`.
- **Commits:**
  - commits locais no ramo `site-reforlar`;
  - mensagens em português, no estilo `feat:`, `fix:`, `chore:` ou `docs:`, terminando com a linha `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Push:**
  - `git push` só na Task 9 (o Marlon autorizou a prévia em 2026-12-08);
  - o ramo acompanha `origin/main`, então nunca rode `git push` sem destino.
- **Comandos:** rodam da raiz do repositório (`d:\Estudos e projetos\sites\Reforlar`), no Git Bash.

## Review Focus

1. **Toque durante a demonstração automática.** A pessoa toca numa cor ou num teto antes ou durante o "toca sozinha". Vale a escolha dela: a automática não passa por cima. Teste: Task 5, `test_escolha_da_pessoa_vence_a_automatica`.
2. **Pontuação e maiúscula nos campos.** Nome ou bairro com pontuação no fim ("Ana.", "Guará,") ou detalhe em minúscula: a mensagem sai sem pontuação dobrada e com maiúscula no detalhe. Teste: Task 3.
3. **Formulário incompleto.** Vazio, só com espaços ou sem serviço marcado: não abre o WhatsApp, mostra o aviso daquele campo e põe o foco nele. Testes: Task 3 e Task 7.
4. **Uso pelo teclado.** No comparador, nas opções e no formulário, o foco fica visível. No comparador, as setas movem a linha. Teste: Task 6, `test_comparador_acessivel`.
5. **Chave ligada com exemplo no lugar.** Por exemplo, `obras: true` com os desenhos ainda lá: os testes falham antes de publicar. Teste: Task 6, `seção com a chave ligada não pode ter conteúdo de exemplo`.

---

### Task 1: Estrutura do projeto e publicação automática

**Files:**
- Delete: `index.html`, `css/styles.css`, `js/main.js`, `tests/check-site.mjs` (rascunho da manhã)
- Create: `.github/workflows/publicar.yml` (cópia exata de UL `.github/workflows/publicar.yml`)
- Create: `.gitattributes` (cópia de UL `.gitattributes` mais a linha `*.webp binary`)
- Modify: `.gitignore`. Conteúdo final, uma linha cada: `__pycache__/`, `*.pyc`, `node_modules/`, `.DS_Store`, `Thumbs.db`, `.superpowers/`
- Create: `testes/test_site.py`

**Interfaces:**
- Produces (`testes/test_site.py`, copiados de UL `testes/test_site.py`): docstring e imports das linhas 1–17; `ler`, `Pagina` e `analisar` (linhas 20–63); `Trecho`, `trecho` e `arquivos_do_site` (183–234); `tamanho_png` (416–421); `blocos_media`, `regra` e `corpo_da_funcao` (648–682). Também a constante nova `FASE = "previa"`, com o comentário `# troque para "lancamento" quando o irmão confirmar os textos (LEIAME)`.

- [ ] **Step 1: Write the failing test** (no fim de `testes/test_site.py`)

```python
class TestPublicacao(unittest.TestCase):
    def test_so_a_pasta_site_vai_para_a_internet(self):
        wf = (RAIZ / ".github" / "workflows" / "publicar.yml").read_text(encoding="utf-8")
        for trecho_ in ("path: site", "python -m unittest discover -s testes -v",
                        "node --test testes/", "needs: testes"):
            self.assertIn(trecho_, wf)

    def test_rascunho_da_manha_saiu(self):
        for velho in ("index.html", "css", "js", "tests"):
            self.assertFalse((RAIZ / velho).exists(), f"{velho} do rascunho ainda está na raiz")
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `python -m unittest discover -s testes -v`
Expected: 2 erros/falhas (`publicar.yml` não existe; `index.html` ainda existe).

- [ ] **Step 3: Remove the draft and create the files**

Run: `git rm -q index.html css/styles.css js/main.js tests/check-site.mjs`. Depois copie o workflow e o `.gitattributes` e reescreva o `.gitignore` como acima.

- [ ] **Step 4: Run the tests and make sure they pass**

Run: `python -m unittest discover -s testes -v`
Expected: `Ran 2 tests ... OK`

- [ ] **Step 5: Commit**

```bash
git add -A .github .gitattributes .gitignore testes
git commit -m "chore: troca o rascunho pela estrutura do site da Upgrade Lab" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Cores e letras

**Files:**
- Create: `site/fonts/fraunces-600.woff2`, `site/fonts/fraunces-500-italico.woff2`, `site/fonts/manrope.woff2`
- Create: `site/css/cores-e-fontes.css`
- Test: `testes/test_site.py` (classe `TestCoresEFontes`)

**Interfaces:**
- Produces (variáveis de `:root`, usadas por todo o `estilo.css`):
  - Cores: `--cor-noite`, `--cor-cartao`, `--cor-gesso`, `--cor-texto`, `--cor-apoio`, `--cor-ambar`, `--cor-ambar-claro`, `--cor-argila`, `--cor-tinta-botao`, `--cor-whatsapp`, `--cor-marcador`, `--cor-rodape`, mais `--cor-linha: rgba(244,238,230,.10)` e `--cor-linha-forte: rgba(244,238,230,.20)`.
  - Letras: `--fonte-titulo: "Fraunces", Georgia, serif` e `--fonte-texto: "Manrope", system-ui, sans-serif`.
  - Medida: `--largura-max: 1180px`.

- [ ] **Step 1: Write the failing test**

```python
class TestCoresEFontes(unittest.TestCase):
    CORES = {
        "--cor-noite": "#15110e", "--cor-cartao": "#1f1914", "--cor-gesso": "#f4eee6",
        "--cor-texto": "#cbbfb2", "--cor-apoio": "#9c8f82", "--cor-ambar": "#ffb45e",
        "--cor-ambar-claro": "#ffc27a", "--cor-argila": "#e39a72", "--cor-tinta-botao": "#1a120b",
        "--cor-whatsapp": "#25d366", "--cor-marcador": "#c2d0d6", "--cor-rodape": "#0f0c0a",
    }
    FONTES = {"fraunces-600.woff2", "fraunces-500-italico.woff2", "manrope.woff2"}
    # test_cores_exatas: igual ao UL (linhas 83-88), com o CORES acima.
    # test_fontes_locais_existem: igual ao UL (linhas 90-102), esperando 3 blocos
    #   @font-face e o FONTES acima; e cada arquivo começa com b"wOF2".

    def test_manrope_variavel_cobre_400_a_700(self):
        css = ler("css/cores-e-fontes.css")
        bloco = [b for b in re.findall(r"@font-face\s*{([^}]*)}", css) if "manrope.woff2" in b][0]
        self.assertRegex(bloco, r"font-weight:\s*400 700")
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `python -m unittest testes.test_site.TestCoresEFontes -v`
Expected: FAIL/ERROR (`cores-e-fontes.css` não existe).

- [ ] **Step 3: Download the fonts**

São os subconjuntos "latin" que o Google Fonts serve para `Fraunces:ital,wght@0,600;1,500` e `Manrope:wght@400;600;700`. A Manrope vem num arquivo só, variável, para os três pesos.

```bash
mkdir -p site/fonts
curl -sL -o site/fonts/fraunces-600.woff2 "https://fonts.gstatic.com/s/fraunces/v38/6NUh8FyLNQOQZAnv9bYEvDiIdE9Ea92uemAk_WBq8U_9v0c2Wa0K7iN7hzFUPJH58nib1603gg7S2nfgRYIcaRyTCf7T.woff2"
curl -sL -o site/fonts/fraunces-500-italico.woff2 "https://fonts.gstatic.com/s/fraunces/v38/6NVf8FyLNQOQZAnv9ZwNjucMHVn85Ni7emAe9lKqZTnbB-gzTK0K1ChJdt9vIVYX9G37lvd9sPEKsxx664UJf1h5Tc7RrU8.woff2"
curl -sL -o site/fonts/manrope.woff2 "https://fonts.gstatic.com/s/manrope/v23/xn7gYHE41ni1AdIRggexSg.woff2"
```

- [ ] **Step 4: Write `site/css/cores-e-fontes.css`**

Segue o formato de UL `site/css/cores-e-fontes.css`: um comentário de cabeçalho explicando, em linguagem simples, que trocar este arquivo muda a cara do site. Depois vêm:
- três `@font-face`:
  - Fraunces normal 600 → `fraunces-600.woff2`;
  - Fraunces itálico 500 → `fraunces-500-italico.woff2`;
  - Manrope normal `400 700` → `manrope.woff2`;
- o `:root` com as variáveis do bloco Interfaces.

- [ ] **Step 5: Run the tests and make sure they pass**

Run: `python -m unittest discover -s testes -v`
Expected: OK (5 testes).

- [ ] **Step 6: Commit**

```bash
git add site/fonts site/css/cores-e-fontes.css testes/test_site.py
git commit -m "feat: adiciona cores e letras da identidade Luz de sanca" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Funções do WhatsApp e configuração

**Files:**
- Create: `site/js/whatsapp.js`, `site/js/config.js`, `scripts/mostrar_links.js` (cópia exata do UL), `testes/whatsapp.test.js`

**Interfaces:**
- Produces (`whatsapp.js`: globais no navegador e `module.exports` no Node):
  - `PREFIXO = 'Olá! Vi o site da Reforlar'`
  - `limparNumero(numero) -> string` e `montarLinkWhatsApp(numero, mensagem) -> string`: cópia exata do UL.
  - `juntarServicos(lista: string[]) -> string`: '' / 'a' / 'a e b' / 'a, b e c'.
  - `mensagemDaCor(nome: string) -> string`: `${PREFIXO} e quero pintar com a cor ${nome}.`
  - `primeiroCampoFaltando({ nome = '', bairro = '', servicos = [] }) -> 'nome' | 'bairro' | 'servicos' | null`
  - `montarMensagemFormulario({ nome = '', bairro = '', servicos = [], detalhe = '' }) -> string | null`
  - `partesDaPrevia({ nome = '', bairro = '', servicos = [], detalhe = '' }) -> Array<{ texto: string, vazio?: true }>`
- **Regras do texto** (valem para a mensagem e para a prévia):
  - nome e bairro passam por `trim()` e perdem a pontuação do fim (`/[\s.,;:!?]+$/`);
  - o detalhe passa por `trim()`, ganha a primeira letra maiúscula e ponto final se não terminar em `.`, `!` ou `?`.
- **Mensagem:** `${PREFIXO}. Sou ${nome}, de ${bairro}. Quero um orçamento de ${juntarServicos(servicos)}.`, e mais `' ' + detalhe` se houver detalhe. Retorna `null` se `primeiroCampoFaltando(...)` não for `null`.
- **Prévia:** são os mesmos pedaços. Um campo vazio vira `{ texto: 'seu nome' | 'seu bairro' | 'pintura, elétrica ou gesso', vazio: true }`.
- Produces (`config.js`): o objeto `CONFIG`, com `module.exports` no fim, como no UL.
  - `geral: { nomeEmpresa: 'Reforlar', whatsapp: '61981964972', email: '', instagram: '' }`.
  - `mensagens`, com estes textos exatos:
    - `padrao`: 'Olá! Vi o site da Reforlar e quero falar sobre uma reforma.'
    - `hero`: 'Olá! Vi o site da Reforlar e quero pedir um orçamento.'
    - `flutuante`: 'Olá! Vi o site da Reforlar e tenho uma dúvida.'
    - `contato`: 'Olá! Vi o site da Reforlar e quero um orçamento.'
    - `pintura`: 'Olá! Vi o site da Reforlar e quero pintar com a cor Verde sálvia.'
    - `eletrica`: 'Olá! Vi o site da Reforlar e preciso de um eletricista.'
    - `gesso`: 'Olá! Vi o site da Reforlar e quero um teto com sanca e luz embutida.'
  - `mostrar: { obras: false, quemFaz: false, opinioes: false, perguntas: false }`.
  - Comentários em linguagem simples, como no UL, explicam cada parte.

- [ ] **Step 1: Write the failing tests** (`testes/whatsapp.test.js`)

```js
// Cabeçalho como no UL (linhas 1-15), importando também PREFIXO, juntarServicos,
// mensagemDaCor e primeiroCampoFaltando. Os 7 testes de limparNumero e
// montarLinkWhatsApp do UL (linhas 17-47) entram iguais.

test('juntarServicos: um, dois ou três serviços', () => {
  assert.equal(juntarServicos([]), '');
  assert.equal(juntarServicos(['pintura']), 'pintura');
  assert.equal(juntarServicos(['pintura', 'gesso']), 'pintura e gesso');
  assert.equal(juntarServicos(['pintura', 'elétrica', 'gesso']), 'pintura, elétrica e gesso');
});

test('mensagemDaCor: mensagem da demonstração de pintura', () => {
  assert.equal(mensagemDaCor('Azul petróleo'), 'Olá! Vi o site da Reforlar e quero pintar com a cor Azul petróleo.');
});

test('primeiroCampoFaltando: o primeiro campo vazio, na ordem da tela', () => {
  assert.equal(primeiroCampoFaltando({ nome: '  ', bairro: '', servicos: [] }), 'nome');
  assert.equal(primeiroCampoFaltando({ nome: 'Ana', bairro: '   ', servicos: ['pintura'] }), 'bairro');
  assert.equal(primeiroCampoFaltando({ nome: 'Ana', bairro: 'Guará', servicos: [] }), 'servicos');
  assert.equal(primeiroCampoFaltando({ nome: 'Ana', bairro: 'Guará', servicos: ['gesso'] }), null);
});

test('montarMensagemFormulario: com tudo preenchido', () => {
  assert.equal(
    montarMensagemFormulario({ nome: ' Ana ', bairro: 'Águas Claras', servicos: ['pintura', 'gesso'], detalhe: '' }),
    'Olá! Vi o site da Reforlar. Sou Ana, de Águas Claras. Quero um orçamento de pintura e gesso.');
});

test('montarMensagemFormulario: detalhe ganha maiúscula e ponto final', () => {
  assert.equal(
    montarMensagemFormulario({ nome: 'Ana', bairro: 'Guará', servicos: ['pintura'], detalhe: ' pintar 3 quartos e a sala ' }),
    'Olá! Vi o site da Reforlar. Sou Ana, de Guará. Quero um orçamento de pintura. Pintar 3 quartos e a sala.');
  assert.ok(montarMensagemFormulario({ nome: 'Ana', bairro: 'Guará', servicos: ['pintura'], detalhe: 'É urgente!' })
    .endsWith('de pintura. É urgente!'));
});

test('montarMensagemFormulario: pontuação no fim do nome e do bairro não dobra', () => {
  assert.equal(
    montarMensagemFormulario({ nome: 'Ana.', bairro: 'Guará,', servicos: ['elétrica'], detalhe: '' }),
    'Olá! Vi o site da Reforlar. Sou Ana, de Guará. Quero um orçamento de elétrica.');
});

test('montarMensagemFormulario: falta nome, bairro ou serviço → null', () => {
  assert.equal(montarMensagemFormulario({ nome: '   ', bairro: 'Guará', servicos: ['gesso'] }), null);
  assert.equal(montarMensagemFormulario({ nome: 'Ana', bairro: '', servicos: ['gesso'] }), null);
  assert.equal(montarMensagemFormulario({ nome: 'Ana', bairro: 'Guará', servicos: [] }), null);
});

const juntar = (partes) => partes.map((p) => p.texto).join('');

test('partesDaPrevia: com tudo preenchido, é igual à mensagem enviada', () => {
  const dados = { nome: 'Ana.', bairro: ' Guará ', servicos: ['pintura', 'elétrica', 'gesso'], detalhe: 'teto da sala' };
  assert.equal(juntar(partesDaPrevia(dados)), montarMensagemFormulario(dados));
});

test('partesDaPrevia: campos vazios viram marcadores', () => {
  const partes = partesDaPrevia({ nome: '', bairro: ' ', servicos: [], detalhe: '' });
  assert.deepEqual(partes.filter((p) => p.vazio).map((p) => p.texto),
    ['seu nome', 'seu bairro', 'pintura, elétrica ou gesso']);
  assert.equal(juntar(partes),
    'Olá! Vi o site da Reforlar. Sou seu nome, de seu bairro. Quero um orçamento de pintura, elétrica ou gesso.');
});

test('partesDaPrevia: o que a pessoa digita fica num pedaço só (nunca vira HTML)', () => {
  const partes = partesDaPrevia({ nome: '<b>Ana</b>', bairro: 'x', servicos: ['gesso'] });
  assert.ok(partes.some((p) => p.texto === '<b>Ana</b>' && !p.vazio));
});

test('CONFIG: forma, número e chaves', () => {
  assert.equal(CONFIG.geral.nomeEmpresa, 'Reforlar');
  assert.equal(CONFIG.geral.whatsapp, '61981964972');
  assert.deepEqual(Object.keys(CONFIG.mensagens).sort(),
    ['contato', 'eletrica', 'flutuante', 'gesso', 'hero', 'padrao', 'pintura']);
  assert.deepEqual(Object.keys(CONFIG.mostrar).sort(), ['obras', 'opinioes', 'perguntas', 'quemFaz']);
  for (const valor of Object.values(CONFIG.mostrar)) assert.equal(typeof valor, 'boolean');
});

test('toda mensagem do config começa com "Olá! Vi o site da Reforlar"', () => {
  for (const [chave, texto] of Object.entries(CONFIG.mensagens)) assert.ok(texto.startsWith(PREFIXO), chave);
});

test('a reserva da pintura é a mensagem do Verde sálvia', () => {
  assert.equal(CONFIG.mensagens.pintura, mensagemDaCor('Verde sálvia'));
});
```

- [ ] **Step 2: Run them to make sure they fail**

Run: `node --test testes/`
Expected: FAIL (`Cannot find module ... whatsapp.js`).

- [ ] **Step 3: Write `site/js/whatsapp.js` and `site/js/config.js`, and copy `scripts/mostrar_links.js`**

Use as assinaturas e as regras do bloco Interfaces. Os comentários de cabeçalho seguem o estilo do UL.

- [ ] **Step 4: Run the tests and make sure they pass**

Run: `node --test testes/` → todos passam. Depois `python -m unittest discover -s testes -v` → OK.

- [ ] **Step 5: Commit**

```bash
git add site/js/whatsapp.js site/js/config.js scripts/mostrar_links.js testes/whatsapp.test.js
git commit -m "feat: monta as mensagens do WhatsApp da Reforlar" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Página base: topo, início com a cena, rodapé e botão flutuante

**Files:**
- Create: `site/index.html`, `site/css/estilo.css`, `site/js/main.js`
- Test: `testes/test_site.py` (classes `TestIndexBase`, `TestInicio`, `TestRodapeEFlutuante`, `TestJavaScriptBase`) e `testes/whatsapp.test.js` (2 testes de `data-wa`)

**Interfaces:**
- Consumes: `CONFIG` e `montarLinkWhatsApp` (Task 3); as variáveis CSS (Task 2).
- Produces (`main.js`):
  - Ajudantes:
    - `iniciar()`;
    - `chaves() -> object`, que devolve `CONFIG.mostrar` ou `{}`;
    - `menosMovimento() -> boolean`, que testa `matchMedia('(prefers-reduced-motion: reduce)')`;
    - `quandoAparecer(alvo, acao, limiar)` e `criar(tag, classe, texto)`, cópias do UL.
  - Partes:
    - `aplicarLinksWhatsApp()`: cópia do UL;
    - `iniciarBotaoFlutuante()`;
    - `iniciarSecoes()`: cada `.secao` ganha a classe `acesa` com `quandoAparecer(secao, ..., 0.12)`;
    - `preencherAno()`: cópia do UL.
  - `iniciar()` roda a lista `partes`, cada uma em try/catch, como em UL `site/js/main.js` linhas 14–35. Só depois disso chama `document.documentElement.classList.remove('sem-js')`. As tasks seguintes põem as suas funções na lista, antes de `preencherAno`.
- Produces (HTML):
  - ids e marcadores: `#topo`, `#conteudo` (o `<main>`), `#inicio`, `#rodape`; `<!-- ===== SEÇÃO: TOPO / INICIO / RODAPE ===== -->` com os seus `FIM`;
  - menu: `a[data-link="obras"][hidden]` e `a[data-link="perguntas"][hidden]`;
  - botões: `a[data-botao-obras]` e `a.zap-flutuante`.
  - Cada seção das próximas tasks é `<section class="secao" id="...">`, começa com `<div class="marco" aria-hidden="true"></div>` e tem o título com a classe `revela`.
- Produces (CSS): `.c` (contêiner), `.btn`, `.btn--pequeno`, `.btn-2`, `.secao`, `.marco`, `.revela`, `.acesa` e a regra `[hidden] { display: none !important; }`.

- [ ] **Step 1: Write the failing tests**

```python
class TestIndexBase(unittest.TestCase):
    URL = "https://marlon99henrique.github.io/reforlar/"
    # setUpClass e meta() iguais ao UL (linhas 107-116)

    def test_lang_e_sem_js(self):
        tag = self.p.todas("html")[0]
        self.assertEqual((tag.get("lang"), tag.get("class")), ("pt-BR", "sem-js"))

    def test_um_h1(self):
        h1 = re.findall(r"<h1>(.*?)</h1>", self.html, re.S)
        self.assertEqual(len(h1), 1)
        self.assertEqual(re.sub(r"<[^>]+>", "", h1[0]), "Casa nova, sem mudar de casa.")

    def test_head_seo(self):
        titulo = re.search(r"<title>(.*?)</title>", self.html, re.S).group(1)
        self.assertEqual(titulo, "Reforlar | Pintura, elétrica e gesso em Brasília")
        self.assertEqual(self.meta(name="description"),
            "Pintura, elétrica e gesso com visita para medir, orçamento por escrito e a casa entregue limpa. "
            "Peça seu orçamento pelo WhatsApp.")
        for prop in ("og:title", "og:description"):
            self.assertTrue(self.meta(property=prop), prop)
        self.assertEqual(self.meta(property="og:url"), self.URL)
        self.assertEqual(self.meta(property="og:image"), self.URL + "img/og-image.png")
        self.assertEqual(self.meta(name="twitter:card"), "summary_large_image")
        self.assertEqual(self.meta(name="theme-color"), "#15110E")
        canon = [a for a in self.p.todas("link") if a.get("rel") == "canonical"]
        self.assertEqual(canon[0]["href"], self.URL)

    def test_previa_nao_aparece_no_google(self):
        """Prévia: noindex. No lançamento, troque FASE e apague o meta (LEIAME)."""
        if FASE == "previa":
            self.assertEqual(self.meta(name="robots"), "noindex")
        else:
            self.assertIsNone(self.meta(name="robots"))

    def test_jsonld(self):
        dados = json.loads(re.search(
            r'<script type="application/ld\+json">(.*?)</script>', self.html, re.S).group(1))
        self.assertEqual(dados["@type"], "HomeAndConstructionBusiness")
        self.assertEqual(dados["name"], "Reforlar")
        self.assertEqual(dados["url"], self.URL)
        self.assertEqual(dados["telephone"], "+5561981964972")
        self.assertEqual(dados["image"], self.URL + "img/og-image.png")
        self.assertNotIn("aggregateRating", dados)

    # test_links_whatsapp_tem_reserva: UL (linhas 150-159), exigindo {"hero", "flutuante", "padrao"} nas chaves.
    # test_scripts_classicos e test_sem_google_fonts: iguais ao UL.
    # test_marcadores_de_secao: UL, exigindo SEÇÃO: TOPO, INICIO e RODAPE.

    def test_fontes_principais_pre_carregadas(self):
        pre = [a["href"] for a in self.p.todas("link") if a.get("rel") == "preload"]
        self.assertEqual(pre, ["fonts/fraunces-600.woff2", "fonts/manrope.woff2"])

    def test_pular_para_o_conteudo(self):
        pular = [a for a in self.p.todas("a") if "pular" in a.get("class", "").split()]
        self.assertEqual(pular[0]["href"], "#conteudo")


class TestInicio(unittest.TestCase):
    def test_textos_e_botoes(self):
        s = trecho("inicio")
        for t in ("Pintura · Elétrica · Gesso",
                  "Pintura, elétrica e gesso com visita para medir, orçamento por escrito e a casa entregue limpa."):
            self.assertIn(t, s.texto_limpo)
        selos = re.search(r'<ul class="selos">(.*?)</ul>', ler("index.html"), re.S).group(1)
        self.assertEqual(re.findall(r"<li>(.*?)</li>", selos),
                         ["Visita para medir", "Orçamento por escrito", "Obra limpa"])
        self.assertEqual([a.get("data-wa") for a in s.todas("a") if "data-wa" in a], ["hero"])
        segundo = [a for a in s.todas("a") if "data-botao-obras" in a]
        self.assertEqual(segundo[0]["href"], "#como-funciona")
        self.assertIn("Ver como funciona", s.texto_limpo)

    def test_cena_e_desenho_escondido_do_leitor(self):
        s = trecho("inicio")
        svgs = s.todas("svg")
        self.assertEqual([a.get("aria-hidden") for a in svgs], ["true"])
        for classe in ("h-lavado", "h-sanca", "h-led", "h-led-luz", "h-tecla", "h-rotulos", "hero-brilho"):
            self.assertEqual(len(s.com_classe(classe)), 1, classe)
        for rotulo in ("Gesso · sanca no teto", "Elétrica · luz embutida", "Pintura · parede nova"):
            self.assertIn(rotulo, s.texto_limpo)

    def test_cena_acesa_sem_js_e_com_menos_movimento(self):
        html, css = ler("index.html"), ler("css/estilo.css")
        cabeca = html.split("</head>")[0]
        self.assertRegex(cabeca, r"<script>[^<]*prefers-reduced-motion[^<]*tocar[^<]*</script>")
        blocos = blocos_media(css, "@media (prefers-reduced-motion: no-preference)")
        achados = list(re.finditer(r"\.tocar\b", css))
        self.assertTrue(achados)
        for m in achados:
            self.assertTrue(any(a < m.start() < b for a, b in blocos), "regra .tocar fora do no-preference")
        for seletor in (".h-lavado", ".h-rotulos", ".hero-brilho", ".h-led-luz"):
            self.assertNotRegex(regra(css, seletor) or "", r"opacity:\s*0\s*;", seletor)


class TestRodapeEFlutuante(unittest.TestCase):
    def test_rodape(self):
        r = trecho("rodape")
        self.assertIn("privacidade.html", [a.get("href") for a in r.todas("a")])
        self.assertIn("padrao", [a.get("data-wa") for a in r.todas("a")])
        for t in ("Pintura, elétrica e gesso. Brasília e região.", "WhatsApp: (61) 98196-4972",
                  "Site feito pela Upgrade Lab"):
            self.assertIn(t, r.texto_limpo)
        credito = [a for a in r.todas("a") if a.get("href") == "https://marlon99henrique.github.io/upgrade-lab/"]
        self.assertEqual(len(credito), 1)
        self.assertEqual(credito[0].get("target"), "_blank")
        self.assertIn("noopener", credito[0].get("rel", ""))
        self.assertTrue([a for a in r.todas("span") if "data-ano" in a])

    def test_rodape_tem_fundo_proprio(self):
        self.assertIn("background: var(--cor-rodape)", regra(ler("css/estilo.css"), ".rodape") or "")

    def test_botao_flutuante(self):
        f = [a for a in analisar("index.html").todas("a") if "zap-flutuante" in a.get("class", "").split()]
        self.assertEqual(len(f), 1)
        self.assertEqual((f[0].get("data-wa"), f[0].get("aria-label")), ("flutuante", "Conversar no WhatsApp"))
        self.assertRegex(ler("css/estilo.css"), r"\.sem-js \.zap-flutuante\s*{[^}]*transform:\s*none")


class TestJavaScriptBase(unittest.TestCase):
    # setUpClass: cls.css, cls.js, cls.iniciar = corpo_da_funcao(cls.js, "iniciar")
    # test_sem_js_so_sai_depois_de_tudo_iniciar: UL (linhas 505-511), com cls.iniciar.
    # test_o_que_a_pessoa_digita_nunca_vira_html e
    # test_movimento_sem_fim_so_para_quem_nao_pediu_para_reduzir: iguais ao UL (linhas 786-795).

    def test_secoes_acendem_quando_aparecem(self):
        self.assertIn("iniciarSecoes", self.iniciar)
        self.assertIn("acesa", corpo_da_funcao(self.js, "iniciarSecoes"))
        self.assertIn("var(--cor-ambar)", regra(self.css, ".marco") or "", "marco aceso é o padrão")
        blocos = blocos_media(self.css, "@media (prefers-reduced-motion: no-preference)")
        for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", self.css):
            if ".revela" in m.group(1) and re.search(r"opacity:\s*0\s*;", m.group(2)):
                self.assertTrue(any(a < m.start() < b for a, b in blocos), m.group(1))
                self.assertIn(":not(.sem-js)", m.group(1))

    def test_foco_visivel_e_fundo_vivo(self):
        self.assertRegex(self.css, r":focus-visible\s*{[^}]*var\(--cor-ambar\)")
        fundo = [a for a in analisar("index.html").todas("div") if a.get("class") == "fundo"]
        self.assertEqual([a.get("aria-hidden") for a in fundo], ["true"])
```

Node (`testes/whatsapp.test.js`): os dois testes de UL linhas 91–111 entram iguais: "toda chave data-wa do index.html existe em CONFIG.mensagens" e "o href de reserva de cada data-wa é igual ao link que o JS monta".

- [ ] **Step 2: Run them to make sure they fail**

Run: `python -m unittest discover -s testes -v` e `node --test testes/`
Expected: FAIL/ERROR (`index.html` não existe).

- [ ] **Step 3: Write `site/index.html` (head, topo, início, rodapé, botão flutuante)**

**Head**, nesta ordem:
1. `charset` e `viewport`;
2. o `<title>` e a descrição dos testes;
3. `<meta name="robots" content="noindex">`, logo antes do comentário `<!-- PRÉVIA: apague a linha acima no lançamento (LEIAME, "Como publicar e como lançar") -->`;
4. `canonical`;
5. `theme-color` #15110E;
6. `og:type` website, `og:locale` pt_BR, `og:site_name` Reforlar, `og:title` (igual ao título), `og:description` (igual à descrição), `og:url`, `og:image`, `og:image:width` 1200 e `og:image:height` 630;
7. `twitter:card`;
8. favicon `img/favicon.svg` e `apple-touch-icon` `img/apple-touch-icon.png`;
9. os dois `preload` das letras, com `as="font" type="font/woff2" crossorigin`;
10. as folhas `css/cores-e-fontes.css` e `css/estilo.css`;
11. o script em linha `<script>if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('tocar')</script>`;
12. o JSON-LD dos testes, com `"description"` igual à frase do início;
13. os três scripts com `defer`.

**Corpo:**
- **Fundo e atalho:**
  - `.fundo`, das linhas 247 do modelo;
  - `<a class="pular" href="#conteudo">Pular para o conteúdo</a>`.
- **TOPO** (linhas 252–263 do modelo):
  - a nav ganha `aria-label="Menu principal"`;
  - "Obras" fica `<a href="#obras" data-link="obras" hidden>`;
  - "Perguntas" fica `<a href="#perguntas" data-link="perguntas" hidden>`;
  - "Como funciona" vai para `#como-funciona`;
  - o logo ganha `aria-label="Reforlar, voltar ao início"`.
- **`<main id="conteudo">` com o INICIO** (linhas 267–318 do modelo):
  - sem a `.nota`;
  - o primeiro botão vira `<a class="btn" data-wa="hero" href="RESERVA" target="_blank" rel="noopener">`;
  - o segundo vira `<a class="btn-2" href="#como-funciona" data-botao-obras>Ver como funciona</a>`.
- **RODAPE** (linhas 654–662 do modelo):
  - sem a `.nota`;
  - o número vira `<a data-wa="padrao" href="RESERVA" target="_blank" rel="noopener">WhatsApp: (61) 98196-4972</a>`;
  - a Política vai para `privacidade.html`;
  - o crédito fica `© <span data-ano>2026</span> Reforlar · Site feito pela <a href="https://marlon99henrique.github.io/upgrade-lab/" target="_blank" rel="noopener">Upgrade Lab</a>`.
- **Botão flutuante** (linhas 664–666 do modelo): com `data-wa="flutuante"`, `href` de reserva, `target` e `rel`.
- **Links de reserva:** cada `RESERVA` é o link que `node scripts/mostrar_links.js` mostra para aquela chave.

- [ ] **Step 4: Write `site/css/estilo.css` (base)**

Passe para o arquivo as linhas 18–97 e 223–243 do modelo, com estas mudanças:
- **Cores:** as cores da paleta viram `var(--cor-...)`; o texto de botão âmbar usa `var(--cor-tinta-botao)`.
- **Removidos:** `.aviso`, `.nota` e `.espera`.
- **Cena do início:**
  - a regra padrão de cada parte é o estado final: `.h-led` com dashoffset 0; `.h-led-luz` com dashoffset 0 e opacidade .9; `.h-lavado`, `.h-rotulos` e `.hero-brilho` com opacidade 1; `.h-sanca` com opacidade .32; `.h-tecla` com translateY(-4px);
  - as animações ficam em `.tocar .h-...`, dentro do bloco `no-preference`, com os mesmos tempos do modelo (linhas 78–83) e `animation-fill-mode: both`;
  - os keyframes ganham `from` com o estado apagado: dashoffset 100, opacidade 0, opacidade .06 e translateY(4px).
- **Marcos e títulos:**
  - `.marco` padrão aceso, com âmbar e brilho;
  - o apagado fica em `html:not(.sem-js) .secao:not(.acesa) .marco`, dentro do `no-preference`;
  - `.revela` começa escondido só em `html:not(.sem-js) .secao:not(.acesa) .revela`, também dentro do `no-preference`.
- **Fundo:** as animações de `.fundo i` vão para dentro do `no-preference`.
- **Regras novas:**
  - `[hidden]`;
  - `.pular`, visível só no foco;
  - `:focus-visible { outline: 2px solid var(--cor-ambar); outline-offset: 2px; }`;
  - `.sem-js .zap-flutuante { transform: none; }`;
  - `.rodape { background: var(--cor-rodape); ... }`.

- [ ] **Step 5: Write `site/js/main.js` (base)**

Comentário de cabeçalho como no UL, com a "regra da casa": createElement e textContent. Em seguida:
- `document.addEventListener('DOMContentLoaded', iniciar)`;
- `iniciar()` com `partes = [aplicarLinksWhatsApp, iniciarBotaoFlutuante, iniciarSecoes, preencherAno]`;
- os ajudantes do bloco Interfaces;
- **`iniciarBotaoFlutuante`**, com a lógica de UL linhas 134–151 e estas trocas:
  - o botão é `.zap-flutuante`;
  - o botão observado é `.hero a[data-wa="hero"]`;
  - a classe `ver` fica ligada quando ele **não** está à vista;
  - `rootMargin: '-72px 0px 0px 0px'`;
  - o estado inicial é calculado antes de observar.

- [ ] **Step 6: Run the tests and make sure they pass**

Run: `python -m unittest discover -s testes -v` e `node --test testes/`
Expected: tudo OK.

- [ ] **Step 7: Check the top in the browser**

```bash
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
TMP="C:/Users/marlo/AppData/Local/Temp/claude/s/562022011905/scratchpad"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-prefers-reduced-motion \
  --window-size=1366,768 --screenshot="$TMP/t4-topo.png" "file:///D:/Estudos e projetos/sites/Reforlar/site/index.html"
```

Abra `t4-topo.png`. Precisa mostrar, como no modelo: o topo com o logo; o título em duas cores; os dois botões; os três selos; e a cena acesa, com os três rótulos.

- [ ] **Step 7b: Check that the scene does not flash lit**

Faça a mesma captura **sem** `--force-prefers-reduced-motion` e com `--virtual-time-budget=300`. A cena precisa aparecer **apagada**, sem o brilho do LED. Isso mostra que o `tocar` entrou antes da primeira pintura e que nada aparece aceso antes de apagar.

- [ ] **Step 8: Commit**

```bash
git add site/index.html site/css/estilo.css site/js/main.js testes
git commit -m "feat: monta o topo, o início com a cena e o rodapé" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Serviços e as três demonstrações

**Files:**
- Modify: `site/index.html` (seção SERVICOS, logo depois de INICIO), `site/css/estilo.css`, `site/js/main.js`
- Test: `testes/test_site.py` (classe `TestServicos`) e `testes/whatsapp.test.js`

**Interfaces:**
- Consumes: `mensagemDaCor`, `montarLinkWhatsApp`, `CONFIG` (Task 3); `quandoAparecer`, `menosMovimento`, `criar` e a lista `partes` (Task 4).
- Produces (`main.js`):
  - `mostrarMensagem(demo: Element, mensagem: string, destaque = '')`:
    - escreve o balão `[data-bolha]` da demonstração; o `destaque` vai num `<b>` criado com createElement;
    - troca o `href` do `a[data-wa]` da demonstração para `montarLinkWhatsApp(CONFIG.geral.whatsapp, mensagem)`.
  - `iniciarPintura()`, `iniciarEletrica()` e `iniciarGesso()`, postas em `partes` antes de `preencherAno`.
- Produces (HTML):
  - `section.secao#servicos` com três `article.servico`: `#servico-pintura`, `#servico-eletrica` e `#servico-gesso`;
  - cada demonstração é um `.demo` com id `demo-pintura`, `demo-eletrica` ou `demo-gesso`;
  - as opções:
    - `button.opcao[data-cor][data-nome]`;
    - `button.opcao.opcao--texto[data-sintoma][data-resposta][data-msg]`;
    - `button.opcao.opcao--texto[data-escolha-teto][data-msg]`;
  - balão `p.zap__bolha[data-bolha][aria-live="polite"]` e resposta `p.resposta[data-resposta-texto][aria-live="polite"]`;
  - cena do gesso `.demo__cena.gesso[data-teto]`.
- **Comportamento** (valores do design, seção 7.3):
  - **Pintura:**
    - o HTML vem no resultado parado: `.p-parede` com `fill="#8FA68E"`, Verde sálvia com `aria-pressed="true"` e o balão `Olá! Vi o site da Reforlar e quero pintar com a cor <b>Verde sálvia</b>.`;
    - se `!menosMovimento()`, o JS volta ao começo (parede `#6F665B`, nada marcado, balão `Escolha uma cor para montar a mensagem.`) e, 500 ms depois de a demonstração aparecer, pinta de Verde sálvia, a não ser que `pessoaEscolheu`;
    - o clique marca `pessoaEscolheu = true` e pinta com o rolo do modelo (1100 ms, ignorando cliques durante a pintura); com menos movimento, a troca é na hora;
    - a mensagem é `mensagemDaCor(nome)`, com o nome da cor como destaque.
  - **Elétrica:**
    - no HTML, o `.demo` tem a classe `ok`;
    - o balão traz o texto de `CONFIG.mensagens.eletrica`;
    - a resposta diz `Escolha uma opção. A lâmpada para de piscar quando o problema tem solução.`;
    - o JS tira `ok` e, se `!menosMovimento()`, põe `pisca`;
    - o clique: muda o `aria-pressed`, a resposta vira o `data-resposta` e `mostrarMensagem(demo, data-msg)` roda; tira `ok`, põe `pisca` (se houver movimento) e, depois de 1500 ms (0 com menos movimento), troca `pisca` por `ok`. O tempo anterior é cancelado;
    - nada toca sozinho.
  - **Gesso:**
    - o HTML vem com `data-teto="sanca"`, "Sanca com luz" marcada e o balão da sanca;
    - se `!menosMovimento()`, o JS escolhe "Liso" e, 900 ms depois de a demonstração aparecer, escolhe "Sanca com luz", a não ser que `pessoaEscolheu`;
    - o clique marca `pessoaEscolheu = true`.

- [ ] **Step 1: Write the failing tests**

```python
class TestServicos(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html, cls.css, cls.js = ler("index.html"), ler("css/estilo.css"), ler("js/main.js")
        cls.s, cls.iniciar = trecho("servicos"), corpo_da_funcao(cls.js, "iniciar")

    def test_titulo_e_tres_servicos(self):
        for t in ("Três serviços, uma casa nova.", "Você contrata só o que precisa. Experimente cada um aqui embaixo."):
            self.assertIn(t, self.s.texto_limpo)
        for classe in ("servico", "dor", "checks"):
            self.assertEqual(len(self.s.com_classe(classe)), 3, classe)
        for id_ in ("servico-pintura", "servico-eletrica", "servico-gesso"):
            self.assertIn(f'id="{id_}"', self.html)
        self.assertIn("<!-- ===== SEÇÃO: SERVICOS ===== -->", self.html)

    def test_cada_demonstracao_tem_grupo_bolha_e_botao(self):
        for nome in ("pintura", "eletrica", "gesso"):
            d = trecho(f"demo-{nome}")
            bolhas = [a for _, a in d.tags if "data-bolha" in a]
            self.assertEqual([b.get("aria-live") for b in bolhas], ["polite"], nome)
            self.assertEqual([a.get("data-wa") for a in d.todas("a")], [nome], nome)
            grupos = [a for _, a in d.tags if a.get("role") == "group"]
            self.assertEqual(len(grupos), 1, nome)
            self.assertTrue(grupos[0].get("aria-label"), nome)
            for svg in d.todas("svg"):
                self.assertEqual(svg.get("aria-hidden"), "true", nome)

    def test_pintura_cinco_cores_e_resultado_parado(self):
        d = trecho("demo-pintura")
        botoes = [a for a in d.todas("button") if "data-cor" in a]
        self.assertEqual([(b["data-nome"], b["data-cor"]) for b in botoes], [
            ("Areia", "#C9B394"), ("Verde sálvia", "#8FA68E"), ("Terracota", "#C8693F"),
            ("Azul petróleo", "#2F5D6E"), ("Branco gelo", "#E9E4DC")])
        self.assertEqual([b.get("aria-pressed") for b in botoes], ["false", "true", "false", "false", "false"])
        self.assertEqual(d.com_classe("p-parede")[0].get("fill"), "#8FA68E")
        self.assertIn("Olá! Vi o site da Reforlar e quero pintar com a cor Verde sálvia.", d.texto_limpo)

    def test_eletrica_quatro_problemas(self):
        d = trecho("demo-eletrica")
        self.assertIn("ok", d.tags[0][1].get("class", "").split())
        textos = re.findall(r"<button[^>]*data-sintoma[^>]*>(.*?)</button>", self.html, re.S)
        self.assertEqual(textos, ["O disjuntor cai", "A tomada esquenta", "A luz pisca", "Quero luz nova"])
        botoes = [a for a in d.todas("button") if "data-sintoma" in a]
        self.assertEqual([b["data-msg"] for b in botoes], [
            "Olá! Vi o site da Reforlar. O disjuntor da minha casa fica caindo.",
            "Olá! Vi o site da Reforlar. Tenho uma tomada que esquenta.",
            "Olá! Vi o site da Reforlar. A luz aqui de casa fica piscando.",
            "Olá! Vi o site da Reforlar e quero uma iluminação nova."])
        self.assertEqual([b["data-resposta"] for b in botoes], [
            "Pode ser sobrecarga ou fiação que já não aguenta. Não troque por um disjuntor maior por conta própria: primeiro é preciso achar a causa.",
            "Tomada quente costuma ser mau contato ou aparelho forte demais para ela. Evite usar até alguém olhar.",
            "Pode ser a lâmpada, um mau contato ou a fiação. Na visita dá para descobrir qual.",
            "Dá para trocar por LED, colocar spots ou fita de luz na sanca. A escolha é feita junto com você."])
        respostas = [a for _, a in d.tags if "data-resposta-texto" in a]
        self.assertEqual([r.get("aria-live") for r in respostas], ["polite"])
        self.assertIn("Olá! Vi o site da Reforlar e preciso de um eletricista.", d.texto_limpo)

    def test_gesso_tres_tetos_e_resultado_parado(self):
        d = trecho("demo-gesso")
        botoes = [a for a in d.todas("button") if "data-escolha-teto" in a]
        self.assertEqual([b["data-escolha-teto"] for b in botoes], ["liso", "sanca", "spots"])
        self.assertEqual([b.get("aria-pressed") for b in botoes], ["false", "true", "false"])
        self.assertEqual([b["data-msg"] for b in botoes], [
            "Olá! Vi o site da Reforlar e quero um forro de gesso liso.",
            "Olá! Vi o site da Reforlar e quero um teto com sanca e luz embutida.",
            "Olá! Vi o site da Reforlar e quero um rebaixo de gesso com spots."])
        self.assertEqual([a["data-teto"] for _, a in d.tags if "data-teto" in a], ["sanca"])
        self.assertIn(botoes[1]["data-msg"], d.texto_limpo)

    def test_sem_js_somem_as_escolhas_e_alvos_de_toque(self):
        for seletor in (".sem-js .opcoes", ".sem-js .demo__dica", ".sem-js .resposta"):
            self.assertRegex(self.css, re.escape(seletor) + r"[^{]*\{[^}]*display:\s*none", seletor)
        self.assertIn("min-height: 44px", regra(self.css, ".opcao") or "")

    def test_js_das_demonstracoes(self):
        for funcao in ("iniciarPintura", "iniciarEletrica", "iniciarGesso"):
            self.assertIn(funcao, self.iniciar)
            self.assertIn("menosMovimento()", corpo_da_funcao(self.js, funcao), funcao)
        self.assertIn("mensagemDaCor", corpo_da_funcao(self.js, "iniciarPintura"))

    def test_escolha_da_pessoa_vence_a_automatica(self):
        for funcao in ("iniciarPintura", "iniciarGesso"):
            corpo = corpo_da_funcao(self.js, funcao)
            self.assertIn("pessoaEscolheu", corpo, funcao)
            self.assertIn("quandoAparecer", corpo, funcao)
        self.assertNotIn("quandoAparecer", corpo_da_funcao(self.js, "iniciarEletrica"), "a elétrica não toca sozinha")
```

Node (`testes/whatsapp.test.js`):

```js
test('toda mensagem das escolhas (data-msg) começa com "Olá! Vi o site da Reforlar"', () => {
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const msgs = [...html.matchAll(/data-msg="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(msgs.length, 7);
  for (const m of msgs) assert.ok(m.startsWith(PREFIXO), m);
});

test('as reservas das demonstrações batem com o resultado parado', () => {
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  assert.equal(html.match(/data-escolha-teto="sanca"[^>]*data-msg="([^"]+)"/)[1], CONFIG.mensagens.gesso);
  assert.ok(html.includes('>' + CONFIG.mensagens.eletrica + '<'));
});
```

- [ ] **Step 2: Run them to make sure they fail**

Run: `python -m unittest testes.test_site.TestServicos -v`
Expected: ERROR (falta a seção `#servicos`).

- [ ] **Step 3: Write the SERVICOS section in `index.html`**

Passe as linhas 321–496 do modelo, com estas mudanças:
- marcadores `SEÇÃO: SERVICOS` / `FIM: SERVICOS`;
- sem `.nota`;
- o título e a frase ganham a classe `revela`;
- cada `.demo` ganha o id `demo-...`, sem os atributos `data-demo-*`;
- cada `<span class="btn">` vira `<a class="btn" data-wa="pintura|eletrica|gesso" href="RESERVA" target="_blank" rel="noopener">`;
- cada demonstração fica no resultado parado do bloco Interfaces;
- a elétrica usa `class="demo ok"`, sem `pisca`;
- os balões e a resposta ganham `aria-live="polite"`.

- [ ] **Step 4: Add the services CSS to `estilo.css`**

Passe as linhas 99–142 do modelo, com estas mudanças:
- as cores da paleta viram variáveis;
- `.opcao` ganha `min-height: 44px`;
- `@keyframes pisca`, `pisca-brilho` e as regras `.pisca ...` ficam dentro do `no-preference`;
- `.ok` continua fora dele;
- `.sem-js .opcoes`, `.sem-js .demo__dica` e `.sem-js .resposta` ganham `{ display: none; }`.

- [ ] **Step 5: Write `mostrarMensagem`, `iniciarPintura`, `iniciarEletrica` and `iniciarGesso` in `main.js`**

Parta da lógica das linhas 700–755 do modelo e siga o comportamento do bloco Interfaces. Use `document.getElementById('demo-...')` e retorne cedo se não achar a demonstração.

- [ ] **Step 6: Run the tests and make sure they pass**

Run: `python -m unittest discover -s testes -v` e `node --test testes/` → OK.

- [ ] **Step 7: Commit**

```bash
git add site testes
git commit -m "feat: adiciona os serviços com as três demonstrações" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Obras, Como funciona e as seções que esperam material

**Files:**
- Modify: `site/index.html` (seções OBRAS, COMO_FUNCIONA, QUEM_FAZ, OPINIOES e PERGUNTAS, nessa ordem, depois de SERVICOS), `site/css/estilo.css`, `site/js/main.js`
- Test: `testes/test_site.py` (classes `TestComoFunciona`, `TestSecoesQueEsperamMaterial`, `TestObras`, `TestTextosVisiveis`; e os ajudantes `entre_marcadores` e `texto_visivel`) e `testes/whatsapp.test.js`

**Interfaces:**
- Produces (`testes/test_site.py`):
  - `entre_marcadores(nome) -> str`: o HTML entre `<!-- ===== SEÇÃO: {nome} ===== -->` e `<!-- ===== FIM: {nome} ===== -->` do `index.html`.
  - `texto_visivel(pagina="index.html") -> str`: o texto da página fora de `script`, de `style` e de qualquer elemento com `hidden`. Os espaços ficam juntados. É feito por uma classe `TextoVisivel(HTMLParser)`, que conta a profundidade como o `Trecho` e trata as tags vazias como ele.
- Produces (`main.js`):
  - **`aplicarChaves()`**, posta em `partes` logo depois de `aplicarLinksWhatsApp` e antes de `iniciarSecoes`:
    - usa o mapa `{ obras: 'obras', quemFaz: 'quem-faz', opinioes: 'opinioes', perguntas: 'perguntas' }`;
    - para cada chave `true`, faz `hidden = false` na seção e em todo `[data-link="<id>"]`;
    - com `obras: true`, o `[data-botao-obras]` ganha o texto `Ver obras` e o `href` `#obras`.
  - **`iniciarObras()`:**
    - em cada `.ad`, o evento `input` do `input[type=range]` põe `--corte` = `value + '%'` no `.ad`;
    - com 2 ou mais `figure.obra`, o `.obras__escolha` aparece;
    - cada `button.opcao[data-obra="N"]` mostra só a `figure.obra[data-obra-id="N"]` e acerta o `aria-pressed`.
  - **`iniciarComoFunciona()`:** `quandoAparecer(lista, () => lista.classList.add('ligando'), 0.4)` na `.lampadas`.
- Produces (HTML):
  - `section.secao#obras[hidden]`, `#como-funciona`, `#quem-faz[hidden]`, `#opinioes[hidden]` e `#perguntas[hidden]`;
  - o conteúdo de exemplo leva `data-exemplo`.

- [ ] **Step 1: Write the failing tests**

```python
class TestComoFunciona(unittest.TestCase):
    def test_cinco_passos_com_a_voz_a_gente(self):
        s = trecho("como-funciona")
        self.assertIn("Do primeiro oi à casa pronta", s.texto_limpo)
        self.assertEqual((len(s.todas("li")), len(s.com_classe("lamp"))), (5, 5))
        self.assertEqual(re.findall(r"<h3>(.*?)</h3>", entre_marcadores("COMO_FUNCIONA")),
            ["Você chama no WhatsApp", "Visita para medir", "Orçamento por escrito", "Obra com data", "Entrega limpa"])
        self.assertIn("A gente vai até a sua casa, mede tudo e tira as dúvidas.", s.texto_limpo)
        self.assertNotIn("Ele vai até", ler("index.html"))

    def test_luzes_acendem_uma_vez_e_aparecem_acesas_sem_js(self):
        js, css = ler("js/main.js"), ler("css/estilo.css")
        self.assertIn("iniciarComoFunciona", corpo_da_funcao(js, "iniciar"))
        self.assertIn("ligando", corpo_da_funcao(js, "iniciarComoFunciona"))
        self.assertIn("var(--cor-ambar)", regra(css, ".lamp") or "", "lâmpada acesa é o padrão")


class TestSecoesQueEsperamMaterial(unittest.TestCase):
    SECOES = ("obras", "quem-faz", "opinioes", "perguntas")

    def test_comecam_escondidas_com_o_link_do_menu(self):
        html = ler("index.html")
        for id_ in self.SECOES:
            self.assertIn("hidden", trecho(id_).tags[0][1], id_)
            self.assertIn(f"<!-- ===== SEÇÃO: {id_.upper().replace('-', '_')} ===== -->", html)
        links = {a.get("data-link"): a for a in analisar("index.html").todas("a") if "data-link" in a}
        self.assertEqual(set(links), {"obras", "perguntas"})
        for a in links.values():
            self.assertIn("hidden", a)

    def test_exemplo_so_dentro_de_secao_escondida(self):
        total = len(re.findall(r"\bdata-exemplo\b", ler("index.html")))
        dentro = sum(len([a for _, a in trecho(id_).tags if "data-exemplo" in a]) for id_ in self.SECOES)
        self.assertGreater(total, 0)
        self.assertEqual(total, dentro)

    def test_chaves_mostram_secao_link_e_botao(self):
        js = ler("js/main.js")
        corpo = corpo_da_funcao(js, "aplicarChaves")
        for t in ("'quem-faz'", "data-link", "data-botao-obras", "Ver obras", "#obras"):
            self.assertIn(t, corpo)
        iniciar = corpo_da_funcao(js, "iniciar")
        self.assertLess(iniciar.index("aplicarChaves"), iniciar.index("iniciarSecoes"))

    def test_cada_secao_comeca_com_o_marco(self):
        for id_ in ("servicos", "obras", "como-funciona", "quem-faz", "opinioes", "perguntas"):
            marcos = trecho(id_).com_classe("marco")
            self.assertEqual([m.get("aria-hidden") for m in marcos], ["true"], id_)

    def test_textos_das_secoes(self):
        self.assertIn("Obras entregues", trecho("obras").texto_limpo)
        self.assertIn("Quem vai na sua casa", trecho("quem-faz").texto_limpo)
        self.assertIn("Quem já reformou", trecho("opinioes").texto_limpo)
        self.assertEqual(re.findall(r"<summary>(.*?)</summary>", entre_marcadores("PERGUNTAS")), [
            "Vocês atendem em quais bairros?", "A visita para o orçamento é paga?",
            "O material está incluído no orçamento?", "Quanto tempo leva para pintar um apartamento?",
            "Vocês dão garantia do serviço?", "Como é o pagamento?"])


class TestObras(unittest.TestCase):
    def test_comparador_acessivel(self):
        s = trecho("obras")
        faixas = [a for a in s.todas("input") if a.get("type") == "range"]
        self.assertGreaterEqual(len(faixas), 1)
        for f in faixas:
            self.assertEqual(f.get("aria-label"), "Arraste para comparar o antes e o depois")
            self.assertEqual((f.get("min"), f.get("max"), f.get("value")), ("0", "100", "50"))
        self.assertRegex(ler("css/estilo.css"), r"\.ad:focus-within[^{]*\{", "a alça mostra o foco do teclado")
        self.assertIn("iniciarObras", corpo_da_funcao(ler("js/main.js"), "iniciar"))

    def test_escolha_de_obra_so_com_mais_de_uma(self):
        s = trecho("obras")
        grupo = [a for _, a in s.tags if "obras__escolha" in a.get("class", "").split()]
        self.assertEqual(len(grupo), 1)
        self.assertIn("hidden", grupo[0])
        self.assertEqual(len(s.com_classe("obra")), 1)
        self.assertIn("data-obra-id", ler("index.html"))


class TestTextosVisiveis(unittest.TestCase):
    def test_nada_de_texto_de_exemplo_visivel(self):
        for pagina in SITE.glob("*.html"):
            texto = texto_visivel(pagina.name)
            for marcador in ("[", "Resposta vem", "Resposta a confirmar", "Opinião real",
                             "Nome · bairro", "TODO", "Lorem", "Foto do seu irmão"):
                self.assertNotIn(marcador, texto, f"{marcador!r} visível em {pagina.name}")

    def test_sem_estrelas_e_sem_preco(self):
        for arquivo in arquivos_do_site():
            conteudo = arquivo.read_text(encoding="utf-8")
            for proibido in ("★", "☆", "aggregateRating"):
                self.assertNotIn(proibido, conteudo, f"{proibido} em {arquivo.name}")
            self.assertNotIn("r$", conteudo.lower(), arquivo.name)
```

Node (`testes/whatsapp.test.js`):

```js
test('seção com a chave ligada não pode ter conteúdo de exemplo', () => {
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const marcadores = { obras: 'OBRAS', quemFaz: 'QUEM_FAZ', opinioes: 'OPINIOES', perguntas: 'PERGUNTAS' };
  for (const [chave, nome] of Object.entries(marcadores)) {
    const ini = html.indexOf(`<!-- ===== SEÇÃO: ${nome} ===== -->`);
    const fim = html.indexOf(`<!-- ===== FIM: ${nome} ===== -->`);
    assert.ok(ini >= 0 && fim > ini, nome);
    if (CONFIG.mostrar[chave]) {
      assert.ok(!html.slice(ini, fim).includes('data-exemplo'),
        `${chave}: troque o exemplo pelo material real antes de ligar a chave`);
    }
  }
});
```

- [ ] **Step 2: Run them to make sure they fail**

Run: `python -m unittest discover -s testes -v` e `node --test testes/`
Expected: FAIL/ERROR (faltam as seções).

- [ ] **Step 3: Write the five sections in `index.html`**

Todas sem `.nota`, `.espera` e os botões "Acender de novo", e com o título `revela`.
- **OBRAS** (linhas 499–553 do modelo):
  - a `<section>` leva `hidden`;
  - antes das obras, entra `<div class="opcoes obras__escolha" role="group" aria-label="Escolha a obra" hidden></div>`;
  - o `.ad` fica dentro de `<figure class="obra" data-obra-id="1" data-exemplo>`, com uma `<figcaption>` curta.
- **COMO_FUNCIONA** (linhas 556–570 do modelo):
  - `id="como-funciona"`;
  - o passo 2 diz "A gente vai até a sua casa, mede tudo e tira as dúvidas.".
- **QUEM_FAZ** (linhas 573–586 do modelo): `id="quem-faz"` com `hidden`; `data-exemplo` na `.foto-vazia`, no `h3` e no `p`.
- **OPINIOES** (linhas 589–600 do modelo):
  - `hidden`;
  - uma só `<figure class="opiniao" data-exemplo><blockquote>…</blockquote><figcaption>…</figcaption></figure>`, sem estrelas.
- **PERGUNTAS** (linhas 603–617 do modelo): `hidden`; cada resposta é `<p data-exemplo>Resposta a confirmar com o irmão.</p>`.

- [ ] **Step 4: Add the CSS to `estilo.css`**

Passe as linhas 144–196 do modelo, com estas mudanças:
- `.estrelas` e `.opiniao-vazia` saem; entra `.opiniao`, com a mesma caixa e sem tracejado;
- entra `.ad:focus-within .ad__linha::after { outline: 3px solid var(--cor-ambar); outline-offset: 3px; }`;
- `.lamp` e `.lampadas::after` acesos por padrão;
- o estado apagado fica em `html:not(.sem-js) .lampadas:not(.ligando) ...`, dentro do `no-preference`, com as transições e o `--i`;
- `.sem-transicao` sai.

- [ ] **Step 5: Write `aplicarChaves`, `iniciarObras` and `iniciarComoFunciona` in `main.js`**

Siga o bloco Interfaces. Depois ponha as três funções na lista `partes`.

- [ ] **Step 6: Run the tests and make sure they pass**

Run: `python -m unittest discover -s testes -v` e `node --test testes/` → OK.

- [ ] **Step 7: Watch the key guard fail**

Troque `obras: false` por `obras: true` em `config.js` e rode `node --test testes/`. Expected: FAIL com a mensagem "obras: troque o exemplo pelo material real antes de ligar a chave". Volte para `false` e rode de novo → OK.

- [ ] **Step 8: Commit**

```bash
git add site testes
git commit -m "feat: adiciona obras, como funciona e as seções que esperam material" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Contato com prévia da mensagem

**Files:**
- Modify: `site/index.html` (seção CONTATO, depois de PERGUNTAS), `site/css/estilo.css`, `site/js/main.js`
- Test: `testes/test_site.py` (classe `TestContato`)

**Interfaces:**
- Consumes: `primeiroCampoFaltando`, `montarMensagemFormulario`, `partesDaPrevia` e `montarLinkWhatsApp` (Task 3); `criar` (Task 4).
- Produces (`main.js`):
  - **`servicosMarcados(form) -> string[]`:** os `value` dos `input[name="servico"]:checked`, na ordem da página.
  - **`iniciarFormulario()`:**
    - no `submit`, chama `preventDefault()` e monta os dados `{ nome, bairro, servicos: servicosMarcados(form), detalhe }`;
    - limpa todos os `[data-erro]` e os `aria-invalid`;
    - se `primeiroCampoFaltando(dados)` devolver um campo, escreve o aviso no `[data-erro="<campo>"]`, põe `aria-invalid="true"` e `focus()` no campo (em `servicos`, no primeiro checkbox) e para;
    - senão, faz `window.location.href = montarLinkWhatsApp(CONFIG.geral.whatsapp, montarMensagemFormulario(dados))`.
    - Avisos: nome → "Escreva o seu nome."; bairro → "Escreva o seu bairro ou a sua cidade."; serviços → "Marque pelo menos um serviço.".
  - **`iniciarPrevia()`:** como UL linhas 974–992, com os campos novos. Pedaço vazio vira `span.previa__vazio`. Atualiza nos eventos `input` e `change`.
- Produces (HTML):
  - `form#form-contato.form[novalidate]`, sem `action` e sem `method`;
  - campos:
    - `#campo-nome[name=nome][required][autocomplete=name]` e `#campo-bairro[name=bairro][required]`, cada um com `<label for>`;
    - `fieldset` com a legenda "O que você quer fazer?" e três `input[type=checkbox][name=servico]`, com os valores `pintura`, `elétrica` e `gesso`;
    - `textarea#campo-detalhe[name=detalhe]` com `<label for>` "Conte um pouco (opcional)";
  - avisos `p.campo-erro[data-erro="nome|bairro|servicos"][aria-live="polite"]`, ligados aos campos por `aria-describedby`;
  - `button.btn[type=submit]` "Enviar pelo WhatsApp";
  - `a.btn.contato-sem-js[data-wa="contato"]` "Chamar no WhatsApp", com reserva, `target` e `rel`;
  - `div.previa[aria-hidden="true"]` com o `.celular` do modelo e `p.zap__bolha[data-previa]`.

- [ ] **Step 1: Write the failing tests**

```python
class TestContato(unittest.TestCase):
    def test_textos_e_marco(self):
        c = trecho("contato")
        for t in ("Vamos ver a sua casa?", "O formulário abre o WhatsApp com a mensagem pronta."):
            self.assertIn(t, c.texto_limpo)
        self.assertEqual([m.get("aria-hidden") for m in c.com_classe("marco")], ["true"])

    def test_formulario(self):
        f = trecho("form-contato")
        form = f.todas("form")[0]
        self.assertNotIn("action", form)
        self.assertNotEqual(form.get("method", "").lower(), "post")
        self.assertIn("novalidate", form)
        campos = {a["id"]: a for a in f.todas("input") + f.todas("textarea") if a.get("id")}
        self.assertEqual(set(campos), {"campo-nome", "campo-bairro", "campo-detalhe"})
        rotulos = {a.get("for") for a in f.todas("label")}
        for id_ in campos:
            self.assertIn(id_, rotulos, id_)
        self.assertIn("required", campos["campo-nome"])
        self.assertIn("required", campos["campo-bairro"])
        self.assertNotIn("required", campos["campo-detalhe"])
        servicos = [a for a in f.todas("input") if a.get("name") == "servico"]
        self.assertEqual([(a.get("type"), a.get("value")) for a in servicos],
                         [("checkbox", "pintura"), ("checkbox", "elétrica"), ("checkbox", "gesso")])
        self.assertIn("O que você quer fazer?", f.texto_limpo)

    def test_aviso_junto_de_cada_campo(self):
        f = trecho("form-contato")
        erros = {a["data-erro"]: a for _, a in f.tags if "data-erro" in a}
        self.assertEqual(set(erros), {"nome", "bairro", "servicos"})
        for e in erros.values():
            self.assertEqual(e.get("aria-live"), "polite")
        corpo = corpo_da_funcao(ler("js/main.js"), "iniciarFormulario")
        for t in ("primeiroCampoFaltando", "focus()", "aria-invalid", "window.location.href", "servicosMarcados"):
            self.assertIn(t, corpo)

    def test_previa(self):
        c = trecho("contato")
        self.assertEqual([p.get("aria-hidden") for p in c.com_classe("previa")], ["true"])
        self.assertTrue([a for _, a in c.tags if "data-previa" in a])
        js = ler("js/main.js")
        self.assertIn("iniciarPrevia", corpo_da_funcao(js, "iniciar"))
        self.assertIn("partesDaPrevia", corpo_da_funcao(js, "iniciarPrevia"))
        self.assertIn("var(--cor-marcador)", regra(ler("css/estilo.css"), ".previa__vazio") or "")

    def test_sem_js_vira_botao(self):
        css = ler("css/estilo.css")
        for seletor in (".sem-js .form", ".sem-js .previa"):
            self.assertRegex(css, re.escape(seletor) + r"[^{]*\{[^}]*display:\s*none", seletor)
        self.assertRegex(css, r"\.sem-js \.contato-sem-js\s*{[^}]*display:\s*inline-flex")
        self.assertIn("contato", [a.get("data-wa") for a in trecho("contato").todas("a")])
        self.assertIn("min-height: 44px", regra(css, ".chip span") or "")
```

- [ ] **Step 2: Run them to make sure they fail**

Run: `python -m unittest testes.test_site.TestContato -v`
Expected: ERROR (falta a seção `#contato`).

- [ ] **Step 3: Write the CONTATO section in `index.html`**

Passe as linhas 620–650 do modelo, com estas mudanças:
- sem `.nota`;
- os rótulos usam `for` e ids, e não envolvem os campos (os chips continuam envolvidos);
- entram os avisos, o `novalidate`, o botão de enviar de verdade, o `.contato-sem-js` e o `.previa`, como no bloco Interfaces.

- [ ] **Step 4: Add the contact CSS to `estilo.css`**

Passe as linhas 198–221 do modelo, com estas mudanças:
- `.vazio` vira `.previa__vazio { color: var(--cor-marcador); font-style: italic; }`;
- `.chip span` ganha `min-height: 44px` e alinhamento central;
- entra `.campo-erro`, na cor `var(--cor-argila)`, com 14px;
- `.contato-sem-js { display: none; }` e `.sem-js .contato-sem-js { display: inline-flex; }`;
- `.sem-js .form` e `.sem-js .previa` ganham `{ display: none; }`.

- [ ] **Step 5: Write `servicosMarcados`, `iniciarFormulario` and `iniciarPrevia` in `main.js`**

Siga o bloco Interfaces e ponha as funções em `partes`.

- [ ] **Step 6: Run the tests and make sure they pass**

Run: `python -m unittest discover -s testes -v` e `node --test testes/` → OK.

- [ ] **Step 7: Commit**

```bash
git add site testes
git commit -m "feat: adiciona o contato com a prévia da mensagem" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Privacidade, Google, imagens e guia do dono

**Files:**
- Create: `site/privacidade.html`, `site/robots.txt`, `site/sitemap.xml`, `site/img/favicon.svg`, `site/img/og-image.png`, `site/img/apple-touch-icon.png`, `scripts/gerar_imagens.py`, `LEIAME.md`
- Test: `testes/test_site.py` (classes `TestPrivacidade`, `TestArquivos`, `TestLeiame`)

**Interfaces:**
- **`privacidade.html`:** mesma estrutura de UL `site/privacidade.html`, com a cara da Reforlar.
  - **Head:**
    - título "Política de Privacidade | Reforlar";
    - descrição "Como a Reforlar trata os seus dados, de acordo com a LGPD.";
    - canonical `https://marlon99henrique.github.io/reforlar/privacidade.html`;
    - theme-color #15110E, favicon, as duas folhas e os três scripts com `defer`.
  - **Topo:** `.fundo`, o topo simples (logo e `a.btn-2` "Voltar ao site" → `index.html`) e `main#conteudo`. Data: "Atualizada em 8 de dezembro de 2026.".
  - **Seções e textos** (design, seção 14):
    - "Quem é o responsável pelos dados": "Reforlar, empresa de pintura, elétrica e gesso. Para assuntos de privacidade, fale com a gente pelo WhatsApp deste site.";
    - "Este site não guarda os seus dados": inclui "O formulário de contato só abre o WhatsApp com a sua mensagem já escrita" e a hospedagem no GitHub;
    - "Quando você conversa com a gente no WhatsApp": o nome, o número, o que escrever e as fotos que mandar; usados para responder, preparar o orçamento e fazer o serviço; passam pelo WhatsApp, da Meta; guardados só pelo tempo necessário;
    - "Com quem os dados são compartilhados";
    - "Os seus direitos";
    - "Mudanças nesta política".
  - **O que não entra:** o parágrafo do atendimento automático do UL.
  - **Rodapé:** o mesmo do `index.html`.
- **`robots.txt`:** `User-agent: *`, `Allow: /`, uma linha em branco, `Sitemap: https://marlon99henrique.github.io/reforlar/sitemap.xml`.
- **`sitemap.xml`:** `https://marlon99henrique.github.io/reforlar/` e `.../privacidade.html`.
- **`scripts/gerar_imagens.py`:** mesmo formato de UL `scripts/gerar_imagens.py`, com as constantes no topo.
  - Constantes: `NOME = "Reforlar"`, `LINHA = "Pintura · Elétrica · Gesso"`, `FRASE = "Casa nova, sem mudar de casa."` e as cores da paleta.
  - Letras: baixa para a pasta temporária `https://github.com/google/fonts/raw/main/ofl/fraunces/Fraunces%5BSOFT,WONK,opsz,wght%5D.ttf` e `https://github.com/google/fonts/raw/main/ofl/manrope/Manrope%5Bwght%5D.ttf`, e escolhe o peso pelos eixos da fonte (`get_variation_axes`).
  - **`og-image.png` (1200×630):**
    - fundo Noite;
    - linha âmbar de 140×6 em (80, 150), com brilho desfocado;
    - "Reforlar" em Fraunces 600, tamanho 120, cor Gesso, em (80, 185);
    - LINHA em Manrope 600, tamanho 40, cor Âmbar, em (84, 350);
    - FRASE em Manrope 400, tamanho 36, cor Texto, em (84, 425).
  - **`apple-touch-icon.png` (180×180):** fundo Noite, linha âmbar com brilho no alto e "R" em Fraunces 600, cor Gesso, centrado.
- **`favicon.svg`:** `viewBox="0 0 32 32"`, quadrado arredondado #15110E, uma linha âmbar com brilho no alto e um "R" desenhado com `path`, sem `<text>`, em #F4EEE6.
- **`LEIAME.md`:** guia do dono, em linguagem simples, no modelo de UL `LEIAME.md`. Tem estas seções `##`, nesta ordem:
  - Como o projeto está organizado
  - Como ver o site no seu computador
  - Como rodar os testes
  - Como mudar o número ou as mensagens do WhatsApp
  - Chaves liga/desliga (em `site/js/config.js`)
  - Como colocar o material do seu irmão (com `###` Obras, Quem vai na sua casa, Opiniões e Perguntas: o que trocar no HTML e qual chave ligar)
  - Como mudar as demonstrações
  - Como publicar e como lançar
  - O que ainda falta preencher (a tabela da seção 13 do design)
  - Avisos importantes (medir o "antes" do case; textos legais não são aconselhamento jurídico; contador de visitas exige atualizar a Política)

  O passo "Como lançar" diz:
  1. o irmão confirma os itens;
  2. ajustar os textos;
  3. apagar a linha do `noindex`;
  4. trocar `FASE = "previa"` por `FASE = "lancamento"` em `testes/test_site.py`;
  5. pôr `"areaServed"` no JSON-LD;
  6. testes, commit e push.

- [ ] **Step 1: Write the failing tests**

```python
class TestPrivacidade(unittest.TestCase):
    def test_pagina(self):
        p = analisar("privacidade.html")
        self.assertEqual(p.todas("html")[0].get("lang"), "pt-BR")
        self.assertEqual(len(p.todas("h1")), 1)
        self.assertEqual([a.get("href") for a in p.todas("link") if a.get("rel") == "stylesheet"],
                         ["css/cores-e-fontes.css", "css/estilo.css"])
        self.assertIn("index.html", [a.get("href") for a in p.todas("a")])
        texto = p.texto_limpo
        for t in ("LGPD", "Quem é o responsável", "Os seus direitos", "só abre o WhatsApp", "GitHub", "Reforlar"):
            self.assertIn(t, texto)
        for velho in ("Upgrade Lab, de Brasília", "atendimento automático"):
            self.assertNotIn(velho, texto)


class TestArquivos(unittest.TestCase):
    URL = "https://marlon99henrique.github.io/reforlar/"
    # test_referencias_locais_existem e test_imagens_com_alt: iguais ao UL (linhas 425-444).

    def test_imagens_de_compartilhamento(self):
        self.assertEqual(tamanho_png(SITE / "img" / "og-image.png"), (1200, 630))
        self.assertEqual(tamanho_png(SITE / "img" / "apple-touch-icon.png"), (180, 180))
        self.assertLess((SITE / "img" / "og-image.png").stat().st_size, 300_000)

    def test_favicon(self):
        self.assertTrue(ET.parse(SITE / "img" / "favicon.svg").getroot().tag.endswith("svg"))
        self.assertNotIn("<text", ler("img/favicon.svg"), "favicon só com path, sem depender de fonte")

    def test_robots_sitemap(self):
        robots = ler("robots.txt")
        self.assertIn("Allow: /", robots)
        self.assertIn(f"Sitemap: {self.URL}sitemap.xml", robots)
        ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        urls = {u.text for u in ET.parse(SITE / "sitemap.xml").getroot().findall("s:url/s:loc", ns)}
        self.assertEqual(urls, {self.URL, self.URL + "privacidade.html"})


class TestLeiame(unittest.TestCase):
    def test_leiame(self):
        texto = (RAIZ / "LEIAME.md").read_text(encoding="utf-8")
        for secao in ("## Como o projeto está organizado", "## Como ver o site no seu computador",
                      "## Como rodar os testes", "## Como mudar o número ou as mensagens do WhatsApp",
                      "## Chaves liga/desliga", "## Como colocar o material do seu irmão",
                      "## Como mudar as demonstrações", "## Como publicar e como lançar",
                      "## O que ainda falta preencher", "## Avisos importantes"):
            self.assertIn(secao, texto)
        falta = texto.split("## O que ainda falta preencher", 1)[1].split("\n## ", 1)[0]
        for item in ("promessas", "orientações da elétrica", "região", "perguntas", "fotos", "opiniões", "CNPJ"):
            self.assertIn(item, falta)
        self.assertIn('FASE = "lancamento"', texto)
```

- [ ] **Step 2: Run them to make sure they fail**

Run: `python -m unittest discover -s testes -v`
Expected: FAIL/ERROR (faltam os arquivos).

- [ ] **Step 3: Write `privacidade.html`, `robots.txt`, `sitemap.xml` and `favicon.svg`**

Siga o bloco Interfaces.

- [ ] **Step 4: Write `scripts/gerar_imagens.py` and run it**

Run: `python scripts/gerar_imagens.py`
Expected: "Imagens geradas em ...". Abra `site/img/og-image.png` e confira: legível, na identidade e sem texto cortado.

- [ ] **Step 5: Write `LEIAME.md`**

Siga o bloco Interfaces.

- [ ] **Step 6: Run the tests and make sure they pass**

Run: `python -m unittest discover -s testes -v` e `node --test testes/` → OK.

- [ ] **Step 7: Commit**

```bash
git add site scripts LEIAME.md testes
git commit -m "feat: adiciona privacidade, imagens de compartilhamento e guia do dono" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Conferência no navegador e prévia no ar

**Files:**
- Temporário, fora do repositório: `C:/Users/marlo/AppData/Local/Temp/claude/s/562022011905/scratchpad/conferir.html`
- Correções, se houver: no arquivo da task responsável, com commit `fix: ...`.

- [ ] **Step 1: Run every test**

Run: `python -m unittest discover -s testes -v` e `node --test testes/`
Expected: tudo OK, sem nenhum teste pulado.

- [ ] **Step 2: Take the screenshots** (use `CHROME` e `TMP` da Task 4)

Faça quatro capturas de `site/index.html`, todas com `--hide-scrollbars`:
1. 1366×6000, com `--force-prefers-reduced-motion`;
2. 390×7000, com `--force-prefers-reduced-motion`;
3. 1366×6000, com `--blink-settings=scriptEnabled=false` (sem JS);
4. 1366×768, sem flags (como chega a primeira tela).

Abra cada imagem e compare com o modelo:
- topo, cena acesa e as três demonstrações no resultado parado;
- lâmpadas do "Como funciona" acesas e o contato;
- rodapé com fundo próprio;
- nenhuma seção escondida aparecendo e nada cortado ou saindo da tela no celular.

Sem JS, confira também: os botões de escolha somem, o formulário vira o botão "Chamar no WhatsApp" e o botão flutuante aparece.

- [ ] **Step 3: Check the interactions in the browser**

Crie `conferir.html`, uma cópia de `site/index.html` com `<base href="file:///D:/Estudos%20e%20projetos/sites/Reforlar/site/">` no início do `<head>` e um script no fim do `<body>`. Esse script roda depois do `load` e grava os resultados num `<pre id="resultado">`.

O script faz, em ordem:
1. rola até `#demo-pintura` e, **antes de 500 ms**, clica em "Azul petróleo";
2. espera 1,6 s e anota: o texto do balão, o `fill` de `.p-parede` e o `href` do botão;
3. clica em "A tomada esquenta" e, depois de 1,7 s, anota a resposta, o balão e se `#demo-eletrica` tem `ok`;
4. clica em "Rebaixo com spots" e anota o `data-teto` e o balão;
5. aperta "Enviar pelo WhatsApp" com o formulário vazio e anota o aviso de `[data-erro="nome"]` e o `document.activeElement.id`;
6. preenche nome "Ana" e bairro "Guará", marca pintura e gesso, dispara `input` e anota o texto de `[data-previa]`;
7. anota se o `<html>` ainda tem `sem-js` e se `#obras` continua `hidden`.

Rode: `"$CHROME" --headless=new --disable-gpu --allow-file-access-from-files --window-size=1366,768 --virtual-time-budget=10000 --dump-dom "file:///$TMP/conferir.html"`

Expected, no `<pre id="resultado">`:
- balão "Olá! Vi o site da Reforlar e quero pintar com a cor Azul petróleo."; `fill` `#2F5D6E`; `href` com `text=` desse balão;
- resposta "Tomada quente costuma ser mau contato ou aparelho forte demais para ela. Evite usar até alguém olhar."; balão "Olá! Vi o site da Reforlar. Tenho uma tomada que esquenta."; `ok` = sim;
- `data-teto` "spots"; balão "Olá! Vi o site da Reforlar e quero um rebaixo de gesso com spots.";
- aviso "Escreva o seu nome."; foco em `campo-nome`;
- prévia "Olá! Vi o site da Reforlar. Sou Ana, de Guará. Quero um orçamento de pintura e gesso.";
- `sem-js` = não; `#obras` escondida = sim.

- [ ] **Step 4: Commit any fixes**

Run: `git status --short` → limpo. Se houve correção, ela já foi para um commit `fix: ...`, com os testes passando.

- [ ] **Step 5: Switch GitHub Pages to GitHub Actions** (autorizado pelo Marlon)

Run: `gh api -X PUT repos/Marlon99henrique/reforlar/pages -f build_type=workflow` e depois `gh api repos/Marlon99henrique/reforlar/pages -q .build_type`
Expected: `workflow`

- [ ] **Step 6: Send to `main`**

Run: `git push origin site-reforlar:main`
Expected: avanço simples (fast-forward) de `8224c95` até o último commit.

- [ ] **Step 7: Follow the publication**

Run: `gh run watch $(gh run list --workflow=publicar.yml --limit 1 --json databaseId -q '.[0].databaseId') --exit-status`
Expected: os jobs `testes` e `publicar` terminam com sucesso. Se falhar, leia o log (`gh run view --log-failed`), corrija com teste e repita os Steps 6 e 7.

- [ ] **Step 8: Check the site live**

Run:

```bash
curl -s https://marlon99henrique.github.io/reforlar/ | grep -o '<title>[^<]*</title>\|content="noindex"'
curl -s -o /dev/null -w "%{http_code}\n" https://marlon99henrique.github.io/reforlar/fonts/manrope.woff2
curl -s -o /dev/null -w "%{http_code}\n" https://marlon99henrique.github.io/reforlar/docs/superpowers/specs/2026-12-08-reforlar-luz-de-sanca-design.md
```

Expected:
- `<title>Reforlar | Pintura, elétrica e gesso em Brasília</title>` e `content="noindex"`;
- `200` para a fonte;
- `404` para o documento de design, porque agora só a pasta `site/` fica no ar.
