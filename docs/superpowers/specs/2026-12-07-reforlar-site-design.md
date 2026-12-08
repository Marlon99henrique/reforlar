# Site da Reforlar: design

Status: aprovado em 2026-12-07. **Substituído em 2026-12-08** pelo design [2026-12-08-reforlar-luz-de-sanca-design.md](2026-12-08-reforlar-luz-de-sanca-design.md), com a identidade "Luz de sanca".

## Intenção e porquê

A Reforlar faz reformas residenciais: elétrica, gesso e pintura. O trabalho chega quase sempre por indicação ou conhecidos. O site serve para dar confiança a quem chega, com o WhatsApp como ação principal. Ele também é a primeira peça do portfólio do Upgrade Lab, então precisa mostrar o máximo de qualidade técnica e visual.

Sucesso: a pessoa entende em poucos segundos o que a Reforlar faz e chama no WhatsApp. O site fica bonito o suficiente para ser mostrado como trabalho profissional.

## Objetivos

- Chamada para o WhatsApp visível no topo, no meio e fixa na tela em celular.
- Apresentar os três serviços com clareza.
- Visual com movimento (entrada de seções, transições suaves), sem exagero.
- Funcionar bem em celular, que é onde a maioria dos clientes vai ver.
- Publicável no GitHub Pages, sem etapa de build.

## Não-objetivos

- Não terá formulário de orçamento nem área de login.
- Não terá carrinho, preços fechados nem blog.
- O agente de IA do WhatsApp não entra agora.

## Antimetas (o que faria isso falhar mesmo funcionando)

- Parecer template genérico, sem identidade da Reforlar.
- Animação que atrapalha a leitura ou demora a carregar no celular.
- Depender de serviço externo que pode sair do ar.

## Restrições

- Sem framework e sem build: HTML, CSS e JavaScript puros.
- Movimento com GSAP, carregado por CDN.
- Hospedagem: GitHub Pages (repositório ainda não criado).
- Idioma: português do Brasil.
- Sem logo, cores definidas nem fotos de obras. Ainda faltam: número do WhatsApp, cidade/bairros atendidos e depoimentos.

## Abordagens consideradas

- **A. HTML, CSS e JavaScript puros com GSAP. Escolhida.** Mesma base do Upgrade Lab, publica direto no GitHub Pages, sem build.
- **B. Astro.** Bom para crescer em várias páginas, mas exige ferramenta de build. Descartada: o site é de uma página.
- **C. React com Vite.** Poderoso, mas pesado para um site de uma página. Descartada.

## Decisões tomadas (minhas, a revisar)

1. **Marca:** nome "Reforlar" em tipografia forte, sem logo. Trocável depois.
2. **Paleta:** tons de madeira/terra com um acento de cor quente para o botão do WhatsApp. Proposta inicial, ajustável.
3. **Fotos:** espaços reservados com proporção fixa, para trocar pelas fotos reais.
4. **Depoimentos:** seção com 3 cartões em branco, marcados como provisórios, até ele coletar com clientes.
5. **Estrutura da página, de cima para baixo:**
   - Topo: nome, frase de apresentação e botão "Chamar no WhatsApp".
   - Serviços: elétrica, gesso e pintura, um cartão para cada.
   - Como funciona: contato, visita, orçamento, execução.
   - Obras: galeria com espaços reservados.
   - Depoimentos.
   - Atendimento: cidade e região.
   - Rodapé com WhatsApp de novo.
6. **WhatsApp:** link `wa.me` com mensagem pré-preenchida. Botão fixo no canto inferior em celular.
7. **Movimento:** entrada suave das seções ao rolar e destaque em hover. Respeita a preferência "reduzir movimento" do sistema.

## O que fica para o construtor

- Escrever os textos finais em português.
- Escolher as cores exatas e a fonte.
- Responsividade e teste em celular.
- Estrutura de pastas e nomes de arquivos.

## Próximos passos

1. Você aprova este rascunho.
2. Escrevemos o plano de implementação.
3. Construímos e testamos.
4. Publicamos no GitHub Pages para o seu irmão aprovar.
