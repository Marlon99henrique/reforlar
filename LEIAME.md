# Site da Reforlar: guia do dono

Este guia explica como o site da Reforlar funciona, como trocar cada coisa e como publicar. Ele foi escrito para você conseguir fazer tudo sozinho. Leia com calma.

O site está na **prévia**: no ar, mas fora do Google, até o seu irmão confirmar os textos. O que falta está em "O que ainda falta preencher". O passo a passo para lançar está em "Como publicar e como lançar".

## Versão prévia e site real

No começo de `site/js/config.js` há a linha `modo: 'prototipo'`.

- **`'prototipo'`** é a versão prévia. Uma faixa dourada no alto avisa que o site está em desenvolvimento, e "Ver o que falta" abre a lista do que o seu irmão precisa mandar. Aparecem também as partes inventadas (obras, quem faz, opiniões e respostas), todas com a etiqueta "Exemplo".
- **`'real'`** é o site de verdade. A faixa e todo exemplo somem sozinhos. Só aparecem as seções com a chave ligada em `mostrar`.

O que é exemplo hoje e precisa ser trocado:

| Parte | O que está lá | O que pedir |
|---|---|---|
| Obras | 2 casas criadas por IA (`site/img/obras/`), com bairros inventados | Fotos de antes e depois, do mesmo ângulo |
| Quem vai na sua casa | Imagem do banco Coverr (`site/img/exemplo/`) e texto inventado | Foto, nome e história dele |
| Opiniões | 3 opiniões inventadas | Opiniões reais, com o OK do cliente |
| Perguntas | 6 respostas inventadas (visita grátis, garantia, pagamento) | As respostas dele |

As fotos da sala, os dois vídeos e a parede com a luz são ilustrações. Podem ficar no site real, mas fotos e vídeos das obras dele valem mais.

## As cenas "de perto" (Serviços)

- **Pintura:** a parede é desenhada na hora pelo site (`site/js/perto.js`). A pessoa move a luz com o dedo, o mouse ou as setas do teclado. Se o aparelho não conseguir desenhar, aparece a foto `site/img/luz-parede.webp`.
- **Gesso e elétrica:** são dois vídeos de 3 segundos que andam com a rolagem, `site/video/sanca.mp4` e `site/video/quadro.mp4`. Cada um tem uma foto com o mesmo nome (`.jpg`), que aparece antes de o vídeo carregar.

**Para trocar por um vídeo seu:** filme deitado, de 3 a 6 segundos, com a câmera andando devagar e sem cortes. O melhor momento fica no fim, um pouco para a direita no gesso e para a esquerda na elétrica, porque o texto cobre o outro lado. Depois rode, na pasta do projeto (precisa do `imageio-ffmpeg`: `python -m pip install --user imageio-ffmpeg`):

```
python scripts/preparar_video.py meu-video.mp4 sanca
python scripts/preparar_video.py meu-video.mp4 quadro
```

Ele troca o vídeo e a foto, já no tamanho certo. Os vídeos de hoje foram criados no computador por `scripts/cenas/gerar.py`.

## Como o projeto está organizado

```
site/                      ← o site. SÓ ESTA PASTA vai para a internet.
  index.html               ← a página principal (todas as seções)
  privacidade.html         ← Política de Privacidade (LGPD)
  css/cores-e-fontes.css   ← cores e letras (a "cara" do site)
  css/estilo.css           ← o resto do visual
  css/home.css             ← o visual do topo, da primeira tela e de "A obra, etapa por etapa"
  css/perto.css            ← a faixa de prévia, o topo e as seções "de perto"
  js/config.js             ← número do WhatsApp, mensagens e chaves liga/desliga
  js/whatsapp.js           ← monta os links e a mensagem do formulário
  js/perto.js              ← a luz na parede, os vídeos e a lista de conferência
  js/main.js               ← faz as luzes, as obras e o formulário funcionarem
  fonts/                   ← as letras Fraunces e Manrope (vão junto com o site)
  img/                     ← ícones e a imagem que aparece quando alguém manda o link
  video/                   ← os vídeos do gesso e da elétrica
  img/sala/                ← as 4 fotos da sala (início e obra)
  img/acabamentos/         ← os closes dos acabamentos da pintura
  robots.txt, sitemap.xml  ← ajudam o Google a achar as páginas
testes/                    ← testes automáticos (conferem as regras do site)
scripts/                   ← ferramentas: gerar as imagens e mostrar os links do WhatsApp
docs/                      ← design e plano do site (não vão para o site, mas ficam visíveis no GitHub)
.github/workflows/         ← automação que testa e publica a pasta site/
```

