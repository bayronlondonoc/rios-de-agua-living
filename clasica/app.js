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
const piezas = $$('.seccion h2, .seccion .texto, .pilares article, .tabla, .galeria .g, .formulario, .cita blockquote').filter(el => !el.matches('.desde-izq, .desde-der, .desde-abajo'));
piezas.forEach(el => el.classList.add('aparece'));
piezas.push(...$$('.desde-izq, .desde-der, .desde-abajo'));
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

// Movimiento al bajar: cada pieza con data-vel se desplaza a su propio ritmo (parallax)
// y la frase de fondo se corre de lado, como en la referencia
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const capas = $$('[data-vel]').map(el => ({ el, v: parseFloat(el.dataset.vel), y: 0 }));
const derivas = $$('[data-deriva]').map(el => ({ el, v: parseFloat(el.dataset.deriva) }));
let pendiente = false;
function mover() {
  pendiente = false;
  const vc = innerHeight / 2;
  for (const c of capas) {
    if (!c.v) continue;
    const r = c.el.getBoundingClientRect();
    const centro = r.top - c.y + r.height / 2;           // posición sin el desplazamiento actual
    if (centro < -innerHeight || centro > innerHeight * 2) continue;
    c.y = (vc - centro) * c.v;
    c.el.style.translate = '0 ' + c.y.toFixed(1) + 'px';
  }
  for (const d of derivas) {
    const r = d.el.getBoundingClientRect();
    d.el.style.translate = ((vc - (r.top + r.height / 2)) * d.v - 120).toFixed(1) + 'px 0';
  }
}
if (!quieto) {
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(mover); } }, { passive: true });
  addEventListener('resize', mover); mover();
}

// Pantalla de bienvenida: blanco → "Ríos de Agua Living" → "Bienvenidos" → página
(function bienvenidaInicial() {
  const intro = $('#intro');
  if (!intro) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { intro.remove(); document.body.classList.remove('con-intro'); return; }
  const nombre = $('#intro-nombre'), bien = $('#intro-bien');
  const t = [];
  let hecho = false;
  const terminar = () => {
    if (hecho) return; hecho = true;
    t.forEach(clearTimeout);
    intro.classList.add('fuera');
    document.body.classList.remove('con-intro');
    setTimeout(() => intro.remove(), 1000);
  };
  t.push(setTimeout(() => nombre.classList.add('ver'), 350));
  t.push(setTimeout(() => { nombre.classList.add('ido'); }, 2500));
  t.push(setTimeout(() => bien.classList.add('ver'), 3100));
  t.push(setTimeout(terminar, 4700));
  $('#intro-saltar').addEventListener('click', terminar);
  addEventListener('keydown', e => { if (e.key === 'Escape') terminar(); });
})();

// Carrusel "Conoce los espacios"
(function carrusel() {
  const pista = $('#pista'), puntos = $('#puntos');
  if (!pista) return;
  const cartas = $$('.carta', pista);
  cartas.forEach(() => puntos.appendChild(document.createElement('i')));
  const paso = () => cartas[0].getBoundingClientRect().width + 28;
  $('.flecha.sig').addEventListener('click', () => {
    const fin = pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 4;
    pista.scrollTo({ left: fin ? 0 : pista.scrollLeft + paso() });
  });
  $('.flecha.ant').addEventListener('click', () => {
    pista.scrollTo({ left: pista.scrollLeft <= 4 ? pista.scrollWidth : pista.scrollLeft - paso() });
  });
  const marcar = () => {
    const i = Math.round(pista.scrollLeft / paso());
    $$('i', puntos).forEach((p, k) => p.classList.toggle('activo', k === Math.min(i, cartas.length - 1)));
  };
  pista.addEventListener('scroll', marcar, { passive: true }); marcar();
})();
