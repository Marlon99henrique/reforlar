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
  const partes = [aplicarLinksWhatsApp, aplicarChaves, iniciarBotaoFlutuante, iniciarSecoes,
                  iniciarObras, iniciarFormulario, iniciarSala,
                  iniciarTopo, iniciarLuz, iniciarVideos, iniciarConferencia, preencherAno];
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

/* Deixa um número entre o mínimo e o máximo. */
function limita(v, min, max) { return Math.min(max, Math.max(min, v)); }

/* Lê as chaves liga/desliga do config.js sem quebrar se elas faltarem. */
function chaves() {
  return (typeof CONFIG !== 'undefined' && CONFIG.mostrar) || {};
}

/* true na versão prévia (modo: 'prototipo' no config.js). */
function modoPrototipo() {
  return typeof CONFIG !== 'undefined' && CONFIG.modo === 'prototipo';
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

/* Modo e chaves (CONFIG.modo e CONFIG.mostrar): na versão prévia aparecem
   todas as seções, com os exemplos. No site real, cada chave true mostra a sua
   seção e o link dela no menu. Sem JavaScript, essas seções
   não aparecem. */
function aplicarChaves() {
  const mostrar = chaves();
  const prototipo = modoPrototipo();
  document.documentElement.classList.toggle('tem-previa', prototipo);
  // Só na prévia: o aviso do alto e o crédito da imagem de exemplo
  document.querySelectorAll('[data-previa]').forEach((el) => { el.hidden = !prototipo; });
  // No site real, nada de exemplo aparece, nem por engano
  if (!prototipo) document.querySelectorAll('[data-exemplo]').forEach((el) => { el.hidden = true; });
  const secoes = { obras: 'obras', quemFaz: 'quem-faz', opinioes: 'opinioes', perguntas: 'perguntas' };
  for (const [chave, id] of Object.entries(secoes)) {
    if (mostrar[chave] !== true && !prototipo) continue;
    const secao = document.getElementById(id);
    if (secao) secao.hidden = false;
    document.querySelectorAll(`[data-link="${id}"]`).forEach((link) => {
      link.hidden = false;
    });
  }
}

/* Botão flutuante do WhatsApp: fica escondido enquanto o botão grande do
   início está à vista e aparece (classe .ver) quando a pessoa desce.
   O rootMargin desconta a altura do topo fixo, que cobre o alto da tela. */
function iniciarBotaoFlutuante() {
  const flutuante = document.querySelector('.zap-flutuante');
  const principal = document.querySelector('#inicio a[data-wa="hero"]');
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

/* Cada seção "acende" quando aparece: o título sobe.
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

/* ---------- Obras e Como funciona ---------- */

/* Obras: a linha do comparador segue o dedo, o mouse ou as setas do
   teclado. Com mais de uma obra, os botões de cima trocam a obra. */
function iniciarObras() {
  const secao = document.getElementById('obras');
  if (!secao) return;
  secao.querySelectorAll('.ad').forEach((ad) => {
    const faixa = ad.querySelector('input[type="range"]');
    if (!faixa) return;
    const mover = () => ad.style.setProperty('--corte', faixa.value + '%');
    faixa.addEventListener('input', mover);
    mover();
  });

  const obras = secao.querySelectorAll('figure.obra');
  const escolha = secao.querySelector('.obras__escolha');
  if (!escolha || obras.length < 2) return;
  const botoes = escolha.querySelectorAll('button[data-obra]');
  function mostrarObra(id) {
    obras.forEach((obra) => {
      obra.hidden = obra.dataset.obraId !== id;
    });
    botoes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.obra === id)));
  }
  botoes.forEach((b) => b.addEventListener('click', () => mostrarObra(b.dataset.obra)));
  escolha.hidden = false;
  mostrarObra(obras[0].dataset.obraId);
}

/* ---------- Contato ---------- */

/* Os serviços marcados, na ordem da página: ['pintura', 'gesso'] */
function servicosMarcados(form) {
  return Array.from(form.querySelectorAll('input[name="servico"]:checked'), (caixa) => caixa.value);
}

/* Formulário de contato: confere os campos e abre o WhatsApp com a
   mensagem pronta. Nada vai para servidor nenhum. Se faltar o nome, o
   bairro ou o serviço, aparece um aviso junto do campo e o foco vai
   para ele. */
