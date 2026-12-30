import { uid } from './utils.js';

const STORAGE_KEY = 'relay-rx-state-v1';
const STATE_VERSION = 1;

export const MEDS = {
  ramipril: {
    catalogId: 'ramipril',
    name: 'Ramipril',
    strength: '5 mg',
    form: 'Capsule',
    dose: '1 capsule each morning',
    quantity: '28 capsules',
    category: 'bp',
    categoryLabel: 'Blood pressure',
    color: '#238D75',
    soft: '#DDF1E9',
    check: {
      type: 'bp',
      title: 'Recent blood pressure',
      detail: 'BP recorded 3 days ago · 128/82 mmHg',
      status: 'ok',
    },
  },
  sertraline: {
    catalogId: 'sertraline',
    name: 'Sertraline',
    strength: '50 mg',
    form: 'Tablet',
    dose: '1 tablet each morning',
    quantity: '28 tablets',
    category: 'mental_health',
    categoryLabel: 'Mental health',
    color: '#3B82D6',
    soft: '#DCEAFB',
    check: {
      type: 'dep',
      title: 'Depression review · PHQ-9 & GAD-7',
      detail: 'Scores recorded 42 days ago · stable',
      status: 'ok',
    },
  },
  methotrexate: {
    catalogId: 'methotrexate',
    name: 'Methotrexate',
    strength: '2.5 mg',
    form: 'Tablet',
    dose: '4 tablets once weekly',
    quantity: '4 tablets',
    category: 'specialist',
    categoryLabel: 'Specialist',
    color: '#DE5B48',
    soft: '#FBE2DC',
    check: {
      type: 'bloods',
      title: 'Blood test before issue',
      detail: 'FBC & LFTs due · no current result on file',
      status: 'due',
    },
  },
  lansoprazole: {
    catalogId: 'lansoprazole',
    name: 'Lansoprazole',
    strength: '30 mg',
    form: 'Capsule',
    dose: '1 capsule each morning',
    quantity: '28 capsules',
    category: 'ppi',
    categoryLabel: 'Stomach protection',
    color: '#C9862D',
    soft: '#FAEAD2',
    check: {
      type: 'ppi',
      title: 'PPI questions',
      detail: 'Questionnaire sent · awaiting patient answers',
      status: 'requested',
    },
  },
  amlodipine: {
    catalogId: 'amlodipine',
    name: 'Amlodipine',
    strength: '5 mg',
    form: 'Tablet',
    dose: '1 tablet each morning',
    quantity: '28 tablets',
    category: 'bp',
    categoryLabel: 'Blood pressure',
    color: '#238D75',
    soft: '#DDF1E9',
    check: {
      type: 'bp',
      title: 'Recent blood pressure',
      detail: 'BP recorded 12 days ago · 134/86 mmHg',
      status: 'ok',
    },
  },
  desogestrel: {
    catalogId: 'desogestrel',
    name: 'Desogestrel',
    strength: '75 µg',
    form: 'Tablet',
    dose: '1 tablet daily',
    quantity: '84 tablets',
    category: 'contraception',
    categoryLabel: 'Contraception',
    color: '#6B5BD9',
    soft: '#E7E3FB',
    check: {
      type: 'econsult',
      title: 'Contraception e-consult',
      detail: 'Annual review complete 18 days ago · BP 118/74',
      status: 'ok',
    },
  },
  estradiol: {
    catalogId: 'estradiol',
    name: 'Estradiol',
    strength: '50 µg',
    form: 'Patch',
    dose: '1 patch twice weekly',
    quantity: '8 patches',
    category: 'hrt',
    categoryLabel: 'HRT',
    color: '#C75D77',
    soft: '#F8E1E7',
    note: 'Under 60 · separate script',
    check: {
      type: 'hrt',
      title: 'HRT e-consult & review',
      detail: 'HRT review complete 3 months ago · under 60: separate script',
      status: 'ok',
    },
  },
};

export const CHECK_META = {
  bloods: {
    dueLabel: 'Request blood test',
    resolveLabel: 'Record results',
    dueNext: 'requested',
  },
  ppi: { dueLabel: 'Send PPI questions', resolveLabel: 'Record answers', dueNext: 'requested' },
  bp: { dueLabel: 'Record BP now', resolveLabel: '', dueNext: 'ok' },
  dep: { dueLabel: 'Record PHQ/GAD', resolveLabel: '', dueNext: 'ok' },
  econsult: { dueLabel: 'Send e-consult', resolveLabel: 'Review e-consult', dueNext: 'requested' },
  hrt: { dueLabel: 'Start HRT review', resolveLabel: 'Record HRT review', dueNext: 'requested' },
};

