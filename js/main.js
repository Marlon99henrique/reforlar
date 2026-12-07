// Número único do WhatsApp da Reforlar: 55 (Brasil) + 61 (DDD) + número.
const WHATSAPP_NUMBER = '5561981964972';

const MENSAGEM_PADRAO = 'Olá! Vi o site da Reforlar e gostaria de um orçamento.';

function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

document.querySelectorAll('.whatsapp-link').forEach((link) => {
  link.href = buildWhatsAppUrl(MENSAGEM_PADRAO);
});

// Movimento: só roda se o usuário não pediu movimento reduzido e se o GSAP carregou.
// Sem GSAP, o conteúdo fica visível do jeito que está no HTML.
const pedeMovimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!pedeMovimentoReduzido && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  gsap.from('#topo > *', {
    opacity: 0,
    y: 24,
    duration: 0.6,
    stagger: 0.12,
    ease: 'power2.out',
  });

  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.from(el, {
      opacity: 0,
      y: 32,
      duration: 0.6,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    });
  });
}
