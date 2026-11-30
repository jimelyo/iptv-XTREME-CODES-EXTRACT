// Portal Xtreme Codes de prueba: responde a player_api.php con datos de ejemplo.
// Uso: node test/mock-portal.mjs  (escucha en http://127.0.0.1:7799)
import http from 'node:http';

const PORT = Number(process.env.MOCK_PORT || 7799);
const USER = process.env.MOCK_USER || 'demo';
const PASS = process.env.MOCK_PASS || 'demo';

const LIVE_CATEGORIES = [
  { category_id: '1', category_name: 'Deportes', parent_id: 0 },
  { category_id: '2', category_name: 'Noticias', parent_id: 0 },
  { category_id: '3', category_name: 'Cine', parent_id: 0 },
];

const LIVE = [
  { num: 1, name: 'Deportes 1 HD', stream_id: 101, category_id: '1', epg_channel_id: 'dep1.es' },
  { num: 2, name: 'Deportes 2 HD', stream_id: 102, category_id: '1', epg_channel_id: 'dep2.es' },
  { num: 3, name: 'Noticias 24', stream_id: 201, category_id: '2', epg_channel_id: 'news24.es' },
  { num: 4, name: 'Cine Clásico', stream_id: 301, category_id: '3', epg_channel_id: '' },
  { num: 5, name: 'Cine Acción', stream_id: 302, category_id: '3', epg_channel_id: 'accion.es' },
].map((item) => ({
  ...item,
  stream_type: 'live',
  stream_icon: `http://127.0.0.1:${PORT}/logo/${item.stream_id}.png`,
  added: '1700000000',
  custom_sid: '',
  tv_archive: 1,
  direct_source: '',
  tv_archive_duration: 7,
}));

const VOD_CATEGORIES = [
  { category_id: '10', category_name: 'Acción', parent_id: 0 },
  { category_id: '11', category_name: 'Comedia', parent_id: 0 },
];

const VOD = [
  {
    num: 1,
    name: 'Persecución Final',
    stream_id: 9001,
    category_id: '10',
    container_extension: 'mkv',
    rating: '7.4',
    plot: 'Un thriller de persecuciones sin descanso.',
    genre: 'Acción',
    releasedate: '2021-05-14',
    added: '1700000001',
  },
  {
    num: 2,
    name: 'Vecinos Insufribles',
    stream_id: 9002,
    category_id: '11',
    container_extension: 'mp4',
    rating: '6.1',
    plot: 'Comedia sobre una comunidad de vecinos imposible.',
    genre: 'Comedia',
    releasedate: '2019-09-02',
    added: '1700000002',
  },
  {
    num: 3,
    name: 'Noche en la Ciudad',
    stream_id: 9003,
    category_id: '10',
    container_extension: 'mp4',
    rating: '8.0',
    plot: 'Drama nocturno en una ciudad que no duerme.',
    genre: 'Drama',
    releasedate: '2022-11-30',
    added: '1700000003',
  },
].map((item) => ({
  ...item,
  stream_type: 'movie',
  stream_icon: `http://127.0.0.1:${PORT}/cover/${item.stream_id}.jpg`,
  custom_sid: '',
  direct_source: '',
}));

const SERIES_CATEGORIES = [
  { category_id: '20', category_name: 'Drama', parent_id: 0 },
  { category_id: '21', category_name: 'Documentales', parent_id: 0 },
];

const SERIES = [
  {
    num: 1,
    name: 'Frontera Norte',
    series_id: 501,
    category_id: '20',
    rating: '8.2',
    plot: 'Una familia cruza el país buscando un nuevo comienzo.',
    genre: 'Drama',
    releaseDate: '2020-03-11',
    cast: 'Ana Ruiz, Marco Díaz',
    director: 'L. Herrera',
    backdrop_path: `http://127.0.0.1:${PORT}/backdrop/501.jpg`,
    youtube_trailer: '',
    last_modified: '1710000000',
  },
  {
    num: 2,
    name: 'Planeta Azul',
    series_id: 502,
    category_id: '21',
    rating: '9.1',
    plot: 'Documental sobre los océanos.',
    genre: 'Documental',
    releaseDate: '2018-06-01',
    cast: '',
    director: 'M. Soler',
    backdrop_path: '',
    youtube_trailer: '',
    last_modified: '1710000100',
  },
].map((item) => ({
  ...item,
  cover: `http://127.0.0.1:${PORT}/cover/series-${item.series_id}.jpg`,
}));

function send(res, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(body);
}

function byCategory(list, categoryId) {
  return categoryId ? list.filter((item) => item.category_id === categoryId) : list;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname !== '/player_api.php') {
    res.writeHead(404).end('not found');
    return;
  }

  const username = url.searchParams.get('username');
  const password = url.searchParams.get('password');
  if (username !== USER || password !== PASS) {
    return send(res, {
      user_info: { auth: 0, message: 'Invalid username or password', status: 'Disabled' },
    });
  }

  const action = url.searchParams.get('action');
  const category = url.searchParams.get('category_id');

  const baseInfo = {
    user_info: {
      username: USER,
      password: PASS,
      message: 'Welcome',
      auth: 1,
      status: 'Active',
      exp_date: '1893456000',
      is_trial: '0',
      active_cons: '1',
      created_at: '1700000000',
      max_connections: '2',
      allowed_output_formats: ['m3u8', 'ts'],
    },
    server_info: {
      url: `127.0.0.1:${PORT}`,
      port: String(PORT),
      https_port: '',
      server_protocol: 'http',
      rtmp_port: '0',
      timezone: 'Europe/Madrid',
      timestamp_now: Math.floor(Date.now() / 1000),
      time_now: new Date().toISOString(),
    },
  };

  if (!action) return send(res, baseInfo);

  switch (action) {
    case 'get_live_categories':
      return send(res, LIVE_CATEGORIES);
    case 'get_live_streams':
      return send(res, byCategory(LIVE, category));
    case 'get_vod_categories':
      return send(res, VOD_CATEGORIES);
    case 'get_vod_streams':
      return send(res, byCategory(VOD, category));
    case 'get_series_categories':
      return send(res, SERIES_CATEGORIES);
    case 'get_series':
      return send(res, byCategory(SERIES, category));
    default:
      return send(res, []);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Portal de prueba en http://127.0.0.1:${PORT} (usuario ${USER} / ${PASS})`);
});