export function checkActionLabel(check) {
  const meta = CHECK_META[check.type] || CHECK_META.bloods;
  if (check.status === 'due') return meta.dueLabel;
  if (check.status === 'requested') {
    if (check.type === 'bloods') return 'Mark bloods booked';
    return meta.resolveLabel || 'Record review';
  }
  if (check.status === 'booked') return meta.resolveLabel || 'Record results';
  return '';
}

export function isRequestComplete(req) {
  return req.medicines.length > 0 && req.medicines.every((m) => m.status === 'collected');
}

export function getStatus(req) {
  const meds = req.medicines;
  const total = meds.length;
  const collected = meds.filter((m) => m.status === 'collected').length;
  const released = meds.filter((m) => m.status === 'issued' || m.status === 'collected').length;
  const due = meds.filter((m) => m.status === 'requested' && m.check.status === 'due').length;
  const requested = meds.filter((m) => m.status === 'requested' && m.check.status === 'requested').length;
  const booked = meds.filter((m) => m.status === 'requested' && m.check.status === 'booked').length;
  const allReleased = total > 0 && released === total;

  let key = 'review';
  let label = 'Needs review';
  let group = 'review';
  let tone = 'lavender';

  if (collected === total && total > 0) {
    key = 'complete';
    label = 'Completed';
    group = 'complete';
    tone = 'mint';
  } else if (requested > 0) {
    key = 'awaiting';
    label = 'Awaiting patient';
    group = 'waiting';
    tone = 'amber';
  } else if (booked > 0) {
    key = 'booked';
    label = 'Bloods booked';
    group = 'waiting';
    tone = 'blue';
  } else if (due > 0) {
    key = 'safety';
    label = released > 0 ? 'Partly issued' : 'Safety alert';
    group = 'review';
    tone = 'coral';
  } else if (allReleased) {
    key = 'ready';
    label = 'Ready to collect';
    group = 'ready';
    tone = 'lime';
  }

  return {
    key,
    label,
    group,
    tone,
    total,
    released,
    collected,
    due,
    requested,
    booked,
    allReleased,
    pending: total - collected,
  };
}

function makeMed(uidValue, catalogId, checkOverrides = {}) {
  const base = MEDS[catalogId];
  if (!base) throw new Error(`Unknown medicine: ${catalogId}`);
  return {
    uid: uidValue,
    catalogId,
    name: base.name,
    strength: base.strength,
    status: 'requested',
    check: { ...base.check, ...checkOverrides },
    issuedAt: null,
    collectedAt: null,
  };
}

function eventAt(now, minutesAgo, actor, title, detail, tag) {
  return { id: uid('ev'), at: now - minutesAgo * 60000, actor, title, detail, tag };
}

function messageAt(now, minutesAgo, from, text) {
  return { id: uid('msg'), at: now - minutesAgo * 60000, from, text };
}

function requestId(now, seq) {
  const d = new Date(now);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `RX-${dd}${mm}-${String(seq).padStart(3, '0')}`;
}

function seedRequestMeta(patient, now, minutesAgo, extra = {}) {
  return {
    patientId: patient.id,
    type: 'repeat',
    ...extra,
    createdAt: now - minutesAgo * 60000,
    updatedAt: now - (extra.updatedMinutesAgo || minutesAgo) * 60000,
    bloodsAppointment: null,
    messages: [],
    events: [],
  };
}

