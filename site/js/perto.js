/* =====================================================================
   PERTO.JS — as cenas "de perto" (Serviços), o topo que acompanha a
   rolagem e a lista de conferência.
   Quem chama estas funções é o main.js. Elas usam menosMovimento(),
   quandoAparecer() e limita(), que ficam no main.js.
   Sem JavaScript ou com "reduzir movimento": as cenas viram fotos
   paradas (e a luz da parede continua obedecendo ao dedo e ao teclado).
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
   A parede é desenhada na placa de vídeo (WebGL): um relevo com defeitos na
   metade esquerda e quase liso na direita. A luz anda rente à parede, então
   qualquer relevo faz sombra. O relevo (pesado) é calculado uma vez só e
   guardado numa imagem; a cada movimento, só a luz (leve) é refeita. */
const PAREDE_VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
const PAREDE_RUIDO = `
precision highp float;
uniform vec2 uTam;
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
`;
// 1ª parte: a inclinação de cada ponto da parede, guardada nas 4 cores
const PAREDE_RELEVO = PAREDE_RUIDO + `
float retalho(vec2 p, vec2 c, vec2 t){ vec2 q = abs(p - c) - t + (ruido(p*9.)-.5)*.05; return smoothstep(.02, -.02, max(q.x, q.y)); }
float pressa(vec2 p){
  float h = 0.;
  h += (ruido(p*vec2(2.1,1.6)+3.) - .5) * .040;                       // ondas da massa
  float f = p.x * 4.6 + ruido(vec2(p.x*2., p.y*1.3))*.35;             // faixas do rolo
  h += smoothstep(.10, .0, abs(fract(f) - .5)) * .0021 * (.35 + ruido(vec2(floor(f)*7., p.y*2.5)));
  h += (ruido(p*vec2(64.,40.)) - .5) * .0011 + (ruido(p*vec2(23.,17.)) - .5) * .0016; // casca de laranja
  h += retalho(p, vec2(-.52,-.12), vec2(.15,.10)) * .0042;             // remendos de massa
  h += retalho(p, vec2(-.24,.27), vec2(.08,.13)) * .0034;
  float gx = -.36 + sin(p.y*14.)*.003;                                // escorrido
  h += smoothstep(.013, .0, abs(p.x-gx)) * smoothstep(-.34,-.30,p.y) * smoothstep(.12,.02,p.y) * .0040;
  h += smoothstep(.024, .0, length((p-vec2(gx,-.33))*vec2(1.,.8))) * .0055;
  return h; }
float capricho(vec2 p){ return (ruido(p*vec2(90.,90.)) - .5) * .00007 + (ruido(p*1.3+9.) - .5) * .003; }
vec2 guarda(float v){ v = clamp(v*.25 + .5, 0., .9999) * 255.; return vec2(floor(v)/255., fract(v)); }
void main(){
  vec2 p = (gl_FragCoord.xy - .5*uTam) / uTam.y; float esc = min(1., uTam.x/uTam.y/1.25); p /= max(esc, .55);
  float e = .0022; vec2 g;
  if (p.x < 0.) { float a = pressa(p); g = vec2(pressa(p+vec2(e,0)) - a, pressa(p+vec2(0,e)) - a); }
  else { float a = capricho(p); g = vec2(capricho(p+vec2(e,0)) - a, capricho(p+vec2(0,e)) - a); }
  gl_FragColor = vec4(guarda(g.x/e), guarda(g.y/e));
}`;
// 2ª parte: a luz passando rente
const PAREDE_LUZ = PAREDE_RUIDO + `
uniform vec2 uLuz; uniform sampler2D uRelevo;
float solta(vec2 c){ return ((c.x*255. + c.y) / 255. - .5) * 4.; }
void main(){
  vec2 p = (gl_FragCoord.xy - .5*uTam) / uTam.y; float esc = min(1., uTam.x/uTam.y/1.25); p /= max(esc, .55);
  vec2 l = (uLuz - .5) * uTam / uTam.y / max(esc, .55);
  vec4 r = texture2D(uRelevo, gl_FragCoord.xy / uTam);
  vec3 n = normalize(vec3(-solta(r.xy), -solta(r.zw), 1.));
  vec3 L = vec3(l - p, .17); float d2 = dot(L, L); L = normalize(L);
  float luz = max(dot(n, L), 0.) * .42 / (.10 + d2*1.15);
  float relevo = dot(n, L) / max(L.z, .05);                            // realça a sombra do relevo
  luz *= clamp(mix(1., relevo, .55), .12, 1.9);
  vec3 cor = vec3(.80,.72,.61) * (vec3(1.,.80,.56)*luz + vec3(.045,.041,.040));
  cor += vec3(1.,.82,.55) * .035 / (.03 + d2*5.);                      // halo da lâmpada
  float meio = abs(p.x) * uTam.y; cor = mix(cor, vec3(.95,.86,.70)*(.15+luz*.8), smoothstep(1.4, .4, meio)*.75);
  cor = cor / (cor + .62) * 1.42; cor = pow(clamp(cor, 0., 1.), vec3(.4545*1.55));
  cor += (h1(gl_FragCoord.xy) - .5) / 160.;
  gl_FragColor = vec4(cor, 1.);
}`;