Cada seção do `index.html` começa com `<!-- ===== SEÇÃO: NOME ===== -->` e termina com `<!-- ===== FIM: NOME ===== -->`. Para achar uma parte, procure o nome com Ctrl+F.

As seções, de cima para baixo: TOPO, INICIO, OBRA, SERVICOS, CONJUNTO, OBRAS, COMO_FUNCIONA, CONFERENCIA, QUEM_FAZ, OPINIOES, PERGUNTAS, CONTATO e RODAPE. Quatro delas (OBRAS, QUEM_FAZ, OPINIOES e PERGUNTAS) mostram exemplos na versão prévia e, no site real, ficam escondidas até chegar o material do seu irmão.

## Como ver o site no seu computador

Jeito mais fácil: no VS Code, instale a extensão **Live Server**, abra `site/index.html` e clique em **Go Live** (canto de baixo). O site abre no navegador e atualiza sozinho quando você salva.

Sem extensão: abra o terminal na pasta `site` e rode:

```
python -m http.server 8000
```

Depois abra `http://localhost:8000` no navegador.

No Chrome, aperte **F12** para conferir três coisas:

- **No celular:** clique no ícone de celular (ou **Ctrl+Shift+M**).
- **Com "reduzir movimento":** aperte **Ctrl+Shift+P**, digite `reduced motion` e escolha **Emulate CSS prefers-reduced-motion: reduce**. Tudo aparece parado, com o resultado pronto.
- **Sem JavaScript:** aperte **Ctrl+Shift+P**, digite `javascript`, escolha **Disable JavaScript** e recarregue a página. Os botões do WhatsApp continuam funcionando.

## Fotos do início e da obra

O início mostra a sala pronta. Logo abaixo, ao rolar, a mesma sala volta ao "antes" e é reformada na ordem: pintura, gesso e elétrica, até virar de novo a foto do início. Para trocar uma foto, salve a nova **com o mesmo nome**, por cima da antiga. Não precisa mexer no HTML.

Fotos da sala, em `site/img/sala/`. As quatro precisam ser da **mesma sala, com o mesmo enquadramento**, deitadas, em **1920 x 1080** (1344 x 756 também serve, desde que seja 16:9; JPG, até uns 400 KB cada):

| Arquivo | O que mostra |
|---|---|
| `luxo.jpg` | A sala pronta, à noite, com a luz embutida acesa. É a foto do início. |
| `antes.jpg` | Antes de tudo: paredes descascando, teto velho, fio aparente. |
| `pintura-lisa.jpg`, `pintura-grafiato.jpg`, `pintura-marmorato.jpg`, `pintura-textura.jpg` | Só a pintura pronta, teto ainda sem gesso. A parede da esquerda muda conforme o botão de acabamento (Lisa, Grafiato, Marmorato, Textura). Os originais ficam em `arquivos/tintas/`. |
| `gesso.jpg` | Com o gesso pronto (forro, sanca, furos dos spots), de dia e com as luzes apagadas. Original em `arquivos/gesso.jpg`. |
| `eletrica.jpg` | A sala pronta, à noite, com as luzes acesas. Original em `arquivos/eletrica.jpg`. |
| `pronta.jpg` | A sala terminada (sanca acesa, sofá, vista da cidade). Aparece no "Pronto", depois da elétrica. Original em `arquivos/sala pronta.jpg`. |

