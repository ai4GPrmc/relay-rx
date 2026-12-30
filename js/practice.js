import { icon, medGlyph } from './icons.js';
import { Store, MEDS, getStatus, checkActionLabel } from './store.js';
import { escapeHTML, timeAgo, fmtDayLong, fmtClock } from './utils.js';

const FILTERS = [
  ['all', 'All', 'All requests'],
  ['review', 'Review', 'Needs review'],
  ['waiting', 'Waiting', 'Waiting on patient'],
  ['ready', 'Ready', 'Ready to collect'],
  ['complete', 'Done', 'Completed'],
];

const TAG_LABELS = { ok: 'Clear', due: 'Action', requested: 'Sent', booked: 'Booked' };
const TAG_ICONS = { ok: 'check', due: 'alert', requested: 'clock', booked: 'calendar' };

function pill(status) {
  return `<span class="status-pill status-pill--${status.tone}"><span class="status-pill-dot"></span>${status.label}</span>`;
}

function avatar(patient) {
  return `<span class="p-avatar" style="--av:${patient.tint}">${patient.initials}</span>`;
}

function queueCard(req, selected) {
  const patient = Store.getPatient(req.patientId);
  const status = getStatus(req);
  const first = req.medicines[0];
  const medText = first
    ? `${first.name} ${first.strength}${req.medicines.length > 1 ? ` <span>+${req.medicines.length - 1}</span>` : ''}`
    : 'No items';
  const dueCount = req.medicines.filter((m) => m.status === 'requested' && m.check.status === 'due').length;
  const unread = Store.lastMessageIsFromPatient(req);
  return `
    <button class="queue-card ${selected ? 'is-selected' : ''}" type="button" data-action="select-request" data-req="${req.id}" aria-pressed="${selected}">
      <div class="qc-top">
        ${avatar(patient)}
        <div class="qc-who">
          <strong>${patient.name}</strong>
          <span>${patient.age} · ${req.typeLabel}</span>
        </div>
        <time class="qc-time" datetime="${new Date(req.createdAt).toISOString()}">${timeAgo(req.createdAt)}</time>
      </div>
      <div class="qc-meds">${icon('pill', 14)} <span>${medText}</span></div>
      <div class="qc-foot">
        <span class="qc-status qc-status--${status.tone}"><span></span>${status.label}</span>
        <span class="qc-flags">
          ${dueCount ? `<span class="qc-flag qc-flag--alert">${icon('alert', 12)} ${dueCount} safety alert${dueCount > 1 ? 's' : ''}</span>` : ''}
          ${unread ? `<span class="qc-flag qc-flag--msg">${icon('message', 12)} New message</span>` : ''}
        </span>
      </div>
    </button>`;
}

function flagStrip(req, status) {
  const due = req.medicines.find((m) => m.status === 'requested' && m.check.status === 'due');
  if (due) {
    return {
      tone: 'coral',
      icon: 'alert',
      strong: `${due.name} safety stop`,
      text: `${due.check.detail}. Do not issue until this check is clear.`,
    };
  }
  const requested = req.medicines.find((m) => m.status === 'requested' && m.check.status === 'requested');
  if (requested) {
    const isBloods = requested.check.type === 'bloods';
    return {
      tone: 'amber',
      icon: isBloods ? 'droplet' : 'clock',
      strong: isBloods ? 'Waiting on patient · blood test' : `Waiting on patient · ${requested.name}`,
      text: `${requested.check.detail}. You will see it here as soon as the patient responds.`,
    };
  }
  const booked = req.medicines.find((m) => m.status === 'requested' && m.check.status === 'booked');
  if (booked) {
    return {
      tone: 'blue',
      icon: 'calendar',
      strong: 'Bloods booked',
      text: `${booked.check.detail}. Record results when they return to unlock issue.`,
    };
  }
  if (status.key === 'complete') {
    return {
      tone: 'mint',
      icon: 'check',
      strong: 'Request complete',
      text: 'Every medicine has been collected. Closed cleanly — nothing left in a tray or folder.',
    };
  }
  if (status.allReleased) {
    return {
      tone: 'lime',
      icon: 'send',
      strong: 'All items issued',
      text: 'Sent to the dispensary queue and reflected in the patient app. Waiting for collection.',
    };
  }
  const eligible = req.medicines.filter((m) => m.status === 'requested' && m.check.status === 'ok').length;
  if (eligible > 0) {
    return {
      tone: 'lime',
      icon: 'check',
      strong: 'Cleared to issue',
      text: `${eligible} medicine${eligible > 1 ? 's have' : ' has'} passed every safety check. Issue when you are ready — no paper needed.`,
    };
  }
  return null;
}

