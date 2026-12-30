import { icon, medGlyph } from './icons.js';
import { Store, MEDS, getStatus, isRequestComplete } from './store.js';
import { escapeHTML, greeting, timeAgo, fmtDayLong, fmtClock } from './utils.js';

export function getBloodTestSlots() {
  const times = [
    ['08:40', 'Rudgwick Medical Centre', 2],
    ['11:20', 'Rudgwick Medical Centre', 3],
    ['09:10', 'Rudgwick Medical Centre', 5],
    ['14:30', 'Horsham Community Phlebotomy', 6],
  ];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  return times.map(([time, location, offset], index) => {
    const d = new Date(base);
    d.setDate(d.getDate() + offset);
    while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
    const [hh, mm] = time.split(':').map(Number);
    d.setHours(hh, mm, 0, 0);
    const weekday = dayNames[d.getDay()];
    const day = d.getDate();
    const month = monthNames[d.getMonth()];
    return {
      index,
      weekday,
      day,
      month,
      time,
      location,
      label: `${weekday} ${day} ${month} · ${time}`,
      iso: d.toISOString(),
    };
  });
}

function journeyState(req, status) {
  const checksOk = req.medicines.every((m) => m.check.status === 'ok');
  return [
    { label: 'Requested', state: 'done' },
    { label: 'Safety checks', state: checksOk ? 'done' : 'active' },
    {
      label: 'Released',
      state: status.released === status.total ? 'done' : status.released > 0 ? 'active' : 'pending',
    },
    {
      label: 'Collected',
      state: status.collected === status.total ? 'done' : status.allReleased ? 'active' : 'pending',
    },
  ];
}

function headlineFor(req, status) {
  if (status.key === 'complete') return 'All done. <em>Your medicines are with you.</em>';
  if (status.allReleased) return 'Everything is ready. <em>Collect whenever suits.</em>';
  const needsYou = status.requested + status.booked;
  if (needsYou > 0 && status.released > 0) {
    return `${status.released} of ${status.total} are ready. <em>${needsYou === 1 ? 'One' : needsYou} need${
      needsYou === 1 ? 's' : ''
    } you.</em>`;
  }
  if (status.requested > 0) return 'Almost there. <em>We need one thing from you.</em>';
  if (status.booked > 0) return 'Blood test booked. <em>We will take it from here.</em>';
  if (status.released > 0) {
    const left = status.total - status.released;
    return `${status.released} of ${status.total} are ready. <em>${left === 1 ? 'One is' : `${left} are`} in final checks.</em>`;
  }
  if (status.due > 0) return 'Your request is in. <em>We are checking one medicine.</em>';
  return 'Your request is in. <em>We are reviewing it now.</em>';
}

function medCard(req, med, status) {
  let chipClass = 'chip--neutral';
  let chipLabel = 'In review';
  let checkTone = 'neutral';
  let checkText = '';
  let actionHTML = '';

  if (med.status === 'collected') {
    chipClass = 'chip--mint';
    chipLabel = 'Collected';
    checkTone = 'ok';
    checkText = 'Collected and closed on your record';
  } else if (med.status === 'issued') {
    chipClass = 'chip--lime';
    chipLabel = 'Ready to collect';
    checkTone = 'ok';
    checkText = 'Waiting for you at the dispensary · no paper slip needed';
    actionHTML = `<button class="btn btn-ink btn-xs" type="button" data-action="mark-collected" data-req="${req.id}" data-med="${med.uid}">${icon(
      'check',
      14
    )} Mark as collected</button>`;
  } else if (med.check.status === 'requested') {
    chipClass = 'chip--coral';
    chipLabel = 'Action needed';
    checkTone = 'warn';
    checkText =
      med.check.type === 'bloods'
        ? 'Blood test needed before this medicine can be released'
        : 'Your practice needs a little more information';
    actionHTML =
      med.check.type === 'bloods'
        ? `<button class="btn btn-coral btn-xs" type="button" data-action="open-booking" data-req="${req.id}">${icon(
            'calendar',
            14
          )} Choose a time</button>`
        : '';
  } else if (med.check.status === 'booked') {
    chipClass = 'chip--blue';
    chipLabel = 'Blood test booked';
    checkTone = 'blue';
    checkText = req.bloodsAppointment
      ? `${req.bloodsAppointment.label} · ${req.bloodsAppointment.location}`
      : 'Appointment booked · results pending';
  } else if (med.check.status === 'due') {
    chipClass = 'chip--amber';
    chipLabel = 'Safety check';
    checkTone = 'warn';
    checkText =
      med.check.type === 'bloods'
        ? 'Your practice is checking whether a blood test is needed'
        : med.check.detail;
  } else {
    chipClass = 'chip--lavender';
    chipLabel = 'Being prepared';
    checkTone = 'ok';
    checkText =
      med.catalogId === 'methotrexate'
        ? 'Blood test received · final issue with your practice'
        : 'Safety check complete · with your practice for final issue';
  }

  return `
    <article class="med-card ${med.status === 'collected' ? 'is-collected' : ''}" style="--med:${MEDS[med.catalogId].color};--soft:${
      MEDS[med.catalogId].soft
    }">
      <div class="med-icon">${medGlyph(MEDS[med.catalogId].form)}</div>
      <div class="med-main">
        <div class="med-title-row">
          <h3>${med.name} <span>${med.strength}</span></h3>
          <span class="chip ${chipClass}">${chipLabel}</span>
        </div>
        <p class="med-dose">${MEDS[med.catalogId].dose} <span>·</span> ${MEDS[med.catalogId].quantity}</p>
        <p class="med-check med-check--${checkTone}">${icon(checkTone === 'warn' ? 'alert' : checkTone === 'blue' ? 'calendar' : 'check', 14)} ${checkText}</p>
        ${
          med.catalogId === 'estradiol'
            ? `<p class="med-note">${icon('paperclip', 12)} ${MEDS[med.catalogId].note}</p>`
            : ''
        }
      </div>
      ${actionHTML ? `<div class="med-cta">${actionHTML}</div>` : ''}
    </article>`;
}

