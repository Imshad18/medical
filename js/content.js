// Every MBBS subject, grouped by professional year. Each topic is visual-first.
const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const ICONS = {
  anatomy: I('<circle cx="12" cy="4" r="2.2"/><path d="M12 6.5v7M8 9l4 1.5L16 9M12 13.5l-3 7M12 13.5l3 7"/>'),
  physio: I('<path d="M2 12h4l2-6 4 12 2-6h8"/>'),
  biochem: I('<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><circle cx="12" cy="12" r="2.5"/>'),
  patho: I('<circle cx="12" cy="12" r="8"/><circle cx="9" cy="10" r="1.6"/><circle cx="14.5" cy="14" r="2.2"/><circle cx="15" cy="8.5" r="1"/>'),
  pharma: I('<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="M9.5 8.3l4.6 6.6"/>'),
  micro: I('<circle cx="12" cy="12" r="5"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>'),
  forensic: I('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l6 6M8 10.5h5M10.5 8v5"/>'),
  community: I('<circle cx="7" cy="8" r="2.5"/><circle cx="17" cy="8" r="2.5"/><circle cx="12" cy="6" r="2.5"/><path d="M2.5 19c.5-4 3-5.5 4.5-5.5S11 15 11.5 19M12.5 19c.5-4 3-5.5 4.5-5.5s4 1.5 4.5 5.5"/>'),
  eye: I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  ent: I('<path d="M17 9a5 5 0 1 0-10 0c0 3 3 3.5 3 6.5 0 2 1.5 3.5 3.5 3.5S17 17 17 15"/><path d="M10 9a2 2 0 1 1 4 0c0 1.5-2 2-2 3.5"/>'),
  medicine: I('<path d="M5 3v6a5 5 0 0 0 10 0V3M15 12v3a4 4 0 0 0 8 0v-2"/><circle cx="21" cy="11" r="2"/>'),
  surgery: I('<path d="M4 20L15 9M15 9l5-5 1 1-4.5 5.5M8 16l-2-2"/>'),
  obg: I('<circle cx="12" cy="7" r="3"/><path d="M12 10c-4 0-6 3-6 6 0 3 2.5 5 6 5s6-2 6-5"/><circle cx="13" cy="15.5" r="2.3"/>'),
  peds: I('<circle cx="12" cy="9" r="5"/><circle cx="10" cy="8.5" r=".6" fill="currentColor"/><circle cx="14" cy="8.5" r=".6" fill="currentColor"/><path d="M10 11c1 1 3 1 4 0M7 20c1-3 3-4 5-4s4 1 5 4"/>'),
  ortho: I('<path d="M7 4a2 2 0 1 0-2 3l9 9a2 2 0 1 0 3 2 2 2 0 1 0 2-3l-9-9a2 2 0 1 0-3-2z"/>'),
  derm: I('<path d="M3 15c3-2 6-2 9 0s6 2 9 0M3 19c3-2 6-2 9 0s6 2 9 0"/><circle cx="8" cy="9" r="2"/><circle cx="15" cy="7" r="1.4"/>'),
  anaes: I('<path d="M6 3h12v5a6 6 0 0 1-12 0z"/><path d="M12 14v7M8 21h8"/>'),
  psych: I('<path d="M12 3a7 7 0 0 0-7 7c0 3 2 4 2 6v2h10v-2c0-2 2-3 2-6a7 7 0 0 0-7-7z"/><path d="M9 21h6M10 10a2 2 0 0 1 4 0"/>'),
  atlas: I('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'),
};

