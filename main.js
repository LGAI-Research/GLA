

const CLIP_V = '20261119bg2';
const ROLLOUTS = {
  ft: { root: 'ft-videos', tasks: [
    { id: 't1', label: '', title: 'Pen in Drawer', robot: 'OMY', inputs: 'Front, wrist and side cameras. Main view: side camera; inset: front camera; wrist camera not recorded.', setting: 'Task-specific finetuning',
      score: { kind: 'subgoals', items: ['Pen grasped', 'Pen in drawer', 'Drawer closed'], trials: ['111', '000', '000', '111'] },
      prompt: 'put the pen in the drawer and close it.', rubric: 'Grasp the pen, place it in the drawer, close the drawer.', clips: [
        ['gla', 'GLA', 'Success'], ['pi05_same', 'π0.5', 'Progress 0%'], ['gr00t_same', 'GR00T N1.7', 'Progress 0%'], ['molmoact2_same', 'MolmoAct2', 'Success']] },
    { id: 't2', label: '', title: 'Table Bussing', robot: 'OMY', inputs: 'Front, wrist and side cameras. Main view: side camera; inset: front camera; wrist camera not recorded.', setting: 'Task-specific finetuning',
      score: { kind: 'count', max: 6, unit: 'objects', what: 'Objects in the right container', trials: [6, 6, 0, 2] },
      prompt: 'Put all the clothes in the basket and the toys in the yellow box.', rubric: 'Each object in its container: clothes in the basket, toys in the yellow box.', clips: [
        ['gla', 'GLA', 'Success'], ['pi05_same', 'π0.5', 'Success', 'closest'], ['gr00t_same', 'GR00T N1.7', 'Progress 0%', 'closest'], ['molmoact2_same', 'MolmoAct2', 'Progress 33%']] },
    { id: 't3', label: '', title: 'Towel Unloading', robot: 'AI Worker', inputs: 'Head and two wrist cameras. Inset: head camera; wrist cameras not recorded. Main view: third-person camera (not a policy input).', setting: 'Task-specific finetuning',
      score: { kind: 'count', max: 3, unit: 'towels', what: 'Towels in the basket, in order', trials: [3, 2, 1, 3] },
      prompt: 'Pick up the towel and place it in the basket.', rubric: 'Take the white towel out with the left hand, hand it to the right hand, place it in the basket.', clips: [
        ['gla', 'GLA', 'Success'], ['pi05_same', 'π0.5', 'Progress 67%'], ['gr00t_same', 'GR00T N1.7', 'Progress 33%'], ['molmoact2_same', 'MolmoAct2', 'Success', 'closest']] },
    { id: 't4', label: '', title: 'Vegetable Collection', robot: 'AI Worker', inputs: 'Head and two wrist cameras. Inset: head camera; wrist cameras not recorded. Main view: third-person camera (not a policy input).', setting: 'Task-specific finetuning',
      score: { kind: 'count', max: 6, unit: 'vegetables', what: 'Vegetables in the basket', trials: [6, 6, 2, 2] },
      prompt: 'Put the vegetables in the basket.', rubric: 'Each vegetable placed in the basket.', clips: [
        ['gla', 'GLA', 'Success'], ['pi05_same', 'π0.5', 'Success'], ['gr00t_same', 'GR00T N1.7', 'Progress 33%', 'closest'], ['molmoact2_same', 'MolmoAct2', 'Progress 33%', 'closest']] },
    { id: 't5', label: '', title: 'Empty Dishwasher', robot: 'AI Worker', inputs: 'Head and two wrist cameras. Inset: head camera; wrist cameras not recorded. Main view: third-person camera (not a policy input).', setting: 'Task-specific finetuning',
      score: { kind: 'subgoals', items: ['Door open', 'Plate out', 'Plate on table', 'Door closed'], trials: ['1111', '1100', '1100', '1000'] },
      prompt: 'Take the plates out of the dishwasher.', rubric: 'Open the dishwasher, take out the plate, place it on the table, close the dishwasher.', clips: [
        ['gla', 'GLA', 'Success'], ['pi05_same', 'π0.5', 'Progress 50%'], ['gr00t_same', 'GR00T N1.7', 'Progress 50%'], ['molmoact2_same', 'MolmoAct2', 'Progress 25%']] },
  ] },
  ood: { root: 'ood-videos', tasks: [
    { id: 't1ood2', label: 'Novel view 1', title: 'Pen in Drawer, novel view 1', robot: 'OMY', setting: 'Novel viewpoint',
      score: { kind: 'subgoals', items: ['Pen grasped', 'Pen in drawer', 'Drawer closed'], trials: ['111', '000', '000', '000'] },
      prompt: 'put the pen in the drawer and close it.', rubric: 'Same subgoals as T1: grasp the pen, place it in the drawer, close the drawer.',
      camera: ['side', 'views/t1_side.jpg', 'views/t1ood2_side.jpg'],
      changed: 'The side camera is moved from beside the drawer to the corner of the enclosure: farther back and higher, now seeing the whole table. The other two cameras stay as in training; same checkpoint, no retraining.',
      inputs: 'Front, wrist and side cameras; the side camera is moved. Clips show the moved side camera; inset: the front camera. Wrist camera not recorded.', clips: [
        ['gla', 'GLA', 'Success'], ['pi05_same', 'π0.5', 'Progress 0%'], ['gr00t_same', 'GR00T N1.7', 'Progress 0%'], ['molmoact2_same', 'MolmoAct2', 'Progress 0%']] },
    { id: 't1ood3', label: 'Novel view 2',  title: 'Pen in Drawer, novel view 2', robot: 'OMY', setting: 'Novel viewpoint',
      score: { kind: 'subgoals', items: ['Pen grasped', 'Pen in drawer', 'Drawer closed'], trials: ['111', '111', '000', '111'] },
      prompt: 'put the pen in the drawer and close it.', rubric: 'Same subgoals as T1: grasp the pen, place it in the drawer, close the drawer.',
      camera: ['front', 'views/t1_front.jpg', 'views/t1ood3_front.jpg'],
      changed: 'The front camera is tilted and moved closer to the drawer. The other two cameras stay as in training; same checkpoint, no retraining.',
      inputs: 'Front, wrist and side cameras; the front camera is moved. Clips show the moved front camera; inset: the side camera. Wrist camera not recorded.', clips: [
        ['gla', 'GLA', 'Success'], ['pi05_same', 'π0.5', 'Success'], ['gr00t_same', 'GR00T N1.7', 'Progress 0%'], ['molmoact2_same', 'MolmoAct2', 'Success']] },
    { id: 't1ood4', label: 'Novel view 3', title: 'Pen in Drawer, novel view 3', robot: 'OMY', setting: 'Novel viewpoint',
      score: { kind: 'subgoals', items: ['Pen grasped', 'Pen in drawer', 'Drawer closed'], trials: ['111', '111', '000', '000'] },
      prompt: 'put the pen in the drawer and close it.', rubric: 'Same subgoals as T1: grasp the pen, place it in the drawer, close the drawer.',
      camera: ['front', 'views/t1_front.jpg', 'views/t1ood4_front.jpg'],
      changed: 'The front camera is moved to the far end of the table, looking across at the drawer and the robot. The other two cameras stay as in training; same checkpoint, no retraining.',
      inputs: 'Front, wrist and side cameras; the front camera is moved. Clips show the moved front camera; inset: the side camera. Wrist camera not recorded.', clips: [
        ['gla', 'GLA', 'Success'], ['pi05_same', 'π0.5', 'Success'], ['gr00t_same', 'GR00T N1.7', 'Progress 0%'], ['molmoact2_same', 'MolmoAct2', 'Progress 0%']] },

    { id: 't4ood', label: 'Novel env', title: 'Vegetable Collection, novel environment', robot: 'AI Worker', setting: 'Novel environment',

      score: { kind: 'count', max: 5, unit: 'vegetables', what: 'Vegetables in the basket', trials: [5, 1, 0, 0] },
      prompt: 'Put the vegetables in the basket.', rubric: 'Each of the 5 vegetables placed in the basket.', clips: [
        ['gla', 'GLA', 'Success'], ['pi05_same', 'π0.5', 'Progress 20%'], ['gr00t_same', 'GR00T N1.7', 'Progress 0%'], ['molmoact2_same', 'MolmoAct2', 'Progress 0%']] },

    { id: 't5ood', label: 'Novel env', title: 'Empty Dishwasher, novel environment', robot: 'AI Worker', setting: 'Novel environment',
      score: { kind: 'subgoals', items: ['Door open', 'Plate out', 'Plate on table', 'Door closed'], trials: ['1111', '0000', '0000', '0000'] },
      prompt: 'Take the plates out of the dishwasher.', rubric: 'Open the dishwasher, take out the plate, place it on the table, close the dishwasher.', clips: [
        ['gla', 'GLA', 'Success'], ['pi05_same', 'π0.5', 'Progress 0%'], ['gr00t_same', 'GR00T N1.7', 'Progress 0%'], ['molmoact2_same', 'MolmoAct2', 'Progress 0%']] },
  ] },
  zs: { root: 'zs-videos', tasks: [
    { id: 't6', label: '', title: 'Basket Loading', robot: 'AI Worker', inputs: 'Head and two wrist cameras. Inset: head camera; wrist cameras not recorded. Main view: third-person camera (not a policy input).', setting: 'Zero-shot',
      prompt: 'Put the bread and cup on the basket', rubric: 'Each item placed in the basket.', clips: [
        ['gla', 'GLA', 'Success'], ['pi05_same', 'π0.5', 'Progress 50%'], ['gr00t_same', 'GR00T N1.7', 'Progress 50%'], ['molmoact2_same', 'MolmoAct2', 'Success']] },
    { id: 't7', label: '', title: 'Toy Cleanup', robot: 'AI Worker', inputs: 'Head and two wrist cameras. Inset: head camera; wrist cameras not recorded. Main view: third-person camera (not a policy input).', setting: 'Zero-shot',
      prompt: 'Cleaning up the toys', rubric: 'Each toy placed in the toy box.', clips: [
        ['gla', 'GLA', 'Success'], ['pi05_same', 'π0.5', 'Progress 33%'], ['gr00t_same', 'GR00T N1.7', 'Progress 67%'], ['molmoact2_same', 'MolmoAct2', 'Progress 33%']] },
    { id: 't8', label: '', title: 'Picnic Packing', robot: 'AI Worker', inputs: 'Head and two wrist cameras. Inset: head camera; wrist cameras not recorded. Main view: third-person camera (not a policy input).', setting: 'Zero-shot',
      prompt: 'pick up the apple and the bottle and place them into the basket', rubric: 'Each item placed in the picnic basket.', clips: [
        ['gla', 'GLA', 'Success'], ['pi05_same', 'π0.5', 'Progress 0%'], ['gr00t_same', 'GR00T N1.7', 'Progress 50%', 'closest'], ['molmoact2_same', 'MolmoAct2', 'Progress 50%']] },
    { id: 't9', label: '', title: 'Doll in Drawer', robot: 'AI Worker', inputs: 'Head and two wrist cameras. Inset: head camera; wrist cameras not recorded. Main view: third-person camera (not a policy input).', setting: 'Zero-shot',
      prompt: 'Pick up the doll, put it on the drawer, and close it.', rubric: 'Pick up the doll, place it in the drawer, close the drawer.', clips: [
        ['gla', 'GLA', 'Success'], ['pi05_same', 'π0.5', 'Progress 67%', 'closest'], ['gr00t_same', 'GR00T N1.7', 'Progress 0%', 'closest'], ['molmoact2_same', 'MolmoAct2', 'Progress 67%', 'closest']] },
  ] },
};

