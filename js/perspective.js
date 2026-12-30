import { icon } from './icons.js';
import { clamp, prefersReducedMotion } from './utils.js';

const EXHIBITS = {
  labyrinth: {
    key: 'labyrinth',
    kicker: 'Exhibit 01 / The detailed working map',
    title: 'The long way <em>round.</em>',
    lede:
      'Every request enters a labyrinth of searches, safety checks, loops and sticky notes. It works because people remember the way — but it lives in one place: paper.',
    stats: [
      ['60+', 'steps & branches'],
      ['7', 'safety gates'],
      ['0', 'shared status views'],
    ],
    defaultNote: {
      n: '00',
      spot: 'A living archive',
      title: 'This is the real process — every branch of it.',
      paper:
        'Online requests, repeats, safety checks, HRT, contraception, methotrexate and the final dispensing route all share one crowded sheet.',
      digital:
        'We did not delete the complexity. We gave each branch a state, an owner and a place to live.',
      cta: null,
    },
    beacons: [
      {
        id: 'front-doors',
        x: 53.2,
        y: 6.4,
        n: '01',
        spot: 'Two front doors',
        title: 'Online or paper? Two front doors.',
        paper:
          'Online requests, 28-day repeats and outside-box repeats enter separately, then meet at “search patient”.',
        digital:
          'One shared intake. The patient app and the practice desk write to the same request record.',
        cta: 'practice',
        pos: 'bottom',
      },
      {
        id: 'sixty-fork',
        x: 15.1,
        y: 15.4,
        n: '02',
        spot: 'The 60+ fork',
        title: 'A fork for HRT and contraception.',
        paper:
          '“No or over 60” sends HRT and contraception down a separate path with extra checks before the main flow resumes.',
        digital:
          'Rules run quietly in the background. Age, medicine type and review status decide the route before a human opens the request.',
        cta: 'practice',
        pos: 'right',
      },
      {
        id: 'info-chase',
        x: 36.5,
        y: 43.5,
        n: '03',
        spot: 'Information chase',
        title: '“Is the information already on record?”',
        paper:
          'Depression scores, PPI questions, recent BP, HRT e-consults. If something is missing, it is handwritten on the script — or chased later.',
        digital:
          'Each medicine carries its own live safety check. Missing information becomes a clear task for the right person, not a sticky note.',
        cta: 'practice',
        pos: 'right',
      },
      {
        id: 'methotrexate',
        x: 78.4,
        y: 54.4,
        n: '04',
        spot: 'Methotrexate gate',
        title: 'The red box: never issue without bloods.',
        paper:
          'Methotrexate is never issued at −1. If bloods are due, staff book them, hold the medicine and add a sticky note to the script.',
        digital:
          'A hard digital safety stop. The medicine stays held, the patient sees one clear action, and issuing unlocks only after results are recorded.',
        cta: 'patient',
        pos: 'left',
      },
      {
        id: 'save-decide',
        x: 85.5,
        y: 78.2,
        n: '05',
        spot: 'Save & decide',
        title: 'One click, then a tree of decisions.',
        paper:
          'Save the patient, then choose: print repeats, change to “do not print”, dispense now, later, outside agency — or do not dispense at all.',
        digital:
          'Decision support is built into the issue step. Every choice is recorded against the request and reflected instantly on both sides.',
        cta: 'practice',
        pos: 'left',
      },
      {
        id: 'pairing',
        x: 88.4,
        y: 92.2,
        n: '06',
        spot: 'Pair up & post',
        title: 'Red box, blue folder, yellow clip.',
        paper:
          'Scripts are paired, clipped in purple or yellow, then posted to the red box in dispensary, the on-screen queue for signing, or the blue folder.',
        digital:
          'An electronic handoff. The destination is a status, not a physical tray — and nobody has to walk the corridor to find it.',
        cta: 'practice',
        pos: 'left',
      },
    ],
  },
  lanes: {
    key: 'lanes',
    kicker: 'Exhibit 02 / The simplified three-lane map',
    title: 'Three lanes. <em>One clear way through.</em>',
    lede:
      'The same process, redrawn as three purposeful tracks: repeats, review and online requests. A better map — yet on paper, every lane still ends in a print, a clip and a tray.',
    stats: [
      ['3', 'purposeful lanes'],
      ['10', 'steps in repeat'],
      ['1', 'final paper trail'],
    ],
    defaultNote: {
      n: '00',
      spot: 'Clearer, still paper',
      title: 'Simpler to read. The same final mile.',
      paper:
        'Each lane eventually joins steps 4–10 of the repeat process: print, verify, annotate, clip, tray, folder.',
      digital:
        'Relay keeps this clarity — then removes the final paper mile entirely.',
      cta: null,
    },
    beacons: [
      {
        id: 'dispense-default',
        x: 48,
        y: 52,
        n: '01',
        spot: 'Dispense default',
        title: 'Defaults are a safety net.',
        paper:
          'After saving and printing, step 5 asks staff to set the default to “dispense later” or “do not dispense”.',
        digital:
          'Relay separates “clinically issued” from “physically dispensed”. The default is explicit, visible and audited.',
        cta: 'practice',
      },
      {
        id: 'clip-tray',
        x: 50,
        y: 86.5,
        n: '02',
        spot: 'Clip, tray, folder',
        title: 'Three physical handoffs, one slip.',
        paper:
          'Initials, date, quantity, a purple or yellow clip, then the red tray or black folder.',
        digital:
          'One electronic status replaces the write-on, clip-on, walk-over loop. Dispensary sees it the moment it is issued.',
        cta: 'practice',
      },
      {
        id: 'methotrexate-warning',
        x: 50.7,
        y: 11.7,
        n: '03',
        spot: 'Warning first',
        title: 'Methotrexate: bloods before issue.',
        paper:
          'Do not issue methotrexate at −1; the patient must have a blood test first.',
        digital:
          'A hard stop that cannot be clicked past. The patient sees one action; the practice sees the same status.',
        cta: 'patient',
      },
      {
        id: 'communication-method',
        x: 48.7,
        y: 38.4,
        n: '04',
        spot: 'Communication check',
        title: '“Has the patient a communication method?”',
        paper:
          'Yes: proceed and issue. No: leave a note on the script and in the journal first.',
        digital:
          'Consent and contact preferences are part of the record — no separate journal note to remember.',
        cta: 'practice',
      },
      {
        id: 'minus-one',
        x: 53,
        y: 59.5,
        n: '05',
        spot: 'Issue at −1',
        title: 'Issue at −1 — then close the loop.',
        paper:
          'Issue at minus one or override to zero, send a GP review task, annotate +1 and file it.',
        digital:
          'Issue quantity and follow-up tasks are generated together. Nothing depends on remembering to annotate the slip.',
        cta: 'practice',
      },
      {
        id: 'queries-dispensary',
        x: 49.3,
        y: 58.9,
        n: '06',
        spot: 'Notes-only & queries',
        title: 'A clear front door for queries.',
        paper:
          'If notes only: manually issue or send a task to clinical. Queries go to the dispensary team.',
        digital:
          'The patient chooses “question” or “request”. Routing is automatic and the thread stays attached to the prescription.',
        cta: 'patient',
      },
    ],
  },
};

