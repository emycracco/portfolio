/* ============================================================
   PAINEL DE EMELLYN CRACCO
   Tudo em JavaScript puro. Nada aqui precisa ser instalado.

   Regra de ouro deste arquivo: o painel nunca abre em branco.
   Se faltar uma tabela ou um campo no banco, ele avisa no topo
   e continua funcionando no resto.
   ============================================================ */

/* ------------------------------------------------------------
   ATALHOS E AJUDANTES
   ------------------------------------------------------------ */
const pegar = (s) => document.querySelector(s);
const pegarTodos = (s) => Array.from(document.querySelectorAll(s));

/* Deixa qualquer texto seguro para ir para a tela. */
function seguro(v){
  return String(v == null ? "" : v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/* Número sem susto: se não der conta, devolve zero em vez de NaN. */
function numero(v){
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function moeda(v){
  return numero(v).toLocaleString("pt-BR", { style:"currency", currency:"BRL" });
}

/* Data no formato do banco (2026-09-23) para o nosso (23/09/2026). */
function dataBR(iso){
  if(!iso) return "";
  const p = String(iso).slice(0,10).split("-");
  if(p.length !== 3) return String(iso);
  return p[2] + "/" + p[1] + "/" + p[0];
}
function hojeISO(){
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
}
function diasEntre(isoA, isoB){
  const a = new Date(String(isoA).slice(0,10) + "T00:00:00");
  const b = new Date(String(isoB).slice(0,10) + "T00:00:00");
  return Math.round((a - b) / 86400000);
}

/* Recado rápido no canto da tela. */
function recado(texto, ruim){
  const caixa = document.createElement("div");
  caixa.className = "recado-flutua" + (ruim ? " ruim" : "");
  caixa.textContent = texto;
  pegar("#recados").appendChild(caixa);
  setTimeout(() => caixa.remove(), 4200);
}

/* Ícones de traço, desenhados na hora. */
const ICONE = {
  portfolio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/></svg>',
  marcas:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 19v-1.5A3.5 3.5 0 0 0 12.5 14h-5A3.5 3.5 0 0 0 4 17.5V19"/><circle cx="10" cy="8" r="3.2"/><path d="M19 19v-1.5a3.5 3.5 0 0 0-2.6-3.4M15.4 5.2a3.2 3.2 0 0 1 0 5.6"/></svg>',
  certo:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  semana:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h4M7 17.5h7"/></svg>',
  calendario:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  campanhas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12h18"/></svg>',
  checklist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/></svg>',
  cabelo:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c-3.9 0-6 3.4-6 7.5 0 3.6.8 6.3 1.4 7.8M12 3c3.9 0 6 3.4 6 7.5 0 3.6-.8 6.3-1.4 7.8"/><path d="M12 3c-1.6 2.4-2 5-2 7.5 0 3.6.4 6.3 1 7.8M12 3c1.6 2.4 2 5 2 7.5 0 3.6-.4 6.3-1 7.8"/><path d="M8 21h8"/></svg>',
  links:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a4 4 0 0 0 5.7.3l3-3A4 4 0 0 0 13 4.7l-1.7 1.7"/><path d="M14 11a4 4 0 0 0-5.7-.3l-3 3A4 4 0 0 0 11 19.3l1.7-1.7"/></svg>',
  treino:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6M7 7v10M17 7v10M20 9v6"/><path d="M7 12h10"/></svg>',
  mais:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  subir:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V5M8 9l4-4 4 4M4 19h16"/></svg>',
  baixar:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10M8 11l4 4 4-4M4 19h16"/></svg>',
  lupa:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="M20 20l-3.5-3.5"/></svg>',
  olhoAberto:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/></svg>',
  olhoFechado:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 5l16 14M6.7 7.7C3.9 9.3 2 12 2 12s3.6 6 10 6c1.8 0 3.4-.5 4.7-1.2M10 6.2c.6-.1 1.3-.2 2-.2 6.4 0 10 6 10 6s-1 1.6-2.8 3.1"/></svg>',
  lapis:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="M14.5 6.5l3 3"/></svg>',
  lixo:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 7V5h4v2M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
  arrastar:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/></svg>',
  subir:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>',
  descer:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  seta:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
  conteudo:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/></svg>',
  reciclar:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9a8 8 0 0 1 13.3-3.5L20 8"/><path d="M20 4v4h-4"/><path d="M20 15a8 8 0 0 1-13.3 3.5L4 16"/><path d="M4 20v-4h4"/></svg>',
  cupons:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 9V7a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v2a2.5 2.5 0 0 1 0 6v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2a2.5 2.5 0 0 1 0-6Z"/><path d="M13 7v2M13 14v3"/></svg>',
  repetir:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8"/><path d="M20 4v4h-4"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 16"/><path d="M4 20v-4h4"/></svg>',
  copiar:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 6H6a2 2 0 0 0-2 2v9"/></svg>',
  link:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a4 4 0 0 0 5.7 0l3-3a4 4 0 1 0-5.7-5.7L11.3 6"/><path d="M14 11a4 4 0 0 0-5.7 0l-3 3a4 4 0 1 0 5.7 5.7l1.7-1.7"/></svg>',
  prospeccao:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5 12 13l8.5-6.5"/></svg>',
  midiakit:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h10l4 4v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v5h5M8 13h8M8 17h5"/></svg>',
  aviao:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10.5 13.5M21 3l-6.5 18-4-8-8-4L21 3Z"/></svg>',
  zap:       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 0 1-11.9 7L4 20l1.1-4A8 8 0 1 1 20 12Z"/></svg>',
  tech:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 5.5h3M12 18.3h.01"/></svg>'
};

/* ------------------------------------------------------------
   ESTADO: tudo o que o painel guarda enquanto está aberto
   ------------------------------------------------------------ */
const ABAS = [
  { id:"portfolio",  grupo:"meu site",     nome:"Portfólio",  sub:"Como o seu site está indo." },
  { id:"marcas",     grupo:"meu site",     nome:"Marcas",     sub:"A sua base de contatos de empresa." },
  { id:"cupons",     grupo:"meu site",     nome:"Cupons",     sub:"Seus cupons e links de afiliada, prontos para enviar." },
  { id:"prospeccao", grupo:"meu site",     nome:"Prospecção", sub:"Mandar a sua apresentação para várias marcas de uma vez." },
  { id:"midiakit",   grupo:"meu site",     nome:"Mídia kit",  sub:"Como ele está hoje, pronto para mandar para a marca." },
  { id:"tech",       grupo:"meu site",     nome:"Portfólio Tech", sub:"A página curta de aplicativos, em português e em inglês." },
  { id:"campanhas",  grupo:"meu site",     nome:"Campanhas",  sub:"Trabalhos, valores e prazos." },
  { id:"semana",     grupo:"minha rotina", nome:"Minha semana", sub:"O que fazer em cada dia: a sua rotina e o que está marcado nos calendários." },
  { id:"conteudo",   grupo:"minha rotina", nome:"Conteúdo Shop",   sub:"A sua semana de postagens no TikTok Shop, no Insta shop, na Shopee e no Blow Up." },
  { id:"calendario", grupo:"minha rotina", nome:"Calendário", sub:"O mês inteiro de gravar, editar e postar." },
  { id:"treino",     grupo:"minha rotina", nome:"Rotina de treino", sub:"O que você treinou, dia a dia, com o registro do mês inteiro." },
  { id:"cabelo",     grupo:"minha rotina", nome:"Cronograma capilar", sub:"Em que passo do tratamento você está." },
  { id:"links",      grupo:"minha rotina", nome:"Links úteis", sub:"Os endereços que você sempre precisa, num lugar só." },
  { id:"checklist",  grupo:"minha rotina", nome:"Checklist",  sub:"O que ainda falta no seu portfólio." }
];

/* Os quatro passos do cronograma, na ordem em que se repetem.
   Depois da umectação volta para a reconstrução. */
const PASSOS_CABELO = [
  { id:"reconstrucao", nome:"Reconstrução", cor:"p-atrasado", texto:"Repõe massa. É a mais forte, não dá para abusar." },
  { id:"nutricao",     nome:"Nutrição",     cor:"p-pago",     texto:"Repõe óleo. Deixa o fio macio e com brilho." },
  { id:"hidratacao",   nome:"Hidratação",   cor:"p-funil",    texto:"Repõe água. É a mais leve das quatro." },
  { id:"umectacao",    nome:"Umectação",    cor:"p-editar",   texto:"Óleo antes de lavar, deixa agir e depois shampoo." }
];
const LAVAGEM = "lavagem";

const FUNIL = ["Briefing", "Roteiro", "Aprovação Roteiro", "Gravação", "Edição", "Aprovado", "Entregue"];

/* Os seus canais, na ordem em que aparecem na grade da semana.
   "meta" não aparece mais na tela, ficou guardada caso um dia você queira as contas de volta.
   "fonte" marca o canal de onde sai o conteúdo original. */
const CANAIS = [
  { id:"tiktok",         nome:"TikTok Shop",   curto:"TikTok",      meta:4, fonte:true,  cor:"p-editar" },
  { id:"instagram_shop", nome:"Insta shop",    curto:"Insta shop",  meta:1, fonte:false, cor:"p-conteudo" },
  { id:"shopee",         nome:"Shopee Vídeos", curto:"Shopee",      meta:2, fonte:false, cor:"p-pago" },
  { id:"blowup",         nome:"Blow Up",       curto:"Blow Up",     meta:1, fonte:false, cor:"p-publicidade" }
  /* O Insta pessoal saiu daqui: esse conteúdo vive no Calendário. Para trazer de volta um dia,
     basta descomentar esta linha (e pôr a vírgula na de cima).
  ,{ id:"instagram",      nome:"Insta pessoal", curto:"Insta",       meta:0, fonte:false, cor:"p-funil" }
  */
];
const ETAPAS = ["ideia", "gravado", "editado", "postado"];
const TIPOS_CONTEUDO = ["review", "unboxing", "rotina", "tutorial", "antes e depois", "oferta do dia", "trend", "resposta a comentário", "bastidores", "vitrine"];
const SITUACOES = ["Lead", "Conversando", "Cliente", "Parada"];
/* sugestões de nicho, só para facilitar o preenchimento.
   Você pode escrever qualquer outro, o campo é livre. */
const NICHOS_SUGERIDOS = ["moda fitness", "suplementos", "cosméticos", "skincare", "moda", "beleza", "tech", "casa", "pet", "alimentação"];
/* O que cabe no calendário. Os três primeiros são trabalho de
   marca. Os outros são a sua rotina, para a agenda mostrar o dia
   inteiro e não só o que é de cliente. "prazo" não entra aqui
   porque ele nasce sozinho das campanhas. */
const TIPOS_AGENDA = ["gravar", "editar", "postar", "treino", "estudo", "pessoal", "compromisso"];
const TIPOS_FILTRO = ["Todos"]
  .concat(TIPOS_AGENDA.map(t => t.charAt(0).toUpperCase() + t.slice(1)))
  .concat(["Prazo"]);

const estado = {
  aba: "portfolio",
  email: "",
  faltando: [],
  sessaoExpirou: false,
  dados: { videos:[], marcas:[], calendario:[], campanhas:[], marcados:{}, visitas:[], cupons:[], conteudos:[], email_envios:[], email_optout:[], cabelo:[], links:[], treinos:[] },
  buscaLinks: "", filtroGrupoLink: "Todos",

  /* --- a aba Prospecção --- */
  /* --- a aba Mídia kit --- */
  kitTela: "computador",     /* como você está olhando: computador ou celular */
  portfolioTela: "computador",
  filtroVideos: "todos",     /* nicho escolhido na tabela de vídeos */

  prosp: {
    publico: "selecionadas",   /* para quem vai: selecionadas, teste, todas ou uma situação */
    modo: "texto",             /* como escrever: texto fácil ou HTML */
    entrega: "resend",         /* resend (manda sozinho) ou rascunho (plano B pelo Gmail) */
    assunto: "",
    texto: "",
    html: "",
    botaoTexto: "",
    botaoLink: "",
    pularRepetidos: true,
    buscaHistorico: "",
    enviando: false,
    progresso: null,           /* { feitos, total } enquanto dispara */
    resumo: null,              /* { enviados, falhas, pulados, cotaAcabou } no fim */
    filaRascunho: null,        /* a fila do plano B */
    posicaoFila: 0
  },
  /* as janelas de 7 dias abrem na segunda; as setas de dia andam a partir daí */
  semana: inicioDaSemana(new Date()), filtroConteudo: "Todos",
  /* a aba Rotina de treino: a semana é o padrão, o mês é a outra visão */
  /* a aba Minha semana */
  semanaMinha: inicioNoDomingo(new Date()), diaMinhaSemana: "",
  bancoAberto: false, temaIdeia: "",
  visaoTreino: "semana", semanaTreino: inicioDaSemana(new Date()), mesTreino: new Date(),
  anoTreino: new Date().getFullYear(),
  /* a aba Calendário: mês é o padrão, semana é a outra visão */
  visaoAgenda: "mes", semanaAgenda: inicioDaSemana(new Date()),
  buscaCupons: "", filtroCupons: "Todos", filtroPaginaCupom: "Todas",
  buscaMarcas: "", filtroSituacao: "Todas", filtroNicho: "Todos", soFavoritas: false,
  buscaCampanhas: "", filtroCampanhas: "Todas",
  ordem: { campo:"prazo", sentido:1 },
  mes: new Date(),
  filtroAgenda: "Todos",
  subaba: "checklist",
  secoesAbertas: {}
};

/* ------------------------------------------------------------
   CONVERSA COM O BANCO, sempre sem deixar a página quebrar
   ------------------------------------------------------------ */
function anotarFalta(tabela, mensagem){
  const texto = String(mensagem || "").toLowerCase();
  /* sessão vencida é outro assunto: não adianta falar de tabela */
  if(texto.includes("jwt") || texto.includes("expired") || texto.includes("invalid token")){
    estado.sessaoExpirou = true;
    return;
  }
  let recadoTexto;
  if(texto.includes("does not exist") || texto.includes("not find the table") || texto.includes("schema cache")){
    recadoTexto = "a tabela <b>" + tabela + "</b> ainda não existe no banco";
  } else if(texto.includes("column")){
    recadoTexto = "a tabela <b>" + tabela + "</b> está sem um campo que o painel esperava";
  } else if(texto.includes("permission") || texto.includes("policy") || texto.includes("row-level")){
    recadoTexto = "o banco não deixou ler a tabela <b>" + tabela + "</b>, confira as regras de segurança";
  } else {
    recadoTexto = "não consegui carregar <b>" + tabela + "</b>";
  }
  if(!estado.faltando.includes(recadoTexto)) estado.faltando.push(recadoTexto);
}

/* Faz uma leitura só, sem avisar nada. */
async function tentarLer(tabela, campoOrdem, crescente){
  let consulta = window.sb.from(tabela).select("*");
  if(campoOrdem) consulta = consulta.order(campoOrdem, { ascending: crescente !== false });
  return await consulta;
}

/* Lê a tabela e, se falhar, espera um pouco e tenta de novo.
   Internet oscila, e uma falha de um segundo não é motivo para
   encher a tela de aviso. Só avisa se falhar nas duas vezes. */
async function lerTabela(tabela, campoOrdem, crescente){
  if(!window.sb){ anotarFalta(tabela, "sem conexão"); return []; }
  for(let tentativa = 1; tentativa <= 2; tentativa++){
    try{
      const { data, error } = await tentarLer(tabela, campoOrdem, crescente);
      if(!error) return data || [];

      const texto = String(error.message || "").toLowerCase();
      const semJeito = texto.includes("does not exist") || texto.includes("not find the table") ||
                       texto.includes("schema cache") || texto.includes("column");
      /* erro de tabela faltando não melhora tentando de novo */
      if(semJeito || tentativa === 2){ anotarFalta(tabela, error.message); return []; }
    }catch(e){
      if(tentativa === 2){ anotarFalta(tabela, e && e.message); return []; }
    }
    await new Promise(r => setTimeout(r, 700));
  }
  return [];
}

/* Quando o banco reclama de uma coluna que ainda não existe,
   ele diz o nome dela na mensagem. Esta função pega esse nome. */
function colunaQueFaltou(mensagem){
  const texto = String(mensagem || "");
  const achou = texto.match(/Could not find the '([^']+)' column/i)
             || texto.match(/column "([^"]+)" of relation/i)
             || texto.match(/column ([a-z_]+) does not exist/i);
  return achou ? achou[1] : null;
}

/* Grava tirando do caminho as colunas que ainda não existem no banco,
   em vez de perder tudo. Devolve também quais colunas ficaram de fora. */
async function gravarTolerante(tabela, linhas, id){
  let dados = Array.isArray(linhas)
    ? linhas.map(l => Object.assign({}, l))
    : Object.assign({}, linhas);
  const deixadasDeFora = [];

  for(let tentativa = 0; tentativa < 5; tentativa++){
    const resposta = id
      ? await window.sb.from(tabela).update(dados).eq("id", id)
      : await window.sb.from(tabela).insert(dados);

    if(!resposta.error) return { ok:true, deixadasDeFora };

    const coluna = colunaQueFaltou(resposta.error.message);
    if(!coluna) return { ok:false, erro:resposta.error.message, deixadasDeFora };

    deixadasDeFora.push(coluna);
    if(Array.isArray(dados)) dados = dados.map(l => { const copia = Object.assign({}, l); delete copia[coluna]; return copia; });
    else { dados = Object.assign({}, dados); delete dados[coluna]; }
  }
  return { ok:false, erro:"não consegui ajustar as colunas", deixadasDeFora };
}

async function gravar(tabela, linha, id){
  if(!window.sb){ recado("Sem conexão com o banco.", true); return false; }
  try{
    const r = await gravarTolerante(tabela, linha, id);
    if(!r.ok){ recado("Não consegui salvar: " + r.erro, true); return false; }
    if(r.deixadasDeFora.length){
      recado("Salvei, mas " + r.deixadasDeFora.join(" e ") + " não existe no banco ainda. Rode o banco.sql no Supabase.", true);
    }
    return true;
  }catch(e){
    recado("Não consegui salvar agora.", true);
    return false;
  }
}

async function apagarLinha(tabela, id){
  if(!window.sb) return false;
  try{
    const { error } = await window.sb.from(tabela).delete().eq("id", id);
    if(error){ recado("Não consegui apagar: " + error.message, true); return false; }
    return true;
  }catch(e){
    recado("Não consegui apagar agora.", true);
    return false;
  }
}

async function carregarTudo(){
  estado.faltando = [];
  estado.sessaoExpirou = false;
  const [videos, marcas, calendario, campanhas, marcados, visitas, cupons, conteudos, envios, optout, cabelo, links, treinos,
         techApps, techVideos, techTextos, rotina, ideias] = await Promise.all([
    lerTabela("videos", "ordem", true),
    lerTabela("marcas", "criado_em", false),
    lerTabela("calendario", "data", true),
    lerTabela("campanhas", "criado_em", false),
    lerTabela("marcados"),
    lerTabela("visitas", "data", false),
    lerTabela("cupons", "criado_em", false),
    lerTabela("conteudos", "data", true),
    lerTabela("email_envios", "criado_em", false),
    lerTabela("email_optout", "criado_em", false),
    lerTabela("cabelo", "data", false),
    lerTabela("links", "ordem", true),
    lerTabela("treinos", "data", false),
    lerTabela("tech_apps", "ordem", true),
    lerTabela("tech_videos", "ordem", true),
    lerTabela("tech_textos", "chave", true),
    lerTabela("rotina_semana", "dia", true),
    lerTabela("ideias", "criado_em", true)
  ]);
  estado.dados.rotina_semana = rotina;
  estado.dados.ideias = ideias;
  estado.dados.tech_apps = techApps;
  estado.dados.tech_videos = techVideos;
  estado.dados.tech_textos = techTextos;
  estado.dados.treinos = treinos;
  estado.dados.links = links;
  estado.dados.cabelo = cabelo;
  estado.dados.email_envios = envios;
  estado.dados.email_optout = optout;
  estado.dados.cupons = cupons;
  estado.dados.conteudos = conteudos;
  estado.dados.videos = videos;
  estado.dados.marcas = marcas;
  estado.dados.calendario = calendario;
  estado.dados.campanhas = campanhas;
  estado.dados.visitas = visitas;
  estado.dados.marcados = {};
  (marcados || []).forEach(m => { estado.dados.marcados[m.chave] = !!m.marcado; });
}

/* ------------------------------------------------------------
   JANELA (o formulário que abre por cima)
   ------------------------------------------------------------ */
let fecharDepois = null;

function abrirJanela(titulo, html, larga){
  pegar("#tituloJanela").textContent = titulo;
  pegar("#corpoJanela").innerHTML = html;
  pegar("#janela").classList.toggle("larga", !!larga);
  pegar("#fundoJanela").classList.add("aberto");
  const primeiro = pegar("#corpoJanela input, #corpoJanela textarea, #corpoJanela select");
  if(primeiro) primeiro.focus();
}
function fecharJanela(){
  pegar("#fundoJanela").classList.remove("aberto");
  pegar("#corpoJanela").innerHTML = "";
  if(typeof fecharDepois === "function"){ const f = fecharDepois; fecharDepois = null; f(); }
}

/* ------------------------------------------------------------
   BAIXAR EM CSV, abrindo certinho no Excel com acento
   ------------------------------------------------------------ */
function baixarCSV(nomeArquivo, cabecalhos, linhas){
  const escapa = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
  const conteudo = [cabecalhos.map(escapa).join(";")]
    .concat(linhas.map(l => l.map(escapa).join(";")))
    .join("\r\n");
  /* O caractere invisível do começo é o que faz o Excel entender os acentos. */
  const arquivo = new Blob(["﻿" + conteudo], { type:"text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(arquivo);
  link.download = nomeArquivo;
  link.click();
  URL.revokeObjectURL(link.href);
}

/* ============================================================
   MENU E NAVEGAÇÃO
   ============================================================ */
function montarMenu(){
  const grupos = [];
  ABAS.forEach(aba => {
    let g = grupos.find(x => x.nome === aba.grupo);
    if(!g){ g = { nome: aba.grupo, itens: [] }; grupos.push(g); }
    g.itens.push(aba);
  });
  pegar("#menuCorpo").innerHTML = grupos.map(g => `
    <div class="menu-titulo">${seguro(g.nome)}</div>
    ${g.itens.map(a => `
      <button class="menu-item" data-aba="${a.id}" aria-current="${estado.aba === a.id}">
        ${ICONE[a.id]}<span>${seguro(a.nome)}</span>
      </button>`).join("")}
  `).join("");

  pegarTodos(".menu-item").forEach(b => {
    b.addEventListener("click", () => {
      estado.aba = b.dataset.aba;
      fecharGaveta();
      desenhar();
    });
  });
}

function fecharGaveta(){
  pegar("#menuLateral").classList.remove("aberto");
  pegar("#tapaMenu").classList.remove("aberto");
}

/* ============================================================
   DESENHO GERAL
   ============================================================ */
function desenhar(){
  const aba = ABAS.find(a => a.id === estado.aba) || ABAS[0];
  pegar("#tituloAba").textContent = aba.nome;
  pegar("#subtituloAba").textContent = aba.sub;
  pegarTodos(".menu-item").forEach(b => b.setAttribute("aria-current", String(b.dataset.aba === estado.aba)));

  /* avisos de coisa que faltou no banco */
  if(estado.sessaoExpirou){
    pegar("#avisosFalta").innerHTML = `<div class="aviso-falta">A sua sessão expirou, por isso alguns dados não carregaram.
      <button class="btn-mini" id="entrarDeNovo" style="margin-left:8px">Entrar de novo</button></div>`;
    const botao = pegar("#entrarDeNovo");
    if(botao) botao.addEventListener("click", () => window.location.replace("/login/"));
  } else {
    pegar("#avisosFalta").innerHTML = estado.faltando.length
      ? `<div class="aviso-falta">O painel abriu, mas ${estado.faltando.join(", ")}. O resto continua funcionando. Se a tabela ainda não existir, rode o arquivo banco.sql no Supabase. Se foi só a internet oscilando, recarregue a página.</div>`
      : "";
  }

  desenharAvisoFollowUp();

  if(estado.aba === "portfolio")  desenharPortfolio();
  if(estado.aba === "marcas")     desenharMarcas();
  if(estado.aba === "cupons")     desenharCupons();
  if(estado.aba === "prospeccao") desenharProspeccao();
  if(estado.aba === "midiakit")   desenharMidiaKit();
  if(estado.aba === "tech")       desenharTech();
  if(estado.aba === "semana")     desenharMinhaSemana();
  if(estado.aba === "conteudo")   desenharConteudo();
  if(estado.aba === "treino")     desenharTreino();
  if(estado.aba === "calendario") desenharAgenda();
  if(estado.aba === "campanhas")  desenharCampanhas();
  if(estado.aba === "checklist")  desenharChecklist();
  if(estado.aba === "cabelo")     desenharCabelo();
  if(estado.aba === "links")      desenharLinks();
}

/* ============================================================
   ABA: LINKS ÚTEIS

   Para os endereços que você usa toda hora e hoje ficam
   espalhados nos favoritos. Cada link tem um grupo, que é texto
   livre: escreva o que quiser e o painel junta os iguais.
   ============================================================ */
function gruposDeLinks(){
  const lista = [];
  (estado.dados.links || []).forEach(l => {
    const g = String(l.grupo || "").trim() || "Sem grupo";
    if(!lista.includes(g)) lista.push(g);
  });
  return lista.sort((a,b) => a.localeCompare(b));
}

function linksFiltrados(){
  const busca = estado.buscaLinks.toLowerCase();
  return (estado.dados.links || [])
    .filter(l => {
      const g = String(l.grupo || "").trim() || "Sem grupo";
      const combina = !busca ||
        String(l.titulo||"").toLowerCase().includes(busca) ||
        String(l.url||"").toLowerCase().includes(busca) ||
        String(l.obs||"").toLowerCase().includes(busca) ||
        g.toLowerCase().includes(busca);
      const grupoOk = estado.filtroGrupoLink === "Todos" || g === estado.filtroGrupoLink;
      return combina && grupoOk;
    })
    .sort((a,b) => {
      /* os sem grupo vão para o fim, não para o começo */
      const ga = String(a.grupo||"").trim(), gb = String(b.grupo||"").trim();
      if(!ga !== !gb) return ga ? -1 : 1;
      return ga.localeCompare(gb) ||
             (numero(a.ordem) - numero(b.ordem)) ||
             String(a.titulo||"").localeCompare(String(b.titulo||""));
    });
}

/* O endereço curtinho, só o site, para caber embaixo do título */
function siteDoLink(url){
  try{ return new URL(String(url)).hostname.replace(/^www\./, ""); }
  catch(e){ return String(url || "").slice(0, 40); }
}

function desenharLinks(){
  const todos = estado.dados.links || [];
  const lista = linksFiltrados();
  const grupos = gruposDeLinks();

  pegar("#acoesTopo").innerHTML =
    `<button class="btn btn-principal" id="novoLink">${ICONE.mais} Novo link</button>`;

  /* separa a lista por grupo, mantendo a ordem já calculada */
  const porGrupo = [];
  lista.forEach(l => {
    const g = String(l.grupo || "").trim() || "Sem grupo";
    let bloco = porGrupo.find(x => x.nome === g);
    if(!bloco){ bloco = { nome:g, itens:[] }; porGrupo.push(bloco); }
    bloco.itens.push(l);
  });

  pegar("#area").innerHTML = `
    <div class="faixa-numeros tres">
      <div class="numero"><b>${todos.length}</b><small>links guardados</small></div>
      <div class="numero"><b>${grupos.length}</b><small>${grupos.length === 1 ? "grupo" : "grupos"}</small></div>
      <div class="numero"><b>${lista.length}</b><small>aparecendo agora</small></div>
    </div>

    <section class="cartao">
      <div class="cartao-topo">
        <div class="busca">${ICONE.lupa}<input id="buscaLinks" placeholder="buscar link" value="${seguro(estado.buscaLinks)}"></div>
        <div class="grupo-filtro">
          ${["Todos"].concat(grupos).map(g => `
            <button class="filtro" data-fgrupo="${seguro(g)}" aria-pressed="${estado.filtroGrupoLink === g}">${seguro(g)}</button>`).join("")}
        </div>
      </div>
      <div class="cartao-corpo">
        ${porGrupo.length ? porGrupo.map(bloco => `
          <div class="bloco-links">
            <h3 class="titulo-grupo">${seguro(bloco.nome)}</h3>
            <div class="grid-links">
              ${bloco.itens.map(l => `
                <article class="link-util">
                  <a class="nome-link" href="${seguro(l.url)}" target="_blank" rel="noopener">
                    <b>${seguro(l.titulo)}</b>
                    <small>${seguro(siteDoLink(l.url))}</small>
                  </a>
                  ${l.obs ? `<p class="obs-link">${seguro(l.obs)}</p>` : ""}
                  <div class="acoes-link">
                    <button class="btn-mini" data-copialink="${seguro(l.id)}">copiar</button>
                    <button class="icone-btn" data-editalink="${seguro(l.id)}" title="Editar">${ICONE.lapis}</button>
                  </div>
                </article>`).join("")}
            </div>
          </div>`).join("")
        : `<p class="recado">${todos.length
            ? "Nenhum link com esse filtro."
            : "Nenhum link guardado ainda. Clique em Novo link e comece pelos que você mais abre no dia a dia."}</p>`}
      </div>
    </section>
  `;

  const campoBusca = pegar("#buscaLinks");
  campoBusca.addEventListener("input", () => {
    estado.buscaLinks = campoBusca.value;
    desenharLinks();
    const novo = pegar("#buscaLinks");
    novo.focus(); novo.setSelectionRange(novo.value.length, novo.value.length);
  });
  pegarTodos("[data-fgrupo]").forEach(b => b.addEventListener("click", () => {
    estado.filtroGrupoLink = b.dataset.fgrupo; desenharLinks();
  }));
  pegar("#novoLink").addEventListener("click", () => formularioLink(null));

  const acha = (id) => todos.find(l => String(l.id) === id);
  pegarTodos("[data-copialink]").forEach(b => b.addEventListener("click", () => {
    const l = acha(b.dataset.copialink); if(l) copiar(l.url, "Link");
  }));
  pegarTodos("[data-editalink]").forEach(b => b.addEventListener("click", () => {
    formularioLink(acha(b.dataset.editalink));
  }));
}

function formularioLink(link){
  const l = link || {};
  abrirJanela(link ? "Editar link" : "Novo link", `
    <form id="formLink">
      <div class="campos">
        <div class="campo largo"><label for="l-titulo">Nome</label>
          <input id="l-titulo" required placeholder="Painel da Resend" value="${seguro(l.titulo)}"></div>
        <div class="campo largo"><label for="l-url">Endereço</label>
          <input id="l-url" required placeholder="https://..." value="${seguro(l.url)}"></div>
        <div class="campo"><label for="l-grupo">Grupo</label>
          <input id="l-grupo" list="listaGruposLink" placeholder="Ferramentas" value="${seguro(l.grupo)}">
          <datalist id="listaGruposLink">
            ${gruposDeLinks().map(g => `<option value="${seguro(g)}">`).join("")}
          </datalist>
        </div>
        <div class="campo"><label for="l-ordem">Ordem no grupo</label>
          <input id="l-ordem" type="number" min="0" value="${numero(l.ordem)}"></div>
        <div class="campo largo"><label for="l-obs">Para que serve</label>
          <input id="l-obs" placeholder="um lembrete curto" value="${seguro(l.obs)}"></div>
      </div>
      <p class="dica-fonte">Nunca guarde senha aqui. Só o endereço.</p>
      <div class="acoes-janela">
        ${link ? `<button type="button" class="btn btn-simples" id="apagarLink">Apagar</button>` : ""}
        <button type="button" class="btn btn-simples" id="cancelar">Cancelar</button>
        <button type="submit" class="btn btn-principal">Salvar</button>
      </div>
    </form>
  `);
  pegar("#cancelar").addEventListener("click", fecharJanela);
  if(link){
    pegar("#apagarLink").addEventListener("click", async () => {
      if(!confirm('Apagar o link "' + l.titulo + '"?')) return;
      if(await apagarLinha("links", l.id)){
        fecharJanela(); recado("Link apagado."); await carregarTudo(); desenhar();
      }
    });
  }
  pegar("#formLink").addEventListener("submit", async (e) => {
    e.preventDefault();
    let url = pegar("#l-url").value.trim();
    if(url && !/^https?:\/\//i.test(url)) url = "https://" + url;   /* colou sem o https, resolvo aqui */
    const linha = {
      titulo: pegar("#l-titulo").value.trim(),
      url: url,
      grupo: pegar("#l-grupo").value.trim(),
      obs: pegar("#l-obs").value.trim(),
      ordem: numero(pegar("#l-ordem").value)
    };
    if(!linha.titulo){ recado("O nome é obrigatório.", true); return; }
    if(!linha.url){ recado("O endereço é obrigatório.", true); return; }
    if(await gravar("links", linha, l.id)){
      fecharJanela(); recado("Link salvo."); await carregarTudo(); desenhar();
    }
  });
}

/* ============================================================
   PORTFÓLIO TECH  ·  a página emycracco.com.br/tech

   É a página curta que você manda para empresa de aplicativo.
   Aqui você mexe em três coisas:

     1. os textos da página, nos dois idiomas
     2. os vídeos que aparecem lá
     3. os aplicativos para os quais você já gravou

   Se a página estiver sem alguma coisa, é porque ainda não
   foi cadastrada aqui. O bloco de views só nasce quando você
   preencher o número.
   ============================================================ */
const CAMINHO_TECH = "/tech/";

/* Os textos da página, na ordem em que aparecem nela.
   "linhas" é a altura da caixinha de escrever. */
const TEXTOS_TECH = [
  { chave:"chamada",      nome:"Frase do topo",        dica:"A frase grande embaixo do seu nome.", linhas:2 },
  { chave:"sobre",        nome:"Sobre mim",            dica:"Um parágrafo. Fale do que você faz pelo app, não da sua vida.", linhas:6 },
  { chave:"total_numero", nome:"Total de views",       dica:"Só o número, curto: 20M. Deixe vazio enquanto não tiver, que o bloco nem aparece.", linhas:1 },
  { chave:"total_views",  nome:"Frase embaixo do total", dica:"Aparece junto com o número acima.", linhas:2 },
  { chave:"convite",      nome:"Convite do contato",   dica:"A frase antes dos botões de WhatsApp e e-mail.", linhas:2 }
];

function textoTech(chave){
  return (estado.dados.tech_textos || []).find(t => t.chave === chave) || { chave, valor_pt:"", valor_en:"" };
}

/* A tabela de textos usa "chave" no lugar de "id", por isso
   ela não passa pelo gravar() comum. */
async function gravarTextoTech(linha){
  if(!window.sb){ recado("Sem conexão com o banco.", true); return false; }
  try{
    const { error } = await window.sb.from("tech_textos").upsert(linha, { onConflict:"chave" });
    if(error){ recado("Não consegui salvar: " + error.message, true); return false; }
    return true;
  }catch(e){
    recado("Não consegui salvar agora.", true);
    return false;
  }
}

/* Sobe ou desce um item, trocando o número de ordem com o vizinho. */
async function moverItemTech(tabela, id, passo){
  const lista = (estado.dados[tabela] || []).slice()
    .sort((a,b) => numero(a.ordem) - numero(b.ordem));
  const onde = lista.findIndex(x => String(x.id) === String(id));
  const vizinho = onde + passo;
  if(onde < 0 || vizinho < 0 || vizinho >= lista.length) return;

  const a = lista[onde], b = lista[vizinho];
  const ok1 = await gravar(tabela, { ordem: numero(b.ordem) }, a.id);
  const ok2 = await gravar(tabela, { ordem: numero(a.ordem) }, b.id);
  if(ok1 && ok2){ await carregarTudo(); desenhar(); }
}

function desenharTech(){
  const apps   = (estado.dados.tech_apps   || []).slice().sort((a,b) => numero(a.ordem) - numero(b.ordem));
  const videos = (estado.dados.tech_videos || []).slice().sort((a,b) => numero(a.ordem) - numero(b.ordem));
  const link = window.location.origin + CAMINHO_TECH;

  pegar("#acoesTopo").innerHTML = `
    <button class="btn btn-simples" id="copiarLinkTech">${ICONE.copiar} Copiar o link</button>
    <button class="btn btn-principal" id="novoVideoTech">${ICONE.mais} Novo vídeo</button>`;

  pegar("#area").innerHTML = `
    <div class="faixa-numeros tres">
      <div class="numero"><b>${videos.filter(v => v.visivel !== false).length}</b><small>vídeos na página</small></div>
      <div class="numero"><b>${apps.filter(a => a.visivel !== false).length}</b><small>apps na página</small></div>
      <div class="numero"><b>${textoTech("total_numero").valor_pt || "—"}</b><small>views somadas</small></div>
    </div>

    <section class="cartao">
      <div class="cartao-topo">
        <h2>O endereço</h2>
        <div class="grupo-filtro">
          <a class="btn btn-simples" href="${CAMINHO_TECH}?t=${Date.now()}" target="_blank" rel="noopener">${ICONE.link} Abrir em outra aba</a>
        </div>
      </div>
      <div class="cartao-corpo">
        <p class="recado">É este o endereço que você manda quando pedirem o seu portfólio tech:
          <b>${seguro(link)}</b><br>
          A página abre no idioma de quem está vendo, e tem um botão PT/EN no topo.</p>
      </div>
    </section>

    <section class="cartao">
      <div class="cartao-topo"><h2>Os textos da página</h2></div>
      <div class="cartao-corpo">
        <div class="grid-links">
          ${TEXTOS_TECH.map(t => {
            const linha = textoTech(t.chave);
            const vazio = !String(linha.valor_pt || "").trim() && !String(linha.valor_en || "").trim();
            return `
            <article class="link-util">
              <div class="nome-link">
                <b>${seguro(t.nome)}</b>
                <small>${seguro(t.dica)}</small>
              </div>
              <p class="obs-link">${vazio ? "<i>vazio</i>" : seguro(String(linha.valor_pt || linha.valor_en).slice(0,140))}</p>
              <div class="acoes-link">
                <span class="pilula ${String(linha.valor_en || "").trim() ? "p-pago" : "p-pendente"}">${String(linha.valor_en || "").trim() ? "tem inglês" : "sem inglês"}</span>
                <button class="icone-btn" data-textotech="${seguro(t.chave)}" title="Editar">${ICONE.lapis}</button>
              </div>
            </article>`;
          }).join("")}
        </div>
      </div>
    </section>

    <section class="cartao">
      <div class="cartao-topo">
        <h2>Os vídeos</h2>
        <span class="dica-fonte">Suba no YouTube e cole o link aqui. O print do vídeo aparece sozinho.</span>
      </div>
      <div class="rolagem">
        ${videos.length ? `
        <table>
          <thead><tr>
            <th style="width:92px">Ordem</th><th>Título</th><th>Views</th><th>Link</th><th style="width:130px">Ações</th>
          </tr></thead>
          <tbody id="corpoVideosTech">
            ${videos.map((v,i) => `
              <tr class="${v.visivel === false ? "sumido" : ""}">
                <td class="alcinha">
                  <b class="posicao">${i + 1}</b>
                  <button class="icone-btn subir" data-id="${seguro(v.id)}" title="Subir um lugar" ${i === 0 ? "disabled" : ""}>${ICONE.subir}</button>
                  <button class="icone-btn descer" data-id="${seguro(v.id)}" title="Descer um lugar" ${i === videos.length - 1 ? "disabled" : ""}>${ICONE.descer}</button>
                </td>
                <td>${seguro(v.titulo) || "<i>sem título</i>"}</td>
                <td>${v.views ? `<span class="pilula p-pago">${seguro(v.views)}</span>` : "—"}</td>
                <td>${v.link ? `<a href="${seguro(v.link)}" target="_blank" rel="noopener">abrir</a>` : "<i>sem link</i>"}</td>
                <td>
                  <button class="icone-btn ver" data-id="${seguro(v.id)}" title="${v.visivel === false ? "Mostrar na página" : "Esconder da página"}">${v.visivel === false ? ICONE.olhoFechado : ICONE.olhoAberto}</button>
                  <button class="icone-btn editar" data-id="${seguro(v.id)}" title="Editar">${ICONE.lapis}</button>
                  <button class="icone-btn apagar" data-id="${seguro(v.id)}" title="Apagar">${ICONE.lixo}</button>
                </td>
              </tr>`).join("")}
          </tbody>
        </table>` : `<p class="vazio-tabela">Nenhum vídeo ainda. Clique em Novo vídeo lá em cima.</p>`}
      </div>
    </section>

    <section class="cartao">
      <div class="cartao-topo">
        <h2>Os aplicativos</h2>
        <button class="btn btn-simples" id="novoAppTech">${ICONE.mais} Novo app</button>
      </div>
      <div class="rolagem">
        ${apps.length ? `
        <table>
          <thead><tr>
            <th style="width:92px">Ordem</th><th>App</th><th>Views</th><th>Elogio</th><th style="width:130px">Ações</th>
          </tr></thead>
          <tbody id="corpoAppsTech">
            ${apps.map((a,i) => `
              <tr class="${a.visivel === false ? "sumido" : ""}">
                <td class="alcinha">
                  <b class="posicao">${i + 1}</b>
                  <button class="icone-btn subir" data-id="${seguro(a.id)}" title="Subir um lugar" ${i === 0 ? "disabled" : ""}>${ICONE.subir}</button>
                  <button class="icone-btn descer" data-id="${seguro(a.id)}" title="Descer um lugar" ${i === apps.length - 1 ? "disabled" : ""}>${ICONE.descer}</button>
                </td>
                <td>${seguro(a.nome)}</td>
                <td>${a.views ? `<span class="pilula p-pago">${seguro(a.views)}</span>` : "—"}</td>
                <td>${a.elogio_pt || a.elogio_en ? seguro(String(a.elogio_pt || a.elogio_en).slice(0,70)) : "—"}</td>
                <td>
                  <button class="icone-btn ver" data-id="${seguro(a.id)}" title="${a.visivel === false ? "Mostrar na página" : "Esconder da página"}">${a.visivel === false ? ICONE.olhoFechado : ICONE.olhoAberto}</button>
                  <button class="icone-btn editar" data-id="${seguro(a.id)}" title="Editar">${ICONE.lapis}</button>
                  <button class="icone-btn apagar" data-id="${seguro(a.id)}" title="Apagar">${ICONE.lixo}</button>
                </td>
              </tr>`).join("")}
          </tbody>
        </table>` : `<p class="vazio-tabela">Nenhum app ainda. Clique em Novo app aqui em cima.</p>`}
      </div>
    </section>
  `;

  pegar("#copiarLinkTech").addEventListener("click", () => copiar(link, "Link do portfólio tech"));
  pegar("#novoVideoTech").addEventListener("click", () => formularioVideoTech(null));
  pegar("#novoAppTech").addEventListener("click", () => formularioAppTech(null));

  pegarTodos("[data-textotech]").forEach(b => b.addEventListener("click", () => {
    formularioTextoTech(b.dataset.textotech);
  }));

  ligarLinhasTech("#corpoVideosTech", "tech_videos", videos, formularioVideoTech, "vídeo");
  ligarLinhasTech("#corpoAppsTech",   "tech_apps",   apps,   formularioAppTech,   "app");
}

/* Os botõezinhos de cada linha das duas tabelas, que são iguais. */
function ligarLinhasTech(onde, tabela, lista, formulario, oQue){
  const acha = (id) => lista.find(x => String(x.id) === String(id));

  pegarTodos(onde + " .editar").forEach(b => b.addEventListener("click", () => formulario(acha(b.dataset.id))));
  pegarTodos(onde + " .subir").forEach(b => b.addEventListener("click", () => moverItemTech(tabela, b.dataset.id, -1)));
  pegarTodos(onde + " .descer").forEach(b => b.addEventListener("click", () => moverItemTech(tabela, b.dataset.id, +1)));

  pegarTodos(onde + " .ver").forEach(b => b.addEventListener("click", async () => {
    const item = acha(b.dataset.id); if(!item) return;
    if(await gravar(tabela, { visivel: item.visivel === false }, item.id)){
      recado(item.visivel === false ? "Agora aparece na página." : "Escondido da página.");
      await carregarTudo(); desenhar();
    }
  }));

  pegarTodos(onde + " .apagar").forEach(b => b.addEventListener("click", async () => {
    const item = acha(b.dataset.id); if(!item) return;
    if(!confirm("Apagar este " + oQue + "?")) return;
    if(await apagarLinha(tabela, item.id)){ recado("Apagado."); await carregarTudo(); desenhar(); }
  }));
}

function formularioTextoTech(chave){
  const modelo = TEXTOS_TECH.find(t => t.chave === chave);
  if(!modelo) return;
  const linha = textoTech(chave);
  const campo = (id, valor) => modelo.linhas > 1
    ? `<textarea id="${id}" rows="${modelo.linhas}">${seguro(valor)}</textarea>`
    : `<input id="${id}" value="${seguro(valor)}">`;

  abrirJanela(modelo.nome, `
    <form id="formTextoTech">
      <p class="dica-fonte">${seguro(modelo.dica)}</p>
      <div class="campos">
        <div class="campo largo"><label for="t-pt">Em português</label>${campo("t-pt", linha.valor_pt)}</div>
        <div class="campo largo"><label for="t-en">Em inglês</label>${campo("t-en", linha.valor_en)}</div>
      </div>
      <p class="dica-fonte">Se você deixar um dos dois vazio, a página mostra o que estiver preenchido.</p>
      <div class="acoes-janela">
        <button type="button" class="btn btn-simples" id="cancelar">Cancelar</button>
        <button type="submit" class="btn btn-principal">Salvar</button>
      </div>
    </form>
  `);
  pegar("#cancelar").addEventListener("click", fecharJanela);
  pegar("#formTextoTech").addEventListener("submit", async (e) => {
    e.preventDefault();
    const ok = await gravarTextoTech({
      chave: chave,
      valor_pt: pegar("#t-pt").value.trim(),
      valor_en: pegar("#t-en").value.trim()
    });
    if(ok){ fecharJanela(); recado("Texto salvo."); await carregarTudo(); desenhar(); }
  });
}

function formularioVideoTech(video){
  const v = video || {};
  const proxima = (estado.dados.tech_videos || []).length;
  abrirJanela(video ? "Editar vídeo" : "Novo vídeo", `
    <form id="formVideoTech">
      <div class="campos">
        <div class="campo largo"><label for="v-titulo">Título</label>
          <input id="v-titulo" placeholder="Blow Up · gancho de dor" value="${seguro(v.titulo)}"></div>
        <div class="campo largo"><label for="v-link">Link do vídeo</label>
          <input id="v-link" placeholder="https://youtube.com/shorts/..." value="${seguro(v.link)}"></div>
        <div class="campo"><label for="v-views">Views (pode deixar vazio)</label>
          <input id="v-views" placeholder="8M" value="${seguro(v.views)}"></div>
        <div class="campo"><label for="v-ordem">Ordem</label>
          <input id="v-ordem" type="number" min="0" value="${video ? numero(v.ordem) : proxima}"></div>
        <div class="campo largo"><label for="v-capa">Print do vídeo (só se não for do YouTube)</label>
          <input id="v-capa" placeholder="/tech/video1.jpg" value="${seguro(v.capa)}"></div>
      </div>
      <p class="dica-fonte">Se o link for do YouTube, o print aparece sozinho e você não precisa preencher o último campo.</p>
      <div class="acoes-janela">
        <button type="button" class="btn btn-simples" id="cancelar">Cancelar</button>
        <button type="submit" class="btn btn-principal">Salvar</button>
      </div>
    </form>
  `);
  pegar("#cancelar").addEventListener("click", fecharJanela);
  pegar("#formVideoTech").addEventListener("submit", async (e) => {
    e.preventDefault();
    let link = pegar("#v-link").value.trim();
    if(link && !/^https?:\/\//i.test(link)) link = "https://" + link;
    const linha = {
      titulo: pegar("#v-titulo").value.trim(),
      link: link,
      views: pegar("#v-views").value.trim(),
      capa: pegar("#v-capa").value.trim(),
      ordem: numero(pegar("#v-ordem").value)
    };
    if(!linha.link && !linha.capa){ recado("Coloque pelo menos o link do vídeo.", true); return; }
    if(await gravar("tech_videos", linha, v.id)){
      fecharJanela(); recado("Vídeo salvo."); await carregarTudo(); desenhar();
    }
  });
}

function formularioAppTech(app){
  const a = app || {};
  const proxima = (estado.dados.tech_apps || []).length;
  abrirJanela(app ? "Editar app" : "Novo app", `
    <form id="formAppTech">
      <div class="campos">
        <div class="campo largo"><label for="a-nome">Nome do app</label>
          <input id="a-nome" required placeholder="Blow Up" value="${seguro(a.nome)}"></div>
        <div class="campo largo"><label for="a-link">Conta onde os vídeos estão</label>
          <input id="a-link" placeholder="https://www.tiktok.com/@emycracco" value="${seguro(a.link)}"></div>
        <div class="campo"><label for="a-views">Views que você gerou (pode deixar vazio)</label>
          <input id="a-views" placeholder="3M" value="${seguro(a.views)}"></div>
        <div class="campo"><label for="a-ordem">Ordem</label>
          <input id="a-ordem" type="number" min="0" value="${app ? numero(a.ordem) : proxima}"></div>
        <div class="campo largo"><label for="a-logo">Logo do app (endereço da imagem)</label>
          <input id="a-logo" placeholder="/logos/blowup.png" value="${seguro(a.logo)}"></div>
        <div class="campo largo"><label for="a-elogio-pt">O que o app falou de você, em português</label>
          <textarea id="a-elogio-pt" rows="3">${seguro(a.elogio_pt)}</textarea></div>
        <div class="campo largo"><label for="a-elogio-en">O mesmo, em inglês</label>
          <textarea id="a-elogio-en" rows="3">${seguro(a.elogio_en)}</textarea></div>
      </div>
      <p class="dica-fonte">Sem logo, a página mostra a primeira letra do nome dentro de um quadradinho rosa.</p>
      <div class="acoes-janela">
        <button type="button" class="btn btn-simples" id="cancelar">Cancelar</button>
        <button type="submit" class="btn btn-principal">Salvar</button>
      </div>
    </form>
  `);
  pegar("#cancelar").addEventListener("click", fecharJanela);
  pegar("#formAppTech").addEventListener("submit", async (e) => {
    e.preventDefault();
    let link = pegar("#a-link").value.trim();
    if(link && !/^https?:\/\//i.test(link)) link = "https://" + link;
    const linha = {
      nome: pegar("#a-nome").value.trim(),
      link: link,
      views: pegar("#a-views").value.trim(),
      logo: pegar("#a-logo").value.trim(),
      elogio_pt: pegar("#a-elogio-pt").value.trim(),
      elogio_en: pegar("#a-elogio-en").value.trim(),
      ordem: numero(pegar("#a-ordem").value)
    };
    if(!linha.nome){ recado("O nome do app é obrigatório.", true); return; }
    if(await gravar("tech_apps", linha, a.id)){
      fecharJanela(); recado("App salvo."); await carregarTudo(); desenhar();
    }
  });
}

/* ============================================================
   AVISO DE FOLLOW-UP

   Quem você mandou e-mail faz uma semana e continua como "Lead"
   na aba Marcas provavelmente não respondeu, porque assim que
   alguém responde você muda a situação para "Conversando".

   O painel não lê o seu e-mail, então ele não tem como saber da
   resposta sozinho. É esse clique na situação que ensina ele.
   ============================================================ */
const DIAS_PARA_CUTUCAR = 7;

function marcasParaCutucar(){
  return (estado.dados.marcas || [])
    .filter(m => {
      if(!m.ultimo_disparo) return false;                       /* nunca recebeu e-mail */
      if(String(m.situacao || "Lead") !== "Lead") return false;  /* já respondeu ou foi parada */
      return diasEntre(hojeISO(), String(m.ultimo_disparo).slice(0,10)) >= DIAS_PARA_CUTUCAR;
    })
    .sort((a,b) => String(a.ultimo_disparo).localeCompare(String(b.ultimo_disparo)));
}

function desenharAvisoFollowUp(){
  const alvo = pegar("#avisosFalta");
  if(!alvo) return;

  const lista = marcasParaCutucar();
  if(!lista.length) return;

  const nomes = lista.slice(0, 4).map(m => m.nome).filter(Boolean).join(", ");
  const resto = lista.length > 4 ? " e mais " + (lista.length - 4) : "";
  const quantas = lista.length === 1
    ? "1 marca está sem retorno"
    : lista.length + " marcas estão sem retorno";

  alvo.insertAdjacentHTML("beforeend", `
    <div class="aviso-cutucar">
      <div>
        <b>${quantas} há ${DIAS_PARA_CUTUCAR} dias ou mais.</b>
        <span>${seguro(nomes)}${resto}. Vale mandar um follow-up.</span>
      </div>
      <button class="btn-mini" id="verCutucar">ver na aba Marcas</button>
    </div>`);

  const botao = pegar("#verCutucar");
  if(botao) botao.addEventListener("click", () => {
    estado.aba = "marcas";
    estado.filtroSituacao = "Lead";
    desenhar();
  });
}

/* ============================================================
   ABA: CRONOGRAMA CAPILAR

   A ideia é uma só: o ciclo anda pelo que você FAZ, não pelo
   calendário. Se você passou máscara, anda um passo. Se só lavou
   com condicionador, fica parado esperando. Então você nunca
   precisa lembrar em que ponto está.
   ============================================================ */
function passoPorId(id){
  return PASSOS_CABELO.find(p => p.id === id) || null;
}

/* O último tratamento de verdade, ignorando as lavagens simples */
function ultimoTratamento(){
  return (estado.dados.cabelo || [])
    .filter(r => r.tipo !== LAVAGEM && passoPorId(r.tipo))
    .sort((a,b) => String(b.data).localeCompare(String(a.data)))[0] || null;
}

function proximoPasso(){
  const ultimo = ultimoTratamento();
  if(!ultimo) return PASSOS_CABELO[0];
  const i = PASSOS_CABELO.findIndex(p => p.id === ultimo.tipo);
  return PASSOS_CABELO[(i + 1) % PASSOS_CABELO.length];
}

function somarDias(dataISO, dias){
  const d = new Date(dataISO + "T00:00:00");
  d.setDate(d.getDate() + dias);
  return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
}

async function registrarCabelo(tipo, data, produto, obs){
  const linha = { tipo, data: data || hojeISO(), produto: produto || "", obs: obs || "" };
  if(await gravar("cabelo", linha)){
    recado(tipo === LAVAGEM ? "Lavagem anotada." : "Anotado. O próximo já mudou.");
    await carregarTudo();
    desenhar();
  }
}

function desenharCabelo(){
  const tudo = (estado.dados.cabelo || [])
    .slice()
    .sort((a,b) => String(b.data).localeCompare(String(a.data)));

  const ultimo = ultimoTratamento();
  const proximo = proximoPasso();
  const ultimaCoisa = tudo[0] || null;

  const diasDesde = ultimo ? diasEntre(hojeISO(), String(ultimo.data).slice(0,10)) : null;
  const sugestao = ultimo ? somarDias(String(ultimo.data).slice(0,10), 7) : hojeISO();
  const atrasado = diasDesde !== null && diasDesde > 7;

  let linhaTempo;
  if(!ultimo){
    linhaTempo = "Primeira vez por aqui. Comece pela reconstrução.";
  } else if(diasDesde === 0){
    linhaTempo = "O último tratamento foi hoje.";
  } else if(diasDesde === 1){
    linhaTempo = "O último tratamento foi ontem.";
  } else {
    linhaTempo = "O último tratamento foi há " + diasDesde + " dias.";
  }

  pegar("#acoesTopo").innerHTML = "";

  pegar("#area").innerHTML = `
    <section class="cartao painel-cabelo">
      <div class="cartao-corpo">
        <span class="rotulo-proximo">O próximo é</span>
        <h2 class="nome-proximo">${seguro(proximo.nome)}</h2>
        <p class="explica-proximo">${seguro(proximo.texto)}</p>

        <p class="quando-proximo ${atrasado ? "atrasou" : ""}">
          ${seguro(linhaTempo)}
          ${ultimo ? `<br><b>${atrasado ? "Já passou da hora" : "Sugestão: " + dataBR(sugestao)}</b>` : ""}
        </p>

        <div class="botoes-cabelo">
          <button class="btn btn-principal grandao" id="fizHoje">Fiz hoje</button>
          <button class="btn btn-simples grandao" id="soLavei">Só lavei</button>
        </div>
        <button class="btn-mini" id="foiOutro">Foi em outro dia, ou foi outro passo</button>
      </div>
    </section>

    <section class="cartao">
      <div class="cartao-topo"><h2>A roda do cronograma</h2>
        <span style="font-size:.76rem;color:var(--tinta-suave)">um passo a cada lavagem com máscara</span>
      </div>
      <div class="cartao-corpo">
        <div class="roda-cabelo">
          ${PASSOS_CABELO.map(p => {
            const ehProximo = p.id === proximo.id;
            const ehUltimo = ultimo && p.id === ultimo.tipo;
            return `
            <div class="passo-cabelo ${ehProximo ? "agora" : ""} ${ehUltimo ? "feito" : ""}">
              <span class="bolinha" aria-hidden="true">${ehUltimo ? "&#10003;" : ehProximo ? "&#9679;" : ""}</span>
              <b>${seguro(p.nome)}</b>
              <small>${ehProximo ? "é o próximo" : ehUltimo ? "foi o último" : ""}</small>
            </div>`;
          }).join("")}
        </div>
      </div>
    </section>

    <section class="cartao">
      <div class="cartao-topo">
        <h2>O que você já fez</h2>
        <span style="font-size:.76rem;color:var(--tinta-suave)">${tudo.length} ${tudo.length === 1 ? "registro" : "registros"}</span>
      </div>
      <div class="rolagem">
        ${tudo.length ? `
        <table>
          <thead><tr><th style="width:120px">Quando</th><th>O que foi</th><th>Produto</th><th>Observação</th><th style="width:56px"></th></tr></thead>
          <tbody>
            ${tudo.slice(0, 40).map(r => {
              const p = passoPorId(r.tipo);
              return `
              <tr>
                <td style="white-space:nowrap">${dataBR(r.data)}</td>
                <td><span class="pilula ${p ? p.cor : "p-conteudo"}">${p ? seguro(p.nome) : "Só lavei"}</span></td>
                <td>${seguro(r.produto)}</td>
                <td>${seguro(r.obs)}</td>
                <td><button class="icone-btn apagar" data-cabelo="${seguro(r.id)}" title="Apagar">${ICONE.lixo}</button></td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>` : `<p class="vazio-tabela">Nada anotado ainda. Quando você passar a primeira máscara, clique em "Fiz hoje" e o cronograma começa a andar sozinho.</p>`}
      </div>
    </section>
  `;

  pegar("#fizHoje").addEventListener("click", () => formularioCabelo(proximo.id, hojeISO()));
  pegar("#soLavei").addEventListener("click", () => registrarCabelo(LAVAGEM, hojeISO(), "", ""));
  pegar("#foiOutro").addEventListener("click", () => formularioCabelo(proximo.id, hojeISO(), true));

  pegarTodos("[data-cabelo]").forEach(b => b.addEventListener("click", async () => {
    if(!confirm("Apagar este registro? O próximo passo se recalcula sozinho.")) return;
    if(await apagarLinha("cabelo", b.dataset.cabelo)){
      recado("Registro apagado.");
      await carregarTudo();
      desenhar();
    }
  }));
}

/* A janelinha para anotar com data, produto e observação.
   "escolher" abre também a lista dos passos, para quando você
   quiser fazer um diferente do sugerido. */
function formularioCabelo(tipoSugerido, data, escolher){
  abrirJanela("Anotar no cronograma", `
    <form id="formCabelo">
      <div class="campos">
        <div class="campo"><label for="c-data">Quando foi</label>
          <input id="c-data" type="date" value="${data}" required>
        </div>
        <div class="campo"><label for="c-tipo">O que você fez</label>
          <select id="c-tipo">
            ${PASSOS_CABELO.map(p => `<option value="${p.id}" ${p.id === tipoSugerido ? "selected" : ""}>${p.nome}</option>`).join("")}
            <option value="${LAVAGEM}">Só lavei, shampoo e condicionador</option>
          </select>
        </div>
        <div class="campo largo"><label for="c-produto">Produto usado (opcional)</label>
          <input id="c-produto" placeholder="qual máscara, qual óleo" list="listaProdutosCabelo">
          <datalist id="listaProdutosCabelo">
            ${[...new Set((estado.dados.cabelo || []).map(r => r.produto).filter(Boolean))].map(p => `<option value="${seguro(p)}">`).join("")}
          </datalist>
        </div>
        <div class="campo largo"><label for="c-obs">Observação (opcional)</label>
          <input id="c-obs" placeholder="como o cabelo ficou">
        </div>
      </div>
      <div class="acoes-janela">
        <button type="button" class="btn btn-simples" id="cancelar">Cancelar</button>
        <button type="submit" class="btn btn-principal">Anotar</button>
      </div>
    </form>
  `);
  pegar("#cancelar").addEventListener("click", fecharJanela);
  pegar("#formCabelo").addEventListener("submit", async (e) => {
    e.preventDefault();
    /* Lê TUDO antes de fechar. Fechar apaga o conteúdo da janela,
       e depois disso os campos não existem mais. */
    const d       = pegar("#c-data").value || hojeISO();
    const tipo    = pegar("#c-tipo").value;
    const produto = pegar("#c-produto").value.trim();
    const obs     = pegar("#c-obs").value.trim();
    fecharJanela();
    await registrarCabelo(tipo, d, produto, obs);
  });
}

/* ============================================================
   ABA 1: PORTFÓLIO
   ============================================================ */
function ultimosDias(quantos){
  const lista = [];
  for(let i = quantos - 1; i >= 0; i--){
    const d = new Date();
    d.setDate(d.getDate() - i);
    lista.push(d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"));
  }
  return lista;
}

/* "agora mesmo", "há 12 minutos", "ontem": mais fácil de ler
   do que uma data seca quando o que importa é a novidade. */
function quandoChegou(iso){
  const q = Date.parse(iso || "");
  if(!Number.isFinite(q)) return "";
  const seg = Math.max(0, Math.round((Date.now() - q) / 1000));
  if(seg < 60)    return "agora mesmo";
  const min = Math.round(seg / 60);
  if(min < 60)    return "há " + min + (min === 1 ? " minuto" : " minutos");
  const h = Math.round(min / 60);
  if(h < 24)      return "há " + h + (h === 1 ? " hora" : " horas");
  const d = Math.round(h / 24);
  if(d === 1)     return "ontem";
  if(d < 30)      return "há " + d + " dias";
  return dataBR(iso);
}

/* Enquanto você estiver na aba Portfólio, o painel confere o banco
   sozinho de tempo em tempo, para um contato novo aparecer sem
   você precisar recarregar a página. */
let relogioLeads = null;
function ligarAtualizacaoAutomatica(){
  clearInterval(relogioLeads);
  relogioLeads = setInterval(async () => {
    if(estado.aba !== "portfolio") return;            /* só nesta aba */
    if(document.hidden) return;                       /* aba do navegador em segundo plano */
    if(pegar("#fundoJanela").classList.contains("aberto")) return;  /* não mexe com formulário aberto */
    const antes = (estado.dados.marcas || []).length;
    await carregarTudo();
    const depois = (estado.dados.marcas || []).length;
    desenharPortfolio();
    if(depois > antes) recado("Chegou contato novo pelo site.");
  }, 45000);
}

/* Um vídeo pode servir a mais de um nicho. No campo Nicho você
   escreve os dois separados por vírgula, por exemplo:
     Skincare e corpo, Cabelos
   Ele passa a aparecer nos dois filtros do site, mas continua
   sendo um vídeo só na listagem geral. */
function nichosDoVideo(v){
  return String(v.nicho || "").split(",").map(n => n.trim()).filter(Boolean);
}

/* Troca o nome de um nicho em todos os vídeos de uma vez.
   Serve para quando você decide dividir ou renomear um nicho e
   não quer abrir vídeo por vídeo.
   Só mexe no pedaço que tem aquele nome: se um vídeo estiver em
   "beleza, cabelos", o "cabelos" fica intacto. */
function formularioRenomearNicho(){
  const videos = estado.dados.videos || [];
  const nomes = [];
  videos.forEach(v => nichosDoVideo(v).forEach(n => { if(!nomes.includes(n)) nomes.push(n); }));
  nomes.sort((a,b) => a.localeCompare(b));

  if(!nomes.length){ recado("Ainda não existe nicho cadastrado nos vídeos.", true); return; }

  abrirJanela("Renomear nicho", `
    <form id="formRenomear">
      <div class="campos">
        <div class="campo largo"><label for="r-de">Nicho que existe hoje</label>
          <select id="r-de">${nomes.map(n => `<option>${seguro(n)}</option>`).join("")}</select>
        </div>
        <div class="campo largo"><label for="r-para">Passa a se chamar</label>
          <input id="r-para" required placeholder="Skincare e corpo">
        </div>
      </div>
      <p class="dica-fonte" id="r-aviso" style="margin:0 0 6px"></p>
      <div class="acoes-janela">
        <button type="button" class="btn btn-simples" id="cancelar">Cancelar</button>
        <button type="submit" class="btn btn-principal">Renomear</button>
      </div>
    </form>
  `);
  pegar("#cancelar").addEventListener("click", fecharJanela);

  const contar = () => {
    const de = pegar("#r-de").value;
    const q = videos.filter(v => nichosDoVideo(v).includes(de)).length;
    pegar("#r-aviso").textContent = q === 1
      ? "1 vídeo vai mudar de nicho."
      : q + " vídeos vão mudar de nicho.";
  };
  pegar("#r-de").addEventListener("change", contar);
  contar();

  pegar("#formRenomear").addEventListener("submit", async (e) => {
    e.preventDefault();
    const de = pegar("#r-de").value;
    const para = pegar("#r-para").value.trim();
    if(!para){ recado("Escreva o nome novo.", true); return; }
    if(para === de){ recado("O nome novo é igual ao antigo.", true); return; }

    const alvos = videos.filter(v => nichosDoVideo(v).includes(de));
    if(!confirm(`Renomear "${de}" para "${para}" em ${alvos.length} vídeo(s)?`)) return;

    let deuRuim = 0;
    for(const v of alvos){
      const novo = nichosDoVideo(v)
        .map(n => n === de ? para : n)
        .filter((n, i, lista) => lista.indexOf(n) === i)   /* sem repetir */
        .join(", ");
      if(!(await gravar("videos", { nicho: novo }, v.id))) deuRuim++;
    }

    fecharJanela();
    recado(deuRuim
      ? `Renomeei, mas ${deuRuim} vídeo(s) não salvaram. Tente de novo.`
      : `Pronto. ${alvos.length} vídeo(s) agora estão em "${para}".`, deuRuim > 0);
    await carregarTudo();
    desenhar();
  });
}

function desenharPortfolio(){
  const visitas = estado.dados.visitas || [];
  const videos = estado.dados.videos || [];
  const dias = ultimosDias(14);

  const porDia = {};
  dias.forEach(d => porDia[d] = 0);
  let visitas14 = 0, visitasHoje = 0;
  const hoje = hojeISO();
  const origens = {};

  /* As visitas vêm separadas por página, e os cliques dos botões
     da página de links também entram aqui, marcados com "clique:".
     Então separo as três coisas antes de contar qualquer número. */
  const ehClique = (v) => String(v.pagina || "").startsWith("clique:");
  /* o "/p/" é o endereço antigo do portfólio: fica aqui só para as
     visitas registradas antes da troca não sumirem da conta */
  const ehPortfolio = (v) => {
    const p = String(v.pagina || "");
    return p.startsWith(CAMINHO_PORTFOLIO) || p.startsWith("/p/") || p.startsWith("/portfolio");
  };
  const ehLinks = (v) => !ehClique(v) && !ehPortfolio(v);

  const cliques = {};
  let aberturasLinks = 0, aberturasPortfolio = 0;
  /* os mesmos números, mas só do dia de hoje */
  let linksHoje = 0, portfolioHoje = 0;
  const origensHoje = {};

  visitas.forEach(v => {
    const dia = String(v.data || "").slice(0,10);

    if(ehClique(v)){
      const nome = String(v.pagina).replace(/^clique:\s*/, "").trim() || "sem nome";
      cliques[nome] = (cliques[nome] || 0) + 1;
      return;                      /* clique não é visita, não entra no gráfico */
    }

    if(ehPortfolio(v)){
      aberturasPortfolio++;
      if(dia === hoje) portfolioHoje++;
    } else {
      aberturasLinks++;
      if(dia === hoje) linksHoje++;
    }
    if(dia === hoje){
      const deHoje = (v.origem || "direto").trim() || "direto";
      origensHoje[deHoje] = (origensHoje[deHoje] || 0) + 1;
    }

    if(dia in porDia){ porDia[dia]++; visitas14++; }
    if(dia === hoje) visitasHoje++;
    const de = (v.origem || "direto").trim() || "direto";
    origens[de] = (origens[de] || 0) + 1;
  });

  /* Desde quando esses números estão sendo contados. É a data da
     visita mais antiga guardada, para você não ficar na dúvida se
     o número é do mês, do ano ou de sempre. */
  const diasComVisita = visitas
    .filter(v => !ehClique(v))
    .map(v => String(v.data || "").slice(0,10))
    .filter(d => d.length === 10)
    .sort();
  const desdeQuando = diasComVisita.length
    ? "desde " + dataBR(diasComVisita[0])
    : "ainda sem visita";

  const listaCliques = Object.entries(cliques).sort((a,b) => b[1] - a[1]);

  const noAr = videos.filter(v => v.visivel !== false).length;

  /* um vídeo pode servir a mais de um nicho, separados por vírgula */
  const contaNicho = {};
  videos.forEach(v => nichosDoVideo(v).forEach(n => { contaNicho[n] = (contaNicho[n] || 0) + 1; }));
  const nichoForte = Object.keys(contaNicho).sort((a,b) => contaNicho[b] - contaNicho[a])[0] || "ainda não";

  const listaOrigens = Object.entries(origens).sort((a,b) => b[1] - a[1]);
  const origemTop = listaOrigens.length ? listaOrigens[0][0] : "ainda não";
  const listaOrigensHoje = Object.entries(origensHoje).sort((a,b) => b[1] - a[1]);
  const origemTopHoje = listaOrigensHoje.length ? listaOrigensHoje[0][0] : "ninguém ainda";

  const maior = Math.max(1, ...dias.map(d => porDia[d]));   /* nunca divide por zero */

  /* ---- QUEM PREENCHEU OS FORMULÁRIOS ----
     Entram os dois formulários: o do portfólio (origem "site") e o
     da página de links (origem "links"). Os leads que vieram da
     planilha importada continuam de fora, para não misturar.
     Se a coluna origem ainda não existir no banco, a lista fica
     vazia e o aviso explica o que fazer, sem quebrar nada. */
  const temColunaOrigem = (estado.dados.marcas || []).some(m => "origem" in m);
  const ORIGEM_NOME = { site:"portfólio", links:"página de links" };
  const leadsDoSite = (estado.dados.marcas || [])
    .filter(m => ["site","links"].includes(String(m.origem || "").toLowerCase()))
    .sort((a,b) => String(b.criado_em || "").localeCompare(String(a.criado_em || "")));
  const doPortfolio = leadsDoSite.filter(m => String(m.origem).toLowerCase() === "site").length;
  const dosLinks = leadsDoSite.filter(m => String(m.origem).toLowerCase() === "links").length;

  /* "novo" é o que chegou nas últimas 24 horas */
  const agora = Date.now();
  const ehNovo = (m) => {
    const q = Date.parse(m.criado_em || "");
    return Number.isFinite(q) && (agora - q) < 24 * 60 * 60 * 1000;
  };
  const novos = leadsDoSite.filter(ehNovo).length;

  const linkPortfolio = window.location.origin + CAMINHO_PORTFOLIO;

  /* os nichos que existem hoje, para os botõezinhos da tabela */
  const nichosExistentes = [];
  videos.forEach(v => nichosDoVideo(v).forEach(n => { if(!nichosExistentes.includes(n)) nichosExistentes.push(n); }));
  nichosExistentes.sort((a,b) => a.localeCompare(b));
  if(estado.filtroVideos !== "todos" && !nichosExistentes.includes(estado.filtroVideos)) estado.filtroVideos = "todos";
  const lista = videosFiltrados();

  pegar("#acoesTopo").innerHTML = `
    <button class="btn btn-simples" id="copiarLinkPortfolio">${ICONE.copiar} Copiar o link</button>
    <button class="btn btn-principal" id="novoVideo">${ICONE.mais} Novo vídeo</button>`;

  pegar("#area").innerHTML = `
    <div class="aviso-kit">
      <div>
        <b>O seu portfólio não aparece no site.</b>
        Ele está fora do menu e marcado para não entrar no Google. Só quem receber o link de você consegue abrir.
      </div>
      <code class="link-kit">${seguro(linkPortfolio)}</code>
    </div>

    <div class="faixa-numeros">
      <div class="numero"><b>${linksHoje}</b><small>abriram a página de links</small><i>hoje, ${seguro(dataBR(hoje))}</i></div>
      <div class="numero"><b>${portfolioHoje}</b><small>abriram o portfólio</small><i>hoje, marcas te considerando</i></div>
      <div class="numero"><b>${aberturasLinks + aberturasPortfolio}</b><small>visitas no total</small><i>${seguro(desdeQuando)}</i></div>
      <div class="numero"><b>${noAr}</b><small>vídeos no ar</small><i>agora</i></div>
      <div class="numero"><b style="font-size:1rem">${seguro(origemTopHoje)}</b><small>de onde vieram</small><i>hoje</i></div>
    </div>

    ${listaCliques.length ? `
    <section class="cartao">
      <div class="cartao-topo">
        <h2>Em que clicaram na página de links</h2>
        <span style="font-size:.76rem;color:var(--tinta-suave)">serve para você saber onde vale investir conteúdo</span>
      </div>
      <div class="cartao-corpo">
        <ul class="origens">
          ${listaCliques.slice(0,12).map(([nome,q]) => `<li><span>${seguro(nome)}</span><b>${q}</b></li>`).join("")}
        </ul>
      </div>
    </section>` : ""}

    <section class="cartao cartao-leads">
      <div class="cartao-topo">
        <h2>Quem preencheu os formulários
          ${novos ? `<span class="selo-novo">${novos} ${novos === 1 ? "novo" : "novos"}</span>` : ""}
        </h2>
        <span class="atualiza-sozinho" id="avisoAtualiza">${leadsDoSite.length
          ? `${doPortfolio} pelo portfólio · ${dosLinks} pela página de links`
          : "confere sozinho a cada 45 segundos"}</span>
      </div>
      <div class="rolagem">
        ${leadsDoSite.length ? `
        <table>
          <thead><tr><th>Quando</th><th>Onde</th><th>Marca</th><th>E-mail</th><th>O que escreveram</th><th>Situação</th></tr></thead>
          <tbody>
            ${leadsDoSite.slice(0, 25).map(m => `
              <tr class="linha-clicavel lead-site ${ehNovo(m) ? "chegou-agora" : ""}" data-id="${seguro(m.id)}">
                <td style="white-space:nowrap">${quandoChegou(m.criado_em)}</td>
                <td style="white-space:nowrap"><span class="pilula p-funil">${seguro(ORIGEM_NOME[String(m.origem).toLowerCase()] || m.origem)}</span></td>
                <td><b>${seguro(m.nome)}</b></td>
                <td>${m.email ? `<a href="mailto:${seguro(m.email)}" class="parar">${seguro(m.email)}</a>` : ""}</td>
                <td style="max-width:320px; white-space:pre-line">${seguro(m.obs)}</td>
                <td><span class="pilula p-${String(m.situacao||"lead").toLowerCase()}">${seguro(m.situacao)}</span></td>
              </tr>`).join("")}
          </tbody>
        </table>` : `<p class="vazio-tabela">${temColunaOrigem
            ? "Ninguém preencheu nenhum dos dois formulários ainda. Quando alguém preencher, aparece aqui na hora, antes de você precisar abrir a aba Marcas."
            : "Falta rodar uma linha de SQL no Supabase para separar os contatos do site dos leads da planilha. Peça para o Claude."}</p>`}
      </div>
    </section>

    <section class="cartao" id="meusVideos">
      <div class="cartao-topo">
        <h2>Meus vídeos</h2>
        <button class="btn btn-simples" id="renomearNicho">${ICONE.lapis} Renomear nicho</button>
      </div>

      <div class="cartao-topo" style="border-top:1px solid var(--linha)">
        <div class="grupo-filtro">
          ${["todos", ...nichosExistentes].map(n => `
            <button class="filtro" data-fvideo="${seguro(n)}" aria-pressed="${estado.filtroVideos === n}">${seguro(n)}</button>`).join("")}
        </div>
        <span style="font-size:.76rem;color:var(--tinta-suave)">
          ${estado.filtroVideos === "todos"
            ? "As setinhas mudam a ordem na lista inteira."
            : "Com o nicho escolhido, as setinhas mudam a ordem dentro dele."}
        </span>
      </div>

      <div class="rolagem">
        ${lista.length ? `
        <table>
          <thead><tr>
            <th style="width:92px">Ordem</th><th>Título</th><th>Onde aparece</th><th>Nicho</th><th>Formato</th>
            <th>Marca</th><th>Destaque</th><th style="width:130px">Ações</th>
          </tr></thead>
          <tbody id="corpoVideos">
            ${lista.map((v,i) => `
              <tr draggable="true" data-id="${seguro(v.id)}" data-pos="${i}" class="${v.visivel === false ? "sumido" : ""}">
                <td class="alcinha">
                  <b class="posicao">${i + 1}</b>
                  <button class="icone-btn subir" data-id="${seguro(v.id)}" title="Subir um lugar" ${i === 0 ? "disabled" : ""}>${ICONE.subir}</button>
                  <button class="icone-btn descer" data-id="${seguro(v.id)}" title="Descer um lugar" ${i === lista.length - 1 ? "disabled" : ""}>${ICONE.descer}</button>
                </td>
                <td>${seguro(v.titulo)}</td>
                <td><span class="pilula ${v.secao === "trabalho" ? "p-editar" : "p-conteudo"}">${v.secao === "trabalho" ? "galeria" : "destaque"}</span></td>
                <td>${nichosDoVideo(v).map(n => `<span class="pilula p-funil">${seguro(n)}</span>`).join(" ")}</td>
                <td>${seguro(v.formato)}</td>
                <td>${seguro(v.marca)}</td>
                <td>${seguro(v.destaque)}</td>
                <td>
                  <button class="icone-btn ver" data-id="${seguro(v.id)}" title="${v.visivel === false ? "Mostrar no site" : "Esconder do site"}">${v.visivel === false ? ICONE.olhoFechado : ICONE.olhoAberto}</button>
                  <button class="icone-btn editar" data-id="${seguro(v.id)}" title="Editar">${ICONE.lapis}</button>
                  <button class="icone-btn apagar" data-id="${seguro(v.id)}" title="Apagar">${ICONE.lixo}</button>
                </td>
              </tr>`).join("")}
          </tbody>
        </table>` : `<p class="vazio-tabela">${videos.length
            ? "Nenhum vídeo neste nicho. Escolha outro ali em cima."
            : "Nenhum vídeo cadastrado ainda. Clique em Novo vídeo para começar. Enquanto esta lista estiver vazia, o seu site mostra os três vídeos fixos de sempre."}</p>`}
      </div>
    </section>

    <div class="colunas">
      <section class="cartao">
        <div class="cartao-topo"><h2>Visitas dos últimos 14 dias</h2></div>
        <div class="cartao-corpo">
          ${visitas14 === 0
            ? `<p class="recado">Aqui vai aparecer uma barrinha por dia assim que as pessoas começarem a visitar o seu portfólio. O registro já está ligado no site: cada visita entra sozinha.</p>`
            : `<div class="grafico">
                 ${dias.map(d => {
                   const q = porDia[d];
                   const altura = Math.round((q / maior) * 100);
                   return `<div class="barra" title="${dataBR(d)}: ${q} visita(s)">
                             <i style="height:${Math.max(altura,2)}%"></i>
                             <small>${d.slice(8,10)}</small>
                           </div>`;
                 }).join("")}
               </div>`}
        </div>
      </section>

      <section class="cartao">
        <div class="cartao-topo"><h2>Por onde chegaram</h2></div>
        <div class="cartao-corpo">
          ${listaOrigens.length
            ? `<ul class="origens">${listaOrigens.slice(0,8).map(([de,q]) => `<li><span>${seguro(de)}</span><b>${q}</b></li>`).join("")}</ul>`
            : `<p class="recado">Quando alguém chegar pelo Instagram, pelo Google ou por um link, a origem aparece aqui.</p>`}
        </div>
      </section>
    </div>


    <!-- A prévia do portfólio fica guardada e fechada aqui no fim.
         Quando ela ficava aberta no meio da página, a rolagem do
         mouse caía dentro dela e não chegava na tabela dos vídeos. -->
    <details class="cartao gaveta-previa">
      <summary class="cartao-topo">
        <h2>Ver como o seu portfólio está agora</h2>
        <span class="dica-abrir">clique para abrir</span>
      </summary>
      <div class="cartao-topo" style="border-top:1px solid var(--linha)">
        <div class="grupo-filtro">
          <button class="filtro" data-portftela="computador" aria-pressed="${estado.portfolioTela !== "celular"}">no computador</button>
          <button class="filtro" data-portftela="celular" aria-pressed="${estado.portfolioTela === "celular"}">no celular</button>
          <a class="btn btn-simples" href="${CAMINHO_PORTFOLIO}?t=${Date.now()}" target="_blank" rel="noopener">${ICONE.link} Abrir em outra aba</a>
        </div>
      </div>
      <div class="palco-kit ${estado.portfolioTela === "celular" ? "estreito" : ""}">
        <iframe src="${CAMINHO_PORTFOLIO}?t=${Date.now()}" title="Portfólio de Emellyn Cracco" loading="lazy"></iframe>
      </div>
    </details>
  `;

  /* clicar no contato abre a ficha dele, igual na aba Marcas */
  pegarTodos(".lead-site").forEach(linha => linha.addEventListener("click", (e) => {
    if(e.target.closest(".parar")) return;
    const m = (estado.dados.marcas || []).find(x => String(x.id) === linha.dataset.id);
    if(m) formularioMarca(m);
  }));
  ligarAtualizacaoAutomatica();

  /* o link do portfólio, pronto para colar no WhatsApp ou no e-mail */
  pegar("#copiarLinkPortfolio").addEventListener("click", async () => {
    try{ await navigator.clipboard.writeText(linkPortfolio); recado("Link do portfólio copiado. É só colar e enviar."); }
    catch(e){ recado("Não consegui copiar. O link é " + linkPortfolio, true); }
  });
  pegarTodos("[data-portftela]").forEach(b => b.addEventListener("click", () => {
    estado.portfolioTela = b.dataset.portftela;
    desenharPortfolio();
  }));

  pegar("#novoVideo").addEventListener("click", () => formularioVideo(null));
  pegar("#renomearNicho").addEventListener("click", () => formularioRenomearNicho());
  pegarTodos("#corpoVideos .editar").forEach(b => b.addEventListener("click", () => {
    formularioVideo(videos.find(v => String(v.id) === b.dataset.id));
  }));
  pegarTodos("#corpoVideos .apagar").forEach(b => b.addEventListener("click", async () => {
    const v = videos.find(x => String(x.id) === b.dataset.id);
    if(!v) return;
    if(!confirm('Apagar o vídeo "' + v.titulo + '"?')) return;
    if(await apagarLinha("videos", v.id)){ recado("Vídeo apagado."); await carregarTudo(); desenhar(); }
  }));
  pegarTodos("#corpoVideos .ver").forEach(b => b.addEventListener("click", async () => {
    const v = videos.find(x => String(x.id) === b.dataset.id);
    if(!v) return;
    if(await gravar("videos", { visivel: v.visivel === false }, v.id)){
      recado(v.visivel === false ? "Vídeo agora aparece no site." : "Vídeo escondido do site.");
      await carregarTudo(); desenhar();
    }
  }));

  pegarTodos("#corpoVideos .subir").forEach(b => b.addEventListener("click", () => moverVideo(b.dataset.id, -1)));
  pegarTodos("#corpoVideos .descer").forEach(b => b.addEventListener("click", () => moverVideo(b.dataset.id, +1)));
  pegarTodos("[data-fvideo]").forEach(b => b.addEventListener("click", () => {
    estado.filtroVideos = b.dataset.fvideo;
    desenharPortfolio();
    const alvo = pegar("#meusVideos");
    if(alvo) alvo.scrollIntoView({ block:"start", behavior:"smooth" });
  }));
  ligarArrastar();
}

/* Os vídeos que a tabela está mostrando agora, conforme o nicho
   escolhido nos botõezinhos acima dela. */
function videosFiltrados(){
  const todos = estado.dados.videos || [];
  const f = estado.filtroVideos || "todos";
  return f === "todos" ? todos.slice() : todos.filter(v => nichosDoVideo(v).includes(f));
}

/* Grava a ordem de todos os vídeos, de cima para baixo.
   Assim a numeração fica sempre limpa, mesmo que antes tivesse
   número repetido ou buraco no meio. */
async function salvarOrdem(lista){
  let deuRuim = 0;
  for(let k = 0; k < lista.length; k++){
    if(numero(lista[k].ordem) !== k){
      if(!(await gravar("videos", { ordem: k }, lista[k].id))) deuRuim++;
    }
  }
  if(deuRuim) recado("Não consegui salvar a ordem. Tente de novo.", true);
  await carregarTudo();
  desenhar();
}

/* Sobe ou desce um vídeo um lugar. direcao = -1 sobe, +1 desce.

   O pulo do gato: quando tem um nicho escolhido, ele troca de lugar
   com o vizinho DAQUELE nicho, e não com o vizinho da lista inteira.
   Por isso dá para reordenar tudo e também reordenar dentro do nicho,
   usando o mesmo botão. */
async function moverVideo(id, direcao){
  const todos = (estado.dados.videos || []).slice();
  const vista = videosFiltrados();

  const iv = vista.findIndex(v => String(v.id) === String(id));
  const jv = iv + direcao;
  if(iv < 0 || jv < 0 || jv >= vista.length) return;

  const a = todos.findIndex(v => String(v.id) === String(vista[iv].id));
  const b = todos.findIndex(v => String(v.id) === String(vista[jv].id));
  if(a < 0 || b < 0) return;

  const guarda = todos[a];
  todos[a] = todos[b];
  todos[b] = guarda;

  await salvarOrdem(todos);
}

/* arrastar as linhas para mudar a ordem */
function ligarArrastar(){
  const corpo = pegar("#corpoVideos");
  if(!corpo) return;
  let origem = null;

  corpo.querySelectorAll("tr").forEach(linha => {
    linha.addEventListener("dragstart", (e) => {
      origem = linha;
      linha.style.opacity = ".4";
      e.dataTransfer.effectAllowed = "move";
    });
    linha.addEventListener("dragend", () => { linha.style.opacity = ""; });
    linha.addEventListener("dragover", (e) => {
      e.preventDefault();
      if(!origem || origem === linha) return;
      const meio = linha.getBoundingClientRect().top + linha.offsetHeight / 2;
      corpo.insertBefore(origem, e.clientY < meio ? linha : linha.nextSibling);
    });
    linha.addEventListener("drop", async (e) => {
      e.preventDefault();
      const todos = (estado.dados.videos || []).slice();
      const ids = Array.from(corpo.querySelectorAll("tr")).map(l => l.dataset.id);

      /* as linhas da tela podem ser só as de um nicho. Então eu pego
         as posições que elas ocupavam na lista inteira e redistribuo
         essas mesmas posições na ordem nova. Quem não está na tela
         não sai do lugar. */
      const posicoes = ids
        .map(id => todos.findIndex(v => String(v.id) === id))
        .filter(p => p >= 0)
        .sort((a,b) => a - b);

      if(posicoes.length !== ids.length) return;
      ids.forEach((id, k) => {
        const v = (estado.dados.videos || []).find(x => String(x.id) === id);
        if(v) todos[posicoes[k]] = v;
      });

      await salvarOrdem(todos);
      recado("Nova ordem salva.");
    });
  });
}

function formularioVideo(video){
  const v = video || {};
  abrirJanela(video ? "Editar vídeo" : "Novo vídeo", `
    <form id="formVideo">
      <div class="campos">
        <div class="campo largo"><label for="v-titulo">Título</label><input id="v-titulo" required value="${seguro(v.titulo)}"></div>
        <div class="campo largo"><label for="v-link">Link do vídeo</label><input id="v-link" placeholder="https://youtube.com/shorts/..." value="${seguro(v.link)}"></div>
        <div class="campo"><label for="v-secao">Onde aparece no site</label>
          <select id="v-secao">
            <option value="destaque" ${v.secao === "trabalho" ? "" : "selected"}>Destaque, os três cards grandes</option>
            <option value="trabalho" ${v.secao === "trabalho" ? "selected" : ""}>Galeria de trabalhos por nicho</option>
          </select>
        </div>
        <div class="campo largo"><label for="v-nicho">Nicho <span style="text-transform:none;letter-spacing:0">(dois nichos? separe por vírgula)</span></label>
          <input id="v-nicho" list="listaNichosVideo" placeholder="Skincare e corpo, Cabelos" value="${seguro(v.nicho)}">
          <datalist id="listaNichosVideo">
            ${(() => { const n = []; (estado.dados.videos||[]).forEach(x => nichosDoVideo(x).forEach(y => { if(!n.includes(y)) n.push(y); })); return n.sort().map(y => `<option value="${seguro(y)}">`).join(""); })()}
          </datalist>
        </div>
        <div class="campo"><label for="v-formato">Formato</label><input id="v-formato" placeholder="vídeo 9:16" value="${seguro(v.formato)}"></div>
        <div class="campo"><label for="v-marca">Marca</label><input id="v-marca" value="${seguro(v.marca)}"></div>
        <div class="campo"><label for="v-destaque">Destaque</label><input id="v-destaque" placeholder="2,4M views" value="${seguro(v.destaque)}"></div>
        <div class="campo largo"><label for="v-descricao">Linha de contexto</label><input id="v-descricao" placeholder="uma frase curta que aparece embaixo do título" value="${seguro(v.descricao)}"></div>
        <div class="campo"><label for="v-ordem">Ordem</label><input id="v-ordem" type="number" value="${numero(v.ordem)}"></div>
        <div class="campo"><label for="v-visivel">Aparece no site</label>
          <select id="v-visivel">
            <option value="sim" ${v.visivel === false ? "" : "selected"}>Sim</option>
            <option value="nao" ${v.visivel === false ? "selected" : ""}>Não</option>
          </select>
        </div>
      </div>
      <div class="acoes-janela">
        <button type="button" class="btn btn-simples" id="cancelar">Cancelar</button>
        <button type="submit" class="btn btn-principal">Salvar</button>
      </div>
    </form>
  `);
  pegar("#cancelar").addEventListener("click", fecharJanela);
  pegar("#formVideo").addEventListener("submit", async (e) => {
    e.preventDefault();
    const linha = {
      titulo:    pegar("#v-titulo").value.trim(),
      link:      pegar("#v-link").value.trim(),
      secao:     pegar("#v-secao").value,
      descricao: pegar("#v-descricao").value.trim(),
      nicho:    pegar("#v-nicho").value.trim(),
      formato:  pegar("#v-formato").value.trim(),
      marca:    pegar("#v-marca").value.trim(),
      destaque: pegar("#v-destaque").value.trim(),
      ordem:    numero(pegar("#v-ordem").value),
      visivel:  pegar("#v-visivel").value === "sim"
    };
    if(!linha.titulo){ recado("O título é obrigatório.", true); return; }
    if(await gravar("videos", linha, v.id)){
      fecharJanela(); recado("Vídeo salvo."); await carregarTudo(); desenhar();
    }
  });
}

/* ============================================================
   ABA 2: MARCAS
   ============================================================ */
function desenharMarcas(){
  const todas = estado.dados.marcas || [];
  const busca = estado.buscaMarcas.toLowerCase();

  const lista = todas.filter(m => {
    const combina = !busca ||
      String(m.nome||"").toLowerCase().includes(busca) ||
      String(m.instagram||"").toLowerCase().includes(busca) ||
      String(m.email||"").toLowerCase().includes(busca) ||
      String(m.nicho||"").toLowerCase().includes(busca);
    const situacaoOk = estado.filtroSituacao === "Todas" || m.situacao === estado.filtroSituacao;
    const nichoOk = estado.filtroNicho === "Todos" ||
      (estado.filtroNicho === "sem nicho" ? !m.nicho : m.nicho === estado.filtroNicho);
    const favoritaOk = !estado.soFavoritas || m.favorita;
    return combina && situacaoOk && nichoOk && favoritaOk;
  })
  /* as favoritas ficam sempre no topo da lista */
  .sort((a,b) => (b.favorita ? 1 : 0) - (a.favorita ? 1 : 0));

  /* a lista de nichos sai das próprias marcas cadastradas */
  const nichosNaBase = [...new Set(todas.map(m => m.nicho).filter(Boolean))].sort();
  const temSemNicho = todas.some(m => !m.nicho);

  pegar("#acoesTopo").innerHTML = `
    <button class="btn btn-simples" id="importarMarcas">${ICONE.subir} Importar planilha</button>
    <input type="file" id="arquivoCSV" accept=".csv,text/csv,text/plain" hidden>
    <button class="btn btn-simples" id="baixarMarcas">${ICONE.baixar} Baixar CSV</button>
    <button class="btn btn-principal" id="novaMarca">${ICONE.mais} Nova marca</button>`;

  pegar("#area").innerHTML = `
    <section class="cartao">
      <div class="cartao-topo">
        <div class="busca">${ICONE.lupa}<input id="buscaMarcas" placeholder="buscar por nome, @ ou e-mail" value="${seguro(estado.buscaMarcas)}"></div>
        <div class="grupo-filtro">
          <button class="filtro" id="soFavoritas" aria-pressed="${estado.soFavoritas}" title="Mostrar só as favoritas">★ favoritas</button>
          ${["Todas"].concat(SITUACOES).map(s => `<button class="filtro" data-situacao="${s}" aria-pressed="${estado.filtroSituacao === s}">${s}</button>`).join("")}
        </div>
        ${(nichosNaBase.length || temSemNicho) ? `
        <select class="filtro" id="filtroNicho" style="padding:6px 12px">
          <option value="Todos">todos os nichos</option>
          ${nichosNaBase.map(n => `<option value="${seguro(n)}" ${estado.filtroNicho === n ? "selected" : ""}>${seguro(n)}</option>`).join("")}
          ${temSemNicho ? `<option value="sem nicho" ${estado.filtroNicho === "sem nicho" ? "selected" : ""}>sem nicho</option>` : ""}
        </select>` : ""}
      </div>
      ${(() => {
        /* resumo da seleção, para você saber quantas vão receber o próximo disparo */
        const selecionadas = todas.filter(m => m.selecionada && m.email).length;
        const visiveisComEmail = lista.filter(m => m.email).length;
        return `
        <div class="barra-selecao">
          <span class="conta-selecao">
            <b>${selecionadas}</b> ${selecionadas === 1 ? "marca selecionada" : "marcas selecionadas"} para a Prospecção
          </span>
          ${visiveisComEmail ? `<button class="btn-mini" id="selecionarVisiveis">selecionar as ${visiveisComEmail} que aparecem aqui</button>` : ""}
          ${selecionadas ? `<button class="btn-mini" id="limparSelecao">limpar seleção</button>` : ""}
          ${selecionadas ? `<button class="btn-mini" id="irProspeccao">ir para a Prospecção</button>` : ""}
        </div>`;
      })()}
      <div class="rolagem">
        ${lista.length ? `
        <table>
          <thead><tr>
            <th style="width:30px" title="Marcar para o próximo disparo"></th>
            <th style="width:34px"></th>
            <th>Marca</th><th>Nicho</th><th>Instagram</th><th>E-mail</th><th>Telefone</th>
            <th>Situação</th><th>Observação</th><th>Último contato</th>
          </tr></thead>
          <tbody>
            ${lista.map(m => `
              <tr class="linha-clicavel ${m.favorita ? "destacada" : ""}" data-id="${seguro(m.id)}">
                <td><input type="checkbox" class="caixa-marca parar" data-selecionar="${seguro(m.id)}"
                      ${m.selecionada ? "checked" : ""} ${m.email ? "" : "disabled"}
                      title="${m.email ? "Marcar para o próximo disparo" : "Esta marca não tem e-mail cadastrado"}"></td>
                <td><button class="estrela-marca parar" data-estrela="${seguro(m.id)}" title="${m.favorita ? "Tirar dos favoritos" : "Fixar no topo"}" style="border:0;background:none;font-size:1.05rem;color:${m.favorita ? "var(--rosa)" : "var(--rosa-dourado)"}">${m.favorita ? "★" : "☆"}</button></td>
                <td>${seguro(m.nome)}</td>
                <td>${m.nicho ? `<span class="pilula p-funil">${seguro(m.nicho)}</span>` : ""}</td>
                <td>${m.instagram ? `<a href="https://instagram.com/${seguro(String(m.instagram).replace("@",""))}" target="_blank" rel="noopener" class="parar">${seguro(m.instagram)}</a>` : ""}</td>
                <td>${seguro(m.email)}</td>
                <td>${m.telefone ? `${seguro(m.telefone)} <button class="btn-mini zap parar" data-tel="${seguro(m.telefone)}">WhatsApp</button>` : ""}</td>
                <td><span class="pilula p-${String(m.situacao||"lead").toLowerCase()}">${seguro(m.situacao)}</span></td>
                <td style="max-width:240px">${seguro(m.obs)}</td>
                <td>${dataBR(m.ultimo_contato)}</td>
              </tr>`).join("")}
          </tbody>
        </table>` : `<p class="vazio-tabela">${todas.length ? "Nenhuma marca encontrada com esse filtro." : "Sua base está vazia. Clique em Nova marca aqui em cima, ou espere alguém preencher o formulário do seu site."}</p>`}
      </div>
    </section>
  `;

  const campoBusca = pegar("#buscaMarcas");
  campoBusca.addEventListener("input", () => {
    estado.buscaMarcas = campoBusca.value;
    desenharMarcas();
    const novo = pegar("#buscaMarcas");
    novo.focus(); novo.setSelectionRange(novo.value.length, novo.value.length);
  });
  pegarTodos("[data-situacao]").forEach(b => b.addEventListener("click", () => {
    estado.filtroSituacao = b.dataset.situacao; desenharMarcas();
  }));
  const seletorNicho = pegar("#filtroNicho");
  if(seletorNicho) seletorNicho.addEventListener("change", () => {
    estado.filtroNicho = seletorNicho.value; desenharMarcas();
  });
  pegar("#soFavoritas").addEventListener("click", () => {
    estado.soFavoritas = !estado.soFavoritas; desenharMarcas();
  });
  pegarTodos("[data-estrela]").forEach(b => b.addEventListener("click", async (e) => {
    e.stopPropagation();
    const m = todas.find(x => String(x.id) === b.dataset.estrela);
    if(!m) return;
    if(await gravar("marcas", { favorita: !m.favorita }, m.id)){ await carregarTudo(); desenhar(); }
  }));

  /* ---- caixinhas de seleção para o disparo ----
     A marca fica salva no banco, então você pode marcar hoje
     e disparar amanhã sem perder nada. */
  pegarTodos("[data-selecionar]").forEach(caixa => caixa.addEventListener("click", async (e) => {
    e.stopPropagation();
    const m = todas.find(x => String(x.id) === caixa.dataset.selecionar);
    if(!m) return;
    const novo = caixa.checked;
    if(await gravar("marcas", { selecionada: novo }, m.id)){
      m.selecionada = novo;
      desenharMarcas();
    } else {
      caixa.checked = !novo;   /* se não gravou, a caixinha volta ao que era */
    }
  }));

  const btnVisiveis = pegar("#selecionarVisiveis");
  if(btnVisiveis) btnVisiveis.addEventListener("click", async () => {
    const alvos = lista.filter(m => m.email && !m.selecionada);
    if(!alvos.length){ recado("Todas as que aparecem aqui já estão selecionadas."); return; }
    btnVisiveis.disabled = true;
    for(const m of alvos){
      if(await gravar("marcas", { selecionada: true }, m.id)) m.selecionada = true;
    }
    await carregarTudo();
    desenharMarcas();
    recado(alvos.length + (alvos.length === 1 ? " marca selecionada." : " marcas selecionadas."));
  });

  const btnLimpar = pegar("#limparSelecao");
  if(btnLimpar) btnLimpar.addEventListener("click", async () => {
    const alvos = todas.filter(m => m.selecionada);
    btnLimpar.disabled = true;
    for(const m of alvos){
      if(await gravar("marcas", { selecionada: false }, m.id)) m.selecionada = false;
    }
    await carregarTudo();
    desenharMarcas();
  });

  const btnIr = pegar("#irProspeccao");
  if(btnIr) btnIr.addEventListener("click", () => {
    estado.aba = "prospeccao";
    estado.prosp.publico = "selecionadas";
    desenhar();
  });
  pegar("#novaMarca").addEventListener("click", () => formularioMarca(null));

  /* importar planilha de leads */
  pegar("#importarMarcas").addEventListener("click", () => pegar("#arquivoCSV").click());
  pegar("#arquivoCSV").addEventListener("change", async (e) => {
    const arquivo = e.target.files && e.target.files[0];
    e.target.value = "";                       /* permite escolher o mesmo arquivo de novo */
    if(!arquivo) return;
    try{
      const texto = await lerArquivoTexto(arquivo);
      const linhas = lerCSV(texto);
      if(linhas.length < 2){ recado("A planilha parece vazia ou só tem o cabeçalho.", true); return; }
      janelaImportar(linhas, arquivo.name);
    }catch(erro){
      recado("Não consegui ler esse arquivo. Salve como CSV e tente de novo.", true);
    }
  });

  pegar("#baixarMarcas").addEventListener("click", () => {
    baixarCSV("minhas-marcas.csv",
      ["Marca","Nicho","Instagram","E-mail","Telefone","Situação","Observação","Último contato"],
      lista.map(m => [m.nome, m.nicho, m.instagram, m.email, m.telefone, m.situacao, m.obs, dataBR(m.ultimo_contato)]));
  });
  pegarTodos("tbody .linha-clicavel").forEach(linha => linha.addEventListener("click", (e) => {
    if(e.target.closest(".parar")) return;
    formularioMarca(todas.find(m => String(m.id) === linha.dataset.id));
  }));
  pegarTodos(".zap").forEach(b => b.addEventListener("click", () => {
    const so = String(b.dataset.tel).replace(/\D/g, "");
    const numeroZap = so.length <= 11 ? "55" + so : so;
    window.open("https://wa.me/" + numeroZap, "_blank", "noopener");
  }));
}

/* ============================================================
   IMPORTAR PLANILHA DE LEADS PARA A ABA MARCAS
   Lê o CSV, adivinha as colunas, mostra a prévia e só então grava.
   ============================================================ */

/* Tira acento e deixa minúsculo, para comparar nomes de coluna. */
function simplificar(texto){
  return String(texto || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/* Lê o arquivo tentando UTF-8 e, se vier com caractere estranho,
   tenta de novo no formato que o Excel do Windows costuma salvar. */
function lerArquivoTexto(arquivo){
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = reject;
    leitor.onload = () => {
      const bytes = new Uint8Array(leitor.result);
      let texto = new TextDecoder("utf-8").decode(bytes);
      if(texto.includes("�")){
        try{ texto = new TextDecoder("windows-1252").decode(bytes); }catch(e){}
      }
      resolve(texto);
    };
    leitor.readAsArrayBuffer(arquivo);
  });
}

/* Transforma o texto do CSV em linhas e colunas.
   Entende ponto e vírgula ou vírgula, aspas e quebra de linha dentro do campo. */
function lerCSV(texto){
  texto = String(texto || "").replace(/^﻿/, "");
  const primeira = texto.split(/\r?\n/)[0] || "";
  const separador = (primeira.split(";").length > primeira.split(",").length) ? ";" : ",";

  const linhas = [];
  let campo = "", linha = [], dentroDeAspas = false;

  for(let i = 0; i < texto.length; i++){
    const c = texto[i];
    if(dentroDeAspas){
      if(c === '"'){
        if(texto[i+1] === '"'){ campo += '"'; i++; }
        else dentroDeAspas = false;
      } else campo += c;
    } else {
      if(c === '"') dentroDeAspas = true;
      else if(c === separador){ linha.push(campo); campo = ""; }
      else if(c === "\n"){ linha.push(campo); linhas.push(linha); linha = []; campo = ""; }
      else if(c !== "\r") campo += c;
    }
  }
  if(campo !== "" || linha.length){ linha.push(campo); linhas.push(linha); }

  return linhas
    .map(l => l.map(c => String(c).trim()))
    .filter(l => l.some(c => c !== ""));
}

/* Os campos da sua base e as palavras que ajudam a reconhecer a coluna. */
const CAMPOS_MARCA = [
  { campo:"nome",           rotulo:"Marca",
    exatas:["marca","nome","nome da marca","empresa","loja","cliente"],
    pistas:["marca","nome","empresa","loja"] },
  { campo:"instagram",      rotulo:"Instagram",
    exatas:["instagram","insta","@","@ do perfil","perfil","usuario","arroba"],
    pistas:["instagram","insta","perfil","arroba","usuario","@"] },
  { campo:"email",          rotulo:"E-mail",
    exatas:["email","e-mail","mail"],
    pistas:["email","e-mail","mail"] },
  { campo:"telefone",       rotulo:"Telefone",
    exatas:["telefone","whatsapp","whats","celular","fone"],
    pistas:["telefone","whats","celular","fone","tel","contato"] },
  { campo:"situacao",       rotulo:"Situação",
    exatas:["situacao","status","etapa","estagio"],
    pistas:["situacao","status","etapa","estagio"] },
  { campo:"nicho",          rotulo:"Nicho",
    exatas:["nicho","segmento","categoria","area","tipo"],
    pistas:["nicho","segmento","categoria"] },
  { campo:"obs",            rotulo:"Observação",
    exatas:["obs","observacao","observacoes","nota","notas","comentario"],
    pistas:["obs","observa","nota","anota","comentario","descricao","detalhe","sobre"] },
  { campo:"ultimo_contato", rotulo:"Último contato",
    exatas:["ultimo contato","data","data do contato"],
    pistas:["ultimo contato","data","quando"] }
];

/* Escolhe a coluna de cada campo dando preferência para o título
   que bate exatamente, e nunca usa a mesma coluna em dois campos. */
function adivinharColunas(cabecalhos){
  const titulos = cabecalhos.map(simplificar);
  const escolha = {};
  const usadas = new Set();

  const tentar = (campoInfo, modo) => {
    if(escolha[campoInfo.campo] >= 0) return;
    for(let i = 0; i < titulos.length; i++){
      if(usadas.has(i)) continue;
      const t = titulos[i];
      const bate = modo === "exata"
        ? campoInfo.exatas.some(p => t === simplificar(p))
        : campoInfo.pistas.some(p => t.includes(simplificar(p)));
      if(bate){ escolha[campoInfo.campo] = i; usadas.add(i); return; }
    }
  };

  CAMPOS_MARCA.forEach(c => { escolha[c.campo] = -1; });
  CAMPOS_MARCA.forEach(c => tentar(c, "exata"));
  CAMPOS_MARCA.forEach(c => tentar(c, "parecida"));

  /* Se a planilha não tiver coluna de nome, o @ do perfil vira o nome,
     que é como a marca é conhecida mesmo. Em último caso, a primeira coluna livre. */
  if(escolha.nome < 0){
    if(escolha.instagram >= 0) escolha.nome = escolha.instagram;
    else {
      for(let i = 0; i < titulos.length; i++){
        if(!usadas.has(i)){ escolha.nome = i; usadas.add(i); break; }
      }
    }
  }
  return escolha;
}

/* Aceita 2026-10-02 e 02/10/2026. Qualquer outra coisa vira vazio. */
function dataParaBanco(valor){
  const t = String(valor || "").trim();
  if(!t) return null;
  if(/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
  const br = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if(br){
    const ano = br[3].length === 2 ? "20" + br[3] : br[3];
    return ano + "-" + br[2].padStart(2,"0") + "-" + br[1].padStart(2,"0");
  }
  return null;
}

function arrumarSituacao(valor){
  const t = simplificar(valor);
  if(t.includes("client")) return "Cliente";
  if(t.includes("convers") || t.includes("negoc") || t.includes("andamento")) return "Conversando";
  if(t.includes("parad") || t.includes("perdid") || t.includes("sem retorno")) return "Parada";
  return "Lead";
}

function arrumarInstagram(valor){
  let t = String(valor || "").trim();
  if(!t) return "";
  t = t.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/+$/, "").split("?")[0];
  if(!t) return "";
  return t.startsWith("@") ? t : "@" + t;
}

function janelaImportar(linhas, nomeArquivo){
  const cabecalhos = linhas[0];
  const dados = linhas.slice(1);

  /* o painel chuta o de para das colunas */
  const escolha = adivinharColunas(cabecalhos);

  function opcoes(selecionado){
    return `<option value="-1">a planilha não tem</option>` +
      cabecalhos.map((h,i) => `<option value="${i}" ${selecionado === i ? "selected" : ""}>${seguro(h || ("coluna " + (i+1)))}</option>`).join("");
  }

  abrirJanela("Importar planilha", `
    <p class="porque">Li <b>${dados.length}</b> linha${dados.length === 1 ? "" : "s"} do arquivo ${seguro(nomeArquivo)}.
    Confira de onde vem cada informação e veja a prévia antes de importar.</p>

    <p id="resumoColunas" style="font-size:.84rem; line-height:1.6; margin:0 0 10px"></p>
    <button type="button" class="btn-mini" id="mudarColunas">Mudar de onde vem cada informação</button>

    <div class="campos" id="deParaCampos" hidden style="margin-top:12px">
      ${CAMPOS_MARCA.map(c => `
        <div class="campo">
          <label for="de-${c.campo}">${c.rotulo}${c.campo === "nome" ? " (obrigatório)" : ""}</label>
          <select id="de-${c.campo}" data-campo="${c.campo}">${opcoes(escolha[c.campo])}</select>
        </div>`).join("")}
    </div>

    <div class="campo" style="margin-top:4px">
      <label for="nichoPadrao">Nicho para todas as linhas desta planilha</label>
      <input id="nichoPadrao" list="listaNichosImportar" placeholder="ex: moda fitness">
      <datalist id="listaNichosImportar">
        ${[...new Set(NICHOS_SUGERIDOS.concat((estado.dados.marcas||[]).map(x => x.nicho).filter(Boolean)))]
          .map(n => `<option value="${seguro(n)}">`).join("")}
      </datalist>
      <small style="font-size:.72rem; color:var(--tinta-suave)">usado só nas linhas que não tiverem nicho na planilha</small>
    </div>

    <label class="item-check" style="margin-top:14px">
      <input type="checkbox" id="pularRepetidas" checked>
      <span><b>Pular quem já está na minha base</b><small>compara pelo e-mail, pelo @ do Instagram e pelo nome</small></span>
    </label>

    <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin:18px 0 8px">
      <h3 style="font-size:.86rem" id="tituloPrevia">Como vai entrar na sua base</h3>
      <div class="grupo-filtro">
        <button type="button" class="filtro" id="verMapeado" aria-pressed="true">Como vai entrar</button>
        <button type="button" class="filtro" id="verOriginal" aria-pressed="false">Planilha original</button>
      </div>
    </div>
    <p id="resumoPrevia" style="font-size:.78rem; color:var(--tinta-suave); margin:0 0 8px"></p>
    <div class="planilha-previa"><table id="previaImportacao"></table></div>

    <div class="acoes-janela">
      <button type="button" class="btn btn-simples" id="cancelar">Cancelar</button>
      <button type="button" class="btn btn-principal" id="confirmarImportar">Importar</button>
    </div>
  `, true);
  pegar("#janela").classList.add("enorme");

  function montarLinha(linha){
    const pega = (campo) => {
      const i = Number(pegar("#de-" + campo).value);
      return i >= 0 ? String(linha[i] || "").trim() : "";
    };
    const campoPadrao = pegar("#nichoPadrao");
    const padrao = campoPadrao ? campoPadrao.value.trim() : "";
    return {
      nome: pega("nome"),
      instagram: arrumarInstagram(pega("instagram")),
      email: pega("email").toLowerCase(),
      telefone: pega("telefone"),
      situacao: arrumarSituacao(pega("situacao")),
      nicho: pega("nicho") || padrao,
      obs: pega("obs"),
      ultimo_contato: dataParaBanco(pega("ultimo_contato"))
    };
  }

  /* diz o que vai acontecer com cada linha, antes de importar */
  function conferirLinhas(){
    const jaTem = { emails:new Set(), instas:new Set(), nomes:new Set() };
    (estado.dados.marcas || []).forEach(m => {
      if(m.email) jaTem.emails.add(simplificar(m.email));
      if(m.instagram) jaTem.instas.add(simplificar(m.instagram).replace("@",""));
      if(m.nome) jaTem.nomes.add(simplificar(m.nome));
    });
    return dados.map(linha => {
      const m = montarLinha(linha);
      let destino = "entra";
      if(!m.nome) destino = "sem nome";
      else {
        const e = simplificar(m.email), i = simplificar(m.instagram).replace("@",""), n = simplificar(m.nome);
        if((e && jaTem.emails.has(e)) || (i && jaTem.instas.has(i)) || jaTem.nomes.has(n)) destino = "já existe";
        else { if(e) jaTem.emails.add(e); if(i) jaTem.instas.add(i); jaTem.nomes.add(n); }
      }
      return { marca:m, destino:destino };
    });
  }

  let modo = "mapeado";

  function desenharPrevia(){
    const conferidas = conferirLinhas();
    const entram = conferidas.filter(c => c.destino === "entra").length;
    const repetidas = conferidas.filter(c => c.destino === "já existe").length;
    const semNome = conferidas.filter(c => c.destino === "sem nome").length;

    const partes = [entram + (entram === 1 ? " linha vai entrar" : " linhas vão entrar")];
    if(repetidas) partes.push(repetidas + (repetidas === 1 ? " já está na base" : " já estão na base"));
    if(semNome) partes.push(semNome + " sem nome de marca");
    pegar("#resumoPrevia").textContent = partes.join(", ") + ". Mostrando todas as " + dados.length + " linhas do arquivo.";

    if(modo === "original"){
      pegar("#tituloPrevia").textContent = "A sua planilha, do jeito que veio";
      pegar("#previaImportacao").innerHTML = `
        <thead><tr><th>#</th>${cabecalhos.map(h => `<th>${seguro(h)}</th>`).join("")}</tr></thead>
        <tbody>${dados.map((l,i) => `<tr><td style="color:var(--rosa-dourado)">${i+1}</td>${cabecalhos.map((h,c) => `<td>${seguro(l[c] || "")}</td>`).join("")}</tr>`).join("")}</tbody>`;
      return;
    }

    pegar("#tituloPrevia").textContent = "Como vai entrar na sua base";
    pegar("#previaImportacao").innerHTML = `
      <thead><tr><th>#</th><th>O que acontece</th>${CAMPOS_MARCA.map(c => `<th>${c.rotulo}</th>`).join("")}</tr></thead>
      <tbody>
        ${conferidas.map((c,i) => {
          const m = c.marca;
          const etiqueta = c.destino === "entra" ? `<span class="pilula p-cliente">entra</span>`
            : c.destino === "já existe" ? `<span class="pilula p-parada">já existe</span>`
            : `<span class="pilula p-atrasado">sem nome</span>`;
          return `<tr class="${c.destino === "entra" ? "" : "sumido"}">
            <td style="color:var(--rosa-dourado)">${i+1}</td>
            <td>${etiqueta}</td>
            <td>${seguro(m.nome)}</td>
            <td>${seguro(m.instagram)}</td>
            <td>${seguro(m.email)}</td>
            <td>${seguro(m.telefone)}</td>
            <td><span class="pilula p-${m.situacao.toLowerCase()}">${m.situacao}</span></td>
            <td>${m.nicho ? `<span class="pilula p-funil">${seguro(m.nicho)}</span>` : ""}</td>
            <td style="max-width:260px">${seguro(m.obs)}</td>
            <td>${dataBR(m.ultimo_contato)}</td>
          </tr>`;
        }).join("")}
      </tbody>`;
  }

  /* explica em português o que o painel entendeu da planilha */
  function escreverResumo(){
    const achados = [], faltando = [];
    CAMPOS_MARCA.forEach(c => {
      const i = Number(pegar("#de-" + c.campo).value);
      if(i >= 0) achados.push("<b>" + c.rotulo + "</b> vem da coluna " + seguro(cabecalhos[i] || ("número " + (i+1))));
      else faltando.push(c.rotulo.toLowerCase());
    });
    const semSituacao = faltando.includes("situação");
    const outros = faltando.filter(f => f !== "situação");

    let texto = "Entendi assim: " + achados.join(", ") + ".";
    if(outros.length){
      texto += " A sua planilha não tem " + outros.join(", ").replace(/, ([^,]*)$/, " nem $1") + ", e tudo bem, esses campos entram vazios.";
    }
    if(semSituacao) texto += " Como não há coluna de situação, todas entram como <b>Lead</b>.";
    pegar("#resumoColunas").innerHTML = texto;
  }

  escreverResumo();
  desenharPrevia();
  pegarTodos("#deParaCampos select").forEach(s => s.addEventListener("change", () => { escreverResumo(); desenharPrevia(); }));
  pegar("#nichoPadrao").addEventListener("input", desenharPrevia);
  pegar("#mudarColunas").addEventListener("click", () => {
    const area = pegar("#deParaCampos");
    area.hidden = !area.hidden;
    pegar("#mudarColunas").textContent = area.hidden
      ? "Mudar de onde vem cada informação"
      : "Pronto, esconder as colunas";
  });
  pegar("#verMapeado").addEventListener("click", () => {
    modo = "mapeado";
    pegar("#verMapeado").setAttribute("aria-pressed","true");
    pegar("#verOriginal").setAttribute("aria-pressed","false");
    desenharPrevia();
  });
  pegar("#verOriginal").addEventListener("click", () => {
    modo = "original";
    pegar("#verMapeado").setAttribute("aria-pressed","false");
    pegar("#verOriginal").setAttribute("aria-pressed","true");
    desenharPrevia();
  });
  pegar("#cancelar").addEventListener("click", fecharJanela);

  pegar("#confirmarImportar").addEventListener("click", async () => {
    const botao = pegar("#confirmarImportar");
    botao.disabled = true; botao.textContent = "Importando...";

    const pularRepetidas = pegar("#pularRepetidas").checked;
    const jaTem = { emails:new Set(), instas:new Set(), nomes:new Set() };
    (estado.dados.marcas || []).forEach(m => {
      if(m.email) jaTem.emails.add(simplificar(m.email));
      if(m.instagram) jaTem.instas.add(simplificar(m.instagram).replace("@",""));
      if(m.nome) jaTem.nomes.add(simplificar(m.nome));
    });

    const paraGravar = [];
    let semNome = 0, repetidas = 0;

    dados.forEach(linha => {
      const m = montarLinha(linha);
      if(!m.nome){ semNome++; return; }
      const chaveEmail = simplificar(m.email);
      const chaveInsta = simplificar(m.instagram).replace("@","");
      const chaveNome = simplificar(m.nome);
      const repetida =
        (chaveEmail && jaTem.emails.has(chaveEmail)) ||
        (chaveInsta && jaTem.instas.has(chaveInsta)) ||
        jaTem.nomes.has(chaveNome);
      if(pularRepetidas && repetida){ repetidas++; return; }
      if(chaveEmail) jaTem.emails.add(chaveEmail);
      if(chaveInsta) jaTem.instas.add(chaveInsta);
      jaTem.nomes.add(chaveNome);
      paraGravar.push(m);
    });

    let gravadas = 0, falharam = 0, ultimoErro = "";
    const colunasForaDoBanco = [];
    for(let i = 0; i < paraGravar.length; i += 40){
      const lote = paraGravar.slice(i, i + 40);
      try{
        const r = await gravarTolerante("marcas", lote);
        if(r.ok){
          gravadas += lote.length;
          r.deixadasDeFora.forEach(c => { if(!colunasForaDoBanco.includes(c)) colunasForaDoBanco.push(c); });
        } else {
          falharam += lote.length;
          ultimoErro = r.erro || "";
        }
      }catch(e){ falharam += lote.length; ultimoErro = e && e.message; }
    }

    fecharJanela();
    await carregarTudo(); desenhar();

    const partes = [gravadas + (gravadas === 1 ? " marca importada" : " marcas importadas")];
    if(repetidas) partes.push(repetidas + (repetidas === 1 ? " já estava na base" : " já estavam na base"));
    if(semNome)   partes.push(semNome + " sem nome, ignorada" + (semNome === 1 ? "" : "s"));
    if(falharam)  partes.push(falharam + (falharam === 1 ? " não entrou" : " não entraram"));
    let aviso = partes.join(", ") + ".";
    if(colunasForaDoBanco.length){
      aviso += " A coluna " + colunasForaDoBanco.join(" e ") + " ainda não existe no banco, então ficou vazia. Rode o banco.sql no Supabase.";
    }
    if(falharam && ultimoErro) aviso += " Motivo: " + ultimoErro;
    recado(aviso, falharam > 0);
  });
}

function formularioMarca(marca){
  const m = marca || {};
  abrirJanela(marca ? "Editar marca" : "Nova marca", `
    <form id="formMarca">
      <div class="campos">
        <div class="campo largo"><label for="m-nome">Marca</label><input id="m-nome" required value="${seguro(m.nome)}"></div>
        <div class="campo"><label for="m-insta">Instagram</label><input id="m-insta" placeholder="@marca" value="${seguro(m.instagram)}"></div>
        <div class="campo"><label for="m-email">E-mail</label><input id="m-email" type="email" value="${seguro(m.email)}"></div>
        <div class="campo"><label for="m-tel">Telefone</label><input id="m-tel" placeholder="41900000000" value="${seguro(m.telefone)}"></div>
        <div class="campo"><label for="m-situacao">Situação</label>
          <select id="m-situacao">${SITUACOES.map(s => `<option ${m.situacao === s ? "selected" : ""}>${s}</option>`).join("")}</select>
        </div>
        <div class="campo"><label for="m-nicho">Nicho</label>
          <input id="m-nicho" list="listaNichos" placeholder="moda fitness, suplementos..." value="${seguro(m.nicho)}">
          <datalist id="listaNichos">
            ${[...new Set(NICHOS_SUGERIDOS.concat((estado.dados.marcas||[]).map(x => x.nicho).filter(Boolean)))]
              .map(n => `<option value="${seguro(n)}">`).join("")}
          </datalist>
        </div>
        <div class="campo largo"><label for="m-obs">Observação</label><textarea id="m-obs">${seguro(m.obs)}</textarea></div>
        <div class="campo"><label for="m-contato">Último contato</label><input id="m-contato" type="date" value="${m.ultimo_contato ? String(m.ultimo_contato).slice(0,10) : ""}"></div>
      </div>
      <div class="acoes-janela">
        ${marca ? `<button type="button" class="btn btn-simples apagar" id="apagarMarca">Apagar</button>` : ""}
        <button type="button" class="btn btn-simples" id="cancelar">Cancelar</button>
        <button type="submit" class="btn btn-principal">Salvar</button>
      </div>
    </form>
  `);
  pegar("#cancelar").addEventListener("click", fecharJanela);
  if(marca){
    pegar("#apagarMarca").addEventListener("click", async () => {
      if(!confirm('Apagar a marca "' + m.nome + '"?')) return;
      if(await apagarLinha("marcas", m.id)){ fecharJanela(); recado("Marca apagada."); await carregarTudo(); desenhar(); }
    });
  }
  pegar("#formMarca").addEventListener("submit", async (e) => {
    e.preventDefault();
    const linha = {
      nome: pegar("#m-nome").value.trim(),
      instagram: pegar("#m-insta").value.trim(),
      email: pegar("#m-email").value.trim(),
      telefone: pegar("#m-tel").value.trim(),
      situacao: pegar("#m-situacao").value,
      nicho: pegar("#m-nicho").value.trim(),
      obs: pegar("#m-obs").value.trim(),
      ultimo_contato: pegar("#m-contato").value || null
    };
    if(!linha.nome){ recado("O nome da marca é obrigatório.", true); return; }
    if(await gravar("marcas", linha, m.id)){
      fecharJanela(); recado("Marca salva."); await carregarTudo(); desenhar();
    }
  });
}

/* ============================================================
   ABA: CONTEÚDO DA SEMANA
   Uma linha por canal, uma coluna por dia, de segunda a domingo.
   ============================================================ */
/* Transforma a hora que você escreveu em minutos, para dar para comparar.
   Aceita o jeito que você escreve: 9h, 19h, 20h30, 9:45, 07.15, ou só 14.
   Devolve null quando está vazio ou quando não dá para entender. */
function minutosDaHora(texto){
  const t = String(texto == null ? "" : texto).trim();
  if(!t) return null;
  const achou = t.match(/(\d{1,2})\s*(?:[h:.]\s*(\d{1,2}))?/);
  if(!achou) return null;
  const h = Number(achou[1]);
  const m = achou[2] ? Number(achou[2]) : 0;
  if(!(h >= 0 && h <= 23) || !(m >= 0 && m <= 59)) return null;
  return h * 60 + m;
}

/* Sete dias seguidos a partir de uma data.
   Normalmente começa na segunda da semana daquela data. Com
   "comecarNoDia", começa no próprio dia — é o que deixa as setas
   de dia andarem de um em um em vez de pular a semana inteira.
   O nome do dia sai da própria data, então continua certo mesmo
   quando a janela não começa na segunda. */
function diasDaSemana(referencia, comecarNoDia){
  const d = new Date(referencia);
  let recuo = d.getDay() - 1; if(recuo < 0) recuo = 6;
  if(comecarNoDia) recuo = 0;
  const inicio = new Date(d.getFullYear(), d.getMonth(), d.getDate() - recuo);
  const lista = [];
  for(let i = 0; i < 7; i++){
    const dia = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
    lista.push({
      iso: dia.getFullYear() + "-" + String(dia.getMonth()+1).padStart(2,"0") + "-" + String(dia.getDate()).padStart(2,"0"),
      nome: dia.toLocaleDateString("pt-BR", { weekday:"short" }).replace(".", ""),
      numero: dia.getDate()
    });
  }
  return lista;
}

function canalPor(id){ return CANAIS.find(c => c.id === id) || CANAIS[0]; }

function desenharConteudo(){
  const dias = diasDaSemana(estado.semana, true);
  const hoje = hojeISO();
  const todos = estado.dados.conteudos || [];

  const daSemana = todos.filter(c => {
    const dia = String(c.data || "").slice(0,10);
    const dentro = dia >= dias[0].iso && dia <= dias[6].iso;
    const filtroOk =
      estado.filtroConteudo === "Todos" ||
      (estado.filtroConteudo === "A fazer" && c.status !== "postado") ||
      (estado.filtroConteudo === "Postados" && c.status === "postado");
    return dentro && filtroOk;
  });

  const porCelula = {};
  daSemana.forEach(c => {
    const chave = c.canal + "|" + String(c.data).slice(0,10);
    (porCelula[chave] = porCelula[chave] || []).push(c);
  });

  /* dentro do dia, o mais cedo em cima. Quem ainda não tem horário
     marcado desce para o fim da lista. */
  Object.keys(porCelula).forEach(chave => {
    porCelula[chave].sort((a,b) => {
      const ha = minutosDaHora(a.hora), hb = minutosDaHora(b.hora);
      if(ha === null && hb === null) return String(a.criado_em || "").localeCompare(String(b.criado_em || ""));
      if(ha === null) return 1;
      if(hb === null) return -1;
      return ha - hb || String(a.criado_em || "").localeCompare(String(b.criado_em || ""));
    });
  });

  /* contas da semana. A meta saiu daqui a pedido: o que vale é o que já foi postado. */
  const planejados = daSemana.length;
  const postados = daSemana.filter(c => c.status === "postado").length;
  const doDia = todos.filter(c => String(c.data).slice(0,10) === hoje);
  const postadosHoje = doDia.filter(c => c.status === "postado").length;

  const intervalo = dias[0].numero + " a " + dias[6].numero + " de " +
    new Date(dias[6].iso + "T00:00:00").toLocaleDateString("pt-BR", { month:"long" });

  pegar("#acoesTopo").innerHTML = `<button class="btn btn-principal" id="novoConteudo">${ICONE.mais} Novo conteúdo</button>`;

  pegar("#area").innerHTML = `
    <div class="faixa-numeros tres">
      <div class="numero"><b>${planejados}</b><small>na semana</small></div>
      <div class="numero"><b>${postados}</b><small>já postados</small></div>
      <div class="numero"><b>${postadosHoje}</b><small>postados hoje</small></div>
    </div>

    <section class="cartao">
      <div class="cartao-topo">
        <div class="mes-topo">
          <button class="icone-btn" id="semanaAnterior" aria-label="Semana anterior">${ICONE.seta}</button>
          <button class="btn-mini passo-dia" id="diaAnterior" aria-label="Um dia para trás">&lsaquo; dia</button>
          <span class="mes-nome">${seguro(intervalo)}</span>
          <button class="btn-mini passo-dia" id="diaSeguinte" aria-label="Um dia para frente">dia &rsaquo;</button>
          <button class="icone-btn" id="semanaSeguinte" aria-label="Próxima semana" style="transform:rotate(180deg)">${ICONE.seta}</button>
          <button class="btn-mini" id="estaSemana">Esta semana</button>
        </div>
        <div class="grupo-filtro">
          ${["Todos","A fazer","Postados"].map(f => `<button class="filtro" data-fconteudo="${f}" aria-pressed="${estado.filtroConteudo === f}">${f}</button>`).join("")}
        </div>
      </div>

      <div class="rolagem">
        <div class="grade-semana">
          <div class="canto"></div>
          ${dias.map(d => `<div class="cabeca-dia ${d.iso === hoje ? "hoje" : ""}">${d.nome} ${d.numero}</div>`).join("")}

          ${CANAIS.map(canal => `
            <div class="nome-canal">
              <span class="pilula ${canal.cor}">${seguro(canal.curto)}</span>
            </div>
            ${dias.map(d => {
              const itens = porCelula[canal.id + "|" + d.iso] || [];
              return `
              <div class="celula ${d.iso === hoje ? "hoje" : ""}" data-canal="${canal.id}" data-dia="${d.iso}">
                <button class="mais-dia" data-novo="${canal.id}|${d.iso}" title="Adicionar neste dia">+</button>
                ${itens.map(i => `
                  <button class="chip ${i.status}" data-item="${seguro(i.id)}" title="${seguro(i.assunto)}${i.hora ? " · " + seguro(i.hora) : ""}">
                    <span class="chip-texto">${i.origem_id ? "&#8635; " : ""}${seguro(i.assunto)}</span>
                    ${i.hora ? `<span class="chip-hora">${seguro(i.hora)}</span>` : ""}
                  </button>`).join("")}
              </div>`;
            }).join("")}
          `).join("")}
        </div>
      </div>

      <div class="cartao-corpo legenda">
        ${ETAPAS.map(e => `<span><i class="ponto ${e}"></i>${e}</span>`).join("")}
        <span><i class="ponto">&#8635;</i>reciclado do TikTok</span>
      </div>
    </section>
  `;

  pegar("#novoConteudo").addEventListener("click", () => formularioConteudo(null, "tiktok", hoje));
  /* anda a partir de onde a janela está, sem voltar para a segunda */
  const andarConteudo = (quantos) => {
    const d = new Date(estado.semana); d.setDate(d.getDate() + quantos);
    estado.semana = d; desenharConteudo();
  };
  pegar("#semanaAnterior").addEventListener("click", () => andarConteudo(-7));
  pegar("#semanaSeguinte").addEventListener("click", () => andarConteudo(7));
  pegar("#diaAnterior").addEventListener("click", () => andarConteudo(-1));
  pegar("#diaSeguinte").addEventListener("click", () => andarConteudo(1));
  /* volta para a semana cheia, começando na segunda */
  pegar("#estaSemana").addEventListener("click", () => { estado.semana = inicioDaSemana(new Date()); desenharConteudo(); });
  pegarTodos("[data-fconteudo]").forEach(b => b.addEventListener("click", () => { estado.filtroConteudo = b.dataset.fconteudo; desenharConteudo(); }));

  pegarTodos("[data-novo]").forEach(b => b.addEventListener("click", (e) => {
    e.stopPropagation();
    const [canal, dia] = b.dataset.novo.split("|");
    formularioConteudo(null, canal, dia);
  }));
  pegarTodos(".celula").forEach(c => c.addEventListener("click", (e) => {
    if(e.target.closest("button")) return;
    formularioConteudo(null, c.dataset.canal, c.dataset.dia);
  }));
  pegarTodos("[data-item]").forEach(b => b.addEventListener("click", (e) => {
    e.stopPropagation();
    formularioConteudo(todos.find(c => String(c.id) === b.dataset.item));
  }));
}

function formularioConteudo(item, canalSugerido, diaSugerido){
  const c = item || {};
  const canal = c.canal || canalSugerido || "tiktok";
  const data = c.data ? String(c.data).slice(0,10) : (diaSugerido || hojeISO());
  /* conteúdo novo já entra como postado: quase sempre você anota depois de publicar */
  const etapa = c.status || "postado";
  const origem = c.origem_id ? (estado.dados.conteudos || []).find(x => String(x.id) === String(c.origem_id)) : null;

  abrirJanela(item ? "Editar conteúdo" : "Novo conteúdo", `
    <form id="formConteudo">
      ${origem ? `<p class="porque">Reciclado de: ${seguro(origem.assunto)} (${seguro(canalPor(origem.canal).nome)}, ${dataBR(origem.data)})</p>` : ""}
      <div class="campos">
        <div class="campo"><label for="t-canal">Canal</label>
          <select id="t-canal">${CANAIS.map(x => `<option value="${x.id}" ${canal === x.id ? "selected" : ""}>${x.nome}</option>`).join("")}</select>
        </div>
        <div class="campo"><label for="t-data">Dia</label><input id="t-data" type="date" value="${data}" required></div>
        <div class="campo largo"><label for="t-assunto">Assunto, o que é o vídeo</label><input id="t-assunto" required placeholder="Ex: review do sérum da marca X" value="${seguro(c.assunto)}"></div>
        <div class="campo"><label for="t-tipo">Tipo</label>
          <input id="t-tipo" list="listaTipos" placeholder="review, unboxing, rotina..." value="${seguro(c.tipo)}">
          <datalist id="listaTipos">${TIPOS_CONTEUDO.map(t => `<option value="${t}">`).join("")}</datalist>
        </div>
        <div class="campo"><label for="t-marca">Marca ou produto</label><input id="t-marca" value="${seguro(c.marca)}"></div>
        <div class="campo largo"><label for="t-descricao">Descrição, legenda ou roteiro</label><textarea id="t-descricao" placeholder="o que falar, os ganchos, a legenda que vai junto">${seguro(c.descricao)}</textarea></div>
        <div class="campo"><label for="t-status">Etapa</label>
          <select id="t-status">${ETAPAS.map(e => `<option ${etapa === e ? "selected" : ""}>${e}</option>`).join("")}</select>
        </div>
        <div class="campo"><label for="t-hora">Hora de postar</label><input id="t-hora" placeholder="19h" value="${seguro(c.hora)}"></div>
        <div class="campo largo"><label for="t-link">Link do post, depois de publicado</label><input id="t-link" placeholder="https://..." value="${seguro(c.link)}"></div>
      </div>
      <div class="acoes-janela">
        ${item ? `<button type="button" class="btn btn-simples apagar" id="apagarConteudo">Apagar</button>` : ""}
        ${item && canal === "tiktok" ? `<button type="button" class="btn btn-simples" id="reciclar">${ICONE.reciclar} Reciclar</button>` : ""}
        <button type="button" class="btn btn-simples" id="cancelar">Cancelar</button>
        <button type="submit" class="btn btn-principal">Salvar</button>
      </div>
    </form>
  `);

  pegar("#cancelar").addEventListener("click", fecharJanela);
  if(item){
    pegar("#apagarConteudo").addEventListener("click", async () => {
      if(!confirm('Apagar "' + c.assunto + '"?')) return;
      if(await apagarLinha("conteudos", c.id)){ fecharJanela(); recado("Conteúdo apagado."); await carregarTudo(); desenhar(); }
    });
    if(canal === "tiktok") pegar("#reciclar").addEventListener("click", () => janelaReciclar(c));
  }

  pegar("#formConteudo").addEventListener("submit", async (e) => {
    e.preventDefault();
    const linha = {
      canal: pegar("#t-canal").value,
      data: pegar("#t-data").value,
      assunto: pegar("#t-assunto").value.trim(),
      tipo: pegar("#t-tipo").value.trim(),
      marca: pegar("#t-marca").value.trim(),
      descricao: pegar("#t-descricao").value.trim(),
      status: pegar("#t-status").value,
      hora: pegar("#t-hora").value.trim(),
      link: pegar("#t-link").value.trim()
    };
    if(!linha.assunto || !linha.data){ recado("Escreva o assunto e escolha o dia.", true); return; }
    if(await gravar("conteudos", linha, c.id)){
      fecharJanela(); recado("Conteúdo salvo."); await carregarTudo(); desenhar();
    }
  });
}

/* Reciclar: cria o mesmo conteúdo nos outros canais, já marcado
   como vindo daquele vídeo do TikTok Shop. */
function janelaReciclar(original){
  const destinos = CANAIS.filter(c => !c.fonte && c.meta > 0);
  abrirJanela("Reciclar este vídeo", `
    <p class="porque">Vou criar uma cópia de "${seguro(original.assunto)}" nos canais que você escolher, já ligada a este vídeo.</p>
    <form id="formReciclar">
      <div class="campos">
        <div class="campo largo"><label>Para quais canais</label>
          ${destinos.map(d => `
            <label class="item-check" style="padding:6px 0">
              <input type="checkbox" value="${d.id}" checked>
              <span><b>${d.nome}</b></span>
            </label>`).join("")}
        </div>
        <div class="campo"><label for="r-data">Em qual dia</label><input id="r-data" type="date" value="${String(original.data).slice(0,10)}" required></div>
        <div class="campo"><label for="r-status">Começa como</label>
          <select id="r-status">${ETAPAS.map(e => `<option ${e === "editado" ? "selected" : ""}>${e}</option>`).join("")}</select>
        </div>
      </div>
      <div class="acoes-janela">
        <button type="button" class="btn btn-simples" id="cancelar">Cancelar</button>
        <button type="submit" class="btn btn-principal">Criar cópias</button>
      </div>
    </form>
  `);
  pegar("#cancelar").addEventListener("click", fecharJanela);
  pegar("#formReciclar").addEventListener("submit", async (e) => {
    e.preventDefault();
    const escolhidos = Array.from(document.querySelectorAll("#formReciclar input[type=checkbox]:checked")).map(i => i.value);
    if(!escolhidos.length){ recado("Escolha ao menos um canal.", true); return; }
    let criados = 0;
    for(const canal of escolhidos){
      const ok = await gravar("conteudos", {
        canal: canal,
        data: pegar("#r-data").value,
        assunto: original.assunto,
        tipo: original.tipo,
        marca: original.marca,
        descricao: original.descricao,
        status: pegar("#r-status").value,
        origem_id: original.id
      });
      if(ok) criados++;
    }
    fecharJanela();
    recado(criados === 1 ? "1 cópia criada." : criados + " cópias criadas.");
    await carregarTudo(); desenhar();
  });
}

/* ============================================================
   ABA: CUPONS E LINKS DE AFILIADA
   Pensada para uma coisa só: achar o cupom e copiar rápido.
   ============================================================ */

/* Copia um texto para a área de transferência e avisa na tela. */
async function copiar(texto, oque, cupom){
  if(!texto){ recado("Esse campo está vazio no cupom.", true); return; }
  let deu = false;
  try{
    await navigator.clipboard.writeText(texto);
    deu = true;
  }catch(e){
    /* navegador que não deixa copiar direto: usa um campo escondido */
    const campo = document.createElement("textarea");
    campo.value = texto;
    campo.style.position = "fixed"; campo.style.opacity = "0";
    document.body.appendChild(campo);
    campo.select();
    try{ deu = document.execCommand("copy"); }catch(e2){ deu = false; }
    campo.remove();
  }
  recado(deu ? oque + " copiado." : "Não consegui copiar. O texto é: " + texto, !deu);
  if(deu && cupom) contarCopia(cupom);
}

/* Conta quantas vezes você já usou cada cupom, para saber qual rende mais. */
async function contarCopia(cupom){
  const novas = numero(cupom.copias) + 1;
  cupom.copias = novas;
  const alvo = document.querySelector('[data-copias="' + cupom.id + '"]');
  if(alvo) alvo.textContent = novas === 1 ? "copiado 1 vez" : "copiado " + novas + " vezes";
  if(window.sb){
    try{ await window.sb.from("cupons").update({ copias: novas }).eq("id", cupom.id); }catch(e){}
  }
}

/* A mensagem pronta para mandar para alguém no zap ou no direct. */
function mensagemDoCupom(c){
  if(c.mensagem) return c.mensagem;
  let texto = "Oi! Se você for comprar na " + (c.marca || "marca") + ", usa o meu cupom " + (c.cupom || "");
  if(c.desconto) texto += " e ganha " + c.desconto;
  texto += ".";
  if(c.link) texto += " O link direto é " + c.link;
  return texto;
}

function situacaoValidade(c){
  if(!c.validade) return { classe:"", etiqueta:"sem prazo", vencido:false };
  const dias = diasEntre(String(c.validade).slice(0,10), hojeISO());
  if(dias < 0)  return { classe:"p-atrasado", etiqueta:"venceu em " + dataBR(c.validade), vencido:true };
  if(dias <= 7) return { classe:"p-perto", etiqueta: dias === 0 ? "vence hoje" : "vence em " + dias + " dia" + (dias === 1 ? "" : "s"), vencido:false };
  return { classe:"p-funil", etiqueta:"vale até " + dataBR(c.validade), vencido:false };
}

/* como cada tipo aparece escrito no cartão */
const NOME_DO_TIPO = { cupom:"cupom", vitrine:"achadinhos", produto:"produto", treino:"treino online", oculto:"fora da página" };

/* A MESMA ordem que a página de links usa, para o que você vê aqui
   ser exatamente o que a sua visitante vê lá. Primeiro o número que
   você escolheu com as setinhas, depois os favoritos, depois marca. */
function cuponsOrdenados(){
  return (estado.dados.cupons || []).slice().sort((a,b) =>
    (numero(a.ordem) - numero(b.ordem)) ||
    ((b.favorito ? 1 : 0) - (a.favorito ? 1 : 0)) ||
    String(a.marca || "").localeCompare(String(b.marca || ""))
  );
}

function cuponsFiltrados(){
  const busca = estado.buscaCupons.toLowerCase();
  return cuponsOrdenados().filter(c => {
    const combina = !busca ||
      String(c.marca||"").toLowerCase().includes(busca) ||
      String(c.cupom||"").toLowerCase().includes(busca) ||
      String(c.obs||"").toLowerCase().includes(busca);
    const v = situacaoValidade(c);
    const filtroOk =
      estado.filtroCupons === "Todos" ||
      (estado.filtroCupons === "Ativos" && c.ativo !== false && !v.vencido) ||
      (estado.filtroCupons === "Vencidos" && (v.vencido || c.ativo === false)) ||
      (estado.filtroCupons === "Favoritos" && c.favorito);
    /* o filtro de página: "Todas" mostra tudo, e quem está "nas duas"
       aparece tanto na UGC quanto na de pole */
    const p = String(c.pagina || "ugc").toLowerCase();
    const paginaOk =
      estado.filtroPaginaCupom === "Todas" ||
      p === "ambas" ||
      (estado.filtroPaginaCupom === "UGC" && p === "ugc") ||
      (estado.filtroPaginaCupom === "Pole" && p === "pole");
    return combina && filtroOk && paginaOk;
  });
}

/* Grava a ordem escolhida. Numera de 1 em diante, assim o zero
   continua querendo dizer "cupom novo, ainda sem lugar". */
async function salvarOrdemCupons(lista){
  let deuRuim = 0;
  for(let k = 0; k < lista.length; k++){
    if(numero(lista[k].ordem) !== k + 1){
      if(!(await gravar("cupons", { ordem: k + 1 }, lista[k].id))) deuRuim++;
    }
  }
  if(deuRuim) recado("Não consegui salvar a ordem. Tente de novo.", true);
  await carregarTudo();
  desenhar();
}

/* Sobe ou desce um cupom um lugar. direcao = -1 sobe, +1 desce.
   Troca de lugar com o vizinho DA LISTA QUE VOCÊ ESTÁ VENDO, então
   funciona igual com filtro ligado ou desligado. */
async function moverCupom(id, direcao){
  const todos = cuponsOrdenados();
  const vista = cuponsFiltrados();

  const iv = vista.findIndex(c => String(c.id) === String(id));
  const jv = iv + direcao;
  if(iv < 0 || jv < 0 || jv >= vista.length) return;

  const a = todos.findIndex(c => String(c.id) === String(vista[iv].id));
  const b = todos.findIndex(c => String(c.id) === String(vista[jv].id));
  if(a < 0 || b < 0) return;

  const guarda = todos[a];
  todos[a] = todos[b];
  todos[b] = guarda;

  await salvarOrdemCupons(todos);
}

/* ============================================================
   ABA: ROTINA DE TREINO
   Um quadradinho por dia, igual ao quadro da parede. Dentro de
   cada dia você escreve tudo o que fez, uma linha por treino.
   A semana é o padrão; o mês é para olhar para trás.
   ============================================================ */

/* As cores, e qual pílula do painel cada uma usa. */
const CORES_TREINO = [
  { id:"verde",   nome:"Verde",   classe:"p-treino" },
  { id:"rosa",    nome:"Rosa",    classe:"p-conteudo" },
  { id:"azul",    nome:"Azul",    classe:"p-editar" },
  { id:"amarelo", nome:"Amarelo", classe:"p-pendente" },
  { id:"roxo",    nome:"Roxo",    classe:"p-pessoal" },
  { id:"laranja", nome:"Laranja", classe:"p-estudo" }
];

/* Os seus tipos de treino, cada um sempre da mesma cor. Clicar no tipo
   pinta o treino e já escreve o nome para você; o texto continua seu,
   então dá para deixar "Flex de perna", "Pole - giros", "Cardio bike". */
const TIPOS_TREINO = [
  { nome:"Calistenia", cor:"verde" },
  { nome:"Pole",       cor:"roxo" },
  { nome:"Flex",       cor:"amarelo" },
  { nome:"Tay",        cor:"rosa" },
  { nome:"Cardio",     cor:"laranja" },
  { nome:"Outro",      cor:"azul" }
];

function classeDaCor(cor){
  const c = CORES_TREINO.find(x => x.id === cor);
  return c ? c.classe : CORES_TREINO[0].classe;
}

/* Quantos treinos e em quantos dias diferentes. */
function contasDeTreino(lista){
  const dias = new Set(lista.map(t => String(t.data).slice(0,10)));
  return { treinos: lista.length, dias: dias.size };
}

/* ------------------------------------------------------------
   O PLACAR DO ANO

   Quantos treinos de cada tipo, mês a mês, no ano inteiro. Serve
   para bater o olho e ver "esse mês eu fiz 5 de pole e só 2 de flex".

   O tipo do treino é guardado pela cor, então é por ela que a conta
   é feita. Treino de cor que não existe mais na lista cai em Outro,
   para nenhum treino sumir da contagem.
   ------------------------------------------------------------ */
const MESES_CURTOS = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];

function contagemDoAno(ano){
  const porNome = {};
  TIPOS_TREINO.forEach(t => {
    porNome[t.nome] = { nome:t.nome, cor:t.cor, meses:new Array(12).fill(0), total:0 };
  });

  (estado.dados.treinos || []).forEach(t => {
    const d = String(t.data || "").slice(0,10);
    if(Number(d.slice(0,4)) !== ano) return;
    const m = Number(d.slice(5,7)) - 1;
    if(m < 0 || m > 11) return;
    const tipo = TIPOS_TREINO.find(x => x.cor === t.cor);
    const linha = porNome[tipo ? tipo.nome : "Outro"];
    if(!linha) return;
    linha.meses[m]++;
    linha.total++;
  });

  return TIPOS_TREINO.map(t => porNome[t.nome]);
}

/* o quanto a casinha fica pintada, para a vista achar sozinha
   os meses cheios e os vazios */
function pesoDaConta(n){
  if(!n) return "";
  if(n <= 2) return "peso1";
  if(n <= 5) return "peso2";
  if(n <= 9) return "peso3";
  return "peso4";
}

function anosComTreino(){
  const anos = new Set([new Date().getFullYear()]);
  (estado.dados.treinos || []).forEach(t => {
    const a = Number(String(t.data || "").slice(0,4));
    if(a) anos.add(a);
  });
  return Array.from(anos).sort();
}

function placarDeTreino(){
  const ano = estado.anoTreino;
  const linhas = contagemDoAno(ano);
  const agora = new Date();
  const mesDeHoje = agora.getFullYear() === ano ? agora.getMonth() : -1;

  const totalAno = linhas.reduce((s,l) => s + l.total, 0);
  const totalMes = linhas.reduce((s,l) => s + (mesDeHoje >= 0 ? l.meses[mesDeHoje] : 0), 0);
  const porMes = (m) => linhas.reduce((s,l) => s + l.meses[m], 0);

  const anos = anosComTreino();
  const primeiro = anos[0], ultimo = anos[anos.length - 1];

  return `
    <section class="cartao">
      <div class="cartao-topo">
        <div class="mes-topo">
          <button class="icone-btn" id="anoTreinoAnterior" aria-label="Ano anterior"
                  ${ano <= primeiro ? "disabled" : ""}>${ICONE.seta}</button>
          <span class="mes-nome">Quanto você treinou em ${ano}</span>
          <button class="icone-btn" id="anoTreinoSeguinte" aria-label="Próximo ano"
                  style="transform:rotate(180deg)" ${ano >= ultimo ? "disabled" : ""}>${ICONE.seta}</button>
          <button class="btn-mini" id="esteAnoTreino">Este ano</button>
        </div>
        <div class="resumo-placar">
          <b>${totalAno}</b> no ano${mesDeHoje >= 0 ? ` · <b>${totalMes}</b> neste mês` : ""}
        </div>
      </div>

      <div class="cartao-corpo">
        <p class="dica-rolar">arraste para o lado para ver o ano todo</p>
        <div class="rolagem">
          <table class="placar-treino">
            <thead>
              <tr>
                <th class="col-tipo">tipo</th>
                ${MESES_CURTOS.map((m,i) => `<th class="${i === mesDeHoje ? "mes-de-hoje" : ""}">${m}</th>`).join("")}
                <th class="col-ano">ano</th>
              </tr>
            </thead>
            <tbody>
              ${linhas.map(l => `
                <tr>
                  <td class="col-tipo"><span class="pilula ${classeDaCor(l.cor)}">${seguro(l.nome)}</span></td>
                  ${l.meses.map((n,i) => `
                    <td class="${pesoDaConta(n)} ${i === mesDeHoje ? "mes-de-hoje" : ""}"
                        title="${seguro(l.nome)} em ${MESES_CURTOS[i]}: ${n}">${n || "·"}</td>`).join("")}
                  <td class="col-ano">${l.total}</td>
                </tr>`).join("")}
            </tbody>
            <tfoot>
              <tr>
                <td class="col-tipo">todos</td>
                ${MESES_CURTOS.map((m,i) => `<td class="${i === mesDeHoje ? "mes-de-hoje" : ""}">${porMes(i) || "·"}</td>`).join("")}
                <td class="col-ano">${totalAno}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p class="dica-fonte" style="margin:10px 0 0">
          Conta tudo que está anotado no calendário acima. Cada treino anotado vale um, então dois treinos no mesmo dia contam dois.
        </p>
      </div>
    </section>`;
}

function ligarPlacarTreino(){
  const anos = anosComTreino();
  const ir = (n) => { estado.anoTreino = n; desenharTreino(); };

  const atras = pegar("#anoTreinoAnterior");
  if(atras) atras.addEventListener("click", () => ir(estado.anoTreino - 1));
  const frente = pegar("#anoTreinoSeguinte");
  if(frente) frente.addEventListener("click", () => ir(estado.anoTreino + 1));
  const agora = pegar("#esteAnoTreino");
  if(agora) agora.addEventListener("click", () => ir(new Date().getFullYear()));
}

/* a legenda das cores, embaixo da grade */
function legendaTreino(){
  return `<div class="legenda-agenda">
    <span class="rotulo-legenda">cores</span>
    ${TIPOS_TREINO.map(t => `<span class="pilula ${classeDaCor(t.cor)}">${seguro(t.nome)}</span>`).join("")}
  </div>`;
}

function botoesDeVisaoTreino(){
  return `<div class="grupo-filtro">
    <button class="filtro" data-visaotreino="semana" aria-pressed="${estado.visaoTreino === "semana"}">semana</button>
    <button class="filtro" data-visaotreino="mes" aria-pressed="${estado.visaoTreino === "mes"}">mês</button>
  </div>`;
}

/* Os treinos de um dia, na ordem que você deixou arrastando. */
function treinosDoDia(iso){
  return (estado.dados.treinos || [])
    .filter(t => String(t.data || "").slice(0,10) === iso)
    .slice()
    .sort((a,b) =>
      (numero(a.ordem) - numero(b.ordem)) ||
      String(a.criado_em || "").localeCompare(String(b.criado_em || ""))
    );
}

/* Um dia da grade: o número, o botão de anotar e o que você fez. */
function celulaDeTreino(c, lista){
  return `<div class="dia ${c.fora ? "fora" : ""} ${c.hoje ? "hoje" : ""}" data-dia="${c.iso}">
    <span class="num">${c.rotulo}</span>
    <button class="mais-dia" data-novotreino="${c.iso}" title="Anotar treino neste dia">+</button>
    ${lista.map(t => `
      <button class="evento pilula tem-alca ${classeDaCor(t.cor)}" data-treino="${seguro(t.id)}" title="${seguro(t.o_que)}">
        <span class="texto-evento">${seguro(t.o_que)}${t.duracao ? " · " + seguro(t.duracao) : ""}</span>
        <span class="alca-copiar" data-alca="${seguro(t.id)}"
              title="Arraste por aqui para copiar este treino para outro dia">${ICONE.repetir}</span>
      </button>`).join("")}
  </div>`;
}

function ligarBotoesTreino(){
  pegarTodos("[data-visaotreino]").forEach(b => b.addEventListener("click", () => {
    estado.visaoTreino = b.dataset.visaotreino;
    desenharTreino();
  }));

  const novo = pegar("#novoTreino");
  if(novo) novo.addEventListener("click", () => formularioTreino());

  pegarTodos("[data-novotreino]").forEach(b => b.addEventListener("click", (e) => {
    e.stopPropagation();
    formularioTreino(null, b.dataset.novotreino);
  }));

  pegarTodos("[data-treino]").forEach(b => b.addEventListener("click", (e) => {
    e.stopPropagation();
    formularioTreino((estado.dados.treinos || []).find(t => String(t.id) === b.dataset.treino));
  }));

  ligarArrastarTreino();
  ligarPlacarTreino();
}

/* ------------------------------------------------------------
   ARRASTAR UM TREINO

   Dentro do dia, para trocar a ordem. Para outro dia, para mudar
   a data. Funciona igual ao Calendário: soltando em cima de outro
   treino, a metade de cima entra antes e a de baixo entra depois.

   No celular não funciona, porque arrastar com o dedo o navegador
   entende como rolar a tela. Lá você abre o treino e troca o dia.
   ------------------------------------------------------------ */
async function reordenarTreinoNoDia(id, iso, idAlvo, depois){
  const arrastado = (estado.dados.treinos || []).find(x => String(x.id) === String(id));
  if(!arrastado || !iso) return;

  const lista = treinosDoDia(iso).filter(x => String(x.id) !== String(id));

  let pos = lista.length;
  if(idAlvo){
    const i = lista.findIndex(x => String(x.id) === String(idAlvo));
    if(i >= 0) pos = depois ? i + 1 : i;
  }
  lista.splice(pos, 0, arrastado);

  const mudouDeDia = String(arrastado.data || "").slice(0,10) !== iso;
  let deuRuim = 0;

  for(let k = 0; k < lista.length; k++){
    const x = lista[k];
    const ehOArrastado = String(x.id) === String(id);
    if(numero(x.ordem) === k && !(ehOArrastado && mudouDeDia)) continue;
    const campos = { ordem: k };
    if(ehOArrastado) campos.data = iso;
    if(!(await gravar("treinos", campos, x.id))) deuRuim++;
  }

  if(deuRuim) recado("Não consegui salvar a ordem toda. Tente de novo.", true);
  else if(mudouDeDia) recado("Passei para " + dataBR(iso) + ".");

  await carregarTudo();
  desenhar();
}

/* Copia um treino para outro dia, no fim da lista daquele dia.
   O treino de origem não é tocado: o registro do que você já fez fica. */
async function copiarTreinoPara(id, iso){
  const velho = (estado.dados.treinos || []).find(x => String(x.id) === String(id));
  if(!velho || !iso) return;

  const copia = {
    data: iso,
    o_que: velho.o_que,
    cor: velho.cor,
    duracao: velho.duracao || "",
    nota: velho.nota || "",
    ordem: treinosDoDia(iso).length
  };
  if(!(await gravar("treinos", copia))){ recado("Não consegui copiar agora.", true); return; }

  recado("Copiado para " + dataBR(iso) + ".");
  await carregarTudo();
  desenhar();
}

function ligarArrastarTreino(){
  let arrastando = null;
  /* ligado quando o arrasto começou na alça ⟳: aí o treino é copiado,
     não movido. Marcado no mousedown porque, no dragstart, o navegador
     já não diz de qual pedaço do botão o arrasto saiu. */
  let copiando = false;

  const limparAlvos = () => pegarTodos(".dia.alvo").forEach(d => d.classList.remove("alvo"));

  pegarTodos(".grade-treino .alca-copiar").forEach(alca => {
    const marcar = () => { copiando = true; };
    alca.addEventListener("mousedown", marcar);
    alca.addEventListener("touchstart", marcar, { passive:true });
    /* a alça fica dentro do botão do treino: sem isto, clicar nela abriria a janela */
    alca.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      recado("Segure nesta setinha e arraste até o dia que você quer.");
    });
  });

  pegarTodos(".grade-treino .evento").forEach(ev => {
    const id = ev.dataset.treino || "";
    if(!id) return;
    ev.setAttribute("draggable", "true");
    ev.classList.add("arrastavel");
    ev.addEventListener("dragstart", (e) => {
      arrastando = id;
      ev.classList.add("arrastando");
      ev.classList.toggle("copiando", copiando);
      if(e.dataTransfer){
        e.dataTransfer.effectAllowed = copiando ? "copy" : "move";
        try{ e.dataTransfer.setData("text/plain", id); }catch(err){}
      }
    });
    ev.addEventListener("dragend", () => {
      arrastando = null;
      copiando = false;
      ev.classList.remove("arrastando", "copiando");
      limparAlvos();
    });
  });

  /* soltar em cima de outro treino muda a ordem dentro do dia */
  pegarTodos(".grade-treino .evento").forEach(alvo => {
    const idAlvo = alvo.dataset.treino || "";
    alvo.addEventListener("dragover", (e) => {
      if(!arrastando || arrastando === idAlvo) return;
      e.preventDefault();
      e.stopPropagation();
      const caixa = alvo.getBoundingClientRect();
      const embaixo = (e.clientY - caixa.top) > caixa.height / 2;
      alvo.classList.toggle("solta-depois", embaixo);
      alvo.classList.toggle("solta-antes", !embaixo);
    });
    alvo.addEventListener("dragleave", () => {
      alvo.classList.remove("solta-antes", "solta-depois");
    });
    alvo.addEventListener("drop", async (e) => {
      if(!arrastando || arrastando === idAlvo) return;
      e.preventDefault();
      e.stopPropagation();
      const depois = alvo.classList.contains("solta-depois");
      alvo.classList.remove("solta-antes", "solta-depois");
      limparAlvos();
      const id = arrastando;
      const ehCopia = copiando;
      arrastando = null;
      copiando = false;
      const cel = alvo.closest(".dia");
      if(!cel) return;
      /* veio pela alça: copia para o dia, sem mexer na ordem de ninguém */
      if(ehCopia) await copiarTreinoPara(id, cel.dataset.dia);
      else await reordenarTreinoNoDia(id, cel.dataset.dia, idAlvo, depois);
    });
  });

  /* soltar no vazio do dia: vai para o fim da lista daquele dia */
  pegarTodos(".grade-treino .dia").forEach(cel => {
    cel.addEventListener("dragover", (e) => {
      if(!arrastando) return;
      e.preventDefault();
      if(e.dataTransfer) e.dataTransfer.dropEffect = copiando ? "copy" : "move";
      cel.classList.toggle("alvo-copia", copiando);
      cel.classList.add("alvo");
    });
    cel.addEventListener("dragleave", () => cel.classList.remove("alvo", "alvo-copia"));
    cel.addEventListener("drop", async (e) => {
      e.preventDefault();
      limparAlvos();
      pegarTodos(".dia.alvo-copia").forEach(d => d.classList.remove("alvo-copia"));
      const id = arrastando || (e.dataTransfer ? e.dataTransfer.getData("text/plain") : "");
      const ehCopia = copiando;
      arrastando = null;
      copiando = false;
      if(!id || !cel.dataset.dia) return;
      if(ehCopia) await copiarTreinoPara(id, cel.dataset.dia);
      else await reordenarTreinoNoDia(id, cel.dataset.dia, "", false);
    });
  });
}

function desenharTreino(){
  /* enquanto a tabela não existir no Supabase, não adianta desenhar a grade */
  if(estado.faltando.some(f => String(f).includes("treinos"))){
    pegar("#acoesTopo").innerHTML = "";
    pegar("#area").innerHTML = `
      <div class="recado">
        <p style="margin:0 0 6px"><b>Falta criar a tabela dos treinos.</b></p>
        <p style="margin:0">Abra o Supabase, vá em <b>SQL Editor</b>, <b>New query</b>, cole o arquivo
        <b>treinos.sql</b> que está na raiz do site e clique em <b>Run</b>. Depois recarregue esta página.</p>
      </div>`;
    return;
  }
  if(estado.visaoTreino === "mes") desenharMesTreino();
  else desenharSemanaTreino();
}

function desenharSemanaTreino(){
  const dias = diasDaSemana(estado.semanaTreino, true);
  const hoje = hojeISO();
  const todos = estado.dados.treinos || [];

  const daSemana = todos.filter(t => {
    const dia = String(t.data || "").slice(0,10);
    return dia >= dias[0].iso && dia <= dias[6].iso;
  });

  const contas = contasDeTreino(daSemana);
  const intervalo = dias[0].numero + " a " + dias[6].numero + " de " +
    new Date(dias[6].iso + "T00:00:00").toLocaleDateString("pt-BR", { month:"long" });

  pegar("#acoesTopo").innerHTML = `<button class="btn btn-principal" id="novoTreino">${ICONE.mais} Novo treino</button>`;

  pegar("#area").innerHTML = `
    <div class="faixa-numeros" style="grid-template-columns:repeat(2,1fr)">
      <div class="numero"><b>${contas.treinos}</b><small>treinos na semana</small></div>
      <div class="numero"><b>${contas.dias} de 7</b><small>dias que você treinou</small></div>
    </div>

    <section class="cartao">
      <div class="cartao-topo">
        <div class="mes-topo">
          <button class="icone-btn" id="semanaTreinoAnterior" aria-label="Semana anterior">${ICONE.seta}</button>
          <button class="btn-mini passo-dia" id="diaTreinoAnterior" aria-label="Um dia para trás">&lsaquo; dia</button>
          <span class="mes-nome">${seguro(intervalo)}</span>
          <button class="btn-mini passo-dia" id="diaTreinoSeguinte" aria-label="Um dia para frente">dia &rsaquo;</button>
          <button class="icone-btn" id="semanaTreinoSeguinte" aria-label="Próxima semana" style="transform:rotate(180deg)">${ICONE.seta}</button>
          <button class="btn-mini" id="estaSemanaTreino">Esta semana</button>
        </div>
        ${botoesDeVisaoTreino()}
      </div>

      <div class="cartao-corpo">
        <div class="rolagem rolagem-grade">
          <div class="grade grade-treino">
            ${dias.map(d => `<div class="cabeca">${seguro(d.nome)}</div>`).join("")}
            ${dias.map(d => celulaDeTreino(
                { iso:d.iso, rotulo:d.numero, fora:false, hoje:d.iso === hoje },
                treinosDoDia(d.iso)
              )).join("")}
          </div>
        </div>
        ${legendaTreino()}
      </div>
    </section>

    ${placarDeTreino()}`;

  /* anda a partir de onde a janela está, sem voltar para a segunda */
  const andarTreino = (quantos) => {
    const d = new Date(estado.semanaTreino); d.setDate(d.getDate() + quantos);
    estado.semanaTreino = d; desenharTreino();
  };
  pegar("#semanaTreinoAnterior").addEventListener("click", () => andarTreino(-7));
  pegar("#semanaTreinoSeguinte").addEventListener("click", () => andarTreino(7));
  pegar("#diaTreinoAnterior").addEventListener("click", () => andarTreino(-1));
  pegar("#diaTreinoSeguinte").addEventListener("click", () => andarTreino(1));
  /* volta para a semana cheia, começando na segunda */
  pegar("#estaSemanaTreino").addEventListener("click", () => {
    estado.semanaTreino = inicioDaSemana(new Date()); desenharTreino();
  });
  ligarBotoesTreino();
}

function desenharMesTreino(){
  const base = new Date(estado.mesTreino.getFullYear(), estado.mesTreino.getMonth(), 1);
  const ano = base.getFullYear(), mes = base.getMonth();
  const hoje = hojeISO();
  const todos = estado.dados.treinos || [];

  const doMes = todos.filter(t => {
    const d = String(t.data || "").slice(0,10);
    return Number(d.slice(0,4)) === ano && Number(d.slice(5,7)) === mes + 1;
  });

  /* a grade começa na segunda-feira, igual à do Calendário */
  const primeiro = new Date(ano, mes, 1);
  let recuo = primeiro.getDay() - 1; if(recuo < 0) recuo = 6;
  const inicio = new Date(ano, mes, 1 - recuo);

  const celulas = [];
  for(let i = 0; i < 42; i++){
    const d = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
    const iso = d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
    celulas.push({ iso, rotulo: d.getDate(), fora: d.getMonth() !== mes, hoje: iso === hoje });
  }

  const contas = contasDeTreino(doMes);
  const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  const nomeMes = base.toLocaleDateString("pt-BR", { month:"long", year:"numeric" });

  pegar("#acoesTopo").innerHTML = `<button class="btn btn-principal" id="novoTreino">${ICONE.mais} Novo treino</button>`;

  pegar("#area").innerHTML = `
    <div class="faixa-numeros" style="grid-template-columns:repeat(2,1fr)">
      <div class="numero"><b>${contas.treinos}</b><small>treinos no mês</small></div>
      <div class="numero"><b>${contas.dias} de ${diasNoMes}</b><small>dias que você treinou</small></div>
    </div>

    <section class="cartao">
      <div class="cartao-topo">
        <div class="mes-topo">
          <button class="icone-btn" id="mesTreinoAnterior" aria-label="Mês anterior">${ICONE.seta}</button>
          <span class="mes-nome">${seguro(nomeMes)}</span>
          <button class="icone-btn" id="mesTreinoSeguinte" aria-label="Próximo mês" style="transform:rotate(180deg)">${ICONE.seta}</button>
          <button class="btn-mini" id="esteMesTreino">Este mês</button>
        </div>
        ${botoesDeVisaoTreino()}
      </div>

      <div class="cartao-corpo">
        <p class="dica-rolar">arraste para o lado para ver o mês todo</p>
        <div class="rolagem rolagem-grade">
          <div class="grade grade-treino">
            ${["seg","ter","qua","qui","sex","sáb","dom"].map(d => `<div class="cabeca">${d}</div>`).join("")}
            ${celulas.map(c => celulaDeTreino(c, treinosDoDia(c.iso))).join("")}
          </div>
        </div>
        ${legendaTreino()}
      </div>
    </section>

    ${placarDeTreino()}`;

  pegar("#mesTreinoAnterior").addEventListener("click", () => {
    estado.mesTreino = new Date(ano, mes - 1, 1); desenharTreino();
  });
  pegar("#mesTreinoSeguinte").addEventListener("click", () => {
    estado.mesTreino = new Date(ano, mes + 1, 1); desenharTreino();
  });
  pegar("#esteMesTreino").addEventListener("click", () => {
    estado.mesTreino = new Date(); desenharTreino();
  });
  ligarBotoesTreino();
}

function formularioTreino(item, diaSugerido){
  const t = item || {};
  const data = t.data ? String(t.data).slice(0,10) : (diaSugerido || hojeISO());
  const cor = t.cor || CORES_TREINO[0].id;

  abrirJanela(item ? "Editar treino" : "Novo treino", `
    <form id="formTreino">
      <div class="campos">
        <div class="campo largo"><label for="tr-oque">O que você fez</label>
          <input id="tr-oque" required placeholder="Ex: Flex de perna" value="${seguro(t.o_que)}">
        </div>
        <div class="campo largo"><label>Tipo de treino</label>
          <input type="hidden" id="tr-cor" value="${seguro(cor)}">
          <div class="escolher-cor">
            ${TIPOS_TREINO.map(t2 => `
              <button type="button" class="pilula ${classeDaCor(t2.cor)} opcao-cor" data-cor="${t2.cor}"
                      data-nome="${seguro(t2.nome)}" aria-pressed="${cor === t2.cor}">${seguro(t2.nome)}</button>`).join("")}
          </div>
        </div>
        <div class="campo"><label for="tr-data">Dia</label><input id="tr-data" type="date" value="${data}" required></div>
        <div class="campo"><label for="tr-duracao">Quanto tempo</label><input id="tr-duracao" placeholder="40 min" value="${seguro(t.duracao)}"></div>
        <div class="campo largo"><label for="tr-nota">Observação</label>
          <textarea id="tr-nota" placeholder="como você se sentiu, o que evoluiu, o que doeu">${seguro(t.nota)}</textarea>
        </div>
      </div>
      <div class="acoes-janela">
        ${item ? `<button type="button" class="btn btn-simples apagar" id="apagarTreino">Apagar</button>` : ""}
        ${item ? `<button type="button" class="btn btn-simples" id="repetirTreino">${ICONE.copiar || ""} Repetir</button>` : ""}
        <button type="button" class="btn btn-simples" id="cancelarTreino">Cancelar</button>
        <button type="submit" class="btn btn-principal">Salvar</button>
      </div>
    </form>
  `);

  pegar("#cancelarTreino").addEventListener("click", fecharJanela);

  /* escolher o tipo: pinta o treino e, se o campo ainda estiver vazio,
     já escreve o nome do tipo e deixa o cursor lá para você completar */
  pegarTodos(".opcao-cor").forEach(b => b.addEventListener("click", () => {
    pegar("#tr-cor").value = b.dataset.cor;
    pegarTodos(".opcao-cor").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    const campo = pegar("#tr-oque");
    if(campo && !campo.value.trim()){
      campo.value = b.dataset.nome;
      campo.focus();
      campo.setSelectionRange(campo.value.length, campo.value.length);
    }
  }));

  if(item){
    pegar("#apagarTreino").addEventListener("click", async () => {
      if(!confirm('Apagar "' + t.o_que + '"?')) return;
      if(await apagarLinha("treinos", t.id)){ fecharJanela(); recado("Treino apagado."); await carregarTudo(); desenhar(); }
    });
    pegar("#repetirTreino").addEventListener("click", () => janelaRepetirTreino(t));
  }

  pegar("#formTreino").addEventListener("submit", async (e) => {
    e.preventDefault();
    const linha = {
      data: pegar("#tr-data").value,
      o_que: pegar("#tr-oque").value.trim(),
      cor: pegar("#tr-cor").value,
      duracao: pegar("#tr-duracao").value.trim(),
      nota: pegar("#tr-nota").value.trim()
    };
    if(!linha.o_que || !linha.data){ recado("Escreva o que você fez e escolha o dia.", true); return; }
    if(await gravar("treinos", linha, t.id)){
      fecharJanela(); recado("Treino salvo."); await carregarTudo(); desenhar();
    }
  });
}

/* ------------------------------------------------------------
   REPETIR UM TREINO EM OUTROS DIAS

   Você refaz o mesmo treino semana após semana. Em vez de escrever
   tudo de novo, escolhe os dias e o painel cria uma cópia em cada
   um, com o mesmo nome, tipo, tempo e observação.

   É cópia, não é mudança de dia: o treino antigo continua onde
   estava, então o registro do que você já fez não se perde. É por
   isso que arrastar não servia aqui.
   ------------------------------------------------------------ */
function janelaRepetirTreino(t){
  const base = String(t.data || "").slice(0,10) || hojeISO();
  let escolhidos = [];

  const maisSemanas = (n) => {
    const d = new Date(base + "T00:00:00");
    d.setDate(d.getDate() + 7 * n);
    return paraISO(d);
  };
  const diaDaSemanaDe = (iso) => NOME_DO_DIA[new Date(iso + "T00:00:00").getDay()];

  abrirJanela('Repetir "' + t.o_que + '"', `
    <div class="campos">
      <div class="campo largo">
        <label>Nas próximas semanas</label>
        <div class="escolher-cor" id="semanasRepetir">
          ${[1,2,3,4,5,6].map(n => {
            const iso = maisSemanas(n);
            return `<button type="button" class="pilula ${classeDaCor(t.cor)} opcao-cor opcao-dia"
                            data-dia="${iso}" aria-pressed="false">${diaDaSemanaDe(iso).slice(0,3)} ${dataBR(iso).slice(0,5)}</button>`;
          }).join("")}
        </div>
        <p class="dica-fonte" style="margin:8px 0 0">
          Sempre ${diaDaSemanaDe(base).toLowerCase()}, igual ao dia de hoje deste treino. Pode marcar quantos quiser.
        </p>
      </div>

      <div class="campo"><label for="rp-outro">Ou um dia qualquer</label>
        <input id="rp-outro" type="date">
      </div>
      <div class="campo campo-botao">
        <button type="button" class="btn btn-simples" id="rp-juntar">Juntar este dia</button>
      </div>

      <div class="campo largo">
        <label>Vai copiar para</label>
        <div id="rp-lista" class="lista-repetir"></div>
      </div>
    </div>
    <div class="acoes-janela">
      <button type="button" class="btn btn-simples" id="rp-cancelar">Cancelar</button>
      <button type="button" class="btn btn-principal" id="rp-ok">Duplicar</button>
    </div>
  `);

  const lista = pegar("#rp-lista");

  function mostrarLista(){
    escolhidos.sort();
    lista.innerHTML = escolhidos.length
      ? escolhidos.map(iso => `
          <span class="dia-escolhido">
            ${diaDaSemanaDe(iso)}, ${dataBR(iso)}
            <button type="button" class="tirar-dia" data-tirar="${iso}" aria-label="Tirar este dia">&times;</button>
          </span>`).join("")
      : `<p class="dica-fonte" style="margin:0">Nenhum dia escolhido ainda.</p>`;

    pegarTodos("[data-tirar]").forEach(b => b.addEventListener("click", () => {
      escolhidos = escolhidos.filter(x => x !== b.dataset.tirar);
      pegarTodos(".opcao-dia").forEach(p => p.setAttribute("aria-pressed", String(escolhidos.includes(p.dataset.dia))));
      mostrarLista();
    }));
  }

  function juntar(iso){
    if(!iso) return;
    if(iso === base){ recado("Esse é o dia do treino que você já tem.", true); return; }
    if(!escolhidos.includes(iso)) escolhidos.push(iso);
    mostrarLista();
  }

  mostrarLista();

  pegarTodos(".opcao-dia").forEach(b => b.addEventListener("click", () => {
    const iso = b.dataset.dia;
    if(escolhidos.includes(iso)) escolhidos = escolhidos.filter(x => x !== iso);
    else escolhidos.push(iso);
    b.setAttribute("aria-pressed", String(escolhidos.includes(iso)));
    mostrarLista();
  }));

  pegar("#rp-juntar").addEventListener("click", () => {
    const campo = pegar("#rp-outro");
    juntar(campo.value);
    campo.value = "";
  });

  pegar("#rp-cancelar").addEventListener("click", fecharJanela);

  pegar("#rp-ok").addEventListener("click", async () => {
    if(!escolhidos.length){ recado("Escolha pelo menos um dia.", true); return; }

    const botao = pegar("#rp-ok");
    botao.disabled = true;
    botao.textContent = "Copiando...";

    let feitas = 0;
    for(const iso of escolhidos){
      const copia = {
        data: iso,
        o_que: t.o_que,
        cor: t.cor,
        duracao: t.duracao || "",
        nota: t.nota || "",
        ordem: treinosDoDia(iso).length
      };
      if(await gravar("treinos", copia)) feitas++;
    }

    fecharJanela();
    recado(feitas === 1 ? "Treino copiado para 1 dia." : "Treino copiado para " + feitas + " dias.");
    await carregarTudo();
    desenhar();
  });
}

function desenharCupons(){
  const todos = estado.dados.cupons || [];
  const lista = cuponsFiltrados();

  const ativos = todos.filter(c => c.ativo !== false && !situacaoValidade(c).vencido).length;
  const vencendo = todos.filter(c => {
    if(!c.validade || c.ativo === false) return false;
    const d = diasEntre(String(c.validade).slice(0,10), hojeISO());
    return d >= 0 && d <= 7;
  }).length;
  const copiasTotais = todos.reduce((s,c) => s + numero(c.copias), 0);

  pegar("#acoesTopo").innerHTML = `<button class="btn btn-principal" id="novoCupom">${ICONE.mais} Novo cupom</button>`;

  pegar("#area").innerHTML = `
    <div class="faixa-numeros quatro">
      <div class="numero"><b>${todos.length}</b><small>cupons guardados</small></div>
      <div class="numero"><b>${ativos}</b><small>valendo agora</small></div>
      <div class="numero"><b>${vencendo}</b><small>vencem em 7 dias</small></div>
      <div class="numero"><b>${copiasTotais}</b><small>vezes que você copiou</small></div>
    </div>

    <section class="cartao">
      <div class="cartao-topo">
        <div class="busca">${ICONE.lupa}<input id="buscaCupons" placeholder="buscar marca ou código" value="${seguro(estado.buscaCupons)}"></div>
        <div class="grupo-filtro">
          ${["Todos","Ativos","Vencidos","Favoritos"].map(f => `<button class="filtro" data-fcupom="${f}" aria-pressed="${estado.filtroCupons === f}">${f}</button>`).join("")}
          <span class="separa-filtro"></span>
          ${["Todas","UGC","Pole"].map(f => `<button class="filtro" data-fpagina="${f}" aria-pressed="${estado.filtroPaginaCupom === f}">${f}</button>`).join("")}
        </div>
      </div>
      <div class="cartao-corpo">
        ${lista.length ? `
        <div class="grid-cupons">
          ${lista.map((c, i) => {
            const v = situacaoValidade(c);
            const morto = v.vencido || c.ativo === false;
            return `
            <article class="cupom ${c.favorito ? "destacado" : ""} ${morto ? "vencido" : ""}">
              <div class="ordem-cupom">
                <b class="posicao">${i + 1}</b>
                <button class="icone-btn subir" data-ordem="${seguro(c.id)}" title="Subir um lugar" ${i === 0 ? "disabled" : ""}>${ICONE.subir}</button>
                <button class="icone-btn descer" data-ordem="${seguro(c.id)}" title="Descer um lugar" ${i === lista.length - 1 ? "disabled" : ""}>${ICONE.descer}</button>
              </div>
              <header class="cupom-topo">
                <div>
                  <b>${seguro(c.marca)}</b>
                  ${c.desconto ? `<small>${seguro(c.desconto)}</small>` : `<small>sem desconto anotado</small>`}
                </div>
                <button class="estrela-cupom" data-estrela="${seguro(c.id)}" title="Deixar no topo" style="border:0;background:none;font-size:1.1rem;color:${c.favorito ? "var(--rosa)" : "var(--rosa-dourado)"}">${c.favorito ? "★" : "☆"}</button>
              </header>

              <button class="codigo" data-cod="${seguro(c.id)}" title="Clique para copiar o código">${seguro(c.cupom) || "sem código"}</button>

              <div class="cupom-acoes">
                <button class="btn btn-simples" data-link="${seguro(c.id)}">${ICONE.link} Link</button>
                <button class="btn btn-simples" data-msg="${seguro(c.id)}">${ICONE.copiar} Mensagem</button>
              </div>

              ${c.obs ? `<p class="cupom-obs">${seguro(c.obs)}</p>` : ""}

              <footer class="cupom-rodape">
                <span class="pilula p-funil">${seguro(NOME_DO_TIPO[String(c.tipo || "cupom").toLowerCase()] || "cupom")}</span>
                <span class="pilula ${v.classe}">${v.etiqueta}</span>
                <span data-copias="${seguro(c.id)}">${numero(c.copias) === 1 ? "copiado 1 vez" : "copiado " + numero(c.copias) + " vezes"}</span>
                <button class="icone-btn" data-editar="${seguro(c.id)}" title="Editar">${ICONE.lapis}</button>
              </footer>
            </article>`;
          }).join("")}
        </div>` : `<p class="recado">${todos.length ? "Nenhum cupom com esse filtro." : "Nenhum cupom guardado ainda. Clique em Novo cupom e comece pela marca que você mais divulga."}</p>`}
      </div>
    </section>
  `;

  const campoBusca = pegar("#buscaCupons");
  campoBusca.addEventListener("input", () => {
    estado.buscaCupons = campoBusca.value;
    desenharCupons();
    const novo = pegar("#buscaCupons");
    novo.focus(); novo.setSelectionRange(novo.value.length, novo.value.length);
  });
  pegarTodos(".ordem-cupom .subir").forEach(b => b.addEventListener("click", () => moverCupom(b.dataset.ordem, -1)));
  pegarTodos(".ordem-cupom .descer").forEach(b => b.addEventListener("click", () => moverCupom(b.dataset.ordem, +1)));
  pegarTodos("[data-fcupom]").forEach(b => b.addEventListener("click", () => { estado.filtroCupons = b.dataset.fcupom; desenharCupons(); }));
  pegarTodos("[data-fpagina]").forEach(b => b.addEventListener("click", () => { estado.filtroPaginaCupom = b.dataset.fpagina; desenharCupons(); }));
  pegar("#novoCupom").addEventListener("click", () => formularioCupom(null));

  const acha = (id) => todos.find(c => String(c.id) === id);

  pegarTodos("[data-cod]").forEach(b => b.addEventListener("click", () => {
    const c = acha(b.dataset.cod); if(c) copiar(c.cupom, "Código", c);
  }));
  pegarTodos("[data-link]").forEach(b => b.addEventListener("click", () => {
    const c = acha(b.dataset.link); if(c) copiar(c.link, "Link", c);
  }));
  pegarTodos("[data-msg]").forEach(b => b.addEventListener("click", () => {
    const c = acha(b.dataset.msg); if(c) copiar(mensagemDoCupom(c), "Mensagem", c);
  }));
  pegarTodos("[data-editar]").forEach(b => b.addEventListener("click", () => formularioCupom(acha(b.dataset.editar))));
  pegarTodos("[data-estrela]").forEach(b => b.addEventListener("click", async () => {
    const c = acha(b.dataset.estrela); if(!c) return;
    if(await gravar("cupons", { favorito: !c.favorito }, c.id)){ await carregarTudo(); desenhar(); }
  }));
}

/* Manda uma imagem para o Supabase e devolve o endereço público
   dela. O nome ganha a hora na frente, para você poder subir duas
   fotos com o mesmo nome sem uma apagar a outra. */
async function enviarImagem(arquivo){
  if(!window.sb){ recado("Sem conexão com o banco.", true); return ""; }
  if(arquivo.size > 5 * 1024 * 1024){
    recado("Essa imagem tem mais de 5 MB. Escolha uma menor.", true);
    return "";
  }
  const limpo = String(arquivo.name || "imagem.png")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "");
  const caminho = Date.now() + "-" + limpo;
  try{
    const { error } = await window.sb.storage.from("imagens")
      .upload(caminho, arquivo, { upsert:true, contentType: arquivo.type || "image/png" });
    if(error){
      recado("Não consegui enviar a imagem: " + error.message +
             ". Se falar em bucket, rode o imagens-dos-botoes.sql no Supabase.", true);
      return "";
    }
    const { data } = window.sb.storage.from("imagens").getPublicUrl(caminho);
    return (data && data.publicUrl) || "";
  }catch(e){
    recado("Não consegui enviar a imagem agora.", true);
    return "";
  }
}

function formularioCupom(cupom){
  const c = cupom || {};
  let logoEscolhida = c.logo || "";
  /* "tipo" decide em que bloco da página de links o botão entra.
     Quem foi cadastrado antes deste campo existir entra como cupom. */
  const tipoAtual = String(c.tipo || "cupom").toLowerCase();
  /* em qual das duas páginas de links este botão aparece.
     Quem foi cadastrado antes deste campo existir fica na de UGC. */
  const paginaAtual = String(c.pagina || "ugc").toLowerCase();
  abrirJanela(cupom ? "Editar cupom" : "Novo cupom", `
    <form id="formCupom">
      <div class="campos">
        <div class="campo"><label for="p-marca">Marca</label><input id="p-marca" required value="${seguro(c.marca)}"></div>
        <div class="campo"><label for="p-pagina">Em qual página de links</label>
          <select id="p-pagina">
            <option value="ugc" ${paginaAtual === "ugc" ? "selected" : ""}>UGC (emycracco.com.br)</option>
            <option value="pole" ${paginaAtual === "pole" ? "selected" : ""}>Pole (emycracco.com.br/pole)</option>
            <option value="ambas" ${paginaAtual === "ambas" ? "selected" : ""}>Nas duas</option>
          </select>
        </div>
        <div class="campo"><label for="p-tipo">Onde aparece na página de links</label>
          <select id="p-tipo">
            <option value="cupom" ${tipoAtual === "cupom" ? "selected" : ""}>Meus cupons</option>
            <option value="vitrine" ${tipoAtual === "vitrine" ? "selected" : ""}>Meus achadinhos (Shopee, Mercado Livre)</option>
            <option value="produto" ${tipoAtual === "produto" ? "selected" : ""}>O que eu uso (paralelas, argolas)</option>
            <option value="treino" ${tipoAtual === "treino" ? "selected" : ""}>Onde eu treino (Queima Diária, Flex Queen)</option>
            <option value="oculto" ${tipoAtual === "oculto" ? "selected" : ""}>Não mostrar na página</option>
          </select>
        </div>
        <div class="campo"><label for="p-cupom">Código do cupom</label><input id="p-cupom" placeholder="EMY10" value="${seguro(c.cupom)}"></div>
        <div class="campo"><label for="p-desconto">Desconto</label><input id="p-desconto" placeholder="10% de desconto" value="${seguro(c.desconto)}"></div>
        <div class="campo"><label for="p-validade">Vale até</label><input id="p-validade" type="date" value="${c.validade ? String(c.validade).slice(0,10) : ""}"></div>
        <div class="campo largo"><label for="p-link">Link de afiliada</label><input id="p-link" placeholder="https://..." value="${seguro(c.link)}"></div>
        <div class="campo largo"><label for="p-imagem">Imagem do botão</label>
          <div class="linha-imagem">
            <span class="previa-imagem" id="previaImagem">${c.logo ? `<img src="${seguro(c.logo)}" alt="">` : "sem imagem"}</span>
            <input id="p-imagem" type="file" accept="image/*">
            <button type="button" class="btn-mini" id="tirarImagem" ${c.logo ? "" : "hidden"}>tirar a imagem</button>
          </div>
          <small class="dica-fonte">Deixando vazio, o botão procura a logo pelo nome da marca e, se não achar, mostra as iniciais.</small>
        </div>
        <div class="campo largo"><label for="p-mensagem">Mensagem pronta (deixe vazio que eu monto sozinha)</label><textarea id="p-mensagem" placeholder="Ex: Corre que na Marca X o meu cupom EMY10 dá 10% de desconto">${seguro(c.mensagem)}</textarea></div>
        <div class="campo largo"><label for="p-obs">Observação</label><input id="p-obs" placeholder="comissão, regras, onde vale" value="${seguro(c.obs)}"></div>
        <div class="campo"><label for="p-ativo">Ainda está valendo</label>
          <select id="p-ativo">
            <option value="sim" ${c.ativo === false ? "" : "selected"}>Sim</option>
            <option value="nao" ${c.ativo === false ? "selected" : ""}>Não</option>
          </select>
        </div>
      </div>
      <div class="acoes-janela">
        ${cupom ? `<button type="button" class="btn btn-simples apagar" id="apagarCupom">Apagar</button>` : ""}
        <button type="button" class="btn btn-simples" id="cancelar">Cancelar</button>
        <button type="submit" class="btn btn-principal">Salvar</button>
      </div>
    </form>
  `);
  pegar("#cancelar").addEventListener("click", fecharJanela);
  if(cupom){
    pegar("#apagarCupom").addEventListener("click", async () => {
      if(!confirm('Apagar o cupom da marca "' + c.marca + '"?')) return;
      if(await apagarLinha("cupons", c.id)){ fecharJanela(); recado("Cupom apagado."); await carregarTudo(); desenhar(); }
    });
  }
  /* escolheu uma imagem: manda na hora e já mostra a prévia */
  const campoImagem = pegar("#p-imagem");
  const previa = pegar("#previaImagem");
  const botaoTirar = pegar("#tirarImagem");

  function mostrarPrevia(){
    previa.innerHTML = logoEscolhida
      ? `<img src="${seguro(logoEscolhida)}" alt="">`
      : "sem imagem";
    botaoTirar.hidden = !logoEscolhida;
  }

  campoImagem.addEventListener("change", async () => {
    const arquivo = campoImagem.files && campoImagem.files[0];
    if(!arquivo) return;
    previa.textContent = "enviando...";
    const endereco = await enviarImagem(arquivo);
    if(endereco){
      logoEscolhida = endereco;
      recado("Imagem enviada. Agora salve o cupom.");
    }
    campoImagem.value = "";
    mostrarPrevia();
  });

  botaoTirar.addEventListener("click", () => {
    logoEscolhida = "";
    mostrarPrevia();
    recado("Imagem tirada. Salve para valer.");
  });

  pegar("#formCupom").addEventListener("submit", async (e) => {
    e.preventDefault();
    const linha = {
      logo: logoEscolhida,
      marca: pegar("#p-marca").value.trim(),
      pagina: pegar("#p-pagina").value,
      tipo: pegar("#p-tipo").value,
      cupom: pegar("#p-cupom").value.trim(),
      desconto: pegar("#p-desconto").value.trim(),
      link: pegar("#p-link").value.trim(),
      mensagem: pegar("#p-mensagem").value.trim(),
      obs: pegar("#p-obs").value.trim(),
      validade: pegar("#p-validade").value || null,
      ativo: pegar("#p-ativo").value === "sim"
    };
    if(!linha.marca){ recado("O nome da marca é obrigatório.", true); return; }
    if(!linha.cupom && !linha.link){ recado("Preencha ao menos o código do cupom ou o link.", true); return; }
    /* cupom novo nasce no fim da lista, para não pular na frente
       da ordem que você já arrumou com as setinhas */
    if(!c.id){
      const maior = (estado.dados.cupons || []).reduce((m,x) => Math.max(m, numero(x.ordem)), 0);
      linha.ordem = maior + 1;
    }
    if(await gravar("cupons", linha, c.id)){
      fecharJanela(); recado("Cupom salvo."); await carregarTudo(); desenhar();
    }
  });
}

/* ============================================================
   ABA 3: CALENDÁRIO
   ============================================================ */
function itensDoCalendario(){
  const itens = (estado.dados.calendario || []).map(c => ({
    id: c.id, titulo: c.titulo, marca: c.marca, tipo: c.tipo || "gravar",
    data: String(c.data || "").slice(0,10), status: c.status || "a fazer",
    ordem: numero(c.ordem), criado_em: c.criado_em || "", daAgenda: true
  }));
  /* os prazos das campanhas entram sozinhos, sem você digitar duas vezes.
     Eles ficam sempre no fim do dia, porque não dá para reordenar daqui. */
  (estado.dados.campanhas || []).forEach(c => {
    if(!c.prazo) return;
    itens.push({
      id: "campanha-" + c.id, titulo: "Prazo: " + c.campanha, marca: c.cliente,
      tipo: "prazo", data: String(c.prazo).slice(0,10),
      status: c.status === "Entregue" ? "feito" : "a fazer",
      ordem: 9999, criado_em: "", daAgenda: false
    });
  });
  return itens;
}

/* A ordem dentro de um dia:
   1. o que já está feito desce para o fim, sempre
   2. depois o número que você escolheu arrastando
   3. a ordem de criação para desempatar */
function porOrdemNoDia(a, b){
  const feitoA = a.status === "feito" ? 1 : 0;
  const feitoB = b.status === "feito" ? 1 : 0;
  if(feitoA !== feitoB) return feitoA - feitoB;
  return (numero(a.ordem) - numero(b.ordem)) ||
         String(a.criado_em || "").localeCompare(String(b.criado_em || "")) ||
         String(a.titulo || "").localeCompare(String(b.titulo || ""));
}

function ordenarCadaDia(porDia){
  Object.keys(porDia).forEach(d => porDia[d].sort(porOrdemNoDia));
  return porDia;
}

/* Os itens da agenda de um dia, já na ordem, sem os prazos de campanha */
function itensDaAgendaNoDia(iso){
  return (estado.dados.calendario || [])
    .filter(c => String(c.data || "").slice(0,10) === iso)
    .sort(porOrdemNoDia);
}

/* Põe um item num dia, na posição que você soltou.
   idAlvo vazio quer dizer "joga no fim do dia". */
async function reordenarNoDia(id, iso, idAlvo, depois){
  const arrastado = (estado.dados.calendario || []).find(x => String(x.id) === String(id));
  if(!arrastado || !iso) return;

  const lista = itensDaAgendaNoDia(iso).filter(x => String(x.id) !== String(id));

  let pos = lista.length;
  if(idAlvo){
    const i = lista.findIndex(x => String(x.id) === String(idAlvo));
    if(i >= 0) pos = depois ? i + 1 : i;
  }
  lista.splice(pos, 0, arrastado);

  const mudouDeDia = String(arrastado.data || "").slice(0,10) !== iso;
  let deuRuim = 0;

  for(let k = 0; k < lista.length; k++){
    const x = lista[k];
    const ehOArrastado = String(x.id) === String(id);
    if(numero(x.ordem) === k && !(ehOArrastado && mudouDeDia)) continue;
    const campos = { ordem: k };
    if(ehOArrastado) campos.data = iso;
    if(!(await gravar("calendario", campos, x.id))) deuRuim++;
  }

  if(deuRuim) recado("Não consegui salvar a ordem toda. Tente de novo.", true);
  else if(mudouDeDia) recado("Passei para " + dataBR(iso) + ".");

  await carregarTudo();
  desenhar();
}

/* A segunda-feira da semana de uma data qualquer */
function inicioDaSemana(d){
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  let recuo = x.getDay() - 1; if(recuo < 0) recuo = 6;
  x.setDate(x.getDate() - recuo);
  return x;
}

function paraISO(d){
  return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
}

/* Os dois botões que trocam entre mês e semana */
function botoesDeVisao(){
  return `
    <div class="grupo-filtro troca-visao">
      <button class="filtro" data-visao="mes" aria-pressed="${estado.visaoAgenda !== "semana"}">Mês</button>
      <button class="filtro" data-visao="semana" aria-pressed="${estado.visaoAgenda === "semana"}">Semana</button>
    </div>`;
}

function ligarBotoesDeVisao(){
  pegarTodos("[data-visao]").forEach(b => b.addEventListener("click", () => {
    estado.visaoAgenda = b.dataset.visao;
    if(estado.visaoAgenda === "semana") estado.semanaAgenda = inicioDaSemana(new Date());
    desenharAgenda();
  }));
}

/* A lista do que ficou para trás, igual nas duas visões */
function blocoAtrasados(hoje){
  const atrasados = itensDoCalendario()
    .filter(i => i.status !== "feito" && i.data && i.data < hoje)
    .sort((a,b) => a.data < b.data ? 1 : -1);

  return `
    <section class="cartao">
      <div class="cartao-topo"><h2>Ficou pra trás</h2></div>
      <div class="cartao-corpo">
        ${atrasados.length ? `
          <ul class="atrasados">
            ${atrasados.map(i => {
              const dias = Math.abs(diasEntre(hoje, i.data));
              return `<li>
                <span><span class="pilula p-${i.tipo}">${seguro(i.tipo)}</span> ${seguro(i.titulo)}${i.marca ? " · " + seguro(i.marca) : ""}</span>
                <span class="fim-atrasado">
                  <span style="color:var(--vermelho); font-size:.78rem">há ${dias} dia${dias === 1 ? "" : "s"}</span>
                  ${i.daAgenda ? `
                    <button class="btn-mini" data-fiz="${seguro(i.id)}" title="Marcar como feito">fiz</button>
                    <button class="btn-mini" data-passar="${seguro(i.id)}" title="Jogar para hoje">hoje</button>
                    <button class="icone-btn apagar" data-sumir="${seguro(i.id)}" title="Apagar">${ICONE.lixo}</button>
                  ` : `<span class="dica-fonte">vem da campanha</span>`}
                </span>
              </li>`;
            }).join("")}
          </ul>` : `<p class="recado">Nada atrasado por aqui. Tudo em dia.</p>`}
      </div>
    </section>`;
}

function ligarAtrasados(){
  pegarTodos("[data-fiz]").forEach(b => b.addEventListener("click", async () => {
    if(await gravar("calendario", { status:"feito" }, b.dataset.fiz)){
      recado("Marcado como feito."); await carregarTudo(); desenhar();
    }
  }));
  pegarTodos("[data-passar]").forEach(b => b.addEventListener("click", async () => {
    if(await gravar("calendario", { data: hojeISO() }, b.dataset.passar)){
      recado("Passei para hoje."); await carregarTudo(); desenhar();
    }
  }));
  pegarTodos("[data-sumir]").forEach(b => b.addEventListener("click", async () => {
    if(!confirm("Apagar este item da agenda?")) return;
    if(await apagarLinha("calendario", b.dataset.sumir)){
      recado("Item apagado."); await carregarTudo(); desenhar();
    }
  }));
}

/* ------------------------------------------------------------
   ARRASTAR UM ITEM PARA OUTRO DIA

   Vale nas duas visões, mês e semana. Pega o item, solta no dia
   que você quiser e a data muda sozinha. Os prazos que vêm das
   campanhas não se arrastam: eles pertencem à aba Campanhas.

   No celular não funciona, porque arrastar com o dedo o navegador
   entende como rolar a tela. Lá você abre o item e troca a data.
   ------------------------------------------------------------ */
function ligarArrastarAgenda(){
  let arrastando = null;

  const limparAlvos = () => pegarTodos(".dia.alvo").forEach(d => d.classList.remove("alvo"));

  pegarTodos(".grade .evento").forEach(ev => {
    const id = ev.dataset.item || "";
    if(!id || String(id).startsWith("campanha-")) return;
    ev.setAttribute("draggable", "true");
    ev.classList.add("arrastavel");
    ev.addEventListener("dragstart", (e) => {
      arrastando = id;
      ev.classList.add("arrastando");
      if(e.dataTransfer){
        e.dataTransfer.effectAllowed = "move";
        try{ e.dataTransfer.setData("text/plain", id); }catch(err){}
      }
    });
    ev.addEventListener("dragend", () => {
      arrastando = null;
      ev.classList.remove("arrastando");
      limparAlvos();
    });
  });

  /* soltar EM CIMA de outro item muda a ordem dentro do dia.
     Metade de cima: entra antes. Metade de baixo: entra depois. */
  pegarTodos(".grade .evento").forEach(alvo => {
    const idAlvo = alvo.dataset.item || "";
    alvo.addEventListener("dragover", (e) => {
      if(!arrastando || arrastando === idAlvo) return;
      e.preventDefault();
      e.stopPropagation();
      const caixa = alvo.getBoundingClientRect();
      const embaixo = (e.clientY - caixa.top) > caixa.height / 2;
      alvo.classList.toggle("solta-depois", embaixo);
      alvo.classList.toggle("solta-antes", !embaixo);
    });
    alvo.addEventListener("dragleave", () => {
      alvo.classList.remove("solta-antes", "solta-depois");
    });
    alvo.addEventListener("drop", async (e) => {
      if(!arrastando || arrastando === idAlvo) return;
      e.preventDefault();
      e.stopPropagation();
      const depois = alvo.classList.contains("solta-depois");
      alvo.classList.remove("solta-antes", "solta-depois");
      limparAlvos();
      const id = arrastando;
      arrastando = null;

      const cel = alvo.closest(".dia");
      if(!cel) return;
      /* soltou em cima de um prazo de campanha: vale como soltar no dia */
      const referencia = String(idAlvo).startsWith("campanha-") ? "" : idAlvo;
      await reordenarNoDia(id, cel.dataset.dia, referencia, depois);
    });
  });

  pegarTodos(".grade .dia").forEach(cel => {
    cel.addEventListener("dragover", (e) => {
      if(!arrastando) return;
      e.preventDefault();
      if(e.dataTransfer) e.dataTransfer.dropEffect = "move";
      cel.classList.add("alvo");
    });
    cel.addEventListener("dragleave", () => cel.classList.remove("alvo"));
    cel.addEventListener("drop", async (e) => {
      e.preventDefault();
      limparAlvos();
      const id = arrastando || (e.dataTransfer ? e.dataTransfer.getData("text/plain") : "");
      arrastando = null;
      if(!id) return;

      const novoDia = cel.dataset.dia;
      const item = (estado.dados.calendario || []).find(c => String(c.id) === String(id));
      if(!item || !novoDia) return;
      /* soltou no vazio do dia: vai para o fim da lista daquele dia */
      await reordenarNoDia(id, novoDia, "", false);
    });
  });
}

/* A porta de entrada da aba: escolhe qual visão desenhar */
function desenharAgenda(){
  if(estado.visaoAgenda === "semana") desenharSemanaAgenda();
  else desenharCalendario();
}

/* ------------------------------------------------------------
   VISÃO DA SEMANA
   Sete dias um embaixo do outro, com TUDO que tem em cada um.
   Diferente do mês, aqui nada fica escondido atrás de "+2 mais".
   ------------------------------------------------------------ */
function desenharSemanaAgenda(){
  const hoje = hojeISO();
  /* A janela de 7 dias começa onde você parou, não sempre na segunda.
     É isso que deixa as setas de dia andarem de um em um. */
  const base = estado.semanaAgenda;
  const inicio = new Date(base.getFullYear(), base.getMonth(), base.getDate());

  const filtro = estado.filtroAgenda;
  const todos = itensDoCalendario().filter(i => filtro === "Todos" || i.tipo === filtro.toLowerCase());
  const porDia = {};
  todos.forEach(i => { (porDia[i.data] = porDia[i.data] || []).push(i); });
  ordenarCadaDia(porDia);

  const dias = [];
  for(let i = 0; i < 7; i++){
    const d = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
    dias.push({
      iso: paraISO(d),
      nome: d.toLocaleDateString("pt-BR", { weekday:"long" }),
      curto: d.toLocaleDateString("pt-BR", { weekday:"short" }).replace(".", ""),
      numero: d.getDate() + "/" + String(d.getMonth()+1).padStart(2,"0")
    });
  }

  const fim = dias[6];
  const quantos = dias.reduce((s,d) => s + (porDia[d.iso] || []).length, 0);

  pegar("#acoesTopo").innerHTML = `<button class="btn btn-principal" id="novoItem">${ICONE.mais} Novo item</button>`;

  pegar("#area").innerHTML = `
    <section class="cartao">
      <div class="cartao-topo">
        <div class="mes-topo">
          <button class="icone-btn" id="semanaAntes" aria-label="Semana anterior">${ICONE.seta}</button>
          <button class="btn-mini passo-dia" id="diaAntes" aria-label="Um dia para trás">&lsaquo; dia</button>
          <span class="mes-nome">${dias[0].numero} a ${fim.numero}</span>
          <button class="btn-mini passo-dia" id="diaDepois" aria-label="Um dia para frente">dia &rsaquo;</button>
          <button class="icone-btn" id="semanaDepois" aria-label="Próxima semana" style="transform:rotate(180deg)">${ICONE.seta}</button>
          <button class="btn-mini" id="estaSemana">Esta semana</button>
        </div>
        ${botoesDeVisao()}
      </div>

      <div class="cartao-topo" style="border-top:1px solid var(--linha)">
        <div class="grupo-filtro">
          ${TIPOS_FILTRO.map(t => `<button class="filtro" data-tipo="${t}" aria-pressed="${estado.filtroAgenda === t}">${t}</button>`).join("")}
        </div>
        <span style="font-size:.76rem;color:var(--tinta-suave)">${quantos} ${quantos === 1 ? "item na semana" : "itens na semana"}</span>
      </div>

      <div class="cartao-corpo">
        <p class="dica-rolar">arraste para o lado para ver a semana toda</p>
        <div class="rolagem rolagem-grade">
        <div class="grade grade-semana-agenda">
          ${dias.map(d => `<div class="cabeca">${seguro(d.curto)}</div>`).join("")}
          ${dias.map(d => {
            const lista = porDia[d.iso] || [];
            return `
            <div class="dia ${d.iso === hoje ? "hoje" : ""}" data-dia="${d.iso}">
              <span class="num">${d.numero}</span>
              <button class="mais-dia" data-novo="${d.iso}" title="Adicionar neste dia">+</button>
              ${lista.map(i => `<button class="evento pilula p-${i.tipo} ${i.status === "feito" ? "feito" : ""}" data-item="${seguro(i.id)}">${seguro(i.titulo)}</button>`).join("")}
            </div>`;
          }).join("")}
        </div>
        </div>
        <div class="legenda-agenda">
          <span class="rotulo-legenda">cores</span>
          ${TIPOS_AGENDA.concat(["prazo"]).map(t => `<span class="pilula p-${t}">${t}</span>`).join("")}
        </div>
      </div>
    </section>

    ${blocoAtrasados(hoje)}
  `;

  /* anda a partir de onde a janela está agora, sem voltar para a segunda */
  const andar = (quantos) => {
    const d = estado.semanaAgenda;
    estado.semanaAgenda = new Date(d.getFullYear(), d.getMonth(), d.getDate() + quantos);
    desenharSemanaAgenda();
  };
  pegar("#semanaAntes").addEventListener("click", () => andar(-7));
  pegar("#semanaDepois").addEventListener("click", () => andar(7));
  pegar("#diaAntes").addEventListener("click", () => andar(-1));
  pegar("#diaDepois").addEventListener("click", () => andar(1));
  /* volta para a semana cheia, começando na segunda */
  pegar("#estaSemana").addEventListener("click", () => { estado.semanaAgenda = inicioDaSemana(new Date()); desenharSemanaAgenda(); });
  pegar("#novoItem").addEventListener("click", () => formularioAgenda(null, hoje));
  pegarTodos("[data-tipo]").forEach(b => b.addEventListener("click", () => { estado.filtroAgenda = b.dataset.tipo; desenharSemanaAgenda(); }));
  pegarTodos("[data-novo]").forEach(b => b.addEventListener("click", (e) => {
    e.stopPropagation(); formularioAgenda(null, b.dataset.novo);
  }));
  pegarTodos(".grade-semana-agenda .dia").forEach(d => d.addEventListener("click", (e) => {
    if(e.target.closest("button")) return;
    formularioAgenda(null, d.dataset.dia);
  }));
  pegarTodos(".grade-semana-agenda [data-item]").forEach(b => b.addEventListener("click", (e) => {
    e.stopPropagation();
    if(String(b.dataset.item).startsWith("campanha-")){
      recado("Esse prazo vem da aba Campanhas, mude por lá.");
      return;
    }
    formularioAgenda((estado.dados.calendario || []).find(c => String(c.id) === String(b.dataset.item)));
  }));
  ligarBotoesDeVisao();
  ligarAtrasados();
  ligarArrastarAgenda();
}

function desenharCalendario(){
  const base = new Date(estado.mes.getFullYear(), estado.mes.getMonth(), 1);
  const ano = base.getFullYear(), mes = base.getMonth();
  const hoje = hojeISO();

  const filtro = estado.filtroAgenda;
  const todos = itensDoCalendario().filter(i => filtro === "Todos" || i.tipo === filtro.toLowerCase());

  const porDia = {};
  todos.forEach(i => { (porDia[i.data] = porDia[i.data] || []).push(i); });
  ordenarCadaDia(porDia);

  /* a grade começa na segunda-feira */
  const primeiro = new Date(ano, mes, 1);
  let recuo = primeiro.getDay() - 1; if(recuo < 0) recuo = 6;
  const inicio = new Date(ano, mes, 1 - recuo);

  const celulas = [];
  for(let i = 0; i < 42; i++){
    const d = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
    const iso = d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
    celulas.push({ iso, dia: d.getDate(), fora: d.getMonth() !== mes, hoje: iso === hoje });
  }

  const nomeMes = base.toLocaleDateString("pt-BR", { month:"long", year:"numeric" });

  pegar("#acoesTopo").innerHTML = `<button class="btn btn-principal" id="novoItem">${ICONE.mais} Novo item</button>`;

  pegar("#area").innerHTML = `
    <section class="cartao">
      <div class="cartao-topo">
        <div class="mes-topo">
          <button class="icone-btn" id="mesAnterior" aria-label="Mês anterior">${ICONE.seta}</button>
          <span class="mes-nome">${seguro(nomeMes)}</span>
          <button class="icone-btn" id="mesSeguinte" aria-label="Próximo mês" style="transform:rotate(180deg)">${ICONE.seta}</button>
          <button class="btn-mini" id="esteMes">Este mês</button>
        </div>
        ${botoesDeVisao()}
      </div>

      <div class="cartao-topo" style="border-top:1px solid var(--linha)">
        <div class="grupo-filtro">
          ${TIPOS_FILTRO.map(t => `<button class="filtro" data-tipo="${t}" aria-pressed="${estado.filtroAgenda === t}">${t}</button>`).join("")}
        </div>
      </div>
      <div class="cartao-corpo">
        <p class="dica-rolar">arraste para o lado para ver o mês todo</p>
        <div class="rolagem rolagem-grade">
        <div class="grade">
          ${["seg","ter","qua","qui","sex","sáb","dom"].map(d => `<div class="cabeca">${d}</div>`).join("")}
          ${celulas.map(c => {
            const lista = porDia[c.iso] || [];
            const mostrar = lista.slice(0,3);
            const sobra = lista.length - mostrar.length;
            return `<div class="dia ${c.fora ? "fora" : ""} ${c.hoje ? "hoje" : ""}" data-dia="${c.iso}">
              <span class="num">${c.dia}</span>
              <button class="mais-dia" data-novo="${c.iso}" title="Adicionar neste dia">+</button>
              ${mostrar.map(i => `<button class="evento pilula p-${i.tipo} ${i.status === "feito" ? "feito" : ""}" data-item="${seguro(i.id)}">${seguro(i.titulo)}</button>`).join("")}
              ${sobra > 0 ? `<button class="mais-itens" data-ver="${c.iso}">+${sobra} mais</button>` : ""}
            </div>`;
          }).join("")}
        </div>
        </div>
        <div class="legenda-agenda">
          <span class="rotulo-legenda">cores</span>
          ${TIPOS_AGENDA.concat(["prazo"]).map(t => `<span class="pilula p-${t}">${t}</span>`).join("")}
        </div>
      </div>
    </section>

    ${blocoAtrasados(hoje)}
  `;

  pegar("#mesAnterior").addEventListener("click", () => { estado.mes = new Date(ano, mes - 1, 1); desenharCalendario(); });
  pegar("#mesSeguinte").addEventListener("click", () => { estado.mes = new Date(ano, mes + 1, 1); desenharCalendario(); });
  pegar("#esteMes").addEventListener("click", () => { estado.mes = new Date(); desenharCalendario(); });
  pegar("#novoItem").addEventListener("click", () => formularioAgenda(null, hoje));
  pegarTodos("[data-tipo]").forEach(b => b.addEventListener("click", () => { estado.filtroAgenda = b.dataset.tipo; desenharCalendario(); }));
  pegarTodos("[data-novo]").forEach(b => b.addEventListener("click", (e) => { e.stopPropagation(); formularioAgenda(null, b.dataset.novo); }));
  pegarTodos(".dia").forEach(d => d.addEventListener("click", (e) => {
    if(e.target.closest("button")) return;
    formularioAgenda(null, d.dataset.dia);
  }));
  pegarTodos("[data-ver]").forEach(b => b.addEventListener("click", (e) => { e.stopPropagation(); verDia(b.dataset.ver, porDia[b.dataset.ver] || []); }));
  ligarBotoesDeVisao();
  ligarAtrasados();
  ligarArrastarAgenda();
  pegarTodos("[data-item]").forEach(b => b.addEventListener("click", (e) => {
    e.stopPropagation();
    const id = b.dataset.item;
    if(String(id).startsWith("campanha-")){
      recado("Este prazo vem da aba Campanhas. Edite por lá.");
      return;
    }
    formularioAgenda(estado.dados.calendario.find(c => String(c.id) === id), null);
  }));
}

function verDia(iso, lista){
  abrirJanela("Dia " + dataBR(iso), `
    <ul class="atrasados">
      ${lista.map(i => `<li>
        <span><span class="pilula p-${i.tipo}">${seguro(i.tipo)}</span> ${seguro(i.titulo)}${i.marca ? " · " + seguro(i.marca) : ""}</span>
        <span style="font-size:.76rem;color:var(--tinta-suave)">${seguro(i.status)}</span>
      </li>`).join("")}
    </ul>
    <div class="acoes-janela"><button class="btn btn-principal" id="novoNesteDia">Adicionar neste dia</button></div>
  `);
  pegar("#novoNesteDia").addEventListener("click", () => formularioAgenda(null, iso));
}

/* Apaga de uma vez todos os itens que nasceram da mesma repetição */
async function apagarSerie(serie){
  if(!window.sb || !serie) return false;
  try{
    const { error } = await window.sb.from("calendario").delete().eq("serie", serie);
    if(error){ recado("Não consegui apagar a série: " + error.message, true); return false; }
    return true;
  }catch(e){
    recado("Não consegui apagar a série agora.", true);
    return false;
  }
}

const DIAS_DA_SEMANA = [
  { n:1, nome:"seg" }, { n:2, nome:"ter" }, { n:3, nome:"qua" }, { n:4, nome:"qui" },
  { n:5, nome:"sex" }, { n:6, nome:"sáb" }, { n:0, nome:"dom" }
];
const MAXIMO_DA_SERIE = 180;   /* trava de segurança, para não criar item sem fim */

function formularioAgenda(item, dataSugerida){
  const c = item || {};
  const data = c.data ? String(c.data).slice(0,10) : (dataSugerida || hojeISO());
  abrirJanela(item ? "Editar item" : "Novo item", `
    <form id="formAgenda">
      <div class="campos">
        <div class="campo largo"><label for="c-titulo">O que é</label><input id="c-titulo" required value="${seguro(c.titulo)}"></div>
        <div class="campo"><label for="c-tipo">Tipo</label>
          <select id="c-tipo">
            <optgroup label="Trabalho de marca">
              ${["gravar","editar","postar"].map(t => `<option ${c.tipo === t ? "selected" : ""}>${t}</option>`).join("")}
            </optgroup>
            <optgroup label="Minha rotina">
              ${["treino","estudo","pessoal","compromisso"].map(t => `<option ${c.tipo === t ? "selected" : ""}>${t}</option>`).join("")}
            </optgroup>
          </select>
        </div>
        <div class="campo"><label for="c-marca">Marca <span class="opcional">(só se for de marca)</span></label><input id="c-marca" value="${seguro(c.marca)}"></div>
        <div class="campo"><label for="c-data">Data</label><input id="c-data" type="date" value="${data}" required></div>
        <div class="campo"><label for="c-status">Status</label>
          <select id="c-status">
            <option ${c.status === "feito" ? "" : "selected"}>a fazer</option>
            <option ${c.status === "feito" ? "selected" : ""}>feito</option>
          </select>
        </div>
        <div class="campo largo"><label for="c-detalhe">O que eu tenho que fazer</label>
          <textarea id="c-detalhe" rows="8" placeholder="o passo a passo, os ganchos, o que falar">${seguro(c.detalhe)}</textarea>
        </div>
      </div>

      <div class="caixa-repetir">
        <div class="campo"><label for="c-repetir">Repetir</label>
          <select id="c-repetir">
            <option value="nao" selected>não repetir</option>
            <option value="dia">todo dia</option>
            <option value="semana">nos dias que eu escolher</option>
          </select>
        </div>
        <div id="detalheRepetir" hidden>
          <div class="dias-semana" id="escolhaDias">
            ${DIAS_DA_SEMANA.map(d => `
              <label class="chip-dia"><input type="checkbox" value="${d.n}"><span>${d.nome}</span></label>`).join("")}
          </div>
          <div class="campo"><label for="c-ate">Repetir até</label>
            <input id="c-ate" type="date" value="${somarDias(data, 30)}">
          </div>
          <p class="dica-fonte">Cria um item para cada dia até essa data. No máximo ${MAXIMO_DA_SERIE} de uma vez.</p>
        </div>
      </div>

      <div class="acoes-janela">
        ${item && c.serie ? `<button type="button" class="btn btn-simples apagar" id="apagarSerie">Apagar a série toda</button>` : ""}
        ${item ? `<button type="button" class="btn btn-simples apagar" id="apagarItem">Apagar</button>` : ""}
        <button type="button" class="btn btn-simples" id="cancelar">Cancelar</button>
        <button type="submit" class="btn btn-principal">Salvar</button>
      </div>
    </form>
  `);
  pegar("#cancelar").addEventListener("click", fecharJanela);

  /* os dias da semana só aparecem quando você escolhe "nos dias que eu escolher" */
  const campoRepetir = pegar("#c-repetir");
  const detalhe = pegar("#detalheRepetir");
  const escolhaDias = pegar("#escolhaDias");
  campoRepetir.addEventListener("change", () => {
    const modo = campoRepetir.value;
    detalhe.hidden = modo === "nao";
    escolhaDias.hidden = modo !== "semana";
  });

  if(item){
    pegar("#apagarItem").addEventListener("click", async () => {
      if(!confirm("Apagar este item do calendário?")) return;
      if(await apagarLinha("calendario", c.id)){ fecharJanela(); recado("Item apagado."); await carregarTudo(); desenhar(); }
    });
    if(c.serie){
      pegar("#apagarSerie").addEventListener("click", async () => {
        const quantos = (estado.dados.calendario || []).filter(x => x.serie === c.serie).length;
        if(!confirm("Apagar os " + quantos + " itens dessa repetição?")) return;
        if(await apagarSerie(c.serie)){ fecharJanela(); recado("Série apagada."); await carregarTudo(); desenhar(); }
      });
    }
  }
  pegar("#formAgenda").addEventListener("submit", async (e) => {
    e.preventDefault();
    const linha = {
      titulo: pegar("#c-titulo").value.trim(),
      marca: pegar("#c-marca").value.trim(),
      tipo: pegar("#c-tipo").value,
      data: pegar("#c-data").value,
      status: pegar("#c-status").value,
      detalhe: pegar("#c-detalhe").value.replace(/\r/g, "").trim()
    };
    if(!linha.titulo || !linha.data){ recado("Escreva o que é e escolha a data.", true); return; }

    /* ---- as repetições ---- */
    const modo = campoRepetir.value;
    let copias = [];

    if(modo !== "nao"){
      const ate = pegar("#c-ate").value;
      if(!ate){ recado("Escolha até quando repetir.", true); return; }
      if(ate <= linha.data){ recado("A data final tem que ser depois da data do item.", true); return; }

      const escolhidos = Array.from(escolhaDias.querySelectorAll("input:checked")).map(x => Number(x.value));
      if(modo === "semana" && !escolhidos.length){ recado("Marque pelo menos um dia da semana.", true); return; }

      const serie = "s" + Date.now() + Math.floor(Math.random() * 1000);
      linha.serie = serie;

      let dia = somarDias(linha.data, 1);
      while(dia <= ate && copias.length < MAXIMO_DA_SERIE){
        const semana = new Date(dia + "T00:00:00").getDay();
        if(modo === "dia" || escolhidos.includes(semana)){
          copias.push({
            titulo: linha.titulo, marca: linha.marca, tipo: linha.tipo,
            data: dia, status: "a fazer", serie: serie
          });
        }
        dia = somarDias(dia, 1);
      }

      if(!copias.length){
        recado("Nenhum dia bateu com o que você marcou. Confira os dias e a data final.", true);
        return;
      }
      if(!confirm("Vou criar este item e mais " + copias.length + " repetições, até " + dataBR(ate) + ". Pode ser?")) return;
    }

    if(!(await gravar("calendario", linha, c.id))) return;

    let falharam = 0;
    for(const copia of copias){
      if(!(await gravar("calendario", copia))) falharam++;
    }

    fecharJanela();
    recado(copias.length
      ? (falharam
          ? "Salvei, mas " + falharam + " repetição(ões) não entraram."
          : "Item salvo com " + copias.length + " repetições.")
      : "Item salvo.", falharam > 0);
    await carregarTudo();
    desenhar();
  });
}

/* ============================================================
   ABA 4: CAMPANHAS
   ============================================================ */
function avisoPrazo(c){
  if(!c.prazo || c.status === "Entregue") return "";
  const dias = diasEntre(String(c.prazo).slice(0,10), hojeISO());
  if(dias < 0) return `<span class="pilula p-atrasado">atrasado ${Math.abs(dias)} dia${Math.abs(dias) === 1 ? "" : "s"}</span>`;
  if(dias <= 3) return `<span class="pilula p-perto">${dias === 0 ? "vence hoje" : "faltam " + dias + " dia" + (dias === 1 ? "" : "s")}</span>`;
  return "";
}

function desenharCampanhas(){
  const todas = estado.dados.campanhas || [];
  const busca = estado.buscaCampanhas.toLowerCase();

  let lista = todas.filter(c => {
    const combina = !busca ||
      String(c.campanha||"").toLowerCase().includes(busca) ||
      String(c.cliente||"").toLowerCase().includes(busca);
    const filtroOk =
      estado.filtroCampanhas === "Todas" ||
      (estado.filtroCampanhas === "Ativas" && c.ativa !== false) ||
      (estado.filtroCampanhas === "Finalizadas" && c.ativa === false);
    return combina && filtroOk;
  });

  /* ordenação: clicar no cabeçalho ordena, clicar de novo inverte */
  const campo = estado.ordem.campo, sentido = estado.ordem.sentido;
  lista = lista.slice().sort((a,b) => {
    let x, y;
    if(campo === "status"){ x = FUNIL.indexOf(a.status); y = FUNIL.indexOf(b.status); }
    else if(campo === "valor" || campo === "qtd"){ x = numero(a[campo]); y = numero(b[campo]); }
    else if(campo === "favorita"){ x = a.favorita ? 1 : 0; y = b.favorita ? 1 : 0; }
    else if(campo === "prazo"){ x = a.prazo || "9999-12-31"; y = b.prazo || "9999-12-31"; }
    else { x = String(a[campo] || "").toLowerCase(); y = String(b[campo] || "").toLowerCase(); }
    if(x < y) return -1 * sentido;
    if(x > y) return 1 * sentido;
    return 0;
  });

  const total = todas.length;
  const ativas = todas.filter(c => c.ativa !== false).length;
  const valorTotal = todas.reduce((s,c) => s + numero(c.valor), 0);
  const totalVideos = todas.reduce((s,c) => s + numero(c.qtd), 0);
  const ticket = totalVideos > 0 ? valorTotal / totalVideos : 0;     /* nunca divide por zero */
  const recebido = todas.filter(c => c.pagamento === "pago").reduce((s,c) => s + numero(c.valor), 0);
  const aReceber = valorTotal - recebido;

  const colunas = [
    { campo:"favorita", nome:"", largura:"36px" },
    { campo:"campanha", nome:"Campanha" },
    { campo:"cliente",  nome:"Cliente" },
    { campo:"tipo",     nome:"Tipo" },
    { campo:"status",   nome:"Status" },
    { campo:"qtd",      nome:"Qtd" },
    { campo:"valor",    nome:"Valor" },
    { campo:"prazo",    nome:"Prazo" },
    { campo:"pagamento",nome:"Pagamento" }
  ];

  pegar("#acoesTopo").innerHTML = `
    <button class="btn btn-simples" id="baixarCampanhas">${ICONE.baixar} Baixar CSV</button>
    <button class="btn btn-principal" id="novaCampanha">${ICONE.mais} Nova campanha</button>`;

  pegar("#area").innerHTML = `
    <div class="faixa-numeros quatro">
      <div class="numero"><b>${total}</b><small>campanhas</small></div>
      <div class="numero"><b>${ativas}</b><small>ativas agora</small></div>
      <div class="numero"><b>${moeda(valorTotal)}</b><small>valor total</small><i>${totalVideos > 0 ? moeda(ticket) + " por vídeo" : "ainda sem vídeo contratado"}</i></div>
      <div class="numero"><b>${moeda(aReceber)}</b><small>a receber</small><i>${moeda(recebido)} já recebido</i></div>
    </div>

    <section class="cartao">
      <div class="cartao-topo">
        <div class="busca">${ICONE.lupa}<input id="buscaCampanhas" placeholder="buscar campanha ou cliente" value="${seguro(estado.buscaCampanhas)}"></div>
        <div class="grupo-filtro">
          ${["Todas","Ativas","Finalizadas"].map(f => `<button class="filtro" data-filtro="${f}" aria-pressed="${estado.filtroCampanhas === f}">${f}</button>`).join("")}
        </div>
      </div>
      <div class="rolagem">
        ${lista.length ? `
        <table>
          <thead><tr>
            ${colunas.map(c => `
              <th class="ordenavel" data-campo="${c.campo}" ${c.largura ? `style="width:${c.largura}"` : ""}
                  ${campo === c.campo ? `aria-sort="${sentido === 1 ? "ascending" : "descending"}"` : ""}>
                ${c.nome}<span class="sinal">${campo === c.campo ? (sentido === 1 ? "↑" : "↓") : "↕"}</span>
              </th>`).join("")}
          </tr></thead>
          <tbody>
            ${lista.map(c => `
              <tr class="linha-clicavel ${c.favorita ? "destacada" : ""}" data-id="${seguro(c.id)}">
                <td><button class="icone-btn estrela parar" data-id="${seguro(c.id)}" title="Destacar" style="border:0;background:none;color:${c.favorita ? "var(--rosa)" : "var(--rosa-dourado)"}">${c.favorita ? "★" : "☆"}</button></td>
                <td>${seguro(c.campanha)}</td>
                <td>${seguro(c.cliente)}</td>
                <td><span class="pilula ${c.tipo === "Publicidade" ? "p-publicidade" : "p-conteudo"}">${seguro(c.tipo)}</span></td>
                <td><span class="pilula p-funil">${seguro(c.status)}</span></td>
                <td>${numero(c.qtd)}</td>
                <td>${moeda(c.valor)}</td>
                <td>${dataBR(c.prazo)} ${avisoPrazo(c)}</td>
                <td><span class="pilula ${c.pagamento === "pago" ? "p-pago" : "p-pendente"}">${seguro(c.pagamento)}</span></td>
              </tr>`).join("")}
          </tbody>
        </table>` : `<p class="vazio-tabela">${total ? "Nenhuma campanha com esse filtro." : "Nenhuma campanha cadastrada ainda."}</p>`}
      </div>
    </section>
  `;

  const campoBusca = pegar("#buscaCampanhas");
  campoBusca.addEventListener("input", () => {
    estado.buscaCampanhas = campoBusca.value;
    desenharCampanhas();
    const novo = pegar("#buscaCampanhas");
    novo.focus(); novo.setSelectionRange(novo.value.length, novo.value.length);
  });
  pegarTodos("[data-filtro]").forEach(b => b.addEventListener("click", () => { estado.filtroCampanhas = b.dataset.filtro; desenharCampanhas(); }));
  pegarTodos("th[data-campo]").forEach(th => th.addEventListener("click", () => {
    if(estado.ordem.campo === th.dataset.campo) estado.ordem.sentido *= -1;
    else { estado.ordem.campo = th.dataset.campo; estado.ordem.sentido = 1; }
    desenharCampanhas();
  }));
  pegar("#novaCampanha").addEventListener("click", () => formularioCampanha(null));
  pegar("#baixarCampanhas").addEventListener("click", () => {
    baixarCSV("minhas-campanhas.csv",
      ["Campanha","Cliente","Tipo","Status","Qtd","Valor","Prazo","Pagamento","Ativa"],
      lista.map(c => [c.campanha, c.cliente, c.tipo, c.status, numero(c.qtd), numero(c.valor).toFixed(2).replace(".", ","), dataBR(c.prazo), c.pagamento, c.ativa === false ? "não" : "sim"]));
  });
  pegarTodos(".estrela").forEach(b => b.addEventListener("click", async (e) => {
    e.stopPropagation();
    const c = todas.find(x => String(x.id) === b.dataset.id);
    if(!c) return;
    if(await gravar("campanhas", { favorita: !c.favorita }, c.id)){ await carregarTudo(); desenhar(); }
  }));
  pegarTodos("tbody .linha-clicavel").forEach(linha => linha.addEventListener("click", (e) => {
    if(e.target.closest(".parar")) return;
    formularioCampanha(todas.find(c => String(c.id) === linha.dataset.id));
  }));
}

function formularioCampanha(campanha){
  const c = campanha || {};
  abrirJanela(campanha ? "Editar campanha" : "Nova campanha", `
    <form id="formCampanha">
      <div class="campos">
        <div class="campo largo"><label for="k-campanha">Campanha</label><input id="k-campanha" required value="${seguro(c.campanha)}"></div>
        <div class="campo"><label for="k-cliente">Cliente</label><input id="k-cliente" value="${seguro(c.cliente)}"></div>
        <div class="campo"><label for="k-tipo">Tipo</label>
          <select id="k-tipo">
            <option ${c.tipo === "Publicidade" ? "" : "selected"}>Conteúdo</option>
            <option ${c.tipo === "Publicidade" ? "selected" : ""}>Publicidade</option>
          </select>
        </div>
        <div class="campo"><label for="k-status">Status</label>
          <select id="k-status">${FUNIL.map(s => `<option ${c.status === s ? "selected" : ""}>${s}</option>`).join("")}</select>
        </div>
        <div class="campo"><label for="k-qtd">Quantidade de vídeos</label><input id="k-qtd" type="number" min="0" value="${c.qtd == null ? 1 : numero(c.qtd)}"></div>
        <div class="campo"><label for="k-valor">Valor total</label><input id="k-valor" type="number" step="0.01" min="0" value="${numero(c.valor)}"></div>
        <div class="campo"><label for="k-prazo">Prazo</label><input id="k-prazo" type="date" value="${c.prazo ? String(c.prazo).slice(0,10) : ""}"></div>
        <div class="campo"><label for="k-pagamento">Pagamento</label>
          <select id="k-pagamento">
            <option ${c.pagamento === "pago" ? "" : "selected"}>pendente</option>
            <option ${c.pagamento === "pago" ? "selected" : ""}>pago</option>
          </select>
        </div>
        <div class="campo"><label for="k-ativa">Ativa</label>
          <select id="k-ativa">
            <option value="sim" ${c.ativa === false ? "" : "selected"}>Sim</option>
            <option value="nao" ${c.ativa === false ? "selected" : ""}>Não</option>
          </select>
        </div>
      </div>
      <div class="acoes-janela">
        ${campanha ? `<button type="button" class="btn btn-simples apagar" id="apagarCampanha">Apagar</button>` : ""}
        <button type="button" class="btn btn-simples" id="cancelar">Cancelar</button>
        <button type="submit" class="btn btn-principal">Salvar</button>
      </div>
    </form>
  `);
  pegar("#cancelar").addEventListener("click", fecharJanela);
  if(campanha){
    pegar("#apagarCampanha").addEventListener("click", async () => {
      if(!confirm('Apagar a campanha "' + c.campanha + '"?')) return;
      if(await apagarLinha("campanhas", c.id)){ fecharJanela(); recado("Campanha apagada."); await carregarTudo(); desenhar(); }
    });
  }
  pegar("#formCampanha").addEventListener("submit", async (e) => {
    e.preventDefault();
    const linha = {
      campanha: pegar("#k-campanha").value.trim(),
      cliente: pegar("#k-cliente").value.trim(),
      tipo: pegar("#k-tipo").value,
      status: pegar("#k-status").value,
      qtd: numero(pegar("#k-qtd").value),
      valor: numero(pegar("#k-valor").value),
      prazo: pegar("#k-prazo").value || null,
      pagamento: pegar("#k-pagamento").value,
      ativa: pegar("#k-ativa").value === "sim"
    };
    if(!linha.campanha){ recado("O nome da campanha é obrigatório.", true); return; }
    if(await gravar("campanhas", linha, c.id)){
      fecharJanela(); recado("Campanha salva."); await carregarTudo(); desenhar();
    }
  });
}

/* ============================================================
   ABA 5: CHECKLIST DO PORTFÓLIO
   Todo o conteúdo vem do arquivo js/biblioteca.js, sem mudar nada.
   ============================================================ */
const SUBABAS = [
  { id:"checklist",   nome:"Checklist do portfólio" },
  { id:"referencias", nome:"Referências de vídeo" },
  { id:"roteiros",    nome:"Roteiros" },
  { id:"ideias",      nome:"Ideias por nicho" },
  { id:"revisao",     nome:"Revisar meu roteiro" }
];

/* ============================================================
   ABA: MINHA SEMANA
   Uma tela só. Em cada dia: a rotina fixa daquele dia da semana
   (com o passo a passo em checks, que zeram toda semana) e o que
   está marcado naquela semana nos outros calendários.
   Esta aba não guarda calendário nenhum: ela lê os que já existem.
   ============================================================ */
const NOME_DO_DIA = ["Domingo","Segunda","Terça","Quarta","Quinta","Sexta","Sábado"];

/* aqui a semana começa no domingo: é o dia da curadoria,
   que decide o que vem no resto da semana */
function inicioNoDomingo(d){
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - x.getDay());
  return x;
}

/* O domingo da semana a que um dia pertence. Os checks da rotina são
   guardados por esse domingo, então eles não mudam quando a grade desliza. */
function domingoDe(iso){
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() - d.getDay());
  return paraISO(d);
}

/* Sete dias a partir de onde a janela está. A setinha de semana anda 7,
   a de dia anda 1, e "Esta semana" volta a começar no domingo. */
function diasDaMinhaSemana(){
  const base = estado.semanaMinha;
  const inicio = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const lista = [];
  for(let i = 0; i < 7; i++){
    const d = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
    lista.push({ iso: paraISO(d), numero: d.getDate(), semana: d.getDay() });
  }
  return lista;
}

function rotinaDoDia(n){
  return (estado.dados.rotina_semana || []).find(r => Number(r.dia) === Number(n)) || null;
}

/* cada linha vira um passo; linha que começa com ## vira subtítulo */
function passosDaRotina(texto){
  return String(texto || "").split("\n")
    .map(l => l.trim())
    .filter(Boolean)
    .map((linha, i) => linha.indexOf("##") === 0
      ? { tipo:"titulo", texto: linha.replace(/^#+\s*/, ""), i }
      : { tipo:"passo", texto: linha, i });
}

/* o check é guardado por semana: na semana seguinte volta tudo em branco */
function chaveDoPasso(isoDomingo, dia, i){
  return "rot:" + isoDomingo + ":" + dia + ":" + i;
}

/* de onde vem cada linha do dia, e em que coluna mora o texto longo */
const ORIGENS_SEMANA = {
  calendario: { nome:"Calendário",    classe:"p-editar",   campo:"detalhe",   aba:"calendario" },
  conteudos:  { nome:"Conteúdo Shop", classe:"p-funil",    campo:"descricao", aba:"conteudo" },
  treinos:    { nome:"Treino",        classe:"p-pago",     campo:"nota",      aba:"treino" },
  cabelo:     { nome:"Cabelo",        classe:"p-atrasado", campo:"obs",       aba:"cabelo" }
};

function tituloDoItem(origem, x){
  if(origem === "calendario") return x.titulo || "Sem título";
  if(origem === "conteudos")  return x.assunto || "Sem assunto";
  if(origem === "treinos")    return x.o_que || "Treino";
  const passo = passoPorId(x.tipo);
  return passo ? passo.nome : "Lavagem";
}

/* Todo item tem vezinho. No Calendário e no Conteúdo Shop ele mexe no
   status de verdade, o mesmo que aparece na aba de origem. No treino e no
   cabelo, que não têm status, fica guardado à parte, na tabela marcados. */
function temVezinho(){ return true; }

function chaveDeFeito(origem, id){ return "feito:" + origem + ":" + id; }

function itemFeito(origem, linha){
  if(origem === "calendario") return String(linha.status || "") === "feito";
  if(origem === "conteudos")  return String(linha.status || "") === "postado";
  return !!(estado.dados.marcados || {})[chaveDeFeito(origem, linha.id)];
}

async function virarFeito(origem, id){
  const linha = (estado.dados[origem] || []).find(x => String(x.id) === String(id));
  if(!linha) return;
  const agora = itemFeito(origem, linha);

  if(origem === "calendario" || origem === "conteudos"){
    const novo = origem === "calendario"
      ? (agora ? "a fazer" : "feito")
      : (agora ? "editado" : "postado");
    if(!(await gravar(origem, { status: novo }, linha.id))) return;
    await carregarTudo();
  } else {
    await marcarItem(chaveDeFeito(origem, linha.id), !agora);
  }
  desenharMinhaSemana();
}

function itensDoDia(iso){
  const lista = [];
  Object.keys(ORIGENS_SEMANA).forEach(origem => {
    (estado.dados[origem] || [])
      .filter(x => String(x.data || "").slice(0,10) === iso)
      .forEach(x => lista.push({ origem, linha: x }));
  });
  return lista;
}

function desenharMinhaSemana(){
  if(estado.faltando.some(f => String(f).includes("rotina_semana"))){
    pegar("#acoesTopo").innerHTML = "";
    pegar("#area").innerHTML = `
      <div class="recado">
        <p style="margin:0 0 6px"><b>Falta criar a tabela da rotina.</b></p>
        <p style="margin:0">Abra o Supabase, vá em <b>SQL Editor</b>, <b>New query</b>, cole o arquivo
        <b>rotina.sql</b> que está na raiz do site e clique em <b>Run</b>. Depois recarregue esta página.</p>
      </div>`;
    return;
  }

  const dias = diasDaMinhaSemana();
  const hoje = hojeISO();
  const domingo = dias[0].iso;
  const marcados = estado.dados.marcados || {};

  const mes = new Date(dias[6].iso + "T00:00:00").toLocaleDateString("pt-BR", { month:"long" });
  const intervalo = dias[0].numero + " a " + dias[6].numero + " de " + mes;

  /* quanto da rotina da semana já está riscado */
  let totalPassos = 0, feitos = 0;
  dias.forEach(d => {
    const r = rotinaDoDia(d.semana);
    if(!r) return;
    passosDaRotina(r.passos).filter(p => p.tipo === "passo").forEach(p => {
      totalPassos++;
      if(marcados[chaveDoPasso(domingoDe(d.iso), d.semana, p.i)]) feitos++;
    });
  });

  pegar("#acoesTopo").innerHTML = "";

  pegar("#area").innerHTML = `
    <div class="faixa-numeros" style="grid-template-columns:repeat(2,1fr)">
      <div class="numero"><b>${feitos} de ${totalPassos}</b><small>passos da rotina nesta semana</small></div>
      <div class="numero"><b>${dias.reduce((s,d) => s + itensDoDia(d.iso).length, 0)}</b><small>itens marcados nos calendários</small></div>
    </div>

    <section class="cartao">
      <div class="cartao-topo">
        <div class="mes-topo">
          <button class="icone-btn" id="minhaSemanaAnterior" aria-label="Semana anterior">${ICONE.seta}</button>
          <button class="btn-mini passo-dia" id="minhaDiaAnterior" aria-label="Um dia para trás">&lsaquo; dia</button>
          <span class="mes-nome">${seguro(intervalo)}</span>
          <button class="btn-mini passo-dia" id="minhaDiaSeguinte" aria-label="Um dia para frente">dia &rsaquo;</button>
          <button class="icone-btn" id="minhaSemanaSeguinte" aria-label="Próxima semana" style="transform:rotate(180deg)">${ICONE.seta}</button>
          <button class="btn-mini" id="minhaSemanaHoje">Esta semana</button>
        </div>
      </div>
      <div class="cartao-corpo">
        <p class="dica-fonte" style="margin:0 0 12px">A rotina se repete toda semana e os checks zeram no domingo.
        O resto vem dos seus calendários: mexer aqui mexe lá.</p>
        <div class="rolagem rolagem-grade">
          <div class="grade-minha-semana">
            ${dias.map(d => colunaDoDia(d, domingo, hoje, marcados)).join("")}
          </div>
        </div>
        ${painelDoDia(dias, domingo, hoje, marcados)}
        ${bancoDeIdeias()}
      </div>
    </section>`;

  const andar = (quantos) => {
    const d = new Date(estado.semanaMinha);
    d.setDate(d.getDate() + quantos);
    estado.semanaMinha = d;
    desenharMinhaSemana();
  };
  /* a setinha de dia anda o dia aberto; se sair da semana, a semana vai junto */
  const andarDia = (quantos) => {
    const escolhido = new Date(diaEscolhido() + "T00:00:00");
    escolhido.setDate(escolhido.getDate() + quantos);

    const base = new Date(estado.semanaMinha);
    base.setDate(base.getDate() + quantos);

    estado.semanaMinha = base;
    estado.diaMinhaSemana = paraISO(escolhido);
    desenharMinhaSemana();
  };

  pegar("#minhaSemanaAnterior").addEventListener("click", () => andar(-7));
  pegar("#minhaSemanaSeguinte").addEventListener("click", () => andar(7));
  pegar("#minhaDiaAnterior").addEventListener("click", () => andarDia(-1));
  pegar("#minhaDiaSeguinte").addEventListener("click", () => andarDia(1));
  pegar("#minhaSemanaHoje").addEventListener("click", () => {
    estado.semanaMinha = inicioNoDomingo(new Date());
    estado.diaMinhaSemana = hojeISO();
    desenharMinhaSemana();
  });

  ligarMinhaSemana();
  ligarBancoDeIdeias();
}

/* Uma coluna da grade: o resumo do dia, para bater o olho na semana toda. */
function colunaDoDia(d, domingo, hoje, marcados){
  const r = rotinaDoDia(d.semana);
  const soPassos = r ? passosDaRotina(r.passos).filter(p => p.tipo === "passo") : [];
  const prontos = soPassos.filter(p => marcados[chaveDoPasso(domingoDe(d.iso), d.semana, p.i)]).length;
  const itens = itensDoDia(d.iso);
  const tudoFeito = soPassos.length > 0 && prontos === soPassos.length;

  return `
    <button class="col-dia${d.iso === hoje ? " hoje" : ""}${d.iso === diaEscolhido() ? " escolhido" : ""}"
            data-diasemana="${d.iso}">
      <span class="col-topo">
        <span class="col-nome">${NOME_DO_DIA[d.semana].slice(0,3)}</span>
        <span class="col-num">${d.numero}</span>
      </span>
      ${r && r.titulo ? `<span class="col-titulo">${seguro(r.titulo)}</span>` : `<span class="col-vazio">sem rotina</span>`}
      ${soPassos.length ? `<span class="col-conta${tudoFeito ? " cheio" : ""}">${prontos}/${soPassos.length}</span>` : ""}
      ${itens.length ? `<span class="col-itens">${itens.map(({ origem, linha }) =>
        `<span class="col-item${temVezinho(origem) && itemFeito(origem, linha) ? " feito" : ""}"><i class="ponto ${ORIGENS_SEMANA[origem].classe}"></i>${seguro(tituloDoItem(origem, linha))}</span>`
      ).join("")}</span>` : ""}
    </button>`;
}

/* Qual dia está aberto embaixo da grade */
function diaEscolhido(){
  const dias = diasDaMinhaSemana().map(d => d.iso);
  if(estado.diaMinhaSemana && dias.includes(estado.diaMinhaSemana)) return estado.diaMinhaSemana;
  const hoje = hojeISO();
  return dias.includes(hoje) ? hoje : dias[0];
}

/* O painel aberto embaixo: o passo a passo do dia escolhido. */
function painelDoDia(dias, domingo, hoje, marcados){
  const iso = diaEscolhido();
  const d = dias.find(x => x.iso === iso) || dias[0];
  const r = rotinaDoDia(d.semana);
  const passos = r ? passosDaRotina(r.passos) : [];
  const itens = itensDoDia(d.iso);

  return `
    <div class="painel-dia">
      <div class="painel-dia-topo">
        <b>${NOME_DO_DIA[d.semana]}, ${d.numero}</b>
        ${d.iso === hoje ? '<span class="pilula p-pago">hoje</span>' : ""}
      </div>
      <div class="dia-corpo">
        <div class="dia-bloco">
          <div class="dia-bloco-topo">
            <b>${r && r.titulo ? seguro(r.titulo) : "Rotina deste dia"}</b>
            <button class="btn-mini" data-editarrotina="${d.semana}">${r ? "Editar" : "Escrever"}</button>
          </div>
          ${passos.length ? `
            <ul class="passos-rotina">
              ${passos.map(p => p.tipo === "titulo"
                ? `<li class="passo-titulo">${seguro(p.texto)}</li>`
                : (() => {
                    const chave = chaveDoPasso(domingoDe(d.iso), d.semana, p.i);
                    const feito = !!marcados[chave];
                    return `<li class="passo${feito ? " feito" : ""}">
                      <label>
                        <input type="checkbox" data-passo="${seguro(chave)}" ${feito ? "checked" : ""}>
                        <span>${seguro(p.texto)}</span>
                      </label>
                    </li>`;
                  })()
              ).join("")}
            </ul>` : `<p class="dica-fonte" style="margin:6px 0 0">Nada escrito ainda para este dia.</p>`}
        </div>

        <div class="dia-bloco">
          <div class="dia-bloco-topo">
            <b>Só desta semana</b>
            <button class="btn-mini" data-novodia="${d.iso}">${ICONE.mais} Novo item</button>
          </div>
          ${itens.length ? `
            <ul class="itens-do-dia">
              ${itens.map(({ origem, linha }) => {
                const o = ORIGENS_SEMANA[origem];
                const texto = String(linha[o.campo] || "").trim();
                const feito = itemFeito(origem, linha);
                return `<li${feito && temVezinho(origem) ? ' class="feito"' : ""}>
                  ${temVezinho(origem) ? `
                    <button class="vezinho${feito ? " marcado" : ""}"
                            data-feito="${origem}" data-feitoid="${seguro(linha.id)}"
                            aria-pressed="${feito}"
                            title="${feito ? "Desmarcar" : "Marcar como feito"}">${ICONE.certo || "✓"}</button>` : ""}
                  <button class="linha-do-dia" data-origem="${origem}" data-id="${seguro(linha.id)}">
                    <span class="pilula ${o.classe}">${o.nome}</span>
                    <span class="linha-titulo">${seguro(tituloDoItem(origem, linha))}</span>
                    ${texto ? `<span class="linha-tem-texto">tem passo a passo</span>` : ""}
                  </button>
                </li>`;
              }).join("")}
            </ul>` : `<p class="dica-fonte" style="margin:6px 0 0">Nada marcado nos calendários neste dia.</p>`}
        </div>
      </div>
    </div>`;
}

function ligarMinhaSemana(){
  pegarTodos("[data-diasemana]").forEach(b => b.addEventListener("click", () => {
    estado.diaMinhaSemana = b.dataset.diasemana;
    desenharMinhaSemana();
  }));

  pegarTodos("[data-passo]").forEach(c => c.addEventListener("change", async () => {
    const item = c.closest(".passo");
    if(item) item.classList.toggle("feito", c.checked);
    await marcarItem(c.dataset.passo, c.checked);
  }));

  pegarTodos("[data-editarrotina]").forEach(b => b.addEventListener("click", () => {
    formularioRotina(Number(b.dataset.editarrotina));
  }));

  pegarTodos("[data-novodia]").forEach(b => b.addEventListener("click", () => {
    janelaNovoNoDia(b.dataset.novodia);
  }));

  pegarTodos("[data-feito]").forEach(b => b.addEventListener("click", async () => {
    await virarFeito(b.dataset.feito, b.dataset.feitoid);
  }));

  pegarTodos(".linha-do-dia").forEach(b => b.addEventListener("click", () => {
    janelaDoItem(b.dataset.origem, b.dataset.id);
  }));
}

/* ------------------------------------------------------------
   O BANCO DE IDEIAS
   Um cantinho fechado no rodapé da aba. Só abre se você clicar.
   Usar uma ideia cria o item no Calendário, no dia que está aberto,
   e marca a ideia como usada, para ela sair da lista.
   ------------------------------------------------------------ */
function ideiasPorTema(){
  const mapa = {};
  (estado.dados.ideias || []).filter(i => !i.usada).forEach(i => {
    const t = i.tema || "Extra";
    (mapa[t] = mapa[t] || []).push(i);
  });
  return mapa;
}

function bancoDeIdeias(){
  if(estado.faltando.some(f => String(f).includes("ideias"))) return "";
  const mapa = ideiasPorTema();
  const temas = Object.keys(mapa);
  const quantas = temas.reduce((s,t) => s + mapa[t].length, 0);
  const tema = temas.includes(estado.temaIdeia) ? estado.temaIdeia : (temas[0] || "");

  return `
    <details class="banco-ideias"${estado.bancoAberto ? " open" : ""}>
      <summary>Banco de ideias <span class="quantas">${quantas}</span></summary>
      <div class="banco-corpo">
        ${temas.length ? `
          <div class="temas-ideia">
            ${temas.map(t => `<button class="btn-mini${t === tema ? " ligado" : ""}" data-temaideia="${seguro(t)}">${seguro(t)} · ${mapa[t].length}</button>`).join("")}
          </div>
          <ul class="lista-ideias">
            ${(mapa[tema] || []).map(i => `
              <li>
                <span class="ideia-texto">${seguro(i.texto)}</span>
                <span class="ideia-botoes">
                  <button class="btn-mini" data-usarideia="${seguro(i.id)}">Usar neste dia</button>
                  <button class="icone-btn" data-editarideia="${seguro(i.id)}" aria-label="Editar">${ICONE.lapis || ICONE.copiar}</button>
                  <button class="icone-btn apagar" data-apagarideia="${seguro(i.id)}" aria-label="Apagar">${ICONE.lixo}</button>
                </span>
              </li>`).join("")}
          </ul>` : `<p class="dica-fonte" style="margin:0">Nenhuma ideia guardada. Escreva a primeira aqui embaixo.</p>`}
        <form id="novaIdeia" class="nova-ideia">
          <input id="ni-texto" placeholder="Escrever uma ideia nova" autocomplete="off">
          <input id="ni-tema" list="listaTemasIdeia" placeholder="Tema" value="${seguro(tema)}">
          <datalist id="listaTemasIdeia">${temas.map(t => `<option value="${seguro(t)}">`).join("")}</datalist>
          <button type="submit" class="btn btn-simples">Guardar</button>
        </form>
      </div>
    </details>`;
}

function ligarBancoDeIdeias(){
  const caixa = pegar(".banco-ideias");
  if(caixa) caixa.addEventListener("toggle", () => { estado.bancoAberto = caixa.open; });

  pegarTodos("[data-temaideia]").forEach(b => b.addEventListener("click", () => {
    estado.temaIdeia = b.dataset.temaideia;
    estado.bancoAberto = true;
    desenharMinhaSemana();
  }));

  pegarTodos("[data-usarideia]").forEach(b => b.addEventListener("click", async () => {
    const ideia = (estado.dados.ideias || []).find(x => String(x.id) === String(b.dataset.usarideia));
    if(!ideia) return;
    const dia = diaEscolhido();
    if(!confirm('Pôr "' + ideia.texto + '" no Calendário do dia ' + dataBR(dia) + "?")) return;
    const novo = { titulo: ideia.texto, marca:"", tipo:"gravar", data: dia, status:"a fazer", detalhe:"" };
    if(!(await gravar("calendario", novo))) return;
    await gravar("ideias", { usada:true, usada_em: dia }, ideia.id);
    recado("Ideia posta no dia " + dataBR(dia) + ".");
    await carregarTudo();
    desenharMinhaSemana();
  }));

  pegarTodos("[data-editarideia]").forEach(b => b.addEventListener("click", async () => {
    const ideia = (estado.dados.ideias || []).find(x => String(x.id) === String(b.dataset.editarideia));
    if(!ideia) return;
    const texto = prompt("Editar a ideia:", ideia.texto);
    if(texto === null) return;
    if(!texto.trim()){ recado("A ideia não pode ficar vazia.", true); return; }
    if(await gravar("ideias", { texto: texto.trim() }, ideia.id)){
      await carregarTudo();
      desenharMinhaSemana();
    }
  }));

  pegarTodos("[data-apagarideia]").forEach(b => b.addEventListener("click", async () => {
    const ideia = (estado.dados.ideias || []).find(x => String(x.id) === String(b.dataset.apagarideia));
    if(!ideia) return;
    if(!confirm('Apagar a ideia "' + ideia.texto + '"?')) return;
    if(await apagarLinha("ideias", ideia.id)){
      recado("Ideia apagada.");
      await carregarTudo();
      desenharMinhaSemana();
    }
  }));

  const forma = pegar("#novaIdeia");
  if(forma) forma.addEventListener("submit", async (e) => {
    e.preventDefault();
    const texto = pegar("#ni-texto").value.trim();
    const tema = pegar("#ni-tema").value.trim() || "Extra";
    if(!texto){ recado("Escreva a ideia.", true); return; }
    if(await gravar("ideias", { texto, tema })){
      estado.temaIdeia = tema;
      estado.bancoAberto = true;
      recado("Ideia guardada.");
      await carregarTudo();
      desenharMinhaSemana();
    }
  });
}

/* Criar coisa nova sem sair da aba: você escolhe em qual calendário
   ela entra, e o formulário abre já com o dia certo. */
function janelaNovoNoDia(iso){
  abrirJanela("Novo no dia " + dataBR(iso), `
    <p class="porque">Em qual calendário você quer anotar?</p>
    <div class="escolher-onde">
      <button type="button" class="btn btn-simples" data-onde="calendario">Calendário<small>post, gravação, tarefa</small></button>
      <button type="button" class="btn btn-simples" data-onde="conteudos">Conteúdo Shop<small>vídeo de Shop ou app</small></button>
      <button type="button" class="btn btn-simples" data-onde="treinos">Treino<small>o que você treinou</small></button>
      <button type="button" class="btn btn-simples" data-onde="cabelo">Cabelo<small>passo do cronograma</small></button>
    </div>
    <div class="acoes-janela">
      <button type="button" class="btn btn-simples" id="cancelarNovoDia">Cancelar</button>
    </div>
  `);
  pegar("#cancelarNovoDia").addEventListener("click", fecharJanela);

  pegarTodos("[data-onde]").forEach(b => b.addEventListener("click", () => {
    const onde = b.dataset.onde;
    fecharJanela();
    fecharDepois = null;
    if(onde === "calendario") formularioAgenda(null, iso);
    else if(onde === "conteudos") formularioConteudo(null, "", iso);
    else if(onde === "treinos") formularioTreino(null, iso);
    else formularioCabelo(proximoPasso().id, iso, true);
  }));
}

/* Escrever a rotina de um dia da semana: o título e o passo a passo. */
function formularioRotina(dia){
  const r = rotinaDoDia(dia) || { dia, titulo:"", passos:"" };

  abrirJanela("Rotina de " + NOME_DO_DIA[dia].toLowerCase(), `
    <form id="formRotina">
      <div class="campos">
        <div class="campo largo"><label for="rt-titulo">O nome deste dia</label>
          <input id="rt-titulo" placeholder="Ex: Curadoria" value="${seguro(r.titulo)}">
        </div>
        <div class="campo largo"><label>O passo a passo</label>
          <div id="listaPassos" class="blocos-rotina"></div>
          <div class="acoes-passos">
            <button type="button" class="btn btn-simples" id="addSecao">${ICONE.mais} Seção</button>
          </div>
          <p class="dica-fonte" style="margin:8px 0 0">Cada tarefa vira um check. A seção só agrupa as tarefas, tipo "Gump", "PicsArt", "Pole" — e sobe e desce inteira, com as tarefas dela.</p>
        </div>
      </div>
      <div class="acoes-janela">
        <button type="button" class="btn btn-simples" id="cancelarRotina">Cancelar</button>
        <button type="submit" class="btn btn-principal">Salvar</button>
      </div>
    </form>
  `, true);

  const lista = pegar("#listaPassos");

  /* Uma tarefa: o check, o texto e os botões de mexer. */
  function novaTarefa(texto){
    const div = document.createElement("div");
    div.className = "tarefa-linha";
    div.innerHTML = `
      <span class="tarefa-marca">${ICONE.certo}</span>
      <input class="tarefa-campo" value="${seguro(texto || "")}" placeholder="O que fazer">
      <span class="tarefa-botoes">
        <button type="button" class="icone-btn" data-mexer="-1" aria-label="Subir">${ICONE.subir}</button>
        <button type="button" class="icone-btn" data-mexer="1" aria-label="Descer">${ICONE.baixar}</button>
        <button type="button" class="icone-btn apagar" data-tirar-tarefa="1" aria-label="Apagar">${ICONE.lixo}</button>
      </span>`;
    return div;
  }

  /* Um bloco: a seção com as tarefas dela dentro. Sem nome, é o bloco
     solto do começo, para as tarefas que não estão em seção nenhuma. */
  function novoBloco(nome, comNome){
    const div = document.createElement("div");
    div.className = "bloco-rotina" + (comNome ? "" : " solto");
    div.innerHTML = `
      ${comNome ? `
        <div class="bloco-topo">
          <span class="bloco-marca">seção</span>
          <input class="bloco-nome" value="${seguro(nome || "")}" placeholder="Nome da seção, ex: PicsArt">
          <span class="bloco-botoes">
            <button type="button" class="icone-btn" data-mexer-bloco="-1" aria-label="Subir a seção">${ICONE.subir}</button>
            <button type="button" class="icone-btn" data-mexer-bloco="1" aria-label="Descer a seção">${ICONE.baixar}</button>
            <button type="button" class="icone-btn apagar" data-tirar-bloco="1" aria-label="Apagar a seção">${ICONE.lixo}</button>
          </span>
        </div>` : ""}
      <div class="bloco-tarefas"></div>
      <button type="button" class="btn-mini add-tarefa">${ICONE.mais} Tarefa</button>`;
    return div;
  }

  function porBloco(nome, comNome, focar){
    const bloco = novoBloco(nome, comNome);
    lista.appendChild(bloco);
    if(focar){
      const campo = bloco.querySelector(".bloco-nome");
      if(campo) campo.focus();
    }
    return bloco;
  }

  /* monta o que já está salvo: um bloco solto no começo, depois um por seção */
  let atual = porBloco("", false);
  passosDaRotina(r.passos).forEach(p => {
    if(p.tipo === "titulo") atual = porBloco(p.texto, true);
    else atual.querySelector(".bloco-tarefas").appendChild(novaTarefa(p.texto));
  });

  /* o bloco solto só fica se tiver alguma coisa dentro */
  const solto = lista.querySelector(".bloco-rotina.solto");
  if(solto && !solto.querySelector(".tarefa-linha") && lista.children.length > 1) solto.remove();

  pegar("#addSecao").addEventListener("click", () => porBloco("", true, true));

  lista.addEventListener("click", (ev) => {
    const botao = ev.target.closest("button");
    if(!botao) return;
    const bloco = botao.closest(".bloco-rotina");
    if(!bloco) return;

    if(botao.classList.contains("add-tarefa")){
      const caixa = bloco.querySelector(".bloco-tarefas");
      const nova = novaTarefa("");
      caixa.appendChild(nova);
      nova.querySelector(".tarefa-campo").focus();
      return;
    }

    if(botao.dataset.tirarBloco){
      const quantas = bloco.querySelectorAll(".tarefa-linha").length;
      const nome = (bloco.querySelector(".bloco-nome") || {}).value || "esta seção";
      if(quantas && !confirm('Apagar a seção "' + nome + '" e as ' + quantas + " tarefa" + (quantas === 1 ? "" : "s") + " dela?")) return;
      bloco.remove();
      if(!lista.children.length) porBloco("", false);
      return;
    }

    if(botao.dataset.mexerBloco){
      const passo = Number(botao.dataset.mexerBloco);
      if(passo === -1 && bloco.previousElementSibling) lista.insertBefore(bloco, bloco.previousElementSibling);
      if(passo === 1 && bloco.nextElementSibling) lista.insertBefore(bloco.nextElementSibling, bloco);
      return;
    }

    const linha = botao.closest(".tarefa-linha");
    if(!linha) return;
    const caixa = linha.parentElement;

    if(botao.dataset.tirarTarefa){ linha.remove(); return; }

    const passo = Number(botao.dataset.mexer);
    if(passo === -1 && linha.previousElementSibling) caixa.insertBefore(linha, linha.previousElementSibling);
    if(passo === 1 && linha.nextElementSibling) caixa.insertBefore(linha.nextElementSibling, linha);
  });

  pegar("#cancelarRotina").addEventListener("click", fecharJanela);
  pegar("#formRotina").addEventListener("submit", async (e) => {
    e.preventDefault();
    const pedacos = [];
    Array.from(lista.children).forEach(bloco => {
      const campoNome = bloco.querySelector(".bloco-nome");
      const nome = campoNome ? campoNome.value.trim() : "";
      if(nome) pedacos.push("## " + nome);
      Array.from(bloco.querySelectorAll(".tarefa-campo")).forEach(c => {
        const valor = c.value.trim();
        if(valor) pedacos.push(valor);
      });
    });
    const texto = pedacos.join("\n");

    const linha = {
      dia,
      titulo: pegar("#rt-titulo").value.trim(),
      passos: texto
    };
    if(!window.sb){ recado("Sem conexão com o banco.", true); return; }
    try{
      const { error } = await window.sb.from("rotina_semana").upsert(linha, { onConflict:"dia" });
      if(error){ recado("Não consegui salvar: " + error.message, true); return; }
    }catch(err){
      recado("Não consegui salvar agora.", true);
      return;
    }
    fecharJanela();
    recado("Rotina salva.");
    await carregarTudo();
    desenhar();
  });
}

/* Abrir uma linha do dia: ler e escrever o texto longo sem sair da aba. */
function janelaDoItem(origem, id){
  const o = ORIGENS_SEMANA[origem];
  if(!o) return;
  const linha = (estado.dados[origem] || []).find(x => String(x.id) === String(id));
  if(!linha){ recado("Não achei esse item.", true); return; }

  abrirJanela(tituloDoItem(origem, linha), `
    <form id="formItemSemana">
      <p class="porque"><span class="pilula ${o.classe}">${o.nome}</span> ${dataBR(linha.data)}</p>
      <div class="campos">
        <div class="campo largo"><label for="is-texto">O que eu tenho que fazer</label>
          <textarea id="is-texto" rows="14" placeholder="o passo a passo, os ganchos, o que falar">${seguro(linha[o.campo])}</textarea>
        </div>
      </div>
      <div class="acoes-janela">
        <button type="button" class="btn btn-simples" id="irParaAba">Abrir em ${o.nome}</button>
        <button type="button" class="btn btn-simples" id="cancelarItemSemana">Cancelar</button>
        <button type="submit" class="btn btn-principal">Salvar</button>
      </div>
    </form>
  `, true);

  pegar("#cancelarItemSemana").addEventListener("click", fecharJanela);
  pegar("#irParaAba").addEventListener("click", () => {
    fecharJanela();
    estado.aba = o.aba;
    desenhar();
  });

  pegar("#formItemSemana").addEventListener("submit", async (e) => {
    e.preventDefault();
    const campos = {};
    campos[o.campo] = pegar("#is-texto").value.replace(/\r/g, "").trim();
    if(await gravar(origem, campos, linha.id)){
      fecharJanela();
      recado("Salvo.");
      await carregarTudo();
      desenhar();
    }
  });
}

async function marcarItem(chave, marcado){
  estado.dados.marcados[chave] = marcado;
  if(!window.sb) return;
  try{
    const { error } = await window.sb.from("marcados").upsert({ chave, marcado }, { onConflict:"chave" });
    if(error) recado("Marquei aqui na tela, mas não consegui salvar no banco.", true);
  }catch(e){
    recado("Marquei aqui na tela, mas não consegui salvar no banco.", true);
  }
}

function desenharChecklist(){
  pegar("#acoesTopo").innerHTML = "";
  const B = window.Biblioteca;

  if(!B){
    pegar("#area").innerHTML = `<p class="recado">Não encontrei o arquivo js/biblioteca.js. Assim que ele estiver publicado junto com o painel, o conteúdo aparece aqui.</p>`;
    return;
  }

  const abas = `<div class="subabas">${SUBABAS.map(s => `<button class="subaba" data-sub="${s.id}" aria-pressed="${estado.subaba === s.id}">${s.nome}</button>`).join("")}</div>`;
  let corpo = "";

  if(estado.subaba === "checklist")   corpo = blocoChecklist(B.CHECKLIST || []);
  if(estado.subaba === "referencias") corpo = blocoReferencias(B.REFERENCIAS || []);
  if(estado.subaba === "roteiros")    corpo = blocoRoteiros(B.TIPOS || []);
  if(estado.subaba === "ideias")      corpo = blocoIdeias(B.NICHOS || []);
  if(estado.subaba === "revisao")     corpo = blocoRevisao(B.REVISAO || []);

  pegar("#area").innerHTML = abas + corpo;

  pegarTodos("[data-sub]").forEach(b => b.addEventListener("click", () => { estado.subaba = b.dataset.sub; desenharChecklist(); }));

  pegarTodos(".secao-topo").forEach(b => b.addEventListener("click", () => {
    const id = b.dataset.secao;
    estado.secoesAbertas[id] = !estado.secoesAbertas[id];
    desenharChecklist();
  }));

  pegarTodos(".item-check input").forEach(caixa => caixa.addEventListener("change", async () => {
    await marcarItem(caixa.dataset.chave, caixa.checked);
    desenharChecklist();
  }));

  pegarTodos("[data-ref]").forEach(b => b.addEventListener("click", () => {
    const ref = (window.Biblioteca.REFERENCIAS || []).find(r => r.id === b.dataset.ref);
    if(ref) verReferencia(ref);
  }));
}

function blocoChecklist(secoes){
  let totalItens = 0, totalPronto = 0;
  secoes.forEach((s,si) => (s.itens || []).forEach((it,ii) => {
    totalItens++;
    if(estado.dados.marcados["c" + si + "-" + ii]) totalPronto++;
  }));
  const geral = totalItens > 0 ? Math.round((totalPronto / totalItens) * 100) : 0;

  return `
    <section class="cartao">
      <div class="cartao-topo">
        <h2>${totalPronto} de ${totalItens} itens prontos</h2>
        <span style="font-size:.8rem;color:var(--magenta)">${geral}%</span>
      </div>
      <div class="cartao-corpo"><div class="progresso"><i style="width:${geral}%"></i></div></div>
    </section>
    ${secoes.map((s,si) => {
      const itens = s.itens || [];
      const prontos = itens.filter((it,ii) => estado.dados.marcados["c" + si + "-" + ii]).length;
      const pct = itens.length > 0 ? Math.round((prontos / itens.length) * 100) : 0;
      const aberta = !!estado.secoesAbertas["c" + si];
      return `
      <div class="secao-check">
        <button class="secao-topo" data-secao="c${si}" aria-expanded="${aberta}">
          <span style="font-size:1.3rem">${seguro(s.emoji)}</span>
          <span style="flex:1">
            <h3>${seguro(s.nome)}</h3>
            <small>${seguro(s.resumo)}</small>
          </span>
          <span class="barra-mini">
            <span class="progresso"><i style="width:${pct}%"></i></span>
            <small style="font-size:.68rem;color:var(--tinta-suave)">${prontos}/${itens.length}</small>
          </span>
        </button>
        ${aberta ? `
        <div class="secao-corpo">
          <p class="porque">${seguro(s.porque)}</p>
          ${itens.map((it,ii) => {
            const chave = "c" + si + "-" + ii;
            const feito = !!estado.dados.marcados[chave];
            return `<label class="item-check ${feito ? "pronto" : ""}">
              <input type="checkbox" data-chave="${chave}" ${feito ? "checked" : ""}>
              <span><b>${seguro(it.t)}</b><small>${seguro(it.d)}</small></span>
            </label>`;
          }).join("")}
        </div>` : ""}
      </div>`;
    }).join("")}
  `;
}

function blocoReferencias(refs){
  return `
    <section class="cartao">
      <div class="cartao-topo"><h2>Referências de vídeo</h2><span style="font-size:.78rem;color:var(--tinta-suave)">Clique em um cartão para ver a ficha completa.</span></div>
      <div class="cartao-corpo">
        <div class="cartoes-ref">
          ${refs.map(r => `
            <button class="ref" data-ref="${seguro(r.id)}">
              <span class="ref-capa" style="background:linear-gradient(160deg,#ffd9ea,#ffe8f3)">${seguro(r.emoji)}</span>
              <span class="ref-info">
                <b>${seguro(r.titulo)}</b>
                <small>${seguro(r.estilo)} · ${seguro(r.duracao)}<br>${seguro(r.marca)}</small>
              </span>
            </button>`).join("")}
        </div>
      </div>
    </section>`;
}

function verReferencia(r){
  abrirJanela(r.titulo, `
    <p style="margin-top:0"><span class="pilula p-funil">${seguro(r.estilo)}</span> <span class="pilula p-prazo">${seguro(r.duracao)}</span> <span class="pilula p-lead">${seguro(r.audiencia)}</span></p>
    <p class="porque"><b>Gancho:</b> ${seguro(r.gancho)}</p>
    <h3 style="font-size:.9rem;margin-top:16px">Por que funciona</h3><p>${seguro(r.porque)}</p>
    <h3 style="font-size:.9rem;margin-top:14px">O diferencial</h3><p>${seguro(r.diferencial)}</p>
    <h3 style="font-size:.9rem;margin-top:14px">Erro comum</h3><p>${seguro(r.erro)}</p>
    <h3 style="font-size:.9rem;margin-top:14px">Roteiro</h3>
    ${(r.roteiro || []).map(b => `<div class="bloco-tempo"><span class="tempo">${seguro(b.t)}</span><span class="texto">${b.o}</span></div>`).join("")}
    <div class="acoes-janela">
      <button type="button" class="btn btn-simples" id="cancelar">Fechar</button>
      ${r.youtube ? `<a class="btn btn-principal" href="${seguro(r.youtube)}" target="_blank" rel="noopener">Assistir</a>` : ""}
    </div>
  `, true);
  pegar("#cancelar").addEventListener("click", fecharJanela);
}

function blocoRoteiros(tipos){
  return tipos.map((t,i) => {
    const aberta = !!estado.secoesAbertas["t" + i];
    return `
    <div class="secao-check">
      <button class="secao-topo" data-secao="t${i}" aria-expanded="${aberta}">
        <span style="font-size:1.3rem">${seguro(t.emoji)}</span>
        <span style="flex:1"><h3>${seguro(t.nome)}</h3><small>${seguro(t.duracao)}</small></span>
      </button>
      ${aberta ? `
      <div class="secao-corpo">
        <p class="porque"><b>Quando usar:</b> ${seguro(t.porque)}</p>
        ${(t.beats || []).map(b => `<div class="bloco-tempo"><span class="tempo">${seguro(b.t)}</span><span class="texto">${b.o}</span></div>`).join("")}
        ${(t.erros || []).length ? `<h4 style="font-size:.82rem;margin-top:14px">Erros comuns</h4><ul class="lista-simples">${t.erros.map(e => `<li>${seguro(e)}</li>`).join("")}</ul>` : ""}
      </div>` : ""}
    </div>`;
  }).join("");
}

function blocoIdeias(nichos){
  return nichos.map((n,i) => {
    const aberta = !!estado.secoesAbertas["n" + i];
    return `
    <div class="secao-check">
      <button class="secao-topo" data-secao="n${i}" aria-expanded="${aberta}">
        <span style="font-size:1.3rem">${seguro(n.emoji)}</span>
        <span style="flex:1"><h3>${seguro(n.nome)}</h3><small>${(n.ideias || []).length} ideias com gancho pronto</small></span>
      </button>
      ${aberta ? `
      <div class="secao-corpo">
        ${(n.ideias || []).map(idi => `<div class="ideia"><b>${seguro(idi.t)}</b><small>Gancho: ${seguro(idi.gancho)}</small></div>`).join("")}
      </div>` : ""}
    </div>`;
  }).join("");
}

function blocoRevisao(blocos){
  return `
    <section class="cartao">
      <div class="cartao-topo"><h2>Cole aqui o seu roteiro</h2></div>
      <div class="cartao-corpo">
        <textarea class="roteiro" id="meuRoteiro" placeholder="Cole o roteiro que você escreveu e vá conferindo os blocos abaixo."></textarea>
      </div>
    </section>
    ${blocos.map((b,bi) => `
      <section class="cartao">
        <div class="cartao-topo"><h2>${seguro(b.emoji)} ${seguro(b.bloco)}</h2></div>
        <div class="cartao-corpo">
          ${(b.itens || []).map((it,ii) => {
            const chave = "r" + bi + "-" + ii;
            const feito = !!estado.dados.marcados[chave];
            return `<label class="item-check ${feito ? "pronto" : ""}">
              <input type="checkbox" data-chave="${chave}" ${feito ? "checked" : ""}>
              <span><b>${seguro(it.t)}</b><small>${seguro(it.d)}</small></span>
            </label>`;
          }).join("")}
        </div>
      </section>`).join("")}
  `;
}

/* ============================================================
   PORTA DE ENTRADA: confere a sessão antes de mostrar qualquer coisa
   ============================================================ */
async function comecar(){
  if(!window.sb){
    pegar("#verificando").innerHTML = "Não consegui falar com o banco. Recarregue a página em instantes.";
    return;
  }
  let sessao = null;
  try{
    const { data } = await window.sb.auth.getSession();
    sessao = data ? data.session : null;
  }catch(e){ sessao = null; }

  if(!sessao){
    window.location.replace("/login/");
    return;
  }

  estado.email = (sessao.user && sessao.user.email) || "";
  pegar("#meuEmail").textContent = estado.email;

  await carregarTudo();

  pegar("#verificando").remove();
  pegar("#app").hidden = false;

  montarMenu();
  desenhar();
}

/* botões que existem o tempo todo */

/* ============================================================
   ABA 9: MÍDIA KIT

   Mostra a página do mídia kit aqui dentro, sempre a versão
   mais recente que está no ar. Não é uma cópia: é a página
   de verdade, carregada ao vivo.

   Ela fica fora do menu do site e com noindex, então só quem
   recebe o link chega nela.
   ============================================================ */
/* Os endereços embaralhados. Eles existem para o portfólio e o
   mídia kit não ficarem no caminho de curioso. Se um dia vazarem
   demais, me peça para trocar: é só mudar estas duas linhas e
   renomear as pastas. */
const CAMINHO_PORTFOLIO = "/portfolio-k7m2q9/";
const CAMINHO_KIT = "/midia-kit-j8vn3s/";

function enderecoDoKit(){
  /* o "t" muda sempre, para o navegador nunca mostrar uma versão velha */
  return CAMINHO_KIT + "?t=" + Date.now();
}

function desenharMidiaKit(){
  const linkLimpo = window.location.origin + CAMINHO_KIT;

  pegar("#acoesTopo").innerHTML = `
    <button class="btn btn-simples" id="copiarLinkKit">${ICONE.copiar} Copiar o link</button>
    <button class="btn btn-simples" id="baixarKitPdf">${ICONE.baixar} Salvar em PDF</button>
    <a class="btn btn-principal" id="abrirKit" href="${enderecoDoKit()}" target="_blank" rel="noopener">${ICONE.link} Abrir em outra aba</a>`;

  pegar("#area").innerHTML = `
    <div class="aviso-kit">
      <div>
        <b>Esta página não aparece no seu site.</b>
        Ela está fora do menu e marcada para não entrar no Google. Só quem receber o link de você consegue abrir.
      </div>
      <code class="link-kit">${seguro(linkLimpo)}</code>
    </div>

    <section class="cartao">
      <div class="cartao-topo">
        <h2>Como o seu mídia kit está agora</h2>
        <div class="grupo-filtro">
          <button class="filtro" data-kittela="computador" aria-pressed="${estado.kitTela === "computador"}">no computador</button>
          <button class="filtro" data-kittela="celular" aria-pressed="${estado.kitTela === "celular"}">no celular</button>
        </div>
      </div>
      <div class="palco-kit ${estado.kitTela === "celular" ? "estreito" : ""}">
        <iframe id="quadroKit" src="${enderecoDoKit()}" title="Mídia kit de Emellyn Cracco" loading="lazy"></iframe>
      </div>
    </section>

    <section class="cartao">
      <div class="cartao-topo"><h2>Para mudar alguma coisa</h2></div>
      <div class="cartao-corpo">
        <p class="dica-fonte" style="margin:0">
          Os valores, os números e os textos do mídia kit ficam dentro do arquivo da página.
          Para trocar qualquer coisa, me peça: diga o que mudar e eu atualizo e publico.
          Todo mundo que já tiver o link passa a ver a versão nova, sem você precisar reenviar nada.
        </p>
      </div>
    </section>
  `;

  pegarTodos("[data-kittela]").forEach(b => b.addEventListener("click", () => {
    estado.kitTela = b.dataset.kittela;
    desenharMidiaKit();
  }));

  pegar("#copiarLinkKit").addEventListener("click", async () => {
    try{ await navigator.clipboard.writeText(linkLimpo); recado("Link copiado. É só colar no e-mail ou no WhatsApp."); }
    catch(e){ recado("Não consegui copiar. O link é " + linkLimpo, true); }
  });

  pegar("#baixarKitPdf").addEventListener("click", () => {
    const quadro = pegar("#quadroKit");
    try{
      quadro.contentWindow.focus();
      quadro.contentWindow.print();
    }catch(e){
      /* se o navegador não deixar imprimir de dentro do quadro,
         abre a página sozinha para você apertar Ctrl+P */
      window.open(enderecoDoKit(), "_blank", "noopener");
      recado("Abri o mídia kit em outra aba. Aperte Ctrl+P e escolha Salvar como PDF.");
    }
  });
}

/* ============================================================
   ABA 8: PROSPECÇÃO
   Manda a sua apresentação para várias marcas de uma vez.

   De onde saem os e-mails: da sua aba MARCAS, que já existe.
   Nenhum cadastro novo, nenhuma outra tabela de contatos.

   Dois jeitos de entregar:
   1. Resend, que manda sozinho (precisa da chave no Supabase)
   2. Rascunho, o plano B, que monta o e-mail e abre o Gmail
      já preenchido para você só clicar em enviar.

   A chave secreta NUNCA fica aqui. Ela vive no painel do
   Supabase, como segredo da função enviar-emails.
   ============================================================ */

/* o endereço da função que manda os e-mails, montado a partir
   da mesma URL do banco que já está em js/banco.js */
function enderecoDaFuncao(){
  try{
    const base = ((window.BANCO && window.BANCO.url) || "").replace(/\/+$/, "");
    return base ? base + "/functions/v1/enviar-emails" : "";
  }catch(e){ return ""; }
}

/* primeiro nome da marca, para o {{nome}} */
function primeiroNome(nomeCompleto){
  const limpo = String(nomeCompleto || "").trim();
  if(!limpo) return "tudo bem";
  return limpo.split(/\s+/)[0];
}

/* troca {{nome}} e {{marca}} pelo que for daquela marca */
function trocarChaves(texto, marca){
  const nome = primeiroNome(marca && marca.nome);
  const cheio = String((marca && marca.nome) || "").trim() || nome;
  return String(texto || "")
    .replace(/\{\{\s*nome\s*\}\}/gi, nome)
    .replace(/\{\{\s*marca\s*\}\}/gi, cheio);
}

/* transforma o texto simples em um e-mail limpo e bonito.
   Os links que você escrever viram clicáveis sozinhos. */
function textoParaHtml(texto, botaoTexto, botaoLink){
  const paragrafos = String(texto || "")
    .split(/\n\s*\n/)
    .map(p => seguro(p.trim()).replace(/\n/g, "<br>"))
    .filter(Boolean)
    .map(p => p.replace(
      /(https?:\/\/[^\s<]+)/g,
      '<a href="$1" style="color:#e3157f">$1</a>'
    ))
    .map(p => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#2c0620">${p}</p>`)
    .join("");

  const botao = (botaoTexto && botaoLink)
    ? `<p style="margin:26px 0 0"><a href="${seguro(botaoLink)}"
         style="display:inline-block;background:#e3157f;color:#ffffff;text-decoration:none;
                padding:13px 26px;border-radius:999px;font-size:15px;font-weight:600">${seguro(botaoTexto)}</a></p>`
    : "";

  /* E-mail não é site: Gmail, Outlook e afins ignoram metade do CSS.
     Por isso o corpo vai montado em tabela, que é o único jeito que
     todos eles entendem igual. Sem isso o texto encosta na direita. */
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
         style="background:#ffffff;margin:0;padding:0">
  <tr>
    <td align="left" style="padding:26px 20px">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0"
             style="width:100%;max-width:560px">
        <tr>
          <td align="left" style="font-family:Arial,Helvetica,sans-serif;color:#2c0620;text-align:left">
            ${paragrafos}
            ${botao}
            <p style="margin:30px 0 0;padding-top:16px;border-top:1px solid #eeeeee;font-size:12px;color:#8a7080;text-align:left">
              Se você não quiser mais receber meus e-mails, é só responder esta mensagem com a palavra SAIR.
            </p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>`;
}

/* o HTML que vai sair de verdade, conforme o modo escolhido */
function htmlDoEmail(){
  const p = estado.prosp;
  return p.modo === "html"
    ? p.html
    : textoParaHtml(p.texto, p.botaoTexto, p.botaoLink);
}

/* A VERSÃO EM TEXTO SIMPLES.
   Todo e-mail sai em duas versões ao mesmo tempo: a bonita em HTML
   e esta aqui, sem formatação nenhuma. Quem lê escolhe.

   Isso não é capricho: e-mail que vem só em HTML é o sinal mais
   forte de "isso é propaganda" que existe para o Gmail, e é o que
   joga a mensagem na aba Promoções. Mandando as duas, ele entende
   que é correspondência de verdade. */
function textoSimplesDoEmail(){
  const p = estado.prosp;
  let corpo;

  if(p.modo === "texto"){
    corpo = String(p.texto || "").trim();
    if(p.botaoTexto && p.botaoLink){
      corpo += "\n\n" + p.botaoTexto + ": " + p.botaoLink;
    }
  } else {
    /* no modo HTML, tira as marcações e deixa só o que se lê */
    corpo = String(p.html || "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|tr|h[1-6])>/gi, "\n\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  return corpo + "\n\n" +
    "Se você não quiser mais receber meus e-mails, é só responder esta mensagem com a palavra SAIR.";
}

/* ---- quem vai receber ---- */
function listaDeSituacoes(){
  const daBase = (estado.dados.marcas || []).map(m => m.situacao).filter(Boolean);
  return [...new Set(SITUACOES.concat(daBase))];
}

function destinatarios(){
  const todas = estado.dados.marcas || [];
  const p = estado.prosp;
  const fora = { semEmail:0, repetidos:0, descadastrados:0, jaReceberam:0 };

  if(p.publico === "teste"){
    return { lista:[{ nome:"Emellyn Cracco", email:estado.email || "" }], fora };
  }

  let base;
  if(p.publico === "selecionadas")  base = todas.filter(m => m.selecionada);
  else if(p.publico === "todas")    base = todas.slice();
  else                              base = todas.filter(m => String(m.situacao) === p.publico);

  /* sem e-mail não dá para mandar */
  const comEmail = base.filter(m => {
    const tem = String(m.email || "").includes("@");
    if(!tem) fora.semEmail++;
    return tem;
  });

  /* quem pediu SAIR nunca mais recebe */
  const saiu = new Set((estado.dados.email_optout || []).map(o => String(o.email || "").toLowerCase()));

  /* quem já recebeu este mesmo assunto, quando a caixinha está marcada */
  const assunto = String(estado.prosp.assunto || "").trim();
  const jaRecebeu = new Set(
    (estado.dados.email_envios || [])
      .filter(e => e.status === "ok" && String(e.assunto || "") === assunto)
      .map(e => String(e.email || "").toLowerCase())
  );

  /* e-mail repetido, que acontece quando é a mesma agência, manda uma vez só */
  const vistos = new Set();
  const lista = [];
  comEmail.forEach(m => {
    const chave = String(m.email).trim().toLowerCase();
    if(vistos.has(chave)){ fora.repetidos++; return; }
    if(saiu.has(chave)){ fora.descadastrados++; return; }
    if(p.pularRepetidos && assunto && jaRecebeu.has(chave)){ fora.jaReceberam++; return; }
    vistos.add(chave);
    lista.push(m);
  });

  return { lista, fora };
}

/* ---- os números dos cartões coloridos ---- */
function numerosProspeccao(){
  const todas = estado.dados.marcas || [];
  const envios = estado.dados.email_envios || [];
  const faltaMarcas = estado.faltando.some(f => String(f).includes("marcas"));
  const faltaEnvios = estado.faltando.some(f => String(f).includes("email_envios"));
  const faltaOptout = estado.faltando.some(f => String(f).includes("email_optout"));

  const comEmail = todas.filter(m => String(m.email || "").includes("@"));
  const jaReceberam = new Set(envios.filter(e => e.status === "ok").map(e => String(e.email).toLowerCase()));

  return [
    { cor:"principal", valor: faltaMarcas ? "-" : comEmail.length, nome:"marcas com e-mail", pe:"na sua base" },
    { cor:"azul",      valor: faltaMarcas ? "-" : comEmail.filter(m => !jaReceberam.has(String(m.email).toLowerCase())).length, nome:"a enviar", pe:"ainda não receberam nada" },
    { cor:"verde",     valor: faltaEnvios ? "-" : jaReceberam.size, nome:"já receberam", pe:"pelo menos um e-mail" },
    { cor:"vermelho",  valor: faltaEnvios ? "-" : envios.filter(e => e.status === "erro").length, nome:"falhas", pe:"e-mail que voltou" },
    { cor:"ambar",     valor: faltaOptout ? "-" : (estado.dados.email_optout || []).length, nome:"descadastrados", pe:"responderam SAIR" }
  ];
}

/* ============================================================
   A TELA
   ============================================================ */
function desenharProspeccao(){
  const p = estado.prosp;
  const todas = estado.dados.marcas || [];
  const envios = estado.dados.email_envios || [];
  const temAlgumEmail = todas.some(m => String(m.email || "").includes("@"));
  const { lista, fora } = destinatarios();
  const selecionadas = todas.filter(m => m.selecionada && String(m.email || "").includes("@")).length;

  pegar("#acoesTopo").innerHTML = "";

  /* se a base ainda não tem e-mail nenhum, não adianta mostrar a tela de envio */
  if(!temAlgumEmail){
    pegar("#area").innerHTML = `
      <div class="recado">
        <p style="margin:0 0 6px"><b>A sua base ainda está sem e-mail.</b></p>
        <p style="margin:0 0 16px">Os e-mails da Prospecção saem da sua aba Marcas. Cadastre uma marca com e-mail, ou importe a sua planilha, e depois volte aqui.</p>
        <button class="btn btn-principal" id="irParaMarcas">Ir para a aba Marcas</button>
      </div>`;
    pegar("#irParaMarcas").addEventListener("click", () => { estado.aba = "marcas"; desenhar(); });
    return;
  }

  const totalEnviados = envios.filter(e => e.status === "ok").length;
  const exemplo = lista[0] || { nome:"Marca Exemplo" };
  const htmlPrevia = trocarChaves(htmlDoEmail(), exemplo);
  const assuntoPrevia = trocarChaves(p.assunto, exemplo) || "(sem assunto ainda)";

  pegar("#area").innerHTML = `

  <!-- ---------- 1. A CAPA ---------- -->
  <div class="capa-prosp">
    <div class="capa-prosp-texto">
      <span class="capa-prosp-icone" aria-hidden="true">${ICONE.prospeccao}</span>
      <h2>Prospecção</h2>
      <p>Manda a sua apresentação para várias marcas de uma vez, chamando cada uma pelo nome.</p>
      <div class="capa-prosp-etiquetas">
        <span>teste antes, sempre</span>
        <span>a chave vive no Supabase</span>
        <span>quem responde SAIR sai da lista</span>
      </div>
    </div>
    <div class="capa-prosp-numero">
      <b>${totalEnviados || "-"}</b>
      <span>enviados até agora</span>
    </div>
  </div>

  <!-- ---------- 2. OS CARTÕES ---------- -->
  <div class="cartoes-prosp">
    ${numerosProspeccao().map(n => `
      <div class="cartao-prosp cor-${n.cor}">
        <b>${n.valor}</b>
        <span>${n.nome}</span>
        <i>${n.pe}</i>
      </div>`).join("")}
  </div>

  <!-- ---------- 3. FORMULÁRIO E PRÉVIA ---------- -->
  <div class="prosp-grid">

    <div class="prosp-coluna">

      <section class="cartao">
        <div class="cartao-topo"><h2>1. Para quem vai</h2></div>
        <div class="cartao-corpo">
          <p class="dica-fonte">Os e-mails vêm da sua aba <b>Marcas</b>.</p>
          <select class="campo-largo" id="publicoProsp">
            <option value="selecionadas" ${p.publico === "selecionadas" ? "selected" : ""}>só as marcas que eu selecionei (${selecionadas})</option>
            <option value="teste" ${p.publico === "teste" ? "selected" : ""}>só para mim, teste</option>
            <option value="todas" ${p.publico === "todas" ? "selected" : ""}>todas as marcas que têm e-mail</option>
            ${listaDeSituacoes().map(s => `<option value="${seguro(s)}" ${p.publico === s ? "selected" : ""}>só as marcas em ${seguro(s)}</option>`).join("")}
          </select>

          <p class="conta-destino">
            <b>${lista.length}</b> ${lista.length === 1 ? "marca vai receber" : "marcas vão receber"}
            ${fora.semEmail ? `<span class="fora">${fora.semEmail} sem e-mail</span>` : ""}
            ${fora.repetidos ? `<span class="fora">${fora.repetidos} e-mail repetido</span>` : ""}
            ${fora.descadastrados ? `<span class="fora">${fora.descadastrados} descadastrado</span>` : ""}
            ${fora.jaReceberam ? `<span class="fora">${fora.jaReceberam} já receberam</span>` : ""}
          </p>

          ${(p.publico === "selecionadas" && !selecionadas) ? `
            <div class="aviso-prosp">
              Você ainda não selecionou nenhuma marca. Vá na aba Marcas e marque as caixinhas.
              <button class="btn-mini" id="irMarcasSelecionar">ir para Marcas</button>
            </div>` : ""}

          <label class="linha-caixinha">
            <input type="checkbox" id="pularRepetidos" ${p.pularRepetidos ? "checked" : ""}>
            <span>pular quem já recebeu este mesmo assunto</span>
          </label>
        </div>
      </section>

      <section class="cartao">
        <div class="cartao-topo">
          <h2>2. O e-mail</h2>
          <div class="grupo-filtro">
            <button class="filtro" data-modo="texto" aria-pressed="${p.modo === "texto"}">texto fácil</button>
            <button class="filtro" data-modo="html" aria-pressed="${p.modo === "html"}">HTML</button>
          </div>
        </div>
        <div class="cartao-corpo">
          <div class="campo largo">
            <label for="assuntoProsp">Assunto</label>
            <input id="assuntoProsp" value="${seguro(p.assunto)}" placeholder="Parceria de conteúdo com a {{marca}}">
          </div>

          ${p.modo === "texto" ? `
            <div class="campo largo">
              <label for="textoProsp">Texto do e-mail</label>
              <textarea id="textoProsp" rows="11" placeholder="Oi {{nome}}, tudo bem?&#10;&#10;Sou a Emellyn, criadora de conteúdo UGC em Curitiba...">${seguro(p.texto)}</textarea>
            </div>
            <div class="campos">
              <div class="campo">
                <label for="botaoTextoProsp">Texto do botão, opcional</label>
                <input id="botaoTextoProsp" value="${seguro(p.botaoTexto)}" placeholder="Ver meu portfólio">
              </div>
              <div class="campo">
                <label for="botaoLinkProsp">Link do botão</label>
                <input id="botaoLinkProsp" value="${seguro(p.botaoLink)}" placeholder="https://emycracco.com.br">
              </div>
            </div>
          ` : `
            <div class="campo largo">
              <label for="htmlProsp">HTML do e-mail</label>
              <textarea id="htmlProsp" rows="14" class="campo-codigo" placeholder="Cole aqui o HTML pronto do seu e-mail">${seguro(p.html)}</textarea>
            </div>
            <button class="btn btn-simples" id="comecarDoModelo">começar do modelo pronto</button>
            <p class="dica-fonte" style="margin-top:10px">Neste modo sai exatamente o que você colou. O rodapé do SAIR precisa estar no seu HTML.</p>
          `}

          <p class="dica-fonte" style="margin-top:12px">
            Use <b>{{nome}}</b> para o primeiro nome da marca e <b>{{marca}}</b> para o nome completo.
          </p>
        </div>
      </section>

      <section class="cartao">
        <div class="cartao-topo"><h2>3. Enviar</h2></div>
        <div class="cartao-corpo">
          <div class="grupo-filtro" style="margin-bottom:14px">
            <button class="filtro" data-entrega="resend" aria-pressed="${p.entrega === "resend"}">mandar sozinho</button>
            <button class="filtro" data-entrega="rascunho" aria-pressed="${p.entrega === "rascunho"}">rascunho pelo Gmail</button>
          </div>

          ${p.entrega === "resend" ? `
            <p class="dica-fonte">Manda direto, sem você abrir nada. Precisa da chave do Resend guardada no Supabase.</p>
            <div class="acoes-prosp">
              <button class="btn btn-simples" id="enviarTeste">${ICONE.aviao} enviar teste para mim</button>
              <button class="btn btn-principal" id="dispararProsp" ${p.enviando ? "disabled" : ""}>disparar para ${lista.length}</button>
            </div>
            <p class="dica-fonte" style="margin-top:12px">
              Domínio novo pede calma: comece com 20 ou 30 no primeiro dia e vá subindo ao longo de duas semanas, senão você queima o domínio e cai em spam.
            </p>
          ` : `
            <p class="dica-fonte">Monta o e-mail de cada marca e abre o Gmail já preenchido, para você só clicar em enviar. Funciona sem Resend nenhum.</p>
            <div class="acoes-prosp">
              <button class="btn btn-principal" id="abrirFila">montar a fila de ${lista.length}</button>
            </div>
          `}

          ${p.progresso ? `
            <div class="progresso-prosp">
              <div class="progresso-trilho"><div class="progresso-cheio" style="width:${Math.round(100 * p.progresso.feitos / Math.max(1, p.progresso.total))}%"></div></div>
              <span>${p.progresso.feitos} de ${p.progresso.total} enviados</span>
            </div>` : ""}

          ${p.resumo ? `
            <div class="resumo-prosp ${p.resumo.cotaAcabou ? "alerta" : ""}">
              <b>${p.resumo.enviados} enviados, ${p.resumo.falhas} falhas, ${p.resumo.pulados} pulados.</b>
              ${p.resumo.cotaAcabou ? `
                <p>A cota diária do Resend acabou e eu parei na hora, para não perder nada.
                Volte amanhã, cole o mesmo assunto e o mesmo texto, deixe marcada a caixinha
                de pular quem já recebeu, e dispare de novo: ele manda só para os que faltaram.</p>` : ""}
            </div>` : ""}
        </div>
      </section>

    </div>

    <!-- ---------- A PRÉVIA ---------- -->
    <div class="prosp-palco">
      <div class="palco-topo">
        <span class="dica-fonte">Prévia, com o nome de <b>${seguro(exemplo.nome)}</b></span>
        <button class="btn-mini" id="previaCheia">ver em tela cheia</button>
      </div>
      <div class="janela-email">
        <div class="janela-email-topo">
          <span class="avatar-email">E</span>
          <div>
            <b>${seguro(assuntoPrevia)}</b>
            <small>Emellyn Cracco &lt;${seguro(estado.email)}&gt; para você</small>
          </div>
        </div>
        <div class="janela-email-corpo" id="corpoPrevia"></div>
      </div>
      <p class="dica-fonte" style="text-align:center;margin-top:12px">
        Mande o teste para você mesma e abra no celular antes de disparar.
      </p>
    </div>
  </div>

  <!-- ---------- O HISTÓRICO ---------- -->
  <section class="cartao">
    <div class="cartao-topo">
      <h2>Tudo que já saiu</h2>
      <div class="busca">${ICONE.lupa}<input id="buscaHistorico" placeholder="buscar por e-mail" value="${seguro(p.buscaHistorico)}"></div>
    </div>
    <div class="rolagem">
      ${(() => {
        const b = p.buscaHistorico.toLowerCase();
        const linhas = envios.filter(e => !b || String(e.email || "").toLowerCase().includes(b));
        if(!linhas.length) return `<p class="vazio-tabela">${envios.length ? "Nenhum envio com essa busca." : "Nada saiu ainda. Quando você disparar, cada e-mail aparece aqui."}</p>`;
        return `<table>
          <thead><tr><th>Marca</th><th>E-mail</th><th>Assunto</th><th>Quando</th><th>Resultado</th></tr></thead>
          <tbody>${linhas.slice(0, 300).map(e => `
            <tr>
              <td>${seguro(e.marca)}</td>
              <td>${seguro(e.email)}</td>
              <td style="max-width:240px">${seguro(e.assunto)}</td>
              <td>${dataBR(e.criado_em)}</td>
              <td>${e.status === "ok"
                   ? '<span class="pilula p-cliente">entregue</span>'
                   : `<span class="pilula p-parada" title="${seguro(e.erro)}">erro</span>`}</td>
            </tr>`).join("")}</tbody>
        </table>`;
      })()}
    </div>
  </section>
  `;

  /* a prévia entra como texto bruto, não interpretado pelo innerHTML da página */
  const quadro = pegar("#corpoPrevia");
  if(quadro) quadro.innerHTML = htmlPrevia;

  ligarEventosProspeccao(lista);
}

/* ============================================================
   OS BOTÕES DA ABA
   ============================================================ */
function ligarEventosProspeccao(lista){
  const p = estado.prosp;
  const redesenhar = () => desenharProspeccao();

  const sel = pegar("#publicoProsp");
  if(sel) sel.addEventListener("change", () => { p.publico = sel.value; redesenhar(); });

  const irMarcas = pegar("#irMarcasSelecionar");
  if(irMarcas) irMarcas.addEventListener("click", () => { estado.aba = "marcas"; desenhar(); });

  const pular = pegar("#pularRepetidos");
  if(pular) pular.addEventListener("change", () => { p.pularRepetidos = pular.checked; redesenhar(); });

  pegarTodos("[data-modo]").forEach(b => b.addEventListener("click", () => { p.modo = b.dataset.modo; redesenhar(); }));
  pegarTodos("[data-entrega]").forEach(b => b.addEventListener("click", () => { p.entrega = b.dataset.entrega; redesenhar(); }));

  /* os campos guardam o que você escreve sem redesenhar a tela toda,
     para o cursor não pular. A prévia é atualizada na mão. */
  const atualizarPrevia = () => {
    const exemplo = lista[0] || { nome:"Marca Exemplo" };
    const quadro = pegar("#corpoPrevia");
    if(quadro) quadro.innerHTML = trocarChaves(htmlDoEmail(), exemplo);
  };
  const ligarCampo = (id, chave, mexePrevia) => {
    const campo = pegar(id);
    if(!campo) return;
    campo.addEventListener("input", () => {
      p[chave] = campo.value;
      if(mexePrevia) atualizarPrevia();
    });
  };
  ligarCampo("#textoProsp", "texto", true);
  ligarCampo("#htmlProsp", "html", true);
  ligarCampo("#botaoTextoProsp", "botaoTexto", true);
  ligarCampo("#botaoLinkProsp", "botaoLink", true);

  const campoAssunto = pegar("#assuntoProsp");
  if(campoAssunto) campoAssunto.addEventListener("input", () => {
    p.assunto = campoAssunto.value;
    const topo = document.querySelector(".janela-email-topo b");
    const exemplo = lista[0] || { nome:"Marca Exemplo" };
    if(topo) topo.textContent = trocarChaves(p.assunto, exemplo) || "(sem assunto ainda)";
  });

  const modelo = pegar("#comecarDoModelo");
  if(modelo) modelo.addEventListener("click", () => {
    p.html = textoParaHtml(
      p.texto || "Oi {{nome}}, tudo bem?\n\nEscreva aqui a sua apresentação.",
      p.botaoTexto, p.botaoLink
    );
    redesenhar();
  });

  const cheia = pegar("#previaCheia");
  if(cheia) cheia.addEventListener("click", () => {
    const exemplo = lista[0] || { nome:"Marca Exemplo" };
    abrirJanela("Prévia do e-mail",
      `<div class="previa-cheia">${trocarChaves(htmlDoEmail(), exemplo)}</div>`, true);
  });

  const busca = pegar("#buscaHistorico");
  if(busca) busca.addEventListener("input", () => {
    p.buscaHistorico = busca.value;
    redesenhar();
    const novo = pegar("#buscaHistorico");
    novo.focus(); novo.setSelectionRange(novo.value.length, novo.value.length);
  });

  const teste = pegar("#enviarTeste");
  if(teste) teste.addEventListener("click", () => dispararEmails([{ nome:"Emellyn Cracco", email:estado.email }], true));

  const disparar = pegar("#dispararProsp");
  if(disparar) disparar.addEventListener("click", () => confirmarDisparo(lista));

  const fila = pegar("#abrirFila");
  if(fila) fila.addEventListener("click", () => abrirFilaRascunho(lista));
}

/* ============================================================
   A CONFIRMAÇÃO, que nunca pode faltar
   ============================================================ */
function confirmarDisparo(lista){
  const p = estado.prosp;
  if(!String(p.assunto || "").trim()){ recado("Escreva o assunto antes de disparar.", true); return; }
  if(!String(htmlDoEmail() || "").trim()){ recado("Escreva o texto do e-mail antes de disparar.", true); return; }
  if(!lista.length){ recado("Não há nenhuma marca nessa seleção.", true); return; }

  const nomeDaLista = {
    selecionadas:"as marcas que você selecionou",
    teste:"você mesma",
    todas:"todas as marcas com e-mail"
  }[p.publico] || ("as marcas em " + p.publico);

  const semSair = p.modo === "html" && !/sair/i.test(p.html);

  abrirJanela("Confirmar disparo", `
    <p>Este e-mail vai para <b>${lista.length}</b> ${lista.length === 1 ? "marca" : "marcas"}, da lista <b>${seguro(nomeDaLista)}</b>.</p>
    <p><b>Não dá para desfazer.</b> Depois de sair, não tem como voltar atrás.</p>
    ${semSair ? `<div class="aviso-prosp">O seu HTML não tem a palavra SAIR em lugar nenhum. Sem o rodapé de descadastro, quem receber não sabe como pedir para sair.</div>` : ""}
    <div class="acoes-janela">
      <button class="btn btn-simples" id="cancelarDisparo">cancelar</button>
      <button class="btn btn-principal" id="confirmarDisparo">sim, disparar para ${lista.length}</button>
    </div>
  `);
  pegar("#cancelarDisparo").addEventListener("click", fecharJanela);
  pegar("#confirmarDisparo").addEventListener("click", () => { fecharJanela(); dispararEmails(lista, false); });
}

/* ============================================================
   O DISPARO, em lotes de 100
   ============================================================ */
async function dispararEmails(lista, ehTeste){
  const p = estado.prosp;
  if(!String(p.assunto || "").trim()){ recado("Escreva o assunto primeiro.", true); return; }
  if(!lista.length || !lista[0].email){ recado("Não tem para quem mandar.", true); return; }

  const endereco = enderecoDaFuncao();
  if(!endereco){ recado("Não encontrei o endereço do banco. Confira o js/banco.js.", true); return; }

  let token = "";
  try{
    const { data } = await window.sb.auth.getSession();
    token = (data && data.session && data.session.access_token) || "";
  }catch(e){ token = ""; }
  if(!token){ recado("A sua sessão expirou. Entre de novo.", true); return; }

  p.enviando = true;
  p.resumo = null;
  p.progresso = { feitos:0, total:lista.length };
  desenharProspeccao();

  let enviados = 0, falhas = 0, pulados = 0, cotaAcabou = false;
  const html = htmlDoEmail();
  const texto = textoSimplesDoEmail();

  for(let i = 0; i < lista.length; i += 100){
    const lote = lista.slice(i, i + 100);
    let resposta = null;
    try{
      const r = await fetch(endereco, {
        method:"POST",
        headers:{ "Content-Type":"application/json", "Authorization":"Bearer " + token },
        body: JSON.stringify({
          destinatarios: lote.map(m => ({ email:m.email, nome:m.nome })),
          assunto: p.assunto,
          html: html,
          texto: texto          /* a versão sem formatação, que tira da aba Promoções */
        })
      });
      resposta = await r.json();
      if(!r.ok) throw new Error((resposta && resposta.erro) || "A função respondeu com erro.");
    }catch(erro){
      p.enviando = false;
      p.progresso = null;
      p.resumo = { enviados, falhas: falhas + lote.length, pulados, cotaAcabou:false };
      desenharProspeccao();
      recado("Não consegui falar com a função de envio. Confira se ela está publicada no Supabase.", true);
      return;
    }

    enviados += numero(resposta.enviados);
    falhas   += numero(resposta.falhas);
    pulados  += numero(resposta.pulados);
    p.progresso.feitos = Math.min(lista.length, i + lote.length);
    desenharProspeccao();

    if(resposta.cotaAcabou){ cotaAcabou = true; break; }
  }

  /* marca na base quem recebeu, com a data de hoje */
  if(!ehTeste && enviados){
    const hoje = hojeISO();
    for(const m of lista){
      if(m.id) await gravar("marcas", { ultimo_disparo: hoje }, m.id);
    }
  }

  p.enviando = false;
  p.progresso = null;
  p.resumo = { enviados, falhas, pulados, cotaAcabou };
  await carregarTudo();
  desenharProspeccao();

  if(ehTeste){
    recado(enviados ? "Teste enviado. Abra no celular e confira os nomes." : "O teste não saiu, olhe o resumo.", !enviados);
    return;
  }
  /* não limpo a sua seleção sozinho: pergunto antes */
  if(enviados && estado.prosp.publico === "selecionadas") perguntarLimparSelecao();
}

function perguntarLimparSelecao(){
  abrirJanela("Limpar a seleção?", `
    <p>O disparo terminou. Quer desmarcar as caixinhas das marcas que receberam?</p>
    <p class="dica-fonte">Se você pretende mandar para a mesma lista de novo, deixe marcado.</p>
    <div class="acoes-janela">
      <button class="btn btn-simples" id="manterSelecao">manter a seleção</button>
      <button class="btn btn-principal" id="limparAgora">limpar</button>
    </div>
  `);
  pegar("#manterSelecao").addEventListener("click", fecharJanela);
  pegar("#limparAgora").addEventListener("click", async () => {
    fecharJanela();
    const alvos = (estado.dados.marcas || []).filter(m => m.selecionada);
    for(const m of alvos) await gravar("marcas", { selecionada:false }, m.id);
    await carregarTudo();
    desenharProspeccao();
    recado("Seleção limpa.");
  });
}

/* ============================================================
   O PLANO B: A FILA DE RASCUNHOS
   Funciona sem Resend nenhum. Monta o e-mail de cada marca e
   abre o Gmail já preenchido.
   ============================================================ */
function abrirFilaRascunho(lista){
  const p = estado.prosp;
  if(!String(p.assunto || "").trim()){ recado("Escreva o assunto primeiro.", true); return; }
  if(!lista.length){ recado("Não há marcas nessa seleção.", true); return; }
  p.filaRascunho = lista.slice();
  p.posicaoFila = 0;
  mostrarRascunhoAtual();
}

function textoPuroDoEmail(marca){
  const p = estado.prosp;
  if(p.modo === "texto") return trocarChaves(p.texto, marca);
  /* no modo HTML, tira as marcações para o Gmail receber texto legível */
  const limpo = String(trocarChaves(p.html, marca))
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return limpo;
}

function mostrarRascunhoAtual(){
  const p = estado.prosp;
  const fila = p.filaRascunho || [];
  if(p.posicaoFila >= fila.length){
    fecharJanela();
    recado("Fila terminada. Tudo que você marcou como enviada já está registrado.");
    carregarTudo().then(desenharProspeccao);
    return;
  }
  const marca = fila[p.posicaoFila];
  const assunto = trocarChaves(p.assunto, marca);
  const corpo = textoPuroDoEmail(marca);
  const linkGmail = "https://mail.google.com/mail/?view=cm&fs=1" +
    "&to=" + encodeURIComponent(marca.email) +
    "&su=" + encodeURIComponent(assunto) +
    "&body=" + encodeURIComponent(corpo);

  abrirJanela(`Rascunho ${p.posicaoFila + 1} de ${fila.length}`, `
    <p class="dica-fonte">Para <b>${seguro(marca.nome)}</b> &nbsp;·&nbsp; ${seguro(marca.email)}</p>
    <div class="campo largo">
      <label>Assunto</label>
      <input id="rascunhoAssunto" value="${seguro(assunto)}" readonly>
    </div>
    <div class="campo largo">
      <label>Texto</label>
      <textarea id="rascunhoCorpo" rows="10" readonly>${seguro(corpo)}</textarea>
    </div>
    <div class="acoes-janela">
      <button class="btn btn-simples" id="pularRascunho">pular</button>
      <button class="btn btn-simples" id="copiarRascunho">${ICONE.copiar} copiar o texto</button>
      <a class="btn btn-simples" id="abrirGmail" href="${linkGmail}" target="_blank" rel="noopener">abrir no Gmail</a>
      <button class="btn btn-principal" id="marcarEnviada">marquei como enviada</button>
    </div>
  `, true);

  pegar("#pularRascunho").addEventListener("click", () => { p.posicaoFila++; mostrarRascunhoAtual(); });
  pegar("#copiarRascunho").addEventListener("click", async () => {
    try{ await navigator.clipboard.writeText(corpo); recado("Texto copiado."); }
    catch(e){ recado("Não consegui copiar. Selecione o texto e copie na mão.", true); }
  });
  pegar("#marcarEnviada").addEventListener("click", async () => {
    const hoje = hojeISO();
    if(marca.id) await gravar("marcas", { ultimo_disparo: hoje }, marca.id);
    /* registra no histórico, igual ao envio automático */
    if(window.sb){
      try{
        await window.sb.from("email_envios").insert({
          email: marca.email, marca: marca.nome, assunto: assunto, status: "ok", resend_id: "gmail"
        });
      }catch(e){}
    }
    p.posicaoFila++;
    mostrarRascunhoAtual();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  pegar("#fecharJanela").addEventListener("click", fecharJanela);
  /* A janela NÃO fecha mais clicando no fundo escuro. Um clique
     sem querer fora dela apagava tudo que estava sendo digitado.
     Para fechar: o X, o botão Cancelar, ou a tecla Esc. */
  document.addEventListener("keydown", (e) => { if(e.key === "Escape") fecharJanela(); });

  pegar("#abrirMenu").addEventListener("click", () => {
    pegar("#menuLateral").classList.add("aberto");
    pegar("#tapaMenu").classList.add("aberto");
  });
  pegar("#tapaMenu").addEventListener("click", fecharGaveta);

  pegar("#botaoSair").addEventListener("click", async () => {
    try{ await window.sb.auth.signOut(); }catch(e){}
    window.location.replace("/login/");
  });

  comecar();
});