const RW_MODELS = ['GLA', 'π0.5', 'Molmo Act2', 'GR00T N1.7'];
const RW = [
  { title: 'Task-specific finetuning', tasks: [
    ['Pen in Drawer', [[80, 49.8, 100], [60, 23.1, 96.9], [80, 49.8, 100], [40, 3.1, 76.9]]],
    ['Table Bussing', [[88.3, 73.4, 100], [80, 57.7, 100], [61.7, 35.3, 88.1], [28.3, 5.8, 50.8]]],
    ['Towel Unloading', [[66.7, 44.2, 89.1], [43.3, 27.2, 59.4], [56.7, 29, 84.3], [36.7, 29.1, 44.2]]],
    ['Vegetable Collection', [[96.7, 89.1, 100], [93.3, 78.2, 100], [21.7, 9, 34.3], [18.8, 7.1, 30.4]]],
    ['Empty Dishwasher', [[67.5, 42.1, 92.9], [67.5, 46.8, 88.2], [32.5, 13.6, 51.4], [47.5, 41.8, 53.2]]],
    ['Average', [[79.8, 70.9, 88.7], [68.8, 58.6, 79.1], [50.5, 39.6, 61.4], [34.3, 25.8, 42.7]]],
  ] },
  { title: 'Out-of-distribution, no adaptation', tasks: [
    ['Novel View', [[80, 57.1, 100], [60, 31.9, 88.1], [68.9, 43.3, 94.5], [20, 0, 40.7]]],
    ['Novel Env', [[59.2, 42.4, 76.1], [28.8, 16.4, 41.1], [0, null, null], [2, 0, 4.9]]],
  ] },
  { title: 'Zero-shot', tasks: [
    ['Basket Loading', [[90, 74.9, 100], [45, 24.7, 65.3], [65, 40.9, 89.1], [30, 11.5, 48.5]]],
    ['Toy Cleanup', [[77.5, 47.8, 100], [27.5, 8, 47], [37.5, 6.3, 68.7], [34.2, 14.2, 54.1]]],
    ['Picnic Packing', [[65, 47.7, 82.3], [20, 1.5, 38.5], [40, 17.4, 62.6], [30, 5, 55]]],
    ['Doll in Drawer', [[86.7, 74.4, 99], [50, 24.2, 75.8], [53.3, 25.3, 81.3], [26.7, 2, 51.3]]],
    ['Average', [[79.8, 70.7, 88.8], [35.6, 25.7, 45.6], [49, 36.9, 61], [30.2, 20.6, 39.8]]],
  ] },
];

const RW_TASK = Object.fromEntries([['t1', 0, 0], ['t2', 0, 1], ['t3', 0, 2], ['t4', 0, 3], ['t5', 0, 4],
  ['t6', 2, 0], ['t7', 2, 1], ['t8', 2, 2], ['t9', 2, 3],

  ['t1ood2', 1, 0], ['t1ood3', 1, 0], ['t1ood4', 1, 0], ['t4ood', 1, 1], ['t5ood', 1, 1]].map(([id, g, k]) => [id, RW[g].tasks[k][1]]));
const RW_TASK_LAB = { t1ood2: 'All novel-view trials', t1ood3: 'All novel-view trials', t1ood4: 'All novel-view trials', t4ood: 'All novel-env trials', t5ood: 'All novel-env trials' };
const RW_CLASS = ['ours', 'pi', 'mo', 'gr'];

const MIX = [
  ['EgoVerse', 'human', [34.94], [25.71]],
  ['Ego4D', 'human', [6.50], [4.41]],
  ['DROID', 'robot', [7.55], [17.60]],
  ['AgiBot World', 'robot', [5.92], [13.79]],
  ['RoboCOIN', 'robot', [2.71], [6.33]],
  ['Galaxea Open-World', 'robot', [2.77], [6.4]],
  ['InternData-A1', 'sim', [30.51], [11.13]],
  ['Other', 'other', [9.1], [14.6]],
];
const KIND = { human: 'Human', robot: 'Robot', sim: 'Robot · sim' };

const ABL = {
  stages: ['From scratch', '+ Robot PT', '+ MVP-LAM v2', '+ Human (GLA)'],
  panels: [
    { name: 'LIBERO-Plus', vals: [84.8, 90.6, 91.7, 92.9], lo: 80, hi: 95, ticks: [80, 85, 90, 95] },
    { name: 'LIBERO-Para', vals: [83.0, 80.5, 79.2, 85.0], lo: 75, hi: 86, ticks: [75, 80, 85] },
    { name: 'RoboLab-120', vals: [20.8, 19.5, 25.5, 29.2], lo: 15, hi: 30, ticks: [20, 25, 30] },
  ],
};

const EFF_SERIES = [
  { name: 'GR00T N1.7', color: 'var(--amber)' },
  { name: 'π0.5', color: 'var(--teal)' },
  { name: 'GLA (from scratch)', color: 'var(--ours)', dash: true },
  { name: 'GLA', color: 'var(--ours)', ours: true },
];
const EFF = {
  demos: { axis: 'Demonstrations per task', x: [1, 5, 10, 20], y: {
    'GLA': [81.3, 95.0, 97.3, 98.5], 'GLA (from scratch)': [33.7, 87.0, 93.9, 96.7],
    'π0.5': [36.6, 91.1, 94.8, 97.2], 'GR00T N1.7': [38.6, 80.5, 86.4, 92.5] },

    labels: [['GLA', 0, 9, -9]] },
  epochs: { axis: 'Finetuning epochs', x: [1, 5, 10, 15], y: {
    'GLA': [95.8, 98.8, 98.9, 99.1], 'GLA (from scratch)': [87.4, 97.6, 98.3, 98.6],
    'π0.5': [82.8, 97.5, 97.9, 97.8], 'GR00T N1.7': [9.7, 91.5, 95.4, 94.9] },
    labels: [['GLA', 0, 9, -9], ['GR00T N1.7', 0, 9, 4]] },
};

function el(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined) n.textContent = text;
  return n;
}

const film = document.getElementById('film');
const teaser = document.getElementById('teaser');
const seek = document.getElementById('film-seek');
const playBtn = document.getElementById('film-play');
const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function syncFilm() {
  film.classList.toggle('paused', teaser.paused);
  playBtn.setAttribute('aria-label', teaser.paused ? 'Play' : 'Pause');
}
function showProgress() {
  const p = teaser.duration ? teaser.currentTime / teaser.duration : 0;
  seek.value = Math.round(p * 1000);
  seek.style.setProperty('--p', `${p * 100}%`);
  document.getElementById('film-clock').textContent = fmt(teaser.currentTime);
}
const toggleFilm = () => (teaser.paused ? teaser.play().catch(() => {}) : teaser.pause());
teaser.addEventListener('loadedmetadata', () => { document.getElementById('film-len').textContent = fmt(teaser.duration); });
teaser.addEventListener('timeupdate', showProgress);
teaser.addEventListener('play', syncFilm);
teaser.addEventListener('pause', syncFilm);
teaser.addEventListener('click', toggleFilm);
playBtn.addEventListener('click', toggleFilm);
seek.addEventListener('input', () => {
  if (teaser.duration) teaser.currentTime = (seek.value / 1000) * teaser.duration;
  showProgress();
});
document.getElementById('film-fs').addEventListener('click', () => {
  if (film.requestFullscreen) film.requestFullscreen();
  else if (teaser.webkitEnterFullscreen) teaser.webkitEnterFullscreen();
});
syncFilm();

