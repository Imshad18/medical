// Visual galleries: tap a card for a big view.
const P = '#7c3aed', K = '#f472b6';
const cocci = (pts, c, r = 7) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#0b1220" stroke-width="1"/>`).join('');
const rods = (pts, c, w = 22, hh = 9, rot = 0) => pts.map(([x, y, a = rot]) => `<rect x="${x - w / 2}" y="${y - hh / 2}" width="${w}" height="${hh}" rx="${hh / 2}" fill="${c}" stroke="#0b1220" transform="rotate(${a} ${x} ${y})"/>`).join('');

export const GAL = {
  bacteria: {
    filters: [{ label: 'All', test: () => true }, { label: 'Gram +', test: i => i.g === '+' }, { label: 'Gram −', test: i => i.g === '−' }],
    items: [
      { g: '+', name: 'Cocci in clusters', sub: 'Staphylococcus', svg: cocci([[40, 40], [54, 38], [47, 52], [33, 53], [61, 51], [54, 64], [40, 66], [68, 40]], P), info: 'Grape-like clusters. Catalase +.', pearl: 'S. aureus (coagulase +): boils, osteomyelitis, endocarditis in IV drug users, MRSA.' },
      { g: '+', name: 'Cocci in chains', sub: 'Streptococcus', svg: cocci([[15, 30], [27, 36], [39, 42], [51, 48], [63, 54], [75, 60], [87, 66]], P), info: 'Chains. Catalase −.', pearl: 'Group A strep → pharyngitis; later rheumatic fever or post-strep glomerulonephritis.' },
      { g: '+', name: 'Lancet diplococci', sub: 'S. pneumoniae', svg: `<ellipse cx="42" cy="50" rx="10" ry="7" fill="${P}"/><ellipse cx="60" cy="50" rx="10" ry="7" fill="${P}"/><ellipse cx="51" cy="50" rx="24" ry="15" fill="none" stroke="#e2e8f0" stroke-dasharray="3 2"/>`, info: 'Capsulated pairs.', pearl: 'Commonest cause of community-acquired pneumonia; rusty sputum.' },
      { g: '−', name: 'Kidney-bean diplococci', sub: 'Neisseria', svg: `<path d="M36 40 q10 10 0 20 q-12 -10 0 -20" fill="${K}"/><path d="M50 40 q-10 10 0 20 q12 -10 0 -20" fill="${K}"/><path d="M60 62 q10 10 0 20 q-12 -10 0 -20" fill="${K}"/><path d="M74 62 q-10 10 0 20 q12 -10 0 -20" fill="${K}"/>`, info: 'Paired beans.', pearl: 'N. meningitidis: meningitis with a non-blanching purpuric rash.' },
      { g: '+', name: 'Bacilli in chains', sub: 'Bacillus anthracis', svg: rods([[20, 50], [44, 50], [68, 50], [92, 50]], P, 22, 10), info: 'Bamboo-stick chains; spore former.', pearl: 'Cutaneous anthrax: painless black eschar.' },
      { g: '+', name: 'Club-shaped rods', sub: 'Corynebacterium', svg: rods([[30, 35, 20], [50, 45, -30], [70, 40, 60], [40, 65, -60], [62, 68, 10]], P, 20, 7), info: 'Chinese-letter arrangement.', pearl: 'Diphtheria: grey pseudomembrane; toxin damages heart and nerves.' },
      { g: '−', name: 'Bacilli (rods)', sub: 'E. coli, Klebsiella', svg: rods([[30, 35, 10], [62, 32, -20], [45, 55, 30], [70, 62, 5], [28, 70, -10]], K), info: 'Short pink rods.', pearl: 'E. coli: commonest cause of UTI.' },
      { g: '−', name: 'Comma-shaped', sub: 'Vibrio cholerae', svg: [[30, 35], [60, 40], [40, 65], [70, 66]].map(([x, y]) => `<path d="M${x - 9} ${y} q9 -12 18 0" stroke="${K}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${x + 9} ${y} q8 -4 14 6" stroke="#e2e8f0" stroke-width="1.2" fill="none"/>`).join(''), info: 'Curved with a single polar flagellum (darting motility).', pearl: 'Rice-water stools; treat with oral rehydration first.' },
      { g: '−', name: 'Spirochaete', sub: 'Treponema, Leptospira', svg: `<path d="M10 50 ${Array.from({ length: 12 }, (_, i) => `q3.5 ${i % 2 ? 10 : -10} 7 0`).join(' ')}" stroke="${K}" stroke-width="3" fill="none"/>`, info: 'Thin corkscrew; seen by dark-field microscopy.', pearl: 'Syphilis: painless chancre → rash on palms and soles → gummas, tabes dorsalis.' },
      { g: 'AFB', name: 'Acid-fast bacilli', sub: 'Mycobacterium', svg: `<rect x="0" y="0" width="100" height="100" fill="#1e3a8a44"/>` + rods([[30, 40, 30], [36, 46, 20], [60, 35, -20], [55, 65, 50], [72, 60, -30]], '#ef4444', 18, 5), info: 'Red rods on blue (Ziehl–Neelsen stain); waxy mycolic acid wall.', pearl: 'TB: cough > 2 weeks, fever, weight loss, night sweats. Test sputum by CBNAAT.' },
    ],
    hint: 'Purple = Gram-positive, pink = Gram-negative.',
  },
  adaptations: {
    items: [
      ['Normal', 'Baseline cells.', 5, 14, '#f472b6', 0],
      ['Hypertrophy', 'Bigger cells, same number. Heart in hypertension, muscles in training.', 5, 20, '#f472b6', 0],
      ['Hyperplasia', 'More cells. Endometrium, BPH.', 8, 11, '#f472b6', 0],
      ['Atrophy', 'Smaller cells. Disuse, ageing, lost nerve or blood supply.', 5, 9, '#f472b6', 0],
      ['Metaplasia', 'One adult cell type replaced by another. Barrett oesophagus (squamous → columnar).', 5, 14, '#60a5fa', 1],
      ['Dysplasia', 'Disordered growth, variable nuclei. Pre-cancer, still reversible.', 5, 14, '#a78bfa', 2],
    ].map(([n, info, cnt, r, col, kind]) => ({
      name: n, info, pearl: n === 'Metaplasia' ? 'Smokers: bronchial columnar → squamous metaplasia.' : n === 'Dysplasia' ? 'Carcinoma in situ = full-thickness dysplasia with intact basement membrane.' : null,
      svg: `<rect x="5" y="82" width="90" height="4" fill="#fde68a"/>` + Array.from({ length: cnt }, (_, i) => { const w = 90 / cnt; const x = 5 + w * i + w / 2; const hh = kind === 1 ? r * 3.2 : r * 2.2;
        const nr = kind === 2 ? 3 + (i % 3) * 2.5 : r * .32;
        return `<rect x="${x - w / 2 + 1}" y="${82 - hh}" width="${w - 2}" height="${hh}" rx="3" fill="${col}" opacity=".85"/><circle cx="${x + (kind === 2 ? (i % 2 ? 3 : -3) : 0)}" cy="${82 - hh / 2 + (kind === 2 ? (i % 3) * 5 - 5 : 0)}" r="${nr}" fill="#4c1d95"/>`; }).join(''),
    })),
  },
  wounds: {
    items: [
      { name: 'Abrasion', sub: 'graze', svg: `<rect x="15" y="40" width="70" height="20" rx="8" fill="#ef444466"/><path d="M15 45 L85 45 M15 50 L85 50 M15 55 L85 55" stroke="#b91c1c" stroke-width="1.5"/>`, info: 'Loss of the superficial epidermis; shows direction of force.', pearl: 'Heals without scarring; can reveal the pattern of the object (patterned abrasion).' },
      { name: 'Contusion', sub: 'bruise', svg: `<circle cx="50" cy="50" r="26" fill="#7c3aed88"/><circle cx="50" cy="50" r="16" fill="#4c1d95aa"/>`, info: 'Bleeding under intact skin. Colour change: red → blue → green → yellow over ~2 weeks.', pearl: 'Colour-based ageing is unreliable; document it, do not over-interpret.' },
      { name: 'Laceration', sub: 'blunt split', svg: `<path d="M20 50 L32 42 L40 56 L52 40 L60 58 L72 44 L82 50" stroke="#b91c1c" stroke-width="6" fill="none"/><path d="M45 50 l0 -6 M55 52 l0 6" stroke="#fde68a" stroke-width="1"/>`, info: 'Torn skin from blunt force: irregular edges, tissue bridges, bruised margins.' },
      { name: 'Incised wound', sub: 'sharp cut', svg: `<path d="M15 50 L85 50" stroke="#b91c1c" stroke-width="5"/><path d="M15 50 L25 50" stroke="#fca5a5" stroke-width="2"/>`, info: 'Clean, straight edges; longer than deep.', pearl: 'Hesitation cuts (parallel superficial cuts) suggest self-infliction.' },
      { name: 'Stab wound', sub: 'deeper than long', svg: `<path d="M38 50 L62 50" stroke="#b91c1c" stroke-width="8" stroke-linecap="round"/><path d="M62 50 L70 44 M62 50 L70 56" stroke="#7f1d1d" stroke-width="2"/>`, info: 'Depth > length; shape hints at single or double-edged blade.' },
      { name: 'Firearm entry', sub: 'small, inverted', svg: `<circle cx="50" cy="50" r="18" fill="#1f2937" opacity=".25"/><circle cx="50" cy="50" r="10" fill="#7f1d1d44" stroke="#7f1d1d" stroke-width="3"/><circle cx="50" cy="50" r="4" fill="#0b1220"/>`, info: 'Small round hole with an abrasion collar; soot/tattooing at close range.', pearl: 'Exit wounds are usually larger, irregular, everted and without an abrasion collar.' },
    ],
  },
  skinLesions: {
    items: [
      ['Macule', 'Flat colour change < 1 cm.', 'Freckle, vitiligo patch.', `<ellipse cx="50" cy="62" rx="18" ry="3" fill="#92400e"/>`],
      ['Patch', 'Flat colour change > 1 cm.', 'Café-au-lait spot.', `<ellipse cx="50" cy="62" rx="36" ry="3" fill="#92400e"/>`],
      ['Papule', 'Raised solid < 1 cm.', 'Wart, mole.', `<path d="M38 60 Q50 38 62 60Z" fill="#dc2626"/>`],
      ['Plaque', 'Raised, flat-topped > 1 cm.', 'Psoriasis.', `<rect x="18" y="50" width="64" height="10" rx="3" fill="#f87171"/><path d="M20 50 L80 50" stroke="#e5e7eb" stroke-width="3" stroke-dasharray="4 3"/>`],
      ['Nodule', 'Deep solid lump > 1 cm.', 'Lipoma, rheumatoid nodule.', `<circle cx="50" cy="62" r="18" fill="#b45309"/>`],
      ['Vesicle', 'Fluid blister < 1 cm.', 'Herpes, chickenpox.', `<path d="M40 60 Q50 42 60 60Z" fill="#bae6fd" stroke="#38bdf8"/>`],
      ['Bulla', 'Fluid blister > 1 cm.', 'Bullous pemphigoid, burns.', `<path d="M24 60 Q50 22 76 60Z" fill="#bae6fd" stroke="#38bdf8"/>`],
      ['Pustule', 'Pus-filled blister.', 'Acne, folliculitis.', `<path d="M40 60 Q50 42 60 60Z" fill="#fde68a" stroke="#ca8a04"/>`],
      ['Wheal', 'Transient oedematous plaque, itchy.', 'Urticaria.', `<path d="M20 60 Q30 46 45 52 Q60 42 80 60Z" fill="#fecaca" stroke="#f87171"/>`],
    ].map(([n, info, ex, art]) => ({ name: n, sub: ex, info: info + ' e.g. ' + ex, svg: `<rect x="0" y="60" width="100" height="40" fill="#e7b9a0"/><rect x="0" y="62" width="100" height="38" fill="#d39a80"/>${art}` })),
  },
  fractures: {
    items: [
      ['Transverse', 'Straight across: direct blow.', '<path d="M30 50 L70 50" stroke="#ef4444" stroke-width="3"/>'],
      ['Oblique', 'Angled line: bending + compression.', '<path d="M32 40 L68 62" stroke="#ef4444" stroke-width="3"/>'],
      ['Spiral', 'Twisting injury.', '<path d="M30 35 C60 40 40 60 70 65" stroke="#ef4444" stroke-width="3" fill="none"/>', 'Spiral fracture of a long bone in a non-walking child: consider non-accidental injury.'],
      ['Comminuted', 'More than two fragments: high energy.', '<path d="M30 45 L45 55 L40 40 L58 58 L55 42 L70 52" stroke="#ef4444" stroke-width="3" fill="none"/>'],
      ['Greenstick', 'Bends and cracks one side: children.', '<path d="M40 40 L52 52" stroke="#ef4444" stroke-width="3"/>', 'Children\'s bones are springy with thick periosteum.'],
      ['Segmental', 'Two breaks isolating a segment.', '<path d="M30 35 L70 35 M30 68 L70 68" stroke="#ef4444" stroke-width="3"/>'],
      ['Avulsion', 'Tendon/ligament pulls a bone chip off.', '<path d="M62 20 L72 30" stroke="#ef4444" stroke-width="3"/><circle cx="74" cy="22" r="5" fill="#efe6d2"/>'],
      ['Compression', 'Crushed (vertebra in osteoporosis).', '<path d="M30 45 L70 55 M30 55 L70 45" stroke="#ef4444" stroke-width="2"/>', 'Osteoporotic vertebral wedge fracture → loss of height, kyphosis.'],
    ].map(([n, info, art, pearl]) => ({ name: n, info, pearl, svg: `<rect x="38" y="5" width="24" height="90" rx="8" fill="#efe6d2"/><rect x="34" y="2" width="32" height="12" rx="6" fill="#efe6d2"/><rect x="34" y="86" width="32" height="12" rx="6" fill="#efe6d2"/>${art}` })),
  },
  mallampati: {
    items: [1, 2, 3, 4].map(k => ({
      name: 'Class ' + 'I II III IV'.split(' ')[k - 1], sub: ['Soft palate, uvula, pillars seen', 'Uvula seen, pillars not', 'Only base of uvula', 'Only hard palate'][k - 1],
      info: ['Easy intubation expected.', 'Usually easy.', 'Possibly difficult airway.', 'Likely difficult airway: plan ahead.'][k - 1],
      pearl: k >= 3 ? 'Combine with mouth opening, thyromental distance (< 6 cm) and neck movement.' : null,
      svg: `<ellipse cx="50" cy="55" rx="40" ry="38" fill="#7f1d1d"/><ellipse cx="50" cy="55" rx="34" ry="32" fill="#450a0a"/>
        ${k <= 3 ? `<path d="M16 40 Q50 ${k === 3 ? 22 : 10} 84 40" fill="#fda4af"/>` : '<path d="M16 40 Q50 20 84 40" fill="#fecdd3"/>'}
        ${k <= 2 ? `<path d="M46 30 Q50 ${k === 1 ? 50 : 44} 54 30Z" fill="#fb7185"/>` : k === 3 ? '<path d="M47 32 Q50 38 53 32Z" fill="#fb7185"/>' : ''}
        ${k === 1 ? '<path d="M28 42 L30 70 M72 42 L70 70" stroke="#fb7185" stroke-width="3"/>' : ''}
        <path d="M20 ${[85, 78, 66, 52][k - 1]} Q50 ${[70, 58, 44, 30][k - 1]} 80 ${[85, 78, 66, 52][k - 1]} L80 95 L20 95Z" fill="#f472b6"/>`,
    })),
  },
  hearing: {
    items: [
      { name: 'Normal', sub: 'Rinne + both, Weber central', svg: `<circle cx="50" cy="35" r="20" fill="#e7b9a0"/><path d="M50 10 L50 22" stroke="#fde047" stroke-width="3"/><path d="M26 35 l-8 0 M74 35 l8 0" stroke="#4ade80" stroke-width="4"/><text x="50" y="80" fill="#fff" font-size="9" text-anchor="middle">AC > BC both ears</text>`, info: 'Air conduction better than bone conduction (Rinne positive); Weber heard in the middle.' },
      { name: 'Left conductive loss', sub: 'Wax, otitis media, otosclerosis', svg: `<circle cx="50" cy="35" r="20" fill="#e7b9a0"/><path d="M50 10 L50 22" stroke="#fde047" stroke-width="3"/><path d="M26 35 l-10 0" stroke="#fde047" stroke-width="6"/><path d="M74 35 l8 0" stroke="#4ade80" stroke-width="3"/><text x="50" y="80" fill="#fff" font-size="9" text-anchor="middle">Weber → LEFT (bad ear)</text>`, info: 'Rinne negative on the left (BC > AC). Weber lateralises to the affected ear.', pearl: 'Hum test: block one ear and hum, it sounds louder on the blocked side.' },
      { name: 'Left sensorineural loss', sub: 'Presbycusis, noise, acoustic neuroma', svg: `<circle cx="50" cy="35" r="20" fill="#e7b9a0"/><path d="M50 10 L50 22" stroke="#fde047" stroke-width="3"/><path d="M26 35 l-6 0" stroke="#64748b" stroke-width="2"/><path d="M74 35 l12 0" stroke="#fde047" stroke-width="6"/><text x="50" y="80" fill="#fff" font-size="9" text-anchor="middle">Weber → RIGHT (good ear)</text>`, info: 'Rinne still positive (both reduced). Weber goes to the good ear.', pearl: 'Unilateral sensorineural loss needs an MRI to exclude acoustic neuroma.' },
    ],
  },
};
