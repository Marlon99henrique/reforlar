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
                  iniciarPintura, iniciarEletrica, iniciarGesso,
                  iniciarObras, iniciarComoFunciona,
                  iniciarFormulario, iniciarSala, iniciarCenaViva, iniciarRolo, preencherAno];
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

/* Chaves liga/desliga (CONFIG.mostrar): cada chave true mostra a sua
   seção e o link dela no menu. Com as obras ligadas, o segundo botão do
   início vira "Ver obras". Sem JavaScript, essas seções não aparecem. */
function aplicarChaves() {
  const mostrar = chaves();
  const secoes = { obras: 'obras', quemFaz: 'quem-faz', opinioes: 'opinioes', perguntas: 'perguntas' };
  for (const [chave, id] of Object.entries(secoes)) {
    if (mostrar[chave] !== true) continue;
    const secao = document.getElementById(id);
    if (secao) secao.hidden = false;
    document.querySelectorAll(`[data-link="${id}"]`).forEach((link) => {
      link.hidden = false;
    });
  }
  const botao = document.querySelector('[data-botao-obras]');
  if (botao && mostrar.obras === true) {
    botao.textContent = 'Ver obras';
    botao.href = '#obras';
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

/* ---------- Demonstrações dos serviços ---------- */

/* Escreve a mensagem no balão verde da demonstração e faz o botão dela
   mandar essa mesma mensagem. O `destaque` (ex.: o nome da cor) aparece
   em negrito no balão; no WhatsApp vai como texto normal. */
function mostrarMensagem(demo, mensagem, destaque = '') {
  const bolha = demo.querySelector('[data-bolha]');
  const botao = demo.querySelector('a[data-wa]');
  const onde = destaque ? mensagem.lastIndexOf(destaque) : -1;
  if (onde < 0) {
    bolha.textContent = mensagem;
  } else {
    bolha.replaceChildren(
      mensagem.slice(0, onde),
      criar('b', '', destaque),
      mensagem.slice(onde + destaque.length));
  }
  if (botao) botao.href = montarLinkWhatsApp(CONFIG.geral.whatsapp, mensagem);
}

/* Pintura: tocar numa cor faz o rolo descer e pintar a parede (1,1 s).
   Toca sozinha uma vez: meio segundo depois de aparecer, pinta a cor que
   vem marcada no HTML (aria-pressed="true", hoje o Verde sálvia), a não
   ser que a pessoa já tenha escolhido uma cor. */
function iniciarPintura() {
  const demo = document.getElementById('demo-pintura');
  if (!demo) return;
  const parede = demo.querySelector('.p-parede');
  const nova = demo.querySelector('.p-nova');
  const rolo = demo.querySelector('.p-rolo');
  const roloCor = demo.querySelector('.p-rolo-cor');
  const botoes = demo.querySelectorAll('[data-cor]');
  const corFinal = demo.querySelector('[data-cor][aria-pressed="true"]') || botoes[0];
  let pintando = false;
  let pendente = null; // toque que chegou com o rolo descendo: pinta em seguida
  let pessoaEscolheu = false;

  function pintar(botao) {
    if (pintando) {
      pendente = botao;
      return;
    }
    const cor = botao.dataset.cor;
    const nome = botao.dataset.nome;
    botoes.forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
    mostrarMensagem(demo, mensagemDaCor(nome), nome);
    if (menosMovimento()) {
      parede.setAttribute('fill', cor);
      return;
    }
    pintando = true;
    nova.setAttribute('fill', cor);
    roloCor.setAttribute('fill', cor);
    const inicio = performance.now();
    requestAnimationFrame(function passo(agora) {
      const k = Math.min(1, (agora - inicio) / 1100);
      const suave = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const altura = 290 * suave;
      nova.setAttribute('height', altura.toFixed(1));
      rolo.setAttribute('transform', 'translate(0 ' + (altura - 11).toFixed(1) + ')');
      rolo.setAttribute('opacity', k < 1 ? '1' : '0');
      if (k < 1) {
        requestAnimationFrame(passo);
        return;
      }
      parede.setAttribute('fill', cor);
      nova.setAttribute('height', '0');
      pintando = false;
      if (pendente) {
        const proximo = pendente;
        pendente = null;
        pintar(proximo);
      }
    });
  }

  botoes.forEach((botao) => botao.addEventListener('click', () => {
    pessoaEscolheu = true;
    pintar(botao);
  }));

  // Com menos movimento, fica o resultado parado que já está no HTML.
  if (menosMovimento()) return;
  // Volta ao começo: parede velha, nenhuma cor marcada.
  parede.setAttribute('fill', '#6F665B');
  botoes.forEach((b) => b.setAttribute('aria-pressed', 'false'));
  demo.querySelector('[data-bolha]').textContent = 'Escolha uma cor para montar a mensagem.';
  quandoAparecer(demo, () => setTimeout(() => {
    if (!pessoaEscolheu) pintar(corFinal);
  }, 500), 0.35);
}

/* Elétrica: a lâmpada pisca até a pessoa tocar num problema. Aí aparece
   uma orientação curta, a lâmpada pisca mais 1,5 s e firma acesa.
   Não toca sozinha: escolheria um defeito que a pessoa não tem. */
function iniciarEletrica() {
  const demo = document.getElementById('demo-eletrica');
  if (!demo) return;
  const resposta = demo.querySelector('[data-resposta-texto]');
  const botoes = demo.querySelectorAll('[data-sintoma]');
  let espera;

  // Começo: lâmpada piscando (ou apagada, com menos movimento).
  demo.classList.remove('ok');
  if (!menosMovimento()) demo.classList.add('pisca');

  botoes.forEach((botao) => botao.addEventListener('click', () => {
    botoes.forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
    resposta.textContent = botao.dataset.resposta;
    mostrarMensagem(demo, botao.dataset.msg);
    demo.classList.remove('ok');
    if (!menosMovimento()) demo.classList.add('pisca');
    clearTimeout(espera);
    espera = setTimeout(() => {
      demo.classList.remove('pisca');
      demo.classList.add('ok');
    }, menosMovimento() ? 0 : 1500);
  }));
}

/* Gesso: escolher o teto troca a cena. Começa no Liso e toca sozinha uma
   vez: 0,9 s depois de aparecer, troca para o teto que vem marcado no HTML
   (aria-pressed="true", hoje a Sanca com luz), a não ser que a pessoa já
   tenha escolhido. */
function iniciarGesso() {
  const demo = document.getElementById('demo-gesso');
  if (!demo) return;
  const cena = demo.querySelector('[data-teto]');
  const botoes = demo.querySelectorAll('[data-escolha-teto]');
  const tetoFinal = demo.querySelector('[data-escolha-teto][aria-pressed="true"]') || botoes[0];
  let pessoaEscolheu = false;

  function escolher(botao) {
    botoes.forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
    cena.dataset.teto = botao.dataset.escolhaTeto;
    mostrarMensagem(demo, botao.dataset.msg);
  }

  botoes.forEach((botao) => botao.addEventListener('click', () => {
    pessoaEscolheu = true;
    escolher(botao);
  }));

  // Com menos movimento, fica o resultado parado que já está no HTML.
  if (menosMovimento()) return;
  escolher(demo.querySelector('[data-escolha-teto="liso"]'));
  quandoAparecer(demo, () => setTimeout(() => {
    if (!pessoaEscolheu) escolher(tetoFinal);
  }, 900), 0.35);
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

/* Como funciona: quando a lista aparece, a linha âmbar corre pelas
   lâmpadas e cada uma acende depois da anterior. Acontece uma vez só. */
function iniciarComoFunciona() {
  const lista = document.querySelector('.lampadas');
  if (!lista) return;
  quandoAparecer(lista, () => lista.classList.add('ligando'), 0.4);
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

  // ---- Acabamentos da pintura (lisa, grafiato, marmorato, textura)
  const botoes = Array.from(secao.querySelectorAll('[data-acabamento]')).filter((b) => b.tagName === 'BUTTON');
  const closes = Array.from(secao.querySelectorAll('.lx-lupa img'));
  const nome = secao.querySelector('[data-acabamento-nome]');
  const texto = secao.querySelector('[data-acabamento-texto]');
  // A foto grande da pintura também troca: img/sala/pintura-<acabamento>.jpg.
  // As 4 fotos são baixadas antes (quando a seção chega perto), para a troca
  // ser na hora, sem piscar.
  const fotoTinta = secao.querySelector('[data-tinta]');
  const fotosTinta = {};
  function carregarFotosTinta() {
    botoes.forEach((b) => {
      const chave = b.dataset.acabamento;
      if (fotosTinta[chave]) return;
      const img = new Image();
      img.src = 'img/sala/pintura-' + chave + '.jpg';
      fotosTinta[chave] = img;
    });
  }
  // As fotos grandes da obra são preparadas (baixadas e decodificadas) antes
  // de a pessoa chegar, para nenhuma piscar na primeira vez que aparece.
  function prepararFotos() {
    secao.querySelectorAll('.lx-foto').forEach((f) => {
      f.loading = 'eager';
      if (f.decode) f.decode().catch(() => {});
    });
  }
  if (fotoTinta) {
    if ('IntersectionObserver' in window) {
      const olho = new IntersectionObserver((itens) => {
        if (itens.some((i) => i.isIntersecting)) { carregarFotosTinta(); prepararFotos(); olho.disconnect(); }
      }, { rootMargin: '600px 0px' });
      olho.observe(secao);
    } else {
      carregarFotosTinta(); prepararFotos();
    }
  }
  let escolheu = false;   // a pessoa tocou num botão: a troca automática para
  let atual = '';

  function mostrarAcabamento(chave) {
    if (chave === atual) return;
    atual = chave;
    botoes.forEach((b) => {
      const este = b.dataset.acabamento === chave;
      b.setAttribute('aria-pressed', este ? 'true' : 'false');
      if (!este) return;
      const rotulo = b.textContent.trim();
      const desc = b.dataset.descricao || '';
      if (nome) nome.textContent = rotulo;
      if (texto) texto.textContent = rotulo + ': ' + desc.charAt(0).toLowerCase() + desc.slice(1);
    });
    closes.forEach((img) => img.classList.toggle('ativa', img.dataset.acabamento === chave));
    if (fotoTinta) {
      carregarFotosTinta();
      const nova = fotosTinta[chave];
      const trocar = () => { if (atual === chave) fotoTinta.src = nova.src; };
      // decode() espera a foto estar pronta para a troca não piscar
      if (nova.decode) nova.decode().then(trocar, trocar);
      else if (nova.complete) trocar(); else nova.addEventListener('load', trocar, { once: true });
    }
  }
  botoes.forEach((b) => b.addEventListener('click', () => {
    escolheu = true;
    mostrarAcabamento(b.dataset.acabamento);
  }));

  if (menosMovimento() || !window.requestAnimationFrame) return;
  document.documentElement.classList.add('sala-viva');

  const cabeca = secao.querySelector('.lx-cabeca');
  const palco = secao.querySelector('.lx-palco');
  const fotos = Array.from(secao.querySelectorAll('.lx-foto'));
  const etapas = Array.from(secao.querySelectorAll('.lx-etapa'));
  const passos = Array.from(secao.querySelectorAll('.lx-trilho li'));
  const dica = secao.querySelector('.lx-dica');

  // Onde cada etapa começa (em fração da rolagem) e para onde a página
  // rola quando alguém chega numa etapa pelo teclado.
  const COMECO = [0, 0.1, 0.39, 0.63, 0.87];
  const ALVO = [0.04, 0.32, 0.55, 0.8, 0.96];

  const entre = (v, a, b) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const ponta = (t) => Math.sin(Math.PI * t);   // 0 no começo e no fim, 1 no meio

  function medidas() {
    const caixa = secao.getBoundingClientRect();
    const alto = cabeca ? cabeca.offsetHeight : 0;
    const topo = caixa.top + alto;                          // onde a tela presa começa
    // Usa a altura da própria tela presa (100svh), e não a da janela: no
    // celular a barra do navegador some e volta durante a rolagem, a janela
    // muda de altura e a conta pulava (a foto dava um salto de lado).
    const telaPresa = palco ? palco.offsetHeight : window.innerHeight;
    const percurso = caixa.height - alto - telaPresa;
    return { topo, percurso };
  }

  let ultimo = -1;
  let pedido = false;
  function atualizar() {
    pedido = false;
    const { topo, percurso } = medidas();
    const p = percurso > 0 ? limita(-topo / percurso, 0, 1) : 0;
    if (p === ultimo) return;
    ultimo = p;

    const a1 = entre(p, 0.12, 0.27);
    const a2 = entre(p, 0.42, 0.56);
    const a3 = entre(p, 0.66, 0.78);
    const a2c = entre(p, 0.41, 0.6);
    const v = {
      '--p': p, '--a1': a1, '--a2': a2, '--a3': a3,
      '--f1': ponta(a1), '--f2': ponta(a2),
      '--b3': ponta(entre(p, 0.64, 0.84)) * 0.8,
      '--fim': entre(p, 0.85, 0.9),
      // No "Pronto" a foto da sala terminada aparece por cima da elétrica
      '--a4': entre(p, 0.86, 0.92),
      '--lupa': entre(p, 0.2, 0.27) * (1 - entre(p, 0.36, 0.39)),
      // Câmera do celular (o CSS só usa em tela estreita). Mesmo caminho de
      // antes (centro → parede da esquerda → segue o teto do gesso até a
      // direita → tour da sala na elétrica → centro), mas mais devagar e com
      // menos vai e vem, para a foto não correr de lado mais rápido que o dedo.
      '--cx': 0.5 - 0.5 * entre(p, 0.02, 0.14) + 0.85 * a2c
        - 0.65 * entre(p, 0.64, 0.8) + 0.3 * entre(p, 0.8, 0.9),
      // No celular o teto do gesso entra um pouco mais devagar, junto com a câmera
      '--a2c': a2c, '--f2c': ponta(a2c),
      // No celular a foto da elétrica entra quando o texto da elétrica começa
      '--a3c': entre(p, 0.63, 0.68),
      // No computador a câmera chega perto da parede da esquerda na pintura
      '--foco': entre(p, 0.03, 0.12) * (1 - entre(p, 0.36, 0.43)),
      '--zoom': 1 + 0.14 * entre(p, 0.38, 0.45) * (1 - entre(p, 0.58, 0.64)),
    };
    for (const k in v) secao.style.setProperty(k, v[k].toFixed(4));

    // Foto que já ficou toda coberta pela seguinte sai da tela (visibility),
    // para o celular não ter que desenhar fotos grandes que ninguém vê.
    // As que ainda vão aparecer continuam na tela, já prontas.
    const ve = [
      a1 < 1,                       // antes: some quando a tinta cobre tudo
      Math.min(a2, a2c) < 1,        // pintura: some quando o gesso cobre tudo
      p < 0.78,                     // gesso: some quando a luz acende de vez
      v['--a4'] < 1,                // elétrica: some quando a sala pronta aparece toda
      true,                         // pronto
    ];
    fotos.forEach((f) => {
      const i = Number(f.dataset.etapa);
      f.style.visibility = ve[i] === false ? 'hidden' : '';
    });

    // Durante a pintura, o close troca sozinho de acabamento
    if (!escolheu) {
      const i = limita(Math.floor((p - 0.27) / 0.1 * botoes.length), 0, botoes.length - 1);
      if (botoes[i]) mostrarAcabamento(botoes[i].dataset.acabamento);
    }

    let ativa = 0;
    COMECO.forEach((c, i) => { if (p >= c) ativa = i; });
    etapas.forEach((e, i) => e.classList.toggle('ativa', i === ativa));
    passos.forEach((li, i) => li.classList.toggle('ativa', i === Math.min(ativa, 3) - 1));
    if (dica) dica.classList.toggle('some', p > 0.02);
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
    window.scrollTo(0, window.scrollY + topo + ALVO[i] * percurso);
  });

  iniciarPassosNoToque(medidas);
  atualizar();
}

/* No toque do celular, a sala anda uma etapa por passada de dedo.
   Com a rodinha do mouse a rolagem já anda certinha, mas no dedo o
   celular joga a página com força (o "embalo" depois que o dedo sai):
   uma passada curta quase não mexia a sala e uma passada forte pulava
   etapas. Aqui, enquanto a sala está presa na tela, cada passada leva
   a sala até a próxima parada (ou volta uma), com uma animação suave.
   Nas pontas (antes do "Antes" e depois do "Pronto") a página volta a
   rolar normal, para a pessoa entrar e sair da obra sem travar.
   PARADAS: onde a sala para, em fração da obra (0 a 1): o começo, os 4
   acabamentos da pintura (lisa, grafiato, marmorato, textura), o gesso,
   a elétrica e a sala pronta. */
const PARADAS = [0, 0.283, 0.308, 0.333, 0.358, 0.6, 0.8, 0.96];

function iniciarPassosNoToque(medidas) {
  const raiz = document.documentElement;
  const folga = 0.004;          // "já está na parada" (fração da obra)
  let gesto = null;             // o dedo que está na tela agora
  let animando = false;
  let usouDedo = false;         // o último jeito de rolar foi o dedo
  let espera = 0;

  // Fração da obra (0 a 1) e se a sala está presa na tela agora.
  function onde() {
    const { topo, percurso } = medidas();
    const presa = percurso > 0 && topo <= 1 && -topo < percurso - 1;
    return { p: percurso > 0 ? limita(-topo / percurso, 0, 1) : 0, topo, percurso, presa };
  }
  function proxima(p, dir) {
    if (dir > 0) return PARADAS.find((v) => v > p + folga);
    for (let k = PARADAS.length - 1; k >= 0; k--) if (PARADAS[k] < p - folga) return PARADAS[k];
    return undefined;
  }
  const curva = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // Leva a página até a parada, quadro a quadro (sem o "smooth" do CSS,
  // que deixaria cada passo atrasado).
  function irPara(alvo) {
    const { topo, percurso } = onde();
    const de = window.scrollY;
    const para = de + topo + alvo * percurso;
    const distancia = Math.abs(para - de);
    if (distancia < 2) return;
    const dura = limita(450 + distancia * 0.35, 450, 1000);
    const inicio = performance.now();
    animando = true;
    raiz.style.scrollBehavior = 'auto';
    function quadro(agora) {
      const t = limita((agora - inicio) / dura, 0, 1);
      window.scrollTo(0, de + (para - de) * curva(t));
      if (t < 1) requestAnimationFrame(quadro);
      else { animando = false; raiz.style.scrollBehavior = ''; }
    }
    requestAnimationFrame(quadro);
  }

  window.addEventListener('touchstart', (e) => {
    usouDedo = true;
    if (e.touches.length !== 1) { gesto = null; return; }
    gesto = { x: e.touches[0].clientX, y: e.touches[0].clientY, y0: window.scrollY, modo: '', andou: false };
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!gesto || e.touches.length !== 1) return;
    const dy = e.touches[0].clientY - gesto.y;
    // O celular só deixa segurar a rolagem se decidirmos já no primeiro
    // movimento do dedo: sala presa na tela = passo a passo; fora dela, livre.
    if (!gesto.modo) gesto.modo = animando || onde().presa ? 'passo' : 'livre';
    if (gesto.modo === 'livre') return;
    e.preventDefault();
    if (gesto.modo === 'arrasto') {
      // Na ponta da obra (antes do "Antes" ou depois do "Pronto") a página
      // acompanha o dedo, para a pessoa poder sair da obra.
      raiz.style.scrollBehavior = 'auto';
      window.scrollTo(0, gesto.y0 - dy);
      return;
    }
    if (gesto.andou || animando || Math.abs(dy) < 24) return;
    gesto.andou = true;
    const alvo = proxima(onde().p, dy < 0 ? 1 : -1);   // dedo subindo = página descendo
    if (alvo !== undefined) irPara(alvo);
    else { gesto.modo = 'arrasto'; gesto.y0 = window.scrollY; gesto.y = e.touches[0].clientY; }
  }, { passive: false });

  window.addEventListener('touchend', () => { gesto = null; raiz.style.scrollBehavior = animando ? 'auto' : ''; }, { passive: true });
  window.addEventListener('touchcancel', () => { gesto = null; }, { passive: true });
  ['wheel', 'keydown', 'mousedown'].forEach((ev) =>
    window.addEventListener(ev, () => { usouDedo = false; }, { passive: true }));

  // Se a pessoa entrou na obra com o embalo do dedo e a página parou no meio
  // de uma etapa, a sala termina de andar até a parada seguinte, no mesmo
  // sentido em que a pessoa vinha rolando.
  let antes = window.scrollY;
  let sentido = 1;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y !== antes) sentido = y > antes ? 1 : -1;
    antes = y;
    clearTimeout(espera);
    if (!usouDedo || animando || gesto) return;
    espera = setTimeout(() => {
      if (animando || gesto) return;
      const agora = onde();
      if (!agora.presa || agora.p > PARADAS[PARADAS.length - 1]) return;
      if (PARADAS.some((v) => Math.abs(v - agora.p) <= folga)) return;
      const alvo = proxima(agora.p, sentido);
      if (alvo !== undefined) irPara(alvo);
    }, 160);
  }, { passive: true });
}