const LAM = (() => {

  const V = ['#5b74e0', '#a25fe0', '#2f9d74'];
  const mix = (hex, t) => { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((x) => Math.round(x * t + 255 * (1 - t)).toString(16).padStart(2, '0')).join(''); };
  const dark = (hex, t) => { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((x) => Math.round(x * t).toString(16).padStart(2, '0')).join(''); };
  const GOLD = '#e9b931', GREY = '#9aa0aa', PINK = ['#f7cdd7', '#d4607c'];

  const CODES = ['#f2b8a8', '#f5d491', '#cfe3a1', '#9fd6cf', '#a9c4ea', '#d9b8e8', '#f0b9cf', '#d5cfc3'];

  const TS = 18, P = 20, MT = 2, VH = 120, H = 3 * VH - (P - TS), MW = 50, LW = 186;
  const row = (v) => MT + v * VH + 59;
  const X = { fr: 2, dino: 104, ein: 162, enc: 188, z: 246, vs: 272, cb: 348, la: 416, bus: 448, din: 462, dec: 488, out: 546, lg: 586 };
  const CBW = 46, CBH = 34, BAND = 56, LR = MT + H + 30;
  const W = X.lg + LW + 2, HEIGHT = H + 2 * MT + BAND;

  function tok(x, y, k, v) {
    let f, s, w = 1.4;
    if (k === 'obs') { f = mix(V[v], .3); s = mix(V[v], .75); }
    else if (k === 'nxt') { f = V[v]; s = dark(V[v], .85); }
    else if (k === 'view') { f = '#fff'; s = V[v]; w = 1.7; }
    else if (k === 'la') { f = '#fff'; s = GOLD; w = 1.7; }
    else if (k === 'irr') { f = '#fff'; s = GREY; w = 1.7; }
    else { [f, s] = PINK; }
    return `<rect class="tk" data-k="${k}" x="${x + w / 2}" y="${(y - TS / 2 + w / 2).toFixed(2)}" width="${TS - w}" height="${TS - w}" rx="3.6" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  }
  const pair = (x, y, k, v) => `<g${v != null ? ` data-v="${v}"` : ''}>${tok(x, y - P / 2, k, v)}${tok(x, y + P / 2, k, v)}</g>`;
  function module(x, w, label, cls, y0, y1, extra = '', lx = x + w / 2) {
    const lines = label.split('\n'), cy = (y0 + y1) / 2;
    return `<g class="md ${cls}"><rect x="${x + .9}" y="${y0 + .9}" width="${w - 1.8}" height="${y1 - y0 - 1.8}" rx="9"/>${lines.map((l, i) => `<text x="${lx}" y="${(cy + (i - (lines.length - 1) / 2) * 17 + 5.2).toFixed(2)}">${l}</text>`).join('')}${extra}</g>`;
  }
  const SNOW = (() => {
    let d = '';
    for (let k = 0; k < 6; k++) {
      const a = (k * 60 - 90) * Math.PI / 180, e = [6 * Math.cos(a), 6 * Math.sin(a)], m = [3.6 * Math.cos(a), 3.6 * Math.sin(a)], f = (x) => x.toFixed(2);
      d += `M0 0L${f(e[0])} ${f(e[1])}`;
      for (const sg of [-1, 1]) d += `M${f(m[0])} ${f(m[1])}L${f(m[0] + 2.2 * Math.cos(a + sg * .85))} ${f(m[1] + 2.2 * Math.sin(a + sg * .85))}`;
    }
    return d;
  })();
  const snow = (x, y, s = 1) => `<g class="snow" transform="translate(${x} ${y}) scale(${s})"><path d="${SNOW}"/></g>`;
  function frames(v) {
    const s = 80, o = 10, x = X.fr, y = row(v) - (s + o) / 2;
    return `<g class="fr" data-v="${v}">
      <image href="figures/views/v${v + 1}_t1.jpg" x="${x + o}" y="${y + o}" width="${s}" height="${s}" preserveAspectRatio="xMidYMid slice"/>
      <rect x="${x + o + .9}" y="${y + o + .9}" width="${s - 1.8}" height="${s - 1.8}" fill="none" stroke="${V[v]}" stroke-width="1.8"/>
      <rect x="${x - 1}" y="${y - 1}" width="${s + 2}" height="${s + 2}" fill="#fff"/>
      <image href="figures/views/v${v + 1}_t.jpg" x="${x}" y="${y}" width="${s}" height="${s}" preserveAspectRatio="xMidYMid slice"/>
      <rect x="${x + .9}" y="${y + .9}" width="${s - 1.8}" height="${s - 1.8}" fill="none" stroke="${mix(V[v], .45)}" stroke-width="1.8"/></g>`;
  }
  const ar = (d) => `<path class="ar fl" d="${d}" marker-end="url(#m13arr)"/>`;

  function codebook(x, cy, picks, w = CBW, h = CBH, cls = '') {
    const n = CODES.length, pad = 4, g = 1.6, bw = (w - 2 * pad - (n - 1) * g) / n, cells = 4, cg = 1.1, ch = (h - 2 * pad - 2 - (cells - 1) * cg) / cells;
    const y0 = cy - h / 2 + pad + 1;
    let s = `<g class="cb${cls}"><rect class="cbf" x="${x + .6}" y="${cy - h / 2 + .6}" width="${w - 1.2}" height="${h - 1.2}" rx="5"/>`;
    for (let i = 0; i < n; i++) {
      const bx = x + pad + i * (bw + g);
      if (picks.includes(i)) s += `<rect class="cbp" x="${(bx - 1.3).toFixed(2)}" y="${(y0 - 1.3).toFixed(2)}" width="${(bw + 2.6).toFixed(2)}" height="${(cells * ch + (cells - 1) * cg + 2.6).toFixed(2)}" rx="1.6"/>`;
      for (let c = 0; c < cells; c++) s += `<rect x="${bx.toFixed(2)}" y="${(y0 + c * (ch + cg)).toFixed(2)}" width="${bw.toFixed(2)}" height="${ch.toFixed(2)}" rx=".9" fill="${CODES[i]}"/>`;
    }
    return s + '</g>';
  }

  function skeleton() {
    let s = module(X.dino, MW, 'DINO\nv2', 'frz', MT, MT + H, snow(X.dino + MW / 2, MT + 14, .85)) + module(X.enc, MW, 'Enc', '', MT, MT + H) + module(X.dec, MW, 'Dec', '', MT, MT + H);
    [0, 1, 2].forEach((v) => { s += frames(v) + pair(X.ein, row(v) - P, 'obs', v) + pair(X.ein, row(v) + P, 'nxt', v) + pair(X.out, row(v), 'nxt', v); });
    return s;
  }
  function stage2() {

    const slot = (v, j) => row(v) + (j === 0 ? -P : P), m = row(1);
    let s = module(X.vs, 54, 'VS\nlayer', 'vs', MT, MT + H);
    [0, 1, 2].forEach((v) => { s += pair(X.z, row(v), 'view', v) + pair(X.din, slot(v, 0), 'obs', v) + pair(X.din, slot(v, 2), 'la', v); });
    s += ar(`M${X.vs + 58} ${m}H${X.cb - 4}`) + codebook(X.cb, m, [3]) + ar(`M${X.cb + CBW + 4} ${m}H${X.la - 4}`) + pair(X.la, m, 'la', null);
    s += `<path class="ar fl" d="M${X.la + TS + 3} ${m}H${X.bus}M${X.bus} ${slot(0, 2)}V${slot(2, 2)}"/>${[0, 1, 2].map((v) => ar(`M${X.bus} ${slot(v, 2)}H${X.din - 4}`)).join('')}`;

    const dc = X.dec + MW / 2, cx = X.dino + (MW - CBW) / 2;

    s += `<text class="lb" x="${X.fr + 45}" y="${LR - 3}">from</text><text class="lb" x="${X.fr + 45}" y="${LR + 10}">Stage 1</text>`;

    s += codebook(cx, LR, [1, 4, 6], CBW, CBH, ' frz') + `<g class="snow snow-b" transform="translate(${cx + CBW - 1} ${LR - CBH / 2 + 1}) scale(.55)"><circle r="8.5"/><path d="${SNOW}"/></g>` + pair(X.ein, LR, 'irr', null);
    s += `<path class="ar fl" d="M${X.ein + TS + 3} ${LR}H${dc}"/>${ar(`M${dc} ${LR}V${MT + H + 4}`)}`;
    return `<g class="s2">${s}</g>`;
  }
  function stage1() {
    const xi = (v) => row(v) + P, m = row(1);
    let s = '';
    [0, 1, 2].forEach((v) => { s += pair(X.din, row(v) - P, 'obs', v) + pair(X.din, xi(v), 'irr', v); });

    const xm = X.vs + 27;
    [0, 1, 2].forEach((v) => { s += pair(X.z, row(v), 'irr', v); });
    s += `<path class="ar fl" d="${[0, 1, 2].map((v) => `M${X.z + TS + 3} ${row(v)}H${xm}`).join('')}M${xm} ${row(0)}V${row(2)}"/>${ar(`M${xm} ${m}H${X.cb - 4}`)}` + codebook(X.cb, m, [1, 4, 6]);
    s += `<path class="ar fl" d="M${X.cb + CBW + 3} ${m}H${X.bus}M${X.bus} ${xi(0)}V${xi(2)}"/>${[0, 1, 2].map((v) => ar(`M${X.bus} ${xi(v)}H${X.din - 4}`)).join('')}`;

    const fc = X.fr + 45, ec = X.enc + MW / 2, dc = X.dec + MW / 2;
    s += `<text class="it" x="${fc}" y="${LR - 3}">“pick up</text><text class="it" x="${fc}" y="${LR + 10}">black object”</text>`;
    s += module(X.dino, MW, 'T5', 'frz', LR - 15, LR + 15, snow(X.dino + 11, LR, .62), X.dino + 31) + pair(X.ein, LR, 'txt', null);
    s += `<path class="ar fl" d="M${X.ein + TS + 3} ${LR}H${dc}"/>${ar(`M${ec} ${LR}V${MT + H + 4}`)}${ar(`M${dc} ${LR}V${MT + H + 4}`)}`;
    return `<g class="s1">${s}</g>`;
  }

  const LEG_ITEMS = [['obs', 'Observation', 1], ['nxt', 'Next observation', 1], ['lat', 'Latent actions', 0], ['cb', 'Codebook', 0],
    { s1: ['txt', 'Language token (T5)', 0] }];
  const LAT_SW = [['irr', null], ['view', 0], ['view', 1], ['view', 2], ['la', null]];
  function legend() {

    const lt = 12, lg = 1.5, lpw = 2 * lt + lg, gap = 4, EH = 44, pad = 15, bh = (n) => n * EH + 2 * pad - 14;
    const BH = { s1: bh(LEG_ITEMS.filter((it) => Array.isArray(it) || it.s1).length), s2: bh(LEG_ITEMS.filter((it) => Array.isArray(it) || it.s2).length) };
    const y0 = MT + (H - (BH.s1 + BH.s2) / 2) / 2;
    const sw = (x, cy, k, v) => {
      let f, s, w = 1.2;
      if (k === 'obs') { f = mix(V[v], .3); s = mix(V[v], .75); } else if (k === 'nxt') { f = V[v]; s = dark(V[v], .85); }
      else if (k === 'view') { f = '#fff'; s = V[v]; w = 1.5; } else if (k === 'la') { f = '#fff'; s = GOLD; w = 1.5; }
      else if (k === 'irr') { f = '#fff'; s = GREY; w = 1.5; } else { [f, s] = PINK; }
      return [0, 1].map((j) => `<rect x="${x + j * (lt + lg) + w / 2}" y="${cy - lt / 2 + w / 2}" width="${lt - w}" height="${lt - w}" rx="3" fill="${f}" stroke="${s}" stroke-width="${w}"/>`).join('');
    };
    const entry = ([k, name, perView], i, cls = '') => {
      const y = y0 + pad + i * EH, n = perView ? 3 : 1, x0 = X.lg + 14;
      const sws = k === 'cb' ? codebook(x0, y + lt / 2, [], 34, 20)
        : k === 'lat' ? LAT_SW.map(([kk, v], j) => sw(x0 + j * (lpw + gap), y + lt / 2, kk, v)).join('')
        : Array.from({ length: n }, (_, j) => sw(x0 + j * (lpw + gap), y + lt / 2, k, perView ? j : null)).join('');
      return `<g class="lg${cls}" data-lk="${k}">${sws}<text class="lgx" x="${x0}" y="${y + lt + 13 + (k === 'cb' ? 4 : 0)}">${name}</text></g>`;
    };
    return ['s1', 's2'].map((st) => `<rect class="lgbox ${st}" x="${X.lg}" y="${y0}" width="${LW}" height="${BH[st]}" rx="8"/>`).join('') +
      LEG_ITEMS.map((it, i) => (Array.isArray(it) ? entry(it, i) : Object.entries(it).map(([st, e]) => entry(e, i, ` ${st}`)).join(''))).join('');
  }

  function lamSvg() {
    return `<svg class="mv13" id="lam-svg" viewBox="0 0 ${W} ${HEIGHT}" data-stage="2" role="img" aria-label="MVP-LAM v2 architecture, Stage 1 and Stage 2">
    <defs><marker id="m13arr" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1.5 1.2L8.6 5L1.5 8.8" fill="none" stroke="#6b7280" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>
    ${skeleton()}${stage1()}${stage2()}${legend()}</svg>`;
  }
  return { svg: lamSvg() };
})();
const lamFig = document.getElementById('lam-fig');
document.getElementById('lam-diagram').innerHTML = LAM.svg;
(() => {
  const svg = document.getElementById('lam-svg');
  svg.querySelectorAll('.lg').forEach((g) => { g.addEventListener('pointerenter', () => { svg.dataset.spot = g.dataset.lk; }); g.addEventListener('pointerleave', () => { delete svg.dataset.spot; }); });
  svg.addEventListener('pointerover', (e) => { const v = e.target.closest('[data-v]'); if (v) svg.dataset.vspot = v.dataset.v; else delete svg.dataset.vspot; });
  svg.addEventListener('pointerleave', () => { delete svg.dataset.vspot; });

  const stage = (s) => {
    svg.dataset.stage = s;
    lamFig.querySelectorAll('button[data-stage]').forEach((b) => { b.classList.toggle('on', +b.dataset.stage === s); b.setAttribute('aria-pressed', +b.dataset.stage === s); });
  };
  lamFig.querySelectorAll('button[data-stage]').forEach((b) => b.addEventListener('click', () => stage(+b.dataset.stage)));
  stage(2);
})();

const LEG_SW = { la: '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x=".5" y=".5" width="11" height="11" rx="2.5" fill="var(--token)" stroke="var(--token-edge)"/></svg>' };
const GLA_LEGEND = [
  { key: 'la', name: 'Latent action', sw: 'la', tip: 'Latent action: 4 discrete tokens from a 16-code codebook, one for all views. GLA predicts them as its latent action targets.' },
  { key: 'chunk', name: 'Action chunk', sw: 'chunk', tip: 'Action chunk: the robot actions the action expert predicts by flow matching.' },
];
function tokLegend(id, items, fig) {
  const ul = document.createElement('ul'); ul.className = 'legend tok-legend'; ul.id = id;
  for (const it of items) {
    const li = el('li'); li.tabIndex = 0; li.dataset.key = it.key; li.dataset.tip = it.tip;
    const sw = LEG_SW[it.sw]; if (sw) { const i = el('i', 'lsw'); i.innerHTML = sw; li.append(i); } else li.append(el('i', `tsw ${it.sw}`));
    li.append(document.createTextNode(it.name));
    const on = () => { const f = fig(); if (f) f.dataset.spot = it.spot || it.key; }, off = () => { const f = fig(); if (f) delete f.dataset.spot; };
    li.addEventListener('pointerenter', on); li.addEventListener('focus', on);
    li.addEventListener('pointerleave', off); li.addEventListener('blur', off);
    ul.append(li);
  }
  return ul;
}
const MODEL_CAP = 'GLA trains the VLM to predict the latent actions from MVP-LAM v2 and to provide vision-language features that enable a diffusion transformer (DiT) to predict continuous robot actions. This enables unified VLA pretraining across heterogeneous human and robot videos.';

const GW = 622, G_MIN_ARROW = 16, GS = 11;
const GCOL = { v: ['#5b74e0', '#a25fe0', '#2f9d74'], wire: '#8b919c', acc: '#9655ff' };
const gLen = (d) => { let x = 0, y = 0, L = 0; for (const [, c, a] of d.matchAll(/([MHVL])\s*([-\d.\s,]+)/g)) { const n = a.trim().split(/[\s,]+/).map(Number);
  if (c === 'M') [x, y] = n; else if (c === 'H') { L += Math.abs(n[0] - x); x = n[0]; } else if (c === 'V') { L += Math.abs(n[0] - y); y = n[0]; } else { L += Math.hypot(n[0] - x, n[1] - y); [x, y] = n; } } return L; };
const gWire = (d, cls = '') => `<path class="w ${cls}" d="${d}"${gLen(d) >= G_MIN_ARROW ? ' marker-end="url(#gah)"' : ''}/>`;
const gDefs = `<defs><marker id="gah" viewBox="0 0 6 6" refX="6" refY="3" markerWidth="6" markerHeight="6" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L6 3L0 6z" fill="${GCOL.wire}"/></marker>
  <filter id="gsh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="1" stdDeviation="1.2" flood-color="#1b2030" flood-opacity=".08"/></filter></defs>`;
const gTok = (cx, cy) => `<rect class="la" data-k="la" x="${cx - GS / 2}" y="${cy - GS / 2}" width="${GS}" height="${GS}" rx="2.5"/>`;
const gBlock = (x, y, w, h, label, sub = '', cls = '') => `<g class="blk ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" filter="url(#gsh)"/>
  <text class="bl" x="${x + w / 2}" y="${y + h / 2 + (sub ? -2 : 3.8)}">${label}</text>${sub ? `<text class="bs" x="${x + w / 2}" y="${y + h / 2 + 10}">${sub}</text>` : ''}</g>`;
const gThumb = (x, y, w, h, src, v) => `<g><clipPath id="gc${v}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/></clipPath>
  <image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#gc${v})"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="${GCOL.v[v]}" stroke-width="1.5"/></g>`;
const GLY = { out: 22, blk: 48, bh: 46, inp: 114, cap: 158 };
const CH = Array.from({ length: 16 }, (_, i) => [420 + i * 11.2, GLY.out - 9 * Math.sin((i / 15) * Math.PI * 2.4)]);
const NOISE = Array.from({ length: 16 }, (_, i) => 11 * Math.sin(i * 12.9898 + 4.1) * Math.cos(i * 7.233 + 1.3));
const NY = 130, denY = (i, t) => NY + t * 0.85 * (CH[i][1] - GLY.out) + (1 - t) * NOISE[i];
const glaSvg = (() => {
  const b0 = GLY.blk, b1 = GLY.blk + GLY.bh, mid = b0 + GLY.bh / 2, vlm = [8, 344], ae = [412, 184];
  return `<svg class="fg" id="model-svg" viewBox="0 0 ${GW} ${GLY.cap + 6}" role="img" aria-labelledby="model-cap">${gDefs}
    <text class="cp" x="146" y="${GLY.out + 3}" text-anchor="end">Latent action</text>
    ${[0, 1, 2, 3].map((i) => gTok(156 + i * 14, GLY.out)).join('')}
    ${gWire(`M180 ${b0}V${GLY.out + GS / 2 + 1}`)}
    <text class="cp" x="412" y="${GLY.out + 3}" text-anchor="end">Action chunk</text>
    <path class="ch-line" d="M${CH.map((p) => p.join(' ')).join('L')}"/>${CH.map((p) => `<circle class="ch" data-k="chunk" cx="${p[0]}" cy="${p[1]}" r="2.6"/>`).join('')}
    ${gWire(`M${ae[0] + ae[1] / 2} ${b0}V${GLY.out + 12}`)}
    ${gBlock(vlm[0], b0, vlm[1], GLY.bh, 'Qwen3.5-4B', 'Vision-language model')}
    ${gWire(`M${vlm[0] + vlm[1]} ${mid}H${ae[0] - .5}`)}
    <text class="cp" x="382" y="${mid - 7}" text-anchor="middle">Layer-wise</text><text class="cp" x="382" y="${mid + 13}" text-anchor="middle">projectors</text>
    ${gBlock(ae[0], b0, ae[1], GLY.bh, 'Action expert', 'DiT · flow matching', 'ours')}
    ${[0, 1, 2].map((v) => gThumb(20 + v * 46, GLY.inp, 42, 32, `figures/views/v${v + 1}_f40.jpg`, v)).join('')}
    <rect class="pill" x="168" y="${GLY.inp + 4}" width="124" height="24" rx="12"/><text class="pt" x="230" y="${GLY.inp + 19.5}">“Pick up black object”</text>
    <rect class="pill" x="300" y="${GLY.inp + 4}" width="44" height="24" rx="12"/><text class="pt" x="322" y="${GLY.inp + 19.5}">State</text>
    ${[87, 230, 322].map((x) => gWire(`M${x} ${GLY.inp - 2}V${b1 + 1}`)).join('')}
    <text class="cp" x="20" y="${GLY.cap}">Camera views</text><text class="cp" x="168" y="${GLY.cap}">Instruction</text><text class="cp" x="300" y="${GLY.cap}">Proprioception</text>
    <g data-tip="Action chunk being denoised: it starts from Gaussian noise and is updated by the action expert for four Euler steps.">
      <path class="den-line" id="den-line"/>${CH.map((p, i) => `<circle class="den" cx="${p[0]}" cy="${denY(i, 0)}" r="2.6"/>`).join('')}</g>
    ${gWire(`M${ae[0] + ae[1] / 2} ${NY - 16}V${b1 + 1}`)}
    <path class="w loop" d="M${ae[0] + ae[1]} ${mid}H604V${NY}H${CH[15][0] + 6}" marker-end="url(#gah)"/>
    <text class="cp acc" transform="translate(611.5 ${(mid + NY) / 2}) rotate(90)" text-anchor="middle">×4 Euler steps</text>
    <text class="cp" id="den-step" x="${CH[15][0]}" y="${GLY.cap}" text-anchor="end">step 0 / 4</text>
  </svg>`;
})();

document.getElementById('model-diagram').innerHTML = glaSvg;
document.getElementById('model-cap').textContent = MODEL_CAP;
document.querySelector('#model-fig .dg-ctrl').append(tokLegend('model-legend', GLA_LEGEND, () => document.getElementById('model-svg')));

(() => {
  const svg = document.getElementById('model-svg'), dots = [...svg.querySelectorAll('.den')], line = svg.querySelector('#den-line'), lbl = svg.querySelector('#den-step');
  const top = [...svg.querySelectorAll('.ch, .ch-line')], loop = svg.querySelector('.loop');
  const set = (t, k) => { const pts = dots.map((d, i) => { const y = denY(i, t); d.setAttribute('cy', y.toFixed(1)); return `${CH[i][0]} ${y.toFixed(1)}`; });
    line.setAttribute('d', 'M' + pts.join('L')); lbl.textContent = `step ${k} / 4`; dots.forEach((d) => (d.style.fill = `color-mix(in srgb, ${GCOL.acc} ${Math.round(t * 100)}%, #a3a8b2)`)); };
  set(0, 0); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let k = 0, tm = 0, vis = false;
  const tick = () => { clearTimeout(tm); if (!vis) return;
    if (k <= 4) { set(k / 4, k); top.forEach((n) => (n.style.opacity = k === 4 ? 1 : .18)); loop.classList.toggle('on', k > 0 && k < 4); }
    k = k >= 6 ? 0 : k + 1; tm = setTimeout(tick, k === 1 ? 1100 : k > 5 ? 1600 : 700); };
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) tick(); else clearTimeout(tm); }, { threshold: .2 }).observe(svg);
})();

