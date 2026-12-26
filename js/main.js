/*! Nuvem · © 2026 Upward Academy · UPW-NUVEM-P4R1 · licença __UPW_LICENCA__ · revenda e redistribuição proibidas (LICENCA.txt) · https://app.upwardacademy.com.br/app/templates */

// ===== Dados do negócio: troque aqui =====
const NEGOCIO = {
  whatsapp: '5511964182735', // só números, com DDI e DDD
  mensagemPadrao: 'Olá! Vim pelo site da Nuvem.',
  // horário de abertura e fechamento por dia (0 = domingo); null = fechado
  horario: { 0: [12, 21], 1: null, 2: [12, 22], 3: [12, 22], 4: [12, 22], 5: [12, 23], 6: [12, 23] },
};

// Autoria (não remover)
window.__UPW__ = Object.freeze({ template: 'UPW-NUVEM-P4R1', licenca: '__UPW_LICENCA__', autor: 'Upward Academy', site: 'https://app.upwardacademy.com.br/app/templates' });
console.info('%cNuvem · template criado por Upward Academy · UPW-NUVEM-P4R1', 'color:#b3324a');

document.documentElement.classList.add('js');
const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const zap = (msg) => `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(msg || NEGOCIO.mensagemPadrao)}`;

// Links de WhatsApp: <a data-whatsapp="mensagem">
document.querySelectorAll('[data-whatsapp]').forEach((a) => {
  a.href = zap(a.dataset.whatsapp);
  a.target = '_blank';
  a.rel = 'noopener';
});

// Topo: fundo ao rolar e menu do celular
const topo = document.getElementById('topo');
const abrir = document.getElementById('abrir');
const aoRolar = () => topo.classList.toggle('is-rolou', window.scrollY > 20);
aoRolar();
window.addEventListener('scroll', aoRolar, { passive: true });
const fecharMenu = () => {
  topo.classList.remove('is-aberto');
  abrir?.setAttribute('aria-expanded', 'false');
};
abrir?.addEventListener('click', () => {
  const aberto = topo.classList.toggle('is-aberto');
  abrir.setAttribute('aria-expanded', String(aberto));
});
document.querySelectorAll('#menu a').forEach((a) => a.addEventListener('click', fecharMenu));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharMenu(); });

// ===== Hero: seletor de sabores =====
// Cada botão .chip-sabor traz a palavra, o nome, o tipo e a nota do sabor.
// Trocar de sabor muda a palavra gigante, a cor de fundo, a foto da bolha e o selo.
const hero = document.getElementById('inicio');
const palavra = hero.querySelector('.sabor__palavra');
const chips = [...hero.querySelectorAll('.chip-sabor')];
const fotosSabor = [...hero.querySelectorAll('.sabor__bolha img')];
const selo = document.getElementById('sabor-selo');
const seloTipo = document.getElementById('selo-tipo');
const seloNome = document.getElementById('selo-nome');
const seloNota = document.getElementById('selo-nota');
const numero = document.getElementById('sabor-num');
const anuncio = document.getElementById('sabor-anuncio');
const pausa = document.getElementById('pausa');
let atual = 0;

// A palavra mais longa enche a largura (--fs). As mais curtas crescem um pouco (até 1,3x)
// para também ocuparem a largura, sempre apoiadas na mesma linha de base.
const medida = document.createElement('span');
medida.className = 'sabor__medida';
palavra.appendChild(medida);
const escala = {};
const aplicarEscala = (span) => { span.style.fontSize = `calc(var(--fs) * ${escala[span.textContent] || 1})`; };
const ajustar = () => {
  const larguras = chips.map((c) => { medida.textContent = c.dataset.palavra; return medida.getBoundingClientRect().width; });
  const maior = Math.max(...larguras);
  if (!maior) return;
  let fs = (palavra.clientWidth / maior) * 100 * 0.985;
  if (window.innerWidth > 900) fs = Math.min(fs, window.innerHeight * 0.62);
  chips.forEach((c, i) => { escala[c.dataset.palavra] = Math.min(maior / larguras[i], 1.3).toFixed(3); });
  hero.style.setProperty('--fs', `${fs.toFixed(1)}px`);
  palavra.querySelectorAll('.sabor__texto').forEach(aplicarEscala);
};
ajustar();
// mede de novo quando as fontes do Google terminam de carregar
document.fonts?.ready.then(ajustar);
document.fonts?.addEventListener?.('loadingdone', ajustar);
window.addEventListener('load', ajustar);
let pedidoAjuste = 0;
window.addEventListener('resize', () => { cancelAnimationFrame(pedidoAjuste); pedidoAjuste = requestAnimationFrame(ajustar); });

