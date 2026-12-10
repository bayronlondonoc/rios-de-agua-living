// Ríos de Agua Living — interacción de la página
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

// ---------- Estado global ----------
const STATE = { vista: 'llegada', noche: false, girar: false, sonido: false };
let escena = null;

// ---------- Escena 3D (si falla, la página sigue funcionando) ----------
async function iniciar3D() {
  try {
    const { crearEscena } = await import('./escena3d.js');
    escena = crearEscena($('#escena'), {
      alTerminarLlegada: () => $('#btn-llegada').classList.remove('sonando'),
    });
  } catch (e) {
    console.warn('No se pudo cargar el 3D:', e);
    const marco = $('.marco');
    marco.innerHTML = '<img src="assets/fotos/01_lanzamiento_dic2026.jpg" alt="Fachada de Ríos de Agua Living" style="width:100%;height:100%;object-fit:cover">';
  }
}

function marcarVista(nombre) {
  $$('.chips [data-vista]').forEach(b => b.classList.toggle('activo', b.dataset.vista === nombre));
}

function verLlegada() {
  if (!escena) return;
  STATE.vista = 'llegada'; STATE.girar = false;
  $('#btn-girar').classList.remove('activo');
  marcarVista('llegada');
  escena.llegada();
}

$$('.chips [data-vista]').forEach(b => b.addEventListener('click', () => {
  if (!escena) return;
  STATE.vista = b.dataset.vista; STATE.girar = false;
  $('#btn-girar').classList.remove('activo');
  marcarVista(STATE.vista);
  if (STATE.vista === 'llegada') verLlegada(); else escena.vista(STATE.vista);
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
$('#btn-llegada').addEventListener('click', () => {
  $('.hero-3d').scrollIntoView({ behavior: 'smooth', block: 'center' });
  verLlegada();
});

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

// ---------- Arranque ----------
const listo = iniciar3D();
let arrancado = false;
async function arrancar() {
  if (arrancado) return; arrancado = true;
  await listo;
  $('#splash').classList.add('fuera');
  verLlegada();                                      // la llegada en taxi arranca sola
}
addEventListener('load', () => setTimeout(arrancar, 700));
setTimeout(arrancar, 4000);                          // por si algo externo (mapa, fuentes) tarda
