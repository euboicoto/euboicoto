// ============================================================
// BOICOTE — Data Layer
// ============================================================

// --- Países ---
const COUNTRIES = [
  { code: 'BR', name: 'Brasil', flag: '🇧🇷' },
  { code: 'US', name: 'Estados Unidos', flag: '🇺🇸' },
  { code: 'PT', name: 'Portugal', flag: '🇵🇹' },
  { code: 'JP', name: 'Japão', flag: '🇯🇵' }
];

// --- Estados Brasileiros ---
const STATES = [
  { code: 'AC', name: 'Acre' }, { code: 'AL', name: 'Alagoas' },
  { code: 'AM', name: 'Amazonas' }, { code: 'AP', name: 'Amapá' },
  { code: 'BA', name: 'Bahia' }, { code: 'CE', name: 'Ceará' },
  { code: 'DF', name: 'Distrito Federal' }, { code: 'ES', name: 'Espírito Santo' },
  { code: 'GO', name: 'Goiás' }, { code: 'MA', name: 'Maranhão' },
  { code: 'MG', name: 'Minas Gerais' }, { code: 'MS', name: 'Mato Grosso do Sul' },
  { code: 'MT', name: 'Mato Grosso' }, { code: 'PA', name: 'Pará' },
  { code: 'PB', name: 'Paraíba' }, { code: 'PE', name: 'Pernambuco' },
  { code: 'PI', name: 'Piauí' }, { code: 'PR', name: 'Paraná' },
  { code: 'RJ', name: 'Rio de Janeiro' }, { code: 'RN', name: 'Rio Grande do Norte' },
  { code: 'RO', name: 'Rondônia' }, { code: 'RR', name: 'Roraima' },
  { code: 'RS', name: 'Rio Grande do Sul' }, { code: 'SC', name: 'Santa Catarina' },
  { code: 'SE', name: 'Sergipe' }, { code: 'SP', name: 'São Paulo' },
  { code: 'TO', name: 'Tocantins' }
];

// --- Cidades por Estado ---
const CITIES = {
  AC: ['Rio Branco','Cruzeiro do Sul','Sena Madureira'],
  AL: ['Maceió','Arapiraca','Palmeira dos Índios','Rio Largo'],
  AM: ['Manaus','Parintins','Itacoatiara','Manacapuru'],
  AP: ['Macapá','Santana','Laranjal do Jari'],
  BA: ['Salvador','Feira de Santana','Vitória da Conquista','Camaçari','Juazeiro','Ilhéus','Lauro de Freitas','Itabuna'],
  CE: ['Fortaleza','Caucaia','Juazeiro do Norte','Maracanaú','Sobral','Crato'],
  DF: ['Brasília','Taguatinga','Ceilândia','Samambaia','Gama','Sobradinho'],
  ES: ['Vitória','Serra','Vila Velha','Cariacica','Linhares','Cachoeiro de Itapemirim'],
  GO: ['Goiânia','Aparecida de Goiânia','Anápolis','Rio Verde','Luziânia'],
  MA: ['São Luís','Imperatriz','Timon','Caxias','Codó'],
  MG: ['Belo Horizonte','Uberlândia','Contagem','Juiz de Fora','Betim','Montes Claros','Ribeirão das Neves','Uberaba'],
  MS: ['Campo Grande','Dourados','Três Lagoas','Corumbá'],
  MT: ['Cuiabá','Várzea Grande','Rondonópolis','Sinop'],
  PA: ['Belém','Ananindeua','Santarém','Marabá','Castanhal'],
  PB: ['João Pessoa','Campina Grande','Santa Rita','Patos'],
  PE: ['Recife','Caruaru','Olinda','Petrolina','Paulista','Camarajibe'],
  PI: ['Teresina','Parnaíba','Picos','Floriano'],
  PR: ['Curitiba','Londrina','Maringá','Ponta Grossa','Cascavel','Foz do Iguaçu'],
  RJ: ['Rio de Janeiro','São Gonçalo','Duque de Caxias','Nova Iguaçu','Niterói','Belford Roxo','Campos dos Goytacazes'],
  RN: ['Natal','Mossoró','Parnamirim','Caicó'],
  RO: ['Porto Velho','Ji-Paraná','Ariquemes','Vilhena'],
  RR: ['Boa Vista','Rorainópolis','Caracaraí'],
  RS: ['Porto Alegre','Caxias do Sul','Pelotas','Canoas','Santa Maria','Gravataí','Novo Hamburgo'],
  SC: ['Florianópolis','Joinville','Blumenau','São José','Chapecó','Criciúma','Itajaí'],
  SE: ['Aracaju','Nossa Senhora do Socorro','Lagarto','Itabaiana'],
  SP: ['São Paulo','Guarulhos','Campinas','São Bernardo do Campo','Santo André','Osasco','Ribeirão Preto','Sorocaba','São José dos Campos','Santos','Mogi das Cruzes','Diadema','Jundiaí','Piracicaba','Bauru'],
  TO: ['Palmas','Araguaína','Gurupi','Porto Nacional']
};

