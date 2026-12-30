import { Store } from './store.js';
import { initPerspective } from './perspective.js';
import { renderPatient, bloodTestModal, newRequestModal, getBloodTestSlots } from './patient.js';
import { renderPractice } from './practice.js';
import { icon } from './icons.js';

const VIEWS = ['perspective', 'patient', 'practice'];

const ui = {
  filter: 'all',
  selectedRequestId: null,
  patientRequestId: null,
  modalReqId: null,
  selectedSlot: null,
  toastTimer: 0,
  _resetWorkspace: true,
};

const modalRoot = document.getElementById('modalRoot');
const toastRoot = document.getElementById('toastRoot');
const navGlider = document.getElementById('navGlider');

/* ------------------------------------------------------------------ */
/* Patient request selection                                           */
/* ------------------------------------------------------------------ */

function selectedPatientRequest() {
  const list = Store.getPatientRequests('maya');
  let req = list.find((r) => r.id === ui.patientRequestId);
  if (!req) {
    req = Store.getCurrentPatientRequest();
    ui.patientRequestId = req ? req.id : null;
  }
  return { req, list };
}

function renderPatientView() {
  const { req, list } = selectedPatientRequest();
  renderPatient(req, list);
}

function renderPracticeView() {
  renderPractice(ui);
}

function renderAll() {
  renderPatientView();
  renderPracticeView();
}

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

function positionNavGlider() {
  const active = document.querySelector('.nav-item.is-active');
  if (!active || !navGlider) return;
  navGlider.style.width = `${active.offsetWidth}px`;
  navGlider.style.transform = `translateX(${active.offsetLeft}px)`;
}

