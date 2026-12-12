// Organ- and cell-level 3D models. Each builder returns a viewer model.
import { THREE, blob, tube, lathe, group, at, mat, text } from '../three3d.js';
const P = (sys, id, name, obj, dir, info, pearl, extra = {}) => ({ sys, id, name, obj, dir, info, pearl, ...extra });
const beat = (s0 = 1, a = .06, f = 7.3) => (o, t) => o.scale.setScalar(s0 * (1 + a * Math.max(0, Math.sin(t * f)) ** 6));

// ================= HEART (chambers, valves, flow) =================
export function heart3d() {
  const wall = (c) => ({ op: .5, r: .35, cc: .8, dw: false, side: THREE.DoubleSide });
  const RA = blob([.28, .3, .26], 0x4f5fbf, wall()), RV = blob([.36, .45, .3], 0x3b4bb0, { ...wall(), taper: -.4 });
  const LA = blob([.28, .26, .26], 0xc24050, wall()), LV = blob([.4, .55, .36], 0xb3202f, { ...wall(), taper: -.45 });
  at(RA, -.38, .38, .05); at(RV, -.15, -.2, .25, 0, 0, .35); at(LA, .3, .45, -.25); at(LV, .28, -.25, -.02, 0, 0, -.25);
  const valve = c => { const m = new THREE.Mesh(new THREE.TorusGeometry(.09, .02, 10, 28), mat(c, { em: c, ei: .4 })); return m; };
  const parts = [
    P('ch', 'ra', 'Right atrium', RA, [-.6, .3, .2], 'Receives deoxygenated blood from SVC, IVC and coronary sinus.', 'SA node (pacemaker) sits in the right atrium wall near the SVC.'),
    P('ch', 'rv', 'Right ventricle', RV, [-.3, -.4, .6], 'Pumps blood to the lungs via the pulmonary trunk. Thin wall, low pressure (~25 mmHg).', 'Right ventricle is the most anterior chamber: injured first in front stab wounds.'),
    P('ch', 'la', 'Left atrium', LA, [.5, .4, -.6], 'Receives oxygenated blood from 4 pulmonary veins.', 'Most posterior chamber; enlargement can compress the oesophagus.'),
    P('ch', 'lv', 'Left ventricle', LV, [.6, -.4, -.1], 'Thickest wall; pumps blood into the aorta at ~120 mmHg.', 'Forms the apex; LV hypertrophy is common in long-standing hypertension.'),
    P('val', 'tv', 'Tricuspid valve', at(valve(0xfde68a), -.3, .1, .15, 1.2, 0, .3), [-.4, 0, .5], 'Between RA and RV; 3 cusps.'),
    P('val', 'mv', 'Mitral valve', at(valve(0xfde68a), .3, .15, -.15, 1.2, 0, -.3), [.5, 0, -.3], 'Between LA and LV; 2 cusps (bicuspid).', 'Mitral stenosis: mid-diastolic rumble at the apex; usually rheumatic.'),
    P('val', 'pv', 'Pulmonary valve', at(valve(0xa5f3fc), -.05, .48, .32, 1.5), [0, .3, .5], 'Exit of RV into the pulmonary trunk.'),
    P('val', 'av', 'Aortic valve', at(valve(0xa5f3fc), .1, .38, .05, 1.3), [.2, .3, .3], 'Exit of LV into the aorta; 3 semilunar cusps.', 'Aortic stenosis: ejection systolic murmur radiating to the carotids.'),
    P('ves', 'aorta', 'Aorta', tube([[.1, .38, .05], [.1, .75, .05], [0, 1.0, -.1], [-.2, 1.0, -.3], [-.25, .6, -.4], [-.2, -.2, -.45]], .13, 0xd92d3a, { r: .3 }), [0, .5, 0], 'Carries oxygenated blood to the whole body.'),
    P('ves', 'pt', 'Pulmonary trunk', tube([[-.05, .48, .32], [0, .8, .3], [.25, .9, .1], [.6, .85, -.05]], .11, 0x3b5bdb, { r: .3 }), [0, .5, .3], 'Carries deoxygenated blood to the lungs: the only artery with deoxygenated blood (after birth).'),
    P('ves', 'svc', 'Superior vena cava', tube([[-.45, 1.1, .05], [-.42, .75, .05], [-.4, .5, .05]], .1, 0x3b5bdb, { r: .3 }), [-.3, .4, 0], 'Drains head, neck, arms.'),
    P('ves', 'ivc', 'Inferior vena cava', tube([[-.42, -.6, -.05], [-.42, -.1, 0], [-.4, .2, .05]], .11, 0x3b5bdb, { r: .3 }), [-.3, -.4, 0], 'Drains everything below the diaphragm.'),
    P('ves', 'pvn', 'Pulmonary veins', group(...[[.75, .6], [.75, .3], [.6, .7], [.6, .2]].map(([x, y]) => tube([[x, y, -.35], [x - .2, y * .8 + .1, -.3], [.35, .45, -.27]], .05, 0xd92d3a, { r: .3 }))), [.5, .2, -.4], 'Bring oxygenated blood from lungs to the left atrium.'),
  ];
  parts.slice(0, 4).forEach(p => p.anim = (o, t) => { const k = p.id[1] === 'a' ? Math.max(0, Math.sin(t * 6.3 + 1)) : Math.max(0, Math.sin(t * 6.3)); o.scale.setScalar(1 - .06 * k ** 4); });
  const flows = [
    { pts: [[-.45, 1.1, .05], [-.42, .5, .05], [-.38, .35, .1], [-.3, .1, .2], [-.15, -.3, .3], [-.05, .1, .35], [-.05, .5, .32], [0, .8, .3], [.25, .9, .1], [.6, .85, -.05]], color: 0x5b8cff, count: 60, speed: .18 },
    { pts: [[-.42, -.6, -.05], [-.4, .2, .05], [-.35, .35, .1], [-.3, .1, .2], [-.15, -.35, .25], [-.05, .1, .35], [0, .8, .3], [.6, .85, -.05]], color: 0x5b8cff, count: 50, speed: .18 },
    { pts: [[.75, .6, -.35], [.35, .45, -.27], [.3, .15, -.15], [.3, -.4, -.05], [.15, -.1, .0], [.1, .38, .05], [.1, .75, .05], [0, 1.0, -.1], [-.2, 1.0, -.3], [-.25, .6, -.4], [-.2, -.2, -.45]], color: 0xff4d5e, count: 70, speed: .18 },
  ];
  return { parts, flows, camera: [0, .3, 3.6], target: [0, .25, 0], title: 'Heart · blood path', intro: 'Blue: body → RA → RV → lungs. Red: lungs → LA → LV → aorta. Slide "Explode" to open the chambers.' };
}