// --- Categorias ---
const CATEGORIES = [
  { id: 'comercio-fisico',      label: 'Comércio Físico',        icon: '🏪' },
  { id: 'comercio-virtual',     label: 'Comércio Virtual',       icon: '🌐' },
  { id: 'influenciador-artista',label: 'Influenciador / Artista',icon: '🎭' },
  { id: 'alimentacao',          label: 'Alimentação & Delivery', icon: '🍽️' },
  { id: 'prestador',            label: 'Prestador de Serviço',   icon: '🔧' },
  { id: 'empresa',              label: 'Empresa / Corporação',   icon: '🏢' }
];

// --- Filtro de Palavrões (PT-BR) ---
const BAD_WORDS = [
  'merda','porra','caralho','puta','viado','buceta','cu','fdp','vsf','tnc',
  'foda','fodase','piroca','otario','babaca','idiota','imbecil','retardado',
  'canalha','vagabundo','vagabunda','desgraça','desgraçado','arrombado',
  'cuzao','cuzão','lixo','escória','maldito','filhadaputa','filhaDaPuta'
];

function filterBadWords(text) {
  let filtered = text;
  BAD_WORDS.forEach(word => {
    const regex = new RegExp(word, 'gi');
    filtered = filtered.replace(regex, '*'.repeat(word.length));
  });
  // Censurar números de telefone (ex: (11) 99999-9999, 11999999999, +55..., 9999-9999)
  filtered = filtered.replace(/(\+?\d{1,3}[\s.-]?)?(\(?\d{2,3}\)?[\s.-]?)?\d{4,5}[\s.-]?\d{4}/g, '****');
  return filtered;
}