function practiceMedRow(req, med) {
  const base = MEDS[med.catalogId];
  const check = med.check;
  let chipClass = 'pill--lavender';
  let chipLabel = 'Cleared to issue';
  let actionHTML = '';
  let checkTone = 'ok';

  if (med.status === 'collected') {
    chipClass = 'pill--mint';
    chipLabel = 'Collected';
    checkTone = 'ok';
    actionHTML = `<span class="done-stamp done-stamp--mint">${icon('check', 14)} Collected</span>`;
  } else if (med.status === 'issued') {
    chipClass = 'pill--lime';
    chipLabel = 'Issued · ready';
    checkTone = 'ok';
    actionHTML = `<span class="done-stamp done-stamp--lime">${icon('check', 14)} In dispensary queue</span>`;
  } else if (check.status === 'ok') {
    chipClass = 'pill--lavender';
    chipLabel = 'Cleared to issue';
    checkTone = 'ok';
    actionHTML = `<button class="btn btn-ink btn-sm" type="button" data-action="issue-med" data-req="${req.id}" data-med="${med.uid}">Issue &amp; dispense ${icon(
      'arrowRight',
      14
    )}</button>`;
  } else if (check.status === 'due') {
    chipClass = 'pill--coral';
    chipLabel = 'Safety hold';
    checkTone = 'warn';
    actionHTML = `<button class="btn btn-amber btn-sm" type="button" data-action="check-action" data-req="${req.id}" data-med="${med.uid}">${checkActionLabel(
      check
    )} ${icon('arrowRight', 14)}</button>`;
  } else if (check.status === 'requested') {
    chipClass = 'pill--amber';
    chipLabel = 'Awaiting patient';
    checkTone = 'warn';
    const cls = check.type === 'bloods' ? 'btn-outline-amber' : 'btn-amber';
    actionHTML = `<button class="btn ${cls} btn-sm" type="button" data-action="check-action" data-req="${req.id}" data-med="${med.uid}">${checkActionLabel(
      check
    )} ${icon('arrowRight', 14)}</button>`;
  } else if (check.status === 'booked') {
    chipClass = 'pill--blue';
    chipLabel = 'Bloods booked';
    checkTone = 'blue';
    actionHTML = `<button class="btn btn-blue btn-sm" type="button" data-action="check-action" data-req="${req.id}" data-med="${med.uid}">${checkActionLabel(
      check
    )} ${icon('arrowRight', 14)}</button>`;
  }

  return `
    <article class="pmed pmed--${med.status} ${med.status === 'requested' && check.status !== 'ok' ? 'pmed--blocked' : ''}" style="--med:${base.color};--soft:${base.soft}">
      <div class="pmed-glyph">${medGlyph(base.form)}</div>
      <div class="pmed-info">
        <div class="pmed-title-row">
          <h4>${med.name} <span>${med.strength}</span></h4>
          <span class="pill ${chipClass}">${chipLabel}</span>
        </div>
        <p class="pmed-dose">${base.dose} <span>·</span> ${base.quantity}${
          base.note ? ` <span class="pmed-note">${icon('paperclip', 11)} ${base.note}</span>` : ''
        }</p>
        <p class="pmed-check pmed-check--${checkTone}">${icon(checkTone === 'warn' ? 'alert' : checkTone === 'blue' ? 'calendar' : checkTone === 'ok' ? 'check' : 'clock', 13)} ${escapeHTML(
          check.detail
        )}</p>
      </div>
      <div class="pmed-action">${actionHTML}</div>
    </article>`;
}

