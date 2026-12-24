// true: el botón descarga el juego. Para una versión nueva, publicar la descarga con el nombre 1891-A-SQL-Mystery-Beta.zip
// en https://github.com/marcelomendez6240/detective-brasov-1891/releases
const BETA_LISTA = true;
const ARCHIVO = 'https://github.com/marcelomendez6240/detective-brasov-1891/releases/latest/download/1891-A-SQL-Mystery-Beta.zip';

const raiz = document.documentElement;
const $ = id => document.getElementById(id);

// --- Idioma ---
function ponerIdioma(idioma) {
  raiz.lang = idioma;
  try { localStorage.setItem('idioma', idioma); } catch {}
  dibujar();
}
$('idioma').onclick = () => ponerIdioma(raiz.lang === 'es' ? 'en' : 'es');

// --- Descarga ---
if (BETA_LISTA) {
  document.querySelectorAll('[data-descarga]').forEach(a => a.href = ARCHIVO);
  $('bajar').removeAttribute('aria-disabled');
  $('portada').innerHTML = $('bajar').innerHTML = '<span lang="es">Descargar la beta</span><span lang="en">Download the beta</span>';
  $('estado').innerHTML = '<span lang="es">El tutorial, Actos I a IV. Gratis y sin registrarse.</span><span lang="en">The tutorial, Acts I to IV. Free, with no sign-up.</span>';
}

// --- El caso de ejemplo ---
const gente = [
  ['Albert Weiss', 'cochero', 'coachman', '18:30', 'embarradas', 'muddy', false],
  ['Doina Marcu', 'costurera', 'seamstress', '20:15', 'limpias', 'clean', true],
  ['Emmerich Roth', 'viajante', 'salesman', '19:40', 'embarradas', 'muddy', true],
  ['Ilinca Popa', 'cocinera', 'cook', '17:00', 'limpias', 'clean', true],
  ['Matei Stan', 'leñador', 'woodcutter', '21:45', 'embarradas', 'muddy', true],
  ['Otto Klein', 'músico', 'musician', '20:50', 'embarradas', 'muddy', false]
];
const textos = {
  es: {
    tabla: 'huespedes', columnas: ['nombre', 'oficio', 'llegada', 'botas', 'llave'],
    condiciones: ["llegada < '21:00'", "botas = 'embarradas'", 'llave = TRUE'],
    nadie: 'Seis huéspedes. Todavía puede ser cualquiera.',
    quedan: n => `Quedan ${n}. Falta algo.`,
    uno: 'Queda uno solo: Emmerich Roth, el viajante. Caso cerrado.'
  },
  en: {
    tabla: 'guests', columnas: ['name', 'trade', 'arrival', 'boots', 'key'],
    condiciones: ["arrival < '21:00'", "boots = 'muddy'", 'key = TRUE'],
    nadie: 'Six guests. It could still be anyone.',
    quedan: n => `${n} left. Something is missing.`,
    uno: 'Only one left: Emmerich Roth, the salesman. Case closed.'
  }
};
const pruebas = [p => p[3] < '21:00', p => p[4] === 'embarradas', p => p[6]];
const puestas = [false, true, false];

function dibujar() {
  const ingles = raiz.lang === 'en', t = textos[ingles ? 'en' : 'es'];
  const activas = t.condiciones.filter((_, i) => puestas[i]);
  $('consulta').innerHTML = `<b>SELECT</b> * <b>FROM</b> ${t.tabla}` +
    activas.map((c, i) => `\n<b>${i ? '  AND' : 'WHERE'}</b> ${c.replace('<', '&lt;')}`).join('');
  $('condiciones').innerHTML = t.condiciones.map((c, i) =>
    `<button type="button" id="cond-${i}" aria-pressed="${puestas[i]}">${c.replace('<', '&lt;')}</button>`).join('');
  t.condiciones.forEach((_, i) => $('cond-' + i).onclick = () => {
    puestas[i] = !puestas[i];
    dibujar();
    $('cond-' + i).focus();
  });
  const pasan = gente.filter(p => pruebas.every((f, i) => !puestas[i] || f(p)));
  $('columnas').innerHTML = t.columnas.map(c => `<th scope="col">${c}</th>`).join('');
  $('filas').innerHTML = gente.map(p => {
    const celdas = [p[0], p[ingles ? 2 : 1], p[3], p[ingles ? 5 : 4], p[6] ? 'TRUE' : 'FALSE'];
    const clase = !pasan.includes(p) ? 'fuera' : pasan.length === 1 ? 'unica' : '';
    return `<tr class="${clase}">${celdas.map(c => `<td>${c}</td>`).join('')}</tr>`;
  }).join('');
  $('veredicto').textContent = pasan.length === 1 ? t.uno : activas.length ? t.quedan(pasan.length) : t.nadie;
}

let inicial;
try { inicial = localStorage.getItem('idioma'); } catch {}
ponerIdioma(inicial || (/^es/i.test(navigator.language) ? 'es' : 'en'));