// ================= EYE =================
export function eye3d() {
  const sclera = blob([1, 1, 1], 0xf1f5f9, { op: .35, dw: false, side: THREE.DoubleSide, r: .3 });
  const cut = new THREE.SphereGeometry(1.01, 48, 32, 0, Math.PI * 2, 0, Math.PI * .8); cut.rotateX(-Math.PI / 2);
  const retina = new THREE.Mesh(new THREE.SphereGeometry(.96, 48, 32, 0, Math.PI * 2, Math.PI * .25, Math.PI * .75).rotateX(Math.PI / 2), mat(0xf97373, { side: THREE.DoubleSide, op: .75, dw: false }));
  const cornea = new THREE.Mesh(new THREE.SphereGeometry(.45, 32, 16, 0, Math.PI * 2, 0, Math.PI / 3.2).rotateX(Math.PI / 2), mat(0xbae6fd, { op: .4, side: THREE.DoubleSide, cc: 1 }));
  const iris = new THREE.Mesh(new THREE.RingGeometry(.14, .42, 48), mat(0x2563eb, { side: THREE.DoubleSide }));
  const lens = blob([.33, .33, .16], 0xfef9c3, { op: .7, cc: 1, dw: false });
  const optic = tube([[0, 0, -.95], [.05, 0, -1.4], [.15, 0, -1.9]], .14, 0xfacc15);
  const macula = blob([.08, .08, .02], 0xb45309); const disc = blob([.09, .09, .02], 0xfde68a, { em: 0xfde68a, ei: .3 });
  const vit = blob([.88, .88, .8], 0x93c5fd, { op: .08, dw: false });
  const parts = [
    P('e', 'sclera', 'Sclera', sclera, [0, .6, 0], 'Tough white outer coat.', null, { solid: false }),
    P('e', 'cornea', 'Cornea', at(cornea, 0, 0, .6), [0, 0, 1], 'Clear front window: provides ~2/3 of the eye\'s focusing power.', 'Corneal reflex: CN V (sensory) → CN VII (blink).'),
    P('e', 'iris', 'Iris & pupil', at(iris, 0, 0, .78), [0, 0, .75], 'Coloured muscle ring controlling pupil size.', 'Sphincter pupillae (parasympathetic, CN III) constricts; dilator (sympathetic) dilates.'),
    P('e', 'lens', 'Lens', at(lens, 0, 0, .58), [0, 0, .45], 'Changes shape to focus (accommodation).', 'Cataract = opacity of the lens; most common cause of treatable blindness.'),
    P('e', 'vit', 'Vitreous humour', vit, [0, 0, 0], 'Clear gel filling the back of the eye.', null, { solid: false }),
    P('e', 'retina', 'Retina', retina, [0, 0, -.5], 'Light-sensing layer with rods (dim light) and cones (colour).', 'Retinal detachment: flashes, floaters, then a "curtain" over vision.'),
    P('e', 'macula', 'Macula / fovea', at(macula, .0, -.05, -.94), [0, 0, -.7], 'Centre of sharp vision; fovea has only cones.'),
    P('e', 'disc', 'Optic disc', at(disc, .28, .0, -.9, 0, .3), [.3, 0, -.7], 'Where the optic nerve leaves: the blind spot.', 'Papilloedema (swollen disc) = raised intracranial pressure.'),
    P('e', 'optic', 'Optic nerve', optic, [.3, 0, -1], 'CN II carries visual signals to the brain.'),
  ];
  const flows = [{ pts: [[0, .25, 2.4], [0, .1, .6], [0, -.02, .1], [0, -.05, -.92]], color: 0xfff7a8, count: 22, speed: .35, size: .07 }, { pts: [[0, -.25, 2.4], [0, -.1, .6], [0, .02, .1], [0, -.05, -.92]], color: 0xfff7a8, count: 22, speed: .35, size: .07 }];
  return { parts, flows, camera: [3.2, 1.1, 3.8], title: 'Eyeball', intro: 'Yellow dots = light rays focused onto the macula. Explode to separate the layers.' };
}

// ================= EAR =================
export function ear3d() {
  const pinna = lathe([[.05, 0], [.5, .1], [.55, .5], [.35, .8], [.05, .85]], 0xe7b9a0, { op: .85 }); pinna.scale.set(1, 1.3, .25);
  const canal = tube([[-1.6, 0, 0], [-1.1, .05, 0], [-.6, 0, 0]], .13, 0xe7b9a0, { op: .7 });
  const drum = new THREE.Mesh(new THREE.CircleGeometry(.18, 32), mat(0xfecdd3, { side: THREE.DoubleSide, op: .9 }));
  const ossicles = group(at(blob([.07, .12, .05], 0xf5f5f4), -.42, .07, 0), at(blob([.06, .09, .05], 0xf5f5f4), -.3, .12, 0), at(blob([.04, .05, .04], 0xf5f5f4), -.2, .05, 0));
  const coil = []; for (let i = 0; i < 80; i++) { const a = i / 80 * Math.PI * 5, r = .22 * (1 - i / 110); coil.push([Math.cos(a) * r, -.15 + i * .0015, Math.sin(a) * r]); }
  const cochlea = at(tube(coil, .045, 0xfb7185, { seg: 300 }), .25, -.15, .1, 0, 0, Math.PI / 2.5);
  const canals = group(...[0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(.17, .025, 10, 40, Math.PI * 1.6), mat(0xfda4af)); m.rotation.set(i === 0 ? Math.PI / 2 : 0, i === 1 ? Math.PI / 2 : 0, i * .4); return m; }));
  const nerve = tube([[.35, -.1, .1], [.7, 0, .1], [1.1, .1, 0]], .07, 0xfacc15);
  const tube_ = tube([[-.3, -.1, 0], [-.15, -.5, .2], [.1, -.9, .4]], .05, 0xa8a29e);
  const parts = [
    P('o', 'pinna', 'Pinna & external canal', group(at(pinna, -1.8, 0, 0, 0, Math.PI / 2), canal), [-1, 0, 0], 'Outer ear collects and funnels sound.', 'Wax and foreign bodies lodge in the external canal; avoid cotton buds.'),
    P('m', 'drum', 'Tympanic membrane', at(drum, -.58, 0, 0, 0, Math.PI / 2), [-.4, 0, .2], 'Eardrum vibrates with sound.', 'Cone of light on otoscopy: antero-inferior quadrant.'),
    P('m', 'oss', 'Ossicles', ossicles, [0, .5, .3], 'Malleus, incus, stapes: amplify vibration ~20× onto the oval window.', 'Otosclerosis fixes the stapes → conductive deafness.'),
    P('m', 'eust', 'Eustachian tube', tube_, [0, -.5, .3], 'Equalises middle-ear pressure with the nasopharynx.', 'Shorter and more horizontal in children → more otitis media.'),
    P('i', 'coch', 'Cochlea', cochlea, [.4, -.4, .3], 'Snail-shaped hearing organ: 2.5 turns; hair cells turn vibration into nerve signals.', 'High pitch is sensed at the base, low pitch at the apex.'),
    P('i', 'scc', 'Semicircular canals', at(canals, .15, .3, -.05), [.3, .6, -.3], 'Three canals at right angles detect head rotation (balance).', 'BPPV: loose otoconia in the posterior canal → positional vertigo (Dix–Hallpike test).'),
    P('i', 'cn8', 'Vestibulocochlear nerve', nerve, [.6, 0, 0], 'CN VIII: hearing + balance to the brainstem.'),
  ];
  const flows = [{ pts: [[-2.6, 0, 0], [-1.6, 0, 0], [-.6, 0, 0], [-.42, .07, 0], [-.2, .05, 0], [.25, -.15, .1], [.7, 0, .1], [1.1, .1, 0]], color: 0x7dd3fc, count: 40, speed: .25, size: .08 }];
  return { parts, flows, camera: [-1.1, 1.3, 5.6], target: [-.8, 0, 0], title: 'Ear · sound pathway', intro: 'Blue dots = sound travelling outer → middle → inner ear → nerve.' };
}