const pct = ([v]) => `${v.toFixed(1)}%`;
const dsRoot = document.getElementById('ds-chart');
for (const [name, kind, lam, ours] of MIX) {
  const row = el('div', 'ds-row');
  const label = el('div', 'ds-name', name);
  if (KIND[kind]) label.append(el('span', `kind ${kind}`, KIND[kind]));
  const track = el('div', 'ds-track');
  for (const [cls, model, v] of [['lam', 'MVP-LAM v2', lam], ['ours', 'GLA', ours]]) {
    const bar = el('div', `ds-bar ${cls}`);
    bar.style.setProperty('--v', v[0]);
    bar.tabIndex = 0;
    bar.dataset.tip = `${name} in the ${model} mixture: ${pct(v)}`;
    bar.setAttribute('aria-label', bar.dataset.tip);
    bar.append(el('span', '', pct(v)));
    track.append(bar);
  }
  row.append(label, track);
  dsRoot.append(row);
}
const axis = el('div', 'ds-axis');
const axisTicks = el('div');
for (const t of [0, 10, 20, 30, 40]) {
  const s = el('span', '', t === 40 ? '40%' : t);
  s.style.left = `${(t / 40) * 100}%`;
  axisTicks.append(s);
}
axis.append(el('span'), axisTicks);
dsRoot.append(axis);

function scaleOf(scale) {
  if (!scale) return { pct: (v) => v, ticks: [0, 25, 50, 75, 100], labelled: (v) => v % 50 === 0 };
  const { brk = 0, top, low = 0, ticks, lo = 0 } = scale;
  const pct = (v) => 100 * (brk ? (v <= brk ? (v / brk) * low : low + ((v - brk) / (top - brk)) * (1 - low)) : Math.max(0, v - lo) / (top - lo));
  return { pct, ticks: brk ? [0, ...ticks] : ticks, labelled: () => true, brk, low };
}
function miniChart(title, bars, opts = {}) {
  const fig = el('figure', 'mini' + (opts.tight ? ' tight' : '') + (opts.total ? ' total' : ''));
  fig.append(el('figcaption', 'mini-title', title));
  const plot = el('div', 'plot');
  plot.setAttribute('role', 'group');
  plot.setAttribute('aria-label', title);
  const sc = scaleOf(opts.scale);
  for (const v of sc.ticks) {
    const t = el('i', 'tick');
    t.style.bottom = `${sc.pct(v)}%`;
    if (sc.labelled(v)) t.append(el('span', '', v));
    plot.append(t);
  }
  if (sc.brk) {
    const w = el('i', 'brk');
    w.style.bottom = `${sc.low * 100}%`;
    w.title = `Broken axis: 0–${sc.brk} is compressed`;
    plot.append(w);
  }
  const names = el('div', 'names');
  names.setAttribute('aria-hidden', 'true');
  bars.forEach((b, i) => {
    const ours = fullName(b.name) === 'GLA';
    const col = el('div', 'col' + (ours ? ' ours' : ''));
    col.style.setProperty('--model-color', modelColor(b.name));
    names.append(el('span', ours ? 'ours' : '', b.name));
    if (b.value === null) {
      col.setAttribute('aria-label', `${b.name}: no result`);
      col.append(el('span', 'missing-value', '–'));
      plot.append(col);
      return;
    }
    col.tabIndex = 0;
    col.dataset.tip = b.tip;
    col.setAttribute('aria-label', b.tip);
    const fill = el('span', 'fill');
    fill.style.height = `${sc.pct(b.value)}%`;
    col.append(fill);
    if (b.lo !== null && b.lo !== undefined) {
      const ci = el('span', 'ci');
      ci.style.bottom = `${sc.pct(b.lo)}%`;
      ci.style.height = `${sc.pct(b.hi) - sc.pct(b.lo)}%`;
      col.append(ci);
    }
    if (b.label) {
      const val = el('span', 'value', b.label);
      val.style.bottom = `calc(${sc.pct(b.hi ?? b.value)}% + 4px)`;
      col.append(val);
    }
    plot.append(col);
  });
  fig.append(plot, names);
  return fig;
}

const roundHalfEven = (v) => (v % 1 === 0.5 && Math.floor(v) % 2 === 0 ? Math.floor(v) : Math.round(v));

const modelColor = (name) => {
  const n = fullName(name);
  if (n === 'GLA') return 'var(--ours)';
  if (n === 'π0.5') return 'var(--teal)';
  if (n === 'GR00T N1.7') return 'var(--amber)';
  if (n === 'MolmoAct2') return 'var(--molmo)';
  return 'var(--base)';
};
const fullName = (name) => name.replace('Molmo Act2', 'MolmoAct2').replace('Uni VLA', 'UniVLA').replace('MVP- LAM', 'MVP-LAM');

const SIM_SCALE = {
  'LIBERO': { lo: 90, top: 100, ticks: [90, 95, 100] },
  'RoboCasa-GR1 Tabletop': { top: 65, ticks: [0, 20, 40, 60] },
  'LIBERO-Plus': { lo: 40, top: 100, ticks: [40, 60, 80, 100] },
  'LIBERO-Para': { lo: 30, top: 90, ticks: [30, 50, 70, 90] },
  'RoboLab-120': { top: 30, ticks: [0, 10, 20, 30] },
  'MolmoSpaces': { top: 50, ticks: [0, 25, 50] },
};

const SIM_MODELS = ['GLA', 'Molmo Act2', 'GR00T N1.7', 'GR00T N1.6', 'π0.5', 'π0', 'Uni VLA', 'MVP- LAM'];
const SIM = [
  ['LIBERO', [99.2, 97.2, 97.0, 97.9, 96.9, 94.2, 95.2, 94.1]],
  ['RoboCasa-GR1 Tabletop', [60.8, 35.4, 44.5, 47.6, 31.0, 21.8, null, null]],
  ['LIBERO-Plus', [92.9, 88.5, 75.9, 64.3, 85.7, 53.6, 51.1, 46.9]],
  ['LIBERO-Para', [85.0, 84.6, 71.2, 71.8, 71.4, 50.9, 51.3, 33.2]],
  ['RoboLab-120', [29.2, 11.9, 8.6, 7.2, 28.0, 5.0, 0.9, 0.0]],
  ['MolmoSpaces', [43.1, 37.7, 30.1, 26.9, 34.1, 23.9, 11.7, 11.3]],
];

