# Relay — prescription pathways, in perspective

**From a paper trail to a shared digital thread.** Relay translates the two CN prescription-handling flowcharts into a local, interactive web build:

1. **A forced-perspective archive** that turns both original process maps into spatial, animated exhibits.
2. **A working digital framework** with a **patient side** and a **practice side** that share one live record.

![Relay — perspective archive](docs/previews/perspective-insight.jpg)

## Run the local build

No build step and no runtime dependencies. Everything (fonts, images, CSS, JS) is bundled locally.

**Windows:** double-click **`start.bat`**.

Or from a terminal in this folder:

```bash
py -3 serve.py
# or
python serve.py
```

Open **http://127.0.0.1:4173/**. The server picks the next free port if 4173 is already in use and opens the browser automatically. Pass `--no-open` if you prefer not to.

```bash
py -3 serve.py --port 8080 --no-open
```

Deep links use hashes: `#perspective`, `#patient`, `#practice`.

> On macOS/Linux use `./start.sh` or `python3 serve.py`. Opening `index.html` directly from disk will not work because the app uses ES modules; the tiny local server exists for that reason.

## What is inside

| View | What it does |
| --- | --- |
| **01 · Perspective** | Two forced-perspective exhibits built from the original images. Drag to orbit, scroll to zoom, toggle camera drift, recenter, click numbered lights for a “paper → Relay” translation card, or open the full original sheet in a pan/zoom lightbox. |
| **02 · Patient** | Maya’s living prescription page: request status, 4-step journey, released-count ring, clear action cards, medicine list, blood-test booking, collection confirmation, new-repeat builder, live timeline, and a private thread with the practice. |
| **03 · Practice** | A review desk with queue, filters, per-medicine safety checks, issue / hold / request / record actions, patient replies, a “paper → digital” panel and a shared activity trail. |

![Relay — three lanes](docs/previews/perspective-three-lanes.jpg)

### Exhibit 01 — The Labyrinth

The detailed **CN Prescription Handling Process** map is suspended in a dark perspective chamber with animated flow routes, a moving sheen, camera parallax and six interactive lights:

- Two front doors (online requests vs. repeats)
- The 60+ HRT / contraception fork
- The information chase (depression, PPI, BP, HRT checks)
- The methotrexate red box
- Save & decide
- Pair up & post (red box, blue folder, clips)

### Exhibit 02 — Three Lanes

The simplified **Prescription Handling** map is split into three tall, depth-offset planes — **Repeat 28-day**, **Review & issue**, and **Online requests** — arranged as a glowing triptych with per-lane caps, beacons and paper-to-digital notes.

Both exhibits keep the original artwork available through **View original sheet** (with zoom controls) for full legibility.

### The shared loop

A single state layer (`localStorage`) powers both sides. Try this end-to-end story:

1. **Practice → Maya’s request** → click **Request blood test** on Methotrexate.
2. **Patient → Maya** → a coral action card appears: *“Book a blood test to release Methotrexate.”* Open **Choose a time**, pick a slot, confirm.
3. **Practice** → the request now shows **Bloods booked**; click **Record results**, then **Issue all eligible**.
4. **Patient** → all three medicines are **Ready to collect** with a collection code. Mark each as collected; the request completes.
5. **Patient** → **Start a repeat** / **New request**, select medicines and send. It lands at the top of the practice queue immediately.
6. Send a note from either side and watch the thread and activity trail update on the other.

Other seeded requests show different branches:

| Patient | Request | What it demonstrates |
| --- | --- | --- |
| **Maya Thompson**, 42 | Repeat · 28-day, 3 medicines | Methotrexate safety stop, patient booking, issuing, collection, new request |
| **Joan Bennett**, 54 | Repeat · 28-day, Estradiol patch | HRT under 60 · separate script flag, ready to issue |
| **Alan Whitfield**, 67 | Online request, Lansoprazole + Amlodipine | PPI questions sent → record answers → issue; unread patient message |
| **Priya Shah**, 38 | Online request, Desogestrel | Contraception e-consult complete, already issued and ready to collect |

Use **Reset demo** in the top bar at any time to restore the original shared record.

## How the paper process became digital