Deixe o mais importante no meio da foto: no celular, as laterais são cortadas.

Closes dos acabamentos, em `site/img/acabamentos/`: `lisa.jpg`, `grafiato.jpg`, `marmorato.jpg` e `textura.jpg`. Fotos **quadradas**, de perto da parede, em **900 x 900** (até uns 200 KB cada). Elas aparecem numa lupa redonda e nos botões, então o centro é o que mais aparece.

As fotos que estão lá hoje são provisórias.

## Quando mudar CSS, JS ou fontes

Os links do `index.html` e do `privacidade.html` (e as fontes dentro de `css/cores-e-fontes.css`) terminam em `?v=20261216b`. Sempre que mudar um desses arquivos, troque esse número em todos os lugares (por exemplo, para a data do dia). Assim quem já visitou o site baixa a versão nova na hora, em vez de misturar arquivo novo com arquivo velho guardado no navegador.

## Como rodar os testes

Na pasta principal do projeto (não dentro de `site`), rode:

```
python -m unittest discover -s testes -v
node --test testes/
```

Se tudo estiver certo, aparece `OK` e `fail 0`. Se algo falhar, a mensagem diz o quê. Os testes conferem, por exemplo:

- que todo botão do WhatsApp abre a mensagem certa, mesmo sem JavaScript;
- que não tem preço nem estrela no site;
- que nenhum texto de exemplo aparece na tela;
- que toda imagem tem descrição e nenhum arquivo está faltando;
- que, na prévia, o site está fora do Google.

Alguns testes conferem os textos e as escolhas de hoje: as cinco cores da pintura, os três tetos, os passos do "Como funciona", o número e a região do rodapé. Se você mudar um deles de propósito, o teste falha e diz qual. Aí é só ajustar o teste junto.

**Rode os testes sempre antes de publicar.** No GitHub, a automação roda os testes de novo: se algum falhar, nada é publicado.

## Como mudar o número ou as mensagens do WhatsApp

1. Abra `site/js/config.js`. O número fica em `whatsapp: '61981964972'` (DDD + número, só os dígitos). As mensagens fixas ficam em `mensagens`.
2. Não tire o começo "Olá! Vi o site da Reforlar". É por ele que o seu irmão sabe que o pedido veio do site.
3. Cada botão também tem o link escrito no `href`. É a reserva, para quando o JavaScript falha. Rode `node scripts/mostrar_links.js`: ele mostra o link certo de cada mensagem. Copie cada um para o `href` do botão com o mesmo `data-wa`. O número do rodapé (`data-wa="padrao"`) aparece no `index.html` e no `privacidade.html`.
4. Trocou o número? Mude também:
   - o texto "WhatsApp: (61) 98196-4972" no rodapé das duas páginas;
   - o `"telephone": "+5561981964972"` na ficha para o Google, no começo do `index.html`;
   - o número nos testes (procure `98196` na pasta `testes`).
5. Rode os testes. Se esqueceu algum botão, o teste avisa qual.

Outras mensagens:

- As mensagens das escolhas da elétrica e do gesso ficam no `index.html`, em cada botão (`data-msg`).
- A da pintura e a do formulário são montadas em `site/js/whatsapp.js`.

## Chaves liga/desliga (em `site/js/config.js`)

```js
mostrar: {
  obras: false,     // fotos de antes e depois
  quemFaz: false,   // foto e história de quem vai na casa do cliente
  opinioes: false,  // opiniões reais de clientes, com permissão
  perguntas: false, // respostas do irmão para as perguntas frequentes
},
```

- Cada chave `true` mostra a sua seção.
- `obras: true` também mostra o link "Obras" no menu e troca o segundo botão do início ("Ver como funciona") por "Ver obras".
- `perguntas: true` também mostra o link "Perguntas" no menu.
- Ligue a chave só **depois** de pôr o material real no lugar do exemplo. Se sobrar exemplo, os testes não deixam publicar.
- No HTML, a seção continua com `hidden`. Não apague: quem mostra a seção é a chave.
- Sem JavaScript, essas quatro seções não aparecem. O resto do site aparece normalmente.