// --- Dados de Exemplo (pré-cadastrados) ---
const SAMPLE_BOYCOTTS = [
  {
    id: 'b001', name: 'Supermercado Econômico', category: 'comercio-fisico',
    state: 'SP', city: 'São Paulo', neighborhood: 'Vila Madalena',
    description: 'Funcionários relatam salários atrasados há mais de 3 meses e condições de trabalho degradantes. Há denúncias de assédio moral sistemático por parte da gerência.',
    proofLinks: ['https://g1.globo.com/exemplo1','https://twitter.com/exemplo2'],
    dateAdded: '2026-10-15', status: 'approved',
    votes: { valid: 142, remove: 23 },
    comments: [
      { name: 'João S.', vote: 'valid', text: 'Trabalhei lá por 2 anos, confirmo tudo que foi relatado. Situação deplorável.', date: '2026-10-20' },
      { name: 'Maria P.', vote: 'valid', text: 'Minha vizinha trabalha lá e me confirmou. Fuja desse lugar!', date: '2026-10-22' },
      { name: 'Carlos M.', vote: 'remove', text: 'Fui lá semana passada e fui bem atendido. Talvez tenha melhorado.', date: '2026-11-01' }
    ]
  },
  {
    id: 'b002', name: 'Loja Fashion & Style', category: 'comercio-fisico',
    state: 'RJ', city: 'Rio de Janeiro', neighborhood: 'Copacabana',
    description: 'Diversas reclamações de racismo contra clientes negros. Funcionários relatam que havia orientação da gerência para "vigiar" clientes por aparência.',
    proofLinks: ['https://g1.globo.com/exemplo3'],
    dateAdded: '2026-09-20', status: 'approved',
    votes: { valid: 318, remove: 12 },
    comments: [
      { name: 'Beatriz A.', vote: 'valid', text: 'Passei por isso pessoalmente. Nunca mais coloco os pés nesse lugar.', date: '2026-09-25' },
      { name: 'Rafael L.', vote: 'valid', text: 'Absurdo! Boicote total a essa loja racista.', date: '2026-10-01' }
    ]
  },
  {
    id: 'b003', name: 'TechBuy Online', category: 'comercio-virtual',
    state: 'MG', city: 'Belo Horizonte', neighborhood: 'Savassi',
    description: 'Site cobra e não entrega. Mais de 500 reclamações no Reclame Aqui sem resolução. Empresa se recusa a realizar estornos dentro do prazo legal.',
    proofLinks: ['https://reclameaqui.com.br/exemplo','https://procon.mg.gov.br/exemplo'],
    dateAdded: '2026-11-01', status: 'approved',
    votes: { valid: 892, remove: 45 },
    comments: [
      { name: 'Fernanda C.', vote: 'valid', text: 'Fui lesada em R$1.200. Estou no Procon há 2 meses sem resolução.', date: '2026-11-05' },
      { name: 'André B.', vote: 'valid', text: 'Golpistas! Nunca comprem nesse site!', date: '2026-11-08' }
    ]
  },
  {
    id: 'b004', name: 'Restaurante Bem-Estar', category: 'alimentacao',
    state: 'RS', city: 'Porto Alegre', neighborhood: 'Moinhos de Vento',
    description: 'Vídeo viral mostra condições insalubres na cozinha. Fiscalização confirmou irregularidades graves no armazenamento de alimentos.',
    proofLinks: ['https://youtube.com/exemplo'],
    dateAdded: '2026-10-30', status: 'approved',
    votes: { valid: 456, remove: 89 },
    comments: [
      { name: 'Luciana T.', vote: 'valid', text: 'Vi o vídeo, horrível. Nunca mais vou lá.', date: '2026-11-01' },
      { name: 'Pedro G.', vote: 'remove', text: 'Fui lá depois da notícia, parece que melhorou. Pode ser segunda chance.', date: '2026-11-15' }
    ]
  },
  {
    id: 'b005', name: 'Clínica Rápida Saúde', category: 'prestador',
    state: 'BA', city: 'Salvador', neighborhood: 'Barra',
    description: 'Cobranças indevidas em procedimentos cobertos por plano de saúde. Pacientes relatam atendimento negligente e recusa de emitir documentação médica.',
    proofLinks: ['https://ans.gov.br/exemplo'],
    dateAdded: '2026-08-10', status: 'approved',
    votes: { valid: 203, remove: 67 },
    comments: [
      { name: 'Sandra M.', vote: 'valid', text: 'Me cobraram R$800 por procedimento que meu plano cobre. Absurdo!', date: '2026-08-15' }
    ]
  },
  {
    id: 'b006', name: 'Construtora VizinhoBom', category: 'empresa',
    state: 'PR', city: 'Curitiba', neighborhood: 'Batel',
    description: 'Entrega de imóveis com mais de 2 anos de atraso. Dezenas de famílias pagando aluguel enquanto aguardam apartamentos prometidos para 2024.',
    proofLinks: ['https://mppr.mp.br/exemplo'],
    dateAdded: '2026-07-05', status: 'approved',
    votes: { valid: 674, remove: 23 },
    comments: [
      { name: 'Rodrigo F.', vote: 'valid', text: 'Estou há 3 anos esperando meu apartamento. Já processei na Justiça.', date: '2026-07-10' },
      { name: 'Camila R.', vote: 'valid', text: 'Nunca comprem imóvel dessa construtora!', date: '2026-07-20' }
    ]
  }
];

const SAMPLE_ADVERTISERS = [
  {
    id: 'a001', ownerName: 'Catarina Rocha', businessName: 'Catarina Rocha - Consultora Ademicon',
    type: 'virtual', category: 'prestador',
    country: 'BR', state: '', city: '', neighborhood: '',
    address: 'Atendimento em todo o Brasil', phone: '21 96541-2449',
    website: 'https://wa.me/5521965412449?text=' + encodeURIComponent('Vi seu anuncio no site Eu Boicoto e gostaria de maiores informacoes'),
    description: 'Consórcio e investimento Ademicon. Planeje hoje, conquiste amanhã!',
    email: 'catarina@ademicon.com.br', status: 'approved', featured: true,
    image: 'assets/ad-catarina.jpg', dateAdded: '2026-12-02'
  },
  {
    id: 'a002', ownerName: 'Doces.com', businessName: 'Doces.com - Confeitaria Afetiva',
    type: 'fisico', category: 'alimentacao',
    country: 'BR', state: '', city: '', neighborhood: '',
    address: 'Encomendas pelo WhatsApp', phone: '21 97640-2822',
    website: 'https://wa.me/5521976402822?text=' + encodeURIComponent('Vi seu anuncio no site Eu Boicoto e gostaria de maiores informacoes'),
    description: 'Cardápio de Natal: Rabanadas recheadas e tradicionais, Pudim, Manjar, Pavê e Banoffee!',
    email: 'contato@docescom.com.br', status: 'approved', featured: true,
    image: 'assets/ad-doces.jpg', dateAdded: '2026-12-02'
  }
];

