// 2D SVG versions of each 3D model (for the 2D toggle). Tap parts, labels, quiz.
const G = (id, c1, c2) => `<radialGradient id="${id}" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>`;
const DEFS = `<defs>${G('gR', '#ff7a85', '#9f1239')}${G('gB', '#8aa2ff', '#1e3a8a')}${G('gP', '#fbcfe8', '#db2777')}${G('gY', '#fef3c7', '#d97706')}${G('gG', '#bbf7d0', '#15803d')}${G('gV', '#ddd6fe', '#6d28d9')}${G('gC', '#cffafe', '#0e7490')}${G('gO', '#fed7aa', '#c2410c')}${G('gW', '#ffffff', '#cbd5e1')}${G('gBr', '#fecdd3', '#be6074')}
<marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>`;
const flow = (d, c, dur = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="4 10" stroke-linecap="round" opacity=".95"><animate attributeName="stroke-dashoffset" from="28" to="0" dur="${dur / 2}s" repeatCount="indefinite"/></path>`;
const p = (id, name, shape, fill, label, info, pearl, x = {}) => ({ id, name, shape, fill, label, info, pearl, ...x });

export const D2 = {
  heart: {
    viewBox: '0 0 400 320', defs: DEFS, intro: 'Animated dashes show the blood path. Tap a chamber or valve.',
    parts: [
      p('svc', 'Superior vena cava', '<rect x="105" y="20" width="34" height="90" rx="14"/>', 'url(#gB)', [122, 14]),
      p('ivc', 'Inferior vena cava', '<rect x="105" y="235" width="34" height="75" rx="14"/>', 'url(#gB)', [122, 316]),
      p('aorta', 'Aorta', '<path d="M200 120 C200 40 230 22 265 22 C300 22 318 40 318 70 L318 150 L292 150 L292 72 C292 55 282 48 265 48 C245 48 228 60 228 120Z"/>', 'url(#gR)', [300, 16], 'Carries oxygenated blood to the body.'),
      p('pt', 'Pulmonary trunk', '<path d="M165 125 C160 80 170 60 190 55 L240 55 L240 80 L195 82 C188 88 192 110 192 125Z"/>', 'url(#gB)', [200, 76], 'Takes deoxygenated blood to the lungs.'),
      p('ra', 'Right atrium', '<path d="M90 105 C70 120 72 170 100 190 L160 190 L165 120 C150 100 110 95 90 105Z"/>', 'url(#gB)', [120, 150], 'Receives blood from the body.', 'SA node lives here.'),
      p('rv', 'Right ventricle', '<path d="M100 198 L170 198 L200 230 C190 270 160 290 140 285 C110 270 95 240 100 198Z"/>', 'url(#gB)', [148, 245], 'Pumps blood to the lungs.'),
      p('la', 'Left atrium', '<path d="M235 110 C260 95 300 100 318 120 C320 150 300 180 280 188 L235 188 Z"/>', 'url(#gR)', [278, 150], 'Receives blood from the lungs.'),
      p('lv', 'Left ventricle', '<path d="M205 196 L295 196 C310 230 290 290 225 305 C205 280 200 240 205 196Z"/>', 'url(#gR)', [252, 250], 'Thick wall; pumps to the whole body.', 'Apex beat: 5th intercostal space, mid-clavicular line.'),
      p('tv', 'Tricuspid valve', '<rect x="105" y="189" width="62" height="8" rx="4"/>', '#fde68a', null, 'Between RA and RV.'),
      p('mv', 'Mitral valve', '<rect x="238" y="188" width="58" height="8" rx="4"/>', '#fde68a', null, 'Between LA and LV (2 cusps).'),
      p('sep', 'Interventricular septum', '<path d="M170 198 L205 196 C200 240 205 280 225 305 L200 300 C190 270 195 235 170 198Z"/>', '#7f1d1d', null, 'Muscular wall between ventricles.', 'Ventricular septal defect is the most common congenital heart defect.'),
    ],
    front: flow('M122 25 L122 160 L135 240 L175 255 L185 130 L192 70 L238 68', '#8fb0ff') + flow('M122 305 L122 175', '#8fb0ff') + flow('M380 140 L285 150 L255 245 L215 170 L215 90 L265 35 L305 60 L305 150', '#ff8a95') +
      '<text x="380" y="128" fill="#ff8a95" font-size="11" text-anchor="end">from lungs</text>',
  },
  eye: {
    viewBox: '0 0 400 280', defs: DEFS, intro: 'Yellow dashes: light focusing on the retina.',
    parts: [
      p('sclera', 'Sclera', '<circle cx="210" cy="140" r="110" fill-opacity=".25"/>', '#e2e8f0', [210, 24]),
      p('retina', 'Retina', '<path d="M140 55 A100 100 0 1 0 140 225" fill="none" stroke-width="10"/>', 'none', [120, 270], null, null, { stroke: '#f87171', sw: 10 }),
      p('vit', 'Vitreous humour', '<circle cx="225" cy="140" r="88" fill-opacity=".35"/>', '#bfdbfe', [240, 140]),
      p('cornea', 'Cornea', '<path d="M110 85 C70 110 70 170 110 195" fill="none" stroke-width="6"/>', 'none', [72, 80], 'Main focusing surface.', null, { stroke: '#7dd3fc', sw: 6 }),
      p('iris', 'Iris', '<rect x="112" y="82" width="10" height="36" rx="4"/><rect x="112" y="162" width="10" height="36" rx="4"/>', '#2563eb', [100, 220]),
      p('lens', 'Lens', '<ellipse cx="135" cy="140" rx="16" ry="42"/>', 'url(#gY)', [140, 86], 'Changes shape to focus.', 'Cataract = cloudy lens.'),
      p('macula', 'Macula / fovea', '<circle cx="318" cy="140" r="9"/>', '#b45309', [345, 130]),
      p('disc', 'Optic disc', '<circle cx="312" cy="170" r="9"/>', '#fde68a', [345, 185], 'Blind spot.'),
      p('optic', 'Optic nerve', '<path d="M310 165 L395 190 L395 215 L305 182Z"/>', 'url(#gY)', [370, 230]),
    ],
    front: flow('M0 110 L105 115 L318 140', '#fde047', 1.6) + flow('M0 170 L105 165 L318 140', '#fde047', 1.6),
  },
  ear: {
    viewBox: '0 0 400 260', defs: DEFS, intro: 'Blue dashes: the path of sound.',
    parts: [
      p('pinna', 'Pinna & canal', '<path d="M20 40 C60 20 80 60 70 100 L160 110 L160 140 L70 145 C80 190 50 230 20 210Z"/>', '#e7b9a0', [50, 30]),
      p('drum', 'Tympanic membrane', '<path d="M160 100 L170 150" stroke-width="6"/>', 'none', [160, 170], null, null, { stroke: '#fda4af', sw: 6 }),
      p('oss', 'Ossicles', '<circle cx="185" cy="105" r="9"/><circle cx="205" cy="98" r="8"/><path d="M215 105 l18 0 l0 14 l-18 0z"/>', '#f5f5f4', [205, 82], 'Malleus → incus → stapes.'),
      p('eust', 'Eustachian tube', '<path d="M190 150 C210 190 240 215 280 240 L270 250 C230 225 200 200 180 160Z"/>', '#a8a29e', [255, 220]),
      p('scc', 'Semicircular canals', '<path d="M250 70 a22 22 0 1 1 30 10 M262 60 a18 26 0 1 1 -2 30" fill="none" stroke-width="7"/>', 'none', [270, 28], 'Balance (rotation).', null, { stroke: '#fda4af', sw: 7 }),
      p('coch', 'Cochlea', '<path d="M262 130 m-28 0 a28 28 0 1 1 56 0 a22 22 0 1 1 -44 0 a14 14 0 1 1 28 0 a7 7 0 1 1 -14 0" fill="none" stroke-width="9"/>', 'none', [262, 178], 'Hearing organ.', null, { stroke: '#fb7185', sw: 9 }),
      p('cn8', 'Vestibulocochlear nerve', '<path d="M290 110 L395 95 L395 115 L292 125Z"/>', 'url(#gY)', [360, 86]),
    ],
    front: flow('M0 125 L160 125 L185 105 L224 112 L262 130 L390 105', '#7dd3fc', 1.6),
  },
  kidney: {
    viewBox: '0 0 400 300', defs: DEFS, intro: 'Red = blood. Yellow = urine.',
    parts: [
      p('cortex', 'Renal cortex', '<path d="M200 20 C90 10 60 120 80 180 C100 260 190 300 230 260 C250 240 240 200 260 170 L260 130 C240 100 260 70 250 50 C240 30 225 22 200 20Z"/>', 'url(#gR)', [120, 40]),
      p('med', 'Medullary pyramids', '<path d="M110 70 L190 115 L120 120Z M95 140 L190 150 L105 195Z M125 230 L195 180 L165 255Z"/>', '#7f1d2d', [70, 140], 'Concentrate urine.'),
      p('pelvis', 'Renal pelvis', '<path d="M190 105 C230 110 250 140 250 160 C250 180 230 200 195 190Z"/>', 'url(#gY)', [225, 150]),
      p('ureter', 'Ureter', '<path d="M240 185 C255 220 255 260 250 300 L262 300 C268 260 266 215 252 180Z"/>', '#fde68a', [280, 285]),
      p('ra', 'Renal artery', '<rect x="250" y="118" width="140" height="14" rx="7"/>', 'url(#gR)', [340, 110]),
      p('rv', 'Renal vein', '<rect x="250" y="160" width="140" height="16" rx="8"/>', 'url(#gB)', [340, 196]),
    ],
    front: flow('M390 125 L250 125 L160 80 L120 150 L170 220 L250 168 L390 168', '#ff8a95') + flow('M200 150 L240 170 L256 300', '#fde047'),
  },
  nephron: {
    viewBox: '0 0 400 320', defs: DEFS, intro: 'Yellow: filtrate becoming urine.',
    parts: [
      p('glom', 'Glomerulus', '<circle cx="70" cy="70" r="26"/>', 'url(#gR)', [70, 30], 'Filters plasma.'),
      p('bow', "Bowman's capsule", '<path d="M40 50 A40 40 0 1 0 105 90" fill="none" stroke-width="7"/>', 'none', [30, 130], null, null, { stroke: '#f9a8d4', sw: 7 }),
      p('pct', 'Proximal tubule', '<path d="M105 90 C140 70 160 120 140 140 C120 160 170 180 180 150" fill="none" stroke-width="12"/>', 'none', [150, 60], 'Reabsorbs ~65% of filtrate; all glucose.', null, { stroke: '#f59e0b', sw: 12 }),
      p('loop', 'Loop of Henle', '<path d="M180 150 L180 290 C180 305 215 305 215 290 L215 160" fill="none" stroke-width="10"/>', 'none', [160, 310], 'Loop diuretics act on the thick ascending limb.', null, { stroke: '#22d3ee', sw: 10 }),
      p('dct', 'Distal tubule', '<path d="M215 160 C220 110 260 130 250 90 C245 70 280 60 300 80" fill="none" stroke-width="10"/>', 'none', [255, 55], 'Thiazides act here.', null, { stroke: '#34d399', sw: 10 }),
      p('cd', 'Collecting duct', '<path d="M300 40 L300 310" fill="none" stroke-width="16"/>', 'none', [340, 300], 'ADH adds water channels.', null, { stroke: '#a78bfa', sw: 16 }),
    ],
    front: flow('M100 88 C140 70 160 120 140 140 C120 160 170 180 180 150 L180 290 C180 305 215 305 215 290 L215 160 C220 110 260 130 250 90 C245 70 280 60 300 80 L300 310', '#fde047', 3),
  },
  brain: {
    viewBox: '0 0 400 290', defs: DEFS, intro: 'Lateral view of the left hemisphere.',
    parts: [
      p('fr', 'Frontal lobe', '<path d="M60 150 C40 80 110 30 190 35 L200 140 C150 160 100 170 60 150Z"/>', '#60a5fa', [115, 100], 'Planning, movement, speech output (Broca).'),
      p('pa', 'Parietal lobe', '<path d="M190 35 C250 30 300 60 305 110 L230 140 L200 140Z"/>', '#34d399', [250, 85], 'Touch, body sense, spatial awareness.'),
      p('oc', 'Occipital lobe', '<path d="M305 110 C340 130 345 180 315 200 L255 180 L230 140Z"/>', '#f472b6', [300, 160], 'Vision.'),
      p('te', 'Temporal lobe', '<path d="M60 150 C100 170 150 160 200 140 L230 140 L255 180 C220 215 150 220 100 200 C80 190 65 175 60 150Z"/>', '#fbbf24', [160, 185], 'Hearing, memory, understanding speech (Wernicke).'),
      p('cb', 'Cerebellum', '<path d="M255 190 C290 195 330 205 320 235 C300 260 250 250 235 225Z"/>', '#a78bfa', [285, 228], 'Balance and coordination.'),
      p('bs', 'Brainstem', '<path d="M210 200 L240 205 L235 285 L212 285Z"/>', '#fb923c', [222, 280], 'Breathing, heart rate, cranial nerve nuclei.'),
    ],
    front: '<path d="M190 35 C195 80 200 110 205 140" stroke="#0b1220" stroke-width="3" fill="none" opacity=".5"/><text x="150" y="28" fill="#94a3b8" font-size="10">central sulcus</text>',
  },
  neuron: {
    viewBox: '0 0 400 200', defs: DEFS, intro: 'Yellow pulse = action potential.',
    parts: [
      p('dend', 'Dendrites', '<path d="M40 60 L80 95 M30 110 L78 105 M45 160 L82 118 M70 40 L90 88" fill="none" stroke-width="5"/>', 'none', [35, 30], null, null, { stroke: '#c4b5fd', sw: 5 }),
      p('soma', 'Cell body', '<circle cx="100" cy="105" r="28"/>', 'url(#gV)', [100, 155]),
      p('axon', 'Axon', '<rect x="126" y="101" width="220" height="8" rx="4"/>', '#c4b5fd', [230, 140]),
      p('mye', 'Myelin sheath', '<rect x="140" y="93" width="40" height="24" rx="12"/><rect x="190" y="93" width="40" height="24" rx="12"/><rect x="240" y="93" width="40" height="24" rx="12"/><rect x="290" y="93" width="40" height="24" rx="12"/>', 'url(#gW)', [210, 80], 'Gaps = nodes of Ranvier.'),
      p('term', 'Axon terminals', '<path d="M346 105 L380 80 M346 105 L385 105 M346 105 L380 130" fill="none" stroke-width="5"/><circle cx="382" cy="80" r="5"/><circle cx="387" cy="105" r="5"/><circle cx="382" cy="130" r="5"/>', '#c4b5fd', [370, 160], null, null, { stroke: '#c4b5fd', sw: 5 }),
    ],
    front: '<circle r="9" fill="#fde047"><animateMotion dur="1.4s" repeatCount="indefinite" path="M100 105 L185 105 L235 105 L285 105 L346 105"/></circle>',
  },
  cell: {
    viewBox: '0 0 400 280', defs: DEFS,
    parts: [
      p('mem', 'Cell membrane', '<ellipse cx="200" cy="140" rx="185" ry="125" fill-opacity=".18" stroke-width="5"/>', '#93c5fd', [200, 12], null, null, { stroke: '#60a5fa', sw: 5 }),
      p('nuc', 'Nucleus', '<circle cx="190" cy="140" r="52"/><circle cx="200" cy="130" r="16" fill="#2e1065"/>', 'url(#gV)', [190, 205]),
      p('er', 'Rough ER', '<path d="M120 80 C90 120 95 170 125 205 M110 70 C70 120 78 180 115 220" fill="none" stroke-width="6" stroke-dasharray="2 3"/>', 'none', [80, 60], null, null, { stroke: '#22d3ee', sw: 6 }),
      p('golgi', 'Golgi apparatus', '<path d="M270 90 c30 10 30 40 0 50 M280 85 c35 12 35 48 0 60 M290 82 c38 14 38 56 0 66" fill="none" stroke-width="6"/>', 'none', [310, 70], null, null, { stroke: '#facc15', sw: 6 }),
      p('mito', 'Mitochondria', '<ellipse cx="290" cy="200" rx="30" ry="14"/><ellipse cx="110" cy="230" rx="26" ry="12" transform="rotate(-20 110 230)"/><ellipse cx="300" cy="60" rx="22" ry="10"/>', 'url(#gO)', [295, 235], 'Powerhouse: ATP.'),
      p('lyso', 'Lysosomes', '<circle cx="240" cy="230" r="10"/><circle cx="60" cy="140" r="9"/><circle cx="250" cy="50" r="8"/>', 'url(#gG)', [60, 165]),
    ],
  },
  bacterium: {
    viewBox: '0 0 400 240', defs: DEFS,
    parts: [
      p('wall', 'Cell wall', '<rect x="60" y="60" width="260" height="120" rx="60" fill-opacity=".35" stroke-width="8"/>', '#7c3aed', [190, 50], 'Peptidoglycan.', null, { stroke: '#7c3aed', sw: 8 }),
      p('mem', 'Cell membrane', '<rect x="72" y="72" width="236" height="96" rx="48" fill="none" stroke-width="3"/>', 'none', null, null, null, { stroke: '#f472b6', sw: 3 }),
      p('nuc', 'Nucleoid (DNA)', '<path d="M130 120 c10 -30 30 30 40 0 s30 30 40 0 s30 30 40 0" fill="none" stroke-width="4"/>', 'none', [190, 150], null, null, { stroke: '#facc15', sw: 4 }),
      p('plas', 'Plasmid', '<circle cx="270" cy="100" r="10" fill="none" stroke-width="3"/>', 'none', [275, 85], 'Resistance genes.', null, { stroke: '#22d3ee', sw: 3 }),
      p('ribo', 'Ribosomes (70S)', '<g fill="#94a3b8"><circle cx="110" cy="100" r="3"/><circle cx="120" cy="140" r="3"/><circle cx="240" cy="140" r="3"/><circle cx="260" cy="130" r="3"/><circle cx="150" cy="95" r="3"/><circle cx="220" cy="98" r="3"/></g>', '#94a3b8', [110, 160]),
      p('flag', 'Flagellum', '<path d="M320 120 c15 -20 25 20 40 0 s25 20 38 0" fill="none" stroke-width="4"/>', 'none', [360, 100], null, null, { stroke: '#e2e8f0', sw: 4 }),
      p('pili', 'Pili', '<path d="M100 62 l-6 -18 M140 60 l-2 -18 M240 60 l2 -18 M120 180 l-4 18 M260 180 l4 18" fill="none" stroke-width="2"/>', 'none', [90, 35], null, null, { stroke: '#cbd5e1', sw: 2 }),
    ],
  },
  virus: {
    viewBox: '0 0 300 300', defs: DEFS,
    parts: [
      p('env', 'Lipid envelope', '<circle cx="150" cy="150" r="100" fill-opacity=".25" stroke-width="6"/>', '#f472b6', [150, 30], null, null, { stroke: '#f472b6', sw: 6 }),
      p('spk', 'Spike proteins', Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, x1 = 150 + Math.cos(a) * 100, y1 = 150 + Math.sin(a) * 100, x2 = 150 + Math.cos(a) * 125, y2 = 150 + Math.sin(a) * 125; return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke-width="4" stroke="#f59e0b"/><circle cx="${x2}" cy="${y2}" r="8"/>`; }).join(''), '#f97316', [265, 40]),
      p('cap', 'Capsid', '<polygon points="150,85 206,118 206,182 150,215 94,182 94,118"/>', 'url(#gC)', [150, 235]),
      p('gen', 'Genome', '<path d="M120 130 c20 -20 40 40 60 0 s-40 50 -60 30 s40 -20 50 10" fill="none" stroke-width="4"/>', 'none', [150, 150], null, null, { stroke: '#facc15', sw: 4 }),
    ],
  },
  dna: {
    viewBox: '0 0 300 340', defs: DEFS, intro: 'A pairs with T, G pairs with C.',
    parts: [
      p('s1', "5'→3' strand", '<path d="M90 10 C210 60 210 110 90 170 C-30 230 -30 280 90 330" fill="none" stroke-width="10"/>', 'none', [40, 20], null, null, { stroke: '#94a3b8', sw: 10 }),
      p('s2', "3'→5' strand", '<path d="M210 10 C90 60 90 110 210 170 C330 230 330 280 210 330" fill="none" stroke-width="10"/>', 'none', [260, 20], null, null, { stroke: '#cbd5e1', sw: 10 }),
      p('bp', 'Base pairs', [40, 70, 100, 130, 200, 230, 260, 290].map((y, i) => `<path d="M${90 + 60 * Math.sin(y / 53)} ${y}L${210 - 60 * Math.sin(y / 53)} ${y}" stroke="${['#ef4444', '#3b82f6', '#22c55e', '#facc15'][i % 4]}" stroke-width="7"/>`).join(''), '#fff', [150, 175]),
    ],
  },
  antibody: {
    viewBox: '0 0 300 300', defs: DEFS,
    parts: [
      p('h', 'Heavy chains', '<path d="M140 290 L140 160 L70 70 M160 290 L160 160 L230 70" fill="none" stroke-width="18" stroke-linecap="round"/>', 'none', [110, 280], null, null, { stroke: '#3b82f6', sw: 18 }),
      p('l', 'Light chains', '<path d="M110 165 L50 85 M190 165 L250 85" fill="none" stroke-width="14" stroke-linecap="round"/>', 'none', [40, 120], null, null, { stroke: '#22c55e', sw: 14 }),
      p('fab', 'Antigen-binding sites', '<circle cx="55" cy="55" r="20"/><circle cx="245" cy="55" r="20"/>', 'url(#gY)', [150, 40]),
      p('fc', 'Fc region', '<rect x="125" y="200" width="50" height="95" rx="20" fill-opacity=".5"/>', '#6366f1', [205, 250]),
    ],
  },
  alveoli: {
    viewBox: '0 0 400 280', defs: DEFS,
    parts: [
      p('br', 'Bronchiole', '<rect x="185" y="0" width="30" height="90" rx="12"/>', '#f0abfc', [240, 30]),
      p('alv', 'Alveoli', '<circle cx="200" cy="140" r="50"/><circle cx="130" cy="160" r="40"/><circle cx="270" cy="160" r="40"/><circle cx="170" cy="210" r="38"/><circle cx="235" cy="210" r="38"/>', 'url(#gP)', [200, 145]),
      p('cap1', 'Capillary (deoxygenated)', '<path d="M0 250 C100 260 120 110 200 95" fill="none" stroke-width="10"/>', 'none', [50, 236], null, null, { stroke: '#3b5bdb', sw: 10 }),
      p('cap2', 'Capillary (oxygenated)', '<path d="M200 95 C280 110 300 260 400 250" fill="none" stroke-width="10"/>', 'none', [350, 236], null, null, { stroke: '#d92d3a', sw: 10 }),
    ],
    front: flow('M200 0 L200 130', '#7dd3fc') + '<text x="150" y="128" fill="#fff" font-size="12">O₂ →</text><text x="215" y="190" fill="#fff" font-size="12">← CO₂</text>',
  },
  skin: {
    viewBox: '0 0 400 300', defs: DEFS,
    parts: [
      p('epi', 'Epidermis', '<rect x="20" y="40" width="360" height="40"/>', '#f3c9a8', [200, 64]),
      p('der', 'Dermis', '<rect x="20" y="80" width="360" height="120"/>', '#e9a2a0', [330, 150]),
      p('hyp', 'Subcutaneous fat', '<rect x="20" y="200" width="360" height="90"/>', 'url(#gY)', [200, 255]),
      p('hair', 'Hair follicle', '<path d="M100 10 L110 180" stroke="#3f2a1d" stroke-width="6"/><ellipse cx="110" cy="180" rx="16" ry="22"/>', '#c084fc', [80, 120]),
      p('sw', 'Sweat gland', '<path d="M220 40 L220 170 c-20 0 -20 20 0 20 c20 0 20 20 0 20 c-20 0 -20 -20 0 -20" fill="none" stroke-width="5"/>', 'none', [255, 170], null, null, { stroke: '#67e8f9', sw: 5 }),
      p('ves', 'Dermal vessels', '<path d="M20 120 C120 140 260 100 380 125" fill="none" stroke-width="6"/>', 'none', [60, 112], null, null, { stroke: '#d92d3a', sw: 6 }),
    ],
  },
  uterus: {
    viewBox: '0 0 400 320', defs: DEFS,
    parts: [
      p('ut', 'Uterus', '<path d="M200 20 C320 20 330 150 290 230 C260 280 230 290 220 300 L180 300 C170 290 140 280 110 230 C70 150 80 20 200 20Z" fill-opacity=".35"/>', '#f9a8d4', [320, 60]),
      p('fet', 'Fetus', '<circle cx="200" cy="230" r="40"/><ellipse cx="200" cy="140" rx="45" ry="60"/>', 'url(#gP)', [200, 145]),
      p('pl', 'Placenta', '<path d="M140 35 C170 20 240 20 270 40 L255 60 C230 45 180 45 150 58Z"/>', '#9f1239', [205, 15]),
      p('cord', 'Umbilical cord', '<path d="M205 55 C240 80 170 100 210 140" fill="none" stroke-width="7"/>', 'none', [250, 95], null, null, { stroke: '#e0e7ff', sw: 7 }),
      p('cx', 'Cervix', '<rect x="180" y="290" width="40" height="28" rx="8"/>', '#f472b6', [250, 310]),
      p('adn', 'Tubes & ovaries', '<path d="M95 70 C60 60 40 80 30 100 M305 70 C340 60 360 80 370 100" fill="none" stroke="#f9a8d4" stroke-width="6"/><ellipse cx="35" cy="120" rx="18" ry="12"/><ellipse cx="365" cy="120" rx="18" ry="12"/>', 'url(#gY)', [50, 150]),
    ],
  },
  longbone: {
    viewBox: '0 0 400 200', defs: DEFS,
    parts: [
      p('cort', 'Compact bone', '<path d="M20 60 C20 20 80 20 90 55 L310 55 C320 20 380 20 380 60 L380 140 C380 180 320 180 310 145 L90 145 C80 180 20 180 20 140Z"/>', '#f5f0e1', [200, 45]),
      p('mar', 'Marrow cavity', '<rect x="95" y="75" width="210" height="50" rx="10"/>', 'url(#gR)', [200, 104]),
      p('spon', 'Spongy bone', '<ellipse cx="55" cy="100" rx="28" ry="40"/><ellipse cx="345" cy="100" rx="28" ry="40"/>', '#fca5a5', [55, 175]),
      p('plate', 'Growth plates', '<rect x="85" y="55" width="6" height="90"/><rect x="309" y="55" width="6" height="90"/>', '#38bdf8', [345, 30]),
    ],
  },
  synapse: {
    viewBox: '0 0 300 300', defs: DEFS,
    parts: [
      p('pre', 'Presynaptic terminal', '<path d="M60 20 L240 20 L240 110 C240 150 60 150 60 110Z"/>', 'url(#gV)', [150, 40]),
      p('ves', 'Vesicles', '<g><circle cx="110" cy="90" r="12"/><circle cx="150" cy="75" r="12"/><circle cx="190" cy="95" r="12"/><circle cx="140" cy="115" r="12"/></g>', 'url(#gY)', [215, 70]),
      p('rec', 'Receptors', '<g><rect x="90" y="185" width="10" height="16"/><rect x="130" y="185" width="10" height="16"/><rect x="170" y="185" width="10" height="16"/><rect x="205" y="185" width="10" height="16"/></g>', '#22c55e', [250, 195]),
      p('post', 'Postsynaptic membrane', '<rect x="40" y="200" width="220" height="70" rx="10"/>', 'url(#gB)', [150, 245]),
    ],
    front: '<g fill="#fde047">' + [100, 140, 175, 210].map((x, i) => `<circle cx="${x}" r="4"><animate attributeName="cy" values="145;185" dur="1.2s" begin="${i * .3}s" repeatCount="indefinite"/></circle>`).join('') + '</g>',
  },
};

