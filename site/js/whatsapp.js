/* =====================================================================
   FUNÇÕES DO WHATSAPP
   Montam o link wa.me e as mensagens. Não mexem na página;
   quem usa estas funções é o main.js.
   ===================================================================== */

/* Toda mensagem que sai do site começa assim. É como o irmão conta
   quantos pedidos vieram do site. */
const PREFIXO = 'Olá! Vi o site da Reforlar';

/**
 * Deixa o número no formato que o wa.me entende: 55 + DDD + número.
 * '(61) 98196-4972' -> '5561981964972'
 * Se o número não tiver dígitos (ex.: '[NUMERO]'), devolve '55[NUMERO]'
 * para o placeholder continuar visível e fácil de achar.
 */
function limparNumero(numero) {
  let digitos = String(numero).replace(/\D/g, '');
  if (digitos === '') return '55' + numero;
  // DDD no formato antigo, com zero na frente: (061) -> 61
  if (digitos.startsWith('0')) digitos = digitos.slice(1);
  // 12 ou 13 dígitos começando com 55: o código do Brasil já está lá.
  if (digitos.startsWith('55') && digitos.length >= 12) return digitos;
  return '55' + digitos;
}

/** Link que abre o WhatsApp com a mensagem já escrita. */
function montarLinkWhatsApp(numero, mensagem) {
  return 'https://wa.me/' + limparNumero(numero) + '?text=' + encodeURIComponent(mensagem);
}

/** ['pintura', 'elétrica', 'gesso'] -> 'pintura, elétrica e gesso' */
function juntarServicos(lista) {
  if (lista.length <= 1) return lista.join('');
  return lista.slice(0, -1).join(', ') + ' e ' + lista[lista.length - 1];
}

/** Mensagem da demonstração de pintura, com a cor que a pessoa escolheu. */
function mensagemDaCor(nome) {
  return `${PREFIXO} e quero pintar com a cor ${nome}.`;
}

/* Nome e bairro: sem espaços nas pontas e sem pontuação no fim,
   porque a frase já põe a vírgula e o ponto ("Sou Ana, de Guará."). */
function limparCampo(texto) {
  return String(texto).trim().replace(/[\s.,;:!?]+$/, '');
}

/* Detalhe: começa com letra maiúscula e termina com ponto,
   a não ser que a pessoa já tenha terminado com . ! ou ? */
function limparDetalhe(texto) {
  let detalhe = String(texto).trim();
  if (!detalhe) return '';
  detalhe = detalhe.charAt(0).toUpperCase() + detalhe.slice(1);
  if (!/[.!?]$/.test(detalhe)) detalhe += '.';
  return detalhe;
}

/**
 * O primeiro campo obrigatório que está vazio, na ordem da tela:
 * 'nome', 'bairro' ou 'servicos'. Devolve null se estiver tudo certo.
 */
function primeiroCampoFaltando({ nome = '', bairro = '', servicos = [] }) {
  if (!limparCampo(nome)) return 'nome';
  if (!limparCampo(bairro)) return 'bairro';
  if (!servicos.length) return 'servicos';
  return null;
}

/**
 * A mensagem do formulário, em pedaços, para a prévia ao vivo.
 * Campo ainda vazio vira um pedaço { texto: 'seu nome', vazio: true },
 * que a página mostra em itálico, só para indicar onde ele vai entrar.
 * Juntando os pedaços, sai a mensagem que vai para o WhatsApp.
 */
function partesDaPrevia({ nome = '', bairro = '', servicos = [], detalhe = '' }) {
  nome = limparCampo(nome);
  bairro = limparCampo(bairro);
  detalhe = limparDetalhe(detalhe);
  const partes = [{ texto: PREFIXO + '. Sou ' }];
  partes.push(nome ? { texto: nome } : { texto: 'seu nome', vazio: true });
  partes.push({ texto: ', de ' });
  partes.push(bairro ? { texto: bairro } : { texto: 'seu bairro', vazio: true });
  partes.push({ texto: '. Quero um orçamento de ' });
  partes.push(servicos.length
    ? { texto: juntarServicos(servicos) }
    : { texto: 'pintura, elétrica ou gesso', vazio: true });
  partes.push({ texto: '.' });
  if (detalhe) partes.push({ texto: ' ' + detalhe });
  return partes;
}

/**
 * A mensagem do formulário de contato. Ex.:
 * 'Olá! Vi o site da Reforlar. Sou Ana, de Águas Claras. Quero um orçamento de pintura e gesso.'
 * Devolve null se faltar o nome, o bairro ou o serviço.
 */
function montarMensagemFormulario(dados) {
  if (primeiroCampoFaltando(dados)) return null;
  // A prévia e a mensagem saem da mesma função: assim nunca ficam diferentes.
  return partesDaPrevia(dados).map((parte) => parte.texto).join('');
}

// Linha usada só pelos testes (no navegador ela não faz nada).
if (typeof module !== 'undefined') {
  module.exports = {
    PREFIXO,
    limparNumero,
    montarLinkWhatsApp,
    juntarServicos,
    mensagemDaCor,
    primeiroCampoFaltando,
    montarMensagemFormulario,
    partesDaPrevia,
  };
}
