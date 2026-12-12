// Procedural 3D human body. Units ≈ metres, feet at y=0. Viewer faces the body's front (+z); body's left = +x.
import { THREE, blob, tube, lathe, bone, group, at, mat } from '../three3d.js';

const SYS = [
  { k: 'skin', n: 'Skin', c: '#e7b9a0', on: false },
  { k: 'mus', n: 'Muscles', c: '#d1495b', on: false },
  { k: 'ske', n: 'Skeleton', c: '#efe6d2' },
  { k: 'ner', n: 'Nervous', c: '#facc15' },
  { k: 'cv', n: 'Heart & vessels', c: '#ef4444' },
  { k: 'res', n: 'Respiratory', c: '#f9a8d4' },
  { k: 'dig', n: 'Digestive', c: '#f59e0b' },
  { k: 'uri', n: 'Urinary', c: '#a78bfa' },
  { k: 'end', n: 'Endocrine', c: '#34d399' },
];
const C = { bone: 0xefe6d2, mus: 0xb8323f, art: 0xd92d3a, vein: 0x3b5bdb, ner: 0xf5c84c };

export function buildBody() {
  const parts = [];
  const add = (sys, id, name, obj, info, pearl, ex = 1) => {
    const p = obj.position; const d = new THREE.Vector3(p.x * 2.2, (p.y - 1.05) * .9, p.z + .12).normalize().multiplyScalar(.32 * ex);
    parts.push({ sys, id, name, obj, info, pearl, dir: [d.x, d.y, d.z] }); return obj;
  };
  const mirror = (fn) => [1, -1].forEach(s => fn(s, s > 0 ? 'Left' : 'Right'));

  // ---------------- SKELETON ----------------
  const skull = group(blob([.088, .105, .1], C.bone, { r: .55, noise: .02 }), at(blob([.06, .035, .055], C.bone, { r: .55 }), 0, -.085, .03));
  add('ske', 'skull', 'Skull', at(skull, 0, 1.62, 0), 'Cranium protects the brain; mandible is the only movable skull bone.', 'Pterion is the thinnest point; fracture here can tear the middle meningeal artery → extradural haematoma.', .8);
  const spine = new THREE.Group();
  for (let i = 0; i < 24; i++) {
    const y = 1.5 - i * .026, z = -.07 + .018 * Math.sin((i / 24) * Math.PI * 2 - .6);
    const v = blob([.016 + i * .0006, .009, .014 + i * .0004], C.bone, { r: .6, seg: 16 }); at(v, 0, y, z);
    const sp = blob([.004, .006, .014], C.bone, { seg: 10 }); at(sp, 0, y, z - .022); spine.add(v, sp);
  }
  const sac = blob([.035, .05, .02], C.bone, { r: .6 }); at(sac, 0, .86, -.07, -.3); spine.add(sac);
  add('ske', 'spine', 'Vertebral column', spine, '33 vertebrae: 7 cervical, 12 thoracic, 5 lumbar, sacrum (5 fused), coccyx (4).', 'Lumbar puncture is done at L3–L4 or L4–L5, below the end of the spinal cord (L1–L2).', .3);
  const ribs = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const y = 1.37 - i * .027, w = .07 + Math.sin(Math.min(i, 8) / 8 * Math.PI * .6) * .07, front = i < 7 ? .09 : (i < 10 ? .07 : .02);
    const len = i >= 10 ? .6 : 1;
    [1, -1].forEach(s => {
      const pts = [[s * .02, y, -.07], [s * w * .9, y - .005, -.05], [s * w, y - .02, .01], [s * w * .8 * len, y - .045, front * len], [s * .035 * (i < 7 ? 1 : 2), y - (i < 7 ? .06 : .09), front]];
      ribs.add(tube(i >= 10 ? pts.slice(0, 4) : pts, .0045, C.bone, { r: .6, seg: 40, rs: 8 }));
    });
  }
  const sternum = blob([.018, .09, .01], C.bone, { r: .6 }); at(sternum, 0, 1.28, .092, .15); ribs.add(sternum);
  add('ske', 'ribs', 'Rib cage & sternum', ribs, '12 pairs of ribs: 1–7 true, 8–10 false, 11–12 floating.', 'Ribs 4–5 at the mid-axillary line: safe triangle for chest drain insertion.', .5);
  mirror((s, L) => {
    add('ske', 'clav' + s, L + ' clavicle', tube([[s * .015, 1.41, .07], [s * .09, 1.42, .06], [s * .17, 1.44, -.01]], .007, C.bone, { r: .6 }), 'S-shaped strut linking arm to trunk.', 'Most commonly fractured bone; usually at the junction of middle and lateral thirds.', .6);
    const sc = blob([.06, .075, .012], C.bone, { r: .6, taper: -.4 }); at(sc, s * .11, 1.33, -.1, 0, s * .4);
    add('ske', 'scap' + s, L + ' scapula', sc, 'Shoulder blade; glenoid fossa forms the shoulder joint.', 'Winged scapula = long thoracic nerve injury (serratus anterior).', .6);
    add('ske', 'hum' + s, L + ' humerus', bone([s * .19, 1.39, -.01], [s * .23, 1.1, -.02], .013), 'Upper arm bone.', 'Mid-shaft fracture risks the radial nerve → wrist drop.');
    add('ske', 'rad' + s, L + ' radius & ulna', group(bone([s * .235, 1.08, 0], [s * .27, .84, .03], .009), bone([s * .215, 1.08, -.02], [s * .25, .84, .0], .009)), 'Forearm bones; radius on the thumb side.', 'Colles fracture: distal radius, dinner-fork deformity, after a fall on outstretched hand.');
    const hand = group(at(blob([.03, .045, .01], C.bone, { r: .6 }), 0, 0, 0));
    for (let f = 0; f < 5; f++) hand.add(tube([[-.022 + f * .011, -.035, 0], [-.024 + f * .012, -.07, .004], [-.026 + f * .013, -.095 + (f == 0 ? .03 : 0), .01]], .004, C.bone, { rs: 6 }));
    add('ske', 'hand' + s, L + ' hand bones', at(hand, s * .265, .8, .03, 0, 0, s * .1), '8 carpals, 5 metacarpals, 14 phalanges.', 'Scaphoid fracture: anatomical snuffbox tenderness; risk of avascular necrosis.');
    add('ske', 'fem' + s, L + ' femur', bone([s * .095, .9, 0], [s * .085, .49, .0], .017), 'Longest, strongest bone in the body.', 'Neck of femur fracture in elderly: leg shortened and externally rotated.');
    const pat = blob([.022, .025, .01], C.bone, { r: .6 }); at(pat, s * .085, .475, .035);
    add('ske', 'pat' + s, L + ' patella', pat, 'Kneecap: a sesamoid bone in the quadriceps tendon.');
    add('ske', 'tib' + s, L + ' tibia & fibula', group(bone([s * .08, .45, .005], [s * .075, .07, -.005], .013), bone([s * .11, .44, -.01], [s * .1, .07, -.015], .006)), 'Shin bone (tibia) bears weight; fibula is lateral and thin.', 'Fibular neck fracture can injure the common peroneal nerve → foot drop.');
    const foot = group(at(blob([.03, .018, .07], C.bone, { r: .6 }), 0, 0, .03), at(blob([.02, .02, .025], C.bone), 0, .01, -.03));
    add('ske', 'foot' + s, L + ' foot bones', at(foot, s * .08, .035, .02), '7 tarsals, 5 metatarsals, 14 phalanges.');
  });
  const pelvis = group(
    at(new THREE.Mesh(new THREE.TorusGeometry(.075, .018, 16, 40), mat(C.bone, { r: .6 })), 0, .87, 0, Math.PI / 2.4),
    at(blob([.07, .06, .02], C.bone, { r: .6 }), .08, .95, -.02, 0, .6), at(blob([.07, .06, .02], C.bone, { r: .6 }), -.08, .95, -.02, 0, -.6));
  add('ske', 'pelvis', 'Pelvis', pelvis, 'Hip bones (ilium, ischium, pubis) + sacrum form the pelvic ring.', 'Female pelvis: wider, round inlet, subpubic angle > 90° for childbirth.', .5);

  // ---------------- NERVOUS ----------------
  const brain = group(
    at(blob([.072, .06, .085], 0xf2b8c6, { noise: .06, seed: 3, r: .7 }), 0, 0, 0),
    at(blob([.04, .022, .035], 0xe597ab, { noise: .05 }), 0, -.05, -.06));
  add('ner', 'brain', 'Brain', at(brain, 0, 1.64, -.005), 'Cerebrum, cerebellum and brainstem: ~1.4 kg, uses ~20% of body oxygen.', 'Broca area (left frontal) → expressive aphasia; Wernicke (left temporal) → receptive aphasia.', 1.2);
  const cord = tube([[0, 1.55, -.05], [0, 1.45, -.06], [0, 1.25, -.075], [0, 1.08, -.06], [0, .98, -.045]], .006, C.ner, { em: 0x664400, ei: .3 });
  add('ner', 'cord', 'Spinal cord', cord, 'Runs from the brainstem to L1–L2 (conus medullaris); 31 pairs of spinal nerves.', null, .4);
  mirror((s, L) => {
    add('ner', 'sci' + s, L + ' sciatic nerve', tube([[s * .03, .92, -.06], [s * .07, .85, -.05], [s * .09, .7, -.03], [s * .085, .5, -.03], [s * .08, .3, -.02], [s * .078, .08, 0]], .004, C.ner, { em: 0x664400, ei: .3 }), 'Largest nerve (L4–S3), back of the thigh.', 'Inject IM in the upper outer quadrant of the buttock to avoid the sciatic nerve.', .5);
    add('ner', 'arm' + s, L + ' arm nerves', tube([[s * .04, 1.4, -.04], [s * .14, 1.38, -.01], [s * .21, 1.25, .0], [s * .245, 1.05, .01], [s * .26, .86, .03], [s * .265, .77, .03]], .003, C.ner, { em: 0x664400, ei: .3 }), 'Brachial plexus (C5–T1) → median, ulnar, radial, musculocutaneous, axillary nerves.', 'Ulnar nerve at the elbow = "funny bone"; injury → claw hand.', .5);
  });
  mirror((s, L) => {
    const eye = group(at(blob([.013, .013, .013], 0xf8fafc, { r: .2 }), 0, 0, 0), at(blob([.006, .006, .003], 0x1e3a8a), 0, 0, .012));
    add('ner', 'eye' + s, L + ' eye', at(eye, s * .033, 1.6, .078), 'Eyeball ~24 mm; light → cornea → lens → retina → optic nerve.', null, .6);
  });

  // ---------------- CARDIOVASCULAR ----------------
  const heart = group(
    at(blob([.05, .06, .045], 0xb3202f, { noise: .03, taper: -.35, r: .4, cc: .6 }), 0, 0, 0),
    at(blob([.03, .025, .03], 0x9a1a28), -.025, .045, -.01), at(blob([.03, .025, .03], 0x9a1a28), .025, .045, -.015));
  heart.rotation.z = -.5; heart.rotation.x = .25;
  const H = add('cv', 'heart', 'Heart', at(heart, .03, 1.235, .045), 'Four-chambered pump, ~70 beats/min, ~5 L/min at rest.', 'Apex beat: left 5th intercostal space, mid-clavicular line.', 1.4);
  parts.at(-1).anim = (o, t) => { const b = 1 + .05 * Math.max(0, Math.sin(t * 7.3)) ** 6; o.scale.setScalar(b); };
  const aortaPts = [[.02, 1.27, .04], [.015, 1.33, .03], [-.005, 1.36, 0], [-.01, 1.34, -.035], [-.005, 1.25, -.045], [0, 1.1, -.04], [0, .98, -.03], [0, .93, -.02]];
  add('cv', 'aorta', 'Aorta', tube(aortaPts, .012, C.art, { r: .35 }), 'Largest artery: ascending → arch → thoracic → abdominal; splits at L4.', 'Abdominal aortic aneurysm: pulsatile expansile mass; repair if > 5.5 cm.', .5);
  const ivc = [[-.03, .93, -.01], [-.025, 1.0, -.02], [-.02, 1.1, -.02], [-.015, 1.2, .02]];
  const svc = [[-.03, 1.4, 0], [-.025, 1.33, .02], [-.02, 1.27, .035]];
  add('cv', 'venae', 'Venae cavae', group(tube(ivc, .011, C.vein, { r: .35 }), tube(svc, .01, C.vein, { r: .35 })), 'Superior and inferior vena cava return blood to the right atrium.', 'SVC obstruction (often lung cancer): facial swelling, distended neck veins.', .5);
  const legsA = [], legsV = [], armsA = [], headA = [];
  mirror((s, L) => {
    const la = [[0, .93, -.02], [s * .04, .9, .0], [s * .075, .85, .03], [s * .08, .7, .02], [s * .08, .5, -.01], [s * .078, .3, -.01], [s * .075, .08, .02]];
    const lv = la.map(([x, y, z]) => [x - s * .012, y, z + .005]).reverse();
    legsA.push(la); legsV.push(lv);
    add('cv', 'fema' + s, L + ' leg vessels', group(tube(la, .006, C.art, { r: .35, taper: .5 }), tube(lv, .006, C.vein, { r: .35, taper: -.3 })), 'Iliac → femoral → popliteal → tibial arteries; veins run alongside.', 'Femoral pulse: mid-inguinal point. DVT usually starts in calf veins.', .35);
    const aa = [[-.005, 1.36, -.01], [s * .06, 1.4, -.01], [s * .15, 1.38, -.01], [s * .21, 1.22, 0], [s * .24, 1.05, .015], [s * .26, .86, .035]];
    armsA.push(aa);
    add('cv', 'arma' + s, L + ' arm arteries', tube(aa, .004, C.art, { r: .35, taper: .4 }), 'Subclavian → axillary → brachial → radial & ulnar arteries.', 'Blood pressure is measured over the brachial artery at the elbow.', .35);
    const ca = [[s * .01, 1.36, .0], [s * .025, 1.45, .01], [s * .03, 1.53, 0], [s * .025, 1.6, -.01]];
    headA.push(ca);
    add('cv', 'carot' + s, L + ' carotid & jugular', group(tube(ca, .005, C.art, { r: .35 }), tube(ca.map(([x, y, z]) => [x * 1.6, y, z + .01]).reverse(), .006, C.vein, { r: .35 })), 'Carotid supplies head and brain; jugular drains it.', 'Carotid pulse is felt at the anterior border of sternocleidomastoid.', .35);
  });

  // ---------------- RESPIRATORY ----------------
  const trachea = tube([[0, 1.5, .03], [0, 1.4, .025], [0, 1.32, .015]], .009, 0xf0d0d8, { r: .5 });
  const bronchi = group(tube([[0, 1.32, .015], [.03, 1.29, .01], [.06, 1.25, 0]], .006, 0xf0d0d8), tube([[0, 1.32, .015], [-.03, 1.3, .01], [-.06, 1.26, 0]], .007, 0xf0d0d8));
  add('res', 'trachea', 'Trachea & bronchi', group(trachea, bronchi), 'Windpipe with C-shaped cartilage rings; divides at the carina (T4/T5).', 'Right main bronchus is wider and more vertical → aspirated objects go right.', .6);
  mirror((s, L) => {
    const lung = blob([.075, .13, .07], 0xf3a5b5, { noise: .04, seed: s * 2, taper: -.45, r: .65, op: .9, dw: true });
    at(lung, s * .088, 1.23, .0);
    add('res', 'lung' + s, L + ' lung', lung, s > 0 ? 'Left lung: 2 lobes, has the cardiac notch.' : 'Right lung: 3 lobes (upper, middle, lower).', 'Gas exchange happens in ~480 million alveoli (~70 m² surface).', 1.4);
    parts.at(-1).anim = (o, t) => { const b = 1 + .035 * Math.sin(t * 1.3); o.scale.set(b, 1 + .02 * Math.sin(t * 1.3), b); };
  });
  const dia = new THREE.Mesh(new THREE.SphereGeometry(.14, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.6), mat(0xc0505c, { side: THREE.DoubleSide, op: .85, dw: true }));
  dia.scale.set(1, .45, .75); at(dia, 0, 1.05, -.01);
  add('res', 'dia', 'Diaphragm', dia, 'Main breathing muscle; contracts and flattens on inspiration.', 'Phrenic nerve C3, C4, C5 "keeps the diaphragm alive".', .8);
  parts.at(-1).anim = (o, t) => { o.scale.y = .45 - .05 * Math.sin(t * 1.3); };

  // ---------------- DIGESTIVE ----------------
  add('dig', 'eso', 'Oesophagus', tube([[0, 1.5, .0], [.0, 1.35, -.025], [.01, 1.2, -.03], [.03, 1.08, .0], [.05, 1.05, .03]], .006, 0xe88d6d), '25 cm muscular tube, pharynx → stomach.', 'Three narrowings: cricopharynx, aortic arch / left bronchus, diaphragm.', .3);
  const liver = blob([.12, .06, .075], 0x7a2a1f, { noise: .03, taper: .2, bend: -1.5, r: .35, cc: .7 });
  add('dig', 'liver', 'Liver', at(liver, -.05, 1.03, .03, 0, 0, -.2), 'Largest gland (~1.5 kg): bile, metabolism, detox, clotting factors.', 'Liver span ~12–15 cm in the right mid-clavicular line.', 1.2);
  const gb = blob([.014, .025, .014], 0x2f7d32, { r: .3 }); at(gb, -.06, .99, .08, 0, 0, .4);
  add('dig', 'gb', 'Gallbladder', gb, 'Stores and concentrates bile.', 'Murphy sign: pain stops inspiration on pressing the right upper quadrant in cholecystitis.', 1.4);
  const stom = tube([[.05, 1.06, .03], [.1, 1.07, .03], [.11, 1.0, .04], [.06, .97, .06], [.01, .99, .06]], .03, 0xe0906f, { taper: .55, r: .4 });
  add('dig', 'stomach', 'Stomach', stom, 'J-shaped bag; acid + pepsin start protein digestion.', 'Peptic ulcers: H. pylori and NSAIDs are the main causes.', 1.2);
  const spleen = blob([.025, .045, .018], 0x6b2340, { r: .4 }); at(spleen, .13, 1.05, -.04, 0, 0, -.4);
  add('dig', 'spleen', 'Spleen', spleen, 'Filters old red cells; part of the immune (lymphatic) system.', 'Spleen ribs 9–11; most commonly injured organ in blunt abdominal trauma.', 1.2);
  const panc = tube([[-.02, .98, .0], [.03, .99, -.01], [.08, 1.0, -.02], [.11, 1.02, -.03]], .012, 0xf3c78a, { taper: .5 });
  add('dig', 'panc', 'Pancreas', panc, 'Makes digestive enzymes and insulin / glucagon.', 'Acute pancreatitis: epigastric pain to the back; raised serum lipase.', 1.2);
  // small intestine coil
  const si = []; for (let i = 0; i < 160; i++) { const a = i * .55, r = .035 + .035 * Math.abs(Math.sin(i * .07)); si.push([Math.cos(a) * r, .93 - i * .0009 + Math.sin(a * .5) * .006, .07 + Math.sin(a) * r * .6]); }
  add('dig', 'si', 'Small intestine', tube(si, .007, 0xe9a38a, { seg: 900, rs: 8 }), '~6 m long: duodenum, jejunum, ileum; most absorption happens here.', 'Meckel diverticulum: rule of 2s — 2% of people, 2 feet from ileocaecal valve.', 1.1);
  add('dig', 'li', 'Large intestine', tube([[-.08, .82, .04], [-.09, .9, .05], [-.085, .98, .05], [-.04, 1.0, .07], [.04, 1.0, .07], [.09, .99, .04], [.095, .9, .04], [.08, .82, .04], [.04, .8, .02], [.01, .79, -.03], [0, .76, -.05]], .015, 0xc98a6a, { r: .5 }), 'Caecum → ascending, transverse, descending, sigmoid colon → rectum. Absorbs water.', 'McBurney point (appendix): 1/3 from ASIS to umbilicus.', 1.1);

  // ---------------- URINARY ----------------
  mirror((s, L) => {
    const k = blob([.022, .042, .018], 0x8b2c3c, { r: .35, cc: .7, bend: -s * 2 }); at(k, s * .07, .975, -.055, 0, 0, s * -.25);
    add('uri', 'kid' + s, L + ' kidney', k, 'Bean-shaped filter: ~1 million nephrons each; T12–L3.', s < 0 ? 'Right kidney sits lower than the left because of the liver.' : 'Left renal vein crosses in front of the aorta.', 1.1);
    add('uri', 'ure' + s, L + ' ureter', tube([[s * .06, .95, -.04], [s * .05, .88, -.03], [s * .04, .82, -.02], [s * .02, .79, .02]], .0025, 0xc4b5fd), '25 cm tube carrying urine to the bladder by peristalsis.', 'Stones lodge at pelviureteric junction, pelvic brim and vesicoureteric junction.', .7);
  });
  const blad = blob([.035, .03, .03], 0xd8b4fe, { r: .3, op: .9, dw: true }); at(blad, 0, .79, .045);
  add('uri', 'bladder', 'Urinary bladder', blad, 'Stores urine; capacity ~400–600 mL.', null, 1.1);

  // ---------------- ENDOCRINE ----------------
  const thy = group(at(blob([.012, .022, .01], 0x10b981), .016, 0, 0), at(blob([.012, .022, .01], 0x10b981), -.016, 0, 0), at(blob([.01, .006, .006], 0x10b981), 0, -.008, .006));
  add('end', 'thyroid', 'Thyroid', at(thy, 0, 1.46, .035), 'Butterfly gland in the neck: T3, T4 and calcitonin.', 'Moves up on swallowing (invested in pretracheal fascia).', .8);
  mirror((s, L) => { const a = blob([.012, .01, .008], 0x34d399); at(a, s * .065, 1.02, -.055); add('end', 'adr' + s, L + ' adrenal', a, 'Caps on the kidneys: cortisol, aldosterone, adrenaline.', 'Phaeochromocytoma: episodic headache, sweating, palpitations, hypertension.', 1.4); });
  const pit = blob([.006, .006, .006], 0x6ee7b7, { em: 0x10b981, ei: .4 }); at(pit, 0, 1.6, .01);
  add('end', 'pit', 'Pituitary', pit, 'Master gland at the base of the brain, in the sella turcica.', 'Pituitary tumour pressing the optic chiasm → bitemporal hemianopia.', 2);

  // ---------------- MUSCLES (simplified major groups) ----------------
  const M = (id, name, r, pos, rot, info, pearl, opt = {}) => { const m = blob(r, C.mus, { r: .5, cc: .2, noise: .015, ...opt }); at(m, ...pos, ...(rot || [0, 0, 0])); return add('mus', id, name, m, info, pearl, .7); };
  M('pec', 'Pectoralis major', [.13, .06, .03], [0, 1.33, .1], [0, 0, 0], 'Chest muscle: adducts and medially rotates the arm.');
  M('abs', 'Rectus abdominis', [.06, .15, .025], [0, 1.03, .11], [0, 0, 0], '"Six-pack": flexes the trunk; held in the rectus sheath.');
  mirror((s, L) => {
    M('del' + s, L + ' deltoid', [.04, .06, .045], [s * .2, 1.38, -.005], [0, 0, s * .3], 'Rounded shoulder muscle: abducts the arm (15–90°).', 'Axillary nerve injury (surgical neck fracture) → flat shoulder, lost abduction.');
    M('bic' + s, L + ' biceps', [.022, .09, .025], [s * .215, 1.24, .02], [0, 0, s * .12], 'Flexes the elbow and supinates the forearm.', 'Biceps reflex tests C5–C6.');
    M('quad' + s, L + ' quadriceps', [.045, .19, .05], [s * .09, .7, .03], [0, 0, s * -.03], 'Four-headed thigh extensor: straightens the knee.', 'Knee jerk tests L3–L4.');
    M('calf' + s, L + ' gastrocnemius', [.035, .12, .035], [s * .085, .32, -.035], [0, 0, 0], 'Calf muscle: plantarflexes the foot.', 'Ankle jerk tests S1.');
    M('glut' + s, L + ' gluteus maximus', [.07, .08, .05], [s * .07, .86, -.08], [0, 0, 0], 'Buttock muscle: extends the hip.');
  });

  // ---------------- SKIN (translucent shell) ----------------
  const skinM = { op: .16, r: .6, cc: 0, dw: false };
  const skin = new THREE.Group();
  skin.add(at(blob([.095, .12, .11], 0xe7b9a0, skinM), 0, 1.62, .01));
  skin.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .1, 24), mat(0xe7b9a0, skinM)), 0, 1.47, .0));
  const torso = lathe([[0, .78], [.14, .8], [.17, .9], [.15, 1.0], [.145, 1.1], [.17, 1.25], [.2, 1.38], [.12, 1.44], [0, 1.45]], 0xe7b9a0, skinM); torso.scale.z = .62; skin.add(torso);
  [1, -1].forEach(s => {
    skin.add(tube([[s * .2, 1.4, -.01], [s * .23, 1.1, -.01], [s * .27, .84, .03], [s * .27, .74, .03]], .04, 0xe7b9a0, { ...skinM, taper: .55 }));
    skin.add(tube([[s * .09, .9, 0], [s * .085, .48, .01], [s * .078, .08, 0]], .07, 0xe7b9a0, { ...skinM, taper: .6 }));
    skin.add(at(blob([.04, .03, .09], 0xe7b9a0, skinM), s * .08, .03, .03));
  });
  const sp = { sys: 'skin', id: 'skin', name: 'Skin', obj: skin, info: 'Largest organ (~2 m²): epidermis, dermis, subcutaneous fat.', pearl: 'Rule of nines estimates burn area: head 9%, each arm 9%, front & back of trunk 18% each, each leg 18%, perineum 1%.', dir: [0, 0, .5], solid: false };
  parts.push(sp);

  // ---------------- BLOOD FLOW ----------------
  const flows = [
    { pts: aortaPts.concat(legsA[0].slice(1)), color: 0xff4d5e, speed: .22, count: 70, sys: 'cv' },
    { pts: aortaPts.concat(legsA[1].slice(1)), color: 0xff4d5e, speed: .22, count: 70, off: .5, sys: 'cv' },
    ...legsV.map(v => ({ pts: v.concat(ivc.slice(1)), color: 0x5b8cff, speed: .14, count: 55, sys: 'cv' })),
    ...armsA.map(a => ({ pts: [[.02, 1.27, .04], [.015, 1.33, .03]].concat(a), color: 0xff4d5e, speed: .25, count: 35, sys: 'cv' })),
    ...headA.map(a => ({ pts: [[.02, 1.27, .04]].concat(a), color: 0xff4d5e, speed: .3, count: 22, sys: 'cv' })),
    { pts: [[-.025, 1.6, 0], [-.03, 1.45, .01], [-.025, 1.33, .02], [-.02, 1.27, .035]], color: 0x5b8cff, speed: .2, count: 20, sys: 'cv' },
    // pulmonary circuit: right heart → lungs (blue) → back (red)
    { pts: [[.01, 1.25, .06], [.0, 1.3, .04], [-.06, 1.28, .01], [-.1, 1.22, 0], [-.07, 1.18, .02], [.01, 1.22, .03]], color: 0x7aa2ff, speed: .3, count: 26, sys: 'cv' },
    { pts: [[.01, 1.25, .06], [.03, 1.3, .04], [.08, 1.28, .01], [.11, 1.22, 0], [.08, 1.18, .02], [.04, 1.22, .03]], color: 0xff6b78, speed: .3, count: 26, sys: 'cv' },
  ];

  return {
    parts, flows, systems: SYS, camera: [0, 1.1, 2.2], target: [0, 1.0, 0], minD: .25, maxD: 6,
    title: 'Whole body · drag, pinch, tap', intro: 'Toggle systems below. Slide "Explode" to pull organs apart. Red = oxygenated blood, blue = deoxygenated.'
  };
}
