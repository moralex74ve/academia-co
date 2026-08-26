/**
 * Descarga imágenes de stock (Unsplash) para cada sección del sitio.
 * Uso: node download-images.mjs
 * Licencia Unsplash: uso comercial gratuito sin atribución requerida.
 */
import { writeFileSync, mkdirSync, existsSync, statSync } from "fs";
import { dirname } from "path";

const UA = {}; // sin headers: la API bloquea UAs de navegador
const sleep = ms => new Promise(r => setTimeout(r, ms));
const IDS_FILE = "assets/images/.photo-ids.json";

// Palabras que delatan fotos fuera de tema en las descripciones
const BAD_WORDS = ["mannequin", "manikin", "doll", "statue", "skateboard", "handstand", "window display", "dummy"];

// path destino | query de búsqueda | palabras clave para elegir mejor resultado | dimensiones
const TARGETS = [
  // ── HERO ──
  { p: "assets/images/hero/bailarina.jpg",   q: "ballet dancer jumping grand jete mid air",    kw: ["jumping", "jete", "air", "leap"],         d: "w=1200&h=1200" },
  { p: "assets/images/hero/violin.jpg",      q: "violin player hands closeup warm",            kw: ["violin", "hands", "musician"],            d: "w=1200&h=1200" },
  { p: "assets/images/hero/paleta.jpg",      q: "artist palette colorful paint brush",         kw: ["palette", "paint"],                       d: "w=1000&h=1000" },
  // ── DISCIPLINAS ──
  { p: "assets/images/disciplinas/instrumentos.jpg",          q: "young pianist playing piano dramatic light",  kw: ["piano", "playing"],              d: "w=1000&h=640" },
  { p: "assets/images/disciplinas/canto.jpg",                 q: "singer microphone stage lights",              kw: ["singer", "microphone", "stage"], d: "w=1000&h=640" },
  { p: "assets/images/disciplinas/pintura.jpg",               q: "children painting easel colorful classroom",  kw: ["children", "easel", "painting"], d: "w=1000&h=640" },
  { p: "assets/images/disciplinas/dibujo.jpg",                q: "pencil drawing sketch artwork hand",          kw: ["sketch", "drawing"],             d: "w=1000&h=640" },
  { p: "assets/images/disciplinas/danza-contemporanea.jpg",   q: "contemporary dancer fabric motion",           kw: ["dancer", "contemporary", "fabric"], d: "w=1000&h=640" },
  { p: "assets/images/disciplinas/danza-clasica.jpg",         q: "ballerina tutu arabesque elegant",            kw: ["ballerina", "tutu", "arabesque"], d: "w=1000&h=640" },
  // ── ALUMNOS (carrusel) ──
  { p: "assets/images/alumnos/alumno-1.jpg", q: "boy learning piano practice",     kw: ["piano", "boy"],       d: "w=700&h=900" },
  { p: "assets/images/alumnos/alumno-2.jpg", q: "girls ballet class studio",       kw: ["ballet", "class"],    d: "w=700&h=900" },
  { p: "assets/images/alumnos/alumno-3.jpg", q: "children painting workshop art",  kw: ["children", "paint"],  d: "w=700&h=900" },
  { p: "assets/images/alumnos/alumno-4.jpg", q: "child learning guitar music lesson teacher",  kw: ["guitar", "child", "lesson"],  d: "w=700&h=900" },
  { p: "assets/images/alumnos/alumno-5.jpg", q: "youth orchestra children instruments", kw: ["orchestra"],     d: "w=700&h=900" },
  { p: "assets/images/alumnos/alumno-6.jpg", q: "modern dance teens rehearsal",    kw: ["dance"],              d: "w=700&h=900" },
  // ── EXPERIENCIA (full-width) ──
  { p: "assets/images/experiencia/orquesta.jpg", q: "symphony orchestra concert warm light", kw: ["orchestra", "concert"], d: "w=1700&h=1150" },
  { p: "assets/images/experiencia/danza.jpg",    q: "dancers warming up ballet academy women practice", kw: ["warming", "academy", "practice"], d: "w=1700&h=1150" },
  // ── GALERÍA ──
  { p: "assets/images/galeria/recital-piano.jpg", q: "piano recital performance hall",  kw: ["recital", "piano"],    d: "w=900&h=1100" },
  { p: "assets/images/galeria/teatro-danza.jpg",  q: "contemporary dance performance stage lights silhouette", kw: ["dance", "performance", "stage"], d: "w=900&h=800" },
  { p: "assets/images/galeria/expo-pintura.jpg",  q: "art exhibition gallery paintings",kw: ["exhibition", "gallery"], d: "w=900&h=800" },
  { p: "assets/images/galeria/canto-ensayo.jpg",  q: "girl singing microphone music school performance", kw: ["singing", "microphone", "girl"], d: "w=900&h=1100" },
  { p: "assets/images/galeria/orquesta.jpg",      q: "string quartet chamber ensemble", kw: ["quartet", "strings"],  d: "w=900&h=1100" },
  { p: "assets/images/galeria/clase-ballet.jpg",  q: "little girls ballet lesson studio practice", kw: ["children", "ballet", "lesson"], d: "w=900&h=800" },
  // ── INSCRIPCIÓN ──
  { p: "assets/images/inscripcion/nino-feliz.jpg", q: "happy child smiling violin music", kw: ["smile", "child", "violin"], d: "w=900&h=1000" },
  // ── PROFESORES (avatares) ──
  { p: "assets/images/profesores/elena-v.jpg",  q: "elegant woman portrait smiling headshot", kw: ["woman", "portrait", "smiling"], d: "w=500&h=500&crop=faces" },
  { p: "assets/images/profesores/rafael-m.jpg", q: "man violinist portrait",          kw: ["man", "portrait", "violin"], d: "w=500&h=500&crop=faces" },
  { p: "assets/images/profesores/sofia-c.jpg",  q: "professional woman singer portrait", kw: ["woman", "portrait", "singer"], d: "w=500&h=500&crop=faces" },
  { p: "assets/images/profesores/diego-t.jpg",  q: "man pianist musician portrait",   kw: ["man", "portrait", "piano"], d: "w=500&h=500&crop=faces" },
  { p: "assets/images/profesores/lucia-r.jpg",  q: "creative woman artist studio portrait", kw: ["woman", "portrait", "artist"], d: "w=500&h=500&crop=faces" },
  { p: "assets/images/profesores/andres-p.jpg", q: "male ballet dancer artistic portrait face", kw: ["ballet", "portrait", "face"], d: "w=500&h=500&crop=faces" },
  // ── TESTIMONIOS ──
  { p: "assets/images/testimonios/maria-g.jpg", q: "smiling middle aged woman portrait", kw: ["smiling", "woman", "portrait"], d: "w=400&h=400&crop=faces" },
];