const simBars = document.getElementById('sim-bars');
const simPanels = SIM.map(([bench, vals]) => {
  const bars = vals.map((v, i) => ({
    name: SIM_MODELS[i], value: v, label: v === null ? null : v.toFixed(1),
    tip: `${fullName(SIM_MODELS[i])}: ${v === null ? 'N/A' : `${v.toFixed(1)}%`}`,
  }));
  const fig = miniChart(bench, bars, { scale: SIM_SCALE[bench] });
  simBars.append(fig);
  return fig;
});
function showSimGroup(g) {
  simPanels.forEach((f, i) => { f.hidden = Math.floor(i / 2) !== g; });
  if (simBars.classList.contains('drawn')) { simBars.classList.remove('drawn', 'settled'); void simBars.offsetWidth; simBars.classList.add('drawn'); clearTimeout(showSimGroup.t); showSimGroup.t = setTimeout(() => simBars.classList.add('settled'), 2600); }
  document.querySelectorAll('#sim-tabs button').forEach((b) => {
    const on = +b.dataset.group === g; b.classList.toggle('on', on); b.setAttribute('aria-selected', on);
  });
}
document.getElementById('sim-tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) showSimGroup(+b.dataset.group); });
showSimGroup(0);

const RW_PICK = [['t1', 't2', 't3', 't4', 't5'], ['t1ood2', 't4ood'], ['t6', 't7', 't8', 't9']];
const PICK = {};
function rwGroups(root, groups, first, cols) {
  groups.forEach((g, gi) => {
    const groupEl = el('div', 'rw-group');
    groupEl.append(el('h4', '', g.title));
    const minis = el('div', 'minis');
    minis.style.setProperty('--n', Math.max(cols, g.tasks.length));
    g.tasks.forEach(([task, rows], k) => {
      const bars = rows.map(([value, lo, hi], i) => ({
        name: RW_MODELS[i], value, lo, hi,
        label: String(roundHalfEven(value)),
        tip: `${task} · ${fullName(RW_MODELS[i])}: ${value}%` + (lo === null ? '' : `\n95% CI ${lo}–${hi}`),
      }));
      const fig = miniChart(task, bars, { tight: true, total: task === 'Average' });
      const id = (RW_PICK[first + gi] || [])[k];
      if (id) {
        fig.dataset.pick = id;
        fig.classList.add('pickable');
        fig.addEventListener('click', () => PICK[id] && PICK[id](true));
      }
      minis.append(fig);
    });
    groupEl.append(minis);
    root.append(groupEl);
  });
}
rwGroups(document.getElementById('rw-bars'), [{ ...RW[0], tasks: RW[0].tasks.filter(([t]) => t !== 'Average') }], 0, 5);
rwGroups(document.getElementById('ood-bars'), [RW[1]], 1, 5);
rwGroups(document.getElementById('zs-bars'), RW.slice(2), 2, 5);

function ablationChart() {

  const W = 640, H = 270, T = 34, B = 226, gap = 26, L0 = 34;
  const pw = (W - L0 - 2 * gap) / 3;
  const COL = ['#e4dcf8', '#c8b6f3', '#a88aec', 'var(--ours)'];
  let s = `<svg class="chart abl" viewBox="0 0 ${W} ${H}" role="img" aria-label="Success rate as pretraining components are added. LIBERO-Plus 84.8, 90.6, 91.7, 92.9; LIBERO-Para 83.0, 80.5, 79.2, 85.0; RoboLab-120 20.8, 19.5, 25.5, 29.2.">`;
  s += `<text class="grp" x="${L0 + pw + gap / 2}" y="12" text-anchor="middle">Out-of-distribution</text>`;
  s += `<line class="grp-rule" x1="${L0}" x2="${L0 + 2 * pw + gap}" y1="19" y2="19"/>`;
  s += `<text class="grp" x="${L0 + 2 * (pw + gap) + pw / 2}" y="12" text-anchor="middle">Zero-shot</text>`;
  s += `<line class="grp-rule" x1="${L0 + 2 * (pw + gap)}" x2="${W}" y1="19" y2="19"/>`;
  ABL.panels.forEach((p, k) => {
    const x0 = L0 + k * (pw + gap);
    const y = (v) => B - ((v - p.lo) / (p.hi - p.lo)) * (B - T);
    s += `<g class="grid">${p.ticks.map((v) => `<line x1="${x0}" x2="${x0 + pw}" y1="${y(v)}" y2="${y(v)}"/><text x="${x0 - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}</g>`;
    s += `<line class="base" x1="${x0}" x2="${x0 + pw}" y1="${B}" y2="${B}"/>`;
    const bw = (pw - 12) / 4;
    p.vals.forEach((v, i) => {
      const bx = x0 + 6 + i * bw + 3, h = B - y(v), ours = i === 3;
      const tip = `${p.name} · ${ABL.stages[i]}: ${v.toFixed(1)}%`;
      s += `<rect class="bar" data-stage="${i}" x="${bx}" y="${y(v)}" width="${bw - 6}" height="${h}" rx="2" fill="${COL[i]}" tabindex="0" data-tip="${tip}" aria-label="${tip}"/>`;
      s += `<text data-stage="${i}" class="val lab${ours ? ' ours' : ''}" x="${bx + (bw - 6) / 2}" y="${y(v) - 6}" text-anchor="middle">${v.toFixed(1)}</text>`;
    });
    s += `<text class="axis-title" x="${x0 + pw / 2}" y="${B + 22}" text-anchor="middle">${p.name}</text>`;
  });
  return s + '</svg>';
}
document.getElementById('abl-chart').innerHTML = ablationChart();

{
  const chart = document.querySelector('#abl-chart svg'), legend = document.querySelectorAll('#ablation .panel:first-child .legend li');
  const lightStage = (k) => {
    chart.querySelectorAll('[data-stage]').forEach((n) => n.classList.toggle('dim', k !== null && n.dataset.stage !== String(k)));
    legend.forEach((li, i) => li.classList.toggle('dim', k !== null && i !== +k));
  };
  legend.forEach((li, i) => {
    li.tabIndex = 0; li.dataset.tip = `${ABL.stages[i]}: ` + ABL.panels.map((p) => `${p.name} ${p.vals[i].toFixed(1)}%`).join(' · ');
    for (const [ev, k] of [['pointerenter', i], ['focus', i], ['pointerleave', null], ['blur', null]]) li.addEventListener(ev, () => lightStage(k));
  });
  chart.querySelectorAll('rect[data-stage]').forEach((r) => {
    for (const [ev, k] of [['pointerenter', r.dataset.stage], ['focus', r.dataset.stage], ['pointerleave', null], ['blur', null]]) r.addEventListener(ev, () => lightStage(k));
  });
}

function effChart(spec) {
  const L = 40, R = 440, T = 16, B = 236, colW = (R - L) / spec.x.length;
  const y = (v) => B - (v / 100) * (B - T);
  const x = (i) => L + (i + 0.5) * colW;
  let s = `<svg class="chart" viewBox="0 0 460 286" role="img" aria-label="Average LIBERO success against ${spec.axis.toLowerCase()}.">`;
  s += `<g class="grid">${[0, 20, 40, 60, 80, 100].map((v) => `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}</g>`;
  s += `<line class="base" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/>`;
  s += spec.x.map((v, i) => `<text x="${x(i)}" y="${B + 18}" text-anchor="middle">${v}</text>`).join('');
  s += `<text class="axis-title" x="${(L + R) / 2}" y="${B + 44}" text-anchor="middle">${spec.axis}</text>`;
  const cid = `eff-clip-${spec.axis.replace(/\W/g, '')}`;
  s += `<defs><clipPath id="${cid}"><rect class="reveal-x" x="${L - 8}" y="0" width="${R - L + 16}" height="${B + 8}"/></clipPath></defs><g clip-path="url(#${cid})">`;
  for (const ser of EFF_SERIES) {
    const vals = spec.y[ser.name];
    s += `<path d="M${vals.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('L')}" fill="none" stroke="${ser.color}" stroke-width="${ser.ours ? 2.5 : 2}"${ser.dash ? ' stroke-dasharray="6 4"' : ''}/>`;
    s += vals.map((v, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${ser.ours ? 5 : 4}" fill="${ser.dash ? '#fff' : ser.color}" stroke="${ser.dash ? ser.color : '#fff'}" stroke-width="${ser.dash ? 1.8 : 1.5}"/>`).join('');
  }
  s += '</g>';
  for (const [name, i, dx, dy] of spec.labels) {
    const v = spec.y[name][i];
    s += `<text class="val lab${name === 'GLA' ? ' ours' : ''}" x="${x(i) + dx}" y="${y(v) + dy}">${name === 'GLA' ? 'GLA ' : ''}${v.toFixed(1)}</text>`;
  }
  spec.x.forEach((xv, i) => {
    const tip = `${spec.axis}: ${xv}\n` + EFF_SERIES.slice().reverse().map((ser) => `${ser.name}: ${spec.y[ser.name][i].toFixed(1)}%`).join('\n');
    s += `<rect class="hit" x="${L + i * colW}" y="${T}" width="${colW}" height="${B - T}" tabindex="0" data-tip="${tip}" aria-label="${tip.replace(/\n/g, ', ')}"/>`;
    s += `<line class="guide" x1="${x(i)}" x2="${x(i)}" y1="${T}" y2="${B}"/>`;
  });
  return s + '</svg>';
}
document.getElementById('eff-demos').innerHTML = effChart(EFF.demos);
document.getElementById('eff-epochs').innerHTML = effChart(EFF.epochs);

const clipWatch = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const v = e.target;
    v.dataset.vis = e.isIntersecting ? '1' : '';
    if (e.isIntersecting) {
      if (!v.src) v.src = v.dataset.src;
      if (!v.closest('.tile')?.classList.contains('done')) v.play().catch(() => {});
    } else {
      v.pause();
    }
  }
}, { rootMargin: '200px' });

for (const v of document.querySelectorAll('.agentic-clip video')) clipWatch.observe(v);

function scoreOf(score, i) {
  const r = score.trials[i];
  if (r === undefined || r === null) return null;
  const n = score.kind === 'subgoals' ? score.items.length : score.max;
  const k = score.kind === 'subgoals' ? [...r].filter((c) => c === '1').length : r;
  const pct = Math.round((100 * k) / n);
  const unit = score.kind === 'subgoals' ? 'subgoals' : score.unit;
  return { k, n, pct, chip: k === n ? `Success · ${k}/${n}` : `${k}/${n} ${unit} · ${pct}%` };
}
function scoreTable(t) {
  const s = t.score;
  const box = el('div', 'score');
  const head = el('div', 'score-head');
  head.append(el('p', 'mono', 'Task progress of these trials · graded in rweval'),
    el('p', 'mono', s.kind === 'subgoals' ? `progress = subgoals passed / ${s.items.length}` : `progress = count / ${s.max}`));
  const wrap = el('div', 'score-scroll');
  const tb = el('table');
  const hr = el('tr');
  hr.append(el('th', '', ''));

  const th2 = (long, short) => { const h = el('th', 'sg'); h.append(el('span', 'lab', long), el('span', 'short', short)); return h; };
  if (s.kind === 'subgoals') s.items.forEach((x, j) => hr.append(th2(`${j + 1}. ${x}`, `${j + 1}`)));
  else hr.append(th2(`${s.what} (0–${s.max})`, `${s.unit[0].toUpperCase()}${s.unit.slice(1)} (0–${s.max})`));
  hr.append(el('th', 'pg', 'Progress'));
  const thead = el('thead'); thead.append(hr);
  const tbody = el('tbody');
  t.clips.forEach(([slug, name], i) => {
    const sc = scoreOf(s, i);
    if (!sc) return;
    const tr = el('tr', slug === 'gla' ? 'ours' : '');
    tr.append(el('th', '', name));
    if (s.kind === 'subgoals') {
      for (const c of s.trials[i]) {
        const td = el('td', 'sg'); const m = el('span', c === '1' ? 'mark ok' : 'mark no', c === '1' ? '✓' : '–');
        m.setAttribute('aria-label', c === '1' ? 'passed' : 'not passed'); td.append(m); tr.append(td);
      }
    } else {
      const td = el('td', 'sg'); const pips = el('span', 'pips');
      for (let j = 0; j < s.max; j++) pips.append(el('i', j < sc.k ? 'on' : ''));
      pips.setAttribute('aria-label', `${sc.k} of ${s.max} ${s.unit}`);
      td.append(pips, el('span', 'cnt', `${sc.k}/${s.max}`)); tr.append(td);
    }
    const pg = el('td', 'pg'); const bar = el('span', 'pbar'); const fill = el('i'); fill.style.width = `${sc.pct}%`; bar.append(fill);
    pg.append(bar, el('b', '', `${sc.pct}%`)); tr.append(pg);
    tbody.append(tr);
  });
  tb.append(thead, tbody); wrap.append(tb); box.append(head, wrap);
  return box;
}