// Fill info/pearl from the 3D model so both views say the same thing.
export function d2From(key, model3d) {
  const d = D2[key]; if (!d) return null;
  const by = {}; model3d.parts.forEach(pt => { by[pt.id.replace(/[-]?1$|-1$/, '')] = pt; });
  d.parts.forEach(pt => { const m = by[pt.id] || model3d.parts.find(x => x.id.startsWith(pt.id)); if (m) { pt.info = pt.info || m.info; pt.pearl = pt.pearl || m.pearl; } });
  return d;
}

D2.body = {
  viewBox: '0 0 300 560', defs: DEFS, intro: 'Front view. Red/blue dashes show arterial and venous flow.',
  back: `<g fill="#e7b9a0" opacity=".12"><circle cx="150" cy="50" r="38"/><rect x="132" y="84" width="36" height="22"/><path d="M80 110 L220 110 L230 300 L70 300Z"/><path d="M80 110 L45 300 L62 304 L96 140Z M220 110 L255 300 L238 304 L204 140Z"/><path d="M80 300 L145 300 L130 545 L95 545Z M155 300 L220 300 L205 545 L170 545Z"/></g>`,
  parts: [
    p('brain', 'Brain', '<ellipse cx="150" cy="42" rx="30" ry="24"/>', 'url(#gBr)', [150, 14]),
    p('eye', 'Eyes', '<circle cx="137" cy="62" r="5"/><circle cx="163" cy="62" r="5"/>', '#f8fafc', null),
    p('thyroid', 'Thyroid', '<path d="M138 98 q12 10 24 0 l0 8 q-12 8 -24 0z"/>', 'url(#gG)', [195, 100], null, null, { anchor: 'start' }),
    p('trachea', 'Trachea', '<rect x="145" y="96" width="10" height="34" rx="4"/>', '#f0d0d8', null),
    p('lung', 'Lungs', '<path d="M100 130 C90 160 92 200 100 215 L140 210 L142 135 C130 122 110 122 100 130Z M200 130 C210 160 208 200 200 215 L162 210 L160 135 C172 122 190 122 200 130Z"/>', 'url(#gP)', [85, 170], null, null, { anchor: 'end' }),
    p('heart', 'Heart', '<path d="M150 160 C140 145 120 155 128 175 L155 205 L178 178 C188 158 165 145 158 162Z"/>', 'url(#gR)', [150, 185]),
    p('aorta', 'Aorta', '<path d="M148 160 C145 140 160 135 165 145 L160 300 L150 300 L152 160Z"/>', '#d92d3a', null),
    p('dia', 'Diaphragm', '<path d="M95 220 Q150 195 205 220" fill="none" stroke-width="5"/>', 'none', null, null, null, { stroke: '#c0505c', sw: 5 }),
    p('liver', 'Liver', '<path d="M92 225 C120 220 160 222 168 232 C160 255 120 265 95 258Z"/>', '#7a2a1f', [60, 240], null, null, { anchor: 'end' }),
    p('gb', 'Gallbladder', '<ellipse cx="128" cy="260" rx="6" ry="9"/>', '#2f7d32', null),
    p('stomach', 'Stomach', '<path d="M168 228 C200 222 212 245 200 265 C188 280 165 275 160 262 C175 258 182 245 168 240Z"/>', 'url(#gO)', [240, 245], null, null, { anchor: 'start' }),
    p('spleen', 'Spleen', '<ellipse cx="212" cy="238" rx="8" ry="15"/>', '#6b2340', null),
    p('panc', 'Pancreas', '<path d="M135 272 C160 268 190 266 205 262 L205 270 C190 276 160 280 135 280Z"/>', '#f3c78a', [240, 275], null, null, { anchor: 'start' }),
    p('kid', 'Kidneys', '<ellipse cx="118" cy="282" rx="10" ry="18"/><ellipse cx="182" cy="280" rx="10" ry="18"/>', '#8b2c3c', [80, 290], null, null, { anchor: 'end' }),
    p('li', 'Large intestine', '<path d="M105 360 L105 290 L195 290 L195 360 L170 375" fill="none" stroke-width="13"/>', 'none', [240, 320], null, null, { stroke: '#c98a6a', sw: 13, anchor: 'start' }),
    p('si', 'Small intestine', '<path d="M120 305 q15 -8 30 0 t30 0 M120 320 q15 8 30 0 t30 0 M120 335 q15 -8 30 0 t30 0 M120 350 q15 8 30 0 t30 0" fill="none" stroke-width="8"/>', 'none', [150, 375], null, null, { stroke: '#e9a38a', sw: 8 }),
    p('bladder', 'Bladder', '<ellipse cx="150" cy="390" rx="14" ry="11"/>', '#d8b4fe', null),
    p('pelvis', 'Pelvis', '<path d="M95 330 C90 360 110 400 150 405 C190 400 210 360 205 330 L190 345 C185 380 115 380 110 345Z"/>', '#efe6d2', [60, 360], null, null, { anchor: 'end' }),
    p('hum', 'Humerus', '<path d="M82 120 L62 230" stroke-width="9" fill="none"/><path d="M218 120 L238 230" stroke-width="9" fill="none"/>', 'none', [40, 180], null, null, { stroke: '#efe6d2', sw: 9, anchor: 'end' }),
    p('fem', 'Femur', '<path d="M125 400 L118 500" stroke-width="12" fill="none"/><path d="M175 400 L182 500" stroke-width="12" fill="none"/>', 'none', [90, 460], null, null, { stroke: '#efe6d2', sw: 12, anchor: 'end' }),
  ],
  front: flow('M155 165 L155 300 L125 330 L120 540', '#ff6b78', 3) + flow('M155 300 L178 330 L182 540', '#ff6b78', 3) + flow('M155 150 L140 120 L140 20', '#ff6b78', 3) + flow('M110 540 L112 330 L140 300 L142 200', '#7aa2ff', 3) + flow('M190 540 L188 330 L145 300', '#7aa2ff', 3),
};