function actionZone(req, status) {
  const blocked = req.medicines.find((m) => m.status === 'requested' && m.check.status === 'requested');
  const booked = req.medicines.find((m) => m.status === 'requested' && m.check.status === 'booked');
  const bloodsReady = req.medicines.find(
    (m) => m.catalogId === 'methotrexate' && m.status === 'requested' && m.check.status === 'ok'
  );

  if (status.key === 'complete') {
    return `
      <div class="action-card action-card--calm reveal" style="--d:.18s">
        <span class="action-icon">${icon('sparkles', 22)}</span>
        <div class="action-copy">
          <span class="action-kicker">All wrapped up</span>
          <h3>Nothing left to chase.</h3>
          <p>Every medicine on this request has been collected. If you need more, start a new request — it takes a few seconds.</p>
        </div>
        <button class="btn btn-ink btn-sm" type="button" data-action="open-new-request">${icon('plus', 15)} Start a repeat</button>
      </div>`;
  }

  if (blocked) {
    return `
      <div class="action-card action-card--urgent reveal" style="--d:.18s">
        <span class="action-icon">${icon('droplet', 22)}</span>
        <div class="action-copy">
          <span class="action-kicker">Action needed · one thing from you</span>
          <h3>Book a blood test to release ${blocked.name}.</h3>
          <p>Your practice needs a current <strong>FBC &amp; LFTs</strong> check before ${blocked.name} ${blocked.strength} can be issued. It takes about ten minutes at Rudgwick Medical Centre.</p>
        </div>
        <button class="btn btn-coral btn-sm" type="button" data-action="open-booking" data-req="${req.id}">${icon(
          'calendar',
          15
        )} Choose a time</button>
        <p class="action-foot">${icon('shield', 13)} The rest of your request can still be reviewed. ${blocked.name} stays safely on hold.</p>
      </div>`;
  }

  if (booked) {
    const slot = req.bloodsAppointment;
    return `
      <div class="action-card action-card--booked reveal" style="--d:.18s">
        <span class="action-icon">${icon('calendar', 22)}</span>
        <div class="action-copy">
          <span class="action-kicker">Blood test booked</span>
          <h3>${slot ? slot.label : 'Your appointment is booked'}</h3>
          <p>${slot ? slot.location : 'Rudgwick Medical Centre'} · FBC &amp; LFTs. No preparation needed — just turn up a few minutes early.</p>
        </div>
        <button class="btn btn-ink btn-sm" type="button" data-action="add-calendar" data-req="${req.id}">${icon(
          'calendar',
          15
        )} Add to calendar</button>
        <p class="action-foot">${icon('clock', 13)} Your practice is notified automatically. Results normally return within 48 hours.</p>
      </div>`;
  }

  if (!blocked && !booked && bloodsReady) {
    return `
      <div class="action-card action-card--calm reveal" style="--d:.18s">
        <span class="action-icon">${icon('check', 22)}</span>
        <div class="action-copy">
          <span class="action-kicker">Blood test received</span>
          <h3>Results are back — final checks are with your practice.</h3>
          <p>${bloodsReady.name} ${bloodsReady.strength} is no longer on hold. You will see it move to “Ready to collect” here as soon as it is issued.</p>
        </div>
      </div>`;
  }

  if (status.allReleased) {
    return `
      <div class="action-card action-card--calm reveal" style="--d:.18s">
        <span class="action-icon">${icon('pill', 22)}</span>
        <div class="action-copy">
          <span class="action-kicker">Ready when you are</span>
          <h3>No paper slip needed. Just your name and code.</h3>
          <p>Collect from the dispensary or your chosen pharmacy. Mark each medicine as collected below and we will close the request.</p>
        </div>
        <span class="collect-code"><span>Collection code</span><strong>${req.id}</strong></span>
      </div>`;
  }

  return '';
}