function iniciarLuz() {
  const cena = document.querySelector('[data-luz]');
  if (!cena) return;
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
  const relevo = montar(PAREDE_RELEVO);
  const claro = montar(PAREDE_LUZ);
  if (!relevo || !claro) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const uLuz = gl.getUniformLocation(claro, 'uLuz');
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]
    .forEach(([nome, valor]) => gl.texParameteri(gl.TEXTURE_2D, nome, valor));

  const luz = { x: 0.5, y: 0.42 };       // onde a luz está (0 a 1; y de baixo para cima)
  const alvo = { x: 0.5, y: 0.42 };      // para onde ela vai
  let pedido = 0;
  let mexeu = false;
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
    // Desenha o relevo e guarda na imagem que a luz vai consultar
    gl.useProgram(relevo);
    gl.uniform2f(gl.getUniformLocation(relevo, 'uTam'), W, H);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, W, H, 0);
    gl.useProgram(claro);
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
  function mover(x, y) {
    alvo.x = limita(x, 0.03, 0.97);
    if (y !== undefined) alvo.y = limita(y, 0.12, 0.88);
    pedir();
  }

  // Mouse e dedo: a luz segue. O dedo na vertical continua rolando a página
  // (touch-action: pan-y no CSS).
  function seguir(evento) {
    if (evento.target === controle) return;
    mexeu = true;
    const caixa = cena.getBoundingClientRect();
    mover((evento.clientX - caixa.left) / caixa.width, 1 - (evento.clientY - caixa.top) / caixa.height);
    controle.value = Math.round(alvo.x * 100);
  }
  cena.addEventListener('pointermove', seguir, { passive: true });
  cena.addEventListener('pointerdown', seguir, { passive: true });
  controle.addEventListener('input', () => { mexeu = true; mover(controle.value / 100); });

  tela.addEventListener('webglcontextlost', () => { perdeu = true; cena.classList.remove('ligada'); });
  window.addEventListener('resize', medir);
  // Só prepara a parede quando ela está chegando, para não pesar na abertura
  quandoAparecer(cena, () => {
    medir();
    requestAnimationFrame(() => cena.classList.add('ligada'));
  }, 0, '900px 0px');

  // Um passeio da luz, da parede ruim para a boa, até a pessoa mexer
  if (menosMovimento()) return;
  quandoAparecer(cena, () => {
    const inicio = performance.now();
    (function passear(agora) {
      const t = (agora - inicio) / 5200;
      if (mexeu || t >= 1) return;
      const x = 0.5 - 0.34 * Math.sin(t * Math.PI * 2);
      mover(x, 0.42);
      controle.value = Math.round(x * 100);
      requestAnimationFrame(passear);
    })(inicio);
  }, 0.5);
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
    // 0 quando a cena está chegando, 1 pouco antes de ela soltar
    function onde() {
      const caixa = cena.getBoundingClientRect();
      const alto = preso.offsetHeight;
      return limita((alto * 0.35 - caixa.top) / (caixa.height - alto * 0.85), 0, 1);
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