const SHEETS = {
  labyrinth: {
    src: 'assets/img/process-original.png',
    title: 'Source 01 — CN Prescription Handling Process',
    meta: 'The original detailed working map · 2,954 × 4,190 px · scroll to explore',
    baseWidth: 1500,
  },
  lanes: {
    src: 'assets/img/simplified-original.png',
    title: 'Source 02 — Prescription Handling (simplified)',
    meta: 'The original three-lane pathway · 1,170 × 2,016 px · scroll to explore',
    baseWidth: 760,
  },
};

function beaconMarkup(beacon) {
  return `
    <button class="beacon beacon--${beacon.pos || 'right'}" type="button"
      data-beacon="${beacon.id}" style="--x:${beacon.x}%;--y:${beacon.y}%"
      aria-label="${beacon.n}: ${beacon.title}">
      <span class="beacon-pulse" aria-hidden="true"></span>
      <span class="beacon-core" aria-hidden="true">${beacon.n}</span>
      <span class="beacon-label" aria-hidden="true">${beacon.spot}</span>
    </button>`;
}

function labFlowSvg() {
  const routes = [
    ['route-a', 'M 532 92 C 480 130, 590 130, 548 158 C 520 200, 300 230, 152 232', '#C8F169', 0],
    ['route-b', 'M 548 205 C 720 300, 815 520, 785 771 C 760 900, 812 1010, 855 1109', '#FF8A70', 1],
    ['route-c', 'M 152 250 C 154 380, 156 470, 156 610 C 240 650, 330 630, 365 618 C 430 700, 420 780, 410 790', '#76D9C6', 2],
    ['route-d', 'M 395 790 C 470 860, 540 900, 610 960 C 720 1060, 810 1090, 855 1109 C 862 1190, 876 1250, 884 1307 C 850 1370, 760 1388, 650 1400', '#B9B2FF', 3],
    ['route-e', 'M 152 300 C 130 500, 60 720, 110 920 C 160 1040, 330 1100, 530 1090', '#C8F169', 4],
  ];
  const paths = routes
    .map(([id, d, color]) => `<path id="${id}" d="${d}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" class="flow-route" style="--c:${color}"/>`)
    .join('');
  const dots = routes
    .map(
      ([id, , color], i) =>
        `<circle r="4.5" fill="${color}" class="flow-dot"><animateMotion dur="${7 + i * 1.6}s" begin="${i * -1.7}s" repeatCount="indefinite" rotate="auto"><mpath href="#${id}"/></animateMotion></circle>`
    )
    .join('');
  return `<svg class="flow-svg" viewBox="0 0 1000 1418" preserveAspectRatio="none" aria-hidden="true">${paths}${dots}</svg>`;
}

