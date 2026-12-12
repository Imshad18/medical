// Real human anatomy from BodyParts3D (MRI-based meshes of a real adult male).
// BodyParts3D © 2008 Database Center for Life Science (DBCLS), CC BY-SA 2.1 Japan. Meshes reduced for mobile.
import { THREE, mat } from '../three3d.js';
import { GLTFLoader } from '../../vendor/GLTFLoader.js';

const BASE = new URL('../../assets/body/', import.meta.url);
export const SYSTEMS = [
  { k: 'skin', n: 'Skin', c: '#e7b9a0' }, { k: 'mus', n: 'Muscles', c: '#d1495b' }, { k: 'ske', n: 'Skeleton', c: '#efe6d2' },
  { k: 'ner', n: 'Brain & nerves', c: '#facc15' }, { k: 'cv', n: 'Heart & vessels', c: '#ef4444' }, { k: 'res', n: 'Respiratory', c: '#f9a8d4' },
  { k: 'dig', n: 'Digestive', c: '#f59e0b' }, { k: 'uri', n: 'Urinary', c: '#a78bfa' }, { k: 'end', n: 'Endocrine', c: '#34d399' },
  { k: 'lym', n: 'Lymphoid', c: '#86efac' }, { k: 'gen', n: 'Reproductive', c: '#f0abfc' }, { k: 'sen', n: 'Sense organs', c: '#e5e7eb' },
];
const SYSNAME = Object.fromEntries(SYSTEMS.map(s => [s.k, s.n]));