function timelineTone(actor) {
  if (actor === 'patient') return 'you';
  if (actor === 'practice') return 'practice';
  return 'auto';
}

function timelineActor(actor) {
  if (actor === 'patient') return 'You';
  if (actor === 'practice') return 'Practice';
  return 'Auto-check';
}

export function renderPatient(req, allMayaRequests = []) {
  const root = document.getElementById('view-patient');
  if (!root) return;
  const scrollTop = root.scrollTop;
  if (!req) {
    root.innerHTML = `<div class="patient-wrap"><p class="empty-note">No request found. Reset the demo to reload the shared record.</p></div>`;
    return;
  }

  const patient = Store.getPatient(req.patientId);
  const status = getStatus(req);
  const steps = journeyState(req, status);
  const releasedPct = status.total ? status.released / status.total : 0;
  const ringDash = 314.16 * (1 - releasedPct);
  const today = Date.now();
  const messages = req.messages || [];
  const events = req.events || [];

  const requestTabs =
    allMayaRequests.length > 1
      ? `
        <div class="patient-req-tabs" aria-label="Your requests">
          ${allMayaRequests
            .map((r) => {
              const s = getStatus(r);
              return `<button type="button" class="preq-tab ${r.id === req.id ? 'is-active' : ''}" data-action="select-patient-request" data-req="${r.id}">
                <span>${r.id}</span><small>${s.label}</small>
              </button>`;
            })
            .join('')}
        </div>`
      : '';

  root.innerHTML = `
    <div class="patient-wrap">
      <header class="patient-head">
        <div class="patient-head-copy">
          <p class="eyebrow">Patient side <span class="eyebrow-dot"></span> Shared care record</p>
          <h1>${greeting()}, <em>${patient.name.split(' ')[0]}.</em></h1>
          <p class="patient-lede">Your prescriptions, without the paper chase. Everything here is live with your practice — no need to call to ask what is happening.</p>
        </div>
        <div class="patient-head-side">
          <span class="live-chip"><span class="live-dot"></span> Synced with ${patient.gp}</span>
          <button class="btn btn-ink" type="button" data-action="open-new-request">${icon('plus', 16)} New request</button>
        </div>
      </header>
      ${requestTabs}

      <div class="patient-grid">
        <main class="patient-main">
          <article class="ticket reveal" style="--d:.05s">
            <div class="ticket-main">
              <div class="ticket-top">
                <span class="ticket-type">${req.typeLabel || 'Repeat prescription'}</span>
                <span class="ticket-id">${req.id}</span>
              </div>
              <h2>${headlineFor(req, status)}</h2>
              <p class="ticket-sub">This page updates itself the moment your practice reviews, issues or changes anything.</p>
              <ol class="journey" aria-label="Prescription progress">
                ${steps
                  .map((step, i) => {
                    const next = steps[i + 1];
                    const barState = !next ? 'none' : next.state === 'done' ? 'done' : next.state === 'active' ? 'active' : 'pending';
                    return `<li class="j-step is-${step.state} bar-${barState}">
                      <span class="j-dot">${step.state === 'done' ? icon('check', 14) : i + 1}</span>
                      <span class="j-label">${step.label}</span>
                    </li>`;
                  })
                  .join('')}
              </ol>
            </div>
            <div class="ticket-stub">
              <span class="stub-label">Released</span>
              <div class="stub-ring">
                <svg viewBox="0 0 120 120" aria-hidden="true">
                  <circle cx="60" cy="60" r="50" class="ring-bg" />
                  <circle cx="60" cy="60" r="50" class="ring-fg" style="--dash:${ringDash.toFixed(2)}" />
                </svg>
                <div class="stub-count"><strong>${status.released}</strong><span>/ ${status.total}</span></div>
              </div>
              <p class="stub-caption">${
                status.key === 'complete'
                  ? 'all collected'
                  : status.allReleased
                    ? 'ready to collect'
                    : `${status.released} ready · ${Math.max(0, status.total - status.released)} pending`
              }</p>
              <div class="barcode" aria-hidden="true"></div>
              <span class="stub-code">${patient.name.split(' ')[0].toUpperCase()} · ${req.id.split('-').pop()}</span>
            </div>
          </article>

          ${actionZone(req, status)}

          <section class="med-list reveal" style="--d:.26s" aria-labelledby="medsHeading">
            <div class="section-head">
              <div>
                <p class="eyebrow">Your medicines</p>
                <h2 id="medsHeading">${status.total} item${status.total === 1 ? '' : 's'} on this request</h2>
              </div>
              <span class="section-meta">${icon('lock', 13)} Shared with your practice</span>
            </div>
            <div class="med-stack">
              ${req.medicines.map((m) => medCard(req, m, status)).join('')}
            </div>
          </section>

          <section class="patient-note reveal" style="--d:.32s">
            <span class="patient-note-icon">${icon('paperclip', 16)}</span>
            <p><strong>No slip, clip or tray.</strong> Every handoff that used to happen on paper now happens here — and your practice sees exactly the same status you do.</p>
          </section>
        </main>

        <aside class="patient-side">
          <section class="side-card messages-card reveal" style="--d:.14s">
            <div class="side-card-head">
              <p class="eyebrow">Talk to your practice</p>
              <span class="reply-pill"><span class="live-dot"></span> Same-day reply</span>
            </div>
            <div class="care-team">
              <span class="care-avatar">CN</span>
              <div>
                <strong>CN Prescription Team</strong>
                <span>${patient.gp} · ${patient.doctor}</span>
              </div>
            </div>
            <div class="thread" id="patientThread">
              ${
                messages.length
                  ? messages
                      .map(
                        (m) => `<div class="bubble-row ${m.from === 'patient' ? 'is-me' : ''}">
                          <div class="bubble ${m.from === 'patient' ? 'bubble--me' : 'bubble--them'}">${escapeHTML(m.text)}</div>
                          <span class="bubble-time">${fmtClock(m.at)}</span>
                        </div>`
                      )
                      .join('')
                  : `<p class="thread-empty">No messages yet. Ask a question or tell your practice about a change.</p>`
              }
            </div>
            <form class="msg-form" data-form="patient-message" data-req="${req.id}" autocomplete="off">
              <label class="sr-only" for="patientMessage">Write a note to your practice</label>
              <input id="patientMessage" name="message" type="text" maxlength="600" placeholder="Write a note to your practice…" required />
              <button class="msg-send" type="submit" aria-label="Send message">${icon('send', 16)}</button>
            </form>
          </section>

          <section class="side-card timeline-card reveal" style="--d:.22s">
            <div class="side-card-head">
              <p class="eyebrow">Live timeline</p>
              <span class="timeline-count">${events.length} update${events.length === 1 ? '' : 's'}</span>
            </div>
            <ol class="timeline">
              ${events
                .slice(0, 12)
                .map(
                  (ev, i) => `<li class="tl-item tl-item--${timelineTone(ev.actor)} ${i === 0 ? 'is-latest' : ''}">
                    <span class="tl-dot">${ev.actor === 'patient' ? icon('user', 11) : ev.actor === 'practice' ? icon('stethoscope', 11) : icon('zap', 11)}</span>
                    <div class="tl-body">
                      <div class="tl-head"><span class="tl-actor">${timelineActor(ev.actor)}</span><time>${timeAgo(ev.at, today)}</time></div>
                      <strong>${escapeHTML(ev.title)}</strong>
                      <p>${escapeHTML(ev.detail)}</p>
                    </div>
                  </li>`
                )
                .join('')}
            </ol>
          </section>

          <section class="promise-card reveal" style="--d:.3s">
            <p class="eyebrow">Paper, reimagined</p>
            <h3>The paper version is still in the building. <em>You just don’t have to carry it.</em></h3>
            <ul class="promise-list">
              <li><span>Request slip</span>${icon('arrowRight', 13)}<strong>One shared request</strong></li>
              <li><span>Sticky note on script</span>${icon('arrowRight', 13)}<strong>An action on your page</strong></li>
              <li><span>Red tray, purple clip</span>${icon('arrowRight', 13)}<strong>A live status, instantly</strong></li>
            </ul>
          </section>
        </aside>
      </div>
      <p class="patient-foot">Demo record · ${patient.name} (${patient.age}) · NHS ${patient.nhs} · Data stays in this browser only.</p>
    </div>`;

  window.requestAnimationFrame(() => {
    root.scrollTop = scrollTop;
    const thread = root.querySelector('#patientThread');
    if (thread) thread.scrollTop = thread.scrollHeight;
  });
}