## Como colocar o material do seu irmão

Em cada seção escondida, o que é exemplo tem a marca `data-exemplo`. Para cada seção:

1. troque o exemplo pelo material real;
2. apague o `data-exemplo`;
3. ligue a chave em `config.js`;
4. rode os testes e veja no navegador.

### Obras

Peça ao seu irmão fotos do mesmo cômodo, do mesmo ângulo, antes e depois. Fotos deitadas (na horizontal). Cabem de 1 a 6 obras.

**1. Prepare as fotos.** Crie a pasta `site/img/obras/`. Converta cada foto com o comando abaixo (precisa do Pillow: `python -m pip install --user pillow`):

```
python -c "import sys; from PIL import Image, ImageOps; im = ImageOps.exif_transpose(Image.open(sys.argv[1])); im.thumbnail((1600, 1600)); im.convert('RGB').save(sys.argv[2], quality=80); print(im.size)" foto-do-celular.jpg site/img/obras/1-antes.webp
```

O comando:

- deixa a foto em pé do jeito certo;
- diminui a foto para no máximo 1600 pixels;
- salva em WebP, que é leve;
- apaga a localização do GPS que o celular grava na foto (ou seja, o endereço do cliente).

No fim, ele mostra a largura e a altura. Anote: elas vão no `width` e no `height`. Faça o mesmo com a foto de depois (`1-depois.webp`). As duas fotos de uma obra precisam ter o mesmo tamanho.

**2. Troque os desenhos pelas fotos.** Na seção OBRAS do `index.html`, dentro de `<div class="ad">`:

- troque o primeiro `<svg ...> ... </svg>` (o desenho de antes) por:

  ```html
  <img src="img/obras/1-antes.webp" width="1600" height="900" alt="Sala antes da reforma, com a parede manchada" loading="lazy">
  ```

- troque o `<svg ...> ... </svg>` de dentro de `<div class="ad__depois">` por:

  ```html
  <img src="img/obras/1-depois.webp" width="1600" height="900" alt="A mesma sala depois, pintada e com sanca" loading="lazy">
  ```

No `alt`, descreva o que aparece na foto. Não mexa no resto: a linha, as etiquetas e o `<input type="range">` continuam iguais.

**3. Troque a legenda** (`<figcaption>`): o serviço, o bairro (só se o cliente deixar) e uma frase. Por exemplo: `Pintura · Sobradinho. Sala e corredor com massa corrida.`

**4. Apague o `data-exemplo`** do `<figure class="obra" ...>` e do botão de cima (o que tem `data-obra="1"`). Troque o texto desse botão ("Serviço · bairro") pelo começo da legenda (ex.: `Pintura · Sobradinho`).

**5. Mais de uma obra:** copie o bloco inteiro, de `<figure class="obra" data-obra-id="1">` até `</figure>`, logo embaixo. Na cópia, troque o `1` por `2` e as fotos por `2-antes.webp` e `2-depois.webp`. Depois, no grupo `<div class="opcoes obras__escolha" ...>`, ponha um botão para cada obra, com o mesmo número em `data-obra`:

```html
<button class="opcao opcao--texto" type="button" data-obra="2" aria-pressed="false">Gesso · Guará</button>
```

Só o botão da obra 1 fica com `aria-pressed="true"`. Deixe o `hidden` do grupo: com duas obras ou mais, o JavaScript mostra os botões sozinho.

**6. Ligue a chave:** em `config.js`, `obras: true`. Os testes conferem que não sobrou exemplo, que as fotos estão em `img/obras/`, que cada obra tem o seu botão e que toda foto tem descrição.

### Quem vai na sua casa

Peça a foto dele, o nome, poucas linhas sobre há quanto tempo trabalha com reforma e como cuida de cada obra, e o OK dele para aparecer.