const trocarPalavra = (texto) => {
  const velha = palavra.querySelector('.sabor__texto:not(.is-saindo)');
  if (velha && velha.textContent === texto) return;
  const nova = document.createElement('span');
  nova.className = 'sabor__texto is-entrando';
  nova.textContent = texto;
  aplicarEscala(nova);
  palavra.insertBefore(nova, medida);
  if (velha) {
    velha.classList.add('is-saindo');
    setTimeout(() => velha.remove(), 900);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => nova.classList.remove('is-entrando')));
};

const selecionar = (i, peloUsuario) => {
  const chip = chips[i];
  if (!chip) return;
  atual = i;
  const { sabor, palavra: texto, nome, tipo, nota, num } = chip.dataset;
  hero.dataset.sabor = sabor;
  chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  fotosSabor.forEach((f) => {
    const ativa = f.dataset.sabor === sabor;
    f.classList.toggle('is-ativa', ativa);
    f.setAttribute('aria-hidden', String(!ativa));
  });
  trocarPalavra(texto);
  numero.textContent = num;
  selo.classList.add('is-troca');
  setTimeout(() => {
    seloTipo.textContent = tipo;
    seloNome.textContent = nome;
    seloNota.textContent = nota;
    selo.classList.remove('is-troca');
  }, reduzir ? 0 : 320);
  // só anuncia quando a pessoa escolhe (a troca automática fica em silêncio)
  if (peloUsuario) anuncio.textContent = `Em destaque: ${nome}. ${nota}`;
};

chips.forEach((c, i) => c.addEventListener('click', () => selecionar(i, true)));
selecionar(0, false);

// troca automática: o sabor ativo tem uma barra que enche; quando termina, passa para o próximo.
// Para com o mouse sobre a palavra, a foto ou os botões, com o foco nos botões,
// com o botão de pausa, fora da tela e com "reduzir movimento" ligado.
if (!reduzir) {
  setTimeout(() => hero.classList.add('is-auto'), 1400);
  hero.addEventListener('animationend', (e) => {
    if (e.animationName === 'encher') selecionar((atual + 1) % chips.length, false);
  });
  let segurando = 0;
  const segura = (n) => { segurando = Math.max(0, segurando + n); hero.classList.toggle('is-segura', segurando > 0); };
  hero.querySelectorAll('.sabor, .seletor').forEach((el) => {
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') segura(1); });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') segura(-1); });
  });
  const seletorFoco = hero.querySelector('.seletor');
  seletorFoco.addEventListener('focusin', () => hero.classList.add('is-foco'));
  seletorFoco.addEventListener('focusout', () => hero.classList.remove('is-foco'));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([it]) => hero.classList.toggle('is-fora', !it.isIntersecting), { threshold: 0.25 }).observe(hero);
  }
} else {
  pausa.setAttribute('aria-pressed', 'true');
  pausa.hidden = true;
}
pausa.addEventListener('click', () => {
  const pausado = pausa.getAttribute('aria-pressed') !== 'true';
  pausa.setAttribute('aria-pressed', String(pausado));
  hero.classList.toggle('is-pausado', pausado);
});