/* =====================================================================
   O ROLO DE TINTA
   Ao abrir a página, a tela começa coberta de reboco cru. Um rolo 3D
   entra e pinta em faixas; onde ele passa, o reboco some e o site
   aparece. Cada seção, ao chegar na tela, ganha a sua demão.
   - Sem JavaScript ou com "reduzir movimento": nada disso acontece.
   - Se o 3D não carregar (internet fraca, aparelho antigo), a tinta
     some do mesmo jeito, só que sem o rolo.
   - Rolar, tocar ou apertar uma tecla durante a abertura pula a pintura.
   O Three.js (biblioteca gratuita, licença MIT) fica em js/three/.
   ===================================================================== */

const PINTA = { espera: 0.12, entra: 0.2, pinta: 0.78, sai: 0.88 };
const TINTA = '#3a2d23';

function suave(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function mistura(a, b, t) { return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; }
function limita(v, min, max) { return Math.min(max, Math.max(min, v)); }

/* As contas da tinta numa área de W x H pixels, pintada em faixas
   verticais (descendo uma, subindo a outra). */
function tinta(W, H) {
  const cols = W < 700 ? 2 : W < 1100 ? 3 : 4;
  const colW = W / cols;

  function geo(p) {
    const total = p * cols;
    const k = Math.min(Math.floor(total), cols - 1);
    return { k, h: (total - k) * H, desce: k % 2 === 0, f: total - k };
  }
  // Ondinhas para a borda da tinta não ficar reta como régua
  function torto(s, t, amp) {
    return amp * (Math.sin(t * 0.031 + s * 12.9) * 0.5 + Math.sin(t * 0.087 + s * 4.1) * 0.3 + Math.sin(t * 0.19 + s * 7.7) * 0.2);
  }
  function borda(j, y, i) {
    if (j <= 0) return -10;
    if (j >= cols) return W + 30;
    return j * colW + torto(j + i * 10, y, 5);
  }
  function frente(x, y, i) { return y + torto(99 + i, x, 3.5); }

  function roloNaTinta(p) {
    const { k, h, desce, f } = geo(p);
    const faixa = 0.06;
    let x = (k + 0.5) * colW;
    if (f > 1 - faixa && k < cols - 1) x += suave((f - 1 + faixa) / faixa) * 0.5 * colW;
    if (f < faixa && k > 0) x -= suave(1 - f / faixa) * 0.5 * colW;
    return { x, y: desce ? h : H - h };
  }

  return {
    cols,
    colW,
    // u vai de 0 a 1: onde está a tinta (p) e onde está o rolo
    quadro(u) {
      if (u < PINTA.espera) return { p: 0, rolo: null };
      if (u < PINTA.entra) {
        return { p: 0, rolo: mistura({ x: -colW * 0.6, y: -H * 0.25 }, roloNaTinta(0),
          suave((u - PINTA.espera) / (PINTA.entra - PINTA.espera))) };
      }
      if (u < PINTA.pinta) {
        const p = (u - PINTA.entra) / (PINTA.pinta - PINTA.entra);
        return { p, rolo: roloNaTinta(p) };
      }
      if (u < PINTA.sai) {
        const a = roloNaTinta(1);
        return { p: 1, rolo: mistura(a, { x: W + colW * 0.8, y: a.y - H * 0.15 },
          suave((u - PINTA.pinta) / (PINTA.sai - PINTA.pinta))) };
      }
      return { p: 1, rolo: null };
    },
    // O recorte do reboco que ainda falta pintar (clip-path)
    falta(p, i) {
      if (p <= 0) return 'none';
      if (p >= 1) return 'polygon(0 0, 0 0, 0 0)';
      const { k, h, desce } = geo(p);
      const xk = k * colW;
      const xr = k + 1 >= cols ? W + 30 : (k + 1) * colW;
      const passo = 28;
      const pts = [[W + 30, -10]];
      if (desce) {
        for (let y = -10; y < h; y += passo) pts.push([borda(k + 1, y, i), y]);
        for (let x = xr; x > xk; x -= passo) pts.push([x, frente(x, h, i)]);
        for (let y = h; y < H + 10; y += passo) pts.push([borda(k, y, i), y]);
        pts.push([borda(k, H + 10, i), H + 10]);
      } else {
        const topo = H - h;
        for (let y = -10; y < topo; y += passo) pts.push([borda(k, y, i), y]);
        for (let x = xk; x < xr; x += passo) pts.push([x, frente(x, topo, i)]);
        for (let y = topo; y < H + 10; y += passo) pts.push([borda(k + 1, y, i), y]);
        pts.push([borda(k + 1, H + 10, i), H + 10]);
      }
      pts.push([W + 30, H + 10]);
      return 'polygon(' + pts.map(([x, y]) => x.toFixed(1) + 'px ' + y.toFixed(1) + 'px').join(',') + ')';
    },
  };
}

function iniciarRolo() {
  if (menosMovimento() || !window.requestAnimationFrame) return;
  if (!window.CSS || !CSS.supports('clip-path', 'polygon(0 0, 1px 0, 0 1px)')) return;

  const pinturas = [];   // as que estão pintando agora
  const todas = [];      // todas que ainda não terminaram
  let rolo = null;
  let angulo = 0;
  let ultimo = null;
  let laco = 0;

  function pararTudo() {
    todas.slice().forEach((p) => p.reboco.remove());
    todas.length = 0;
    pinturas.length = 0;
    document.documentElement.classList.remove('abrindo');
    if (rolo) rolo.esconder();
  }

  function nova(reboco, largura, altura, duracao, topo, esquerda, fim, i) {
    const p = { reboco, largura, altura, duracao, topo, esquerda, fim, i,
      desenho: tinta(largura(), altura()), inicio: 0, acabou: false, clip: '' };
    todas.push(p);
    return p;
  }

  function comecar(p) {
    if (p.acabou || p.inicio) return;
    p.inicio = performance.now();
    pinturas.push(p);
    setTimeout(() => terminar(p), p.duracao + 2000);   // garantia
    acordar();
  }

  function terminar(p) {
    if (p.acabou) return;
    p.acabou = true;
    [pinturas, todas].forEach((lista) => {
      const n = lista.indexOf(p);
      if (n >= 0) lista.splice(n, 1);
    });
    p.reboco.remove();
    if (p.fim) p.fim();
    if (!pinturas.length) {
      if (rolo) rolo.esconder();
      ultimo = null;
    }
  }

  function acordar() {
    if (!laco) laco = requestAnimationFrame(quadro);
  }

  function quadro(agora) {
    laco = 0;
    try {
      let ondeRolo = null;
      pinturas.slice().forEach((p) => {
        const t = limita((agora - p.inicio) / p.duracao, 0, 1);
        const q = p.desenho.quadro(PINTA.espera + (PINTA.sai - PINTA.espera) * t);
        const clip = p.desenho.falta(q.p, p.i);
        if (clip !== p.clip) {
          p.reboco.style.clipPath = clip;
          p.clip = clip;
        }
        if (q.rolo) ondeRolo = { x: q.rolo.x + p.esquerda(), y: q.rolo.y + p.topo() };
        if (t >= 1) terminar(p);
      });
      if (rolo) {
        if (ondeRolo) {
          if (ultimo) angulo += (ondeRolo.y - ultimo.y) / 30 + (ondeRolo.x - ultimo.x) / 90;
          ultimo = ondeRolo;
          rolo.mostrar(ondeRolo.x, ondeRolo.y, angulo, TINTA);
        } else {
          rolo.esconder();
          ultimo = null;
        }
      }
      if (pinturas.length) acordar();
    } catch (erro) {
      console.error('Erro no rolo:', erro);
      pararTudo();
    }
  }

  // 1) A abertura: a tela inteira, só se a página abriu no topo
  let abertura = null;
  if (document.querySelector('.hero') && window.scrollY <= 10) {
    const reboco = criar('div', 'reboco reboco-tela');
    reboco.setAttribute('aria-hidden', 'true');
    document.body.appendChild(reboco);
    document.documentElement.classList.add('abrindo');
    abertura = nova(reboco,
      () => document.documentElement.clientWidth, () => window.innerHeight,
      2400, () => 0, () => 0,
      () => document.documentElement.classList.remove('abrindo'), 0);

    const pular = () => terminar(abertura);
    ['scroll', 'wheel', 'touchmove', 'pointerdown', 'keydown'].forEach((evento) =>
      window.addEventListener(evento, pular, { passive: true, once: true }));
    setTimeout(() => comecar(abertura), 900);           // não espera o 3D para sempre
    setTimeout(pular, 7000);                            // garantia
  }

  // (As seções não são pintadas: o rolo aparece só na entrada do site.)
  if (!todas.length) return;

  // Mudou o tamanho da tela: refaz as contas
  window.addEventListener('resize', () => {
    todas.forEach((p) => {
      p.desenho = tinta(p.largura(), p.altura());
      p.clip = '';
    });
    if (rolo) {
      const W = document.documentElement.clientWidth;
      rolo.tamanho(W, window.innerHeight, tinta(W, window.innerHeight).colW);
    }
  });

  // 3) O rolo 3D. Não carrega no modo "economia de dados".
  if (navigator.connection && navigator.connection.saveData) return;
  const script = document.querySelector('script[src*="main.js"]');
  const endereco = new URL('three/three.module.min.js', script ? script.src : location.href).href;
  import(endereco).then((THREE) => {
    try {
      rolo = criarRolo(THREE);
    } catch (erro) {
      rolo = null;
      return;
    }
    const W = document.documentElement.clientWidth;
    rolo.tamanho(W, window.innerHeight, tinta(W, window.innerHeight).colW);
    if (abertura) comecar(abertura);
    acordar();
  }).catch(() => {});
}

/* O rolo 3D (Three.js). A câmera é montada para que 1 unidade = 1 pixel
   na parede, então o rolo vai exatamente onde a tinta está chegando. */
function criarRolo(THREE) {
  const L = 300, R = 30;                       // tamanho de referência (depois escala)
  const celular = innerWidth < 700;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !celular });
  renderer.setPixelRatio(Math.min(devicePixelRatio, celular ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'rolo';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.visibility = 'hidden';
  document.body.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 20000);
  cena.add(new THREE.HemisphereLight(0xfff3e4, 0x3a2a20, 1.6));
  const sol = new THREE.DirectionalLight(0xffffff, 2.4);
  sol.position.set(-.6, .9, 1.2);
  cena.add(sol);

  // Textura da lã: fiapos claros e escuros (a cor vem da tinta)
  const tela = document.createElement('canvas'); tela.width = 256; tela.height = 128;
  const c = tela.getContext('2d');
  c.fillStyle = '#d8d8d8'; c.fillRect(0, 0, 256, 128);
  for (let n = 0; n < 2600; n++) {
    const v = 150 + Math.random() * 105 | 0;
    c.fillStyle = `rgb(${v},${v},${v})`;
    c.fillRect(Math.random() * 256, Math.random() * 128, 1 + Math.random() * 2, 1 + Math.random() * 3);
  }
  const la = new THREE.CanvasTexture(tela);
  la.colorSpace = THREE.SRGBColorSpace; la.wrapS = la.wrapT = THREE.RepeatWrapping; la.repeat.set(3, 2);

  const grupo = new THREE.Group();
  const eixo = new THREE.Group();             // a parte que gira
  grupo.add(eixo);

  const matLa = new THREE.MeshStandardMaterial({ map: la, bumpMap: la, bumpScale: 2.5, roughness: .75, color: 0xffffff });
  const capa = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, celular ? 28 : 48, 1, true), matLa);
  capa.rotation.z = Math.PI / 2; eixo.add(capa);
  const matPonta = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: .5 });
  [-1, 1].forEach(s => {
    const ponta = new THREE.Mesh(new THREE.CylinderGeometry(R * .9, R * .9, 4, 32), matPonta);
    ponta.rotation.z = Math.PI / 2; ponta.position.x = s * (L / 2 + 1); eixo.add(ponta);
  });

  // Armação de metal e cabo âmbar (a cor da Reforlar)
  const metal = new THREE.MeshStandardMaterial({ color: 0xb8b2aa, metalness: .85, roughness: .3 });
  const caminho = new THREE.CatmullRomCurve3([
    new THREE.Vector3(L / 2 - 4, 0, 0), new THREE.Vector3(L / 2 + 16, 0, 0),
    new THREE.Vector3(L / 2 + 20, -R * 1.3, R * .9), new THREE.Vector3(L / 2 + 6, -R * 2.2, R * 1.7),
    new THREE.Vector3(L * .14, -R * 3, R * 2.4), new THREE.Vector3(0, -R * 3.3, R * 2.7),
  ]);
  grupo.add(new THREE.Mesh(new THREE.TubeGeometry(caminho, 64, 2.6, 10), metal));
  const dir = new THREE.Vector3(0, -1, .75).normalize();
  const inicioCabo = new THREE.Vector3(0, -R * 3.3, R * 2.7);
  const virar = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const anel = new THREE.Mesh(new THREE.CylinderGeometry(R * .26, R * .3, R * .8, 20), metal);
  anel.quaternion.copy(virar); anel.position.copy(inicioCabo).addScaledVector(dir, R * .4); grupo.add(anel);
  const cabo = new THREE.Mesh(new THREE.CapsuleGeometry(R * .34, R * 4.2, 6, 18),
    new THREE.MeshStandardMaterial({ color: 0xffb45e, roughness: .45 }));
  cabo.quaternion.copy(virar); cabo.position.copy(inicioCabo).addScaledVector(dir, R * 3.2); grupo.add(cabo);

  // Sombra macia do rolo na parede
  const ts = document.createElement('canvas'); ts.width = ts.height = 128;
  const cs = ts.getContext('2d');
  const g = cs.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  cs.fillStyle = g; cs.fillRect(0, 0, 128, 128);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(L * 1.25, R * 3.4),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(ts), transparent: true, depthWrite: false }));
  sombra.position.set(10, -R * .9, -R + .5); grupo.add(sombra);

  grupo.rotation.y = -.12;                     // de leve na diagonal, para mostrar o volume
  cena.add(grupo);

  const cor = new THREE.Color();
  const branco = new THREE.Color(0xffffff);
  let escala = 1;
  return {
    tamanho(W, H, colW) {
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      const dist = (H / 2) / Math.tan(THREE.MathUtils.degToRad(15));
      camera.position.set(W / 2, -H / 2, dist);
      camera.lookAt(W / 2, -H / 2, 0);
      camera.updateProjectionMatrix();
      escala = (colW * .98) / L;
      grupo.scale.setScalar(escala);
    },
    mostrar(x, y, ang, corTinta) {
      grupo.position.set(x, -y, R * escala);
      eixo.rotation.x = ang;
      cor.set(corTinta); matLa.color.copy(cor).lerp(branco, .08);
      renderer.domElement.style.visibility = 'visible';
      renderer.render(cena, camera);
    },
    esconder() { renderer.domElement.style.visibility = 'hidden'; },
  };
}