// ================= KIDNEY & NEPHRON =================
export function kidney3d() {
  const cortex = blob([.6, 1, .4], 0x9f3a48, { op: .45, dw: false, bend: -.25, r: .3 });
  const med = group(...[-.55, -.2, .15, .5].map(y => at(blob([.18, .14, .12], 0x7f1d2d, { taper: .6 }), .05, y, 0, 0, 0, -Math.PI / 2)));
  const pelvis = blob([.18, .3, .12], 0xfde68a, { op: .9 }); at(pelvis, .38, -.05, 0);
  const ureter = tube([[.45, -.2, 0], [.55, -.7, 0], [.5, -1.5, 0]], .06, 0xfde68a);
  const art = tube([[1.3, .15, .05], [.7, .12, .05], [.35, .1, .05]], .08, 0xd92d3a);
  const vein = tube([[.35, -.05, .1], [.7, -.02, .12], [1.3, 0, .12]], .09, 0x3b5bdb);
  const parts = [
    P('k', 'cortex', 'Renal cortex', cortex, [-.5, 0, 0], 'Outer layer holding glomeruli.', null, { solid: false }),
    P('k', 'med', 'Medullary pyramids', med, [-.2, 0, .4], 'Loops of Henle and collecting ducts concentrate urine.'),
    P('k', 'pelvis', 'Renal pelvis', pelvis, [.3, 0, .3], 'Funnel collecting urine from calyces.', 'Staghorn calculus fills the pelvis and calyces (often struvite, Proteus).'),
    P('k', 'ureter', 'Ureter', ureter, [.3, -.5, 0], 'Carries urine to the bladder.'),
    P('v', 'ra', 'Renal artery', art, [.5, .3, 0], 'Kidneys get ~20–25% of cardiac output.', 'Renal artery stenosis → secondary hypertension; ACE inhibitors may worsen renal function.'),
    P('v', 'rv', 'Renal vein', vein, [.5, -.3, 0], 'Returns filtered blood to the IVC.'),
  ];
  const flows = [{ pts: [[1.3, .15, .05], [.35, .1, .05], [-.2, .5, 0], [-.4, .1, 0], [-.2, -.4, 0], [.35, -.05, .1], [1.3, 0, .12]], color: 0xff6b78, count: 40, speed: .2 },
    { pts: [[-.2, .3, 0], [.1, .1, 0], [.38, -.05, 0], [.5, -.7, 0], [.5, -1.5, 0]], color: 0xfde047, count: 26, speed: .2 }];
  return { parts, flows, camera: [0, 0, 3.4], title: 'Kidney', intro: 'Red = blood in and out. Yellow = urine leaving through the ureter.' };
}

export function nephron3d() {
  const glom = group(); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .12; glom.add(at(blob([.05, .05, .05], 0xd92d3a, { seg: 12 }), Math.cos(a) * r * (1 + (i % 3) * .3), Math.sin(i) * .12, Math.sin(a) * r)); }
  const bow = new THREE.Mesh(new THREE.SphereGeometry(.3, 32, 24, 0, Math.PI * 2, 0, Math.PI * .8), mat(0xfbcfe8, { op: .35, side: THREE.DoubleSide, dw: false })); bow.rotation.x = Math.PI;
  const pct = tube([[0, -.3, 0], [.3, -.4, .1], [.5, -.2, -.1], [.7, -.4, .1], [.8, -.2, 0], [.9, -.5, 0]], .07, 0xf59e0b);
  const loop = tube([[.9, -.5, 0], [.9, -1.8, 0], [1.0, -2.0, 0], [1.15, -1.8, 0], [1.15, -.5, 0]], .05, 0x22d3ee);
  const dct = tube([[1.15, -.5, 0], [1.0, -.2, .15], [.7, 0, .1], [1.0, .2, -.1], [1.4, .1, 0]], .06, 0x34d399);
  const cd = tube([[1.4, .5, 0], [1.4, .1, 0], [1.45, -2.4, 0]], .09, 0xa78bfa);
  const parts = [
    P('n', 'glom', 'Glomerulus', glom, [-.4, .3, 0], 'Capillary knot that filters plasma (~180 L/day, GFR ~125 mL/min).', 'Nephritic: haematuria, hypertension. Nephrotic: proteinuria > 3.5 g/day, oedema.'),
    P('n', 'bow', "Bowman's capsule", bow, [-.4, .5, .3], 'Cup that collects the filtrate.', null, { solid: false }),
    P('n', 'pct', 'Proximal convoluted tubule', pct, [0, .2, .4], 'Reabsorbs ~65% of Na⁺ and water, all glucose and amino acids.', 'Glucose appears in urine when blood glucose exceeds ~180 mg/dL (renal threshold).'),
    P('n', 'loop', 'Loop of Henle', loop, [0, -.5, .4], 'Countercurrent multiplier: makes the medulla salty to concentrate urine.', 'Loop diuretics (furosemide) block NKCC2 in the thick ascending limb.'),
    P('n', 'dct', 'Distal convoluted tubule', dct, [.3, .4, .3], 'Fine-tunes Na⁺, Ca²⁺; thiazides act here.'),
    P('n', 'cd', 'Collecting duct', cd, [.5, 0, 0], 'ADH inserts aquaporins here to save water.', 'No ADH effect = diabetes insipidus: large volumes of dilute urine.'),
  ];
  const flows = [{ pts: [[0, -.15, 0], [0, -.3, 0], [.3, -.4, .1], [.5, -.2, -.1], [.7, -.4, .1], [.8, -.2, 0], [.9, -.5, 0], [.9, -1.8, 0], [1.0, -2.0, 0], [1.15, -1.8, 0], [1.15, -.5, 0], [1.0, -.2, .15], [.7, 0, .1], [1.0, .2, -.1], [1.4, .1, 0], [1.45, -2.4, 0]], color: 0xfde047, count: 70, speed: .08, size: .06 },
    { pts: [[-.8, .5, 0], [-.2, .2, 0], [0, 0, 0], [-.2, -.15, 0], [-.8, -.3, 0]], color: 0xff4d5e, count: 20, speed: .25 }];
  return { parts, flows, camera: [.4, -.6, 4], target: [.6, -.8, 0], title: 'Nephron', intro: 'Yellow = filtrate becoming urine as it flows through each segment.' };
}

