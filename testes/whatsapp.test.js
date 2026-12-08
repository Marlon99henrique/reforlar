// Testes das funções do WhatsApp.
// Rodar da raiz do projeto:  node --test testes/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SITE = path.join(__dirname, '..', 'site');
const {
  PREFIXO,
  limparNumero,
  montarLinkWhatsApp,
  juntarServicos,
  mensagemDaCor,
  primeiroCampoFaltando,
  montarMensagemFormulario,
  partesDaPrevia,
} = require(path.join(SITE, 'js', 'whatsapp.js'));
const CONFIG = require(path.join(SITE, 'js', 'config.js'));

test('limparNumero: número com parênteses e traço ganha o 55', () => {
  assert.equal(limparNumero('(61) 99999-9999'), '5561999999999');
});

test('limparNumero: número com +55 não duplica o 55', () => {
  assert.equal(limparNumero('+55 61 99999-9999'), '5561999999999');
});

test('limparNumero: número que já começa com 55 fica igual', () => {
  assert.equal(limparNumero('5561999999999'), '5561999999999');
});

test('limparNumero: telefone fixo (10 dígitos) ganha o 55', () => {
  assert.equal(limparNumero('61 3333-4444'), '556133334444');
});

test('limparNumero: DDD com zero na frente (061) não quebra o link', () => {
  assert.equal(limparNumero('(061) 99999-9999'), '5561999999999');
});

test('limparNumero: placeholder sem dígitos continua visível', () => {
  assert.equal(limparNumero('[NUMERO]'), '55[NUMERO]');
});

test('montarLinkWhatsApp: codifica acentos, &, ? e emoji', () => {
  const texto = 'Olá & tchau? 🚀';
  assert.equal(
    montarLinkWhatsApp('61999999999', texto),
    'https://wa.me/5561999999999?text=' + encodeURIComponent(texto)
  );
});

test('juntarServicos: um, dois ou três serviços', () => {
  assert.equal(juntarServicos([]), '');
  assert.equal(juntarServicos(['pintura']), 'pintura');
  assert.equal(juntarServicos(['pintura', 'gesso']), 'pintura e gesso');
  assert.equal(juntarServicos(['pintura', 'elétrica', 'gesso']), 'pintura, elétrica e gesso');
});

test('mensagemDaCor: mensagem da demonstração de pintura', () => {
  assert.equal(mensagemDaCor('Azul petróleo'), 'Olá! Vi o site da Reforlar e quero pintar com a cor Azul petróleo.');
});

test('primeiroCampoFaltando: o primeiro campo vazio, na ordem da tela', () => {
  assert.equal(primeiroCampoFaltando({ nome: '  ', bairro: '', servicos: [] }), 'nome');
  assert.equal(primeiroCampoFaltando({ nome: 'Ana', bairro: '   ', servicos: ['pintura'] }), 'bairro');
  assert.equal(primeiroCampoFaltando({ nome: 'Ana', bairro: 'Guará', servicos: [] }), 'servicos');
  assert.equal(primeiroCampoFaltando({ nome: 'Ana', bairro: 'Guará', servicos: ['gesso'] }), null);
});

test('montarMensagemFormulario: com tudo preenchido', () => {
  assert.equal(
    montarMensagemFormulario({ nome: ' Ana ', bairro: 'Águas Claras', servicos: ['pintura', 'gesso'], detalhe: '' }),
    'Olá! Vi o site da Reforlar. Sou Ana, de Águas Claras. Quero um orçamento de pintura e gesso.');
});

test('montarMensagemFormulario: detalhe ganha maiúscula e ponto final', () => {
  assert.equal(
    montarMensagemFormulario({ nome: 'Ana', bairro: 'Guará', servicos: ['pintura'], detalhe: ' pintar 3 quartos e a sala ' }),
    'Olá! Vi o site da Reforlar. Sou Ana, de Guará. Quero um orçamento de pintura. Pintar 3 quartos e a sala.');
  assert.ok(montarMensagemFormulario({ nome: 'Ana', bairro: 'Guará', servicos: ['pintura'], detalhe: 'É urgente!' })
    .endsWith('de pintura. É urgente!'));
});

test('montarMensagemFormulario: pontuação no fim do nome e do bairro não dobra', () => {
  assert.equal(
    montarMensagemFormulario({ nome: 'Ana.', bairro: 'Guará,', servicos: ['elétrica'], detalhe: '' }),
    'Olá! Vi o site da Reforlar. Sou Ana, de Guará. Quero um orçamento de elétrica.');
});

test('montarMensagemFormulario: falta nome, bairro ou serviço → null', () => {
  assert.equal(montarMensagemFormulario({ nome: '   ', bairro: 'Guará', servicos: ['gesso'] }), null);
  assert.equal(montarMensagemFormulario({ nome: 'Ana', bairro: '', servicos: ['gesso'] }), null);
  assert.equal(montarMensagemFormulario({ nome: 'Ana', bairro: 'Guará', servicos: [] }), null);
});