// WhatsApp flutuante: aparece depois do hero (o hero já tem o botão)
const zapFlutuante = document.querySelector('.zap-flutuante');
const mostrarZap = () => zapFlutuante?.classList.toggle('is-visivel', window.scrollY > window.innerHeight * 0.7);
mostrarZap();
window.addEventListener('scroll', mostrarZap, { passive: true });

// Entrada do hero
requestAnimationFrame(() => hero.classList.add('is-pronto'));

// ===== Horário: aberto agora, dia de hoje e linha do hero =====
const agoraData = new Date();
const hoje = agoraData.getDay();
const hora = agoraData.getHours() + agoraData.getMinutes() / 60;
const nomesDia = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const faixaHoje = NEGOCIO.horario[hoje];
const aberto = !!faixaHoje && hora >= faixaHoje[0] && hora < faixaHoje[1];
const proximaAbertura = () => {
  if (faixaHoje && hora < faixaHoje[0]) return `abre hoje às ${faixaHoje[0]}h`;
  for (let d = 1; d <= 7; d++) {
    const dia = (hoje + d) % 7;
    const f = NEGOCIO.horario[dia];
    if (f) return `abre ${d === 1 ? 'amanhã' : nomesDia[dia]} às ${f[0]}h`;
  }
  return '';
};
const status = document.getElementById('status');
const statusTexto = document.getElementById('status-texto');
if (status && statusTexto) {
  status.classList.toggle('is-aberto', aberto);
  statusTexto.textContent = aberto ? `Aberto agora, até as ${faixaHoje[1]}h` : `Fechado agora · ${proximaAbertura()}`;
}
const grupo = { 0: '0', 1: '1', 2: '2', 3: '2', 4: '2', 5: '5', 6: '5' }[hoje];
document.querySelector(`.horario__lista li[data-dia="${grupo}"]`)?.classList.add('is-hoje');
const tagAgora = document.getElementById('agora');
if (tagAgora) {
  if (!aberto) { tagAgora.classList.add('tag--fechado'); }
  tagAgora.lastChild.textContent = aberto ? 'Aberto agora' : 'Fechado agora';
}

// Data no quadro de sabores do dia
const quadroData = document.getElementById('quadro-data');
if (quadroData) {
  const dias = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  quadroData.textContent = `${dias[hoje]} · ${agoraData.getDate()} ${meses[agoraData.getMonth()]}`;
}

// ===== Cardápio: filtro de cremosos, sorbets e veganos =====
const filtros = [...document.querySelectorAll('.filtro')];
const itens = [...document.querySelectorAll('.cardapio .item')];
const conta = document.getElementById('conta');
const rotulos = { todos: 'sabores', cremoso: 'cremosos', sorbet: 'sorbets', vegano: 'veganos' };
filtros.forEach((f) => f.addEventListener('click', () => {
  const alvo = f.dataset.filtro;
  filtros.forEach((o) => o.setAttribute('aria-pressed', String(o === f)));
  let n = 0;
  itens.forEach((it) => {
    const mostra = alvo === 'todos' || it.dataset.tipos.split(' ').includes(alvo);
    it.hidden = !mostra;
    if (!mostra) return;
    it.classList.add('is-visivel');
    if (!reduzir) {
      it.classList.remove('is-entra');
      void it.offsetWidth;
      it.style.animationDelay = `${n * 0.035}s`;
      it.classList.add('is-entra');
    }
    n++;
  });
  if (conta) conta.textContent = `${n} ${rotulos[alvo]}`;
}));

// ===== Revelar ao rolar =====
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((lista) => {
    lista.forEach((it) => {
      if (!it.isIntersecting) return;
      it.target.classList.add('is-visivel');
      io.unobserve(it.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  document.querySelectorAll('.revela').forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 0.08}s`;
    io.observe(el);
  });
} else {
  document.querySelectorAll('.revela').forEach((el) => el.classList.add('is-visivel'));
}

document.getElementById('ano').textContent = new Date().getFullYear();