// Short facts for the most-tapped structures (regex on the anatomical name).
const KB = [
  [/wall of heart/, 'Four-chambered muscular pump: ~70 beats/min, ~5 L/min at rest.', 'Apex beat: left 5th intercostal space, mid-clavicular line.'],
  [/coronary/, 'Supplies the heart muscle itself.', 'LAD ("widow-maker") blockage → anterior wall MI.'],
  [/aorta/, 'Largest artery: ascending → arch → descending; splits at L4.', 'AAA: repair when > 5.5 cm or growing fast.'],
  [/vena cava/, 'Returns deoxygenated blood to the right atrium.', 'SVC obstruction: facial swelling, distended neck veins.'],
  [/carotid/, 'Supplies the head and brain.', 'Carotid pulse: anterior border of sternocleidomastoid.'],
  [/pulmonary artery/, 'Carries deoxygenated blood to the lungs.', 'Pulmonary embolism: sudden breathlessness, pleuritic pain, tachycardia.'],
  [/pulmonary vein/, 'Brings oxygenated blood back to the left atrium.'],
  [/mitral/, 'Between left atrium and ventricle (2 cusps).', 'Mitral stenosis: mid-diastolic rumble, usually rheumatic.'],
  [/tricuspid/, 'Between right atrium and ventricle (3 cusps).'],
  [/renal artery/, 'Kidneys get ~20–25% of cardiac output.', 'Renal artery stenosis → secondary hypertension.'],
  [/iliac artery/, 'Aorta divides into common iliac arteries at L4.'],
  [/lung/, 'Gas exchange in ~480 million alveoli. Right lung 3 lobes, left 2.', 'Right main bronchus is wider and more vertical: aspirated objects go right.'],
  [/trachea/, 'Windpipe with C-shaped cartilage rings; divides at T4/T5.'],
  [/thyroid cartilage/, "Adam's apple: largest laryngeal cartilage."],
  [/liver/, 'Largest gland (~1.5 kg): bile, metabolism, clotting factors.', 'Liver span ~12–15 cm in the right mid-clavicular line.'],
  [/gallbladder/, 'Stores and concentrates bile.', 'Murphy sign in acute cholecystitis.'],
  [/stomach/, 'Acid + pepsin start protein digestion.', 'Peptic ulcer: H. pylori and NSAIDs are the main causes.'],
  [/pancrea/, 'Digestive enzymes + insulin and glucagon.', 'Acute pancreatitis: epigastric pain to the back, raised lipase.'],
  [/spleen/, 'Filters old red cells; immune organ.', 'Most injured organ in blunt abdominal trauma.'],
  [/esophagus/, '25 cm muscular tube to the stomach.'],
  [/colon|cecum/, 'Absorbs water and salts.', 'McBurney point (appendix): 1/3 from ASIS to umbilicus.'],
  [/rectum/, 'Stores faeces before defecation.', 'Digital rectal exam detects low rectal tumours and prostate enlargement.'],
  [/kidney/, '~1 million nephrons each; T12–L3.', 'Right kidney sits lower because of the liver.'],
  [/ureter/, 'Carries urine to the bladder by peristalsis.', 'Stones lodge at PUJ, pelvic brim and VUJ.'],
  [/urinary bladder/, 'Stores urine (~400–600 mL).'],
  [/adrenal/, 'Cortisol, aldosterone, adrenaline.', 'Phaeochromocytoma: episodic headache, sweating, palpitations.'],
  [/pituitary/, 'Master gland in the sella turcica.', 'Pituitary tumour → bitemporal hemianopia.'],
  [/thymus/, 'T-cell maturation; shrinks after puberty.', 'Thymoma is linked to myasthenia gravis.'],
  [/cerebellum/, 'Balance and coordination.', 'Cerebellar signs: DANISH.'],
  [/frontal/, 'Planning, personality, movement, speech output (Broca, left).'],
  [/precentral/, 'Primary motor cortex.', 'Stroke here → contralateral weakness.'],
  [/postcentral/, 'Primary sensory cortex.'],
  [/temporal/, 'Hearing, memory, language comprehension (Wernicke, left).'],
  [/hippocamp/, 'Forms new memories.', 'Damaged early in Alzheimer disease.'],
  [/thalamus/, 'Relay station for sensory signals to the cortex.'],
  [/pons|medulla|midbrain/, 'Brainstem: breathing, heart rate, cranial nerve nuclei.'],
  [/optic/, 'Visual pathway.', 'Chiasm lesion → bitemporal hemianopia.'],
  [/femur/, 'Longest, strongest bone.', 'Neck of femur fracture: leg shortened and externally rotated.'],
  [/humerus/, 'Upper arm bone.', 'Mid-shaft fracture risks the radial nerve → wrist drop.'],
  [/clavicle/, 'Strut between arm and trunk.', 'Most commonly fractured bone.'],
  [/radius/, 'Forearm bone on the thumb side.', 'Colles fracture: dinner-fork deformity.'],
  [/scaphoid/, 'Carpal bone in the anatomical snuffbox.', 'Fracture risks avascular necrosis.'],
  [/tibia/, 'Shin bone; bears weight.'], [/fibula/, 'Thin lateral leg bone.', 'Fibular neck fracture → common peroneal nerve injury, foot drop.'],
  [/rib/, '12 pairs: 1–7 true, 8–10 false, 11–12 floating.', 'Chest drain: 4th–5th intercostal space, mid-axillary line.'],
  [/vertebra/, '33 vertebrae: 7 cervical, 12 thoracic, 5 lumbar, sacrum, coccyx.', 'Lumbar puncture at L3–L4 or L4–L5.'],
  [/disk/, 'Intervertebral disc: shock absorber.', 'Prolapse at L4–L5 / L5–S1 compresses nerve roots → sciatica.'],
  [/scapula/, 'Shoulder blade.', 'Winged scapula = long thoracic nerve injury.'],
  [/hip bone|ilium|pubis|ischium|sacrum/, 'Pelvic ring.'],
  [/patella/, 'Kneecap, sesamoid in the quadriceps tendon.'],
  [/deltoid/, 'Abducts the arm.', 'Axillary nerve injury → flat shoulder.'],
  [/biceps brachii/, 'Flexes elbow, supinates forearm.', 'Biceps reflex: C5–C6.'],
  [/triceps/, 'Extends the elbow.', 'Triceps reflex: C7.'],
  [/quadriceps|rectus femoris|vastus/, 'Extends the knee.', 'Knee jerk: L3–L4.'],
  [/gastrocnemius|soleus/, 'Plantarflexes the foot.', 'Ankle jerk: S1.'],
  [/gluteus maximus/, 'Extends the hip.', 'IM injection: upper outer quadrant to avoid the sciatic nerve.'],
  [/pectoralis major/, 'Adducts and medially rotates the arm.'],
  [/rectus abdominis/, 'Flexes the trunk.'],
  [/diaphragm/, 'Main breathing muscle.', 'C3, C4, C5 keep the diaphragm alive.'],
  [/sternocleidomastoid/, 'Turns the head to the opposite side.', 'Torticollis in infants.'],
  [/eyeball/, 'Eyeball ~24 mm.'], [/testis/, 'Makes sperm and testosterone.', 'Testicular torsion: surgical emergency, operate within 6 h.'],
  [/prostate/, 'Surrounds the urethra below the bladder.', 'BPH (transition zone) vs cancer (peripheral zone, felt on DRE).'],
  [/skin/, 'Largest organ (~2 m²).', 'Rule of nines for burns.'],
];
const info = nm => { const n = nm.toLowerCase(); const k = KB.find(([r]) => r.test(n)); return k ? [k[1], k[2]] : [null, null]; };
const cap = s => s.replace(/, nsn$/, '').replace(/^set of /, '').replace(/^./, c => c.toUpperCase());

let META = null;
const loadMeta = () => META || (META = fetch(new URL('parts.json', BASE)).then(r => r.json()));
const mats = new Map();
function materialFor(col, sys) {
  const key = col + sys; if (mats.has(key)) return mats.get(key);
  const m = sys === 'skin' ? mat(col, { op: .22, r: .7, cc: 0, dw: false, side: THREE.DoubleSide })
    : mat(col, { r: sys === 'ske' ? .65 : .42, cc: sys === 'ske' ? .1 : .45 });
  mats.set(key, m); return m;
}