export function createSeedState() {
  const now = Date.now();

  const patients = {
    maya: {
      id: 'maya',
      name: 'Maya Thompson',
      age: 42,
      initials: 'MT',
      tint: '#C8F169',
      sex: 'Female',
      dob: '14 March 1984',
      nhs: '485 777 3456',
      phone: '07700 900 284',
      address: '12 Meadow Lane, Rudgwick, RH12 3AB',
      gp: 'Rudgwick Medical Centre',
      doctor: 'Dr S. Okafor',
    },
    alan: {
      id: 'alan',
      name: 'Alan Whitfield',
      age: 67,
      initials: 'AW',
      tint: '#FFBE7D',
      sex: 'Male',
      dob: '2 September 1959',
      nhs: '612 440 1938',
      phone: '07700 900 311',
      address: '4 Mill Cottages, Rudgwick, RH12 3DG',
      gp: 'Rudgwick Medical Centre',
      doctor: 'Dr S. Okafor',
    },
    priya: {
      id: 'priya',
      name: 'Priya Shah',
      age: 38,
      initials: 'PS',
      tint: '#C5BEFF',
      sex: 'Female',
      dob: '21 June 1988',
      nhs: '739 100 5521',
      phone: '07700 900 462',
      address: '27 Church Street, Rudgwick, RH12 3EX',
      gp: 'Rudgwick Medical Centre',
      doctor: 'Dr L. Hart',
    },
    joan: {
      id: 'joan',
      name: 'Joan Bennett',
      age: 54,
      initials: 'JB',
      tint: '#98E4D2',
      sex: 'Female',
      dob: '8 January 1972',
      nhs: '504 238 7710',
      phone: '07700 900 128',
      address: '9 Weald Close, Rudgwick, RH12 3LN',
      gp: 'Rudgwick Medical Centre',
      doctor: 'Dr L. Hart',
    },
  };

  // --- Maya: the patient-side demo request -------------------------------
  const mayaMeds = [
    makeMed('maya-ramipril', 'ramipril'),
    makeMed('maya-sertraline', 'sertraline'),
    makeMed('maya-methotrexate', 'methotrexate'),
  ];
  const mayaEvents = [
    eventAt(
      now,
      11,
      'system',
      'Automated safety checks complete',
      '2 clear · 1 needs a blood test before Methotrexate can be issued',
      'Safety check'
    ),
    eventAt(
      now,
      12,
      'patient',
      'Repeat request submitted',
      '3 medicines requested from the patient app · 28-day cycle',
      'Request'
    ),
  ];
  const mayaRequest = {
    ...seedRequestMeta(patients.maya, now, 12, {
      typeLabel: 'Repeat · 28-day',
      channel: 'Patient app',
      note: 'Patient note: nothing has changed since my last review.',
    }),
    id: requestId(now, 18),
    medicines: mayaMeds,
    events: mayaEvents,
    messages: [
      messageAt(
        now,
        10,
        'practice',
        'Hello Maya — if anything changes or you have a question, leave us a note here.'
      ),
    ],
  };

  // --- Alan: PPI questions already sent, awaiting answers -----------------
  const alanMeds = [
    makeMed('alan-lansoprazole', 'lansoprazole', {
      detail: 'Questionnaire sent · awaiting patient answers',
      status: 'requested',
    }),
    makeMed('alan-amlodipine', 'amlodipine'),
  ];
  const alanRequest = {
    ...seedRequestMeta(patients.alan, now, 26, {
      typeLabel: 'Online prescription request',
      channel: 'Online account',
      note: 'Please can I have another month of my usual tablets?',
    }),
    id: requestId(now, 17),
    medicines: alanMeds,
    events: [
      eventAt(
        now,
        24,
        'practice',
        'PPI questions sent',
        'Lansoprazole 30 mg held · patient asked about symptoms and ongoing need',
        'Follow-up'
      ),
      eventAt(
        now,
        25,
        'system',
        'Safety check passed for 1 medicine',
        'Amlodipine 5 mg · BP recorded 12 days ago',
        'Safety check'
      ),
      eventAt(now, 26, 'patient', 'Online request received', '2 medicines requested from online account', 'Request'),
    ],
    messages: [
      messageAt(now, 8, 'patient', "Thanks — I'll send the questionnaire back today."),
      messageAt(
        now,
        23,
        'practice',
        "We've sent you a short PPI questionnaire. Once it's back, we can release Lansoprazole."
      ),
    ],
  };

  // --- Priya: already issued, ready to collect -----------------------------
  const priyaMeds = [makeMed('priya-desogestrel', 'desogestrel')];
  priyaMeds[0].status = 'issued';
  priyaMeds[0].issuedAt = now - 34 * 60000;
  const priyaRequest = {
    ...seedRequestMeta(patients.priya, now, 62, {
      typeLabel: 'Online prescription request',
      channel: 'Online account',
      note: 'Repeat contraception, no changes.',
      updatedMinutesAgo: 34,
    }),
    id: requestId(now, 16),
    medicines: priyaMeds,
    events: [
      eventAt(
        now,
        34,
        'practice',
        'Desogestrel 75 µg issued to dispensary',
        'Electronic issue · patient notified · no slip, clip or tray',
        'Issue'
      ),
      eventAt(
        now,
        61,
        'system',
        'Safety check passed',
        'Desogestrel 75 µg · contraception e-consult complete',
        'Safety check'
      ),
      eventAt(now, 62, 'patient', 'Online request received', '1 medicine requested from online account', 'Request'),
    ],
    messages: [
      messageAt(
        now,
        33,
        'practice',
        "Your prescription has gone to the dispensary. We'll let you know as soon as it's ready."
      ),
    ],
  };

  // --- Joan: HRT under 60, separate script, ready to issue ----------------
  const joanMeds = [makeMed('joan-estradiol', 'estradiol')];
  const joanRequest = {
    ...seedRequestMeta(patients.joan, now, 125, {
      typeLabel: 'Repeat · 28-day',
      channel: 'Phone request',
      note: 'Caller confirmed no changes to patches.',
      updatedMinutesAgo: 123,
    }),
    id: requestId(now, 15),
    medicines: joanMeds,
    events: [
      eventAt(
        now,
        123,
        'system',
        'Separate HRT script prepared',
        'Estradiol 50 µg patch · under 60 · separate prescription flagged as 4-weekly',
        'Safety check'
      ),
      eventAt(
        now,
        124,
        'system',
        'Safety check passed',
        'Estradiol 50 µg patch · HRT review complete 3 months ago',
        'Safety check'
      ),
      eventAt(now, 125, 'practice', 'Phone repeat request logged', '1 medicine requested on behalf of patient', 'Request'),
    ],
    messages: [
      messageAt(now, 122, 'practice', "We've received your repeat request and your HRT review is up to date."),
    ],
  };

  return {
    version: STATE_VERSION,
    nextSeq: 19,
    patients,
    requests: [mayaRequest, alanRequest, priyaRequest, joanRequest],
  };
}