| Paper step from the maps | Relay translation |
| --- | --- |
| Online requests / 28-day repeats / outside-box repeats enter separately | One shared request record, whether it comes from the patient app or is logged by the practice |
| Search patient → click repeat template | Request already attached to the patient; no re-keying |
| Check out-of-issues and outstanding tests | A live **safety check per medicine** on the request |
| “Is the information already on record?” → note missing items on script | Each check is `Clear`, `Action`, `Sent` or `Booked`; missing information becomes a clear task |
| Methotrexate: **do not issue at −1; blood test first** | Hard safety hold. The medicine cannot be issued until results are recorded; the patient sees one clear action |
| Sticky note on script to advise awaiting bloods | Automatic patient notification and booking card; practice sees the same state |
| Print slip → verify → initials, date, quantity → purple/yellow clip → red tray / black folder | **Issue & dispense** sends one electronic handoff to the dispensary queue and updates the patient page |
| Save → choose print repeats / do not print / dispense later / outside agency | Explicit digital issue decisions with a shared audit trail rather than annotating a physical slip |
| Separate script for HRT under 60 | Separate HRT flag and generated-script event on issue |
| Queries go to dispensary team / notes only | Threaded messages stay attached to the request; new requests and questions follow one route |

## Preview gallery

| Patient side | Practice side |
| --- | --- |
| ![Patient view](docs/previews/patient-view.jpg) | ![Practice view](docs/previews/practice-view.jpg) |

<img src="docs/previews/patient-mobile.jpg" alt="Relay patient view on mobile" width="300" />

## Design & engineering notes

- **No framework, no bundler, no external requests.** Vanilla ES modules, modern CSS and hand-drawn inline SVG icons.
- **Local typography** — Instrument Serif, Manrope and IBM Plex Mono are bundled as `woff2` files under `assets/fonts`.
- **Perspective system** — CSS 3D transforms (`perspective`, `preserve-3d`, per-exhibit rotations), requestAnimationFrame camera easing, pointer drag, wheel zoom, ambient drift, SVG motion paths and layered lighting. The camera pauses when the view is not active.
- **Animations** — view cross-fades, nav glider, copy swap, ticket ring draw, timeline reveals, pulsing beacons, flowing dots, sheen and toast motion. All are disabled or reduced under `prefers-reduced-motion`.
- **State** — one `localStorage` key (`relay-rx-state-v1`). No server, no analytics, no real patient data; the record lives only in the browser used for the demo.
- **Accessibility** — semantic landmarks, labelled icon buttons, keyboard-operable beacons/controls, focus-visible rings, Escape to close dialogs, focus return/trap in modals, and reduced-motion handling. Keyboard shortcuts in the archive: `←` / `→` switch exhibits.
- **Responsive** — dedicated layouts at 1440, 1320, 1240, 1120, 980, 760 and 520 px. On small screens the archive becomes a scrollable editorial layout, the queue becomes a horizontal card rail and modals become bottom sheets.

### Project structure

```text
relay-rx/
├─ index.html                 App shell + fixed top navigation
├─ serve.py                   Tiny local static server (auto port, auto open)
├─ start.bat / start.sh       One-click launch helpers
├─ css/
│  └─ styles.css              Design tokens, 3D archive, patient/practice UI, responsive + reduced motion
├─ js/
│  ├─ app.js                  Routing, events, modals, toasts, actions, ICS download
│  ├─ store.js                Seeded shared record, status engine, mutations, persistence
│  ├─ perspective.js          Exhibit definitions, beacons, camera, lightbox, sheet zoom
│  ├─ patient.js              Patient renderer, blood-test + new-request modals
│  ├─ practice.js             Queue, workspace, safety checks, translation + audit panels
│  ├─ icons.js                Inline SVG icon set and medicine glyphs
│  └─ utils.js                Escaping, dates, relative time, motion helpers
├─ assets/
│  ├─ fonts/                  Bundled woff2 font files
│  └─ img/                    Original source sheets + extracted three-lane crops
└─ docs/previews/             Screenshots used in this README
```

### Source images

The two files that drive the archive live in `assets/img/`:

- `process-original.png` — **CN Prescription Handling Process** (2,954 × 4,190)
- `simplified-original.png` — **CN prescriptions – simplified** (1,170 × 2,016)
- `lane-repeat.png`, `lane-review.png`, `lane-online.png` — crops of the simplified sheet used for the triptych planes

The original diagrams and their wording remain the source of truth for the translation. This build is a conceptual, local-first prototype prepared for review; it is not a clinical system and must not be used with real patient data.
