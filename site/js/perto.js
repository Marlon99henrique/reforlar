/* =====================================================================
   PERTO.JS — as cenas "de perto" (Serviços), o topo que acompanha a
   rolagem e a lista de conferência.
   Quem chama estas funções é o main.js. Elas usam menosMovimento(),
   quandoAparecer() e limita(), que ficam no main.js.
   Sem JavaScript ou com "reduzir movimento": as cenas viram fotos
   paradas (e o controle "Mova a luz" continua funcionando).
   ===================================================================== */

/* ---------- Topo ----------
   Some quando a pessoa desce e volta quando ela sobe. No celular, o menu
   fecha depois de escolher um item. */
function iniciarTopo() {
  const topo = document.getElementById('topo');
  if (!topo || !topo.classList.contains('lx-topo')) return;
  const menu = topo.querySelector('.lx-menu');
  let antes = window.scrollY;
  window.addEventListener('scroll', () => {
    const agora = window.scrollY;
    topo.classList.toggle('solto', agora > window.innerHeight * 0.7);
    if (Math.abs(agora - antes) < 6) return;
    topo.classList.toggle('some', agora > antes && agora > window.innerHeight * 0.7 && !(menu && menu.open));
    antes = agora;
  }, { passive: true });
  if (!menu) return;
  menu.addEventListener('click', (evento) => { if (evento.target.closest('a')) menu.open = false; });
  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
}

/* ---------- Pintura: a luz de lado ----------
   A parede é uma foto (img/luz-parede.jpg) com a luz igualada: metade
   esquerda com defeitos, metade direita lisa. Longe da luz, as duas metades
   mostram a parede lisa e parecem iguais. Onde a luz passa, a metade esquerda
   revela os defeitos; a direita continua lisa.
   A foto é feita por scripts/parede_da_pintura.py. */
const PAREDE_VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
const PAREDE_LUZ = `
precision highp float;
uniform vec2 uTam, uLuz; uniform sampler2D uFoto;
float grao(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
  vec2 p = (gl_FragCoord.xy - .5*uTam) / uTam.y;                       // 0,0 = meio da cena
  vec2 l = (uLuz - .5) * uTam / uTam.y;
  float larg = uTam.x / uTam.y;
  // Tela larga: a foto cobre tudo. Em pé (celular): ela fica menor, para os
  // defeitos caberem, e se repete espelhada em cima e embaixo, no escuro.
  float alt = max(larg * .5625, mix(.62, 1., smoothstep(.6, 1.5, larg)));
  vec2 u = vec2(p.x * .5625 / alt + .4993, p.y / alt + .5);
  u.y = 1. - abs(1. - mod(u.y, 2.));
  float real = texture2D(uFoto, vec2(u.x, 1. - u.y)).g / .753 - 1.;    // 0 = parede plana
  // A parede lisa: a metade boa, espelhada também para o lado ruim
  float lisa = texture2D(uFoto, vec2(.507 + abs(u.x - .4993) * .98, 1. - u.y)).g / .753 - 1.;
  vec2 d = l - p;
  float perto = exp(-(d.x*d.x / (.0529 * larg*larg) + d.y*d.y / .42));  // 1 debaixo da luz, 0 longe
  float ruim = step(u.x, .4993);
  float relevo = mix(lisa, real * 2.5, ruim * smoothstep(.06, .75, perto));
  float luz = .34 + .52 * exp(-(d.x*d.x / (.085 * larg*larg) + d.y*d.y / .5));
  vec3 tom = mix(vec3(.96,.95,.95), vec3(1.,.91,.77), smoothstep(.34, .8, luz));
  vec3 cor = vec3(.785,.753,.698) * tom * luz * clamp(1. + relevo, .08, 1.6);
  cor = cor / (cor + .9) * 2.;
  cor += (grao(gl_FragCoord.xy) - .5) / 160.;
  gl_FragColor = vec4(cor, 1.);
}`;

function iniciarLuz() {
  const cena = document.querySelector('[data-luz]');
  // Só prepara a parede quando ela está chegando, para não pesar na abertura
  if (!cena) return;
  quandoAparecer(cena, () => {
    const foto = new Image();
    foto.onload = () => montarLuz(cena, foto);
    foto.src = cena.querySelector('.cena__foto').src;
  }, 0, '900px 0px');
}