function safetyPanel(req) {
  const checks = req.medicines.map((m) => ({ med: m, check: m.check }));
  const clear = checks.filter((c) => c.check.status === 'ok').length;
  const hasBloods = checks.some((c) => c.check.type === 'bloods');
  return `
    <section class="panel safety-panel">
      <div class="panel-head">
        <div>
          <p class="eyebrow">Clinical safety</p>
          <h3>Checks for this request</h3>
        </div>
        <span class="side-count">${clear}/${checks.length} clear</span>
      </div>
      <div class="check-list">
        ${checks
          .map(({ med, check }) => {
            const status = check.status;
            return `<div class="check-row check-row--${status}">
              <span class="check-mark">${icon(TAG_ICONS[status] || 'clock', 15)}</span>
              <div class="check-copy">
                <strong>${check.title}</strong>
                <span class="check-med">${med.name} ${med.strength}</span>
                <p>${escapeHTML(check.detail)}</p>
              </div>
              <span class="check-tag check-tag--${status}">${TAG_LABELS[status] || 'Sent'}</span>
            </div>`;
          })
          .join('')}
      </div>
      ${
        hasBloods
          ? `<p class="safety-rule">${icon('shield', 15)} <span><strong>Methotrexate rule:</strong> never issue at −1 without a current blood test. Relay enforces this automatically.</span></p>`
          : ''
      }
    </section>`;
}

function translationPanel() {
  return `
    <section class="panel translation-panel">
      <div class="panel-head">
        <div>
          <p class="eyebrow">Paper → digital</p>
          <h3>What just got replaced</h3>
        </div>
        <span class="side-count side-count--lime">${icon('sparkles', 12)} Built in</span>
      </div>
      <ul class="translation-list">
        <li><span class="tr-paper">Out-of-issues check + sticky note</span><span class="tr-arrow">${icon('arrowRight', 13)}</span><strong>One live check per medicine</strong></li>
        <li><span class="tr-paper">Print slip · initial · clip · red tray</span><span class="tr-arrow">${icon('arrowRight', 13)}</span><strong>Electronic issue to dispensary</strong></li>
        <li><span class="tr-paper">Chase the tray · annotate +1</span><span class="tr-arrow">${icon('arrowRight', 13)}</span><strong>Shared status on both sides</strong></li>
      </ul>
    </section>`;
}

function actorLabel(actor) {
  if (actor === 'patient') return 'Patient';
  if (actor === 'practice') return 'Practice';
  return 'Auto-check';
}

function auditPanel(req) {
  return `
    <section class="panel audit-panel">
      <div class="panel-head">
        <div>
          <p class="eyebrow">Shared activity</p>
          <h3>Digital paper trail</h3>
        </div>
        <span class="side-count">${req.events.length} event${req.events.length === 1 ? '' : 's'}</span>
      </div>
      <ol class="audit-list">
        ${req.events
          .map(
            (ev, i) => `<li class="audit-item audit-item--${ev.actor} ${i === 0 ? 'is-latest' : ''}">
              <span class="audit-dot">${icon(ev.actor === 'patient' ? 'user' : ev.actor === 'practice' ? 'stethoscope' : 'zap', 11)}</span>
              <div class="audit-body">
                <div class="audit-top"><span class="audit-actor">${actorLabel(ev.actor)}</span><span class="audit-tag">${escapeHTML(ev.tag || 'Update')}</span><time>${timeAgo(ev.at)}</time></div>
                <strong>${escapeHTML(ev.title)}</strong>
                <p>${escapeHTML(ev.detail)}</p>
              </div>
            </li>`
          )
          .join('')}
      </ol>
    </section>`;
}

function messagesPanel(req, patient) {
  const unread = Store.lastMessageIsFromPatient(req);
  return `
    <section class="panel practice-messages">
      <div class="panel-head">
        <div>
          <p class="eyebrow">Patient thread</p>
          <h3>Messages with ${patient.name.split(' ')[0]}</h3>
        </div>
        ${unread ? `<span class="new-msg-pill">${icon('message', 12)} New message</span>` : `<span class="side-count">${icon('lock', 12)} Private</span>`}
      </div>
      <div class="thread thread--practice" id="practiceThread">
        ${
          req.messages.length
            ? req.messages
                .map(
                  (m) => `<div class="bubble-row ${m.from === 'practice' ? 'is-me' : ''}">
                    <div class="bubble ${m.from === 'practice' ? 'bubble--me' : 'bubble--them'}">${escapeHTML(m.text)}</div>
                    <span class="bubble-time">${m.from === 'practice' ? 'Practice' : patient.name.split(' ')[0]} · ${fmtClock(m.at)}</span>
                  </div>`
                )
                .join('')
            : `<p class="thread-empty">No messages yet. Start the thread below.</p>`
        }
      </div>
      <form class="msg-form" data-form="practice-message" data-req="${req.id}" autocomplete="off">
        <label class="sr-only" for="practiceReply">Reply to ${patient.name}</label>
        <input id="practiceReply" name="message" type="text" maxlength="600" placeholder="Reply to ${patient.name.split(' ')[0]}…" required />
        <button class="msg-send" type="submit" aria-label="Send reply">${icon('send', 16)}</button>
      </form>
    </section>`;
}