// ================= BRAIN (lobes) =================
export function brain3d() {
  const lobe = (c, r, p, seed) => at(blob(r, c, { noise: .05, seed, r: .6, seg: 128, gyri: .06, gf: 14 }), ...p);
  const parts = [];
  [1, -1].forEach(s => {
    const L = s > 0 ? 'Left' : 'Right';
    parts.push(P('l', 'fr' + s, L + ' frontal lobe', lobe(0x60a5fa, [.38, .42, .55], [s * .34, .2, .45], 1 + s), [s * .3, .2, .6], 'Planning, personality, voluntary movement (motor cortex), speech output (Broca, left).', 'Frontal lobe damage: disinhibition, personality change (Phineas Gage).'));
    parts.push(P('l', 'pa' + s, L + ' parietal lobe', lobe(0x34d399, [.36, .36, .42], [s * .36, .42, -.28], 3 + s), [s * .3, .5, -.2], 'Touch and body sense (somatosensory cortex), spatial awareness.', 'Right parietal lesion → neglect of the left side of space.'));
    parts.push(P('l', 'te' + s, L + ' temporal lobe', lobe(0xfbbf24, [.26, .22, .55], [s * .52, -.18, .05], 5 + s), [s * .6, -.2, 0], 'Hearing, memory (hippocampus), language comprehension (Wernicke, left).', 'Temporal lobe seizures: déjà vu, smell auras, automatisms.'));
    parts.push(P('l', 'oc' + s, L + ' occipital lobe', lobe(0xf472b6, [.3, .3, .3], [s * .27, .15, -.85], 7 + s), [s * .2, .1, -.6], 'Vision: primary visual cortex.', 'Occipital stroke (PCA) → contralateral homonymous hemianopia with macular sparing.'));
  });
  parts.push(P('l', 'cb', 'Cerebellum', at(blob([.5, .25, .3], 0xa78bfa, { noise: .03, seed: 9, seg: 128, gyri: .05, gf: 30 }), 0, -.38, -.75), [0, -.4, -.6], 'Balance and coordination.', 'Cerebellar signs (DANISH): dysdiadochokinesia, ataxia, nystagmus, intention tremor, slurred speech, hypotonia.'));
  parts.push(P('l', 'bs', 'Brainstem', tube([[0, .05, -.25], [0, -.3, -.35], [0, -.8, -.45]], .13, 0xfb923c, { taper: .3 }), [0, -.6, 0], 'Midbrain, pons, medulla: breathing, heart rate, consciousness; nuclei of CN III–XII.'));
  return { parts, camera: [3.1, 1.5, 3.4], target: [0, 0, -.15], title: 'Brain lobes', intro: 'Each colour is a lobe. Explode to separate the hemispheres and lobes.' };
}

// ================= NEURON with travelling impulse =================
export function neuron3d() {
  const soma = blob([.35, .3, .3], 0xa78bfa, { noise: .08 });
  const nucleus = blob([.12, .12, .12], 0x4c1d95);
  const dend = group(); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; dend.add(tube([[0, 0, 0], [Math.cos(a) * .5, Math.sin(a) * .5, Math.sin(i) * .2], [Math.cos(a + .3) * .9 - .2, Math.sin(a + .3) * .9, Math.cos(i) * .3]], .04, 0xc4b5fd, { taper: .8 })); }
  const axonPts = [[.3, 0, 0], [1, .05, 0], [2, -.05, 0], [3, .05, 0], [3.8, 0, 0]];
  const axon = tube(axonPts, .05, 0xc4b5fd);
  const myelin = group(); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(.12, .35, 6, 16), mat(0xf8fafc, { op: .9 })); m.rotation.z = Math.PI / 2; m.position.set(.75 + i * .5, 0, 0); myelin.add(m); }
  const term = group(); for (let i = 0; i < 4; i++) term.add(tube([[3.8, 0, 0], [4.1, (i - 1.5) * .15, 0], [4.3, (i - 1.5) * .25, .05]], .03, 0xc4b5fd));
  const parts = [
    P('n', 'dend', 'Dendrites', dend, [-.5, 0, 0], 'Receive signals from other neurons.'),
    P('n', 'soma', 'Cell body (soma)', group(soma, nucleus), [-.2, .3, 0], 'Contains nucleus and Nissl bodies (rough ER).'),
    P('n', 'axon', 'Axon', axon, [0, -.3, 0], 'Carries the action potential away from the soma.'),
    P('n', 'mye', 'Myelin sheath', myelin, [0, .5, 0], 'Insulation by Schwann cells (PNS) or oligodendrocytes (CNS); gaps = nodes of Ranvier.', 'Saltatory conduction: impulse jumps node to node, up to 120 m/s. Lost in multiple sclerosis (CNS) and Guillain–Barré (PNS).'),
    P('n', 'term', 'Axon terminals', term, [.5, 0, 0], 'Release neurotransmitter into the synapse.'),
  ];
  const flows = [{ pts: [[-.6, .4, 0], [0, 0, 0], ...axonPts, [4.3, 0, 0]], color: 0xfde047, count: 6, speed: .25, size: .22 }];
  return { parts, flows, camera: [1.8, .6, 4.2], target: [1.8, 0, 0], title: 'Neuron', intro: 'Yellow flashes = action potentials racing down the axon.' };
}