1. Converta a foto com o mesmo comando das obras e salve como `site/img/quem.webp`. O site mostra a foto em pé, no formato 4:5, e corta o que sobrar. Prefira uma foto em pé, com o rosto na parte de cima.
2. Na seção QUEM_FAZ, troque `<div class="foto-vazia" data-exemplo>Foto do seu irmão</div>` por:

   ```html
   <img src="img/quem.webp" width="1200" height="1600" alt="NOME, da Reforlar" loading="lazy">
   ```

   Use a largura e a altura que o comando mostrou, e o nome dele no `alt`.
3. Troque `[Nome do seu irmão]` no `<h3>` e o parágrafo de exemplo pelo texto dele. Apague os `data-exemplo` que sobrarem.
4. Se ele trabalha com equipe, use uma foto da equipe junta e um texto que fale de todos.
5. Em `config.js`, `quemFaz: true`.

### Opiniões

Peça de 1 a 3 opiniões reais, com o OK de cada cliente. Pode ser uma mensagem que o cliente mandou no WhatsApp.

1. Na seção OPINIOES, cada opinião é um bloco assim:

   ```html
   <figure class="opiniao">
     <blockquote><p>O texto do cliente, do jeito que ele escreveu.</p></blockquote>
     <figcaption>Ana · Águas Claras · pintura</figcaption>
   </figure>
   ```

2. Troque o texto e a legenda: o nome (ou só o primeiro nome, se o cliente preferir), o bairro e o serviço. Apague o `data-exemplo`. Para mais opiniões, copie o bloco.
3. Nunca invente nem "melhore" uma opinião. E sem estrelas: uma mensagem de WhatsApp não vem com nota (os testes não deixam pôr ★).
4. Em `config.js`, `opinioes: true`.

### Perguntas

1. Na seção PERGUNTAS, cada pergunta é uma linha `<details>`. Troque `<p data-exemplo>Resposta a confirmar com o irmão.</p>` por `<p>A resposta do seu irmão.</p>`.
2. Pergunta que ele não souber responder sai: apague a linha inteira, de `<details>` até `</details>`.
3. A resposta de "Vocês atendem em quais bairros?" precisa bater com a região do rodapé.
4. Em `config.js`, `perguntas: true`.

As perguntas que ficam mantêm o texto e a ordem de hoje (o teste `test_textos_das_secoes` confere). Para mudar o texto de uma pergunta ou criar outra, ajuste a lista `seis` desse teste.

## Como mudar os serviços

Os 3 serviços ficam na seção SERVICOS (`<!-- ===== SEÇÃO: SERVICOS ===== -->` no `index.html`). Cada serviço é um `<article class="servico-perto">` com duas partes:

- a **cena** (`cena`): o nome, o título e a frase que ficam por cima da imagem;
- a **ficha** (`ficha`): a pergunta em itálico, o texto, a lista do que é feito e o botão do WhatsApp (`data-wa`; a mensagem fica em `js/config.js`).

Na Elétrica há também os problemas comuns (`sintomas`), que abrem com um toque. O visual fica em `css/perto.css`.

**Ambiente completo** (seção CONJUNTO): é a oferta dos três serviços juntos, com o botão `data-wa="ambiente"`.

**Como funciona** (seção COMO_FUNCIONA): são 4 passos na lista `lx-passos`, um `<li>` para cada um.

**Conferência** (seção CONFERENCIA): a lista do que é olhado antes de entregar. Cada item é um `<li>`. Só deixe o que o seu irmão faz de verdade.

## O rolo de tinta (3D)

Quando o site abre, um rolo de tinta em 3D pinta a tela, e o início aparece dentro da tinta. Isso acontece só na entrada, e só se a página abrir no topo. O resto do site rola normal, sem tinta.