export function bloodTestModal(req) {
  const slots = getBloodTestSlots();
  const med = req.medicines.find((m) => m.catalogId === 'methotrexate');
  return `
    <div class="modal-backdrop" data-modal-backdrop>
      <div class="modal-card booking-modal" role="dialog" aria-modal="true" aria-labelledby="bookingTitle">
        <button class="modal-close" type="button" data-action="close-modal" aria-label="Close">${icon('x', 20)}</button>
        <p class="eyebrow">Blood test · FBC &amp; LFTs</p>
        <h2 id="bookingTitle">Choose a time that <em>suits you.</em></h2>
        <p class="modal-lede">This is the one thing holding ${med ? `${med.name} ${med.strength}` : 'your medicine'}. Pick a slot and your practice is notified straight away.</p>
        <div class="slot-grid" role="radiogroup" aria-label="Available blood test appointments">
          ${slots
            .map(
              (slot) => `<button class="slot-btn" type="button" role="radio" aria-checked="false" data-action="choose-slot" data-slot="${slot.index}">
                <span class="slot-day"><strong>${slot.weekday}</strong><span>${slot.day} ${slot.month}</span></span>
                <span class="slot-divider"></span>
                <span class="slot-info"><strong>${slot.time}</strong><span>${slot.location}</span></span>
                <span class="slot-radio">${icon('check', 13)}</span>
              </button>`
            )
            .join('')}
        </div>
        <div class="modal-foot">
          <span class="modal-hint">${icon('shield', 14)} Free NHS appointment · takes about 10 minutes</span>
          <div class="modal-actions">
            <button class="btn btn-ghost" type="button" data-action="close-modal">Not now</button>
            <button class="btn btn-ink" type="button" data-action="confirm-booking" id="confirmBooking" disabled>Confirm booking ${icon(
              'arrowRight',
              15
            )}</button>
          </div>
        </div>
      </div>
    </div>`;
}