async function search(query) {
  const url = `https://unsplash.com/napi/search/photos?query=${encodeURIComponent(query)}&per_page=6`;
  let lastStatus = 0;
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, UA);
    lastStatus = res.status;
    if (res.ok) return (await res.json()).results || [];
    if (res.status !== 429) throw new Error(`búsqueda HTTP ${res.status}`);
    console.log(`   ⏳ 429, esperando ${attempt * 15}s…`);
    await sleep(attempt * 15000); // retroceso ante límite de tasa
  }
  throw new Error(`búsqueda HTTP ${lastStatus} tras reintentos`);
}

function pickBest(results, kws) {
  let best = null, bestScore = -1;
  for (const r of results) {
    const text = ((r.alt_description || "") + " " + (r.description || "")).toLowerCase();
    let score = 0;
    kws.forEach((k, i) => { if (text.includes(k)) score += kws.length - i; });
    if (score > bestScore) { bestScore = score; best = r; }
  }
  return best || results[0] || null;
}

const usedIds = new Set(); // evita repetir la misma foto en dos secciones
// Carga IDs de ejecuciones anteriores (persistidos junto a las imágenes)
import { readFileSync } from "fs";
let savedIds = {};
try { savedIds = JSON.parse(readFileSync(IDS_FILE, "utf8")); } catch { /* primera vez */ }
Object.values(savedIds).forEach(id => usedIds.add(id));

function saveIds() {
  try { writeFileSync(IDS_FILE, JSON.stringify(savedIds, null, 2)); } catch {}
}

let ok = 0, skip = 0, fail = 0;
for (const t of TARGETS) {
  if (existsSync(t.p) && statSync(t.p).size > 15000) {
    console.log(`·  ya existe: ${t.p}`);
    skip++;
    continue;
  }
  try {
    mkdirSync(dirname(t.p), { recursive: true });
    const results = await search(t.q);
    // descarta repetidas y fotos fuera de tema (si no queda ninguna, falla esta)
    const fresh = results.filter(r =>
      !usedIds.has(r.id) &&
      !BAD_WORDS.some(w => ((r.alt_description || "") + " " + (r.description || "")).toLowerCase().includes(w))
    );
    const photo = pickBest(fresh, t.kw);
    if (!photo?.urls?.raw) throw new Error("sin resultados nuevos");
    usedIds.add(photo.id);
    savedIds[t.p] = photo.id;
    saveIds();

    // urls.raw ya trae el path correcto del CDN; solo añadimos tamaño/formato
    const url = `${photo.urls.raw}&${t.d}&q=80&fm=jpg&fit=crop`;
    const imgRes = await fetch(url, UA);
    if (!imgRes.ok) throw new Error(`descarga HTTP ${imgRes.status}`);
    const buf = Buffer.from(await imgRes.arrayBuffer());

    writeFileSync(t.p, buf);
    const kb = Math.round(buf.length / 1024);
    const desc = (photo.alt_description || "").slice(0, 58);
    console.log(`✓ ${t.p} ← ${photo.id} (${kb} KB) "${desc}"`);
    ok++;
  } catch (e) {
    console.log(`✗ ${t.p}: ${e.message}`);
    fail++;
  }
  await sleep(1800); // espaciado para respetar límite de tasa
}
console.log(`\nListo: ${ok} descargadas · ${skip} existentes · ${fail} fallidas`);