function labExhibitMarkup() {
  const ex = EXHIBITS.labyrinth;
  return `
    <div class="exhibit exhibit-labyrinth" aria-hidden="false">
      <div class="plane-halo" aria-hidden="true"></div>
      <div class="lab-plane">
        <img src="assets/img/process-original.png" alt="Detailed prescription handling flowchart: a branching map from prescription intake through safety checks to dispensing." draggable="false" />
        ${labFlowSvg()}
        <div class="plane-sheen" aria-hidden="true"></div>
        <div class="beacon-layer">${ex.beacons.map(beaconMarkup).join('')}</div>
      </div>
    </div>`;
}

function lanePanelMarkup({ key, num, title, sub, img, cls, beacons, foot }) {
  const ex = EXHIBITS.lanes;
  const bs = ex.beacons.filter((b) => beacons.includes(b.id));
  return `
    <div class="lane-panel lane-${cls}" data-lane="${key}">
      <div class="lane-cap">
        <span class="lane-num">${num}</span>
        <div><strong>${title}</strong><span>${sub}</span></div>
      </div>
      <div class="lane-plane">
        <img src="${img}" alt="${title} lane of the simplified prescription flowchart." draggable="false" />
        <span class="lane-glow" aria-hidden="true"></span>
        <div class="beacon-layer">${bs.map(beaconMarkup).join('')}</div>
      </div>
      <div class="lane-foot">${foot}</div>
    </div>`;
}

function lanesExhibitMarkup() {
  return `
    <div class="exhibit exhibit-lanes" aria-hidden="true">
      <div class="lanes-halo" aria-hidden="true"></div>
      <div class="lanes-stage">
        ${lanePanelMarkup({
          key: 'repeat',
          num: '01',
          title: 'Repeat',
          sub: '28-day · 10 steps',
          img: 'assets/img/lane-repeat.png',
          cls: 'repeat',
          beacons: ['dispense-default', 'clip-tray'],
          foot: '10 steps <span>→</span> red tray / black folder',
        })}
        ${lanePanelMarkup({
          key: 'review',
          num: '02',
          title: 'Review & issue',
          sub: 'safeguards · 9 gates',
          img: 'assets/img/lane-review.png',
          cls: 'review',
          beacons: ['methotrexate-warning', 'communication-method', 'minus-one'],
          foot: '9 safety gates <span>→</span> GP review & file',
        })}
        ${lanePanelMarkup({
          key: 'online',
          num: '03',
          title: 'Online requests',
          sub: 'intake · 7 steps',
          img: 'assets/img/lane-online.png',
          cls: 'online',
          beacons: ['queries-dispensary'],
          foot: '7 steps <span>→</span> dispensary team',
        })}
      </div>
    </div>`;
}

