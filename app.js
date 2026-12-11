// Ríos de Agua Living — interacción de la página
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

// ---------- Estado global ----------
const STATE = { intro: false, vista: 'inicio', noche: false, girar: true, sonido: false };
let escena = null;       // edificio del inicio
let introEscena = null;  // llegada en taxi (pantalla completa)
const cargar3D = () => import('./escena3d.js?v=20261210g');

// =====================================================================
//  INTRO: llega el taxi, se baja la persona y entramos en primera persona
// =====================================================================
const intro = $('#intro');
let terminando = false;
let seguro = null;

async function correrIntro() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return terminarIntro(true);
  STATE.intro = true; terminando = false;
  scrollTo(0, 0);
  document.body.classList.add('en-intro');
  intro.classList.remove('fuera', 'entrando', 'lista');
  try {
    const { crearEscena } = await cargar3D();
    introEscena = crearEscena($('#intro-canvas'), { modo: 'intro', alEntrar: () => terminarIntro() });
    intro.classList.add('lista');
    introEscena.iniciar();
    clearTimeout(seguro);
    seguro = setTimeout(() => terminarIntro(), 22000);   // nunca quedarse atrapado en la intro
  } catch (e) {
    console.warn('No se pudo cargar la intro 3D:', e);
    terminarIntro(true);
  }
}

function terminarIntro(rapido = false) {
  if (terminando || !STATE.intro) { if (rapido) mostrarWeb(); return; }
  terminando = true;
  intro.classList.add('entrando');                 // velo crema: "cruzamos la puerta"
  setTimeout(() => {
    intro.classList.add('fuera');
    document.body.classList.remove('en-intro');
    mostrarWeb();
    setTimeout(() => {
      if (introEscena) { introEscena.destruir(); introEscena = null; }
      STATE.intro = false;
    }, 900);
  }, rapido ? 0 : 1300);
}

$('#saltar-intro').addEventListener('click', () => terminarIntro());
addEventListener('keydown', e => { if (e.key === 'Escape' && STATE.intro) terminarIntro(); });

// =====================================================================
//  WEB: edificio 3D del inicio (sin taxi)
// =====================================================================
let webMostrada = false;
async function mostrarWeb() {
  if (webMostrada) return; webMostrada = true;
  document.body.classList.add('web-lista');
  try {
    const { crearEscena } = await cargar3D();
    escena = crearEscena($('#escena'), { modo: 'edificio' });
    $('#btn-girar').classList.add('activo');
  } catch (e) {
    console.warn('No se pudo cargar el 3D:', e);
    $('.marco').innerHTML = '<img src="assets/fotos/01_lanzamiento_dic2026.jpg" alt="Fachada de Ríos de Agua Living" style="width:100%;height:100%;object-fit:cover">';
  }
}

function marcarVista(nombre) {
  $$('.chips [data-vista]').forEach(b => b.classList.toggle('activo', b.dataset.vista === nombre));
}
$$('.chips [data-vista]').forEach(b => b.addEventListener('click', () => {
  if (!escena) return;
  STATE.vista = b.dataset.vista; STATE.girar = false;
  $('#btn-girar').classList.remove('activo');
  marcarVista(STATE.vista);
  escena.vista(STATE.vista);
}));
$('#btn-girar').addEventListener('click', e => {
  if (!escena) return;
  STATE.girar = !STATE.girar;
  e.currentTarget.classList.toggle('activo', STATE.girar);
  escena.girar(STATE.girar);
});
$('#btn-noche').addEventListener('click', e => {
  if (!escena) return;
  STATE.noche = !STATE.noche;
  e.currentTarget.classList.toggle('activo', STATE.noche);
  e.currentTarget.textContent = STATE.noche ? 'Día' : 'Noche';
  $('.marco').classList.toggle('de-noche', STATE.noche);
  escena.noche(STATE.noche);
});
$('#escena').addEventListener('pointerdown', () => {
  STATE.girar = false; $('#btn-girar').classList.remove('activo');
});
$('#btn-llegada').addEventListener('click', () => correrIntro());

// ---------- Navegación sólida al hacer scroll ----------
const nav = $('#nav');
const alScroll = () => nav.classList.toggle('solida', scrollY > 40);
addEventListener('scroll', alScroll, { passive: true }); alScroll();

// ---------- Revelado de secciones ----------
const obs = new IntersectionObserver(entradas => {
  entradas.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); } });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
$$('.revelar').forEach(el => obs.observe(el));

// ---------- Visor de fotos ----------
const visor = $('#visor'), visorImg = $('#visor-img');
$$('.g-item').forEach(b => b.addEventListener('click', () => {
  visorImg.src = b.dataset.src;
  visorImg.alt = b.querySelector('img').alt;
  visor.classList.add('abierto');
  $('#visor-cerrar').focus();
}));
const cerrarVisor = () => visor.classList.remove('abierto');
$('#visor-cerrar').addEventListener('click', cerrarVisor);
visor.addEventListener('click', e => { if (e.target === visor) cerrarVisor(); });
addEventListener('keydown', e => { if (e.key === 'Escape') cerrarVisor(); });

// ---------- Sonido de agua (generado, sin archivos; solo tras un clic) ----------
let audio = null;
function crearRio() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const largo = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(2, largo, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    let ultimo = 0;
    for (let i = 0; i < largo; i++) {                 // ruido marrón ≈ corriente de agua
      const blanco = Math.random() * 2 - 1;
      ultimo = (ultimo + 0.02 * blanco) / 1.02;
      d[i] = ultimo * 3.2;
    }
  }
  const fuente = ctx.createBufferSource(); fuente.buffer = buf; fuente.loop = true;
  const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 900;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.12;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 300;
  lfo.connect(lfoGain).connect(filtro.frequency);
  const vol = ctx.createGain(); vol.gain.value = 0;
  fuente.connect(filtro).connect(vol).connect(ctx.destination);
  fuente.start(); lfo.start();
  return { ctx, vol };
}
$('#btn-sonido').addEventListener('click', e => {
  STATE.sonido = !STATE.sonido;
  e.currentTarget.setAttribute('aria-pressed', STATE.sonido);
  if (!audio) audio = crearRio();
  audio.ctx.resume();
  audio.vol.gain.setTargetAtTime(STATE.sonido ? 0.18 : 0, audio.ctx.currentTime, 0.6);
});

// ---------- Arranque: lo primero que se ve es la llegada ----------
correrIntro();

// ---------- Mapa: lugares cercanos ----------
$$('.lugares button').forEach(b => b.addEventListener('click', () => {
  $$('.lugares button').forEach(x => x.classList.toggle('activo', x === b));
  $('#mapa').src = 'https://www.google.com/maps?q=' + encodeURIComponent(b.dataset.q) + '&z=15&output=embed';
}));

// ---------- Menú: resaltar la sección visible ----------
const enlaces = $$('.links a');
const obsSec = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) enlaces.forEach(a => a.classList.toggle('actual', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => obsSec.observe(s));
