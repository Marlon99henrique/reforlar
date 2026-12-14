# Site da Reforlar com a identidade "Luz de sanca": design

**Status:** aprovado para construção em 2026-12-08. O Marlon pediu para publicar o site do jeito do modelo que ele aprovou. As decisões da seção 18 são minhas, e ele ainda pode rever qualquer uma.

**Substitui:** o design do rascunho da manhã ([2026-12-07-reforlar-site-design.md](2026-12-07-reforlar-site-design.md)) e o plano dele ([../plans/2026-12-07-reforlar-site.md](../plans/2026-12-07-reforlar-site.md)).

**Modelo aprovado:** [2026-12-08-reforlar-luz-de-sanca-modelo.html](2026-12-08-reforlar-luz-de-sanca-modelo.html). Abra no navegador (precisa de internet para carregar as letras). Estas partes são só do modelo e não vão para o site: o aviso azul do topo, as notas azuis, os botões "Acender de novo" e as etiquetas tracejadas "Espera material".

## 1. Intenção e porquê

A Reforlar é a empresa de reformas do irmão do Marlon: pintura, elétrica e gesso. O contato é pelo WhatsApp (61) 98196-4972. O trabalho chega quase sempre por indicação ou por conhecidos. A Reforlar não tem logo.

O site é de graça. Ele é o primeiro case do portfólio da Upgrade Lab, a empresa do Marlon. Quando estiver no ar, ganha um cartão na seção Projetos do site da Upgrade Lab.

O que o Marlon pediu: uma identidade visual própria, "mas com o nível de impacto que o Upgrade Lab tem. Quero que o cliente esteja no site da Reforlar e ache ele lindo e tenha confiança de contratar. Pode redefinir todo o site se necessário."

O site dá certo quando quem entra:

1. acha o site bonito já na primeira tela;
2. confia na Reforlar para entrar na casa dele;
3. chama no WhatsApp com o pedido já organizado (serviço, bairro e o que quer).

Para o case, toda mensagem que sai do site começa com "Olá! Vi o site da Reforlar". Assim o irmão consegue contar quantos pedidos vieram do site.

## 2. Para quem é

- **Quem visita:** gente com casa ou apartamento, quase sempre no celular. Como o trabalho chega por indicação, muitos vão abrir o site por um link recebido no WhatsApp. Por isso a prévia do link (imagem e título) importa. Outros chegam pelo Google. Quem visita quer saber três coisas:
  - a Reforlar faz o que eu preciso?
  - posso confiar em quem vai entrar na minha casa?
  - como peço um orçamento?
- **O irmão:** recebe as mensagens no WhatsApp. Não mexe no site.
- **O Marlon:** cuida do site. Troca textos, fotos e chaves seguindo o guia LEIAME, sem precisar de programador.

## 3. Objetivos, não-objetivos e anti-objetivos

**Objetivos**

- **Impacto na primeira tela:** a luz da sanca acende numa cena com os três serviços. O fundo tem luzes quentes que andam devagar.
- **Confiança:**
  - promessas concretas e o passo a passo da obra;
  - fotos reais de antes e depois;
  - quem vai na casa do cliente;
  - opiniões reais.
- **Demonstrações:** cada serviço tem uma demonstração que a pessoa usa. O que ela escolhe vira a mensagem do WhatsApp.
- **WhatsApp sempre à mão:** no início, em cada serviço, no contato, no rodapé e num botão flutuante.
- **Funciona em qualquer situação:** rápido e bonito no celular, funciona sem JavaScript e respeita quem pede menos movimento.
- **Fácil de manter:** um arquivo de configuração, seções marcadas no HTML e o guia LEIAME.

**Não-objetivos (fica de fora)**

- Preços, tabela ou calculadora de orçamento. O valor sai na visita.
- Blog, área do cliente, agenda on-line e formulário que manda e-mail ou guarda dados.
- Atendente de IA no WhatsApp. É outro projeto, para depois.
- Domínio próprio. Por enquanto o site fica em https://marlon99henrique.github.io/reforlar/.
- E-mail, Instagram e CNPJ, enquanto o irmão não informar.
- Contador de visitas, como Google Analytics ou pixel. A contagem do case vem das mensagens.

**Anti-objetivos (é falha, mesmo que funcione)**

- **Inventar qualquer coisa:** opinião, nota em estrelas, número, foto de obra, prazo, garantia, preço ou promessa que o irmão não cumpre.
- **Mostrar ao visitante um espaço vazio ou texto de exemplo,** como "[Nome]" ou "Resposta vem do seu irmão".
- **Parecer caro demais** e espantar quem só quer trocar uma tomada. A identidade escura tem ar de alto padrão, e o próprio modelo avisou disso. Os textos compensam:
  - linguagem simples;
  - a frase "você contrata só o que precisa";
  - serviços pequenos ao lado dos grandes, como a tomada que esquenta.
- **Parecer o site da Upgrade Lab com outra cor.**
- **Movimento que atrapalha:** que pesa no celular, que distrai do botão ou que nunca para.

## 4. Restrições

- **Tecnologia:** HTML, CSS e JavaScript puros. Sem biblioteca e sem etapa de montagem (build). Nada é carregado de fora: sem Google Fonts e sem CDN.
- **Repositório e publicação:**
  - O repositório é Marlon99henrique/reforlar.
  - A publicação é no GitHub Pages, pelo GitHub Actions. Os testes rodam antes, e só a pasta `site/` vai para a internet.
  - Hoje o Pages publica o rascunho da manhã direto do ramo `main`, pela raiz do repositório (o modo "Deploy from a branch").
  - O ramo local `site-reforlar` acompanha o `origin/main`. Por isso, um `git push` simples publica na hora. Nada vai para o GitHub sem o OK do Marlon.