function decisionBar(req, status) {
  const eligible = req.medicines.filter((m) => m.status === 'requested' && m.check.status === 'ok');
  const blockedCount = req.medicines.filter((m) => m.status === 'requested' && m.check.status !== 'ok').length;
  let title;
  let sub;
  if (eligible.length) {
    title = `${eligible.length} medicine${eligible.length > 1 ? 's' : ''} ready to issue`;
    sub = 'Sends straight to the dispensary queue and updates the patient app. No slip, clip or tray.';
  } else if (blockedCount) {
    title = 'Nothing ready to issue yet';
    sub = `${blockedCount} item${blockedCount > 1 ? 's' : ''} waiting on a safety step before release.`;
  } else if (status.key === 'complete') {
    title = 'Everything collected';
    sub = 'This request is closed. Nothing left open in a tray or folder.';
  } else {
    title = 'All items issued';
    sub = 'Any remaining step is with the dispensary or the patient.';
  }
  return `
    <div class="decision-bar">
      <div class="decision-copy">
        <span class="decision-icon">${icon('zap', 18)}</span>
        <div><strong>${title}</strong><span>${sub}</span></div>
      </div>
      <div class="decision-actions">
        <button class="btn btn-ghost-dark btn-sm" type="button" data-action="save-review" data-req="${req.id}">${icon('clipboard', 14)} Save review</button>
        <button class="btn btn-ink btn-sm" type="button" data-action="issue-all" data-req="${req.id}" ${eligible.length ? '' : 'disabled'}>Issue all eligible (${eligible.length}) ${icon(
          'arrowRight',
          14
        )}</button>
      </div>
    </div>`;
}

function workspaceMarkup(req, selectedPatientRequestId) {
  const patient = Store.getPatient(req.patientId);
  const status = getStatus(req);
  const flag = flagStrip(req, status);
  return `
    <header class="ws-head">
      <div class="ws-patient">
        ${avatar(patient)}
        <div class="ws-patient-copy">
          <div class="ws-name-row">
            <h2>${patient.name}</h2>
            <span class="ws-demog">${patient.age} · ${patient.sex} · NHS ${patient.nhs}</span>
          </div>
          <p class="ws-sub"><span>${req.id}</span><span>${req.typeLabel}</span><span>via ${req.channel}</span><span>${timeAgo(req.createdAt)}</span></p>
        </div>
      </div>
      <div class="ws-head-actions">
        ${pill(status)}
        ${
          req.patientId === 'maya'
            ? `<button class="btn btn-outline-ink btn-sm" type="button" data-goto="patient">${icon('eye', 15)} Open patient view</button>`
            : `<span class="proxy-note">${icon('clipboard', 14)} ${req.channel}</span>`
        }
      </div>
    </header>
    <div class="ws-scroll" id="wsScroll">
      ${flag ? `<div class="ws-flag ws-flag--${flag.tone}">${icon(flag.icon, 16)}<span><strong>${flag.strong}</strong> ${escapeHTML(flag.text)}</span></div>` : ''}
      <div class="ws-grid">
        <div class="ws-main">
          <section class="panel request-panel">
            <div class="panel-head">
              <div>
                <p class="eyebrow">Requested items</p>
                <h3>${req.medicines.length} medicine${req.medicines.length === 1 ? '' : 's'} to review</h3>
              </div>
              <span class="side-count">${status.released}/${status.total} released</span>
            </div>
            <div class="pmed-list">
              ${req.medicines.map((m) => practiceMedRow(req, m)).join('')}
            </div>
            ${req.note ? `<p class="request-note">${icon('message', 13)} <span>${escapeHTML(req.note)}</span></p>` : ''}
            ${decisionBar(req, status)}
          </section>
          ${messagesPanel(req, patient)}
        </div>
        <aside class="ws-side">
          ${safetyPanel(req)}
          ${translationPanel()}
          ${auditPanel(req)}
        </aside>
      </div>
    </div>`;
}