// ============================================================
// LocalStorage Management
// ============================================================

const KEYS = {
  boycotts: 'boicote_boycotts',
  advertisers: 'boicote_advertisers',
  votes: 'boicote_votes',
  userName: 'boicote_user_name',
  commentCooldowns: 'boicote_comment_cooldowns',
  initialized: 'boicote_initialized',
  adminPass: 'boicote_admin_pass'
};

const ADMIN_PASS_HASH = '8e4d73d10bd7d6aa8a8f300c73834caedaf262c065950911fd0006beab342704';

function initData() {
  if (!localStorage.getItem(KEYS.initialized)) {
    localStorage.setItem(KEYS.boycotts, JSON.stringify([]));
    localStorage.setItem(KEYS.advertisers, JSON.stringify(SAMPLE_ADVERTISERS));
    localStorage.setItem(KEYS.votes, JSON.stringify({}));
    localStorage.setItem(KEYS.adminPass, ADMIN_PASS_HASH);
    localStorage.setItem(KEYS.initialized, 'true');
  }
  if (!localStorage.getItem('boicote_v3_ad')) {
    localStorage.setItem(KEYS.advertisers, JSON.stringify(SAMPLE_ADVERTISERS));
    localStorage.setItem('boicote_v3_ad', 'true');
  }
  if (!localStorage.getItem('boicote_v5_clean')) {
    localStorage.setItem(KEYS.boycotts, JSON.stringify([]));
    localStorage.setItem(KEYS.votes, JSON.stringify({}));
    localStorage.setItem(KEYS.adminPass, ADMIN_PASS_HASH);
    localStorage.setItem('boicote_v5_clean', 'true');
  }
}

function _normMatch(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
}

function getBoycotts(statusFilter = 'approved') {
  let data = JSON.parse(localStorage.getItem(KEYS.boycotts) || '[]');
  const now = Date.now();
  const limitMs = 72 * 60 * 60 * 1000;
  const filtered = data.filter(b => !(b.removeThresholdSince && (now - b.removeThresholdSince >= limitMs)));
  if (filtered.length !== data.length) {
    localStorage.setItem(KEYS.boycotts, JSON.stringify(filtered));
    data = filtered;
  }
  return statusFilter === 'all' ? data : data.filter(b => b.status === statusFilter);
}

function getAllBoycotts() {
  return JSON.parse(localStorage.getItem(KEYS.boycotts) || '[]');
}

function saveBoycott(boycott) {
  const data = getAllBoycotts();
  const idx = data.findIndex(b => b.id === boycott.id);
  if (idx >= 0) data[idx] = boycott;
  else data.push(boycott);
  localStorage.setItem(KEYS.boycotts, JSON.stringify(data));
}

function getAdvertisers(statusFilter = 'approved') {
  const data = JSON.parse(localStorage.getItem(KEYS.advertisers) || '[]');
  return statusFilter === 'all' ? data : data.filter(a => a.status === statusFilter);
}

function getAllAdvertisers() {
  return JSON.parse(localStorage.getItem(KEYS.advertisers) || '[]');
}

function saveAdvertiser(advertiser) {
  const data = getAllAdvertisers();
  const idx = data.findIndex(a => a.id === advertiser.id);
  if (idx >= 0) data[idx] = advertiser;
  else data.push(advertiser);
  localStorage.setItem(KEYS.advertisers, JSON.stringify(data));

  // Se o anunciante estiver na lista de boicotados com mesmo nome e endereço, remove do boicote
  const boycotts = getAllBoycotts();
  const aName = _normMatch(advertiser.name);
  const aAddr = _normMatch(advertiser.address);
  const updatedBoycotts = boycotts.filter(b => {
    if (_normMatch(b.name) !== aName) return true;
    if (aAddr && _normMatch(b.address)) return _normMatch(b.address) !== aAddr;
    return false;
  });
  if (updatedBoycotts.length !== boycotts.length) {
    localStorage.setItem(KEYS.boycotts, JSON.stringify(updatedBoycotts));
  }
}

function getUserVote(boycottId) {
  const votes = JSON.parse(localStorage.getItem(KEYS.votes) || '{}');
  return votes[boycottId] || null;
}