class StoreClass {
  constructor() {
    this.state = null;
  }

  init() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === STATE_VERSION && Array.isArray(parsed.requests)) {
          this.state = parsed;
          return;
        }
      }
    } catch (error) {
      console.warn('Could not read saved Relay state; starting fresh.', error);
    }
    this.state = createSeedState();
    this.save();
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (error) {
      console.warn('Could not persist Relay state.', error);
    }
  }

  reset() {
    this.state = createSeedState();
    this.save();
  }

  getPatient(id) {
    return this.state.patients[id];
  }

  getRequest(id) {
    return this.state.requests.find((r) => r.id === id) || null;
  }

  getPatientRequests(patientId) {
    return this.state.requests.filter((r) => r.patientId === patientId);
  }

  getCurrentPatientRequest() {
    const list = this.getPatientRequests('maya');
    if (!list.length) return null;
    return list.find((r) => !isRequestComplete(r)) || list[0];
  }

  getQueue(filter = 'all') {
    const score = (req) => {
      const status = getStatus(req);
      if (req.medicines.some((m) => m.status === 'requested' && m.check.status === 'due')) return 0;
      if (status.group === 'review') return 1;
      if (status.group === 'waiting') return 2;
      if (status.group === 'ready') return 3;
      return 4;
    };
    const requests = [...this.state.requests].sort((a, b) => {
      const diff = score(a) - score(b);
      return diff !== 0 ? diff : b.createdAt - a.createdAt;
    });
    if (filter === 'all') return requests;
    return requests.filter((req) => getStatus(req).group === filter);
  }

  getCounts() {
    const counts = { all: this.state.requests.length, review: 0, waiting: 0, ready: 0, complete: 0 };
    for (const req of this.state.requests) counts[getStatus(req).group] += 1;
    return counts;
  }

  addEvent(req, actor, title, detail, tag) {
    const at = Date.now();
    req.events.unshift({ id: uid('ev'), at, actor, title, detail, tag });
    req.updatedAt = at;
  }

  hasCurrentBloods(patientId) {
    return this.getPatientRequests(patientId).some((r) =>
      r.medicines.some((m) => m.catalogId === 'methotrexate' && m.check.status === 'ok')
    );
  }

  createRepeatRequest(catalogIds) {
    const ids = [...new Set(catalogIds)].filter((id) => MEDS[id]);
    if (!ids.length) return null;
    const now = Date.now();
    const patient = this.getPatient('maya');
    const bloodsOk = this.hasCurrentBloods('maya');

    const medicines = ids.map((id) => {
      if (id === 'methotrexate') {
        return makeMed(
          uid('med'),
          id,
          bloodsOk
            ? { status: 'ok', detail: 'Bloods current · FBC & LFTs normal' }
            : { status: 'due', detail: 'FBC & LFTs due · no current result on file' }
        );
      }
      return makeMed(uid('med'), id);
    });

    const seq = this.state.nextSeq++;
    const req = {
      ...seedRequestMeta(patient, now, 0, {
        typeLabel: 'Repeat · 28-day',
        channel: 'Patient app',
        note: 'Submitted from the patient app.',
        updatedMinutesAgo: 0,
      }),
      id: requestId(now, seq),
      medicines,
      events: [],
      messages: [],
    };

    const dueCount = medicines.filter((m) => m.check.status === 'due').length;
    this.addEvent(
      req,
      'system',
      dueCount ? 'Automated checks need one thing' : 'Automated safety checks passed',
      dueCount
        ? '1 blood test required before Methotrexate can be issued'
        : `${medicines.length} of ${medicines.length} clear · ready for practice review`,
      'Safety check'
    );
    this.addEvent(
      req,
      'patient',
      'Repeat request submitted',
      `${medicines.length} medicine${medicines.length === 1 ? '' : 's'} requested from the patient app · 28-day cycle`,
      'Request'
    );
    req.messages.push({
      id: uid('msg'),
      at: now,
      from: 'practice',
      text: 'Thanks Maya — your request is in the review queue. We will update this page as soon as it has been looked at.',
    });
    this.state.requests.unshift(req);
    this.save();
    return req;
  }

  issueMed(requestId, medUid) {
    const req = this.getRequest(requestId);
    if (!req) return null;
    const med = req.medicines.find((m) => m.uid === medUid);
    if (!med || med.status !== 'requested' || med.check.status !== 'ok') return null;

    med.status = 'issued';
    med.issuedAt = Date.now();
    const isHRT = med.catalogId === 'estradiol';
    this.addEvent(
      req,
      'practice',
      `Issued ${med.name} ${med.strength} to dispensary`,
      isHRT
        ? 'Electronic issue · separate HRT script generated · patient notified'
        : 'Electronic issue · patient notified automatically · no slip, clip or tray',
      'Issue'
    );
    this.save();
    return { req, med };
  }

  issueAllEligible(requestId) {
    const req = this.getRequest(requestId);
    if (!req) return [];
    const eligible = req.medicines.filter((m) => m.status === 'requested' && m.check.status === 'ok');
    const issuedMeds = [];
    for (const med of eligible) {
      const result = this.issueMed(requestId, med.uid);
      if (result) issuedMeds.push(result.med);
    }
    return issuedMeds;
  }

  checkAction(requestId, medUid) {
    const req = this.getRequest(requestId);
    if (!req) return null;
    const med = req.medicines.find((m) => m.uid === medUid);
    if (!med) return null;
    const check = med.check;
    const isMethotrexate = med.catalogId === 'methotrexate';
    let title = '';
    let detail = '';

    if (check.status === 'due') {
      if (check.type === 'bloods') {
        check.status = 'requested';
        check.detail = 'Request sent to patient · waiting for appointment';
        title = 'Blood test requested';
        detail = 'Patient notified in the app. Methotrexate held — not issued at −1.';
      } else if (check.type === 'ppi') {
        check.status = 'requested';
        check.detail = 'Questionnaire sent · awaiting patient answers';
        title = 'PPI questions sent';
        detail = `${med.name} ${med.strength} held until answers are recorded.`;
      } else if (check.type === 'bp') {
        check.status = 'ok';
        check.detail = 'BP recorded today · 132/84 mmHg';
        title = 'Blood pressure recorded';
        detail = 'BP 132/84 mmHg · recorded today by practice.';
      } else if (check.type === 'dep') {
        check.status = 'ok';
        check.detail = 'Scores recorded today · PHQ-9 6 · GAD-7 5 · stable';
        title = 'Depression review recorded';
        detail = 'PHQ-9 6 · GAD-7 5 · stable, no red flags.';
      } else if (check.type === 'econsult') {
        check.status = 'requested';
        check.detail = 'E-consult sent · awaiting completion';
        title = 'Contraception e-consult sent';
        detail = `${med.name} ${med.strength} held until the e-consult is reviewed.`;
      } else if (check.type === 'hrt') {
        check.status = 'requested';
        check.detail = 'HRT review sent · awaiting completion';
        title = 'HRT review requested';
        detail = `${med.name} ${med.strength} held until the review is recorded.`;
      }
    } else if (check.status === 'requested') {
      if (check.type === 'bloods') {
        check.status = 'booked';
        check.detail = 'Appointment arranged · results pending';
        title = 'Blood test marked as booked';
        detail = 'Appointment arranged by the practice · results pending.';
      } else if (check.type === 'ppi') {
        check.status = 'ok';
        check.detail = 'No red flags · ongoing need confirmed';
        title = 'PPI answers recorded';
        detail = 'No red flags · ongoing need confirmed for another 28 days.';
      } else if (check.type === 'econsult') {
        check.status = 'ok';
        check.detail = 'E-consult reviewed · BP & risks checked · safe to continue';
        title = 'Contraception e-consult reviewed';
        detail = 'Blood pressure and risks checked · safe to continue.';
      } else if (check.type === 'hrt') {
        check.status = 'ok';
        check.detail = 'HRT review recorded today · safe to continue';
        title = 'HRT review recorded';
        detail = 'Review up to date · safe to continue. Separate script flag retained.';
      }
    } else if (check.status === 'booked' && check.type === 'bloods') {
      check.status = 'ok';
      check.detail = 'FBC & LFTs normal · recorded today';
      title = 'Blood results recorded';
      detail = `${isMethotrexate ? 'Methotrexate safe to issue' : `${med.name} safe to issue`} · never issued at −1 without results.`;
    }

    if (title) this.addEvent(req, 'practice', title, detail, 'Safety check');
    this.save();
    return { req, med, title, detail };
  }

  bookBloodTest(requestId, slot) {
    const req = this.getRequest(requestId);
    if (!req) return null;
    const med = req.medicines.find((m) => m.catalogId === 'methotrexate');
    if (!med || med.check.status !== 'requested') return null;
    med.check.status = 'booked';
    med.check.detail = `Booked ${slot.label} · ${slot.location}`;
    req.bloodsAppointment = slot;
    this.addEvent(
      req,
      'patient',
      'Blood test booked',
      `${slot.label} · ${slot.location} · practice notified automatically`,
      'Follow-up'
    );
    this.save();
    return { req, med, slot };
  }

  markCollected(requestId, medUid) {
    const req = this.getRequest(requestId);
    if (!req) return null;
    const med = req.medicines.find((m) => m.uid === medUid);
    if (!med || med.status !== 'issued') return null;
    med.status = 'collected';
    med.collectedAt = Date.now();
    this.addEvent(
      req,
      'patient',
      `Collected ${med.name} ${med.strength}`,
      'Marked as collected in the patient app · dispensing cycle closed',
      'Dispense'
    );
    const complete = isRequestComplete(req);
    if (complete) {
      this.addEvent(
        req,
        'system',
        'Request complete',
        'Every medicine collected · no paper left open anywhere',
        'Complete'
      );
    }
    this.save();
    return { req, med, complete };
  }

  sendMessage(requestId, from, text) {
    const req = this.getRequest(requestId);
    const clean = String(text || '').trim().slice(0, 600);
    if (!req || !clean) return null;
    const msg = { id: uid('msg'), at: Date.now(), from, text: clean };
    req.messages.push(msg);
    this.addEvent(
      req,
      from,
      from === 'patient' ? 'Message from patient' : 'Reply sent to patient',
      clean.length > 110 ? `${clean.slice(0, 107)}…` : clean,
      'Message'
    );
    this.save();
    return { msg, req };
  }

  lastMessageIsFromPatient(req) {
    const last = req.messages[req.messages.length - 1];
    return Boolean(last && last.from === 'patient');
  }
}

export const Store = new StoreClass();
