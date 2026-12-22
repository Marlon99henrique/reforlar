# Mudanças no design

- 2026-12-16: o início e a obra (4 fotos da sala) mandam no site. As seções de baixo seguem o mesmo padrão: noite, marfim e dourado, Fraunces e DM Sans (bloco "Seções depois da obra" no fim do `css/home.css`). Saíram as demonstrações (cor, teto, elétrica), o "Experimente", os marcos e 2 passos do "Como funciona" (ficaram 3).
- 2026-12-16: saiu a seção Serviços (repetia o que a obra já mostra). O link "Serviços" do menu leva para a obra.
- 2026-12-16: a seção Serviços voltou, a pedido do Marlon (o link do menu volta a levar para ela).
- 2026-12-16: Contato: saiu o botão "Chamar no WhatsApp" ao lado do formulário. Agora fica a linha "Se preferir chamar direto no WhatsApp, clique aqui" entre o texto de abertura e a caixa do formulário (sem JavaScript, só ela aparece).
- 2026-12-16: Contato: saiu o celular "A mensagem vai chegar assim". O formulário fica sozinho, numa coluna só.
- 2026-12-17: Obra no celular: a foto anda de lado como uma câmera olhando o cômodo. Começa no centro, para na parede da esquerda na pintura, segue o teto (com um leve zoom) no gesso, para nas luzes da direita na elétrica e volta ao centro no fim. No computador nada mudou. Valores `--cx` e `--zoom` no `js/main.js`; regra no bloco do celular do `css/home.css`.
- 2026-12-17: Obra no celular: na elétrica a foto agora volta da direita para o centro enquanto as luzes acendem (antes ficava parada na direita).
- 2026-12-17: Obra no celular: a foto da elétrica entra logo que o texto da elétrica começa (antes acendia aos poucos durante a volta da câmera). No computador continua igual.
- 2026-12-17: Obra no celular: na elétrica a câmera faz um tour da sala pronta (direita → esquerda → meio). No computador continua igual.
- 2026-12-17: Obra no computador: na pintura a câmera chega perto da parede da esquerda e depois volta para a sala inteira.
- 2026-12-17: Obra: a foto da pintura agora troca com o botão de acabamento (lisa, grafiato, marmorato, textura), usando as fotos novas da sala.
- 2026-12-17: Obra: fotos novas do gesso (gesso.jpg) e da elétrica (eletrica.jpg). O início continua com luxo.jpg.
- 2026-12-17: Obra: no "Pronto", depois da elétrica, aparece a foto da sala terminada (pronta.jpg).
- 2026-12-17: Obra: rolagem mais leve do início para a pintura (a câmera não recalcula o ponto de apoio a cada quadro e a tinta começa a descer antes). Na pintura cada acabamento ganha mais espaço de rolagem e há uma pausa mínima entre as trocas, então um giro da roda não passa por várias tintas de uma vez.
- 2026-12-17: Obra no celular: a tela presa agora ocupa a altura da tela com a barra do navegador escondida (lvh), então não sobra faixa preta embaixo. A rolagem passou a medir a altura dessa tela (fixa) e não a da janela, que muda quando a barra some; isso tirava o "tranco". Os textos ficam na parte visível (dvh) para o botão não sumir atrás da barra.
- 2026-12-22: barra de rolagem dourada nas duas páginas (só no computador), no css/estilo.css.