function iniciarFormulario() {
  const form = document.getElementById('form-contato');
  if (!form) return;
  const avisos = {
    nome: 'Escreva o seu nome.',
    bairro: 'Escreva o seu bairro ou a sua cidade.',
    servicos: 'Marque pelo menos um serviço.',
  };
  const caixas = Array.from(form.querySelectorAll('input[name="servico"]'));
  const camposDe = (nome) => (nome === 'servicos' ? caixas : [form.elements[nome]]);

  function apagarAviso(nome) {
    const aviso = form.querySelector(`[data-erro="${nome}"]`);
    if (aviso) aviso.textContent = '';
    camposDe(nome).forEach((campo) => campo.removeAttribute('aria-invalid'));
  }

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const dados = {
      nome: form.elements.nome.value,
      bairro: form.elements.bairro.value,
      servicos: servicosMarcados(form),
      detalhe: form.elements.detalhe.value,
    };
    Object.keys(avisos).forEach(apagarAviso);
    const faltando = primeiroCampoFaltando(dados);
    if (faltando) {
      form.querySelector(`[data-erro="${faltando}"]`).textContent = avisos[faltando];
      const campos = camposDe(faltando);
      campos.forEach((campo) => campo.setAttribute('aria-invalid', 'true'));
      campos[0].focus();
      return;
    }
    window.location.href = montarLinkWhatsApp(CONFIG.geral.whatsapp, montarMensagemFormulario(dados));
  });

  // Quando a pessoa mexe no campo que estava com aviso, o aviso sai.
  form.addEventListener('input', (evento) => {
    const nome = evento.target.name === 'servico' ? 'servicos' : evento.target.name;
    if (nome in avisos) apagarAviso(nome);
  });
}