function noteMarkup(note, closable = false) {
  const cta =
    note.cta === 'patient'
      ? `<button class="note-cta" type="button" data-goto="patient">${icon('arrowRight', 15)} See this on the patient side</button>`
      : note.cta === 'practice'
        ? `<button class="note-cta" type="button" data-goto="practice">${icon('arrowRight', 15)} See this on the practice side</button>`
        : '';
  return `
    ${closable ? `<button class="note-close" type="button" data-note-close aria-label="Close note">${icon('x', 13)}</button>` : ''}
    <div class="note-top">
      <span class="note-num">${note.n}</span>
      <span class="note-spot">${note.spot}</span>
    </div>
    <h3>${note.title}</h3>
    <div class="note-row note-paper">
      <span class="note-label">${icon('paperclip', 13)} On paper</span>
      <p>${note.paper}</p>
    </div>
    <div class="note-row note-digital">
      <span class="note-label">${icon('sparkles', 13)} In Relay</span>
      <p>${note.digital}</p>
    </div>
    ${cta}`;
}

function copyMarkup(ex) {
  return `
    <p class="eyebrow light archive-kicker">${ex.kicker}</p>
    <h1 class="archive-title">${ex.title}</h1>
    <p class="archive-lede">${ex.lede}</p>
    <div class="archive-stats">
      ${ex.stats
        .map(
          ([value, label]) =>
            `<div class="archive-stat"><span class="stat-value">${value}</span><span class="stat-label">${label}</span></div>`
        )
        .join('')}
    </div>
    <div class="archive-copy-actions">
      <button class="source-link" type="button" data-action="open-sheet" data-sheet="${
        ex.key === 'labyrinth' ? 'labyrinth' : 'lanes'
      }">${icon('eye', 15)} View original sheet</button>
      <span class="archive-or">or</span>
      <button class="text-link light" type="button" data-goto="patient">Step into the digital pathway ${icon(
        'arrowRight',
        15
      )}</button>
    </div>`;
}