/* =====================================================================
   O quadro da sala cresce ao rolar e vira o fundo do site.
   - O início fica parado atrás de tudo (position: fixed).
   - Ao rolar, o texto do lado some e o quadro da sala cresce até
     encher a tela. Quando enche, a sala escurece um pouco e as
     próximas seções (Serviços em diante) passam por cima dela.
   - Sem JavaScript ou com "reduzir movimento", nada disso acontece:
     a página fica normal, uma seção depois da outra.
   ===================================================================== */
function iniciarCenaViva() {
  const hero = document.querySelector('.hero');
  if (!hero || menosMovimento() || !window.requestAnimationFrame) return;
  const palco = hero.querySelector('.hero__palco');
  const cena = hero.querySelector('.hero__cena');
  if (!palco || !cena) return;
  const texto = hero.querySelector('.c > div:first-child');
  const rotulos = hero.querySelector('.h-rotulos');
  const janela = hero.querySelector('.cena-janela');
  const raiz = document.documentElement;
  raiz.classList.add('cena-viva');

  let alvo = null;          // o tamanho e o lugar do quadro na tela cheia
  let pedido = 0;
  let andou = false;

  function medir() {
    cena.style.transform = '';
    const P = palco.getBoundingClientRect();
    const r = cena.getBoundingClientRect();
    // O quadro cresce até cobrir a tela toda, centrado.
    const S = Math.max(1, P.width / r.width, P.height / r.height);
    alvo = {
      s: S,
      x: P.width / 2 - r.width * S / 2 - (r.left - P.left),
      y: P.height / 2 - r.height * S / 2 - (r.top - P.top),
    };
  }

  function desenhar() {
    pedido = 0;
    const P = palco.getBoundingClientRect();
    const H = hero.getBoundingClientRect();
    const topo = P.top;
    const p = limita((topo - H.top) / Math.max(1, H.height - P.height), 0, 1);

    if (p > 0 && !andou) {
      andou = true;
      raiz.classList.add('cena-andando');   // para a animação de entrada
    }
    if (!andou) return;
    if (!alvo) medir();

    const e = suave(p);
    const s = 1 + (alvo.s - 1) * e;
    cena.style.transform = 'translate(' + (alvo.x * e).toFixed(1) + 'px,' + (alvo.y * e).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
    if (janela) janela.style.borderRadius = (18 * (1 - e) / s).toFixed(2) + 'px';
    // Os nomes desenhados na sala ficariam enormes: saem enquanto cresce.
    if (rotulos) rotulos.style.opacity = (1 - limita(e * 3, 0, 1)).toFixed(3);
    if (texto) {
      texto.style.opacity = (1 - limita(e * 2.2, 0, 1)).toFixed(3);
      texto.style.visibility = e > .5 ? 'hidden' : '';
    }
    // Na tela cheia a sala escurece um pouco, para o texto das seções ler bem.
    palco.style.setProperty('--escuro', (limita((e - .55) / .45, 0, 1) * .72).toFixed(3));
    raiz.classList.toggle('cena-cheia', e > .995);
  }

  const pedir = () => { if (!pedido) pedido = requestAnimationFrame(desenhar); };
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', () => { alvo = null; pedir(); }, { passive: true });
  pedir();
}
