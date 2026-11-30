// Comprueba que el orden elegido para las categorías se guarda y se respeta en el M3U.
// Uso: node test/mock-portal.mjs  +  node server.mjs --port=7790  +  node test/order-check.mjs
const base = process.env.CHECK_BASE || 'http://127.0.0.1:7790';

const call = async (path, options = {}) => {
  const response = await fetch(base + path, options);
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
};
const post = (path, body) =>
  call(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
const get = (path) => call(path);

let failures = 0;
function check(condition, message) {
  if (condition) {
    console.log('ok   -', message);
  } else {
    failures += 1;
    console.log('FALLO-', message);
  }
}

async function m3uGroups(id) {
  const text = await (await fetch(`${base}/api/sources/${id}/export.m3u`)).text();
  return [...text.matchAll(/group-title="([^"]*)"/g)].map((match) => match[1]);
}

const firstIndex = (list, value) => list.indexOf(value);

const created = await post('/api/sources', {
  name: 'orden',
  baseUrl: 'http://127.0.0.1:7799',
  username: 'demo',
  password: 'demo',
  kinds: ['live', 'movie'],
  selection: { live: ['3', '1'], movie: ['11', '10'] },
});
check(created.status === 201, `crear lista con orden elegido (${created.status})`);
const id = created.data.id;

const sources = await get('/api/sources');
const source = sources.data.items.find((item) => item.id === id);
check(
  JSON.stringify(source.selection.live) === JSON.stringify(['3', '1']),
  'la selección guarda el orden de TV'
);
check(
  JSON.stringify(source.selection.movie) === JSON.stringify(['11', '10']),
  'la selección guarda el orden de películas'
);

let groups = await m3uGroups(id);
check(groups.length === 7, `el M3U tiene los 7 canales con URL, 4 TV + 3 películas (${groups.length})`);
check(
  firstIndex(groups, 'Cine') < firstIndex(groups, 'Deportes'),
  'TV: Cine sale antes que Deportes (orden elegido)'
);
check(
  firstIndex(groups, 'Comedia') < firstIndex(groups, 'Acción'),
  'películas: Comedia sale antes que Acción (orden elegido)'
);
check(
  firstIndex(groups, 'Acción') > firstIndex(groups, 'Deportes'),
  'los grupos de TV salen antes que los de películas'
);

// El orden nuevo se guarda al re-sincronizar y el M3U lo refleja.
const synced = await post(`/api/sources/${id}/sync`, {
  kinds: ['live'],
  selection: { live: ['1', '3'] },
});
check(synced.status === 200, `reordenar TV y actualizar (${synced.status})`);
groups = await m3uGroups(id);
check(
  firstIndex(groups, 'Deportes') < firstIndex(groups, 'Cine'),
  'TV: tras reordenar, Deportes sale antes que Cine'
);

// Dentro de un mismo grupo se mantiene el orden por número de canal.
const text = await (await fetch(`${base}/api/sources/${id}/export.m3u`)).text();
const deportes = text.slice(text.indexOf('Deportes'), text.indexOf('Cine'));
check(
  deportes.indexOf(',Deportes 1 HD') < deportes.indexOf(',Deportes 2 HD'),
  'dentro del grupo se conserva el orden por número'
);

await call(`/api/sources/${id}`, { method: 'DELETE' });

console.log(failures ? `\n${failures} comprobación(es) fallida(s)` : '\nTodo correcto');
process.exit(failures ? 1 : 0);