function montarLuz(cena, foto) {
  const tela = cena.querySelector('canvas');
  const controle = cena.querySelector('input');
  const gl = tela.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) return;                       // fica a foto da parede, já com a luz
  function montar(fragmento) {
    const programa = gl.createProgram();
    [[gl.VERTEX_SHADER, PAREDE_VERT], [gl.FRAGMENT_SHADER, fragmento]].forEach(([tipo, texto]) => {
      const parte = gl.createShader(tipo);
      gl.shaderSource(parte, texto);
      gl.compileShader(parte);
      gl.attachShader(programa, parte);
    });
    gl.bindAttribLocation(programa, 0, 'p');
    gl.linkProgram(programa);
    return gl.getProgramParameter(programa, gl.LINK_STATUS) ? programa : null;
  }
  const claro = montar(PAREDE_LUZ);
  if (!claro) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const uLuz = gl.getUniformLocation(claro, 'uLuz');
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]
    .forEach(([nome, valor]) => gl.texParameteri(gl.TEXTURE_2D, nome, valor));
  // Site aberto direto do arquivo, sem servidor: o navegador recusa e fica a foto
  try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, foto); } catch (erro) { return; }
  gl.useProgram(claro);

  const luz = { x: 0.9, y: 0.42 };       // onde a luz está (0 a 1; y de baixo para cima)
  const alvo = { x: 0.9, y: 0.42 };      // para onde ela vai
  let pedido = 0;
  let mexeuEm = -1e9;    // quando a pessoa usou o controle pela última vez
  let segurando = false;
  let perdeu = false;

  function medir() {
    const escala = Math.min(window.devicePixelRatio || 1, 1.25);
    const lado = Math.min(1, 1440 / (cena.clientWidth * escala));   // nunca passa de 1440 px
    const W = Math.round(cena.clientWidth * escala * lado);
    const H = Math.round(cena.clientHeight * escala * lado);
    if (perdeu || (W === tela.width && H === tela.height)) return;
    tela.width = W;
    tela.height = H;
    gl.viewport(0, 0, W, H);
    gl.uniform2f(gl.getUniformLocation(claro, 'uTam'), W, H);
    pedir();
  }
  function desenhar() {
    pedido = 0;
    if (perdeu) return;
    const passo = menosMovimento() ? 1 : 0.14;
    luz.x += (alvo.x - luz.x) * passo;
    luz.y += (alvo.y - luz.y) * passo;
    gl.uniform2f(uLuz, luz.x, luz.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (Math.abs(alvo.x - luz.x) + Math.abs(alvo.y - luz.y) > 0.0008) pedir();
  }
  function pedir() { if (!pedido) pedido = requestAnimationFrame(desenhar); }
  function mover(x) {
    alvo.x = limita(x, 0.03, 0.97);
    pedir();
  }

  // Só o controle "Mova a luz" mexe na luz (mouse, dedo ou setas do teclado).
  // Passar o mouse pela parede não faz nada, para não distrair quem rola.
  const agoraMexeu = () => { mexeuEm = performance.now(); };
  controle.addEventListener('pointerdown', () => { segurando = true; agoraMexeu(); });
  ['pointerup', 'pointercancel'].forEach((nome) => window.addEventListener(nome, () => {
    if (segurando) { segurando = false; agoraMexeu(); }
  }));
  controle.addEventListener('input', () => { agoraMexeu(); mover(controle.value / 100); });

  tela.addEventListener('webglcontextlost', () => { perdeu = true; cena.classList.remove('ligada'); });
  window.addEventListener('resize', medir);
  medir();
  requestAnimationFrame(() => cena.classList.add('ligada'));

  // A luz passeia sem parar: sai da parede boa, revela a ruim e volta.
  // Para enquanto a pessoa usa o controle e recomeça, de onde ficou, depois
  // de ESPERA. Fora da tela ela descansa, para não gastar bateria.
  if (menosMovimento()) return;
  const VOLTA = 9000;    // tempo de uma ida e volta, em milissegundos
  const ESPERA = 1500;   // quanto espera depois que a pessoa solta o controle
  let fase = 0;          // 0 = na parede boa, 0.5 = na ruim
  let antes = 0;
  let andando = false;
  let naTela = false;
  function passear(agora) {
    if (!naTela || perdeu) { andando = false; return; }
    const tempo = Math.min(50, agora - antes);
    antes = agora;
    if (!segurando && agora - mexeuEm > ESPERA && !controle.matches(':focus-visible')) {
      fase = (fase + tempo / VOLTA) % 1;
      const x = 0.5 + 0.4 * Math.cos(fase * Math.PI * 2);
      mover(x);
      controle.value = Math.round(x * 100);
    } else {
      const volta = Math.acos(limita((alvo.x - 0.5) / 0.4, -1, 1)) / (Math.PI * 2);
      fase = fase > 0.5 ? 1 - volta : volta;   // recomeça de onde a pessoa deixou
    }
    requestAnimationFrame(passear);
  }
  new IntersectionObserver(([item]) => {
    naTela = item.isIntersecting;
    if (naTela && !andando) { andando = true; antes = performance.now(); requestAnimationFrame(passear); }
  }, { threshold: 0.35 }).observe(cena);
}