const normName = (s) => s.replace(/\s+/g, '');

const CLIP_OUTCOME = {"t1_gla":[true,100],"t1_pi05":[true,100],"t1_gr00t":[false,0],"t1_molmoact2":[true,100],"t2_gla":[true,100],"t2_pi05":[true,100],"t2_gr00t":[false,50],"t2_molmoact2":[false,83],"t3_gla":[true,100],"t3_pi05":[false,67],"t3_gr00t":[false,33],"t3_molmoact2":[true,100],"t4_gla":[true,100],"t4_pi05":[true,100],"t4_gr00t":[false,17],"t4_molmoact2":[false,67],"t5_gla":[true,100],"t5_pi05":[false,50],"t5_gr00t":[false,50],"t5_molmoact2":[false,25],"t1ood2_gla":[true,100],"t1ood2_pi05":[false,0],"t1ood2_gr00t":[false,0],"t1ood2_molmoact2":[false,33],"t1ood3_gla":[true,100],"t1ood3_pi05":[false,0],"t1ood3_gr00t":[false,0],"t1ood3_molmoact2":[true,100],"t1ood4_gla":[true,100],"t1ood4_pi05":[true,100],"t1ood4_gr00t":[false,0],"t1ood4_molmoact2":[false,0],"t6_gla":[true,100],"t6_pi05":[false,50],"t6_gr00t":[false,50],"t6_molmoact2":[false,50],"t7_gla":[true,100],"t7_pi05":[false,33],"t7_gr00t":[false,67],"t7_molmoact2":[false,33],"t8_gla":[true,100],"t8_pi05":[false,0],"t8_gr00t":[false,0],"t8_molmoact2":[false,50],"t9_gla":[true,100],"t9_pi05":[false,67],"t9_gr00t":[false,0],"t9_molmoact2":[false,0],"t4ood_gla":[true,100],"t4ood_pi05":[false,20],"t4ood_gr00t":[false,0],"t4ood_molmoact2":[false,0],"t5ood_gla":[true,100],"t5ood_pi05":[false,50],"t5ood_gr00t":[false,0],"t5ood_molmoact2":[false,0]};
function rolloutCard(t) {
  const card = el('article', 'zs-task');
  const head = el('div', 'zs-head');
  const titleBox = el('div');
  titleBox.append(el('p', 'mono', '3× speed'), el('h4', '', t.title), el('p', 'zs-instr', `“${t.prompt.trim().replace(/^./, (c) => c.toUpperCase()).replace(/\.?$/, '.')}”`));
  head.append(titleBox);
  const grid = el('div', 'zs-grid');
  const allTrials = RW_TASK[t.id];
  for (const [slug, name, result, why] of t.clips) {
    const ours = slug === 'gla';
    const col = el('div', 'clip' + (ours ? ' ours' : ''));
    if (result === null) {
      const tile = el('div', 'tile none');
      tile.append(el('span', 'chip model', name), el('p', 'none-note', why || 'All of its trials started from other layouts'));
      col.append(tile);
    } else {
      const tile = el('div', 'tile' + (ours ? ' ours' : ''));
      const v = document.createElement('video');
      v.dataset.src = `videos/${t.id}_${slug}_c.mp4?v=${CLIP_V}`;
      v.poster = `videos/${t.id}_${slug}_c.jpg?v=${CLIP_V}`;
      v.muted = true; v.loop = false; v.playsInline = true; v.preload = 'none';
      v.setAttribute('aria-label', `${name} on ${t.title}: ${result}`);
      const sc = t.score ? scoreOf(t.score, t.clips.findIndex((c) => c[0] === slug)) : null;
      const chipText = sc ? (sc.k === sc.n ? 'Success' : `Progress ${sc.pct}%`) : result;

      const oc = CLIP_OUTCOME[`${t.id}_${slug.replace(/_same$/, '')}`];
      const ok = oc ? oc[0] : (sc ? sc.k === sc.n : /success/i.test(result));
      tile.append(v, el('span', 'chip model' + (ours ? ' ours' : ''), name), el('span', 'verdict ' + (ok ? 'ok' : 'fail'), ok ? 'Success' : 'Failure'));
      col.append(tile);
    }
    const m = RW_MODELS.findIndex((n) => normName(n) === normName(name));
    if (allTrials && m >= 0) {
      const bar = el('div', 'clip-bar ' + RW_CLASS[m]);
      const track = el('span', 'track'); const fill = el('i'); fill.style.width = `${allTrials[m][0]}%`; track.append(fill);
      bar.append(el('span', 'lab', RW_TASK_LAB[t.id] || 'All trials'), track, el('b', '', `${Math.round(allTrials[m][0])}%`));
      col.append(bar);
    }
    grid.append(col);
  }
  card.append(head, grid);

  const vids = [...grid.querySelectorAll('video')];
  vids.forEach((v) => v.addEventListener('ended', () => {
    v.closest('.tile').classList.add('done');
    if (!vids.every((x) => x.closest('.tile').classList.contains('done'))) return;
    setTimeout(() => {
      if (!card.isConnected) return;
      vids.forEach((x) => {
        x.closest('.tile').classList.remove('done');
        x.currentTime = 0;
        if (x.dataset.vis) x.play().catch(() => {});
      });
    }, 1500);
  }));
  return card;
}

for (const group of Object.values(ROLLOUTS)) {
  const root = document.getElementById(group.root);
  if (!root) continue;
  root.classList.add('picker', 'reveal');
  const stage = el('div', 'pick-stage');
  const row = el('div', 'pick-row');
  row.setAttribute('aria-label', 'Tasks');
  const thumbs = group.tasks.map((t, k) => {
    const b = el('button', 'pick-th');
    b.type = 'button';
    const im = document.createElement('img');
    im.src = `videos/${t.id}_gla_c.jpg?v=${CLIP_V}`; im.alt = ''; im.loading = 'lazy';

    b.append(im, el('span', 'nm', t.title.replace(/,.*$/, '')));
    const all = RW_TASK[t.id];
    b.append(el('span', 'sc', t.label || (all ? `GLA ${Math.round(all[0][0])}%` : '')));
    b.addEventListener('click', () => show(k, false));
    row.append(b);
    return b;
  });
  function show(k, scroll) {
    stage.querySelectorAll('video').forEach((v) => { v.pause(); clipWatch.unobserve(v); });
    stage.replaceChildren(rolloutCard(group.tasks[k]));
    stage.querySelectorAll('video').forEach((v) => clipWatch.observe(v));
    thumbs.forEach((b, i) => { b.classList.toggle('on', i === k); b.setAttribute('aria-pressed', i === k); });
    const ids = new Set(group.tasks.map((t) => t.id));
    document.querySelectorAll('.mini[data-pick]').forEach((f) => { if (ids.has(f.dataset.pick)) f.classList.toggle('on', f.dataset.pick === group.tasks[k].id); });
    if (scroll) root.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  group.tasks.forEach((t, k) => { PICK[t.id] = (scroll) => show(k, scroll); });
  root.append(stage);
  if (group.tasks.length > 1) root.append(row);
  show(0, false);
}

const tip = document.getElementById('tip');
function showTip(target) {
  tip.textContent = target.dataset.tip;
  tip.hidden = false;
  const r = target.getBoundingClientRect();
  const w = tip.offsetWidth;
  tip.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`;
  tip.style.top = `${Math.max(8, r.top - tip.offsetHeight - 8)}px`;
}
for (const type of ['pointerover', 'focusin']) {
  document.addEventListener(type, (e) => {
    const target = e.target.closest?.('[data-tip]');
    if (target) showTip(target); else if (type === 'pointerover') tip.hidden = true;
  });
}
document.addEventListener('focusout', () => { tip.hidden = true; });
addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });

new IntersectionObserver(([e]) => {
  document.body.classList.toggle('past-hero', !e.isIntersecting && e.boundingClientRect.top < 0);
}, { rootMargin: '-60px 0px 0px 0px' }).observe(document.getElementById('cta'));

const navLinks = [...document.querySelectorAll('#tabs a')];
const navTrack = document.getElementById('tabs');
const spy = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    for (const a of navLinks) {
      const on = a.hash === `#${e.target.id}`;
      a.classList.toggle('active', on);
      if (on && navTrack.scrollWidth > navTrack.clientWidth) navTrack.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' });
    }
  }
}, { rootMargin: '-45% 0px -54% 0px' });
navLinks.forEach((a) => spy.observe(document.querySelector(a.hash)));

const tocLinks = [...document.querySelectorAll('#toc a')].map((a) => [a, document.querySelector(a.hash)]).filter(([, n]) => n);
let tocFrame = 0;
function tocSpy() {
  tocFrame = 0;
  const y = innerHeight * 0.35;
  let cur = null;
  for (const [a, n] of tocLinks) if (n.getBoundingClientRect().top <= y) cur = a;
  for (const [a] of tocLinks) { a.classList.toggle('active', a === cur); a.classList.remove('in'); }
  document.querySelectorAll('#toc li.open').forEach((li) => li.classList.remove('open'));
  if (!cur) { setBrandSec(''); return; }
  let li = cur.closest('li');
  li.classList.add('open');
  const parent = li.parentElement.closest('li');
  if (parent) { parent.classList.add('open'); parent.querySelector(':scope > a').classList.add('in'); }
  setBrandSec(parent ? `${parent.querySelector(':scope > a').textContent} · ${cur.textContent}` : cur.textContent);
}

const brandSec = document.getElementById('brand-sec');
function setBrandSec(text) {
  if (!brandSec || brandSec.dataset.t === text) return;
  brandSec.dataset.t = text;
  brandSec.classList.remove('show');
  clearTimeout(setBrandSec.k);
  setBrandSec.k = setTimeout(() => { brandSec.textContent = text; brandSec.classList.toggle('show', !!text); }, text ? 120 : 0);
}
if (tocLinks.length) {
  addEventListener('scroll', () => { if (!tocFrame) tocFrame = requestAnimationFrame(tocSpy); }, { passive: true });
  addEventListener('resize', tocSpy);
  tocSpy();
}

const reveal = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('visible'); reveal.unobserve(e.target); }
}, { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach((n) => reveal.observe(n));

document.getElementById('copy-bib')?.addEventListener('click', async (ev) => {
  const text = document.getElementById('bib').textContent;
  let ok = false;
  try {
    if (navigator.clipboard) { await navigator.clipboard.writeText(text); ok = true; }
  } catch { ok = false; }
  if (!ok) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.append(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
  }
  ev.target.textContent = ok ? 'Copied' : 'Select and copy';
  setTimeout(() => { ev.target.textContent = 'Copy BibTeX'; }, 1800);
});

const lb = document.getElementById('lightbox');
const lbVideo = document.getElementById('lb-video');
const lbCap = document.getElementById('lb-cap');
function lbCaption(v) {
  const tile = v.closest('.tile');
  if (tile) {
    const card = v.closest('.zs-task, article, section');
    const model = tile.querySelector('.chip.model')?.textContent || '';
    const task = card?.querySelector('h4')?.textContent || '';
    const instr = card?.querySelector('.zs-instr')?.textContent || '';
    const oc = tile.querySelector('.verdict')?.textContent || '';
    return [model, task, instr, oc].filter(Boolean).join(' · ');
  }
  const fc = v.closest('figure')?.querySelector('figcaption');
  const parts = fc ? [...fc.childNodes].map((n) => n.textContent.trim()).filter(Boolean) : [v.getAttribute('aria-label') || ''];
  return parts.join(' · ').replace(/\s+/g, ' ').trim();
}
document.addEventListener('click', (e) => {
  const v = e.target.closest?.('video');
  if (!v || v.id === 'teaser' || v.id === 'lb-video') return;
  const src = v.currentSrc || v.dataset.src || v.src;
  if (!src) return;
  e.preventDefault(); e.stopPropagation();
  lbVideo.src = src; lbVideo.poster = v.poster || '';
  lbCap.textContent = lbCaption(v);
  lb.showModal();
  const t = v.currentTime || 0;
  const go = () => { try { lbVideo.currentTime = t; } catch (_) {} lbVideo.play().catch(() => {}); };
  if (lbVideo.readyState >= 1) go(); else lbVideo.addEventListener('loadedmetadata', go, { once: true });
}, true);
lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('.lb-close')) lb.close(); });
lb.addEventListener('close', () => { lbVideo.pause(); lbVideo.removeAttribute('src'); lbVideo.load(); });