// ================= CELL =================
export function cell3d() {
  const mem = blob([1.6, 1.2, 1.3], 0x93c5fd, { op: .18, dw: false, noise: .03, side: THREE.DoubleSide });
  const nuc = group(blob([.5, .5, .5], 0x6d28d9, { op: .8, dw: false }), at(blob([.17, .17, .17], 0x2e1065), .1, .1, .1));
  const mito = () => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(.1, .3, 6, 16), mat(0xf97316)); return m; };
  const mitos = group(at(mito(), .9, .3, .2, 0, 0, 1), at(mito(), -.8, -.4, .3, .5, 0, .2), at(mito(), .5, -.7, -.3, 1, .3), at(mito(), -.6, .6, -.4, 0, 1, 1.4));
  const er = group(); for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.65 + i * .09, .025, 8, 40, Math.PI * 1.1), mat(0x22d3ee)); t.rotation.set(0, 0, 2.4); er.add(t); for (let k = 0; k < 14; k++) { const a = 2.4 + k / 14 * Math.PI * 1.1; er.add(at(blob([.018, .018, .018], 0x0e7490, { seg: 8 }), Math.cos(a) * (.67 + i * .09), Math.sin(a) * (.67 + i * .09), .03)); } }
  const golgi = group(); for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.25 - i * .02, .035, 8, 30, Math.PI * .9), mat(0xfacc15)); t.position.set(.95, -.2 + i * .08, -.4); t.rotation.z = -1; golgi.add(t); }
  const lyso = group(at(blob([.08, .08, .08], 0x22c55e), -1, .1, .5), at(blob([.07, .07, .07], 0x22c55e), .2, .8, .5), at(blob([.06, .06, .06], 0x22c55e), -.3, -.85, -.2));
  const parts = [
    P('c', 'mem', 'Cell membrane', mem, [0, 0, .6], 'Phospholipid bilayer controlling entry and exit.', null, { solid: false }),
    P('c', 'nuc', 'Nucleus', nuc, [0, .4, 0], 'Holds DNA; nucleolus makes ribosomes.', 'Pyknosis, karyorrhexis, karyolysis = nuclear signs of necrosis.'),
    P('c', 'mito', 'Mitochondria', mitos, [.4, 0, .3], 'Make ATP by oxidative phosphorylation; own maternal DNA.', 'Mitochondrial diseases are inherited only from the mother.'),
    P('c', 'er', 'Rough ER', at(er, 0, 0, 0), [-.5, .3, -.3], 'Studded with ribosomes; makes secreted and membrane proteins.'),
    P('c', 'golgi', 'Golgi apparatus', golgi, [.6, -.3, -.4], 'Modifies, packs and ships proteins.', 'I-cell disease: Golgi fails to tag lysosomal enzymes with mannose-6-phosphate.'),
    P('c', 'lyso', 'Lysosomes', lyso, [-.3, -.3, .5], 'Bags of digestive enzymes (acid pH).', 'Lysosomal storage diseases: Gaucher, Tay–Sachs, Niemann–Pick.'),
  ];
  parts[2].anim = (o, t) => o.rotation.y = t * .3;
  return { parts, camera: [0, .5, 4.2], title: 'Animal cell', intro: 'Tap organelles. Explode to pull them apart.' };
}

// ================= MICROBES =================
export function bacterium3d() {
  const wall = new THREE.Mesh(new THREE.CapsuleGeometry(.5, 1.6, 12, 32), mat(0x7c3aed, { op: .45, dw: false, side: THREE.DoubleSide }));
  const mem = new THREE.Mesh(new THREE.CapsuleGeometry(.44, 1.5, 12, 32), mat(0xf472b6, { op: .3, dw: false, side: THREE.DoubleSide }));
  [wall, mem].forEach(m => m.rotation.z = Math.PI / 2);
  const dnaPts = []; for (let i = 0; i < 90; i++) { const a = i * .7; dnaPts.push([Math.sin(i * .19) * .6, Math.cos(a) * .18, Math.sin(a) * .18]); }
  const nucleoid = tube(dnaPts, .02, 0xfacc15, { seg: 400, rs: 6 });
  const plasmid = new THREE.Mesh(new THREE.TorusGeometry(.09, .015, 8, 24), mat(0x22d3ee)); plasmid.position.set(.6, .2, .1);
  const ribo = group(); for (let i = 0; i < 40; i++) ribo.add(at(blob([.025, .025, .025], 0x94a3b8, { seg: 8 }), (Math.random() - .5) * 1.8, (Math.random() - .5) * .6, (Math.random() - .5) * .6));
  const flag = tube(Array.from({ length: 30 }, (_, i) => [1.0 + i * .08, Math.sin(i * .6) * .12, Math.cos(i * .6) * .12]), .02, 0xe2e8f0, { seg: 200 });
  const pili = group(); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, x = (i % 6 - 2.5) * .3; pili.add(tube([[x, Math.cos(a) * .5, Math.sin(a) * .5], [x, Math.cos(a) * .7, Math.sin(a) * .7]], .008, 0xcbd5e1)); }
  const parts = [
    P('b', 'wall', 'Cell wall (peptidoglycan)', wall, [0, .5, 0], 'Thick in Gram-positive (stains purple), thin + outer membrane in Gram-negative (pink).', 'Penicillins block peptidoglycan cross-linking (transpeptidase / PBPs).', { solid: false }),
    P('b', 'mem', 'Cell membrane', mem, [0, .3, .3], 'Bacteria have no mitochondria: respiration happens at this membrane.', null, { solid: false }),
    P('b', 'nuc', 'Nucleoid (DNA)', nucleoid, [0, 0, .5], 'Single circular chromosome, no nuclear membrane.'),
    P('b', 'plas', 'Plasmid', plasmid, [.4, .4, .4], 'Small extra DNA ring; often carries antibiotic-resistance genes.', 'Shared between bacteria by conjugation through sex pili.'),
    P('b', 'ribo', '70S ribosomes', ribo, [0, -.4, .4], 'Protein factories (30S + 50S).', 'Targets: aminoglycosides & tetracyclines (30S); macrolides, chloramphenicol, linezolid (50S).'),
    P('b', 'flag', 'Flagellum', flag, [.6, 0, 0], 'Whip-like tail for movement (H antigen).'),
    P('b', 'pili', 'Pili / fimbriae', pili, [0, .5, -.3], 'Hair-like adhesins for sticking to host cells.', 'E. coli P-fimbriae cling to urinary tract cells → UTI.'),
  ];
  parts[5].anim = (o, t) => o.rotation.x = t * 6;
  return { parts, camera: [0, .8, 3.2], target: [.3, 0, 0], title: 'Bacterium (bacillus)', intro: 'Tap structures; each is a drug target or virulence factor.' };
}

