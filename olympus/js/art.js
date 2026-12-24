// ============================================================
// Godenportretten in de stijl van zwartfigurig vaaswerk:
// gestalten in glazuur op terracotta, ingekraste lijnen, vrouwenhuid in wit.
// ============================================================
const CLAY = '#d9713c', GLAZE = '#1d0f16', WHITE = '#f6e7d2', WINE = '#7a1f33';
const LOOK = {
  zeus: { hair: 'long', beard: 'full', top: 'laurel', att: 'bolt', robe: '#7a1f33' },
  hera: { hair: 'bun', top: 'polos', att: 'feather', veil: 1 },
  poseidon: { hair: 'wild', beard: 'full', top: 'band', att: 'trident' },
  demeter: { hair: 'loose', top: 'wheat', att: 'wheat', veil: 1 },
  athena: { hair: 'loose', top: 'corinth', att: 'owl' },
  apollo: { hair: 'curl', top: 'rays', att: 'lyre' },
  artemis: { hair: 'bun', top: 'moon', att: 'bow' },
  ares: { hair: 'short', beard: 'short', top: 'corinth', att: 'spear' },
  aphrodite: { hair: 'loose', top: 'diadem', att: 'rose' },
  hephaistos: { hair: 'short', beard: 'full', top: 'pilos', att: 'hammer' },
  hermes: { hair: 'curl', top: 'petasos', att: 'staff' },
  dionysos: { hair: 'long', beard: 'long', top: 'ivy', att: 'grape' },
  hades: { hair: 'long', beard: 'long', top: 'spikes', att: 'soul' },
  hestia: { hair: 'bun', top: 'band', att: 'flame', veil: 2 },
  persephone: { hair: 'loose', top: 'flowers', att: 'pome' },
  hekate: { hair: 'wild', top: 'triple', att: 'torch' },
};
function portrait(id, opt = {}) {
  const g = GODS.find(q => q.id === id), L = LOOK[id], f = g.fem, skin = f ? WHITE : GLAZE, line = f ? GLAZE : CLAY, ac = g.c, hairC = GLAZE;
  const inc = `fill="none" stroke="${CLAY}" stroke-width="1.7" stroke-linecap="round"`, inS = `fill="none" stroke="${line}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`;
  let ring = ''; for (let i = 0; i < 24; i++) ring += `<path transform="rotate(${i * 15} 100 100)" d="M94.6 11.5v-6.6h11v5h-7v-2.4h3.6" fill="none" stroke="${CLAY}" stroke-width="1.5"/>`;
  const leaf = (x, y, a, s = 1, c = ac) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0C4-7 13-8 19-2 13 4 4 5 0 0Z" fill="${c}" stroke="${GLAZE}" stroke-width="1"/>`;
  const face = 'M112 50C122 55 128 66 129 77L146 103C148 108 144 110 138 110 142 112 143 116 140 118.500L135 120C140 122 141 127 136 130 134 133 139 138 136 144 132 152 120 154 108 150 105 158 107 166 116 172L150 186 150 206 30 206 34 184 66 172C70 160 68 144 62 124 52 96 58 62 82 50 92 45 104 46 112 50Z';
  const hair = {
    short: 'M124 60C112 40 78 38 62 58 48 78 52 108 62 130L72 132C74 120 78 112 86 108 84 96 88 88 96 84 98 74 108 68 126 68Z',
    curl: 'M127 64C124 44 88 34 66 50 44 66 44 104 54 132 48 142 54 154 64 156 74 158 80 148 78 138 82 126 80 116 88 108 84 96 90 88 98 84 100 76 110 70 127 64Z',
    long: 'M126 62C116 40 80 36 60 56 44 76 48 108 50 132 44 150 40 162 38 176L74 178C80 160 78 136 84 118 84 104 88 92 97 86 100 76 110 69 126 62Z',
    wild: 'M128 62C122 44 104 34 84 38 74 32 60 42 56 54 42 58 40 78 44 90 32 100 38 118 44 126 32 140 38 160 30 176L74 180C82 160 76 140 85 120 84 104 88 94 97 86 100 76 112 70 128 62Z',
    bun: 'M126 64C118 42 86 38 66 54 60 60 56 68 54 76 38 70 24 82 26 98 28 114 48 118 58 106 62 118 68 124 78 122 80 114 84 110 88 106 86 96 90 88 98 84 102 76 112 70 126 64Z',
    loose: 'M126 64C118 42 84 38 64 56 46 76 50 106 46 130 40 150 46 168 36 188L72 190C84 170 74 150 84 128 86 118 88 112 88 104 86 96 90 88 98 84 102 76 112 70 126 64Z' }[L.hair];
  let strands = ''; if (['long', 'wild', 'loose'].includes(L.hair)) for (let i = 0; i < 5; i++) strands += `<path d="M${62 + i * 5} ${100 + i * 3}q-9 14 -3 28t-6 ${34 + i * 2}" ${inc}/>`; else if (L.hair === 'curl' || L.hair === 'short') for (const [x, y] of [[66, 70], [62, 86], [64, 102], [76, 62], [74, 80], [76, 96], [90, 54], [88, 70], [104, 56]]) strands += `<path d="M${x} ${y}a4 4 0 1 1 4 4" ${inc}/>`; else strands += `<path d="M112 58q-26-6-44 16M116 64q-24-2-38 22M34 88q10-6 18 4M32 98q10 6 20-4M94 76q-14 12-14 34" ${inc}/>`;
  const beard = { full: 'M87 106C92 118 104 122 118 121 126 121 134 119 139 119L133 122C139 124 139 129 134 131 138 138 142 150 132 166 118 172 98 164 90 146 86 134 84 118 87 106Z', long: 'M87 106C92 118 104 122 118 121 126 121 134 119 139 119L133 122C139 124 139 129 134 131 140 146 142 166 124 186 104 180 90 160 88 142 86 130 85 118 87 106Z', short: 'M88 108C94 122 104 124 118 121 126 121 134 119 139 119L133 122C139 124 139 129 134 131 138 138 138 146 132 152 116 158 98 152 92 140 88 128 86 118 88 108Z' }[L.beard];
  let bl = ''; if (L.beard) for (let i = 0; i < 6; i++) bl += `<path d="M${96 + i * 7} ${126 + (i % 2) * 2}q4 9 0 ${L.beard === 'short' ? 16 : 24}" ${inc}/>`;
  const hy = (d) => `<path d="${d}" fill="${ac}" stroke="${GLAZE}" stroke-width="1.6"/>`;
  const band = c => `<path d="M60 74C76 62 104 58 127 66L128 74C104 66 80 70 62 84Z" fill="${c}" stroke="${GLAZE}" stroke-width="1.2"/>`;
  const top = {
    laurel: () => band('none').replace('none', GLAZE) + [[64, 80, -60], [68, 70, -45], [76, 62, -34], [87, 58, -22], [98, 56, -12], [109, 57, 0], [118, 61, 14]].map(p => leaf(...p, 1)).join('') + [[70, 80, -14], [80, 72, -6], [92, 67, 4], [104, 66, 10]].map(p => leaf(...p, .8)).join(''),
    polos: () => hy('M62 66 58 34C78 24 108 24 126 34L126 62C106 52 80 54 62 66Z') + [68, 82, 96, 110].map((x, i) => `<circle cx="${x + 2}" cy="${43 - (i % 3 ? 2 : 0)}" r="4.500" fill="${GLAZE}"/><circle cx="${x + 2}" cy="${43 - (i % 3 ? 2 : 0)}" r="1.8" fill="${WHITE}"/>`).join(''),
    band: () => band(ac), diadem: () => band(ac) + hy('M96 60C104 40 122 42 129 64 118 58 106 57 96 60Z') + `<circle cx="116" cy="54" r="3" fill="${WHITE}"/>`,
    wheat: () => band('#e9c65a') + [[72, 66, -70], [82, 60, -62], [92, 57, -55], [102, 56, -48], [112, 58, -40]].map(p => leaf(...p, 1.25, '#e9c65a')).join(''),
    corinth: () => `<path d="M50 60C36 34 60 6 98 8 132 10 142 30 144 40 122 28 92 30 78 48 66 62 60 84 40 104 44 86 52 72 50 60Z" fill="${ac}" stroke="${GLAZE}" stroke-width="2"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${50 + i * 12 - (i < 2 ? 2 : 0)} ${[70, 48, 36, 30, 27, 27, 29, 32][i]}l${[-8, -8, -6, -3, 0, 2, 4, 6][i]} ${[-6, -14, -18, -19, -18, -17, -16, -12][i]}" stroke="${GLAZE}" stroke-width="1.6"/>`).join('') + `<path d="M130 74C130 48 108 32 84 40 58 50 54 84 60 120 62 130 70 134 82 130L86 112C80 100 86 90 98 90L132 90Z" fill="${f ? '#33424f' : GLAZE}" stroke="${CLAY}" stroke-width="1.6"/><path d="M128 72C112 62 92 66 80 82" ${inc}/><path d="M70 60q18-14 40-8" ${inc}/>`,
    rays: () => band('#ffd257') + [-62, -44, -26, -8, 10].map((a, i) => `<path transform="translate(${[66, 78, 92, 107, 121][i]} ${[70, 60, 55, 55, 60][i]}) rotate(${a})" d="M-4 2 0-24 4 2Z" fill="#ffd257" stroke="${GLAZE}" stroke-width="1"/>`).join(''),
    moon: () => band(ac) + `<path d="M98 54A17 17 0 1 0 128 40 21 21 0 0 1 98 54Z" transform="rotate(-8 112 44) translate(0 -2)" fill="${WHITE}" stroke="${GLAZE}" stroke-width="1.4"/>`,
    pilos: () => hy('M56 72C60 44 78 22 98 22 114 26 126 46 129 66 106 54 78 56 56 72Z') + `<path d="M62 62C80 48 106 46 124 56" fill="none" stroke="${GLAZE}" stroke-width="2"/>`,
    petasos: () => `<path d="M66 40C62 22 44 14 30 16 38 22 38 26 32 28 42 30 42 34 38 37 50 38 56 44 64 52Z" fill="${WHITE}" stroke="${GLAZE}" stroke-width="1.6"/>` + hy('M64 58C64 36 82 26 98 28 112 30 120 42 122 54L150 66C124 72 72 70 40 72 46 66 56 62 64 58Z'),
    ivy: () => band('#5f8a3c') + [[62, 78, -80], [72, 66, -50], [86, 59, -30], [101, 56, -8], [115, 58, 12]].map(p => leaf(...p, 1.2, '#7fae4a')).join('') + [[78, 72], [84, 76], [78, 80], [106, 64], [112, 67], [106, 71]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${ac}" stroke="${GLAZE}"/>`).join(''),
    spikes: () => hy('M58 74 50 40 68 56 70 28 84 50 94 22 102 48 118 28 116 54 134 44 129 70C106 56 78 58 58 74Z') + [66, 84, 102, 118].map(x => `<circle cx="${x}" cy="${x < 70 ? 64 : 58}" r="2.400" fill="${WHITE}"/>`).join(''),
    flowers: () => band('#4c7a3c') + [[66, 74], [76, 64], [89, 58], [103, 57], [116, 61]].map((p, i) => `<g transform="translate(${p})">${[0, 72, 144, 216, 288].map(a => `<ellipse transform="rotate(${a})" cy="-5" rx="3.600" ry="5" fill="${i % 2 ? WHITE : ac}" stroke="${GLAZE}" stroke-width=".8"/>`).join('')}<circle r="2.600" fill="#ffd257"/></g>`).join(''),
    triple: () => band(ac) + `<circle cx="100" cy="38" r="12" fill="${WHITE}" stroke="${GLAZE}" stroke-width="1.4"/><path d="M84 28A14 14 0 1 0 84 50 11 11 0 0 1 84 28ZM116 28A14 14 0 1 1 116 50 11 11 0 0 0 116 28Z" fill="${WHITE}" stroke="${GLAZE}" stroke-width="1.4"/>` }[L.top];
  const veil = L.veil ? `<path d="M${L.veil === 2 ? 112 : 92} 44C70 34 44 50 38 84 32 122 34 150 20 206L78 206C64 170 78 140 70 112 62 88 74 62 ${L.veil === 2 ? 112 : 92} 44Z" fill="${ac}" stroke="${GLAZE}" stroke-width="2"/><path d="M62 62C46 92 56 130 44 190M52 76C42 110 46 140 32 190" fill="none" stroke="${GLAZE}" stroke-width="1.6"/>` : '';
  const helm = L.top === 'corinth';
  return `<svg class="por ${opt.c || ''}" viewBox="0 0 200 200" role="img" aria-label="${g.n}"><defs><clipPath id="cp-${id}-${opt.k || 0}"><circle cx="100" cy="100" r="81"/></clipPath></defs>
<circle cx="100" cy="100" r="99" fill="${GLAZE}"/>${ring}<circle cx="100" cy="100" r="83" fill="${CLAY}"/><g clip-path="url(#cp-${id}-${opt.k || 0})">
<circle cx="112" cy="92" r="58" fill="#e88a50"/><g transform="translate(-9 0) scale(.95)">
<g transform="translate(153 64) scale(.092)" fill="${GLAZE}"><path d="${ICON[L.att]}"/></g>
<path d="${face}" fill="${skin}" stroke="${GLAZE}" stroke-width="2"/>
<path d="M20 210C24 186 44 174 68 170 84 190 104 188 114 171 136 176 152 186 156 210Z" fill="${L.robe || ac}" stroke="${GLAZE}" stroke-width="2.400"/><path d="M50 178C70 200 100 206 122 176M38 186C56 208 90 212 120 200" fill="none" stroke="${GLAZE}" stroke-width="2"/>
${beard ? `<path d="${beard}" fill="${GLAZE}" stroke="${CLAY}" stroke-width="1.600"/>${bl}` : ''}
<path d="${hair}" fill="${hairC}" ${f ? '' : `stroke="${CLAY}" stroke-width="1.6"`}/>${strands}${veil}
${helm ? '' : `<path d="M86 94C80 92 78 102 84 108 88 110 91 104 88 100" fill="${skin}" stroke="${line}" stroke-width="2"/>`}
${top()}
<path d="M103 85Q114 76 127 85 114 93 103 85Z" fill="${f ? '#fff' : CLAY}" stroke="${line}" stroke-width="2"/><circle cx="117" cy="84.500" r="4" fill="${GLAZE}"/><path d="M99 76Q113 66 127 74" ${inS}/>
<path d="M136 109Q131 106 132 102M136 119.500L125 ${f ? 118.500 : 120}" ${inS}/>${f ? `<path d="M126 119.500Q134 114 140 117 138 119 141 121 134 129 126 119.500Z" fill="${WINE}"/><circle cx="85" cy="116" r="4" fill="${ac}" stroke="${GLAZE}"/>` : ''}
</g></g><circle cx="100" cy="100" r="83" fill="none" stroke="${GLAZE}" stroke-width="3"/></svg>`;
}