export function initPerspective() {
  const root = document.getElementById('view-perspective');
  if (!root) return;

  root.innerHTML = `
    <div class="archive" id="archive" data-exhibit="labyrinth">
      <div class="archive-backdrop" aria-hidden="true">
        <span class="orb orb-a"></span>
        <span class="orb orb-b"></span>
        <span class="orb orb-c"></span>
        <div class="horizon-line"></div>
      </div>

      <div class="archive-copy" id="archiveCopy">${copyMarkup(EXHIBITS.labyrinth)}</div>

      <div class="scene" id="scene" tabindex="0" aria-label="Interactive 3D perspective archive. Drag to orbit, scroll to zoom, click a numbered light to read its story.">
        <div class="scene-floor" aria-hidden="true"><span></span><span></span><span></span></div>
        <div class="scene-camera" id="sceneCamera">
          ${labExhibitMarkup()}
          ${lanesExhibitMarkup()}
        </div>
        <div class="scene-vignette" aria-hidden="true"></div>
      </div>

      <aside class="exhibit-note is-default" id="exhibitNote" aria-live="polite">${noteMarkup(EXHIBITS.labyrinth.defaultNote, false)}</aside>

      <div class="archive-dock">
        <div class="exhibit-switcher" role="tablist" aria-label="Choose an exhibit">
          <button class="ex-btn is-active" type="button" role="tab" aria-selected="true" data-exhibit-btn="labyrinth">
            <span class="ex-thumb"><img src="assets/img/process-original.png" alt="" /></span>
            <span class="ex-btn-copy"><span class="ex-btn-num">Exhibit 01</span><span class="ex-btn-name">The Labyrinth</span></span>
          </button>
          <button class="ex-btn" type="button" role="tab" aria-selected="false" data-exhibit-btn="lanes">
            <span class="ex-thumb ex-thumb--lanes"><img src="assets/img/simplified-original.png" alt="" /></span>
            <span class="ex-btn-copy"><span class="ex-btn-num">Exhibit 02</span><span class="ex-btn-name">Three Lanes</span></span>
          </button>
        </div>
        <div class="camera-bar" role="group" aria-label="Camera controls">
          <span class="drag-hint">${icon('mouse', 15)} Drag to orbit <span>·</span> Scroll to zoom</span>
          <button class="cam-btn" type="button" data-action="toggle-glide" aria-pressed="true">${icon('pause', 14)} <span>Drift</span></button>
          <button class="cam-btn" type="button" data-action="recenter">${icon('rotate', 14)} <span>Recenter</span></button>
        </div>
      </div>

      <div class="archive-rail" aria-hidden="true">
        <span>Perspective archive</span>
        <span class="rail-line"></span>
        <span id="railExhibit">01 / 02</span>
      </div>
    </div>`;

  const archive = document.getElementById('archive');
  const copyEl = document.getElementById('archiveCopy');
  const noteEl = document.getElementById('exhibitNote');
  const scene = document.getElementById('scene');
  const cameraEl = document.getElementById('sceneCamera');
  const railEl = document.getElementById('railExhibit');
  const glideBtn = archive.querySelector('[data-action="toggle-glide"]');

  let current = 'labyrinth';
  let selectedBeacon = null;
  let glideOn = !prefersReducedMotion();
  let rafId = 0;

  const cam = {
    pointerX: 0,
    pointerY: 0,
    pointerTX: 0,
    pointerTY: 0,
    dragX: 0,
    dragY: 0,
    dragTX: 0,
    dragTY: 0,
    zoom: 1,
    zoomT: 1,
    dragging: false,
    lastX: 0,
    lastY: 0,
  };

  const reduce = prefersReducedMotion();
  if (reduce) {
    glideOn = false;
    glideBtn.setAttribute('aria-pressed', 'false');
    glideBtn.innerHTML = `${icon('play', 14)} <span>Drift</span>`;
  }

  function setExhibit(key) {
    if (!EXHIBITS[key] || current === key) return;
    current = key;
    selectedBeacon = null;
    archive.dataset.exhibit = key;
    copyEl.innerHTML = copyMarkup(EXHIBITS[key]);
    copyEl.classList.remove('swap');
    void copyEl.offsetWidth;
    copyEl.classList.add('swap');
    renderNote();
    archive.querySelectorAll('[data-exhibit-btn]').forEach((btn) => {
      const active = btn.dataset.exhibitBtn === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    archive.querySelector('.exhibit-labyrinth').setAttribute('aria-hidden', String(key !== 'labyrinth'));
    archive.querySelector('.exhibit-lanes').setAttribute('aria-hidden', String(key !== 'lanes'));
    railEl.textContent = key === 'labyrinth' ? '01 / 02' : '02 / 02';
    cam.dragTX = 0;
    cam.dragTY = 0;
    cam.zoomT = 1;
  }

  function renderNote() {
    const ex = EXHIBITS[current];
    const beacon = ex.beacons.find((b) => b.id === selectedBeacon);
    noteEl.innerHTML = noteMarkup(beacon || ex.defaultNote, Boolean(beacon));
    noteEl.classList.remove('swap');
    void noteEl.offsetWidth;
    noteEl.classList.add('swap', 'is-selected');
    noteEl.classList.toggle('is-selected', Boolean(beacon));
    noteEl.classList.toggle('is-default', !beacon);
    archive.classList.toggle('has-selection', Boolean(beacon));
    archive.querySelectorAll('.beacon').forEach((el) => {
      const active = el.dataset.beacon === selectedBeacon;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', String(active));
    });
    if (beacon && window.matchMedia('(max-width: 980px)').matches) {
      window.setTimeout(() => {
        noteEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      }, 90);
    }
  }

  function selectBeacon(id) {
    selectedBeacon = selectedBeacon === id ? null : id;
    renderNote();
  }

  function recenter() {
    cam.dragTX = 0;
    cam.dragTY = 0;
    cam.pointerTX = 0;
    cam.pointerTY = 0;
    cam.zoomT = 1;
  }

  function toggleGlide() {
    glideOn = !glideOn;
    glideBtn.setAttribute('aria-pressed', String(glideOn));
    glideBtn.innerHTML = `${icon(glideOn ? 'pause' : 'play', 14)} <span>Drift</span>`;
  }

  // ---- Input ------------------------------------------------------------
  archive.addEventListener('click', (event) => {
    const copyBtn = event.target.closest('[data-action="open-sheet"]');
    if (copyBtn) {
      openSheet(copyBtn.dataset.sheet);
      return;
    }
    if (event.target.closest('[data-note-close]')) {
      selectedBeacon = null;
      renderNote();
      return;
    }
    const exBtn = event.target.closest('[data-exhibit-btn]');
    if (exBtn) {
      setExhibit(exBtn.dataset.exhibitBtn);
      return;
    }
    const beacon = event.target.closest('.beacon');
    if (beacon) {
      selectBeacon(beacon.dataset.beacon);
      return;
    }
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'toggle-glide') toggleGlide();
    if (action === 'recenter') recenter();
  });

  scene.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    if (event.target.closest('.beacon')) return;
    cam.dragging = true;
    cam.lastX = event.clientX;
    cam.lastY = event.clientY;
    scene.classList.add('is-dragging');
    try {
      scene.setPointerCapture(event.pointerId);
    } catch (_) {
      /* pointer capture is a progressive enhancement */
    }
  });

  scene.addEventListener('pointermove', (event) => {
    if (cam.dragging) {
      const dx = event.clientX - cam.lastX;
      const dy = event.clientY - cam.lastY;
      cam.lastX = event.clientX;
      cam.lastY = event.clientY;
      cam.dragTX = clamp(cam.dragTX + dx * 0.17, -34, 34);
      cam.dragTY = clamp(cam.dragTY - dy * 0.12, -18, 18);
      cam.dragX += (cam.dragTX - cam.dragX) * 0.35;
      cam.dragY += (cam.dragTY - cam.dragY) * 0.35;
      return;
    }
    const rect = scene.getBoundingClientRect();
    cam.pointerTX = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
    cam.pointerTY = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
  });

  const endDrag = () => {
    cam.dragging = false;
    scene.classList.remove('is-dragging');
  };
  scene.addEventListener('pointerup', endDrag);
  scene.addEventListener('pointercancel', endDrag);
  scene.addEventListener('pointerleave', () => {
    if (!cam.dragging) {
      cam.pointerTX = 0;
      cam.pointerTY = 0;
    }
  });

  scene.addEventListener(
    'wheel',
    (event) => {
      if (document.body.dataset.view !== 'perspective') return;
      event.preventDefault();
      const factor = event.deltaY > 0 ? 0.92 : 1.08;
      cam.zoomT = clamp(cam.zoomT * factor, 0.72, 1.72);
    },
    { passive: false }
  );

  scene.addEventListener('dblclick', (event) => {
    if (!event.target.closest('.beacon')) recenter();
  });

  // ---- Camera loop ------------------------------------------------------
  function tick(t) {
    if (document.body.dataset.view === 'perspective') {
      const k = cam.dragging ? 0.55 : 0.08;
      cam.pointerX += (cam.pointerTX - cam.pointerX) * 0.065;
      cam.pointerY += (cam.pointerTY - cam.pointerY) * 0.065;
      cam.dragX += (cam.dragTX - cam.dragX) * k;
      cam.dragY += (cam.dragTY - cam.dragY) * k;
      cam.zoom += (cam.zoomT - cam.zoom) * 0.1;
      const glideX = glideOn ? Math.sin(t * 0.00021) * 2.2 : 0;
      const glideY = glideOn ? Math.cos(t * 0.00017) * 1.15 : 0;
      const rx = -cam.pointerY * 3.2 + cam.dragY + glideY;
      const ry = cam.pointerX * 4.6 + cam.dragX + glideX;
      const tx = -cam.pointerX * 11;
      const ty = -cam.pointerY * 7;
      cameraEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${cam.zoom.toFixed(4)}) rotateX(${rx.toFixed(
        3
      )}deg) rotateY(${ry.toFixed(3)}deg)`;
    }
    rafId = requestAnimationFrame(tick);
  }

  // ---- Sheet modal ------------------------------------------------------
  const sheetRoot = document.getElementById('sheetRoot');
  let sheetZoom = 1;
  let sheetKey = null;

  function paintSheet() {
    if (!sheetKey) return;
    const sheet = SHEETS[sheetKey];
    sheetRoot.innerHTML = `
      <div class="sheet-backdrop" data-close-sheet></div>
      <div class="sheet-panel" role="dialog" aria-modal="true" aria-label="${sheet.title}">
        <div class="sheet-bar">
          <div class="sheet-title-wrap">
            <span class="sheet-kicker">Original source · paper archive</span>
            <strong>${sheet.title}</strong>
            <span class="sheet-meta">${sheet.meta}</span>
          </div>
          <div class="sheet-tools">
            <button class="sheet-tool" type="button" data-sheet-zoom="out" aria-label="Zoom out">−</button>
            <span class="sheet-zoom-label" id="sheetZoomLabel">${Math.round(sheetZoom * 100)}%</span>
            <button class="sheet-tool" type="button" data-sheet-zoom="in" aria-label="Zoom in">+</button>
            <button class="sheet-close" type="button" data-close-sheet aria-label="Close original sheet">${icon('x', 20)}</button>
          </div>
        </div>
        <div class="sheet-scroll" id="sheetScroll">
          <img class="sheet-img" src="${sheet.src}" alt="${sheet.title}" style="width:${Math.round(sheet.baseWidth * sheetZoom)}px" draggable="false" />
        </div>
      </div>`;
  }

  function openSheet(key) {
    if (!SHEETS[key]) return;
    sheetKey = key;
    sheetZoom = 1;
    sheetRoot.hidden = false;
    paintSheet();
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => sheetRoot.classList.add('is-open'));
    sheetRoot.querySelector('.sheet-close')?.focus();
  }

  function closeSheet() {
    if (sheetRoot.hidden) return;
    sheetRoot.classList.remove('is-open');
    sheetKey = null;
    window.setTimeout(() => {
      if (!sheetRoot.classList.contains('is-open')) sheetRoot.hidden = true;
    }, 220);
    document.body.classList.remove('modal-open');
  }

  sheetRoot.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-sheet]')) {
      closeSheet();
      return;
    }
    const zoomBtn = event.target.closest('[data-sheet-zoom]');
    if (zoomBtn) {
      const scroller = sheetRoot.querySelector('#sheetScroll');
      const before = scroller
        ? {
            x: (scroller.scrollLeft + scroller.clientWidth / 2) / Math.max(1, scroller.scrollWidth),
            y: (scroller.scrollTop + scroller.clientHeight / 2) / Math.max(1, scroller.scrollHeight),
          }
        : null;
      sheetZoom = clamp(sheetZoom + (zoomBtn.dataset.sheetZoom === 'in' ? 0.25 : -0.25), 0.5, 2.5);
      paintSheet();
      const after = sheetRoot.querySelector('#sheetScroll');
      if (after && before) {
        after.scrollLeft = before.x * after.scrollWidth - after.clientWidth / 2;
        after.scrollTop = before.y * after.scrollHeight - after.clientHeight / 2;
      }
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !sheetRoot.hidden) {
      closeSheet();
      return;
    }
    if (document.body.dataset.view !== 'perspective') return;
    if (document.body.classList.contains('modal-open')) return;
    if (event.target.closest('input, textarea, select')) return;
    if (event.key === 'ArrowRight') setExhibit('lanes');
    if (event.key === 'ArrowLeft') setExhibit('labyrinth');
  });

  // Expose sheet opener for other parts if ever needed.
  window.addEventListener('relay:open-sheet', (event) => openSheet(event.detail));

  rafId = requestAnimationFrame(tick);
  return { setExhibit, recenter };
}