const W = (...t) => t; // wikipedia titles
export const SUBJECTS = [
  // ---------------- Phase 1: pre-clinical ----------------
  { id: 'anatomy', phase: 1, n: 'Anatomy', c: '#5eead4', d: 'Explore the body in 3D: separate, isolate, quiz.', topics: [
    { id: 'body', t: 'Real human body 3D', s: '930+ real structures from body scans', k: 'model', real: 'body', d2: 'body', imgs: W('Human_body', 'Human_skeleton', 'Muscular_system', 'Circulatory_system') },
    { id: 'atlas', t: 'Real-image atlas', s: '90+ body parts, real photos & plates', k: 'atlas' },
    { id: 'skel', t: 'Skeleton', s: 'Every bone from a real scan', k: 'model', real: 'skeleton', d2: 'body' },
    { id: 'mus', t: 'Muscles', s: '430+ real muscles, peel them off', k: 'model', real: 'muscles', d2: 'body' },
    { id: 'lungs', t: 'Lungs & airway', s: 'Real lobes, trachea, bronchi', k: 'model', real: 'lungs', m: 'alveoli', d2: 'alveoli' },
    { id: 'gut', t: 'Digestive organs', s: 'Real liver, stomach, intestines', k: 'model', real: 'gut', d2: 'body' },
    { id: 'heart', t: 'Heart', s: 'Real scan + chamber model + blood path', k: 'model', real: 'heart', m: 'heart', d2: 'heart', imgs: W('Heart', 'Coronary_arteries', 'Heart_valve') },
    { id: 'brain', t: 'Brain', s: 'Real gyri + colour-coded lobes', k: 'model', real: 'brain', m: 'brain', d2: 'brain', imgs: W('Human_brain', 'Cerebellum', 'Brainstem', 'Circle_of_Willis') },
    { id: 'kidney', t: 'Kidneys & urinary tract', s: 'Real scan + inside view', k: 'model', real: 'urinary', m: 'kidney', d2: 'kidney', imgs: W('Kidney', 'Renal_pelvis') },
    { id: 'skin', t: 'Skin & histology', s: 'Layers you can pull apart', k: 'model', m: 'skin', d2: 'skin', imgs: W('Human_skin', 'Epidermis', 'Dermis') },
    { id: 'bone', t: 'Long bone', s: 'Cortex, marrow, growth plates', k: 'model', m: 'longbone', d2: 'longbone', imgs: W('Bone', 'Femur', 'Bone_marrow') },
    { id: 'cell', t: 'The cell', s: 'Organelles in 3D', k: 'model', m: 'cell', d2: 'cell', imgs: W('Cell_(biology)', 'Mitochondrion', 'Golgi_apparatus') },
  ] },
  { id: 'physio', phase: 1, n: 'Physiology', c: '#f472b6', d: 'How the body works, live and interactive.', topics: [
    { id: 'cc', t: 'Cardiac cycle', s: 'Valves open and close, S1 S2', k: 'steps', st: 'cardiacCycle', m: 'heart' },
    { id: 'ap', t: 'Action potential', s: 'Fire a real Hodgkin–Huxley neuron', k: 'sim', f: 'actionPotential', m: 'neuron' },
    { id: 'neuron', t: 'Neuron & conduction', s: 'Impulse racing down the axon', k: 'model', m: 'neuron', d2: 'neuron', imgs: W('Neuron', 'Myelin', 'Node_of_Ranvier') },
    { id: 'syn', t: 'Synapse', s: 'Neurotransmitter release', k: 'model', m: 'synapse', d2: 'synapse', imgs: W('Chemical_synapse', 'Neuromuscular_junction') },
    { id: 'nephron', t: 'Nephron', s: 'Filtrate becoming urine', k: 'model', m: 'nephron', d2: 'nephron', imgs: W('Nephron', 'Glomerulus_(kidney)', 'Loop_of_Henle') },
    { id: 'alv', t: 'Gas exchange', s: 'Alveoli and capillaries', k: 'model', m: 'alveoli', d2: 'alveoli', imgs: W('Pulmonary_alveolus', 'Lung') },
    { id: 'odc', t: 'O₂–Hb curve', s: 'Shift it left and right', k: 'sim', f: 'odc' },
    { id: 'spiro', t: 'Lung volumes', s: 'Normal vs obstructive vs restrictive', k: 'sim', f: 'spirometry' },
    { id: 'men', t: 'Menstrual cycle', s: 'Hormones day by day', k: 'sim', f: 'menstrual' },
  ] },
  { id: 'biochem', phase: 1, n: 'Biochemistry', c: '#a78bfa', d: 'Pathways as moving pictures.', topics: [
    { id: 'gly', t: 'Glycolysis', s: '10 steps, net 2 ATP', k: 'steps', st: 'glycolysis' },
    { id: 'tca', t: 'Krebs cycle', s: 'Spin the TCA wheel', k: 'steps', st: 'krebs' },
    { id: 'urea', t: 'Urea cycle', s: 'Ammonia to urea', k: 'steps', st: 'urea' },
    { id: 'dogma', t: 'DNA → RNA → Protein', s: 'Transcription & translation', k: 'steps', st: 'centralDogma', m: 'dna' },
    { id: 'dna', t: 'DNA double helix', s: 'Unzip it in 3D', k: 'model', m: 'dna', d2: 'dna', imgs: W('DNA', 'Base_pair', 'Nucleotide') },
    { id: 'mm', t: 'Enzyme kinetics', s: 'Michaelis–Menten & inhibitors', k: 'sim', f: 'michaelis' },
  ] },
  // ---------------- Phase 2: para-clinical ----------------
  { id: 'patho', phase: 2, n: 'Pathology', c: '#fb7185', d: 'Disease processes, step by step.', topics: [
    { id: 'adapt', t: 'Cell adaptations', s: 'Hypertrophy to dysplasia', k: 'gallery', g: 'adaptations' },
    { id: 'infl', t: 'Acute inflammation', s: 'Neutrophils on the move', k: 'steps', st: 'inflammation' },
    { id: 'ath', t: 'Atherosclerosis', s: 'Plaque grows until it ruptures', k: 'steps', st: 'athero', imgs: W('Atherosclerosis', 'Atheroma') },
    { id: 'coag', t: 'Coagulation cascade', s: 'Which drug blocks what', k: 'steps', st: 'coag' },
    { id: 'heal', t: 'Wound healing', s: 'Four phases', k: 'steps', st: 'woundHealing' },
  ] },
  { id: 'pharma', phase: 2, n: 'Pharmacology', c: '#fbbf24', d: 'See drugs move and act.', topics: [
    { id: 'adme', t: 'ADME journey', s: 'Absorb, distribute, metabolise, excrete', k: 'steps', st: 'adme' },
    { id: 'pk', t: 'Dosing simulator', s: 'Half-life, steady state, toxicity', k: 'sim', f: 'pk' },
    { id: 'dr', t: 'Dose–response', s: 'Agonists and antagonists', k: 'sim', f: 'doseResponse' },
    { id: 'ab', t: 'Antibiotic targets', s: 'Tap a bacterial part', k: 'model', m: 'bacterium', d2: 'bacterium' },
    { id: 'coag2', t: 'Anticoagulant targets', s: 'Warfarin, heparin, DOACs', k: 'steps', st: 'coag' },
  ] },
  { id: 'micro', phase: 2, n: 'Microbiology', c: '#4ade80', d: 'Microbes up close.', topics: [
    { id: 'bact', t: 'Bacterium in 3D', s: 'Wall, flagella, plasmids', k: 'model', m: 'bacterium', d2: 'bacterium', imgs: W('Bacteria', 'Escherichia_coli', 'Staphylococcus_aureus') },
    { id: 'shapes', t: 'Shapes & Gram stain', s: 'Cocci, bacilli, spirochaetes', k: 'gallery', g: 'bacteria' },
    { id: 'gram', t: 'Gram staining', s: 'Watch the colours change', k: 'steps', st: 'gramStain', imgs: W('Gram_stain') },
    { id: 'virus', t: 'Virus in 3D', s: 'Envelope, spikes, genome', k: 'model', m: 'virus', d2: 'virus', imgs: W('Virus', 'Influenza_A_virus', 'HIV') },
    { id: 'vcyc', t: 'Viral life cycle', s: 'And where antivirals hit', k: 'steps', st: 'viralCycle' },
    { id: 'abody', t: 'Antibody', s: 'IgG structure', k: 'model', m: 'antibody', d2: 'antibody', imgs: W('Antibody', 'Immunoglobulin_G') },
  ] },
  { id: 'forensic', phase: 2, n: 'Forensic Medicine', c: '#94a3b8', d: 'Time since death and injuries.', topics: [
    { id: 'pm', t: 'Post-mortem changes', s: 'Cooling, lividity, rigor, decay', k: 'steps', st: 'postmortem' },
    { id: 'wounds', t: 'Types of wounds', s: 'Abrasion to firearm', k: 'gallery', g: 'wounds' },
  ] },
  { id: 'community', phase: 2, n: 'Community Medicine', c: '#38bdf8', d: 'Epidemics and screening, simulated.', topics: [
    { id: 'sir', t: 'Epidemic simulator', s: 'R₀, vaccines, herd immunity', k: 'sim', f: 'sir' },
    { id: 'scr', t: 'Screening tests', s: '400 people, sensitivity vs PPV', k: 'sim', f: 'screening' },
    { id: 'chain', t: 'Chain of infection', s: 'Six links and how to break them', k: 'steps', st: 'chainInfection' },
  ] },
  // ---------------- Phase 3: clinical ----------------
  { id: 'eye', phase: 3, n: 'Ophthalmology', c: '#60a5fa', d: 'The eye and how we see.', topics: [
    { id: 'eye3d', t: 'Eyeball in 3D', s: 'Layers and light path', k: 'model', m: 'eye', d2: 'eye', imgs: W('Human_eye', 'Retina', 'Fundus_(eye)', 'Cataract') },
    { id: 'refr', t: 'Refractive errors', s: 'Myopia, hypermetropia, lenses', k: 'sim', f: 'refraction' },
    { id: 'vp', t: 'Visual pathway lesions', s: 'Cut the pathway, see the field', k: 'sim', f: 'visualPath' },
  ] },
  { id: 'ent', phase: 3, n: 'ENT', c: '#f59e0b', d: 'Ear, nose and throat.', topics: [
    { id: 'ear', t: 'Ear in 3D', s: 'Follow sound inward', k: 'model', m: 'ear', d2: 'ear', imgs: W('Ear', 'Eardrum', 'Cochlea', 'Ossicles') },
    { id: 'hear', t: 'Tuning fork tests', s: 'Rinne & Weber made visual', k: 'gallery', g: 'hearing' },
  ] },
  { id: 'medicine', phase: 3, n: 'General Medicine', c: '#ef4444', d: 'Bedside tools, animated.', topics: [
    { id: 'ecg', t: 'ECG monitor', s: '10 rhythms on a live screen', k: 'sim', f: 'ecg', imgs: W('Electrocardiography', 'Atrial_fibrillation') },
    { id: 'mur', t: 'Heart sounds & murmurs', s: 'Listen and see them', k: 'sim', f: 'murmurs' },
    { id: 'abg', t: 'Acid–base', s: 'Slide pH, pCO₂, HCO₃⁻', k: 'sim', f: 'acidbase' },
    { id: 'gcs', t: 'Glasgow Coma Scale', s: 'Tap to score', k: 'sim', f: 'gcs' },
    { id: 'circ', t: 'Circulation', s: 'Blood flowing through real vessels', k: 'model', real: 'circ', d2: 'body' },
  ] },
  { id: 'surgery', phase: 3, n: 'General Surgery', c: '#14b8a6', d: 'Assessment made visual.', topics: [
    { id: 'burn', t: 'Burns: rule of nines', s: 'Tap the body, get fluids', k: 'sim', f: 'burns' },
    { id: 'app', t: 'Appendicitis signs', s: 'Pain migration, McBurney, Rovsing', k: 'steps', st: 'appendicitis' },
    { id: 'abd', t: 'Abdominal organs 3D', s: 'Real digestive & urinary organs', k: 'model', real: 'abdomen', d2: 'body' },
  ] },
  { id: 'obg', phase: 3, n: 'Obstetrics & Gynaecology', c: '#ec4899', d: 'Pregnancy and birth.', topics: [
    { id: 'ut', t: 'Pregnant uterus 3D', s: 'Fetus, placenta, cord', k: 'model', m: 'uterus', d2: 'uterus', imgs: W('Uterus', 'Placenta', 'Umbilical_cord') },
    { id: 'fg', t: 'Fetal growth', s: 'Week by week', k: 'sim', f: 'fetalGrowth' },
    { id: 'lab', t: 'Stages of labour', s: 'Cervix dilating, baby descending', k: 'steps', st: 'labour' },
    { id: 'men2', t: 'Menstrual cycle', s: 'Hormones day by day', k: 'sim', f: 'menstrual' },
  ] },
  { id: 'peds', phase: 3, n: 'Paediatrics', c: '#facc15', d: 'Children grow, milestones unlock.', topics: [
    { id: 'ms', t: 'Developmental milestones', s: 'Slide the age', k: 'sim', f: 'milestones' },
    { id: 'apgar', t: 'APGAR score', s: 'Tap, watch the baby change', k: 'sim', f: 'apgar' },
  ] },
  { id: 'ortho', phase: 3, n: 'Orthopaedics', c: '#e2e8f0', d: 'Bones and fractures.', topics: [
    { id: 'skel', t: 'Skeleton 3D', s: 'Every bone from a real scan', k: 'model', real: 'skeleton', d2: 'body' },
    { id: 'frac', t: 'Fracture patterns', s: '8 types', k: 'gallery', g: 'fractures', imgs: W('Bone_fracture') },
    { id: 'fh', t: 'Fracture healing', s: 'Clot to remodelled bone', k: 'steps', st: 'fractureHealing' },
    { id: 'lb', t: 'Long bone anatomy', s: 'Layers in 3D', k: 'model', m: 'longbone', d2: 'longbone' },
  ] },
  { id: 'derm', phase: 3, n: 'Dermatology', c: '#d6a07f', d: 'Read skin like a pro.', topics: [
    { id: 'les', t: 'Primary skin lesions', s: 'Macule, papule, vesicle…', k: 'gallery', g: 'skinLesions' },
    { id: 'skin3', t: 'Skin layers 3D', s: 'Burn depth, structures', k: 'model', m: 'skin', d2: 'skin' },
  ] },
  { id: 'anaes', phase: 3, n: 'Anaesthesiology', c: '#22d3ee', d: 'Airway and drugs.', topics: [
    { id: 'mal', t: 'Mallampati airway', s: 'Classes I–IV', k: 'gallery', g: 'mallampati' },
    { id: 'la', t: 'Local anaesthetic action', s: 'Block Na⁺, block the spike', k: 'sim', f: 'actionPotential' },
  ] },
  { id: 'psych', phase: 3, n: 'Psychiatry', c: '#c084fc', d: 'The brain behind behaviour.', topics: [
    { id: 'syn2', t: 'Synapse & drugs', s: 'Where psychiatric drugs act', k: 'model', m: 'synapse', d2: 'synapse' },
    { id: 'lobes', t: 'Brain & behaviour', s: 'Real brain, frontal, temporal, limbic', k: 'model', real: 'brain', m: 'brain', d2: 'brain' },
  ] },
];