/* ---------- Gesso e elétrica: o vídeo anda com a rolagem ----------
   A cena fica presa na tela e a rolagem escolhe o momento do vídeo.
   O vídeo só é baixado quando a cena está chegando. Se ele não carregar,
   fica a foto. Com "economia de dados", nem tenta. */
function iniciarVideos() {
  const cenas = Array.from(document.querySelectorAll('[data-video]'));
  if (!cenas.length || menosMovimento() || !window.fetch || !('IntersectionObserver' in window)) return;
  if (navigator.connection && navigator.connection.saveData) return;
  document.documentElement.classList.add('cenas-vivas');
  cenas.forEach((cena) => {
    const preso = cena.querySelector('.cena__preso');
    const foto = cena.querySelector('.cena__foto');
    let video = null;
    let momento = 0;
    let laco = 0;

    function carregar() {
      fetch(cena.dataset.video).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((arquivo) => {
        const v = document.createElement('video');
        v.className = 'cena__video';
        v.muted = true;
        v.playsInline = true;
        v.preload = 'auto';
        v.setAttribute('aria-hidden', 'true');
        v.tabIndex = -1;
        v.addEventListener('loadeddata', () => {
          video = v;
          momento = onde();
          v.currentTime = momento * fim();
          v.addEventListener('seeked', () => cena.classList.add('ligada'), { once: true });
          // O iPhone só desenha o quadro depois de um "play"
          const tocou = v.play();
          if (tocou) tocou.then(() => { v.pause(); pedir(); }, () => {});
        }, { once: true });
        v.src = URL.createObjectURL(arquivo);
        foto.after(v);
      }).catch(() => {});
    }
    const fim = () => Math.max(0, video ? video.duration - 0.05 : 0);
    // 0 quando a cena está chegando, 1 pouco antes de ela soltar.
    // data-comeca: quanto da tela ainda falta quando o vídeo começa a andar
    // (0.08 = só anda quando a cena já ocupou quase a tela toda).
    const comeca = Number(cena.dataset.comeca || 0.35);
    function onde() {
      const caixa = cena.getBoundingClientRect();
      const alto = preso.offsetHeight;
      return limita((alto * comeca - caixa.top) / (caixa.height - alto * (1.2 - comeca)), 0, 1);
    }
    function quadro() {
      laco = 0;
      if (!video) return;
      const alvo = onde();
      momento += (alvo - momento) * 0.22;
      const t = momento * fim();
      if (!video.seeking && Math.abs(video.currentTime - t) > 0.02) video.currentTime = t;
      if (Math.abs(alvo - momento) > 0.001 || video.seeking) pedir();
    }
    function pedir() { if (!laco) laco = requestAnimationFrame(quadro); }

    quandoAparecer(cena, carregar, 0, '1200px 0px');
    window.addEventListener('scroll', () => { if (video) pedir(); }, { passive: true });
  });
}

/* ---------- Conferência: cada item é marcado quando passa pela tela ---------- */
function iniciarConferencia() {
  const lista = document.querySelector('.conferencia__lista');
  if (!lista || menosMovimento() || !('IntersectionObserver' in window)) return;
  lista.classList.add('espera');
  Array.from(lista.children).forEach((item) => {
    quandoAparecer(item, () => item.classList.add('ok'), 1, '0px 0px -22% 0px');
  });
}
