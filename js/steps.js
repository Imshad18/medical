// Step-through animated visuals (stepper defs). Text is one line per step: visuals do the teaching.
const defs = `<defs><radialGradient id="sR" cx="40%" cy="35%"><stop offset="0" stop-color="#ff8a95"/><stop offset="1" stop-color="#9f1239"/></radialGradient><radialGradient id="sB" cx="40%" cy="35%"><stop offset="0" stop-color="#93c5fd"/><stop offset="1" stop-color="#1e3a8a"/></radialGradient><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#fde047"/></marker></defs>`;
const node = (cx, cy, txt, k, col = '#5eead4', r = 26) => `<g data-s="${k}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}22" stroke="${col}" stroke-width="2.5"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">${txt}</text></g>`;
const arrow = (d, k) => `<path data-s="${k}" d="${d}" fill="none" stroke="#fde047" stroke-width="2.5" marker-end="url(#ah)" class="flow"/>`;
const circleLayout = (items, cx, cy, R, col) => {
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="18"/>`;
  items.forEach((t, i) => { const a = -Math.PI / 2 + i / items.length * Math.PI * 2, b = -Math.PI / 2 + (i + 1) / items.length * Math.PI * 2;
    const x1 = cx + Math.cos(a + .2) * R, y1 = cy + Math.sin(a + .2) * R, x2 = cx + Math.cos(b - .2) * R, y2 = cy + Math.sin(b - .2) * R;
    s += `<path data-s="a${i}" d="M${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2}" fill="none" stroke="#fde047" stroke-width="3" marker-end="url(#ah)" class="flow"/>`;
    s += node(cx + Math.cos(a) * R, cy + Math.sin(a) * R, t, 'n' + i, col, 30); });
  return s;
};
const cyc = (items, extras = {}) => items.map((t, i) => ({ t: t[0], d: t[1], pearl: t[2], on: ['n' + i, 'a' + ((i - 1 + items.length) % items.length), ...(extras[i] || [])] }));

export const STEPS = {
  // ---------- PHYSIOLOGY ----------
  cardiacCycle: {
    viewBox: '0 0 400 300', defs, ms: 1800,
    svg: `<path d="M90 100 C70 120 72 170 100 190 L160 190 L165 120 C150 100 110 95 90 100Z" fill="url(#sB)" data-s="atria ra"/>
      <path d="M235 110 C260 95 300 100 318 120 C320 150 300 180 280 188 L235 188Z" fill="url(#sR)" data-s="atria la"/>
      <path d="M100 198 L200 198 L200 300 C150 295 100 260 100 198Z" fill="url(#sB)" data-s="vent rv"/><path d="M205 196 L295 196 C310 230 290 290 205 300Z" fill="url(#sR)" data-s="vent lv"/>
      <rect x="105" y="188" width="62" height="10" rx="4" fill="#4ade80" data-s="avopen"/><rect x="238" y="186" width="58" height="10" rx="4" fill="#4ade80" data-s="avopen"/>
      <rect x="105" y="188" width="62" height="10" rx="4" fill="#ef4444" data-s="avclosed"/><rect x="238" y="186" width="58" height="10" rx="4" fill="#ef4444" data-s="avclosed"/>
      <rect x="170" y="120" width="30" height="10" rx="4" fill="#4ade80" data-s="slopen"/><rect x="205" y="120" width="30" height="10" rx="4" fill="#4ade80" data-s="slopen"/>
      <rect x="170" y="120" width="30" height="10" rx="4" fill="#ef4444" data-s="slclosed"/><rect x="205" y="120" width="30" height="10" rx="4" fill="#ef4444" data-s="slclosed"/>
      <path d="M185 120 L185 40 M220 120 L220 40" stroke="#fde047" stroke-width="3" marker-end="url(#ah)" class="flow" data-s="eject"/>
      <path d="M130 150 L135 240 M265 150 L255 245" stroke="#fde047" stroke-width="3" marker-end="url(#ah)" class="flow" data-s="fill"/>
      <text x="20" y="30" fill="#fde047" font-size="22" font-weight="800" data-s="s1">LUB (S1)</text><text x="290" y="30" fill="#fde047" font-size="22" font-weight="800" data-s="s2">DUB (S2)</text>
      <text x="320" y="270" fill="#93a0bd" font-size="11" data-s="*">green = open</text><text x="320" y="285" fill="#93a0bd" font-size="11" data-s="*">red = closed</text>`,
    always: ['ra', 'la', 'rv', 'lv'],
    steps: [
      { t: 'Atrial systole', d: 'Atria squeeze the last ~20% of blood into the ventricles. AV valves open.', on: ['atria', 'avopen', 'slclosed', 'fill', '*'] },
      { t: 'Isovolumetric contraction', d: 'Ventricles contract, AV valves slam shut = S1. All valves closed, pressure rises.', on: ['vent', 'avclosed', 'slclosed', 's1', '*'] },
      { t: 'Ventricular ejection', d: 'Pressure beats aorta and pulmonary artery: semilunar valves open, blood ejected.', on: ['vent', 'avclosed', 'slopen', 'eject', '*'], pearl: 'Stroke volume ~70 mL; ejection fraction normally 55–70%.' },
      { t: 'Isovolumetric relaxation', d: 'Ventricles relax, semilunar valves close = S2. All valves closed again.', on: ['avclosed', 'slclosed', 's2', '*'] },
      { t: 'Rapid filling', d: 'AV valves open; blood pours in from the atria passively.', on: ['atria', 'avopen', 'slclosed', 'fill', '*'], pearl: 'An S3 here is normal in the young, but suggests heart failure in older adults.' },
    ],
  },
  // ---------- BIOCHEMISTRY ----------
  krebs: {
    viewBox: '0 0 400 400', defs, cumulative: true,
    svg: `<g data-s="in">${node(200, 22, 'Acetyl-CoA', 'in', '#f472b6', 30)}</g>` + circleLayout(['Citrate', 'Isocitrate', 'α-KG', 'Succinyl-CoA', 'Succinate', 'Fumarate', 'Malate', 'OAA'], 200, 215, 140, '#5eead4') +
      `<g data-s="n2 nadh"><text x="335" y="290" fill="#fbbf24" font-size="12" font-weight="700">NADH + CO₂</text></g><g data-s="n3 nadh"><text x="250" y="380" fill="#fbbf24" font-size="12" font-weight="700">NADH + CO₂</text></g><g data-s="n4"><text x="110" y="380" fill="#60a5fa" font-size="12" font-weight="700">GTP</text></g><g data-s="n5"><text x="10" y="290" fill="#a78bfa" font-size="12" font-weight="700">FADH₂</text></g><g data-s="n7"><text x="20" y="120" fill="#fbbf24" font-size="12" font-weight="700">NADH</text></g>`,
    steps: cyc([
      ['Acetyl-CoA + OAA → Citrate', 'Citrate synthase joins 2C + 4C = 6C.'], ['Citrate → Isocitrate', 'Aconitase rearranges.', 'Fluoroacetate (rat poison) blocks aconitase.'],
      ['Isocitrate → α-Ketoglutarate', 'First NADH + CO₂. Rate-limiting step (isocitrate dehydrogenase).'], ['α-KG → Succinyl-CoA', 'Second NADH + CO₂. Needs B1, B2, B3, B5, lipoic acid.', 'Arsenite inhibits α-KG dehydrogenase.'],
      ['Succinyl-CoA → Succinate', 'Makes GTP (substrate-level phosphorylation).'], ['Succinate → Fumarate', 'FADH₂; succinate dehydrogenase is also Complex II.', 'Malonate competitively inhibits succinate dehydrogenase.'],
      ['Fumarate → Malate', 'Fumarase adds water.'], ['Malate → Oxaloacetate', 'Third NADH. OAA is regenerated: cycle repeats.', 'Per turn: 3 NADH + 1 FADH₂ + 1 GTP ≈ 10 ATP.'],
    ], { 0: ['in'] }).map((s, i) => i === 0 ? { ...s, on: ['in', 'n0', 'a7'] } : s),
  },
  urea: {
    viewBox: '0 0 400 400', defs, cumulative: true,
    svg: circleLayout(['Ornithine', 'Citrulline', 'Argininosuccinate', 'Arginine'], 200, 210, 120, '#a78bfa') + `<g data-s="in">${node(80, 40, 'NH₃+CO₂', 'in', '#f472b6', 34)}<path d="M100 65 L150 105" stroke="#f472b6" stroke-width="3" marker-end="url(#ah)" class="flow"/></g><g data-s="asp">${node(350, 60, 'Aspartate', 'asp', '#fbbf24', 30)}</g><g data-s="urea">${node(330, 360, 'UREA', 'urea', '#4ade80', 34)}</g>`,
    steps: [
      { t: 'NH₃ + CO₂ → carbamoyl phosphate', d: 'CPS-I in mitochondria; needs N-acetylglutamate.', on: ['in', 'n0'] },
      { t: 'Ornithine → Citrulline', d: 'Ornithine transcarbamylase (OTC).', pearl: 'OTC deficiency: most common urea cycle defect (X-linked); hyperammonaemia + orotic aciduria.', on: ['n1', 'a0'] },
      { t: 'Citrulline + Aspartate → Argininosuccinate', d: 'Second nitrogen enters from aspartate.', on: ['n2', 'a1', 'asp'] },
      { t: 'Argininosuccinate → Arginine', d: 'Fumarate released (links to Krebs cycle).', on: ['n3', 'a2'] },
      { t: 'Arginine → Urea + Ornithine', d: 'Arginase releases urea; ornithine goes round again.', on: ['urea', 'a3', 'n0'], pearl: 'Liver failure → ammonia builds up → hepatic encephalopathy (flapping tremor).' },
    ],
  },
  glycolysis: {
    viewBox: '0 0 400 470', defs, cumulative: true,
    svg: (() => { const n = ['Glucose', 'G6P', 'F6P', 'F1,6BP', 'G3P ×2', '1,3BPG', '3PG', '2PG', 'PEP', 'Pyruvate']; let s = '';
      n.forEach((t, i) => { const y = 25 + i * 46; s += `<g data-s="n${i}"><rect x="130" y="${y - 16}" width="140" height="32" rx="12" fill="#5eead422" stroke="#5eead4" stroke-width="2"/><text x="200" y="${y + 5}" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">${t}</text></g>`; if (i) s += `<path data-s="n${i}" d="M200 ${y - 30} L200 ${y - 18}" stroke="#fde047" stroke-width="3" marker-end="url(#ah)"/>`; });
      return s + `<g data-s="n1"><text x="290" y="56" fill="#fb7185" font-size="12" font-weight="700">−ATP</text></g><g data-s="n3"><text x="290" y="148" fill="#fb7185" font-size="12" font-weight="700">−ATP (PFK-1)</text></g><g data-s="n5"><text x="290" y="240" fill="#fbbf24" font-size="12" font-weight="700">+2 NADH</text></g><g data-s="n6"><text x="290" y="286" fill="#4ade80" font-size="12" font-weight="700">+2 ATP</text></g><g data-s="n9"><text x="290" y="470" fill="#4ade80" font-size="12" font-weight="700">+2 ATP</text></g>`; })(),
    steps: [['Glucose enters', 'Trapped in the cell by phosphorylation next.'], ['Hexokinase / glucokinase', 'Uses 1 ATP.', 'Glucokinase (liver, β-cells) has high Km: works only when glucose is high.'], ['Isomerase', 'G6P → F6P.'], ['PFK-1: rate-limiting step', 'Uses 1 ATP. Activated by AMP and F2,6BP; inhibited by ATP and citrate.'], ['Aldolase splits 6C into two 3C', 'From here everything happens ×2.'], ['G3P dehydrogenase', 'Makes 2 NADH.', 'Arsenate uncouples this step: no ATP made at the next step.'], ['Phosphoglycerate kinase', '+2 ATP (substrate-level).'], ['Mutase', '3PG → 2PG.'], ['Enolase', '2PG → PEP.', 'Fluoride inhibits enolase: used in blood glucose sample tubes.'], ['Pyruvate kinase', '+2 ATP. Net gain = 2 ATP + 2 NADH per glucose.', 'Pyruvate kinase deficiency → haemolytic anaemia (red cells rely on glycolysis).']].map((x, i) => ({ t: x[0], d: x[1], pearl: x[2], on: ['n' + i] })),
  },
  centralDogma: {
    viewBox: '0 0 400 260', defs,
    svg: `<g data-s="dna"><path d="M20 60 C60 30 100 90 140 60 S220 30 260 60" stroke="#94a3b8" stroke-width="6" fill="none"/><path d="M20 60 C60 90 100 30 140 60 S220 90 260 60" stroke="#cbd5e1" stroke-width="6" fill="none"/><text x="140" y="20" fill="#fff" font-size="13" text-anchor="middle" font-weight="700">DNA (nucleus)</text></g>
      <g data-s="rnap"><ellipse cx="160" cy="60" rx="36" ry="24" fill="#a78bfa" opacity=".8" class="bob"/><text x="160" y="64" fill="#fff" font-size="10" text-anchor="middle">RNA pol II</text></g>
      <g data-s="mrna"><path d="M60 130 C100 120 140 140 180 130 S260 120 300 130" stroke="#f472b6" stroke-width="6" fill="none"/><text x="180" y="155" fill="#f472b6" font-size="12" text-anchor="middle" font-weight="700">mRNA: 5′ cap … AUG … poly-A 3′</text></g>
      <g data-s="splice"><rect x="110" y="122" width="40" height="16" rx="4" fill="#ef4444" opacity=".8"/><text x="130" y="116" fill="#ef4444" font-size="10" text-anchor="middle">intron cut out</text></g>
      <g data-s="ribo"><ellipse cx="230" cy="205" rx="44" ry="26" fill="#22d3ee" opacity=".75"/><ellipse cx="230" cy="232" rx="54" ry="22" fill="#0891b2" opacity=".75"/><text x="230" y="222" fill="#fff" font-size="11" text-anchor="middle" font-weight="700">Ribosome</text></g>
      <g data-s="prot">${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${290 + i * 17}" cy="${200 - i * 10}" r="8" fill="${['#fbbf24', '#4ade80', '#60a5fa', '#f472b6', '#fb7185', '#a78bfa'][i]}"/>`).join('')}<text x="350" y="160" fill="#fff" font-size="11" text-anchor="middle">protein</text></g>`,
    steps: [
      { t: 'DNA holds the code', d: 'Genes in the nucleus.', on: ['dna'] },
      { t: 'Transcription', d: 'RNA polymerase II reads DNA 3′→5′ and builds mRNA 5′→3′.', on: ['dna', 'rnap', 'mrna'], pearl: 'α-amanitin (death cap mushroom) blocks RNA pol II.' },
      { t: 'Processing', d: '5′ cap, poly-A tail, introns spliced out by the spliceosome.', on: ['mrna', 'splice'], pearl: 'Anti-Smith antibodies (SLE) target spliceosome snRNPs.' },
      { t: 'Translation', d: 'Ribosome reads codons from AUG (Met); tRNAs bring amino acids.', on: ['mrna', 'ribo', 'prot'] },
      { t: 'Protein', d: 'Folds and goes to work. Stop codons: UAA, UAG, UGA.', on: ['prot'] },
    ],
  },
  // ---------- PATHOLOGY ----------
  inflammation: {
    viewBox: '0 0 400 280', defs, cumulative: false,
    svg: `<rect x="0" y="40" width="400" height="80" fill="#7f1d1d33" stroke="#ef4444" stroke-width="2" data-s="*"/><text x="10" y="32" fill="#93a0bd" font-size="11" data-s="*">venule</text><text x="10" y="270" fill="#93a0bd" font-size="11" data-s="*">tissue</text>
      <rect x="0" y="40" width="400" height="80" fill="#ef444433" data-s="dil"/>
      ${[40, 110, 180, 250, 320].map((x, i) => `<circle cx="${x}" cy="${70 + (i % 2) * 20}" r="12" fill="#fde68a" stroke="#b45309" data-s="flow1"/>`).join('')}
      ${[60, 130, 200, 270].map(x => `<circle cx="${x}" cy="108" r="12" fill="#fde68a" stroke="#b45309" data-s="margin"/>`).join('')}
      ${[60, 130, 200].map(x => `<ellipse cx="${x}" cy="114" rx="16" ry="8" fill="#fde68a" stroke="#b45309" data-s="roll"/>`).join('')}
      <g data-s="dia"><ellipse cx="200" cy="122" rx="10" ry="16" fill="#fde68a" stroke="#b45309"/></g>
      <g data-s="chemo"><circle cx="200" cy="170" r="12" fill="#fde68a" stroke="#b45309"/><circle cx="240" cy="200" r="12" fill="#fde68a" stroke="#b45309"/><path d="M215 180 L300 230" stroke="#fde047" stroke-width="2.5" marker-end="url(#ah)" class="flow"/></g>
      <g data-s="phago"><circle cx="310" cy="235" r="16" fill="#fde68a" stroke="#b45309"/><g fill="#a3e635">${[0, 1, 2].map(i => `<rect x="${335 + i * 10}" y="225" width="6" height="14" rx="3"/>`).join('')}</g><text x="340" y="262" fill="#a3e635" font-size="11">bacteria</text></g>
      <g data-s="exud"><path d="M100 120 L90 160 M140 120 L150 165 M260 120 L250 160" stroke="#60a5fa" stroke-width="3" marker-end="url(#ah)" class="flow"/><text x="40" y="180" fill="#60a5fa" font-size="11">protein-rich fluid → swelling</text></g>`,
    steps: [
      { t: 'Injury: vasodilation', d: 'Histamine → arterioles open → redness (rubor) and heat (calor).', on: ['dil', 'flow1', '*'] },
      { t: 'Increased permeability', d: 'Endothelial gaps leak exudate → swelling (tumor).', on: ['dil', 'exud', 'flow1', '*'] },
      { t: 'Margination & rolling', d: 'Slow flow; neutrophils roll on selectins.', on: ['margin', 'roll', '*'] },
      { t: 'Adhesion & diapedesis', d: 'Integrins grip ICAM-1; cells squeeze through (PECAM-1).', on: ['dia', 'roll', '*'], pearl: 'Leukocyte adhesion deficiency type 1 (CD18 defect): delayed umbilical cord separation, no pus.' },
      { t: 'Chemotaxis', d: 'Follow C5a, IL-8, LTB4 to the site.', on: ['chemo', '*'] },
      { t: 'Phagocytosis & killing', d: 'Engulf, then kill with the oxidative burst (NADPH oxidase).', on: ['phago', 'chemo', '*'], pearl: 'Chronic granulomatous disease: NADPH oxidase defect → catalase-positive infections; nitroblue tetrazolium test negative.' },
    ],
  },
  athero: {
    viewBox: '0 0 400 260', defs,
    steps: [0, 1, 2, 3, 4].map(k => {
      const lum = [80, 70, 55, 36, 0][k], plaque = 90 - lum;
      return {
        t: ['Healthy artery', 'Fatty streak', 'Fibrous plaque', 'Advanced plaque', 'Rupture + thrombus'][k],
        d: ['Smooth endothelium, wide lumen.', 'LDL enters the wall; macrophages eat it → foam cells. Begins in childhood.', 'Smooth muscle cells build a fibrous cap over a lipid core.', 'Lumen narrows > 70% → angina on exertion.', 'Cap tears, platelets pile on, artery blocks → heart attack or stroke.'][k],
        pearl: k === 4 ? 'Thin-cap plaques rupture more readily than tight, stable ones; statins help stabilise the cap.' : null,
        svg: `<circle cx="200" cy="130" r="110" fill="#b91c1c"/><circle cx="200" cy="130" r="92" fill="#fca5a5"/>
          ${k ? `<path d="M${200 - 92} 130 A92 92 0 0 1 ${200 + 92} 130 L${200 + lum} 130 A${lum} ${Math.max(lum, 1) * .9} 0 0 0 ${200 - lum} 130Z" fill="#fde68a" transform="rotate(${-30} 200 130)"/>` : ''}
          ${k >= 2 ? `<path d="M${200 - lum - 6} 130 A${lum + 6} ${lum + 6} 0 0 1 ${200 + lum + 6} 130" stroke="#f8fafc" stroke-width="5" fill="none" transform="rotate(-30 200 130)" ${k === 4 ? 'stroke-dasharray="20 14"' : ''}/>` : ''}
          ${lum ? `<circle cx="${200 + Math.sin(.5) * plaque * .5}" cy="${130 + Math.cos(.5) * plaque * .5}" r="${lum}" fill="#7f1d1d"/>` : `<circle cx="200" cy="150" r="34" fill="#450a0a"/><text x="200" y="154" fill="#fca5a5" font-size="12" text-anchor="middle">clot</text>`}
          ${lum ? [0, 1, 2, 3, 4, 5].map(i => `<circle r="5" fill="#ef4444"><animateMotion dur="${1 + (4 - k) * .2}s" begin="${i * .2}s" repeatCount="indefinite" path="M${200 + Math.sin(.5) * plaque * .5 - lum * .6} ${130 + Math.cos(.5) * plaque * .5} l${lum * 1.2} 0"/></circle>`).join('') : ''}
          <text x="200" y="256" fill="#93a0bd" font-size="12" text-anchor="middle">lumen ${Math.round(lum / 80 * 100)}% open</text>`,
      };
    }),
  },
  coag: {
    viewBox: '0 0 400 360', defs, cumulative: true,
    svg: `${node(80, 40, 'XII', 'i1', '#60a5fa')}${node(80, 105, 'XI', 'i2', '#60a5fa')}${node(80, 170, 'IX', 'i3', '#60a5fa')}${node(330, 40, 'Tissue factor', 'e1', '#f472b6', 30)}${node(330, 120, 'VII', 'e2', '#f472b6')}
      ${node(200, 215, 'X → Xa', 'c1', '#fbbf24', 30)}${node(200, 280, 'Thrombin', 'c2', '#fbbf24', 32)}${node(320, 280, 'Fibrin', 'c3', '#4ade80', 30)}
      ${arrow('M80 66 L80 78', 'i2')}${arrow('M80 131 L80 143', 'i3')}${arrow('M104 180 L172 208', 'c1')}${arrow('M330 70 L330 92', 'e2')}${arrow('M310 140 L225 200', 'c1')}${arrow('M200 245 L200 248', 'c2')}${arrow('M232 280 L288 280', 'c3')}
      <text x="20" y="235" fill="#60a5fa" font-size="11" data-s="i1">Intrinsic · aPTT</text><text x="300" y="175" fill="#f472b6" font-size="11" data-s="e1">Extrinsic · PT/INR</text><text x="150" y="345" fill="#fbbf24" font-size="11" data-s="c1">Common pathway</text>
      <g data-s="c3">${[0, 1, 2, 3].map(i => `<path d="M${290 + i * 8} 315 l40 30" stroke="#4ade80" stroke-width="2"/>`).join('')}</g>`,
    steps: [
      { t: 'Extrinsic: tissue factor', d: 'Vessel damage exposes TF → activates VII.', on: ['e1', 'e2'], pearl: 'Warfarin blocks vitamin K factors II, VII, IX, X: monitor with PT/INR (VII has the shortest half-life).' },
      { t: 'Intrinsic: contact activation', d: 'XII → XI → IX (+ VIII).', on: ['i1', 'i2', 'i3'], pearl: 'Haemophilia A = VIII, B = IX: prolonged aPTT, normal PT.' },
      { t: 'Common pathway', d: 'Both paths activate X → Xa (+ V).', on: ['c1'], pearl: 'Rivaroxaban / apixaban directly inhibit Xa.' },
      { t: 'Thrombin', d: 'Prothrombin (II) → thrombin, which amplifies the whole cascade.', on: ['c2'], pearl: 'Heparin boosts antithrombin; dabigatran inhibits thrombin directly.' },
      { t: 'Fibrin mesh', d: 'Thrombin turns fibrinogen into fibrin; XIII cross-links it into a stable clot.', on: ['c3'] },
    ],
  },
  woundHealing: {
    viewBox: '0 0 400 240', defs,
    steps: [
      ['Haemostasis (minutes)', 'Platelets + fibrin clot seal the gap.', '#7f1d1d'],
      ['Inflammation (days 1–3)', 'Neutrophils first, then macrophages clean up.', '#b45309'],
      ['Proliferation (day 3 – week 3)', 'Granulation tissue: new vessels + fibroblasts lay collagen III.', '#ec4899'],
      ['Remodelling (weeks – 1 year)', 'Collagen III → I; scar reaches ~80% of original strength at most.', '#e2e8f0'],
    ].map(([t, d, col], k) => ({
      t, d, pearl: k === 2 ? 'Vitamin C deficiency (scurvy) and zinc deficiency delay healing; steroids impair it.' : k === 3 ? 'Keloid: scar grows beyond the wound margin; hypertrophic scar stays within it.' : null,
      svg: `<rect x="0" y="60" width="400" height="40" fill="#f3c9a8"/><rect x="0" y="100" width="400" height="120" fill="#e9a2a0"/>
        <path d="M170 60 L200 ${k === 3 ? 70 : 180} L230 60Z" fill="${col}"/>
        ${k === 1 ? [0, 1, 2, 3, 4].map(i => `<circle cx="${185 + i * 8}" cy="${90 + (i % 2) * 20}" r="6" fill="#fde68a" class="bob"/>`).join('') : ''}
        ${k === 2 ? [0, 1, 2].map(i => `<path d="M${180 + i * 12} 170 q10 -30 0 -60" stroke="#ef4444" stroke-width="2" fill="none"/>`).join('') : ''}
        ${k === 3 ? '<path d="M170 60 L230 60" stroke="#fff" stroke-width="4"/>' : ''}
        <text x="200" y="40" fill="#fff" font-size="14" text-anchor="middle" font-weight="700">${t}</text>`,
    })),
  },
  // ---------- PHARMACOLOGY ----------
  adme: {
    viewBox: '0 0 400 320', defs, cumulative: true,
    svg: `<g data-s="*" opacity=".5"><circle cx="200" cy="40" r="26" fill="#334155"/><rect x="150" y="70" width="100" height="160" rx="40" fill="#334155"/></g>
      <g data-s="A"><circle cx="200" cy="60" r="9" fill="#fff"/><path d="M200 70 L200 150" stroke="#fde047" stroke-width="3" marker-end="url(#ah)" class="flow"/><ellipse cx="200" cy="160" rx="28" ry="16" fill="#f59e0b"/><text x="240" y="160" fill="#fbbf24" font-size="12">Absorb (gut)</text></g>
      <g data-s="M"><ellipse cx="175" cy="120" rx="30" ry="18" fill="#7a2a1f"/><text x="40" y="118" fill="#fb923c" font-size="12">Metabolise (liver)</text><text x="40" y="133" fill="#93a0bd" font-size="10">first-pass effect</text></g>
      <g data-s="D">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${160 + (i % 4) * 26}" cy="${90 + Math.floor(i / 4) * 110}" r="5" fill="#a78bfa" class="bob"/>`).join('')}<path d="M150 200 L70 260 M250 200 L330 260 M180 80 L100 30 M220 80 L300 30" stroke="#a78bfa" stroke-width="2" class="flow" fill="none"/><text x="290" y="25" fill="#a78bfa" font-size="12">Distribute</text></g>
      <g data-s="E"><ellipse cx="185" cy="190" rx="10" ry="16" fill="#8b2c3c"/><ellipse cx="215" cy="190" rx="10" ry="16" fill="#8b2c3c"/><path d="M200 210 L200 290" stroke="#fde047" stroke-width="3" marker-end="url(#ah)" class="flow"/><text x="215" y="290" fill="#fde047" font-size="12">Excrete (kidney)</text></g>`,
    steps: [
      { t: 'Absorption', d: 'Swallowed tablet dissolves and crosses the gut wall.', on: ['A'], pearl: 'Bioavailability: IV = 100%; oral is lower due to absorption and first-pass loss.' },
      { t: 'First-pass metabolism', d: 'Portal blood goes to the liver before the body.', on: ['M'], pearl: 'High first-pass drugs: nitroglycerin (so given sublingually), lidocaine, propranolol, morphine.' },
      { t: 'Distribution', d: 'Spreads to tissues; Vd tells how widely.', on: ['D'], pearl: 'Only free (unbound) drug acts; low albumin raises free phenytoin and warfarin.' },
      { t: 'Excretion', d: 'Mostly via kidneys (urine) or bile.', on: ['E'], pearl: 'Reduce doses of renally cleared drugs (gentamicin, vancomycin, lithium) when GFR is low.' },
    ],
  },
  // ---------- MICROBIOLOGY ----------
  gramStain: {
    viewBox: '0 0 400 230', defs,
    steps: [
      ['Heat-fix smear', 'Both bacteria colourless.', '#e2e8f0', '#e2e8f0'],
      ['Crystal violet (1 min)', 'Both stain purple.', '#7c3aed', '#7c3aed'],
      ["Gram's iodine (mordant)", 'Forms a crystal violet–iodine complex.', '#5b21b6', '#5b21b6'],
      ['Decolourise (alcohol/acetone)', 'KEY step: thin-walled Gram-negatives lose the dye.', '#5b21b6', '#e2e8f0'],
      ['Safranin counterstain', 'Gram-negatives turn pink. Done!', '#5b21b6', '#f472b6'],
    ].map(([t, d, a, b], k) => ({
      t, d, pearl: k === 3 ? 'Over-decolourising makes Gram-positives look negative: the commonest error.' : k === 4 ? 'Gram-positive: thick peptidoglycan. Gram-negative: thin wall + outer membrane with LPS (endotoxin).' : null,
      svg: `<g>${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${70 + (i % 3) * 26}" cy="${90 + Math.floor(i / 3) * 26}" r="11" fill="${a}" stroke="#0b1220"/>`).join('')}</g>
        <g>${[0, 1, 2, 3].map(i => `<rect x="${250 + (i % 2) * 50}" y="${80 + Math.floor(i / 2) * 40}" width="40" height="16" rx="8" fill="${b}" stroke="#0b1220"/>`).join('')}</g>
        <text x="96" y="190" fill="#93a0bd" font-size="12" text-anchor="middle">Staph (Gram +)</text><text x="295" y="190" fill="#93a0bd" font-size="12" text-anchor="middle">E. coli (Gram −)</text>
        <rect x="0" y="210" width="400" height="20" fill="${['#64748b', '#7c3aed', '#a16207', '#94a3b8', '#ec4899'][k]}" opacity=".5"/><text x="200" y="225" fill="#fff" font-size="11" text-anchor="middle">reagent on slide</text>`,
    })),
  },
  viralCycle: {
    viewBox: '0 0 400 300', defs, cumulative: true,
    svg: `<ellipse cx="200" cy="170" rx="190" ry="120" fill="#93c5fd11" stroke="#60a5fa" stroke-width="3" data-s="*"/><circle cx="200" cy="180" r="45" fill="#6d28d944" stroke="#6d28d9" stroke-width="2" data-s="*"/>
      <g data-s="att"><polygon points="200,10 220,22 220,46 200,58 180,46 180,22" fill="#22d3ee"/><text x="240" y="30" fill="#22d3ee" font-size="12">attach</text></g>
      <g data-s="pen"><polygon points="140,90 156,99 156,117 140,126 124,117 124,99" fill="#22d3ee" opacity=".8"/><text x="60" y="95" fill="#22d3ee" font-size="12">enter &amp; uncoat</text></g>
      <g data-s="rep"><path d="M180 170 c10 -10 20 10 30 0 s20 10 30 0" stroke="#facc15" stroke-width="4" fill="none" class="spin"/><path d="M175 195 c10 -10 20 10 30 0 s20 10 30 0" stroke="#facc15" stroke-width="4" fill="none"/><text x="200" y="245" fill="#facc15" font-size="12" text-anchor="middle">copy genome</text></g>
      <g data-s="pro">${[0, 1, 2, 3, 4].map(i => `<circle cx="${290 + (i % 3) * 14}" cy="${150 + Math.floor(i / 3) * 14}" r="6" fill="#f472b6"/>`).join('')}<text x="300" y="200" fill="#f472b6" font-size="12">make proteins</text></g>
      <g data-s="ass">${[0, 1, 2].map(i => `<polygon points="${300 + i * 22},230 ${310 + i * 22},236 ${310 + i * 22},248 ${300 + i * 22},254 ${290 + i * 22},248 ${290 + i * 22},236" fill="#22d3ee"/>`).join('')}<text x="290" y="272" fill="#22d3ee" font-size="12">assemble</text></g>
      <g data-s="rel">${[0, 1, 2].map(i => `<polygon class="bob" points="${120 + i * 40},285 ${132 + i * 40},292 ${132 + i * 40},306 ${120 + i * 40},313 ${108 + i * 40},306 ${108 + i * 40},292" fill="#22d3ee" transform="translate(0 -20)"/>`).join('')}<text x="20" y="270" fill="#22d3ee" font-size="12">release (bud / lysis)</text></g>`,
    steps: [
      { t: 'Attachment', d: 'Spike binds a host receptor.', on: ['att'], pearl: 'HIV gp120 binds CD4 + CCR5/CXCR4; maraviroc blocks CCR5.' },
      { t: 'Penetration & uncoating', d: 'Virus enters and releases its genome.', on: ['pen'], pearl: 'Amantadine blocks influenza A uncoating (M2 channel).' },
      { t: 'Replication', d: 'Host machinery copies the viral genome.', on: ['rep'], pearl: 'Aciclovir (HSV) and NRTIs (HIV) are chain terminators.' },
      { t: 'Protein synthesis', d: 'Host ribosomes make viral proteins.', on: ['pro'], pearl: 'HIV protease inhibitors (-navir) stop polyprotein cutting.' },
      { t: 'Assembly', d: 'New virions are built.', on: ['ass'] },
      { t: 'Release', d: 'Bud out (enveloped) or burst the cell (naked viruses).', on: ['rel'], pearl: 'Oseltamivir blocks neuraminidase, so influenza cannot leave the cell.' },
    ],
  },
  chainInfection: {
    viewBox: '0 0 400 400', defs, cumulative: true,
    svg: circleLayout(['Agent', 'Reservoir', 'Portal out', 'Transmission', 'Portal in', 'Host'], 200, 200, 140, '#4ade80'),
    steps: cyc([
      ['Infectious agent', 'Bacteria, virus, fungus, parasite.', 'Break it: early diagnosis and treatment.'], ['Reservoir', 'Where it lives: people, animals, soil, water.', 'Break it: treat carriers, clean water, control animals.'],
      ['Portal of exit', 'Cough, faeces, blood, skin.', 'Break it: cover coughs, safe sanitation.'], ['Mode of transmission', 'Contact, droplet, airborne, vector, vehicle.', 'Break it: hand hygiene, masks, mosquito control.'],
      ['Portal of entry', 'Mouth, nose, skin breaks, mucosa.', 'Break it: PPE, wound care.'], ['Susceptible host', 'Unimmunised, very young or old, immunosuppressed.', 'Break it: vaccination, nutrition.'],
    ]),
  },
  // ---------- FORENSIC ----------
  postmortem: {
    viewBox: '0 0 400 220', defs,
    steps: [
      ['0 h · Death', 'Heart and breathing stop; muscles go limp (primary relaxation).', 0, 0, 0, 37],
      ['~1 h · Cooling starts', 'Algor mortis: about 0.5–1 °C per hour in temperate climates.', .1, 0, 0, 35.5],
      ['~1–2 h · Livor mortis', 'Blood settles to the lowest parts: purple-red patches (hypostasis); fixed by ~6–12 h.', .45, .25, 0, 34],
      ['~1–3 h · Rigor starts', 'Rigor mortis begins in small muscles (eyelids, jaw) and spreads down.', .6, .6, 0, 32],
      ['~12 h · Full rigor, fixed lividity', 'Whole body stiff; lividity no longer shifts on pressure.', .8, 1, 0, 28],
      ['24–36 h · Rigor passes', 'Stiffness fades in the same order; greenish discolouration over the right iliac fossa begins.', .9, .3, .5, 25],
      ['2–3 days · Decomposition', 'Bloating, marbling, skin slippage. Rate depends heavily on climate.', 1, 0, 1, 25],
    ].map(([t, d, liv, rig, dec, temp]) => ({
      t, d, pearl: t.startsWith('~12') ? 'Rigor timing in India is faster in summer; always factor in temperature and build.' : null,
      svg: `<rect x="40" y="150" width="320" height="10" fill="#334155"/>
        <g transform="translate(200 120)"><ellipse cx="-120" cy="0" rx="22" ry="20" fill="${dec ? '#9ca38a' : '#d9b49a'}"/><rect x="-100" y="-18" width="200" height="38" rx="18" fill="${dec ? '#9ca38a' : '#d9b49a'}" transform="scale(1 ${1 + dec * .25})"/><rect x="100" y="-12" width="40" height="24" rx="10" fill="${dec ? '#9ca38a' : '#d9b49a'}"/>
        <rect x="-100" y="10" width="240" height="12" rx="6" fill="#7c3aed" opacity="${liv * .8}"/>
        ${rig ? `<path d="M-120 -24 L140 -24" stroke="#60a5fa" stroke-width="3" opacity="${rig}" stroke-dasharray="6 4"/><text x="10" y="-32" fill="#60a5fa" font-size="11" text-anchor="middle" opacity="${rig}">rigor ${Math.round(rig * 100)}%</text>` : ''}</g>
        <g transform="translate(345 30)"><rect x="0" y="0" width="14" height="90" rx="7" fill="#1e293b"/><rect x="0" y="${90 - (temp - 20) / 17 * 90}" width="14" height="${(temp - 20) / 17 * 90}" rx="7" fill="#fb7185"/><circle cx="7" cy="98" r="11" fill="#fb7185"/><text x="-6" y="-6" fill="#fff" font-size="12" text-anchor="end">${temp} °C</text></g>`,
    })),
  },
  // ---------- OBG ----------
  labour: {
    viewBox: '0 0 400 300', defs,
    steps: [
      ['Latent first stage', 'Cervix softens and dilates up to ~4–6 cm; irregular contractions.', 2, 0],
      ['Active first stage', 'Regular strong contractions; dilation from ~5 cm to 10 cm.', 7, .3],
      ['Full dilation (10 cm)', 'End of first stage; urge to push.', 10, .5],
      ['Second stage: descent & birth', 'Engagement, flexion, internal rotation, extension, restitution, external rotation.', 10, 1],
      ['Third stage: placenta', 'Placenta delivered within ~30 min; active management with oxytocin.', 10, 1.3],
    ].map(([t, d, cm, des], k) => ({
      t, d, pearl: k === 4 ? 'Postpartum haemorrhage causes = 4 Ts: Tone, Trauma, Tissue, Thrombin. Uterine atony is the commonest.' : k === 3 ? 'Partograph: crossing the action line signals delayed progress.' : null,
      svg: `<path d="M200 10 C320 10 330 150 290 220 C270 250 245 262 ${200 + cm * 3.5} 270 L${200 - cm * 3.5} 270 C155 262 130 250 110 220 C70 150 80 10 200 10Z" fill="#f9a8d433" stroke="#f472b6" stroke-width="5" ${k < 3 ? 'class="beat"' : ''}/>
        ${k < 4 ? `<g transform="translate(200 ${150 + des * 120})"><circle r="40" fill="#fbcfe8"/><ellipse cx="0" cy="-70" rx="40" ry="50" fill="#fbcfe8"/></g>` : `<g transform="translate(330 90)"><circle r="34" fill="#fbcfe8"/><text y="56" fill="#fbcfe8" font-size="12" text-anchor="middle">baby 👶</text></g><path d="M170 ${30 + 200} q30 30 60 0" fill="#9f1239" class="bob"/>`}
        ${k === 4 ? '<ellipse cx="200" cy="280" rx="40" ry="14" fill="#9f1239"/>' : ''}
        <text x="20" y="290" fill="#fff" font-size="14" font-weight="700">Cervix ${cm} cm</text>
        <rect x="20" y="20" width="100" height="10" rx="5" fill="#1e293b"/><rect x="20" y="20" width="${cm * 10}" height="10" rx="5" fill="#f472b6"/>`,
    })),
  },
  // ---------- SURGERY ----------
  appendicitis: {
    viewBox: '0 0 300 340', defs,
    svg: `<path d="M60 20 L240 20 L260 320 L40 320Z" fill="#e7b9a033" stroke="#e7b9a0" stroke-width="2" data-s="*"/>
      <path d="M100 20 L100 320 M200 20 L200 320 M50 120 L250 120 M45 220 L255 220" stroke="rgba(255,255,255,.12)" data-s="*"/>
      <circle cx="150" cy="170" r="6" fill="#e7b9a0" data-s="*"/>
      <circle cx="150" cy="170" r="30" fill="#f97316" opacity=".8" data-s="peri" class="beat"/>
      <circle cx="210" cy="250" r="26" fill="#ef4444" opacity=".85" data-s="rif" class="beat"/>
      <g data-s="mcb"><path d="M150 170 L245 265" stroke="#fde047" stroke-dasharray="4 4"/><circle cx="213" cy="233" r="5" fill="#fde047"/><text x="220" y="225" fill="#fde047" font-size="11">McBurney</text><text x="250" y="285" fill="#93a0bd" font-size="10">ASIS</text></g>
      <g data-s="rov"><circle cx="90" cy="250" r="16" fill="#60a5fa"/><text x="40" y="285" fill="#60a5fa" font-size="11">press LIF → pain RIF</text></g>
      <path d="M150 175 Q180 210 205 245" stroke="#fde047" stroke-width="3" fill="none" marker-end="url(#ah)" class="flow" data-s="mig"/>`,
    steps: [
      { t: 'Early: periumbilical pain', d: 'Visceral pain (T10) felt vaguely around the navel, with nausea.', on: ['peri'] },
      { t: 'Pain migrates', d: 'Over 12–24 h it moves to the right iliac fossa.', on: ['peri', 'mig', 'rif'] },
      { t: 'Localised RIF pain', d: 'Parietal peritoneum irritated: sharp, localised.', on: ['rif'], pearl: 'Alvarado score (MANTRELS) helps decide on imaging or surgery.' },
      { t: "McBurney's point", d: 'One-third of the way from ASIS to umbilicus: maximal tenderness.', on: ['rif', 'mcb'] },
      { t: "Rovsing's sign", d: 'Pressing the left iliac fossa causes right-sided pain.', on: ['rif', 'rov'] },
    ],
  },
  // ---------- ORTHO ----------
  fractureHealing: {
    viewBox: '0 0 400 200', defs,
    steps: [
      ['Haematoma (hours)', 'Bleeding forms a clot between bone ends.', 0], ['Inflammation (days)', 'Cells clear debris; granulation tissue forms.', 1],
      ['Soft callus (2–3 weeks)', 'Cartilage and fibrous tissue bridge the gap.', 2], ['Hard callus (6–12 weeks)', 'Woven bone replaces cartilage: union.', 3], ['Remodelling (months–years)', 'Woven → lamellar bone; shape restored.', 4],
    ].map(([t, d, k]) => ({
      t, d, pearl: k === 3 ? 'Smoking, diabetes, poor blood supply (scaphoid, femoral neck, distal tibia) and movement at the site delay union.' : null,
      svg: `<rect x="20" y="80" width="${k === 4 ? 360 : 165}" height="40" rx="10" fill="#efe6d2"/>${k < 4 ? '<rect x="215" y="80" width="165" height="40" rx="10" fill="#efe6d2"/>' : ''}
        ${k === 0 ? '<ellipse cx="200" cy="100" rx="36" ry="34" fill="#7f1d1d"/>' : ''}${k === 1 ? '<ellipse cx="200" cy="100" rx="34" ry="32" fill="#ec4899" opacity=".8"/>' : ''}
        ${k === 2 ? '<ellipse cx="200" cy="100" rx="42" ry="36" fill="#93c5fd" opacity=".85"/>' : ''}${k === 3 ? '<ellipse cx="200" cy="100" rx="40" ry="32" fill="#e5d5b0"/>' : ''}
        ${k === 4 ? '<ellipse cx="200" cy="100" rx="14" ry="22" fill="#e8dcc0"/>' : ''}
        <text x="200" y="170" fill="#93a0bd" font-size="12" text-anchor="middle">${['clot', 'granulation', 'cartilage callus', 'bony callus', 'remodelled'][k]}</text>`,
    })),
  },
};