- O 3D usa a biblioteca Three.js (licença MIT), guardada no próprio site em `site/js/three/`. Não chama nenhum site de fora.
- O código fica em `site/js/main.js` (a parte `iniciarRolo`), e o visual do reboco fica em `site/css/estilo.css` (o bloco "Rolo de tinta (3D)").
- A abertura dura uns 2 segundos. Se a pessoa rolar, tocar ou apertar uma tecla, ela termina na hora.
- Não aparece para quem pediu "reduzir movimento", nem sem JavaScript, nem na impressão. No celular com "economia de dados", a tinta passa sem o rolo 3D. Se o 3D falhar, a tinta passa do mesmo jeito.
- **Para desligar:** em `main.js`, tire `iniciarRolo` da lista de partes (perto do começo do arquivo). O site volta a abrir sem tinta.

## A cena que cresce (os 3 serviços)

O início abre normal: texto à esquerda, quadro da sala à direita. Ao rolar, o quadro cresce até cobrir a tela inteira. Aí a sala fica parada no fundo, um pouco escurecida, e as próximas seções (serviços, obras, contato...) passam por cima dela.

- **Etiquetas do quadro** ("Gesso · sanca no teto" etc.): ficam no `index.html`, dentro de `<g class="h-rotulos">`. Troque só o texto. Elas somem logo que o zoom começa.
- **Código:** em `site/js/main.js`, a parte `iniciarCenaViva`.
- **Quanto escurece:** o número `.72` na linha do `--escuro` em `main.js`. Mais perto de 0 deixa a sala mais clara atrás do texto; mais perto de 1, mais escura.
- **Duração do zoom:** a altura do início (`200vh` na regra `html.cena-viva .hero` do `estilo.css`). Número maior faz o zoom andar mais devagar.
- Não aparece com "reduzir movimento" nem sem JavaScript. Aí o início fica parado, como antes.
- **Para desligar:** em `main.js`, tire `iniciarCenaViva` da lista de partes.

## Como publicar e como lançar

**Como publicar.** O site fica no GitHub Pages, de graça. O repositório é público: qualquer pessoa vê os arquivos do projeto, mas só a pasta `site` vira o site.

- O GitHub Pages já está ligado, com a fonte **GitHub Actions** (no repositório: **Settings → Pages → Source**).
- Neste computador, o trabalho fica no ramo `site-reforlar`, que vai para o `main` do GitHub. Para publicar, rode:

  ```
  git push origin site-reforlar:main
  ```

- A automação em `.github/workflows/publicar.yml` faz o resto:
  1. roda os testes (**se algum falhar, nada é publicado**, e o site antigo continua no ar);
  2. publica só a pasta `site`.
- Acompanhe na aba **Actions** do repositório: bolinha verde é sucesso; vermelha é erro (clique para ver qual teste falhou). Em 1 ou 2 minutos o site fica em https://marlon99henrique.github.io/reforlar/.
- Se o erro não for num teste, e sim no passo de publicar (`deploy-pages`), é falha passageira do GitHub. Publique de novo assim: aba **Actions** → **Publicar site** → botão **Run workflow** → **Run workflow**. Não use **Re-run failed jobs**: ele falha outra vez, com o aviso de que há dois pacotes do site.

**Como lançar.** Hoje o site está na prévia: no ar, mas fora do Google. Para lançar:

1. O seu irmão confirma os itens que travam o lançamento (veja "O que ainda falta preencher").
2. Ajuste os textos com o que ele disser. O que ele não confirmar sai ou muda.
3. Em `site/js/config.js`, troque `modo: 'prototipo'` por `modo: 'real'`.
4. Apague a linha `<meta name="robots" content="noindex">` e o comentário `<!-- PRÉVIA ... -->` logo embaixo dela, no `index.html` **e** no `privacidade.html`.
5. Em `testes/test_site.py`, troque `FASE = "previa"` por `FASE = "lancamento"`. A partir daí, os testes exigem que o site esteja liberado para o Google.
6. Na ficha para o Google (o `<script type="application/ld+json">` no começo do `index.html`), acrescente a região que ele confirmou. Por exemplo: `"areaServed": "Brasília e região",`.
7. Rode os testes, faça o commit e publique.

Antes de divulgar o link, confira:

- num celular de verdade (Android e, se der, iPhone) e num notebook de tela baixa;
- com "reduzir movimento" e sem JavaScript (veja "Como ver o site no seu computador");
- o Lighthouse no celular (F12 → aba **Lighthouse** → **Mobile** → **Analyze page load**): 90 ou mais em Desempenho, Acessibilidade, Boas práticas e SEO. Na prévia, o SEO cai por causa do `noindex`, e tudo bem.

Depois do lançamento, ponha o cartão da Reforlar na seção Projetos do site da Upgrade Lab.

## O que ainda falta preencher

Hoje nada aparece vazio para o visitante: na versão prévia, o que falta tem a etiqueta "Exemplo"; no site real, fica escondido ou com um texto neutro. Peça ao seu irmão:

| O que pedir | Onde trocar | Sem isso |
|---|---|---|
| Confirmar as promessas: visita para medir, orçamento por escrito, prazo combinado, conferência junto com o cliente (e refazer o que não ficou bom), móveis protegidos e limpeza no fim, e os 8 itens da lista de conferência | `index.html`: INICIO (frase e selos), as listas `lx-servico__lista` de SERVICOS, COMO_FUNCIONA, e a `description` e a `og:description` no começo do arquivo | O site não é lançado (pode ficar na prévia). O que ele não confirmar sai ou muda. |
| O que ele faz e não faz em cada serviço | As listas da `ficha` de cada serviço, em SERVICOS (veja "Como mudar os serviços") | O site não é lançado |
| A região que atende | O `<title>` e o `og:title` do `index.html`, o rodapé das duas páginas ("Brasília e região"), o `areaServed` da ficha do Google e a resposta da pergunta dos bairros | O site não é lançado |
| As respostas das seis perguntas | PERGUNTAS (veja "Como colocar o material do seu irmão") | A seção fica escondida |
| As fotos de antes e depois, do mesmo ângulo | OBRAS | A seção fica escondida |
| A foto dele, o nome, uma história curta e o OK para aparecer | QUEM_FAZ | A seção fica escondida |
| As opiniões reais, com o OK de cada cliente | OPINIOES | A seção fica escondida |
| O nome completo ou o CNPJ | `privacidade.html`, em "Quem é o responsável pelos dados" | Fica o texto neutro de hoje |
| Se ele trabalha sozinho ou com equipe | A voz dos textos (hoje "a gente") e QUEM_FAZ | Fica "a gente" |
| Quanto tempo ele leva hoje para responder um orçamento e quantos pedidos chegam por mês | Não vai no site: é o "antes" do case da Upgrade Lab | O case fica sem "antes" |

## Avisos importantes

- **Meça o "antes" já.** Antes de divulgar o site, anote quanto tempo o seu irmão leva hoje para responder um orçamento e quantos pedidos chegam por mês. Sem o "antes", não existe "antes e depois" no case. Depois do lançamento, conte os pedidos que começam com "Olá! Vi o site da Reforlar".
- **Textos legais:** a Política de Privacidade é um modelo em linguagem simples, não aconselhamento jurídico. Quando a Reforlar tiver CNPJ, vale uma revisão com um contador ou advogado.
- **Contador de visitas:** se um dia puser Google Analytics, pixel de anúncios (Meta, Google Ads) ou qualquer contador de visitas, atualize antes a Política de Privacidade (hoje ela diz que o site não usa nada disso). Mude também a data no topo dela e coloque um aviso de cookies.
- **Fotos de clientes:** só com o OK do cliente. Cuidado com o que aparece no fundo: número da casa, placa de carro, rosto de alguém.
- **Nunca invente** opiniões, números ou resultados. Sem preço e sem estrelas no site (os testes conferem).
- **Imagem do link no WhatsApp:** para mudar a imagem que aparece quando alguém manda o link, troque os textos e as cores no começo de `scripts/gerar_imagens.py` e rode `python scripts/gerar_imagens.py`. Precisa do Pillow e de internet, para baixar as letras.
