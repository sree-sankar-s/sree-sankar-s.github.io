/* Everything the pages say about each film lives here. To add a film: add it below, put its pictures in img/, run "node tools/site/build.mjs". */
const YT = 'https://www.youtube.com/@CineDriftStudios',
  IG = 'https://www.instagram.com/cinedriftstudios/',
  TT = 'https://www.tiktok.com/@cinedriftstudios',
  FB = 'https://www.facebook.com/cinedriftstudios';
const FILMS = {
  lakes: {
    id: 'NK5NdoYjd2E',
    t: 'Sunset over the lakes',
    w: 'Drone, Short',
    short: 1,
    n: 'PT39S',
    slug: 'sunset-over-the-lakes',
    d: '2025-12-27T05:27:29+00:00',
    cam: 'DJI Mini 4 Pro',
    c: '#8a5a44',
    about: [
      'The sun has gone, but the water is still holding on to the light.',
      'A short, quiet film from the air: orange sky above, the same orange lying flat on the lakes below, and dark trees in between.',
    ],
  },
  cassiobury: {
    id: 'qgdcca7JpFU',
    t: 'Golden hour, Cassiobury Park',
    w: 'Drone, Short',
    short: 1,
    n: 'PT43S',
    slug: 'cassiobury-park-golden-hour',
    d: '2025-05-22T22:48:10+00:00',
    place: 'Cassiobury Park, Watford',
    cam: 'DJI Mini 4 Pro',
    c: '#8e6a1e',
    about: [
      'Cassiobury Park in Watford, filmed from the air in the last hour of sun.',
      'The drone moves over the paths, the open grass and the tops of the trees while the light turns everything gold.',
    ],
  },
  canal: {
    id: '7irN50yvl2g',
    t: 'Narrowboats, Rickmansworth Aquadrome',
    w: 'Drone, Short',
    short: 1,
    n: 'PT29S',
    slug: 'rickmansworth-aquadrome-narrowboats',
    d: '2025-06-15T00:01:17+00:00',
    place: 'Rickmansworth Aquadrome, Hertfordshire',
    cam: 'DJI Mini 4 Pro',
    c: '#2c5a34',
    about: [
      'Narrowboats tied up along a still, green canal at Rickmansworth Aquadrome in Hertfordshire.',
      'Filmed by drone from straight above, where the boats look like brushstrokes on the water.',
    ],
  },
  watford: {
    id: '8Jnl4t9TaQ4',
    t: 'Exploring Watford',
    w: 'Drone, 1 min 44',
    n: 'PT1M44S',
    slug: 'watford-from-above',
    d: '2025-05-18T12:00:00+00:00',
    place: 'Watford, Hertfordshire',
    cam: 'DJI Mini 4 Pro',
    c: '#5b564a',
    about: [
      'Watford from above, in under two minutes.',
      'Streets, rooftops, parks and the town centre, all seen from the air. If you live here, see if you can find your own road.',
    ],
  },
  railway: {
    id: 'DWp6GS7k-w0',
    t: 'Watford Miniature Railway',
    w: 'Drone, 1 min 37',
    n: 'PT1M37S',
    slug: 'watford-miniature-railway',
    d: '2025-08-30T23:03:11+00:00',
    place: 'Watford Miniature Railway, Cassiobury Park',
    cam: 'DJI Mini 4 Pro',
    c: '#67612b',
    about: [
      'A tiny train winds through the trees of Cassiobury Park, followed from straight above.',
      'Watford Miniature Railway looks even smaller from the air: a thin line of track, a few carriages and a lot of green.',
    ],
  },
  fireworks: {
    id: 'Ewm_z0Q4UzA',
    t: 'Cassiobury fireworks',
    w: 'iPhone 17 Pro Max, 2 min 10',
    n: 'PT2M10S',
    slug: 'cassiobury-park-fireworks-2025',
    d: '2025-11-02T10:42:38+00:00',
    place: 'Cassiobury Park, Watford',
    cam: 'iPhone 17 Pro Max',
    c: '#4a1f18',
    about: [
      'Fireworks Night 2025 at Cassiobury Park, filmed from the crowd.',
      'It starts at the funfair, moves to the live music, and ends with the whole sky over Watford lit up.',
    ],
  },
  tree: {
    id: '6ltEBGM6EKM',
    t: 'Watford Christmas lights',
    w: 'iPhone 17 Pro Max, 2 min 34',
    n: 'PT2M34S',
    slug: 'watford-christmas-lights-2025',
    d: '2025-11-18T00:48:57+00:00',
    place: 'Watford Pondside, Hertfordshire',
    cam: 'iPhone 17 Pro Max',
    c: '#33433f',
    about: [
      'The night Watford switched on its Christmas lights in 2025.',
      'A parade, marching bands and Santa on his sleigh come through Pondside, then the countdown, and the big tree lights up.',
    ],
  },
  oxford: {
    id: 'eSLOizDmHFU',
    t: 'Christmas at Oxford Circus',
    w: 'iPhone 17 Pro Max, Short',
    short: 1,
    n: 'PT1M2S',
    slug: 'oxford-circus-christmas-lights',
    d: '2025-12-25T23:58:21+00:00',
    place: 'Oxford Circus, London',
    cam: 'iPhone 17 Pro Max',
    c: '#5b4a2a',
    about: [
      'Oxford Circus at Christmas, when the lights are on and the city slows down a little.',
      'A short street film, handheld on an iPhone after dark.',
    ],
  },
  road: {
    id: '-W_JdiW3kmA',
    t: 'Night lights, wet road',
    w: 'iPhone 17 Pro Max, Short',
    short: 1,
    n: 'PT53S',
    slug: 'night-lights-wet-road',
    d: '2025-11-01T04:24:25+00:00',
    place: 'Watford, Hertfordshire',
    cam: 'iPhone 17 Pro Max',
    c: '#4a3414',
    about: [
      'Rain on the tarmac and headlights coming the other way.',
      'A short street film about what light does to a wet road at night.',
    ],
  },
};
const url = k =>
  FILMS[k].slug
    ? `films/${FILMS[k].slug}/`
    : FILMS[k].short
      ? `https://www.youtube.com/shorts/${FILMS[k].id}`
      : `https://www.youtube.com/watch?v=${FILMS[k].id}`;
