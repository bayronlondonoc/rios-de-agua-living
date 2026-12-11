// Ríos de Agua Living — versión clásica
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

// Cabecera: blanca al bajar
const cab = $('#cab');
const alScroll = () => cab.classList.toggle('solida', scrollY > 60);
addEventListener('scroll', alScroll, { passive: true }); alScroll();

// Menú en celular
const ham = $('#hamburguesa');
ham.addEventListener('click', () => {
  const abierto = cab.classList.toggle('abierto');
  ham.setAttribute('aria-expanded', abierto);
  ham.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
});
$$('#menu a').forEach(a => a.addEventListener('click', () => { cab.classList.remove('abierto'); ham.setAttribute('aria-expanded', 'false'); }));

// Aparición sobria al bajar
const piezas = $$('.seccion h2, .seccion .texto, .pilares article, .detalles figure, .tabla, .mapa, .galeria .g, .formulario, .cita blockquote');
piezas.forEach(el => el.classList.add('aparece'));
const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); } }), { threshold: 0.12 });
piezas.forEach(el => obs.observe(el));

// Visor de fotos
const visor = $('#visor'), visorImg = $('#visor-img');
$$('.g').forEach(b => {
  b.setAttribute('aria-label', 'Ampliar: ' + b.querySelector('img').alt);
  b.addEventListener('click', () => { visorImg.src = b.dataset.src; visorImg.alt = b.querySelector('img').alt; visor.classList.add('abierto'); $('#visor-cerrar').focus(); });
});
const cerrar = () => visor.classList.remove('abierto');
$('#visor-cerrar').addEventListener('click', cerrar);
visor.addEventListener('click', e => { if (e.target === visor) cerrar(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { cerrar(); cab.classList.remove('abierto'); } });

// Formulario: arma el mensaje y abre WhatsApp (no se guarda nada aquí)
$('#formulario').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  let txt = `Hola, soy ${f.get('nombre').trim()}. Me interesa Ríos de Agua Living (${f.get('interes')}).`;
  const msj = (f.get('mensaje') || '').trim();
  if (msj) txt += ' ' + msj;
  window.open('https://wa.me/573043628887?text=' + encodeURIComponent(txt), '_blank', 'noopener');
});