function setView(view) {
  if (!VIEWS.includes(view)) view = 'perspective';
  const previous = document.body.dataset.view;
  document.body.dataset.view = view;

  for (const name of VIEWS) {
    const section = document.getElementById(`view-${name}`);
    if (!section) continue;
    const active = name === view;
    section.classList.toggle('is-active', active);
    section.setAttribute('aria-hidden', String(!active));
  }

  document.querySelectorAll('.nav-item').forEach((btn) => {
    const active = btn.dataset.view === view;
    btn.classList.toggle('is-active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  positionNavGlider();

  if (view === 'patient') {
    const root = document.getElementById('view-patient');
    if (root && previous !== 'patient') root.scrollTop = 0;
    renderPatientView();
  }
  if (view === 'practice') {
    renderPracticeView();
  }
}

function navigate(view) {
  if (!VIEWS.includes(view)) return;
  closeModal();
  if (location.hash === `#${view}`) {
    setView(view);
  } else {
    location.hash = view;
  }
}

function applyRoute() {
  const raw = location.hash.replace('#', '');
  const view = VIEWS.includes(raw) ? raw : 'perspective';
  if (!raw) history.replaceState(null, '', '#perspective');
  setView(view);
}

/* ------------------------------------------------------------------ */
/* Modals                                                              */
/* ------------------------------------------------------------------ */

function openModal(html, reqId = null) {
  ui.modalReqId = reqId;
  ui.selectedSlot = null;
  modalRoot.innerHTML = html;
  modalRoot.hidden = false;
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => {
    modalRoot.classList.add('is-open');
    modalRoot.querySelector('.modal-close')?.focus({ preventScroll: true });
  });
}

function closeModal() {
  if (!modalRoot || modalRoot.hidden) return;
  modalRoot.classList.remove('is-open');
  window.setTimeout(() => {
    if (!modalRoot.classList.contains('is-open')) {
      modalRoot.hidden = true;
      modalRoot.innerHTML = '';
      ui.modalReqId = null;
      ui.selectedSlot = null;
    }
  }, 220);
  if (!document.getElementById('sheetRoot')?.classList.contains('is-open')) {
    document.body.classList.remove('modal-open');
  }
}

function openBooking() {
  closeModal();
  dismissToast();
  const req = Store.getRequest(ui.patientRequestId) || Store.getCurrentPatientRequest();
  if (!req) return;
  const med = req.medicines.find(
    (m) => m.status === 'requested' && m.check.type === 'bloods' && m.check.status === 'requested'
  );
  if (!med) {
    showToast({ tone: 'amber', title: 'No booking needed', detail: 'There is no blood test waiting to be booked on this request.' });
    return;
  }
  openModal(bloodTestModal(req), req.id);
}

function chooseSlot(index) {
  ui.selectedSlot = index;
  modalRoot.querySelectorAll('.slot-btn').forEach((btn) => {
    const active = Number(btn.dataset.slot) === index;
    btn.classList.toggle('is-selected', active);
    btn.setAttribute('aria-checked', String(active));
  });
  const confirm = modalRoot.querySelector('#confirmBooking');
  if (confirm) confirm.disabled = false;
}

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

function iconForTone(tone) {
  if (tone === 'mint') return 'check';
  if (tone === 'amber') return 'clock';
  if (tone === 'blue') return 'calendar';
  if (tone === 'coral') return 'alert';
  if (tone === 'lime') return 'sparkles';
  return 'sparkles';
}

function dismissToast() {
  window.clearTimeout(ui.toastTimer);
  toastRoot.innerHTML = '';
}

function showToast({ title, detail = '', tone = 'mint', action = null, duration = 5200 }) {
  if (!title) return;
  window.clearTimeout(ui.toastTimer);
  const actionAttrs = action
    ? action.goto
      ? `data-goto="${action.goto}"`
      : `data-action="${action.action}"`
    : '';
  toastRoot.innerHTML = `
    <div class="toast toast--${tone}" role="status">
      <span class="toast-icon">${icon(iconForTone(tone), 18)}</span>
      <div class="toast-copy">
        <strong>${title}</strong>
        ${detail ? `<p>${detail}</p>` : ''}
        ${action ? `<button class="toast-action" type="button" ${actionAttrs}>${action.label} ${icon('arrowRight', 13)}</button>` : ''}
      </div>
      <button class="toast-close" type="button" data-action="dismiss-toast" aria-label="Dismiss notification">${icon('x', 15)}</button>
    </div>`;
  ui.toastTimer = window.setTimeout(dismissToast, duration);
}

/* ------------------------------------------------------------------ */
/* Small utilities                                                     */
/* ------------------------------------------------------------------ */

function downloadICS(req) {
  const apt = req.bloodsAppointment;
  if (!apt) return;
  const start = new Date(apt.iso);
  const end = new Date(start.getTime() + 15 * 60000);
  const stamp = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Relay Rx//Patient App//EN',
    'BEGIN:VEVENT',
    `UID:${req.id}-bloods@relay.local`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:Blood test (FBC & LFTs) — ${apt.location}`,
    `LOCATION:${apt.location}`,
    `DESCRIPTION:Booked from the Relay patient app for request ${req.id}.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `relay-blood-test-${req.id}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
}

function focusAfterRender(id) {
  requestAnimationFrame(() => {
    const el = document.getElementById(id);
    if (el) {
      el.focus({ preventScroll: true });
      const len = el.value.length;
      try {
        el.setSelectionRange(len, len);
      } catch (_) {
        /* some input types do not support selection ranges */
      }
    }
  });
}

function patientActionFor(req, newCheckStatus) {
  if (req.patientId !== 'maya') return null;
  if (newCheckStatus === 'requested') return { label: 'Open patient view', goto: 'patient' };
  return null;
}

/* ------------------------------------------------------------------ */
/* Reset                                                               */
/* ------------------------------------------------------------------ */

function resetDemo() {
  Store.reset();
  ui.filter = 'all';
  ui.selectedRequestId = null;
  ui.patientRequestId = Store.getCurrentPatientRequest()?.id || null;
  ui._resetWorkspace = true;
  closeModal();
  renderAll();
  showToast({
    tone: 'ink',
    title: 'Demo reset',
    detail: 'Both sides are back to the original shared record.',
  });
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

function handleAction(action, el) {
  const reqId = el.dataset.req;
  switch (action) {
    case 'close-modal':
      closeModal();
      break;
    case 'dismiss-toast':
      dismissToast();
      break;
    case 'reset-demo':
      resetDemo();
      break;
    case 'open-booking':
      openBooking();
      break;
    case 'choose-slot':
      chooseSlot(Number(el.dataset.slot));
      break;
    case 'confirm-booking': {
      if (ui.selectedSlot === null || !ui.modalReqId) return;
      const req = Store.getRequest(ui.modalReqId);
      const slot = getBloodTestSlots()[ui.selectedSlot];
      if (!req || !slot) return;
      const result = Store.bookBloodTest(req.id, {
        weekday: slot.weekday,
        day: slot.day,
        month: slot.month,
        time: slot.time,
        location: slot.location,
        label: slot.label,
        iso: slot.iso,
      });
      if (!result) return;
      const id = req.id;
      closeModal();
      ui.patientRequestId = id;
      renderAll();
      showToast({
        tone: 'blue',
        title: 'Blood test booked',
        detail: `${slot.label} · ${slot.location}. Your practice has been notified.`,
        action: { label: 'Open practice view', goto: 'practice' },
      });
      break;
    }
    case 'add-calendar': {
      const req = Store.getRequest(reqId);
      if (req) {
        downloadICS(req);
        showToast({
          tone: 'blue',
          title: 'Calendar file ready',
          detail: 'Open the downloaded .ics file to add your blood test.',
        });
      }
      break;
    }
    case 'mark-collected': {
      const result = Store.markCollected(reqId, el.dataset.med);
      if (!result) return;
      renderAll();
      if (result.complete) {
        showToast({
          tone: 'lime',
          title: 'Request complete',
          detail: 'Every medicine is collected. Nothing left open on paper or on screen.',
          action: { label: 'Start a new repeat', action: 'open-new-request' },
        });
      } else {
        showToast({
          tone: 'mint',
          title: `${result.med.name} marked as collected`,
          detail: 'The request stays open until every item is collected.',
        });
      }
      break;
    }
    case 'open-new-request': {
      dismissToast();
      openModal(newRequestModal(Store.hasCurrentBloods('maya')));
      break;
    }
    case 'select-patient-request': {
      ui.patientRequestId = reqId;
      renderPatientView();
      const root = document.getElementById('view-patient');
      if (root) root.scrollTop = 0;
      break;
    }
    case 'filter-queue': {
      ui.filter = el.dataset.filter;
      ui.selectedRequestId = null;
      ui._resetWorkspace = true;
      renderPracticeView();
      break;
    }
    case 'select-request': {
      ui.selectedRequestId = reqId;
      ui._resetWorkspace = true;
      renderPracticeView();
      break;
    }
    case 'issue-med': {
      const result = Store.issueMed(reqId, el.dataset.med);
      if (!result) return;
      const patient = Store.getPatient(result.req.patientId);
      ui.selectedRequestId = reqId;
      renderAll();
      showToast({
        tone: 'lime',
        title: `Issued ${result.med.name} ${result.med.strength}`,
        detail: `Sent to the dispensary queue · ${patient.name.split(' ')[0]}’s app is already updated.`,
        action: result.req.patientId === 'maya' ? { label: 'Open patient view', goto: 'patient' } : null,
      });
      break;
    }
    case 'issue-all': {
      const req = Store.getRequest(reqId);
      if (!req) return;
      const issued = Store.issueAllEligible(reqId);
      if (!issued.length) return;
      const patient = Store.getPatient(req.patientId);
      ui.selectedRequestId = reqId;
      renderAll();
      showToast({
        tone: 'lime',
        title: `${issued.length} medicine${issued.length > 1 ? 's' : ''} issued`,
        detail: `Dispensary queue updated · ${patient.name.split(' ')[0]}’s app refreshed instantly.`,
        action: req.patientId === 'maya' ? { label: 'Open patient view', goto: 'patient' } : null,
      });
      break;
    }
    case 'check-action': {
      const result = Store.checkAction(reqId, el.dataset.med);
      if (!result) return;
      const newStatus = result.med.check.status;
      const tone = newStatus === 'requested' ? 'amber' : newStatus === 'booked' ? 'blue' : 'mint';
      ui.selectedRequestId = reqId;
      renderAll();
      showToast({
        tone,
        title: result.title,
        detail: result.detail,
        action: patientActionFor(result.req, newStatus),
      });
      break;
    }
    case 'save-review': {
      const req = Store.getRequest(reqId);
      if (!req) return;
      Store.addEvent(
        req,
        'practice',
        'Review saved',
        'Request remains in the review queue with a full audit trail — no paper annotation needed.',
        'Review'
      );
      Store.save();
      ui.selectedRequestId = reqId;
      renderAll();
      showToast({
        tone: 'ink',
        title: 'Review saved',
        detail: 'Status and audit trail saved. No paper annotation needed.',
      });
      break;
    }
    default:
      break;
  }
}

/* ------------------------------------------------------------------ */
/* Event delegation                                                    */
/* ------------------------------------------------------------------ */

function onDocumentClick(event) {
  if (event.target.matches?.('[data-modal-backdrop]')) {
    closeModal();
    return;
  }

  const dismiss = event.target.closest('[data-action="dismiss-toast"]');
  if (dismiss) {
    dismissToast();
    return;
  }

  const goto = event.target.closest('[data-goto]');
  if (goto) {
    if (goto.closest('.toast')) dismissToast();
    navigate(goto.dataset.goto);
    return;
  }

  const viewBtn = event.target.closest('.nav-item[data-view]');
  if (viewBtn) {
    navigate(viewBtn.dataset.view);
    return;
  }

  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;
  const action = actionEl.dataset.action;
  if (actionEl.closest('.toast') && action !== 'dismiss-toast') dismissToast();
  handleAction(action, actionEl);
}

function onDocumentSubmit(event) {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  const kind = form.dataset.form;
  const reqId = form.dataset.req;
  const input = form.querySelector('input[name="message"]');

  if (kind === 'patient-message') {
    const result = Store.sendMessage(reqId, 'patient', input?.value);
    if (!result) return;
    ui.patientRequestId = reqId;
    renderAll();
    showToast({
      tone: 'ink',
      title: 'Message sent',
      detail: 'Your practice will see it in the review desk straight away.',
    });
    focusAfterRender('patientMessage');
    return;
  }

  if (kind === 'practice-message') {
    const result = Store.sendMessage(reqId, 'practice', input?.value);
    if (!result) return;
    ui.selectedRequestId = reqId;
    renderAll();
    showToast({
      tone: 'mint',
      title: 'Reply sent',
      detail: `${Store.getPatient(result.req.patientId).name.split(' ')[0]} will see it in the patient app.`,
    });
    focusAfterRender('practiceReply');
    return;
  }

  if (kind === 'new-request') {
    const ids = [...form.querySelectorAll('input[name="med"]:checked')].map((i) => i.value);
    if (!ids.length) {
      showToast({
        tone: 'amber',
        title: 'Choose at least one medicine',
        detail: 'Tick one or more items before sending your request.',
      });
      return;
    }
    const req = Store.createRepeatRequest(ids);
    if (!req) return;
    closeModal();
    ui.patientRequestId = req.id;
    ui.selectedRequestId = req.id;
    ui.filter = 'all';
    ui._resetWorkspace = true;
    renderAll();
    showToast({
      tone: 'mint',
      title: 'Request sent to your practice',
      detail: `${req.id} is now in the review queue.`,
      action: { label: 'Open practice view', goto: 'practice' },
    });
  }
}

function onKeydown(event) {
  if (modalRoot.hidden) return;
  if (event.key === 'Escape') {
    closeModal();
    return;
  }
  if (event.key !== 'Tab') return;
  const focusables = [
    ...modalRoot.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), [href], select, textarea, [tabindex]:not([tabindex="-1"])'
    ),
  ].filter((el) => el.offsetParent !== null);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */

function boot() {
  Store.init();
  ui.patientRequestId = Store.getCurrentPatientRequest()?.id || null;

  initPerspective();
  renderAll();

  document.addEventListener('click', onDocumentClick);
  document.addEventListener('submit', onDocumentSubmit);
  document.addEventListener('keydown', onKeydown);
  window.addEventListener('hashchange', applyRoute);
  window.addEventListener('resize', positionNavGlider);
  if (document.fonts?.ready) document.fonts.ready.then(positionNavGlider);

  applyRoute();
  requestAnimationFrame(positionNavGlider);
  window.setTimeout(positionNavGlider, 350);
}

boot();
