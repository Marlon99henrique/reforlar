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
                  iniciarFormulario, iniciarPrevia, preencherAno];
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

/* Prévia ao vivo: o celular desenhado mostra a mensagem se montando
   enquanto a pessoa escreve. É a mesma mensagem que vai ser enviada. */
function iniciarPrevia() {
  const form = document.getElementById('form-contato');
  const alvo = document.querySelector('[data-previa]');
  if (!form || !alvo) return;

  function atualizar() {
    const partes = partesDaPrevia({
      nome: form.elements.nome.value,
      bairro: form.elements.bairro.value,
      servicos: servicosMarcados(form),
      detalhe: form.elements.detalhe.value,
    });
    alvo.replaceChildren(...partes.map((parte) =>
      parte.vazio ? criar('span', 'previa__vazio', parte.texto) : document.createTextNode(parte.texto)));
  }

  form.addEventListener('input', atualizar);
  form.addEventListener('change', atualizar);
  atualizar();
}

/* Coloca o ano atual no rodapé (© 2027, 2028...). */
function preencherAno() {
  document.querySelectorAll('[data-ano]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}