export function virus3d() {
  const capsid = new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 1), mat(0x22d3ee, { flat: true, op: .6, dw: false }));
  const env = blob([1, 1, 1], 0xf472b6, { op: .22, dw: false, side: THREE.DoubleSide });
  const spikes = group(); const ico = new THREE.IcosahedronGeometry(1, 2).attributes.position;
  const seen = new Set();
  for (let i = 0; i < ico.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(ico, i).normalize(); const k = v.toArray().map(x => x.toFixed(2)).join(); if (seen.has(k)) continue; seen.add(k);
    const s = group(tube([[0, 0, 0], [0, .22, 0]], .02, 0xf59e0b), at(blob([.06, .05, .06], 0xf97316), 0, .25, 0)); s.position.copy(v); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); spikes.add(s); }
  const rnaPts = []; for (let i = 0; i < 120; i++) { const a = i * .5; rnaPts.push([Math.sin(a) * .45 * Math.sin(i * .05), Math.cos(a * .7) * .45, Math.sin(i * .08) * .45]); }
  const parts = [
    P('v', 'env', 'Lipid envelope', env, [0, 0, .8], 'Stolen host membrane; makes the virus sensitive to soap and alcohol.', null, { solid: false }),
    P('v', 'spk', 'Spike glycoproteins', spikes, [0, .6, 0], 'Bind host receptors to enter cells; main antibody / vaccine target.', 'Influenza: haemagglutinin (H) and neuraminidase (N) spikes; oseltamivir blocks N.'),
    P('v', 'cap', 'Capsid', capsid, [0, -.4, 0], 'Protein shell made of capsomeres.'),
    P('v', 'gen', 'Genome (RNA/DNA)', tube(rnaPts, .025, 0xfacc15, { seg: 500, rs: 6 }), [0, 0, -.6], 'Either DNA or RNA, never both.'),
  ];
  parts[1].anim = (o, t) => o.rotation.y = t * .2;
  return { parts, camera: [0, .4, 3.6], title: 'Enveloped virus', intro: 'Explode to peel envelope, capsid and genome apart.' };
}

// ================= DNA =================
export function dna3d() {
  const g = new THREE.Group(), pairs = new THREE.Group();
  const A = [], B = [];
  for (let i = 0; i <= 60; i++) { const a = i * .35, y = i * .07 - 2.1; A.push([Math.cos(a) * .5, y, Math.sin(a) * .5]); B.push([Math.cos(a + Math.PI) * .5, y, Math.sin(a + Math.PI) * .5]); }
  const colors = [0xef4444, 0x22c55e, 0x3b82f6, 0xfacc15];
  for (let i = 0; i < 60; i += 2) { const k = i % 8 / 2 | 0; const a = A[i], b = B[i]; const m = [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2];
    pairs.add(tube([a, m], .04, colors[k]), tube([m, b], .04, colors[(k ^ 1)])); }
  const parts = [
    P('d', 's1', "Sugar-phosphate backbone (5'→3')", tube(A, .06, 0x94a3b8, { seg: 300 }), [-.5, 0, 0], 'Deoxyribose + phosphate chain.'),
    P('d', 's2', "Antiparallel strand (3'→5')", tube(B, .06, 0xcbd5e1, { seg: 300 }), [.5, 0, 0], 'Runs in the opposite direction.'),
    P('d', 'bp', 'Base pairs', pairs, [0, 0, .6], 'A=T (2 H-bonds), G≡C (3 H-bonds). Red/green = A–T, blue/yellow = G–C.', "Chargaff's rule: A = T and G = C in double-stranded DNA."),
  ];
  return { parts, camera: [0, 0, 5], tick: (t, r) => r.rotation.y = t * .4, title: 'DNA double helix', intro: '10.5 base pairs per turn. Explode to unzip the strands.' };
}

// ================= ANTIBODY =================
export function antibody3d() {
  const heavy = c => group(tube([[0, -1.2, 0], [0, 0, 0], [.7, .9, 0], [1.1, 1.5, 0]], .13, c));
  const H1 = heavy(0x3b82f6), H2 = heavy(0x3b82f6); H2.scale.x = -1;
  const L1 = tube([[.45, .3, .2], [.95, 1.0, .2], [1.35, 1.55, .2]], .1, 0x22c55e), L2 = tube([[-.45, .3, .2], [-.95, 1.0, .2], [-1.35, 1.55, .2]], .1, 0x22c55e);
  const ag1 = at(blob([.25, .25, .25], 0xfacc15, { noise: .15 }), 1.35, 1.95, .1), ag2 = at(blob([.25, .25, .25], 0xfacc15, { noise: .15 }), -1.35, 1.95, .1);
  const parts = [
    P('a', 'h', 'Heavy chains (×2)', group(H1, H2), [0, -.3, -.3], 'Determine the class: IgG, IgA, IgM, IgE, IgD.'),
    P('a', 'l', 'Light chains (×2)', group(L1, L2), [0, 0, .5], 'Kappa or lambda.', 'Bence-Jones proteins (free light chains) in urine → multiple myeloma.'),
    P('a', 'fab', 'Fab (antigen-binding tips)', group(ag1, ag2), [0, .6, 0], 'Variable regions bind a specific antigen (yellow).'),
    P('a', 'fc', 'Fc region (stem)', at(blob([.2, .5, .2], 0x6366f1, { op: .6 }), 0, -.7, 0), [0, -.6, 0], 'Binds complement and Fc receptors on phagocytes.', 'Only IgG crosses the placenta (via FcRn).'),
  ];
  return { parts, camera: [0, .3, 5], title: 'Antibody (IgG)', intro: 'Y-shaped: 2 heavy + 2 light chains held by disulphide bonds.' };
}

