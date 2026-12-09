// Conferência da LP 500 Moldes de Apliques em Pasta Americana (adaptada do conferir de móveis de alvenaria).
//   node conferir.cjs            -> index.html e promo.html
const fs = require('fs'); process.chdir(__dirname);
// personagens de marca não podem aparecer na página (regra do Heitor, 09/12/2026)
const MARCAS = /batman|super-?homem|mulher-maravilha|homem-aranha|vingador|patrulha canina|chase|marshall|frozen|elsa|mickey|minnie|galinha pintadinha|bluey|peppa|mario|toy story|pok[eé]mon|pikachu|minecraft|hello kitty|kuromi|stitch|turma da m[oô]nica|mcqueen|disney|marvel|\bdc\b/i;
for (const ARQ of ['index.html', 'promo.html']) {
  const h = fs.readFileSync(ARQ, 'utf8'), sc = h.replace(/<!--[\s\S]*?-->/g, '');
  console.log('\n== ' + ARQ);
  const refs = new Set();
  for (const m of sc.matchAll(/(?:src|href|data-zoom)="((?:img|fonts)\/[^"']+)"/g)) refs.add(m[1]);
  for (const m of sc.matchAll(/url\((fonts\/[^)]+)\)/g)) refs.add(m[1]);
  // páginas montadas pelo script (carrossel)
  for (const m of sc.matchAll(/\['([a-z]+-[fm])','/g)) ['img/paginas/', 'img/zoom/'].forEach(d => refs.add(d + m[1] + '.webp'));
  const falta = [...refs].filter(r => !fs.existsSync(r));
  console.log('arquivos referenciados:', refs.size, '| faltando:', falta.length ? falta : 'nenhum');
  const ids = {}; for (const m of sc.matchAll(/ id="([^"]+)"/g)) ids[m[1]] = (ids[m[1]] || 0) + 1;
  const dup = Object.entries(ids).filter(([, v]) => v > 1); console.log('ids duplicados:', dup.length ? dup : 'nenhum');
  const usos = [...new Set([...sc.matchAll(/href="#(i-[a-z]+)"/g)].map(m => m[1]))], sym = [...sc.matchAll(/symbol id="(i-[a-z]+)"/g)].map(m => m[1]);
  const semIco = usos.filter(u => !sym.includes(u)); console.log('ícones sem symbol:', semIco.length ? semIco : 'nenhum');
  const tr = h.split(/\r?\n/).map((l, i) => [i + 1, l]).filter(([, l]) => /TROCAR/.test(l));
  console.log('marcadores TROCAR (inclusive em comentário):', tr.length ? '' : 'nenhum'); tr.forEach(([n, l]) => console.log('  linha ' + n + ': ' + l.trim().slice(0, 110)));
  const texto = sc.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
  const marca = texto.match(MARCAS); console.log('personagem de marca no texto:', marca ? 'ATENÇÃO: ' + marca[0] : 'nenhum');
  console.log('links de checkout:', [...new Set(h.match(/https:\/\/pay\.wiapy\.com\/[A-Za-z0-9_-]+/g) || [])].join(' ') || '(nenhum ainda)');
  console.log('cashflow:', /cashflow\.mentoriaprocesso\.com\/t\/p\.js\?w=[0-9a-f-]{36}&o=[0-9a-f-]{36}/.test(h) ? 'ok' : (ARQ === 'index.html' ? 'FALTA' : '-'));
  if (ARQ === 'index.html') console.log('seletor do back redirect (pay.wiapy.com):', /a\[href\*="pay\.wiapy\.com"\]/.test(h) ? 'ok' : 'FALTA');
}