// Wikipedia article titles for the real-image atlas, by system.
export const ATLAS = {
  Skeleton: W('Skull', 'Mandible', 'Vertebral_column', 'Rib_cage', 'Sternum', 'Clavicle', 'Scapula', 'Humerus', 'Radius_(bone)', 'Ulna', 'Carpal_bones', 'Pelvis', 'Femur', 'Patella', 'Tibia', 'Fibula', 'Tarsus_(skeleton)'),
  Muscles: W('Deltoid_muscle', 'Pectoralis_major', 'Biceps', 'Triceps', 'Trapezius', 'Latissimus_dorsi_muscle', 'Rectus_abdominis_muscle', 'Gluteus_maximus', 'Quadriceps_femoris_muscle', 'Hamstring', 'Gastrocnemius_muscle', 'Thoracic_diaphragm'),
  Nervous: W('Human_brain', 'Cerebrum', 'Cerebellum', 'Brainstem', 'Hypothalamus', 'Spinal_cord', 'Cranial_nerves', 'Brachial_plexus', 'Sciatic_nerve', 'Vagus_nerve', 'Optic_nerve'),
  'Heart & vessels': W('Heart', 'Aorta', 'Coronary_arteries', 'Common_carotid_artery', 'Circle_of_Willis', 'Superior_vena_cava', 'Inferior_vena_cava', 'Pulmonary_artery', 'Femoral_artery', 'Internal_jugular_vein', 'Capillary'),
  Respiratory: W('Nasal_cavity', 'Larynx', 'Trachea', 'Bronchus', 'Lung', 'Pulmonary_alveolus', 'Pleural_cavity'),
  Digestive: W('Tongue', 'Pharynx', 'Esophagus', 'Stomach', 'Duodenum', 'Jejunum', 'Ileum', 'Large_intestine', 'Appendix_(anatomy)', 'Rectum', 'Liver', 'Gallbladder', 'Pancreas', 'Spleen'),
  Urinary: W('Kidney', 'Nephron', 'Ureter', 'Urinary_bladder', 'Urethra'),
  Endocrine: W('Pituitary_gland', 'Pineal_gland', 'Thyroid', 'Parathyroid_gland', 'Thymus', 'Adrenal_gland', 'Pancreatic_islets'),
  Reproductive: W('Uterus', 'Ovary', 'Fallopian_tube', 'Placenta', 'Testicle', 'Prostate', 'Breast'),
  'Senses & skin': W('Human_eye', 'Retina', 'Ear', 'Cochlea', 'Human_nose', 'Taste_bud', 'Human_skin', 'Hair_follicle'),
  Lymphatic: W('Lymph_node', 'Tonsil', 'Lymphatic_vessel', 'Bone_marrow'),
};