const ytUrl = k =>
  FILMS[k].short ? `https://www.youtube.com/shorts/${FILMS[k].id}` : `https://www.youtube.com/watch?v=${FILMS[k].id}`;
// the opening films, in order. a: shape of the picture, c: the glow it throws on the room
const V = [
    {
      k: 'railway',
      a: 16 / 9,
      c: '#4f6a24',
      h: 'Miniature railway',
      p: 'A tiny train in the trees at Watford, followed from straight above.',
    },
    { k: 'cassiobury', a: 9 / 16, c: '#8e6a1e', h: 'Golden hour', p: 'The last hour of sun over the trees in Cassiobury Park.' },
    { k: 'fireworks', a: 16 / 9, c: '#4a1f18', h: 'Fireworks', p: 'The Cassiobury display, filmed from the crowd.' },
    {
      k: 'canal',
      a: 9 / 16,
      c: '#2c5a34',
      h: 'Narrowboats',
      p: 'Boats tied up along a still, green canal at Rickmansworth Aquadrome.',
    },
    { k: 'tree', a: 16 / 9, c: '#33433f', h: 'Christmas lights', p: "Watford's big tree and the streets around it, after dark." },
    { k: 'lakes', a: 0.7, c: '#8a5a44', h: 'Sunset over the lakes', p: 'Water holding on to the light after the sun has gone.' },
    { k: 'watford', a: 16 / 9, c: '#5b564a', h: 'Exploring Watford', p: 'The town from above, in under two minutes.' },
    { k: 'road', a: 16 / 9, c: '#4a3414', h: 'Wet road, night', p: 'Rain on the tarmac and headlights coming the other way.' },
  ],
  N = V.length;
const PH = [
  ['watford', 1.6],
  ['oxford', 1.1],
  ['lakes', 1.9],
  ['railway', 1.6],
  ['tree', 1.3],
  ['cassiobury', 1.7],
  ['fireworks', 1.6],
  ['canal', 1.2],
  ['road', 1.8],
  ['concert', 1.5],
];
// newest Instagram posts on the day the page was built; the live site replaces them with the current ones
const POSTS = [
  { u: 'https://www.instagram.com/reel/DfdLaQbxmgv/', d: '2026-11-07', i: 'night', t: 'Watford, you lit up the night!' },
  {
    u: 'https://www.instagram.com/reel/DSuBvcaCGEu/',
    d: '2025-12-26',
    i: 'lakes',
    t: 'A good look at the world before it gets dark',
  },
  {
    u: 'https://www.instagram.com/reel/DStIALajESM/',
    d: '2025-12-25',
    i: 'oxford',
    t: 'Where the city slows down and Christmas lights take over',
  },
  { u: 'https://www.instagram.com/reel/DRIKblIFL-d/', d: '2025-11-16', i: 'tree', t: 'Watford Christmas Lights Switch On' },
  {
    u: 'https://www.instagram.com/reel/DQjPMwRjWkS/',
    d: '2025-11-02',
    i: 'concert',
    t: "A glimpse of Cassiobury's fireworks, music and pure vibes",
  },
  {
    u: 'https://www.instagram.com/reel/DQfvWp3COSt/',
    d: '2025-11-01',
    i: 'road',
    t: 'The glow of lights traces stories hidden in the night',
  },
];
// clean pictures for YouTube videos whose own cover is sideways or black
const COVERS = { fTkjT1ZsQGI: 'switchon' };
const newestFirst = () => Object.keys(FILMS).sort((a, b) => (FILMS[b].d < FILMS[a].d ? -1 : 1));
const day = (d, y) =>
  new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: y ? 'numeric' : undefined,
    timeZone: 'Europe/London',
  });