export function renderPractice(ui) {
  const root = document.getElementById('view-practice');
  if (!root) return;
  const prevScroll = root.querySelector('#wsScroll')?.scrollTop || 0;
  const filter = FILTERS.some(([key]) => key === ui.filter) ? ui.filter : 'all';
  ui.filter = filter;
  let filtered = Store.getQueue(filter);
  let selected = filtered.find((r) => r.id === ui.selectedRequestId);

  // If the selected request moves out of the active filter (for example after
  // requesting bloods), keep it in view by falling back to "All" rather than
  // jumping the reviewer to a different patient mid-task.
  if (!selected && ui.selectedRequestId && filter !== 'all') {
    const previous = Store.getRequest(ui.selectedRequestId);
    if (previous) {
      ui.filter = 'all';
      filtered = Store.getQueue('all');
      selected = previous;
    }
  }
  if (!selected) {
    selected = filtered[0] || null;
    ui.selectedRequestId = selected ? selected.id : null;
    ui._resetWorkspace = true;
  }
  const counts = Store.getCounts();
  const activeFilter = ui.filter;

  root.innerHTML = `
    <div class="practice-shell">
      <aside class="queue" aria-label="Request queue">
        <div class="queue-head">
          <p class="eyebrow light">Practice side <span class="eyebrow-dot"></span> Review desk</p>
          <h1>Today’s <em>queue.</em></h1>
          <div class="queue-meta"><span>${fmtDayLong()}</span><span>${counts.all} request${counts.all === 1 ? '' : 's'}</span></div>
        </div>
        <div class="queue-filters" role="tablist" aria-label="Filter requests by status">
          ${FILTERS.map(
            ([key, label, full]) => `<button class="q-filter ${key === activeFilter ? 'is-active' : ''}" type="button" role="tab" aria-selected="${
              key === activeFilter
            }" aria-label="${full}" data-action="filter-queue" data-filter="${key}">${label}<span>${counts[key]}</span></button>`
          ).join('')}
        </div>
        <div class="queue-list" id="queueList">
          ${
            filtered.length
              ? filtered.map((req) => queueCard(req, selected && req.id === selected.id)).join('')
              : `<div class="queue-empty"><span>${icon('check', 22)}</span><strong>Nothing here</strong><p>No requests match this view.</p></div>`
          }
        </div>
        <div class="queue-foot">
          <span class="queue-foot-mark">${icon('zap', 16)}</span>
          <div><strong>0 paper handoffs</strong><span>Every action here replaces a slip, clip or tray.</span></div>
        </div>
      </aside>
      <main class="workspace">
        ${
          selected
            ? workspaceMarkup(selected, ui.selectedPatientRequestId)
            : `<div class="ws-empty">
                <span class="ws-empty-icon">${icon('sparkles', 28)}</span>
                <p class="eyebrow">All clear</p>
                <h2>Nothing in this queue.</h2>
                <p>No requests match this filter right now. Switch back to all requests, or create one from the patient side.</p>
                <div class="ws-empty-actions">
                  <button class="btn btn-ink btn-sm" type="button" data-action="filter-queue" data-filter="all">Show all requests</button>
                  <button class="btn btn-ghost-dark btn-sm" type="button" data-goto="patient">Open patient view ${icon('arrowRight', 14)}</button>
                </div>
              </div>`
        }
      </main>
    </div>`;

  window.requestAnimationFrame(() => {
    const ws = root.querySelector('#wsScroll');
    if (ws) ws.scrollTop = ui._resetWorkspace ? 0 : prevScroll;
    ui._resetWorkspace = false;
    const thread = root.querySelector('#practiceThread');
    if (thread) thread.scrollTop = thread.scrollHeight;
  });
}