function saveUserVote(boycottId, voteType) {
  const votes = JSON.parse(localStorage.getItem(KEYS.votes) || '{}');
  votes[boycottId] = voteType;
  localStorage.setItem(KEYS.votes, JSON.stringify(votes));
}

function addComment(boycottId, comment) {
  const data = getAllBoycotts();
  const boycott = data.find(b => b.id === boycottId);
  if (!boycott) return;
  if (!boycott.comments) boycott.comments = [];
  boycott.comments.unshift(comment);
  localStorage.setItem(KEYS.boycotts, JSON.stringify(data));
}

function castVote(boycottId, voteType) {
  const prevVote = getUserVote(boycottId);
  const data = getAllBoycotts();
  const boycott = data.find(b => b.id === boycottId);
  if (!boycott) return null;

  if (prevVote) {
    // Revert previous vote
    if (prevVote === 'valid') boycott.votes.valid = Math.max(0, boycott.votes.valid - 1);
    else boycott.votes.remove = Math.max(0, boycott.votes.remove - 1);
  }

  if (prevVote !== voteType) {
    if (voteType === 'valid') boycott.votes.valid++;
    else boycott.votes.remove++;
    saveUserVote(boycottId, voteType);
  } else {
    // Toggle off
    saveUserVote(boycottId, null);
  }

  const totalVotes = (boycott.votes.valid || 0) + (boycott.votes.remove || 0);
  const removePct = totalVotes > 0 ? (boycott.votes.remove / totalVotes) * 100 : 0;
  if (totalVotes > 0 && removePct > 90) {
    if (!boycott.removeThresholdSince) boycott.removeThresholdSince = Date.now();
  } else {
    delete boycott.removeThresholdSince;
  }

  localStorage.setItem(KEYS.boycotts, JSON.stringify(data));
  return boycott;
}

function generateId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

async function checkAdminPass(pass) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pass));
  const hash = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  return hash === (localStorage.getItem(KEYS.adminPass) || ADMIN_PASS_HASH);
}

// Fuzzy search helper
function fuzzyMatch(str, query) {
  str = str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  query = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return str.includes(query);
}

function getStats() {
  const boycotts = getBoycotts('approved');
  const states = [...new Set(boycotts.map(b => b.state).filter(Boolean))];
  return {
    total: boycotts.length,
    todayDenuncias: getAllBoycotts().filter(b => b.status === 'pending').length,
    states: states.length
  };
}

// Normalização para comparação de duplicatas
function normalizeStr(str) {
  if (!str) return '';
  return str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
}

// Verifica duplicata por País + Estado + Cidade + Nome parecido
function checkDuplicateBoycott({ name, country, state, city }) {
  const normName = normalizeStr(name);
  if (normName.length < 3) return [];
  const all = getAllBoycotts();
  return all.filter(b => {
    const bCountry = b.country || 'BR';
    if (country && bCountry !== country) return false;
    if (state && normalizeStr(b.state) !== normalizeStr(state)) return false;
    if (city && normalizeStr(b.city) !== normalizeStr(city)) return false;
    const bName = normalizeStr(b.name);
    return bName === normName || bName.includes(normName) || normName.includes(bName);
  });
}

// Nome do usuário persistente
function getUserName() {
  return localStorage.getItem(KEYS.userName) || '';
}

function saveUserName(name) {
  if (name && name.trim()) {
    localStorage.setItem(KEYS.userName, name.trim());
  }
}

// Bloqueio de 24h por boicotado para depoimentos
const COOLDOWN_MS = 24 * 60 * 60 * 1000;

function canCommentOnBoycott(boycottId) {
  const cooldowns = JSON.parse(localStorage.getItem(KEYS.commentCooldowns) || '{}');
  const lastTime = cooldowns[boycottId];
  if (!lastTime) return { allowed: true, remainingMs: 0 };
  const elapsed = Date.now() - lastTime;
  if (elapsed >= COOLDOWN_MS) return { allowed: true, remainingMs: 0 };
  return { allowed: false, remainingMs: COOLDOWN_MS - elapsed };
}

function recordCommentTimestamp(boycottId) {
  const cooldowns = JSON.parse(localStorage.getItem(KEYS.commentCooldowns) || '{}');
  cooldowns[boycottId] = Date.now();
  localStorage.setItem(KEYS.commentCooldowns, JSON.stringify(cooldowns));
}

// Verifica se anúncio está ativo e dentro do prazo
function isAdActive(ad) {
  if (ad.status !== 'approved') return false;
  if (!ad.expiresAt) return true;
  return new Date(ad.expiresAt).getTime() > Date.now();
}