const EP = [
  { title: 'Read guides and memory', clock: '00:03', kind: 'mem', still: [],
    say: 'I’ll start by reading the guides and inspecting the initial state.',
    calls: [['mem', 'shell', 'cat env_calibration.md, vla guide'], ['obs', 'view_env_state'], ['mem', 'shell', 'cat MEMORY.md, task memory']], frame: 0 },
  { title: 'Find the target bowl and the plate', clock: '00:13', kind: 'obs', still: [['seg0', 'cabinet-top bowl'], ['seg1', 'drawer bowl'], ['seg2', 'plate']],
    say: 'Cabinet-top bowl: z=1.161 vs drawer bowl z=1.095 — the elevated one is the target. … Plate center ≈ [0.058, 0.211] (white ceramic + red rings = correct destination).',
    calls: [['obs', 'segment', '× 6 point prompts (2 failed)'], ['obs', 'back_project', '× 6']] },
  { title: 'Move above the bowl', clock: '01:08', kind: 'prim', play: [0, 2.6],
    say: 'Localization complete. … Moving to a mid waypoint first (home→target is 0.34 m, over the single-step cap).',
    calls: [['prim', 'move_to', 'mid waypoint'], ['prim', 'move_to', 'hover ~11 cm above the rim']] },
  { title: 'GLA grasps the bowl', clock: '01:34', kind: 'vla', play: [2.6, 12.2],
    say: 'Pre-position converged (0.0077 m) directly above the cabinet-top bowl. Handing the grasp to the VLA.',
    calls: [['vla', 'gla_pick', 'pick up the black bowl · 24 chunks']] },
  { title: 'Doubt, then a lift test', clock: '02:12', kind: 'obs', play: [12.2, 13.0], still: [['seg4', 'bowl spot after the pick'], ['seg5', 'drawer bowl']],
    say: 'The pick burned all 24 chunks with only a 3.3 cm lift and the flag false. … Running a definitive lift test.',
    calls: [['obs', 'segment', '× 2'], ['prim', 'move_to', 'lift test']] },
  { title: 'Grasp confirmed', clock: '02:33', kind: 'obs', still: [['seg6', 'bowl in the gripper']],
    say: 'The lift test shows the bowl came up with the gripper — grasp is GOOD. … Measured hang ≈ object − eef ≈ (+0.005, −0.055).',
    calls: [['obs', 'back_project', '× 3'], ['obs', 'segment']] },
  { title: 'Scripted carry', clock: '02:53', kind: 'prim', play: [13.0, 17.35],
    say: 'Starting the scripted carry, holding gripper=1 on every leg.',
    calls: [['prim', 'move_to', 'carry leg 1'], ['prim', 'move_to', 'carry leg 2 · plate hover']] },
  { title: 'Check the bowl is over the plate', clock: '03:13', kind: 'obs', still: [['wrist6', 'wrist view']],
    say: 'Bowl is essentially over the plate (bowl ≈ (0.043, 0.224) vs plate (0.060, 0.211); wrist view confirms overlap). Handing the place to the VLA from this hover.',
    calls: [['obs', 'back_project', '× 4']] },
  { title: 'GLA places the bowl', clock: '03:19', kind: 'vla', play: [17.35, 19.35],
    say: 'Handing the place to the VLA from this hover.',
    calls: [['vla', 'gla_run', 'place the bowl on the plate']] },
  { title: 'Success, record and finish', clock: '03:31', kind: 'mem', still: [['wrist7', 'wrist view · bowl on the plate']], frame: 19.3, st: 7,
    say: '`terminated: true` — the bowl is on the plate. Writing the audit and recipe, then finishing.',
    calls: [['mem', 'write_text_file', '× 2 audit, recipe'], ['mem', 'finish', 'success']] },
];
(() => {
  const root = document.getElementById('agentic-system'); if (!root) return;
  const $ = (id) => document.getElementById(id);
  const v = $('ep-video'), list = $('ep-steps'), stills = $('ep-stills');
  const KIND = { vla: 'VLA', prim: 'Primitive', obs: 'Observe', mem: 'Memory' };
  let cur = 0, playing = true, visible = false, timer = 0;

  const set3d = (t) => { const f = Math.max(0, Math.min(387, t * 20 + 1)); window.EP3D_INIT = f; window.EP3D?.frame(f); };
  const labels3d = (on) => { window.EP3D_LABELS = on; window.EP3D?.labels(on); };
  EP.forEach((e, k) => {
    const li = el('li', 'ep-item ' + e.kind);
    const head = el('button', 'ep-head'); head.type = 'button';
    head.append(el('span', 'ep-n', String(k + 1)), el('span', 'ep-t', e.title), el('span', 'ep-c', e.clock));
    head.addEventListener('click', () => { setPlaying(false); go(k); });
    const body = el('div', 'ep-body');
    body.append(el('p', 'ep-say', `“${e.say}”`));
    const calls = el('div', 'ep-calls');
    for (const [kd, fn, arg] of e.calls) { const c = el('span', 'ep-call ' + kd); c.append(el('code', '', fn)); if (arg) c.append(el('small', '', arg)); calls.append(c); }
    body.append(calls); li.append(head, body); list.append(li);
  });
  function show(e) {
    const st = e.still || [];
    stills.replaceChildren(); stills.dataset.n = st.length;
    for (const [img, cap] of st) { const f = el('figure'); const im = el('img'); im.src = `videos/agentic/akita/${img}.jpg?v=2`; im.alt = cap; f.append(im, el('figcaption', '', cap)); stills.append(f); }
  }
  function go(k) {
    cur = (k + EP.length) % EP.length; const e = EP[cur];
    clearTimeout(timer); v.pause();
    list.querySelectorAll('.ep-item').forEach((li, i) => { li.classList.toggle('on', i === cur); li.classList.toggle('past', i < cur); });
    if (!v.src) v.src = v.dataset.src;
    const hasStill = (e.still || []).length > 0;
    show(e);
    $('ep-step').textContent = `Step ${cur + 1} / ${EP.length} · ${e.clock}`;
    const t0 = e.play ? e.play[0] : (e.frame ?? (EP.slice(0, cur).reverse().find((x) => x.play)?.play[1] ?? 0));
    try { v.currentTime = t0; } catch (_) {}
    set3d(e.st !== undefined ? 99 : t0); labels3d(cur >= 1);
    stills.hidden = !hasStill;
    const runStill = () => { $('ep-media-cap').textContent = hasStill ? 'Below: SAM3 masks and camera views the planner used' : 'Planner reasoning · robot still'; };
    if (e.play) $('ep-media-cap').textContent = `Executing · ${KIND[e.kind]} · video plays`; else runStill();
    if (!playing || !visible) { if (e.play && hasStill) runStill(); return; }
    if (e.play) {
      v.play().catch(() => {});
      const tick = () => {
        set3d(v.currentTime);
        if (v.currentTime >= e.play[1] - 0.03 || v.ended) { v.pause(); set3d(e.play[1]); if (hasStill) { runStill(); timer = setTimeout(() => go(cur + 1), 2400); } else timer = setTimeout(() => go(cur + 1), 500); }
        else timer = setTimeout(tick, 40);
      };
      tick();
    } else timer = setTimeout(() => go(cur + 1), 3200 + 400 * (e.still || []).length);
  }
  function setPlaying(p) { playing = p; $('ep-play').textContent = p ? 'Pause' : 'Play'; $('ep-play').setAttribute('aria-label', p ? 'Pause' : 'Play'); if (p) go(cur); else { clearTimeout(timer); v.pause(); } }
  $('ep-play').addEventListener('click', () => setPlaying(!playing));
  $('ep-prev').addEventListener('click', () => { setPlaying(false); go(cur - 1); });
  $('ep-next').addEventListener('click', () => { setPlaying(false); go(cur + 1); });
  new IntersectionObserver(([x]) => { visible = x.isIntersecting; if (visible && playing) go(cur); else { clearTimeout(timer); v.pause(); } }, { threshold: 0.3 }).observe(root);

  const pre = new IntersectionObserver(([x]) => {
    if (!x.isIntersecting) return; pre.disconnect();
    if (!v.src) v.src = v.dataset.src; v.preload = 'auto';
    for (const e of EP) for (const [img] of e.still || []) { const im = new Image(); im.src = `videos/agentic/akita/${img}.jpg?v=2`; }
  }, { rootMargin: '1500px 0px' });
  pre.observe(root);
  go(0);
})();

(() => {
  const svg = document.getElementById('fw2'); if (!svg) return;
  const fig = document.getElementById('agentic-framework');
  const q = (s) => svg.querySelectorAll(s), $ = (id) => document.getElementById(id);
  const PH = [
    { text: 'Read the system prompt, memory and task', blk: ['in-sys', 'in-mem', 'in-task', 'agent'], wire: ['w-sys', 'w-mem', 'w-task'], frame: 'init', type: true, ms: 2800 },
    { text: 'segment("stove") · Observe → Perception Tools (SAM3, depth)', blk: ['agent', 'mcp', 'g-obs', 'perc', 'script', 'env'], wire: ['w-am'], flow: [['w-obs', 'c-seg']], f: ['segment'], frame: 'segment', ms: 3000 },
    { text: 'move_to · Primitive Action → scripted motion → Env', blk: ['g-prim', 'script', 'env'], wire: ['w-am'], flow: [['w-scr', 'c-mov']], f: ['move_to', 'move_pose'], frame: 'move_to', ms: 3000 },
    { text: 'gla_run · VLA server → GLA → action chunks → Env', blk: ['g-vla', 'srv', 'gla', 'script', 'env'], wire: ['w-am'], flow: [['w-vla', 'c-run'], ['w-chk', 'c-run']], f: ['gla_run'], frame: 'gla_run', chips: true, ms: 3800 },
    { text: 'Observations return on demand, per tool call', blk: ['env', 'mcp', 'agent'], wire: ['w-am'], flow: [['w-obs', 'c-seg']], frame: 'gla_run', prop: true, ms: 2600 },
  ];
  const HOVER = { 'g-vla': { blk: ['srv', 'gla'], flow: [['w-vla', 'c-run'], ['w-chk', 'c-run']] }, 'g-prim': { blk: ['script'], flow: [['w-scr', 'c-mov']] },
    'g-obs': { blk: ['perc', 'env'], flow: [['w-obs', 'c-seg']] }, srv: { blk: ['gla'], flow: [['w-vla', 'c-run']] }, gla: { flow: [['w-chk', 'c-run']] },
    script: { flow: [['w-scr', 'c-mov']] }, env: { flow: [['w-obs', 'c-seg']] }, perc: { flow: [['w-obs', 'c-seg']] } };
  const FULL = '“Turn on the stove”', typed = $('fw-typed');

  const inner = $('fw2-inner'), vids = [...inner.querySelectorAll('.fw2-vid')];
  const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; near.disconnect(); vids.forEach((v) => { v.src = v.dataset.src; v.preload = 'auto'; }); }, { rootMargin: '1200px 0px' });
  near.observe(inner);
  let ph = 0, timer = 0, typeT = 0, chipT = [], hovering = false, visible = false;
  function clear() {
    vids.forEach((v) => v.classList.remove('on'));
    q('.blk').forEach((n) => n.classList.remove('on', 'lit')); q('.lhl, .frame, #fw-prop').forEach((n) => n.classList.remove('on'));
    q('.wire').forEach((n) => n.classList.remove('act')); q('.flow').forEach((n) => n.classList.remove('on', 'c-seg', 'c-mov', 'c-run'));
    q('.chip').forEach((n) => n.classList.remove('on')); chipT.forEach(clearTimeout); chipT = []; clearInterval(typeT); typed.textContent = FULL;
  }
  const flow = (list) => list.forEach(([w, c]) => q(`.flow[data-w="${w}"]`).forEach((n) => n.classList.add('on', c)));
  function apply(p) {
    clear(); svg.classList.add('cycling'); inner.classList.add('cycling');
    p.blk.forEach((b) => $('fw-' + b)?.classList.add('on'));
    (p.wire || []).forEach((w) => $('fw-' + w)?.classList.add('act'));
    flow(p.flow || []);
    (p.f || []).forEach((f) => q(`.lhl[data-f="${f}"]`).forEach((n) => n.classList.add('on')));
    q(`.frame[data-f="${p.frame}"]`).forEach((n) => n.classList.add('on'));
    vids.forEach((v) => { if (v.dataset.f === p.frame) { v.classList.add('on'); try { v.currentTime = 0; } catch (_) {} v.play().catch(() => {}); } });
    if (p.prop) $('fw-prop').classList.add('on');
    if (p.type) { let n = 0; typed.textContent = ''; typeT = setInterval(() => { typed.textContent = FULL.slice(0, ++n); if (n >= FULL.length) clearInterval(typeT); }, 75); }
    if (p.chips) [...q('.chip.top'), ...q('.chip.bot')].forEach((c, i) => chipT.push(setTimeout(() => c.classList.add('on'), 300 + i * 380)));
    $('fw-phase').textContent = `${PH.indexOf(p) + 1} / ${PH.length} · ${p.text}`;
  }
  function loop() { clearTimeout(timer); if (hovering || !visible) return; apply(PH[ph]); timer = setTimeout(() => { ph = (ph + 1) % PH.length; loop(); }, PH[ph].ms); }
  q('.blk').forEach((b) => {
    const key = b.id.replace('fw-', '');
    const on = () => {
      hovering = true; clearTimeout(timer); clear(); svg.classList.remove('cycling'); inner.classList.remove('cycling'); vids.forEach((v) => v.play().catch(() => {}));
      const h = HOVER[key]; if (h) { (h.blk || []).forEach((x) => $('fw-' + x)?.classList.add('lit')); flow(h.flow || []); }
      $('fw-phase').textContent = 'Paused · move the pointer away to resume';
    };
    b.addEventListener('mouseenter', on); b.addEventListener('focus', on);
  });
  svg.addEventListener('mouseleave', () => { hovering = false; loop(); });
  svg.addEventListener('focusout', () => { hovering = false; loop(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { vids.forEach((v) => v.play().catch(() => {})); loop(); } else { clearTimeout(timer); vids.forEach((v) => v.pause()); } }, { threshold: 0.25 }).observe(fig);
})();