/* Coloca o ano atual no rodapé (© 2027, 2028...). */
function preencherAno() {
  document.querySelectorAll('[data-ano]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}

/* =====================================================================
   A OBRA, ETAPA POR ETAPA (seção #obra-parede)
   A tela fica presa e a rolagem reforma a sala: a foto do "antes" vira
   a da pintura (a tinta desce do teto), depois a do gesso (o teto entra
   da esquerda), a da luz acesa e, no "Pronto", a sala terminada. Esta função só calcula o quanto
   a pessoa já rolou (--p, de 0 a 1) e passa os números para o CSS
   (css/home.css). Os botões de acabamento trocam o close e a foto da parede.
   - Sem JavaScript ou com "reduzir movimento": as etapas ficam uma
     embaixo da outra, paradas, e os botões de acabamento continuam
     funcionando (com JS).
   ===================================================================== */
function iniciarSala() {
  const secao = document.getElementById('obra-parede');
  if (!secao) return;

  // ---- Acabamentos da pintura (lisa, grafiato, textura e marmorato)
  const botoes = Array.from(secao.querySelectorAll('[data-acabamento]')).filter((b) => b.tagName === 'BUTTON');
  const tipos = Array.from(secao.querySelectorAll('[data-marmorato]'));
  const estilos = Array.from(secao.querySelectorAll('[data-estilo]'));
  const etapaPintura = secao.querySelector('#pintura');
  // A rolagem mostra um de cada vez, nesta ordem. No marmorato, quem escolhe
  // o estilo é a pessoa, tocando no botão.
  const ordem = botoes.map((b) => b.dataset.acabamento);
  // Ao chegar no marmorato, antes de escolher, a parede mostra o clássico
  const daFoto = (chave) => (chave === 'marmorato' ? 'marmorato-classico' : chave);
  const closes = Array.from(secao.querySelectorAll('.lx-lupa img'));
  const nome = secao.querySelector('[data-acabamento-nome]');
  const textosTinta = Array.from(secao.querySelectorAll('[data-texto-tinta]'));
  // A foto grande da pintura também troca: img/sala/pintura-<acabamento>.jpg.
  // As fotos são baixadas antes (quando a seção entra na tela), para a troca
  // ser na hora, sem piscar. As do marmorato vêm um pouco depois.
  const fotoTinta = secao.querySelector('[data-tinta]');
  const fotosTinta = {};
  function carregarFotosTinta(comMarmorato) {
    ordem.concat(tipos.map((t) => 'marmorato-' + t.dataset.marmorato)).map(daFoto).forEach((chave) => {
      if (fotosTinta[chave] || (!comMarmorato && chave.startsWith('marmorato'))) return;
      const img = new Image();
      img.src = 'img/sala/pintura-' + chave + '.jpg';
      fotosTinta[chave] = img;
    });
  }
  if (fotoTinta) {
    if ('IntersectionObserver' in window) {
      const olho = new IntersectionObserver((itens) => {
        if (itens.some((i) => i.isIntersecting)) { carregarFotosTinta(); olho.disconnect(); }
      }, { rootMargin: '0px 0px -12% 0px' });   // só depois que a pessoa começa a rolar
      olho.observe(secao);
    } else {
      carregarFotosTinta();
    }
  }
  // O HTML já nasce com a parede lisa escolhida: não precisa baixar nada ainda
  const marcado = botoes.find((b) => b.getAttribute('aria-pressed') === 'true');
  let atual = marcado ? marcado.dataset.acabamento : '';

  let fotoNaTela = true;   // a foto do acabamento atual já apareceu?
  function mostrarAcabamento(chave) {
    if (chave === atual) return;
    atual = chave;
    fotoNaTela = false;
    const foto = daFoto(chave);
    const tipo = chave.startsWith('marmorato-') ? chave.slice(10) : '';
    const marmorato = foto.startsWith('marmorato');
    botoes.forEach((b) => b.setAttribute('aria-pressed', b.dataset.acabamento === (marmorato ? 'marmorato' : chave) ? 'true' : 'false'));
    tipos.forEach((t) => t.setAttribute('aria-pressed', t.dataset.marmorato === tipo ? 'true' : 'false'));
    estilos.forEach((e) => e.classList.toggle('ativo', e.dataset.estilo === tipo));
    if (etapaPintura) {
      etapaPintura.classList.toggle('eh-marmorato', marmorato);
      etapaPintura.classList.toggle('com-estilo', !!tipo);
    }
    const dono = tipo ? tipos.find((t) => t.dataset.marmorato === tipo) : botoes.find((b) => b.dataset.acabamento === chave);
    const rotulo = dono.firstChild.nodeType === 3 ? dono.textContent.trim() : dono.childNodes[1].textContent.trim();
    if (nome) nome.textContent = rotulo;
    // Cada tinta tem o seu texto. No marmorato, os textos são os dos estilos.
    if (!marmorato) textosTinta.forEach((t) => t.classList.toggle('ativo', t.dataset.textoTinta === chave));
    closes.forEach((img) => img.classList.toggle('ativa', img.dataset.acabamento === foto));
    if (fotoTinta) {
      carregarFotosTinta(marmorato);
      const nova = fotosTinta[foto];
      // Só troca depois que a foto nova já está pronta para desenhar
      // (decode), assim a rolagem não engasga na hora da troca.
      const trocar = () => { if (atual === chave) { fotoTinta.src = nova.src; fotoNaTela = true; } };
      const preparar = () => { if (nova.decode) nova.decode().then(trocar, trocar); else trocar(); };
      if (nova.complete) preparar(); else nova.addEventListener('load', preparar, { once: true });
    }
  }
  // Tocar num botão troca na hora. A escolha fica até a rolagem chegar no
  // próximo acabamento.
  botoes.forEach((b) => b.addEventListener('click', () => mostrarAcabamento(b.dataset.acabamento)));
  tipos.forEach((t) => t.addEventListener('click', () => mostrarAcabamento('marmorato-' + t.dataset.marmorato)));

  if (menosMovimento() || !window.requestAnimationFrame) return;
  document.documentElement.classList.add('sala-viva');

  const cabeca = secao.querySelector('.lx-cabeca');
  const etapas = Array.from(secao.querySelectorAll('.lx-etapa'));
  const passos = Array.from(secao.querySelectorAll('.lx-trilho li'));
  const dica = secao.querySelector('.lx-dica');
  const palco = secao.querySelector('.lx-palco');

  // Onde cada etapa começa (em fração da rolagem) e para onde a página
  // rola quando alguém chega numa etapa pelo teclado.
  const COMECO = [0, 0.07, 0.39, 0.63, 0.87];
  const ALVO = [0.04, 0.2, 0.55, 0.8, 0.96];

  // Troca automática dos acabamentos na pintura (de 0.18 a 0.38 da rolagem,
  // esticada pela FOLGA logo abaixo). FIM_DE_CADA diz onde termina cada um:
  // o marmorato tem mais espaço, para dar tempo de tocar nos estilos.
  const ACAB_INICIO = 0.18;
  const ACAB_FIM = 0.38;
  const FIM_DE_CADA = [0.21, 0.24, 0.27, ACAB_FIM];
  // Nenhuma tinta é pulada: cada uma fica na parede pelo menos este tempo
  // (em milissegundos). Se a pessoa rolar rápido demais, a obra vem atrás.
  const TEMPO_MINIMO = 750;
  // A FOLGA dá rolagem a mais só para este trecho, sem mexer no ritmo do
  // resto da obra (a altura está em .lx-obra, no home.css).
  const FOLGA = 0.25;
  const LARGO = ACAB_FIM - ACAB_INICIO;
  function daRolagem(r) {
    const q = r * (1 + FOLGA);
    if (q <= ACAB_INICIO) return q;
    if (q >= ACAB_FIM + FOLGA) return q - FOLGA;
    return ACAB_INICIO + (q - ACAB_INICIO) * LARGO / (LARGO + FOLGA);
  }
  function paraRolagem(p) {
    const q = p <= ACAB_INICIO ? p : p >= ACAB_FIM ? p + FOLGA
      : ACAB_INICIO + (p - ACAB_INICIO) * (LARGO + FOLGA) / LARGO;
    return q / (1 + FOLGA);
  }
  const faixa = (p) => { const i = FIM_DE_CADA.findIndex((f) => p < f); return i < 0 ? ordem.length - 1 : i; };
  let passo = 0;          // qual acabamento está na parede
  let desde = 0;          // desde quando ele está à vista
  let mostrado = 0;       // até onde a obra já andou na tela (0 a 1)
  let pedidaEm = 0;       // quando a foto dele foi pedida
  let relogioQuadro = 0;
  let anterior = 0;
  // Só vai direto (sem mostrar tinta por tinta) quem clicou num link, usou
  // tecla ou acabou de abrir a página. Giro forte com o dedo não conta: num
  // aparelho lento ele também dá saltos grandes e pulava as tintas.
  let diretoAte = 0;
  const irDireto = () => { diretoAte = performance.now() + 1000; };
  document.addEventListener('click', (e) => { if (e.target.closest('a[href*="#"]')) irDireto(); });
  document.addEventListener('keydown', (e) => { if (['Home', 'End', 'Tab'].includes(e.key)) irDireto(); });
  window.addEventListener('load', () => { diretoAte = performance.now() + 400; });
  function irPara(novo, agora) {
    passo = novo;
    desde = pedidaEm = agora;
    mostrarAcabamento(ordem[novo]);
  }
  /* Recebe onde a rolagem está e devolve onde a obra deve aparecer. Rolando
     no ritmo normal as duas são iguais. Num giro rápido, a obra anda com
     limite de velocidade até a última tinta e depois alcança a rolagem. */
  function acompanhar(p, agora) {
    const tempo = Math.min(50, agora - relogioQuadro) / 1000;
    relogioQuadro = agora;
    const podeSaltar = document.readyState !== 'complete' || agora < diretoAte;
    const salto = podeSaltar && Math.abs(p - anterior) > 0.3;
    anterior = p;
    if (p <= mostrado || p >= 0.999 || salto) {
      mostrado = p;
      const i = faixa(p);
      if (i !== passo) irPara(i, agora);
      return p;
    }
    if (mostrado < ACAB_INICIO) desde = agora;      // a tinta ainda está descendo
    if (!fotoNaTela && agora - pedidaEm < 2500) desde = agora;   // a foto ainda está baixando
    let limite = p;
    if (mostrado < ACAB_FIM) {
      if (p > FIM_DE_CADA[passo]) {
        if (agora - desde >= TEMPO_MINIMO && mostrado >= FIM_DE_CADA[passo] - 0.001 && passo < ordem.length - 1) irPara(passo + 1, agora);
        else if (agora - desde < TEMPO_MINIMO || passo < ordem.length - 1) limite = FIM_DE_CADA[passo] - 0.0005;
      }
      mostrado = Math.min(limite, mostrado + 0.5 * tempo);
    } else {
      mostrado = Math.min(p, mostrado + 0.9 * tempo);
    }
    return mostrado;
  }

  const entre = (v, a, b) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const ponta = (t) => Math.sin(Math.PI * t);   // 0 no começo e no fim, 1 no meio

  function medidas() {
    const caixa = secao.getBoundingClientRect();
    const alto = cabeca ? cabeca.offsetHeight : 0;
    const topo = caixa.top + alto;                          // onde a tela presa começa
    // Usa a altura da tela presa (fixa), não a da janela: no celular a janela
    // muda quando a barra do navegador some e a rolagem dava um tranco.
    const percurso = caixa.height - alto - (palco ? palco.offsetHeight : window.innerHeight);
    return { topo, percurso };
  }

  let ultimo = -1;
  let pedido = false;
  function atualizar() {
    pedido = false;
    const { topo, percurso } = medidas();
    const rolagem = percurso > 0 ? daRolagem(limita(-topo / percurso, 0, 1)) : 0;
    const p = acompanhar(rolagem, performance.now());
    if (p < rolagem) pedir();   // a obra ainda não alcançou a rolagem
    if (p === ultimo) return;
    ultimo = p;

    const a1 = entre(p, 0.08, 0.18);
    const a2 = entre(p, 0.42, 0.56);
    const a3 = entre(p, 0.66, 0.78);
    const v = {
      '--p': p, '--a1': a1, '--a2': a2, '--a3': a3,
      '--f1': ponta(a1), '--f2': ponta(a2),
      '--b3': ponta(entre(p, 0.64, 0.84)) * 0.8,
      '--fim': entre(p, 0.85, 0.9),
      // No "Pronto" a foto da sala terminada aparece por cima da elétrica
      '--a4': entre(p, 0.86, 0.92),
      '--lupa': entre(p, 0.13, 0.18) * (1 - entre(p, 0.37, 0.4)),
      // Celular (o CSS só usa em tela estreita). A câmera olha a parede da
      // esquerda na pintura, acompanha o gesso sendo feito pelo teto até a
      // direita e volta uma vez só para o meio, com as luzes acendendo.
      '--cx': 0.5 - 0.5 * entre(p, 0.02, 0.09) + a2 - 0.5 * entre(p, 0.62, 0.76) - 0.08 * entre(p, 0.82, 0.92),
      '--a3c': entre(p, 0.63, 0.73),
      '--a4c': entre(p, 0.82, 0.9),
      // No fim a imagem sobe um pouco, para os móveis saírem de trás do texto
      '--sobe': entre(p, 0.81, 0.91),
      // No computador a câmera chega perto da parede da esquerda na pintura
      '--foco': entre(p, 0.02, 0.09) * (1 - entre(p, 0.36, 0.43)),
      // Na pintura o texto vai para a direita: o escuro atrás dele vai junto
      '--pint': entre(p, 0.05, 0.1) * (1 - entre(p, 0.37, 0.41)),
      '--zoom': 1 + 0.14 * entre(p, 0.38, 0.45) * (1 - entre(p, 0.62, 0.76)),
    };
    for (const k in v) secao.style.setProperty(k, v[k].toFixed(4));

    if (p > 0.1) carregarFotosTinta(true);
    let ativa = 0;
    COMECO.forEach((c, i) => { if (p >= c) ativa = i; });
    etapas.forEach((e, i) => e.classList.toggle('ativa', i === ativa));
    passos.forEach((li, i) => li.classList.toggle('ativa', i === Math.min(ativa, 3) - 1));
    if (dica) dica.classList.toggle('some', p > 0.02);
    secao.classList.toggle('no-fim', ativa === 4);   // mostra o convite para continuar
    document.documentElement.classList.toggle('na-sala', topo <= 0 && p < 1);
  }
  function pedir() {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(atualizar);
  }
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', () => { ultimo = -1; pedir(); });

  // Quem navega pelo teclado: leva a rolagem até a etapa do botão focado
  secao.addEventListener('focusin', (evento) => {
    const etapa = evento.target.closest('.lx-etapa');
    const i = etapas.indexOf(etapa);
    if (i < 0 || etapa.classList.contains('ativa')) return;
    const { topo, percurso } = medidas();
    window.scrollTo(0, window.scrollY + topo + paraRolagem(ALVO[i]) * percurso);
  });

  atualizar();
}
