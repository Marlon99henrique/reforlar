/* =====================================================================
   MAIN.JS — liga as partes da página.
   Cada função procura o seu pedaço da página. Se não achar (por exemplo,
   na Política de Privacidade), ela simplesmente não faz nada.
   Usa CONFIG (config.js) e as funções de whatsapp.js.

   O HTML já traz o estado final de tudo (é o que aparece sem JavaScript).
   Este arquivo prepara o começo das animações e as faz tocar.

   Regra da casa: tudo o que entra na página é criado com createElement
   e textContent. Assim, o que a pessoa digita aparece como texto e nunca
   vira código.
   ===================================================================== */

document.addEventListener('DOMContentLoaded', iniciar);

function iniciar() {
  // Cada parte roda protegida: se uma der erro (ex.: algo errado no
  // config.js), as outras continuam funcionando.
  const partes = [aplicarLinksWhatsApp, iniciarBotaoFlutuante, iniciarSecoes, preencherAno];
  let tudoCerto = true;
  for (const parte of partes) {
    try {
      parte();
    } catch (erro) {
      tudoCerto = false;
      console.error('Erro em ' + parte.name + ':', erro);
    }
  }

  // Só sai do modo "sem JS" se tudo iniciou bem. Se algo falhou, o site
  // fica no modo sem JS: tudo parado no estado final e os botões do
  // WhatsApp funcionando pelo link de reserva.
  if (tudoCerto) document.documentElement.classList.remove('sem-js');
}

/* ---------- Ajudantes (usados pelas partes abaixo) ---------- */

/* Lê as chaves liga/desliga do config.js sem quebrar se elas faltarem. */
function chaves() {
  return (typeof CONFIG !== 'undefined' && CONFIG.mostrar) || {};
}

/* true se a pessoa pediu "reduzir movimento" no aparelho. */
function menosMovimento() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* Cria um elemento com classe e texto. */
function criar(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

/* Roda `acao` uma vez só, quando `alvo` aparece na tela.
   `limiar`: quanto do alvo precisa aparecer (0.4 = 40%).
   `margem` (opcional): encolhe a tela, ex.: '0px 0px -20% 0px' espera
   o alvo passar dos 80% da altura da tela. */
function quandoAparecer(alvo, acao, limiar, margem) {
  if (!('IntersectionObserver' in window)) {
    acao();
    return;
  }
  const observador = new IntersectionObserver((entradas) => {
    if (!entradas.some((entrada) => entrada.isIntersecting)) return;
    observador.disconnect();
    acao();
  }, { threshold: limiar, rootMargin: margem || '0px' });
  observador.observe(alvo);
}

/* ---------- Partes da página ---------- */

/* Todo link com data-wa="nome" vira um link do WhatsApp com a mensagem
   CONFIG.mensagens.nome e o número de CONFIG.geral.whatsapp.
   (O href escrito no HTML é a reserva, caso o JS falhe.) */
function aplicarLinksWhatsApp() {
  document.querySelectorAll('a[data-wa]').forEach((link) => {
    const mensagem = CONFIG.mensagens[link.dataset.wa] || CONFIG.mensagens.padrao;
    link.href = montarLinkWhatsApp(CONFIG.geral.whatsapp, mensagem);
    link.target = '_blank';
    link.rel = 'noopener';
  });
}

/* Botão flutuante do WhatsApp: fica escondido enquanto o botão grande do
   início está à vista e aparece (classe .ver) quando a pessoa desce.
   O rootMargin desconta a altura do topo fixo, que cobre o alto da tela. */
function iniciarBotaoFlutuante() {
  const flutuante = document.querySelector('.zap-flutuante');
  const principal = document.querySelector('.hero a[data-wa="hero"]');
  if (!flutuante || !principal) return;
  if (!('IntersectionObserver' in window)) {
    flutuante.classList.add('ver');
    return;
  }
  // Já começa no estado certo, para o botão não piscar quando a página abre
  const caixa = principal.getBoundingClientRect();
  const aVista = caixa.bottom > 72 && caixa.top < window.innerHeight;
  flutuante.classList.toggle('ver', !aVista);
  const observador = new IntersectionObserver(([entrada]) => {
    flutuante.classList.toggle('ver', !entrada.isIntersecting);
  }, { rootMargin: '-72px 0px 0px 0px' });
  observador.observe(principal);
  // A transição só liga depois do primeiro desenho da página
  requestAnimationFrame(() => requestAnimationFrame(() => flutuante.classList.add('anima')));
}

/* Cada seção "acende" quando aparece: o marco fica âmbar e o título sobe.
   Seção que já está na tela quando a página abre acende na hora. */
function iniciarSecoes() {
  document.querySelectorAll('.secao').forEach((secao) => {
    const caixa = secao.getBoundingClientRect();
    if (caixa.height && caixa.top < window.innerHeight * 0.8 && caixa.bottom > 0) {
      secao.classList.add('acesa');
      return;
    }
    // Espera a seção passar dos 80% da altura da tela (vale para seção de
    // qualquer tamanho, até as mais altas que a tela no celular).
    quandoAparecer(secao, () => secao.classList.add('acesa'), 0, '0px 0px -20% 0px');
  });
}

/* Coloca o ano atual no rodapé (© 2027, 2028...). */
function preencherAno() {
  document.querySelectorAll('[data-ano]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}