// ================= ALVEOLUS (gas exchange) =================
export function alveoli3d() {
  const sacs = group(); const pos = [[0, 0, 0], [.55, .2, 0], [-.5, .25, .1], [.1, .55, .2], [.3, -.45, .1], [-.35, -.4, -.1], [.0, .1, .5]];
  pos.forEach((p, i) => sacs.add(at(blob([.3, .3, .3], 0xf9a8d4, { op: .55, dw: false, noise: .05, seed: i }), ...p)));
  const bron = tube([[0, 1.8, 0], [0, 1.1, 0], [0, .45, .1]], .12, 0xf0abfc);
  const capA = tube([[-1.6, -.8, .5], [-.6, -.2, .45], [0, .25, .42], [.6, .1, .4], [1.6, .7, .35]], .05, 0x3b5bdb);
  const capV = tube([[1.6, .7, .35], [1.7, .4, -.4], [.6, -.1, -.35], [-.6, .2, -.35], [-1.6, -.6, -.4]], .05, 0xd92d3a);
  const parts = [
    P('r', 'br', 'Respiratory bronchiole', bron, [0, .6, 0], 'Last airway before the alveolar sacs.'),
    P('r', 'alv', 'Alveolar sacs', sacs, [0, 0, .4], 'Thin walls (type I cells) for gas exchange; type II cells make surfactant.', 'Preterm babies lack surfactant → respiratory distress syndrome; steroids to the mother speed lung maturity.'),
    P('r', 'cap1', 'Capillary in (deoxygenated)', capA, [-.4, -.3, .3], 'Blood arrives low in O₂ and high in CO₂.'),
    P('r', 'cap2', 'Capillary out (oxygenated)', capV, [.4, .3, -.3], 'Leaves with O₂ ~100 mmHg.'),
  ];
  const flows = [
    { pts: [[0, 1.8, 0], [0, .45, .1], [0, 0, .1], [.0, .25, .42]], color: 0x7dd3fc, count: 14, speed: .3, size: .09 },
    { pts: [[-1.6, -.8, .5], [-.6, -.2, .45], [0, .25, .42], [.6, .1, .4], [1.6, .7, .35]], color: 0x7aa2ff, count: 25, speed: .15 },
    { pts: [[1.6, .7, .35], [1.7, .4, -.4], [.6, -.1, -.35], [-.6, .2, -.35], [-1.6, -.6, -.4]], color: 0xff4d5e, count: 25, speed: .15 },
  ];
  sacs.userData = {};
  parts[1].anim = (o, t) => o.scale.setScalar(1 + .06 * Math.sin(t * 1.4));
  return { parts, flows, camera: [0, .4, 4], title: 'Alveoli · gas exchange', intro: 'Light blue = air in. Blue blood picks up O₂ and leaves red.' };
}

// ================= SKIN LAYERS =================
export function skin3d() {
  const slab = (c, y, hgt, op = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(2.4, hgt, 1.6), mat(c, { op, dw: op >= 1 })); m.position.y = y; return m; };
  const hairs = group(); for (let i = 0; i < 5; i++) { const x = -1 + i * .5; hairs.add(tube([[x, -.6, .2], [x + .05, .2, .2], [x + .15, 1.0, .2]], .025, 0x3f2a1d), at(blob([.08, .12, .08], 0xc084fc), x, -.62, .2)); }
  const sweat = group(); for (let i = 0; i < 3; i++) { const x = -.75 + i * .6; const coil = []; for (let k = 0; k < 30; k++) coil.push([x + Math.cos(k) * .07, -.95 + Math.sin(k) * .05, -.3 + k * .002]); sweat.add(tube(coil.concat([[x, -.2, -.3], [x, .42, -.3]]), .018, 0x67e8f9, { seg: 120 })); }
  const vessels = group(tube([[-1.2, -.35, -.5], [0, -.3, -.5], [1.2, -.35, -.5]], .04, 0xd92d3a), tube([[-1.2, -.45, -.6], [0, -.42, -.6], [1.2, -.45, -.6]], .04, 0x3b5bdb));
  const parts = [
    P('s', 'epi', 'Epidermis', slab(0xf3c9a8, .3, .2), [0, .8, 0], 'Outer layer of keratinocytes; no blood vessels. Melanocytes give colour.', 'Layers (deep→surface): basale, spinosum, granulosum, lucidum (palms/soles), corneum.'),
    P('s', 'der', 'Dermis', slab(0xe9a2a0, -.25, .9, .75), [0, .2, 0], 'Collagen, vessels, nerves, glands and hair follicles.'),
    P('s', 'hyp', 'Subcutaneous fat', slab(0xfde68a, -1.05, .7), [0, -.6, 0], 'Insulation and energy store.', 'Burn depth: superficial (epidermis), partial (into dermis), full thickness (through dermis, painless).'),
    P('s', 'hair', 'Hair follicles', hairs, [0, .3, .5], 'Hair with sebaceous gland.'),
    P('s', 'sw', 'Sweat glands', sweat, [0, -.2, -.4], 'Eccrine glands cool the body; sympathetic but cholinergic.'),
    P('s', 'ves', 'Dermal vessels', vessels, [0, -.3, -.6], 'Dilate to lose heat, constrict to save it.'),
  ];
  return { parts, camera: [2.2, 1.2, 3.4], title: 'Skin layers', intro: 'Explode to separate epidermis, dermis and fat.' };
}