export function newRequestModal(hasBloods) {
  const choices = [
    {
      id: 'ramipril',
      desc: 'Blood pressure · 1 capsule each morning',
      warn: false,
    },
    {
      id: 'sertraline',
      desc: 'Mental health · 1 tablet each morning',
      warn: false,
    },
    {
      id: 'methotrexate',
      desc: 'Specialist · 4 tablets once weekly',
      warn: !hasBloods,
    },
  ];
  return `
    <div class="modal-backdrop" data-modal-backdrop>
      <div class="modal-card request-modal" role="dialog" aria-modal="true" aria-labelledby="requestTitle">
        <button class="modal-close" type="button" data-action="close-modal" aria-label="Close">${icon('x', 20)}</button>
        <p class="eyebrow">New repeat request</p>
        <h2 id="requestTitle">What do you need <em>this month?</em></h2>
        <p class="modal-lede">Choose your usual medicines. Your practice will see the request in the review desk immediately — no form, no phone queue.</p>
        <form data-form="new-request" id="newRequestForm">
          <div class="choice-list">
            ${choices
              .map(({ id, desc, warn }) => {
                const med = MEDS[id];
                const checked = id !== 'methotrexate';
                return `<label class="med-choice">
                  <input type="checkbox" name="med" value="${id}" ${checked ? 'checked' : ''} />
                  <span class="choice-check">${icon('check', 14)}</span>
                  <span class="choice-glyph" style="--med:${med.color};--soft:${med.soft}">${medGlyph(med.form)}</span>
                  <span class="choice-copy">
                    <strong>${med.name} <span>${med.strength}</span></strong>
                    <small>${desc} · ${med.quantity}</small>
                    ${warn ? `<em>${icon('alert', 12)} Requires a current blood test — your practice will confirm first.</em>` : ''}
                  </span>
                </label>`;
              })
              .join('')}
          </div>
          <div class="modal-foot">
            <span class="modal-hint">${icon('lock', 14)} Goes to ${Store.getPatient('maya').gp}</span>
            <div class="modal-actions">
              <button class="btn btn-ghost" type="button" data-action="close-modal">Cancel</button>
              <button class="btn btn-ink" type="submit" id="sendRequestBtn">Send request ${icon('arrowRight', 15)}</button>
            </div>
          </div>
        </form>
      </div>
    </div>`;
}
