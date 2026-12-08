/* =====================================================================
   CONFIGURAÇÃO DO SITE
   O número do WhatsApp, as mensagens que já chegam escritas e as
   chaves que mostram as seções. Troque os valores entre aspas.
   ===================================================================== */
const CONFIG = {
  // ---------- Geral ----------
  geral: {
    nomeEmpresa: 'Reforlar',
    whatsapp: '61981964972', // DDD + número, só os dígitos. Ex.: '61999999999'
    email: '',      // ainda não tem: quando tiver, coloque aqui e no rodapé
    instagram: '',  // ainda não tem
  },

  // ---------- Mensagens que já chegam escritas no WhatsApp ----------
  // O nome de cada mensagem é o valor de data-wa="..." no index.html.
  // Toda mensagem começa com "Olá! Vi o site da Reforlar": é assim que
  // o irmão conta quantos pedidos vieram do site. Não tire esse começo.
  // Mudou uma mensagem? Rode  node scripts/mostrar_links.js  e copie o
  // link novo para o href="..." do botão no index.html (veja o LEIAME).
  mensagens: {
    padrao: 'Olá! Vi o site da Reforlar e quero falar sobre uma reforma.',
    hero: 'Olá! Vi o site da Reforlar e quero pedir um orçamento.',
    flutuante: 'Olá! Vi o site da Reforlar e tenho uma dúvida.',
    contato: 'Olá! Vi o site da Reforlar e quero um orçamento.',
    // As três de baixo são as reservas das demonstrações: a mensagem do
    // resultado parado (o que aparece sem JavaScript).
    pintura: 'Olá! Vi o site da Reforlar e quero pintar com a cor Verde sálvia.',
    eletrica: 'Olá! Vi o site da Reforlar e preciso de um eletricista.',
    gesso: 'Olá! Vi o site da Reforlar e quero um teto com sanca e luz embutida.',
  },

  // ---------- Chaves liga/desliga ----------
  // Cada seção abaixo já está pronta no index.html, mas escondida.
  // Troque para true QUANDO o material real chegar e já estiver no lugar
  // do exemplo (os testes não deixam publicar com exemplo na tela).
  mostrar: {
    obras: false,     // fotos de antes e depois
    quemFaz: false,   // foto e história de quem vai na casa do cliente
    opinioes: false,  // opiniões reais de clientes, com permissão
    perguntas: false, // respostas do irmão para as perguntas frequentes
  },
};

// Linha usada só pelos testes (no navegador ela não faz nada).
if (typeof module !== 'undefined') module.exports = CONFIG;