- **Telas:** funciona sem JavaScript e com "reduzir movimento". Cabe em notebook de tela baixa (1366×768) e em celular de 360 px de largura.
- **Contraste:** mínimo de 4.5:1 em todo texto. Botão âmbar sempre com texto escuro (#1A120B).
- **Regras do Marlon:** nunca inventar depoimentos nem números; nenhum preço; linguagem simples, sem jargão.
- **LGPD:** o site não guarda dados e tem Política de Privacidade.
- **Letras:** Fraunces e Manrope têm licença livre (OFL), então podem ficar hospedadas junto com o site.

## 5. Caminhos considerados

| Caminho | O que ganha | O que perde | Decisão |
|---|---|---|---|
| **Base do projeto da Upgrade Lab, com a página reescrita** | Testes, configuração, publicação automática, privacidade, ajustes para o Google e guia já prontos e testados. Os dois sites se mantêm do mesmo jeito. | Precisa tirar tudo o que é só da Upgrade Lab. | **Escolhido** |
| Melhorar o rascunho da manhã | Já está no ar. | Depende do GSAP carregado por CDN. Não tem testes de verdade, configuração, privacidade nem ajustes para o Google. O visual de madeira não é o escolhido. | Descartado |
| Começar do zero | Liberdade total. | Refaz o que já existe e já foi testado. | Descartado |
| Astro ou React | Componentes reutilizáveis. | Exige montar o site antes de cada publicação e instalar dependências. Foge do jeito "abrir e editar" que o Marlon usa. | Descartado |

O Marlon deixou o "como" comigo, então a escolha é minha. O próprio guia da Upgrade Lab já prevê esse caminho, em "Como reaproveitar para um cliente", e usa o site do irmão como exemplo.

## 6. Identidade "Luz de sanca" (escolhida pelo Marlon no modelo)

**Ideia.** A luz escondida na sanca acende e ilumina a parede pintada. O site tem cara de casa pronta e caprichada. Os três serviços aparecem juntos numa cena só: o gesso da sanca, a luz embutida (elétrica) e a parede nova (pintura).

**Cores** (valores do modelo):

| Nome | Valor | Uso |
|---|---|---|
| Noite | #15110E | fundo da página |
| Cartão | #1F1914 | fundo de blocos |
| Gesso | #F4EEE6 | títulos e texto forte |
| Texto | #CBBFB2 | texto corrido |
| Apoio | #9C8F82 | texto secundário (cerca de 6:1 sobre a Noite) |
| Âmbar | #FFB45E | luz acesa, botões, vistos (✓) e marcos |
| Âmbar claro | #FFC27A | palavra em itálico nos títulos |
| Argila | #E39A72 | a dor do cliente (cerca de 8:1 sobre a Noite) |
| Linhas | rgba(244,238,230,.10) e rgba(244,238,230,.20) | bordas e divisões |

Nos desenhos também entra a argila escura #C8643B.

**Cores com função.** É o mesmo princípio da Upgrade Lab, com outras cores:
- escuro é o "antes";
- âmbar é a luz acesa, o "feito" e a ação;
- argila é o problema do cliente.

**Letras.**
- Fraunces nos títulos (peso 600) e na palavra de ênfase (itálico 500, em âmbar claro).
- Manrope no texto (pesos 400, 600 e 700).
- Arquivos woff2 no próprio site, só com os caracteres latinos (com acentos).

**Fundo vivo.** Três manchas de luz quente andam devagar, em ciclos de 30 a 44 segundos. Por cima delas fica um grão leve, de parede. Quem pede menos movimento vê as luzes paradas.

**Marco de seção.** Um tracinho escuro acima do título de cada seção. Quando a seção aparece na tela, ele acende em âmbar, com brilho. Junto com ele, o título e o texto da seção sobem de leve e aparecem.

**Logo.** A palavra "Reforlar" em Fraunces, com uma linha de luz âmbar em cima. É feito em HTML e CSS, sem imagem. O ícone da aba (favicon), o ícone do celular e a imagem de compartilhamento seguem a mesma ideia.

## 7. A página, de cima para baixo

Ordem das partes:

1. Topo
2. Início
3. Serviços
4. Obras*
5. Como funciona
6. Quem vai na sua casa*
7. Opiniões*
8. Perguntas*
9. Contato
10. Rodapé, mais o botão flutuante do WhatsApp

\* Seções que esperam material do irmão. Elas já ficam prontas no HTML, mas escondidas. Aparecem quando o Marlon liga a chave delas em `config.js` (ver a seção 9 deste documento). O link do menu aparece e some junto com a seção.

Os textos abaixo vêm do modelo, com os ajustes desta seção. Os marcados com **(confirmar)** são promessas ou fatos que o irmão precisa confirmar (ver a seção 13). Eles entram no site como estão: a confirmação trava o lançamento, não a construção.

**Voz.** O site trata o cliente por "você". Quando fala da Reforlar, usa "a gente", que serve tanto se o irmão trabalha sozinho quanto se tem equipe. Onde o modelo diz "Ele vai até a sua casa", fica "A gente vai até a sua casa".

### 7.1 Topo

- Fica preso no alto ao rolar a página, com fundo escuro translúcido e desfocado.
- O logo fica à esquerda e leva de volta ao início.
- À direita ficam os links Serviços, Obras\*, Como funciona e Perguntas\*, mais o botão "Pedir orçamento", que leva ao formulário (#contato).
- No celular (até 860 px), aparecem só o logo e o botão. Não tem menu sanduíche: a página é uma só e se percorre rolando.

### 7.2 Início

- **Linha pequena, em âmbar:** "Pintura · Elétrica · Gesso".
- **Título (h1):** "Casa nova, *sem mudar de casa.*"
- **Frase:** "Pintura, elétrica e gesso com visita para medir, orçamento por escrito e a casa entregue limpa." **(confirmar)**
- **Botões:**
  - "Pedir orçamento no WhatsApp" abre o WhatsApp direto, com a mensagem pronta.
  - O segundo botão é "Ver como funciona" (#como-funciona). Quando a chave das obras estiver ligada, ele vira "Ver obras" (#obras). Sem JavaScript, continua "Ver como funciona", porque sem JavaScript as obras não aparecem.
- **Selos com ✓ âmbar:** "Visita para medir", "Orçamento por escrito" e "Obra limpa". **(confirmar)**
- **Cena.** É um desenho em SVG: ao lado do texto no computador, embaixo dele no celular. Mostra uma sala escura, e a animação segue esta ordem:
  1. o interruptor é apertado;
  2. a fita de LED da sanca acende, da esquerda para a direita;
  3. a luz lava a parede;
  4. aparecem três rótulos: "Gesso · sanca no teto", "Elétrica · luz embutida" e "Pintura · parede nova".

  Ela toca uma vez quando a página abre e leva cerca de 3,5 segundos. Um brilho âmbar acende atrás da cena.
- **Sem JavaScript ou com "reduzir movimento":** a cena já aparece acesa e parada. Com JavaScript, ela não pode aparecer acesa e apagar antes de tocar (nada de "piscar").

### 7.3 Serviços

- **Título:** "Três serviços, *uma casa nova.*"
- **Frase:** "Você contrata só o que precisa. Experimente cada um aqui embaixo."
- **Arrumação:** cada serviço é uma faixa, com o texto de um lado e a demonstração do outro. No computador os lados alternam. No celular o texto vem primeiro.
- **Texto de cada serviço:**
  - o nome (h3);
  - a dor do cliente, em argila e itálico;
  - o que é feito;
  - uma lista com ✓ âmbar **(confirmar)**.
- **Cada demonstração tem:**
  - uma dica em âmbar ("Experimente: ...");
  - a cena;
  - os botões de escolha;
  - a mensagem que vai chegar no WhatsApp, num balão verde igual ao do WhatsApp;
  - um botão que abre o WhatsApp com aquela mensagem.
- **Leitor de tela:**
  - os balões e a resposta da elétrica avisam quando mudam (`aria-live="polite"`);
  - os botões de escolha usam `aria-pressed`, e cada grupo tem um rótulo;
  - os desenhos ficam escondidos do leitor de tela.
- **Toque da pessoa:** se ela tocar antes de a demonstração tocar sozinha, a demonstração não toca por cima da escolha dela.
- **Sem JavaScript:** os botões de escolha e as dicas "Experimente..." somem. Fica o resultado final, parado, e o botão do WhatsApp funciona com a mensagem desse resultado.

**Pintura**

- **Dor:** "Parede manchada, descascando ou com uma cor que você já cansou de ver?"
- **O que é feito:** "Paredes e tetos, por dentro e por fora. A parede é preparada antes de pintar, para o acabamento durar."
- **Lista:** Móveis e piso protegidos · Massa e correção de trincas · Acabamento sem marca de rolo · Limpeza no fim. **(confirmar)**
- **Demonstração "Experimente: escolha a cor".**
  - Mostra uma sala com a parede velha, em cinza.
  - Cores: Areia #C9B394, Verde sálvia #8FA68E, Terracota #C8693F, Azul petróleo #2F5D6E e Branco gelo #E9E4DC.
  - Tocar numa cor faz um rolo descer e pintar a parede, em cerca de 1,1 segundo. Enquanto ele pinta, outro toque é ignorado.
- **Mensagem:** "Olá! Vi o site da Reforlar e quero pintar com a cor **Verde sálvia**." No balão, o nome da cor fica em negrito. No WhatsApp, vai como texto normal.
- **Toca sozinha uma vez:** meio segundo depois de aparecer na tela, pinta a parede de Verde sálvia.
- **Botão:** "Pedir orçamento dessa pintura".
- **Resultado parado:** parede em Verde sálvia, com a mensagem do Verde sálvia. Com menos movimento, a cor troca na hora, sem o rolo.

**Elétrica**

- **Dor:** "Disjuntor caindo, tomada esquentando ou luz piscando?"
- **O que é feito:** "Fiação, tomadas, interruptores, iluminação e quadro de luz, feitos com segurança e com tudo identificado."
- **Lista:** Fiação nova ou revisada · Tomadas e interruptores · Iluminação de LED · Quadro de luz organizado. **(confirmar)**
- **Demonstração "Toque no que está acontecendo aí".**
  - Uma lâmpada pisca até a pessoa escolher um problema.
  - Ao escolher, aparece uma orientação curta. A lâmpada pisca mais 1,5 segundo e firma acesa.
  - Antes da escolha, o texto diz: "Escolha uma opção. A lâmpada para de piscar quando o problema tem solução."
- **As quatro opções.** As orientações são conselho de segurança: precisam ser confirmadas com o irmão palavra por palavra. **(confirmar)**

| Opção | Orientação | Mensagem |
|---|---|---|
| O disjuntor cai | Pode ser sobrecarga ou fiação que já não aguenta. Não troque por um disjuntor maior por conta própria: primeiro é preciso achar a causa. | Olá! Vi o site da Reforlar. O disjuntor da minha casa fica caindo. |
| A tomada esquenta | Tomada quente costuma ser mau contato ou aparelho forte demais para ela. Evite usar até alguém olhar. | Olá! Vi o site da Reforlar. Tenho uma tomada que esquenta. |
| A luz pisca | Pode ser a lâmpada, um mau contato ou a fiação. Na visita dá para descobrir qual. | Olá! Vi o site da Reforlar. A luz aqui de casa fica piscando. |
| Quero luz nova | Dá para trocar por LED, colocar spots ou fita de luz na sanca. A escolha é feita junto com você. | Olá! Vi o site da Reforlar e quero uma iluminação nova. |

- **Não toca sozinha.** Escolher um problema sozinha mostraria um defeito que a pessoa não tem. A lâmpada piscando já convida ao toque.
- **Botão:** "Chamar um eletricista".
- **Resultado parado:** a lâmpada fica acesa e firme, sem a caixa de orientação, com a mensagem "Olá! Vi o site da Reforlar e preciso de um eletricista."
- **Com menos movimento:** a lâmpada não pisca. Fica apagada até a escolha e acende na hora.

**Gesso**

- **Dor:** "Teto sem graça, com fio aparente ou luz fraca?"
- **O que é feito:** "Forro, sanca, rebaixo e paredes de drywall, com acabamento liso e a luz pensada junto."
- **Lista:** Forro e rebaixo de teto · Sanca com luz embutida · Spots e cortineiro · Paredes de drywall. **(confirmar)**
- **Demonstração "Experimente: escolha o teto".** São três tetos, que trocam esmaecendo de leve:
  - Liso, com luminária no centro;
  - Sanca com luz, com fita de LED escondida;
  - Rebaixo com spots, com quatro fachos de luz.
- **Mensagens:**
  - Liso: "Olá! Vi o site da Reforlar e quero um forro de gesso liso."
  - Sanca: "Olá! Vi o site da Reforlar e quero um teto com sanca e luz embutida."
  - Spots: "Olá! Vi o site da Reforlar e quero um rebaixo de gesso com spots."
- **Começa no Liso. Toca sozinha uma vez:** cerca de 0,9 segundo depois de aparecer, troca para Sanca com luz.
- **Botão:** "Pedir orçamento desse teto".
- **Resultado parado:** Sanca com luz, com a mensagem dela.

### 7.4 Obras* (antes e depois)

- **Título:** "Obras *entregues*".
- **Frase:** "Arraste a linha para ver o antes e o depois."
- **Comparador:**
  - A foto de depois fica por cima da foto de antes, cortada numa linha com uma alça redonda.
  - Arrastar com o dedo ou o mouse move a linha. No teclado, as setas movem.
  - É um controle deslizante de verdade, com o rótulo "Arraste para comparar o antes e o depois".
  - Tem as etiquetas "Antes" e "Depois".
- **Quantas obras:** cabem de 1 a 6. Com mais de uma, botões no estilo das opções das demonstrações trocam a obra (por exemplo, "Pintura · Águas Claras"). Cada obra tem uma legenda curta: o serviço, o bairro (se o cliente deixar) e uma frase.
- **Fotos:** o mesmo cômodo, do mesmo ângulo, antes e depois, na horizontal. Tratadas para a web (WebP, leves) e com texto alternativo.
- **Enquanto não há fotos:** a seção fica escondida, com os desenhos do modelo no lugar das fotos, para testar. O LEIAME explica como trocar pelas fotos e ligar a chave.

### 7.5 Como funciona

- **Título:** "Do primeiro oi *à casa pronta*".
- **Frase:** "Você sabe o que vai acontecer em cada etapa antes de começar."
- **Cinco passos** **(confirmar)**:
  1. **Você chama no WhatsApp.** Conta o que precisa e, se puder, manda fotos do lugar.
  2. **Visita para medir.** A gente vai até a sua casa, mede tudo e tira as dúvidas.
  3. **Orçamento por escrito.** O que vai ser feito, o material e o valor. Sem surpresa no fim.
  4. **Obra com data.** Dia para começar e dia para terminar, combinados antes.
  5. **Entrega limpa.** Você confere tudo e recebe a casa limpa, pronta para usar.
- **Animação:**
  - Cada passo tem uma lâmpada. Quando a lista aparece, uma linha âmbar corre por elas, e cada lâmpada acende cerca de 0,6 segundo depois da anterior. Acontece uma vez só.
  - No computador, a linha fica deitada. No celular, fica em pé.
  - Sem JavaScript ou com menos movimento: todas as lâmpadas acesas, paradas.

### 7.6 Quem vai na sua casa*

- **Título:** "Quem vai *na sua casa*".
- **Conteúdo:**
  - a foto do irmão (retrato, formato 4:5);
  - o nome;
  - poucas linhas sobre há quanto tempo trabalha com reforma e como cuida de cada obra.
- Se houver equipe, a seção mostra a equipe, com o mesmo cuidado.
- **Fica escondida** até chegarem a foto e o texto, e até o irmão concordar em aparecer.

### 7.7 Opiniões*

- **Título:** "Quem já *reformou*".
- **Conteúdo:** de 1 a 3 opiniões reais, cada uma com:
  - o texto;
  - o nome (ou só o primeiro nome, se o cliente preferir);
  - o bairro;
  - o serviço.

  Só com permissão do cliente.
- **Sem estrelas,** porque uma mensagem de WhatsApp não vem com nota. Estrelas só se a opinião vier de um lugar com nota de verdade, como o Google, e aí com o link.
- **Fica escondida** até ter pelo menos uma opinião real.

### 7.8 Perguntas*

- **Título:** "Perguntas *frequentes*".
- **Formato:** uma lista que abre e fecha (`details`), com um "+" âmbar redondo que gira ao abrir.
- **As seis perguntas:**
  - Vocês atendem em quais bairros?
  - A visita para o orçamento é paga?
  - O material está incluído no orçamento?
  - Quanto tempo leva para pintar um apartamento?
  - Vocês dão garantia do serviço?
  - Como é o pagamento?
- **As respostas vêm do irmão.** A seção fica escondida até elas chegarem. Se ele não souber responder alguma, a pergunta sai.

### 7.9 Contato

- **Título:** "Vamos ver a *sua casa?*"
- **Frase:** "Conte rapidinho o que você quer mudar. O formulário abre o WhatsApp com a mensagem pronta. Depois, se puder, mande fotos do lugar por lá."
- **Campos do formulário:**
  - Seu nome;
  - Bairro ou cidade;
  - O que você quer fazer? (Pintura, Elétrica, Gesso; dá para marcar mais de um);
  - Conte um pouco (opcional).

  O botão é "Enviar pelo WhatsApp".
- **Campos obrigatórios:** nome, bairro e pelo menos um serviço. Se faltar algo, aparece um aviso junto do campo e o foco vai para ele. O detalhe é opcional.
- **Prévia ao vivo:** ao lado do formulário (embaixo, no celular), um celular desenhado mostra a mensagem se montando enquanto a pessoa escreve. Campo vazio aparece como marcador em itálico: "seu nome", "seu bairro", "pintura, elétrica ou gesso".
  - O marcador cinza do modelo (#9FB3BC sobre o balão verde) dá só 3,7:1 de contraste. Use um tom mais claro, como #C2D0D6 (cerca de 5:1).
- **Mensagem:** "Olá! Vi o site da Reforlar. Sou Ana, de Águas Claras. Quero um orçamento de pintura e gesso."
  - Se houver detalhe, ele entra no fim, com ponto final se a pessoa não tiver posto.
  - A prévia é sempre igual à mensagem enviada.
  - O que a pessoa digita nunca vira HTML.
  - O WhatsApp abre do mesmo jeito que no site da Upgrade Lab.
- **Sem JavaScript:** o formulário some e aparece um botão "Chamar no WhatsApp", com a mensagem pronta.

### 7.10 Rodapé

Tem fundo próprio, mais escuro, numa coluna só, à esquerda. Traz, nesta ordem:

- o logo;
- "Pintura, elétrica e gesso. Brasília e região." **(confirmar a região)**;
- "WhatsApp: (61) 98196-4972", que abre o WhatsApp;
- o link "Política de Privacidade";
- "© {ano} Reforlar · Site feito pela Upgrade Lab". O link vai para https://marlon99henrique.github.io/upgrade-lab/ e abre em nova aba, com `rel="noopener"`.

### 7.11 Botão flutuante do WhatsApp

- É redondo, verde do WhatsApp (#25D366), no canto de baixo à direita.
- Fica escondido enquanto os botões do início estão na tela e sobe quando a pessoa desce a página.
- Abre o WhatsApp direto.
- Sem JavaScript, fica sempre visível.

## 8. Mensagens do WhatsApp

Toda mensagem começa com "Olá! Vi o site da Reforlar". O número fica em `config.js` como `61981964972`. O link põe o 55 na frente.

| Chave (`data-wa`) | Onde aparece | Mensagem |
|---|---|---|
| hero | botão do início | Olá! Vi o site da Reforlar e quero pedir um orçamento. |
| flutuante | botão flutuante | Olá! Vi o site da Reforlar e tenho uma dúvida. |
| padrao | número do rodapé | Olá! Vi o site da Reforlar e quero falar sobre uma reforma. |
| contato | botão que substitui o formulário sem JavaScript | Olá! Vi o site da Reforlar e quero um orçamento. |
| pintura | botão da demonstração (reserva) | Olá! Vi o site da Reforlar e quero pintar com a cor Verde sálvia. |
| eletrica | botão da demonstração (reserva) | Olá! Vi o site da Reforlar e preciso de um eletricista. |
| gesso | botão da demonstração (reserva) | Olá! Vi o site da Reforlar e quero um teto com sanca e luz embutida. |

- **Onde fica cada mensagem:**
  - as mensagens fixas ficam em `config.js`, em `mensagens`;
  - as mensagens e orientações das escolhas ficam no HTML, junto de cada opção (`data-msg`), porque mudam junto com ela;
  - a mensagem do formulário é montada em `whatsapp.js`.
- **Link de reserva:** cada link tem o endereço completo escrito no `href`, para quando o JavaScript falha, e ele é igual ao que o JavaScript monta. Nos botões das demonstrações, a reserva é a mensagem do resultado parado. Com JavaScript, eles mandam a mensagem da escolha atual.

## 9. Configuração (`site/js/config.js`)

Segue o mesmo formato do site da Upgrade Lab:

```js
const CONFIG = {
  geral: { nomeEmpresa: 'Reforlar', whatsapp: '61981964972', email: '', instagram: '' },
  mensagens: { padrao: '...', hero: '...', flutuante: '...', contato: '...', pintura: '...', eletrica: '...', gesso: '...' },
  // Chaves liga/desliga: true quando o material real chegar
  mostrar: { obras: false, quemFaz: false, opinioes: false, perguntas: false },
};
if (typeof module !== 'undefined') module.exports = CONFIG;
```

- Cada chave mostra a sua seção e o link dela no menu, quando houver.
- `obras: true` também troca o segundo botão do início para "Ver obras".
- Todas as chaves começam desligadas.

## 10. Movimento, sem JavaScript e "reduzir movimento"

- **Uma vez só:** demonstrações e luzes tocam uma vez, quando aparecem.
- **O que não para:** só o fundo e a lâmpada da elétrica (enquanto espera um toque) se mexem sem parar, e só para quem não pediu menos movimento.
- **Com "reduzir movimento":** nada anda. Tudo aparece no estado final: cena acesa, marcos acesos, lâmpadas do "Como funciona" acesas, parede pintada, teto com sanca. As escolhas continuam funcionando, mas trocam na hora.
- **Sem JavaScript:**
  - fica o mesmo estado final, e os botões de escolha somem;
  - as seções que esperam material não aparecem;
  - o formulário vira um botão;
  - o botão flutuante fica sempre visível;
  - todo botão do WhatsApp funciona pelo link de reserva.
- **Como saber se o JavaScript rodou:** é o padrão da Upgrade Lab. O `<html>` começa com a classe `sem-js`, e o JavaScript tira essa classe quando tudo terminou de iniciar.
- **O que animar:** de preferência só `transform` e `opacity`. O rolo da pintura é a exceção: ele anima a altura de um retângulo do SVG por 1,1 segundo.

## 11. Acessibilidade

- **Títulos:** um só h1, um h2 por seção, e h3 para cada serviço, passo e pessoa.
- **Contraste e foco:** contraste mínimo de 4.5:1. Foco visível em âmbar em tudo o que se toca.
- **Toque:** alvos de toque com pelo menos 44 px no celular.
- **Botões de escolha:** usam `aria-pressed`, e cada grupo tem um rótulo. As mudanças são avisadas com `aria-live="polite"`.
- **Comparador:** controle deslizante com rótulo, que funciona pelo teclado.
- **Formulário:** cada campo tem rótulo, e os avisos de erro ficam ligados ao campo.
- **Imagens:** fotos com texto alternativo. Desenhos decorativos escondidos do leitor de tela.
- **Idioma:** a página é marcada como `pt-BR`.

## 12. Google e compartilhamento

- **Título da página:** "Reforlar | Pintura, elétrica e gesso em Brasília". **(confirmar a região)**
- **Descrição:** "Pintura, elétrica e gesso com visita para medir, orçamento por escrito e a casa entregue limpa. Peça seu orçamento pelo WhatsApp." **(confirmar)**
- **Endereço oficial** (`canonical` e `og:url`): https://marlon99henrique.github.io/reforlar/.
- **Imagem de compartilhamento:** 1200×630, na identidade: fundo Noite, linha de luz, "Reforlar" e "Pintura · Elétrica · Gesso". É o que aparece quando alguém manda o link no WhatsApp, então precisa ficar bonita e legível pequena.
- **Ícones:** favicon em SVG, ícone de celular 180×180 e `theme-color` #15110E.
- **Ficha para o Google (JSON-LD):** do tipo `HomeAndConstructionBusiness`.
  - Leva: nome, endereço do site, telefone +5561981964972, descrição e imagem.
  - A região (`areaServed`) só entra depois de confirmada.
  - Não leva endereço físico nem horário. E nunca leva nota (`aggregateRating`).
- **Arquivos para o Google:** `robots.txt` e `sitemap.xml`, com o endereço do github.io.
- **Na prévia** (ver a seção 17): a página leva `<meta name="robots" content="noindex">`, que sai no lançamento.

## 13. O que pedir ao irmão (e o que acontece sem cada coisa)

| O que | Onde entra | Sem isso |
|---|---|---|
| Confirmar as promessas: visita para medir, orçamento por escrito, data para começar e terminar, casa entregue limpa, móveis protegidos e limpeza no fim | Início, selos, listas dos serviços, Como funciona e descrição para o Google | O site não é lançado (pode ficar na prévia). O que ele não confirmar sai ou muda. |
| O que ele faz e não faz em cada serviço | Listas dos serviços | O site não é lançado |
| As quatro orientações da elétrica, palavra por palavra | Demonstração da elétrica | O site não é lançado (é conselho de segurança) |
| A região que atende | Rodapé, título, ficha do Google e a pergunta dos bairros | O site não é lançado |
| Respostas das seis perguntas | Perguntas | A seção fica escondida |
| Fotos de antes e depois, do mesmo ângulo | Obras | A seção fica escondida |
| Foto dele, nome, história curta e o OK para aparecer | Quem vai na sua casa | A seção fica escondida |
| Opiniões reais, com o OK de cada cliente | Opiniões | A seção fica escondida |
| Nome completo ou CNPJ | Política de Privacidade | Fica um texto neutro, como no site da Upgrade Lab |
| Se trabalha sozinho ou com equipe | Voz dos textos e "Quem vai na sua casa" | Fica "a gente" |
| Quanto tempo leva hoje para responder um orçamento e quantos pedidos chegam por mês | O "antes" do case da Upgrade Lab (não vai no site) | O case fica sem "antes" |

O LEIAME traz essa lista, com o lugar onde trocar cada coisa.

## 14. Arquivos

```
site/                         ← só esta pasta vai para a internet
  index.html
  privacidade.html
  css/cores-e-fontes.css      ← cores, letras e @font-face
  css/estilo.css
  js/config.js                ← número, mensagens e chaves
  js/whatsapp.js              ← monta links e mensagens (testado no Node)
  js/main.js                  ← cena, demonstrações, seções e formulário
  fonts/                      ← Fraunces 600 e 500 itálico; Manrope 400, 600 e 700 (woff2)
  img/                        ← favicon.svg, apple-touch-icon.png, og-image.png; depois, obras/ e a foto dele
  robots.txt, sitemap.xml
testes/test_site.py           ← regras do HTML, do CSS e dos arquivos (Python, unittest)
testes/whatsapp.test.js       ← links e mensagens (node --test)
scripts/gerar_imagens.py      ← gera a imagem de compartilhamento e o ícone (precisa do Pillow)
scripts/mostrar_links.js      ← mostra o link de reserva de cada data-wa
.github/workflows/publicar.yml
LEIAME.md                     ← guia do dono
docs/superpowers/             ← designs, modelo e planos (não vão para o site)
```

- **Saem** os arquivos do rascunho da manhã: `index.html`, `css/`, `js/` e `tests/`, na raiz. Eles continuam no histórico do git.
- **Design e plano antigos:** ganham, no topo, um aviso de que foram substituídos por este documento.
- **Marcas no HTML:** cada seção do `index.html` começa com `<!-- ===== SEÇÃO: NOME ===== -->` e termina com `<!-- ===== FIM: NOME ===== -->`.
- **Política de Privacidade:** vem da Política da Upgrade Lab, ajustada:
  - a Reforlar é a responsável;
  - o site não guarda dados;
  - o formulário só monta a mensagem no aparelho e abre o WhatsApp;
  - explica o que acontece na conversa, os direitos de quem visita e as mudanças na política.

  Tem a mesma identidade visual do site. Não há Termos de Uso.
- **LEIAME:** guia do dono, em linguagem simples, no modelo do LEIAME da Upgrade Lab. Explica:
  - como o projeto está organizado e como ver o site no computador;
  - como rodar os testes e como mudar número e mensagens;
  - as chaves liga/desliga;
  - como trocar fotos, opiniões e respostas;
  - como mudar as demonstrações (cores, problemas e tetos);
  - como publicar e como lançar;
  - o que falta preencher (a lista da seção 13);
  - os avisos. Um deles: medir o "antes" do case desde já.

## 15. Testes

Os testes rodam antes de cada publicação, como na Upgrade Lab: Python 3.12 com `unittest` e Node LTS com `node --test`.

**Ficam, ajustados, os testes gerais da Upgrade Lab:**
- **Cores e letras:** cores exatas; fontes locais e sem Google Fonts.
- **Página e Google:** `lang`; um só h1; título, descrição, canonical e Open Graph; JSON-LD.
- **WhatsApp:** todo link do WhatsApp tem reserva igual à do JavaScript; toda chave `data-wa` existe em `CONFIG.mensagens`.
- **Estrutura e conteúdo:** scripts clássicos; marcadores de seção; nenhum preço ("R$"); formulário com rótulos; rodapé com fundo próprio; Política de Privacidade; links externos com `rel="noopener"`.
- **Arquivos:** os arquivos citados existem; imagens com alt; imagem de compartilhamento, logo e favicon; robots e sitemap; LEIAME.
- **Sem JavaScript:** o formulário vira botão; `sem-js` só sai depois de tudo iniciar; resultado parado.
- **Visual e segurança:** marco em cada seção; prévia igual à mensagem; o que a pessoa digita nunca vira HTML; movimento sem fim só para quem não pediu menos movimento.
- **Funções:** os testes de `limparNumero`, `montarLinkWhatsApp`, `montarMensagemFormulario` e `partesDaPrevia`.

**Saem os testes que só valem para a Upgrade Lab:** slogan, máquina do topo e cenários, painéis, demonstrações da Upgrade Lab, portfólio, marketing, escada com abas e malha de sinais.

**Novos:**
- Toda mensagem, de `config.js` e dos `data-msg`, começa com "Olá! Vi o site da Reforlar".
- As três demonstrações existem com as suas opções: 5 cores, 4 problemas e 3 tetos.
- As seções que esperam material começam escondidas, e o link delas no menu também.
- Seção com a chave ligada não pode ter texto nem desenho de exemplo. Por exemplo: com `obras: true`, o comparador precisa usar fotos de `img/obras/`.
- No HTML, o segundo botão do início vai para "#como-funciona".
- A cena do início tem estado final sem JavaScript e com menos movimento.
- Nenhum texto de exemplo visível fora das seções escondidas: "[", "Resposta vem", "Opinião real", "Nome · bairro".
- Nenhuma estrela de avaliação.
- O comparador tem rótulo acessível.
- Mensagem do formulário:
  - nome, bairro e serviço são obrigatórios;
  - um, dois ou três serviços viram "pintura", "pintura e gesso" ou "pintura, elétrica e gesso".

## 16. Qualidade antes do lançamento

- Os testes passam.
- O Lighthouse, no celular, dá 90 ou mais em Desempenho, Acessibilidade, Boas práticas e SEO. Na prévia, o SEO cai por causa do `noindex`, e tudo bem.
- O site foi conferido de verdade num celular (Android e, se der, iPhone) e num notebook de tela baixa.
- O site foi conferido com "reduzir movimento" ligado e com o JavaScript desligado.
- O irmão confirmou os itens da seção 13 que travam o lançamento.

## 17. Publicação, em duas etapas

1. **Onde acontece o trabalho.** No ramo local `site-reforlar`, com commits locais.
2. **Nada vai para o GitHub sem o OK do Marlon.** Lembrete: um `git push` simples desse ramo vai direto para o `main`.
3. **Prévia** (o Marlon autorizou em 2026-12-08):
   - trocar a fonte do GitHub Pages de "Deploy from a branch" para "GitHub Actions" e, logo em seguida, enviar para o `main`;
   - o workflow roda os testes e publica a pasta `site/`;
   - o site novo substitui o rascunho da manhã no mesmo endereço, com o `noindex` ligado;
   - o Marlon manda o link para o irmão conferir os textos no celular.

   É o mesmo caminho do plano da manhã, que era publicar para o irmão aprovar. E o rascunho que está no ar hoje mostra "TODO: cidade", então a prévia já é melhor que ele.
4. **Lançamento** (depois de o irmão confirmar):
   - ajustar os textos;
   - tirar o `noindex`;
   - publicar de novo (com o OK do Marlon).

   A partir daí, o link pode ser divulgado.
5. **Até a prévia,** o rascunho da manhã continua no ar. Tirar antes só se o Marlon pedir.
6. **Recomendação:** lançar quando houver pelo menos as fotos de obras, que é o que mais passa confiança. Mas o site funciona e fica bonito sem elas.
7. **Depois** (outra tarefa, no repositório da Upgrade Lab): o cartão da Reforlar na seção Projetos.

## 18. Decisões que eu tomei (para o Marlon conferir)

1. Base do projeto da Upgrade Lab, com a página reescrita (seção 5).
2. O botão do início, o botão flutuante, os botões das demonstrações e o número do rodapé abrem o WhatsApp direto. Só o "Pedir orçamento" do topo leva ao formulário.
3. Toda mensagem começa com "Olá! Vi o site da Reforlar", inclusive a do formulário (no modelo, ela não tinha isso).
4. Quatro seções ficam escondidas até o material chegar: Obras, Quem vai na sua casa, Opiniões e Perguntas. Até as obras aparecerem, o segundo botão do início é "Ver como funciona".
5. Opiniões sem estrelas.
6. Voz "a gente" no lugar de "ele".
7. O formulário pede nome, bairro e pelo menos um serviço.
8. A elétrica não toca sozinha. As outras duas demonstrações tocam uma vez.
9. Sem menu sanduíche no celular: só o logo e o botão "Pedir orçamento".
10. Só Política de Privacidade, sem Termos de Uso.
11. Sem contador de visitas: o case conta as mensagens que chegam.
12. Publicação em duas etapas: prévia com `noindex`, para o irmão conferir no celular, e depois o lançamento.
13. Endereço no github.io até ter domínio. O rascunho continua no ar até a prévia.
14. Comparador de obras com 1 a 6 obras e botões para trocar.
15. Marcador da prévia da mensagem mais claro, para passar no contraste.

## 19. O que fica para quem constrói

- **Ponto de partida:** o modelo já funciona. O CSS, os desenhos e o JavaScript dele podem servir de base, tirando as notas e o que é só do modelo, e aplicando o que este documento muda.
- **A cena sem "piscar":** como evitar que a cena do início apareça acesa antes de tocar. Uma saída é um script mínimo no `<head>`.
- **Organização do código:** como dividir o `main.js` em funções e como nomear classes e funções, seguindo o estilo da Upgrade Lab, em português.
- **Medidas:** tamanhos e espaços que o modelo não fixa, desde que caibam em 1366×768 e em 360 px.
- **Imagens e letras:** como gerar a imagem de compartilhamento e o ícone (com o Pillow ou por captura do navegador) e como recortar as letras.
- **Favicon:** o desenho exato.
- **Ano do rodapé:** se é fixo ou automático.
- **Arquivos de editor:** se copia ou não os da Upgrade Lab (`.vscode`, `.gitattributes`, `.claude`).

## 20. Referências

- Modelo aprovado: [2026-12-08-reforlar-luz-de-sanca-modelo.html](2026-12-08-reforlar-luz-de-sanca-modelo.html).
- Projeto da Upgrade Lab: repositório Marlon99henrique/upgrade-lab (no computador do Marlon, em `d:\Estudos e projetos\sites\site minha loja`). O que ver:
  - o LEIAME, principalmente a parte "Como reaproveitar para um cliente";
  - as pastas `site/`, `testes/` e `scripts/`;
  - o arquivo `.github/workflows/publicar.yml`.
- Site da Upgrade Lab no ar: https://marlon99henrique.github.io/upgrade-lab/.

## 21. Mudanças depois do lançamento

- **2026-12-14, rolo de tinta 3D:** o Marlon aprovou o protótipo `prototipos/rolo-3d/`, que passou para o site principal. Na abertura, um rolo em 3D (Three.js local, em `site/js/three/`) pinta a tela, e cada seção é pintada quando chega ao meio da tela. Fica desligado com "reduzir movimento", sem JavaScript e na impressão. Detalhes no LEIAME, em "O rolo de tinta (3D)".
- **2026-12-14, rolo só na entrada:** a pedido do Marlon, a pintura das seções saiu. O rolo pinta só a tela de abertura, quando a pessoa entra no site.
- **2026-12-14, cena que cresce:** a pedido do Marlon, ao rolar, o início fica parado e o quadro da sala cresce até cobrir a tela. Dentro dele, os 3 serviços passam em ordem, cada um com uma legenda: Pintura (a parede ganha tinta nova), Elétrica (a sala escurece e a luz acende de novo) e Gesso (a sanca acende). Depois o quadro volta e o site segue. Fica desligado com "reduzir movimento" e sem JavaScript (aí o início fica como antes).
- **2026-12-14, cena que cresce (refeita):** o Marlon recusou a câmera dentro do quadro. Agora o início abre normal e, ao rolar, o quadro da sala dá zoom até a tela cheia. A sala fica de fundo, escurecida (0,72), e as próximas seções passam por cima dela. As legendas dos passos saíram. Próximo passo: mostrar pintura, gesso e elétrica dentro dessa sala.
