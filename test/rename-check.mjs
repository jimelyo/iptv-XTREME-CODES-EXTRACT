// Comprueba el renombrado de canales y categorías contra el portal simulado.
// Uso: node test/mock-portal.mjs  +  node server.mjs --port=7790  +  node test/rename-check.mjs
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
const patch = (path, body) =>
  call(path, {
    method: 'PATCH',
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

const created = await post('/api/sources', {
  name: 'renombres',
  baseUrl: 'http://127.0.0.1:7799',
  username: 'demo',
  password: 'demo',
  kinds: ['live', 'movie', 'series'],
});
check(created.status === 201, `crear lista (${created.status})`);
const id = created.data.id;

let channels = await get(`/api/sources/${id}/channels?kind=live&limit=2`);
const first = channels.data.items[0];
check(first.name === 'Deportes 1 HD', 'el canal empieza con el nombre del portal');
check(!first.customName, 'sin nombre editado al principio');

let response = await patch(`/api/sources/${id}/channels/live/${first.streamId}`, {
  customName: 'DEP 1',
});
check(
  response.data.name === 'DEP 1' &&
    response.data.customName === 'DEP 1' &&
    response.data.originalName === 'Deportes 1 HD',
  'renombrar canal devuelve el nombre nuevo y el original'
);

channels = await get(`/api/sources/${id}/channels?kind=live&q=${encodeURIComponent('DEP 1')}`);
check(
  channels.data.total === 1 && channels.data.items[0].name === 'DEP 1',
  'la búsqueda encuentra el nombre editado'
);

let categories = await get(`/api/sources/${id}/categories?kind=live`);
const deportes = categories.data.items.find((category) => category.categoryId === '1');
check(deportes?.categoryName === 'Deportes', 'la categoría empieza con el nombre del portal');

response = await patch(`/api/sources/${id}/categories/live/1`, { customName: 'DEPORTES HD' });
check(response.data.categoryName === 'DEPORTES HD', 'renombrar categoría');

categories = await get(`/api/sources/${id}/categories?kind=live`);
check(
  categories.data.items.find((category) => category.categoryId === '1').categoryName ===
    'DEPORTES HD',
  'la categoría renombrada aparece en el listado'
);

channels = await get(`/api/sources/${id}/channels?kind=live&q=${encodeURIComponent('Deportes 2')}`);
check(channels.data.items[0].categoryName === 'DEPORTES HD', 'los canales usan el nombre nuevo');

const m3u = await (await fetch(`${base}/api/sources/${id}/export.m3u`)).text();
check(m3u.includes(',DEP 1'), 'el M3U exporta el nombre editado del canal');
check(m3u.includes('group-title="DEPORTES HD"'), 'el M3U exporta el nombre editado de la categoría');

const json = await (await fetch(`${base}/api/sources/${id}/export.json`)).json();
const exported = json.content.live.items.find((item) => item.streamId === String(first.streamId));
check(
  exported.name === 'DEP 1' && exported.originalName === 'Deportes 1 HD',
  'el JSON exporta nombre editado y original'
);

const sync = await post(`/api/sources/${id}/sync`, { kinds: ['live'] });
check(sync.status === 200, `actualizar la lista (${sync.status})`);
channels = await get(`/api/sources/${id}/channels?kind=live&limit=1`);
check(channels.data.items[0].name === 'DEP 1', 'el nombre del canal sobrevive a Actualizar');
categories = await get(`/api/sources/${id}/categories?kind=live`);
check(
  categories.data.items.find((category) => category.categoryId === '1').categoryName ===
    'DEPORTES HD',
  'el nombre de la categoría sobrevive a Actualizar'
);

response = await patch(`/api/sources/${id}/channels/live/${first.streamId}`, { customName: '' });
check(
  response.data.name === 'Deportes 1 HD' && !response.data.customName,
  'vaciar el nombre devuelve el original del canal'
);
response = await patch(`/api/sources/${id}/categories/live/1`, { customName: '' });
check(response.data.categoryName === 'Deportes', 'vaciar el nombre devuelve el original de la categoría');

response = await patch(`/api/sources/${id}/channels/live/999999`, { customName: 'x' });
check(response.status === 404, 'canal inexistente → 404');
response = await patch(`/api/sources/${id}/categories/live/999`, { customName: 'x' });
check(response.status === 404, 'categoría inexistente → 404');
response = await patch('/api/sources/999/channels/live/101', { customName: 'x' });
check(response.status === 404, 'lista inexistente → 404');

await call(`/api/sources/${id}`, { method: 'DELETE' });

console.log(failures ? `\n${failures} comprobación(es) fallida(s)` : '\nTodo correcto');
process.exit(failures ? 1 : 0);