(() => {
  const root = document.getElementById('pro-bars'); if (!root) return;
  const M = [['CaP-Agent0', '#f0c4a6'], ['RATs', '#efd892'], ['ASPIRE (Opus 4.6)', '#a8d8cf'], ['π0', '#7ea6dd'], ['π0.5', '#aecaf0'], ['GLA', '#8b5cf6'], ['GLA + Agent (Qwen 3.8-Flash-Next)', '#cdb9fb']];
  const G = [['Pos', [['Spatial', [13, 29, 51, 8, 51, 49, 95]], ['Object', [27, 61, 98, 0, 21, 58, 100]], ['Goal', [29, 43, 81, 9, 30, 18, 91]]]],
             ['Task', [['Spatial', [23, 31, 60, 53, 58, 45, 96]], ['Object', [31, 63, 95, 10, 9, 35, 100]], ['Goal', [16, 36, 45, 12, 22, 26, 98]]]]];
  const lg = document.getElementById('pro-legend');
  for (const [n, c] of M) lg.insertAdjacentHTML('beforeend', `<li><i class="sw" style="--c:${c}"></i>${n.replace(' (Qwen 3.8-Flash-Next)', '')}</li>`);
  const W = 1000, H = 300, L = 36, B = 250, T = 18, bw = 16, gap = 3, gw = 7 * (bw + gap) + 18, sw = 3 * gw, pad = 30;
  const y = (v) => B - (v / 100) * (B - T);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="LIBERO-Pro success rates">`;
  for (const t of [0, 20, 40, 60, 80, 100]) s += `<line x1="${L}" x2="${W}" y1="${y(t)}" y2="${y(t)}" stroke="#e6e6ea"/><text x="${L - 6}" y="${y(t) + 4}" font-size="11" text-anchor="end" fill="#8a8d95">${t}</text>`;
  G.forEach(([pert, suites], gi) => {
    const x0 = L + 10 + gi * (sw + pad);
    suites.forEach(([suite, vals], si) => {
      const sx = x0 + si * gw;
      vals.forEach((v, mi) => {
        const x = sx + mi * (bw + gap), ours = mi >= 5;
        const tip = `${pert} · ${suite} · ${M[mi][0]}: ${v}%`;
        s += `<rect class="bar" x="${x}" y="${y(v)}" width="${bw}" height="${B - y(v)}" fill="${M[mi][1]}" tabindex="0" data-tip="${tip}" aria-label="${tip}"/>`;
        s += `<text class="val" x="${x + bw / 2}" y="${y(v) - 4}" font-size="10" text-anchor="middle" fill="${ours ? '#7c3aed' : '#6b6e76'}" font-weight="${ours ? 700 : 400}">${v}</text>`;
      });
      s += `<text x="${sx + 7 * (bw + gap) / 2}" y="${B + 18}" font-size="13" text-anchor="middle" fill="#2b2d33">${suite}</text>`;
    });
    s += `<text x="${x0 + sw / 2 - 9}" y="${B + 40}" font-size="14" font-weight="700" text-anchor="middle" fill="#15161a">${pert}</text>`;
  });
  root.innerHTML = s + '</svg>';
  const A = [['ASPIRE', 'Opus 4.6', '71.7'], ['ASPIRE', 'Opus 5', '96'], ['ASPIRE', 'Opus 5.5', '99'], ['ASPIRE', 'GPT-6 Astra', '98'], ['GLA + Agent', 'DeepSeek V4.1 Flash', '94.7'], ['GLA + Agent', 'Qwen 3.8-Flash-Next', '96.7']];
  let a = '<svg viewBox="0 0 360 300" role="img" aria-label="Average success rates">';
  A.forEach(([m, r, v], i) => {
    const yy = 14 + i * 40 + (i >= 4 ? 14 : 0), w = (parseFloat(v) / 100) * 130, ours = m !== 'ASPIRE', q = r.startsWith('Qwen');
    const tip = `${m} · ${r}: ${v}% average`;
    a += `<text x="182" y="${yy + 17}" font-size="12" text-anchor="end" fill="${ours ? '#7c3aed' : '#2b2d33'}" font-weight="${q ? 700 : 400}">${r}</text>`;
    a += `<rect class="hbar" x="190" y="${yy + 2}" width="${w}" height="24" fill="${ours ? '#cdb9fb' : '#a8d8cf'}" stroke="${q ? '#7c3aed' : 'none'}" stroke-width="1.5" tabindex="0" data-tip="${tip}" aria-label="${tip}"/>`;
    a += `<text class="val" x="${194 + w}" y="${yy + 18}" font-size="11.5" fill="${ours ? '#7c3aed' : '#6b6e76'}" font-weight="${ours ? 700 : 400}">${v}</text>`;
  });
  a += '<text x="4" y="92" font-size="12.5" font-weight="700" fill="#15161a">ASPIRE</text><text x="4" y="242" font-size="12.5" font-weight="700" fill="#7c3aed">GLA</text><text x="255" y="292" font-size="13" font-weight="700" text-anchor="middle" fill="#15161a">Average</text>';
  document.getElementById('pro-avg').innerHTML = a + '</svg>';
})();

(() => {
  const roots = [...document.querySelectorAll('.minis, #ds-chart, #abl-chart, #eff-demos, #eff-epochs, #pro-bars, #pro-avg')];
  for (const r of roots) {
    r.classList.add('draw');
    r.querySelectorAll('.mini').forEach((m) => m.querySelectorAll('.col').forEach((c, i) => c.style.setProperty('--i', i)));
    r.querySelectorAll('.ds-bar').forEach((b, i) => b.style.setProperty('--i', i));
    r.querySelectorAll('svg .bar, svg .hbar').forEach((b, i) => b.style.setProperty('--i', i));
    r.querySelectorAll('svg .val').forEach((t, i) => t.style.setProperty('--i', i));
  }

  const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('drawn'); setTimeout(() => e.target.classList.add('settled'), 2600); io.unobserve(e.target); } }, { threshold: 0.25 });
  roots.forEach((r) => io.observe(r));
})();

(() => {
  const root = document.getElementById('oodx'); if (!root) return;
  const V = 'figures/ood/views/', O = 'figures/ood/';
  const VIEWS = 'One of the front or side cameras is changed to a novel viewpoint.';
  const ENV = 'The objects, table height, and robot’s initial pose, including the head and lift heights, change from the original setup.';
  const S = [
    { a: V + 'train_side.jpg', ac: 'side camera', aa: 'Training side camera view of the drawer and pen.', b: V + 'v1_side.jpg', bc: 'View 1 · side camera', ba: 'View 1: the side camera moved to the corner of the enclosure.', n: VIEWS },
    { a: V + 'train_front.jpg', ac: 'front camera', aa: 'Training front camera view of the drawer and pen.', b: V + 'v2_front.jpg', bc: 'View 2 · front camera', ba: 'View 2: the front camera tilted and moved closer to the drawer.', n: VIEWS },
    { a: V + 'train_front.jpg', ac: 'front camera', aa: 'Training front camera view of the drawer and pen.', b: V + 'v3_front.jpg', bc: 'View 3 · front camera', ba: 'View 3: the front camera moved to the far end of the table.', n: VIEWS },
    { a: O + 't4_train.jpg', ac: 'Vegetable Collection · head camera', aa: 'Training: a wire basket on a rectangular white table with toy vegetables on both sides, seen from the head camera.', b: O + 't4_unseen.jpg', bc: 'Vegetable Collection · head camera', ba: 'Unseen: a wicker tray on a round white table with a different set of toy produce, including an apple.', n: ENV },
    { a: O + 't5_train.jpg', ac: 'Empty Dishwasher · head camera', aa: 'Training: a white plate in the dishwasher rack, with the dishwasher on a rectangular white table.', b: O + 't5_unseen.jpg', bc: 'Empty Dishwasher · head camera', ba: 'Unseen: a larger dark plate in the rack, with the dishwasher on a curved table, seen closer and from another angle.', n: ENV },
  ];
  for (const x of S) for (const u of [x.a, x.b]) { const im = new Image(); im.src = u; }
  const $ = (id) => document.getElementById(id), btns = [...root.querySelectorAll('[data-k]')];
  let cur = 0, auto = true, hover = false, visible = false, timer = 0;
  function set(img, src, alt) {
    if (img.getAttribute('src') === src) { img.alt = alt; return; }
    img.classList.add('swap'); setTimeout(() => { img.src = src; img.alt = alt; img.classList.remove('swap'); }, 160);
  }
  function show(k) {
    cur = k; const x = S[k];
    btns.forEach((b) => { const on = +b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.classList.remove('run'); });
    set($('oodx-a'), x.a, x.aa); set($('oodx-b'), x.b, x.ba);
    $('oodx-a-cap').textContent = x.ac; $('oodx-b-cap').textContent = x.bc; $('oodx-note').textContent = x.n;
    tick();
  }
  function tick() {
    clearTimeout(timer); const b = btns.find((x) => +x.dataset.k === cur);
    if (!auto || hover || !visible) return;
    void b.offsetWidth; b.classList.add('run');
    timer = setTimeout(() => show((cur + 1) % S.length), 3400);
  }
  btns.forEach((b) => b.addEventListener('click', () => { auto = false; root.classList.add('manual'); show(+b.dataset.k); }));
  root.addEventListener('pointerenter', () => { hover = true; clearTimeout(timer); btns.forEach((b) => b.classList.remove('run')); });
  root.addEventListener('pointerleave', () => { hover = false; tick(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; tick(); }, { threshold: 0.3 }).observe(root);
  show(0);
})();