// opts: { on:[system keys on at start], only:(meta)=>bool, camera, target, title, intro, heartFlow }
export async function realBody(opts = {}) {
  const meta = await loadMeta();
  const by = Object.fromEntries(meta.parts.map(p => [p.id, p]));
  const only = opts.only || (() => true);
  const center = new THREE.Vector3(0, .95, .05);
  const loader = new GLTFLoader();
  const used = new Set(meta.parts.filter(only).map(p => p.s));
  const systems = SYSTEMS.filter(s => used.has(s.k)).map(s => ({ ...s, on: (opts.on || ['ske', 'cv', 'res', 'dig', 'uri', 'ner', 'end']).includes(s.k) }));

  async function loadSystem(k) {
    const g = await loader.loadAsync(new URL(k + '.glb', BASE).href);
    const parts = [], flows = [];
    const meshes = []; g.scene.traverse(o => { if (o.isMesh) meshes.push(o); });
    for (const o of meshes) {
      const id = (by[o.name] ? o.name : o.parent && by[o.parent.name] ? o.parent.name : o.name.replace(/_\d+$/, ''));
      const P = by[id]; if (!P || !only(P)) continue;
      o.updateWorldMatrix(true, false);
      const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
      if (!geo.attributes.normal) geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, materialFor(P.col, P.s));
      if (P.s === 'skin') mesh.renderOrder = 2;
      const obj = new THREE.Group(); obj.add(mesh);
      const c = new THREE.Vector3(...P.c);
      const d = new THREE.Vector3((c.x - center.x) * 2.2, (c.y - center.y) * .7, (c.z - center.z) + .06);
      const k2 = { skin: .9, mus: .45, ske: .25, cv: .32, ner: .3 }[P.s] ?? .4;
      if (d.lengthSq() < 1e-6) d.set(0, 0, 1);
      d.normalize().multiplyScalar(k2);
      const [inf, pearl] = info(P.n);
      parts.push({ sys: P.s, id, name: cap(P.n), obj, dir: [d.x, d.y, d.z], info: inf ? inf : SYSNAME[P.s], pearl, solid: P.s !== 'skin' });
      if (P.fl) flows.push({ pts: P.fl, color: P.ox ? 0xff4d5e : 0x5b8cff, count: Math.max(8, Math.round(P.fl.length * 2.2)), speed: Math.min(1.2, .12 / Math.max(.04, pathLen(P.fl))), size: .012, part: id, sys: 'cv' });
    }
    if (k === 'cv' && opts.heartFlow !== false) flows.push(...heartFlows(meta));
    return { parts, flows };
  }
  return {
    parts: [], flows: [], systems, loadSystem, focus: true,
    camera: opts.camera || [0, 1.2, 1.9], target: opts.target || [0, 1.0, 0], minD: .08, maxD: 6, autoRotate: opts.autoRotate ?? true,
    title: opts.title || 'Real human body · drag, pinch, tap', intro: opts.intro || 'Built from MRI scans of a real person (BodyParts3D). Turn systems on and off below. Red = oxygenated blood, blue = deoxygenated.',
  };
}
const pathLen = pts => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]), 0);

// Paths through the heart chambers, joined to the real great vessels.
function heartFlows(meta) {
  const f = n => meta.parts.find(p => p.n === n);
  const heart = f('wall of heart'); if (!heart) return [];
  const H = heart.c, end = (p, last) => p && p.fl ? p.fl[last ? p.fl.length - 1 : 0] : null;
  const svc = end(f('superior vena cava'), true), ivc = end(f('inferior vena cava'), true), pa = end(f('pulmonary artery'), false) || [H[0] + .01, H[1] + .05, H[2] + .02];
  const pv = end(f('pulmonary vein'), true) || [H[0] + .03, H[1] + .03, H[2] - .03], ao = end(f('ascending aorta'), false);
  const RA = [H[0] - .03, H[1] + .015, H[2]], RV = [H[0] - .01, H[1] - .03, H[2] + .025], LA = [H[0] + .015, H[1] + .025, H[2] - .03], LV = [H[0] + .025, H[1] - .035, H[2]];
  const out = [];
  [svc, ivc].filter(Boolean).forEach(v => out.push({ pts: [v, RA, RV, [H[0], H[1] + .02, H[2] + .03], pa], color: 0x5b8cff, count: 26, speed: .45, size: .012, sys: 'cv' }));
  if (ao) out.push({ pts: [pv, LA, LV, [H[0] + .01, H[1] + .01, H[2] + .01], ao], color: 0xff4d5e, count: 26, speed: .45, size: .012, sys: 'cv' });
  return out;
}
