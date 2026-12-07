// Número único do WhatsApp da Reforlar: 55 (Brasil) + 61 (DDD) + número.
const WHATSAPP_NUMBER = '5561981964972';

const MENSAGEM_PADRAO = 'Olá! Vi o site da Reforlar e gostaria de um orçamento.';

function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

document.querySelectorAll('.whatsapp-link').forEach((link) => {
  link.href = buildWhatsAppUrl(MENSAGEM_PADRAO);
});
