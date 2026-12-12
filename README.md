# MBBS Visual

See medicine, don't just read it. A mobile-first web app that teaches every MBBS subject through 3D models, animations and live simulators. Open the home page, pick a subject, pick a topic.

**Live:** https://imshad18.github.io/medical/

## What's inside

19 subjects across all three professional years, 80+ visual topics.

| Year | Subjects |
|---|---|
| 1st Prof | Anatomy, Physiology, Biochemistry |
| 2nd Prof | Pathology, Pharmacology, Microbiology, Forensic Medicine, Community Medicine |
| 3rd Prof | Ophthalmology, ENT, General Medicine, General Surgery, OBG, Paediatrics, Orthopaedics, Dermatology, Anaesthesiology, Psychiatry |

- **3D models** (with a 2D toggle): whole human body with 9 systems and live blood flow, heart with flow through each chamber, brain lobes, eye, ear, kidney, nephron, neuron, synapse, alveoli, skin, long bone, cell, bacterium, virus, DNA, antibody, pregnant uterus. Drag to rotate, pinch to zoom, tap to identify, slide to explode parts apart, isolate one part, or take a tap-the-part quiz.
- **Animated step-throughs**: cardiac cycle, glycolysis, Krebs and urea cycles, DNA to protein, inflammation, atherosclerosis, coagulation cascade, wound healing, ADME, Gram stain, viral life cycle, chain of infection, post-mortem changes, stages of labour, appendicitis signs, fracture healing.
- **Simulators**: live ECG monitor (10 rhythms), heart sounds and murmurs with audio, Hodgkin–Huxley action potential, O₂–Hb curve, lung volumes, menstrual hormones, enzyme kinetics, dosing / half-life, dose–response, epidemic SIR with vaccination, screening test PPV/NPV, refraction errors, visual pathway lesions, acid–base, GCS, APGAR, burns rule of nines with Parkland fluids, fetal growth, developmental milestones.
- **Real-image atlas**: 90+ body parts, images pulled live from Wikipedia / Wikimedia Commons.

## Run locally

No build step. Serve the folder with any static server:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Tech

Plain HTML, CSS and JavaScript modules. 3D uses [three.js](https://threejs.org) (MIT), bundled in `vendor/`. All 3D models and diagrams are generated in code (no external model files). Installable as a PWA.

## Credits

- Real images load at runtime from Wikipedia / Wikimedia Commons and remain under their original licences; each tile links to its source page.
- three.js © three.js authors, MIT licence.

For education only. Not medical advice.