// ================= PREGNANCY =================
export function uterus3d() {
  const ut = blob([.9, 1.15, .8], 0xf9a8d4, { op: .35, dw: false, taper: -.25, side: THREE.DoubleSide });
  const fetus = group(at(blob([.28, .3, .28], 0xfbcfe8), 0, -.55, .05), at(blob([.32, .42, .3], 0xfbcfe8, { bend: .5 }), .05, -.05, .1), at(blob([.1, .25, .1], 0xfbcfe8), .25, .2, .25, 0, 0, .8), at(blob([.1, .28, .1], 0xfbcfe8), -.2, .25, .3, .6, 0, -.6));
  fetus.rotation.z = .3;
  const plac = blob([.42, .12, .34], 0x9f1239, { noise: .1 }); at(plac, .05, .62, -.25, .35);
  const cord = tube([[.05, .55, -.15], [.35, .45, .1], [.15, .25, .3], [.05, .05, .2]], .05, 0xe0e7ff);
  const cervix = tube([[0, -1.1, 0], [0, -1.4, 0], [0, -1.6, 0]], .15, 0xf472b6);
  const ov = s => group(at(blob([.13, .08, .1], 0xfde68a), s * 1.6, .6, 0), tube([[s * .85, .7, 0], [s * 1.3, .85, 0], [s * 1.6, .75, 0]], .04, 0xf9a8d4));
  const parts = [
    P('u', 'ut', 'Uterus', ut, [0, 0, .6], 'Muscular womb (myometrium) lined by endometrium.', 'Fundal height in cm ≈ weeks of gestation (20–36 wk).', { solid: false }),
    P('u', 'fet', 'Fetus', fetus, [0, -.2, .3], 'Normal lie: longitudinal, cephalic (head down).'),
    P('u', 'pl', 'Placenta', plac, [0, .6, -.3], 'Exchange organ; makes hCG, hPL, progesterone.', 'Painless bright red bleeding in late pregnancy → think placenta praevia; do not do a vaginal exam.'),
    P('u', 'cord', 'Umbilical cord', cord, [.3, 0, .3], '2 arteries (deoxygenated) + 1 vein (oxygenated).', 'Single umbilical artery is linked to fetal anomalies.'),
    P('u', 'cx', 'Cervix', cervix, [0, -.5, 0], 'Dilates 0→10 cm in labour.'),
    P('u', 'adn', 'Tubes & ovaries', group(ov(1), ov(-1)), [0, .4, -.4], 'Fertilisation happens in the ampulla of the fallopian tube.', 'Ectopic pregnancy: most often in the ampulla; amenorrhoea + pain + bleeding.'),
  ];
  parts[1].anim = (o, t) => o.rotation.y = Math.sin(t * .8) * .15;
  const flows = [{ pts: [[.05, .55, -.15], [.35, .45, .1], [.15, .25, .3], [.05, .05, .2]], color: 0xff6b78, count: 16, speed: .3 }];
  return { parts, flows, camera: [2.4, .4, 5], title: 'Pregnant uterus', intro: 'Red dots: oxygenated blood flowing to the fetus through the umbilical vein.' };
}

// ================= BONE (long bone) =================
export function longbone3d() {
  const cortex = lathe([[.22, -2], [.4, -1.8], [.42, -1.5], [.2, -1.1], [.18, 0], [.2, 1.1], [.42, 1.5], [.4, 1.8], [.22, 2]], 0xf5f0e1, { op: .55, dw: false });
  const marrow = tube([[0, -1.1, 0], [0, 1.1, 0]], .11, 0xdc2626);
  const spongy = group(at(blob([.36, .3, .36], 0xfca5a5, { op: .8, noise: .1 }), 0, 1.6, 0), at(blob([.36, .3, .36], 0xfca5a5, { op: .8, noise: .1 }), 0, -1.6, 0));
  const plate = group(at(new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .03, 32), mat(0x38bdf8, { em: 0x0ea5e9, ei: .4 })), 0, 1.3, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .03, 32), mat(0x38bdf8, { em: 0x0ea5e9, ei: .4 })), 0, -1.3, 0));
  const peri = lathe([[.21, -1.2], [.21, 1.2]], 0xfef3c7, { op: .3, dw: false });
  const parts = [
    P('b', 'cort', 'Compact (cortical) bone', cortex, [.6, 0, 0], 'Dense outer shell made of osteons (Haversian systems).', null, { solid: false }),
    P('b', 'mar', 'Medullary cavity & marrow', marrow, [0, 0, .5], 'Red marrow makes blood cells; becomes yellow (fat) in adult long bones.'),
    P('b', 'spon', 'Spongy bone (epiphysis)', spongy, [0, .3, -.5], 'Trabecular bone at the ends; holds red marrow.'),
    P('b', 'plate', 'Growth plates', plate, [-.5, 0, 0], 'Epiphyseal plates: lengthen bone until puberty ends.', 'Salter–Harris classification grades fractures through the growth plate (I–V).'),
    P('b', 'peri', 'Periosteum', peri, [0, 0, -.5], 'Outer membrane with nerves: why fractures hurt; source of healing callus.', null, { solid: false }),
  ];
  return { parts, camera: [2, .5, 4.5], title: 'Long bone', intro: 'Explode to see the layers inside.' };
}

// ================= TOOTH-free extras: SYNAPSE =================
export function synapse3d() {
  const pre = blob([.9, .7, .7], 0xa78bfa, { op: .5, dw: false, taper: .3 }); at(pre, 0, .9, 0);
  const post = new THREE.Mesh(new THREE.BoxGeometry(2.4, .4, 1.4), mat(0x60a5fa, { op: .7 })); post.position.y = -.5;
  const ves = group(); for (let i = 0; i < 10; i++) ves.add(at(blob([.1, .1, .1], 0xfde047, { op: .9 }), (Math.random() - .5) * 1, .6 + Math.random() * .5, (Math.random() - .5) * .7));
  const rec = group(); for (let i = 0; i < 8; i++) rec.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, .18, 12), mat(0x22c55e)), -.8 + i * .23, -.22, (i % 2 - .5) * .3));
  const parts = [
    P('s', 'pre', 'Presynaptic terminal', pre, [0, .6, 0], 'Ca²⁺ entry triggers vesicle release.', 'Botulinum toxin blocks ACh release → flaccid paralysis.'),
    P('s', 'ves', 'Synaptic vesicles', ves, [0, .3, .5], 'Packets of neurotransmitter.'),
    P('s', 'rec', 'Receptors', rec, [0, -.3, .5], 'Bind transmitter and open ion channels.', 'Myasthenia gravis: antibodies against nicotinic ACh receptors → fatigable weakness.'),
    P('s', 'post', 'Postsynaptic membrane', post, [0, -.6, 0], 'Depolarises if enough receptors fire.'),
  ];
  const flows = [{ pts: [[0, .45, 0], [0, .05, 0], [0, -.2, 0]], color: 0xfde047, count: 10, speed: .5, size: .07 }, { pts: [[.4, .45, .2], [.3, .05, .1], [.35, -.2, .1]], color: 0xfde047, count: 10, speed: .45, size: .07 }];
  return { parts, flows, camera: [0, .4, 3.6], title: 'Chemical synapse', intro: 'Yellow dots = neurotransmitter crossing the 20 nm cleft.' };
}