const juntar = (partes) => partes.map((p) => p.texto).join('');

test('partesDaPrevia: com tudo preenchido, é igual à mensagem enviada', () => {
  const dados = { nome: 'Ana.', bairro: ' Guará ', servicos: ['pintura', 'elétrica', 'gesso'], detalhe: 'teto da sala' };
  assert.equal(juntar(partesDaPrevia(dados)), montarMensagemFormulario(dados));
});

test('partesDaPrevia: campos vazios viram marcadores', () => {
  const partes = partesDaPrevia({ nome: '', bairro: ' ', servicos: [], detalhe: '' });
  assert.deepEqual(partes.filter((p) => p.vazio).map((p) => p.texto),
    ['seu nome', 'seu bairro', 'pintura, elétrica ou gesso']);
  assert.equal(juntar(partes),
    'Olá! Vi o site da Reforlar. Sou seu nome, de seu bairro. Quero um orçamento de pintura, elétrica ou gesso.');
});

test('partesDaPrevia: o que a pessoa digita fica num pedaço só (nunca vira HTML)', () => {
  const partes = partesDaPrevia({ nome: '<b>Ana</b>', bairro: 'x', servicos: ['gesso'] });
  assert.ok(partes.some((p) => p.texto === '<b>Ana</b>' && !p.vazio));
});

test('CONFIG: forma, número e chaves', () => {
  assert.equal(CONFIG.geral.nomeEmpresa, 'Reforlar');
  assert.equal(CONFIG.geral.whatsapp, '61981964972');
  assert.deepEqual(Object.keys(CONFIG.mensagens).sort(),
    ['contato', 'eletrica', 'flutuante', 'gesso', 'hero', 'padrao', 'pintura']);
  assert.deepEqual(Object.keys(CONFIG.mostrar).sort(), ['obras', 'opinioes', 'perguntas', 'quemFaz']);
  for (const valor of Object.values(CONFIG.mostrar)) assert.equal(typeof valor, 'boolean');
});

test('toda mensagem do config começa com "Olá! Vi o site da Reforlar"', () => {
  for (const [chave, texto] of Object.entries(CONFIG.mensagens)) assert.ok(texto.startsWith(PREFIXO), chave);
});

test('a reserva da pintura é a mensagem do Verde sálvia', () => {
  assert.equal(CONFIG.mensagens.pintura, mensagemDaCor('Verde sálvia'));
});

test('toda chave data-wa do index.html existe em CONFIG.mensagens', () => {
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const chaves = [...html.matchAll(/data-wa="(\w+)"/g)].map((m) => m[1]);
  assert.ok(chaves.length > 0);
  for (const chave of chaves) {
    assert.ok(chave in CONFIG.mensagens, `mensagem faltando no config.js: ${chave}`);
  }
});

test('o href de reserva de cada data-wa é igual ao link que o JS monta', () => {
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const tags = [...html.matchAll(/<a\b[^>]*data-wa="(\w+)"[^>]*>/g)];
  assert.ok(tags.length > 0);
  for (const [tag, chave] of tags) {
    const href = tag.match(/href="([^"]*)"/)[1].replace(/&amp;/g, '&');
    assert.equal(href, montarLinkWhatsApp(CONFIG.geral.whatsapp, CONFIG.mensagens[chave]), chave);
  }
});

test('toda mensagem das escolhas (data-msg) começa com "Olá! Vi o site da Reforlar"', () => {
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const msgs = [...html.matchAll(/data-msg="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(msgs.length, 7);
  for (const m of msgs) assert.ok(m.startsWith(PREFIXO), m);
});

test('as reservas das demonstrações batem com o resultado parado', () => {
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  assert.equal(html.match(/data-escolha-teto="sanca"[^>]*data-msg="([^"]+)"/)[1], CONFIG.mensagens.gesso);
  assert.ok(html.includes('>' + CONFIG.mensagens.eletrica + '<'));
});

test('seção com a chave ligada não pode ter conteúdo de exemplo', () => {
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const marcadores = { obras: 'OBRAS', quemFaz: 'QUEM_FAZ', opinioes: 'OPINIOES', perguntas: 'PERGUNTAS' };
  for (const [chave, nome] of Object.entries(marcadores)) {
    const ini = html.indexOf(`<!-- ===== SEÇÃO: ${nome} ===== -->`);
    const fim = html.indexOf(`<!-- ===== FIM: ${nome} ===== -->`);
    assert.ok(ini >= 0 && fim > ini, nome);
    if (CONFIG.mostrar[chave]) {
      assert.ok(!html.slice(ini, fim).includes('data-exemplo'),
        `${chave}: troque o exemplo pelo material real antes de ligar a chave`);
      if (chave === 'obras') {
        assert.ok(html.slice(ini, fim).includes('img/obras/'),
          'obras: o comparador precisa usar as fotos de img/obras/');
      }
    }
  }
});
