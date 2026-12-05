/*
 * FieldTrack MIS — demo system under test.
 * Built only as a test target for this QA portfolio. Data lives in localStorage.
 *
 * Known defects are left in on purpose; they are documented in docs/06-bug-reports.md
 * and covered by automated tests marked as expected failures.
 */
(function () {
  'use strict';

  const USERS = {
    fo_shapla: { name: 'Field Officer (Shapla)', role: 'field_officer', partner: 'Shapla Foundation' },
    pm_shapla: { name: 'Partner Manager (Shapla)', role: 'partner_manager', partner: 'Shapla Foundation' },
    pm_padma: { name: 'Partner Manager (Padma)', role: 'partner_manager', partner: 'Padma Trust' },
    prog_mgr: { name: 'Programme Manager', role: 'programme_manager', partner: null },
  };

  // Which views each role may open (FR-08)
  const ACCESS = {
    field_officer: ['entry', 'records'],
    partner_manager: ['entry', 'records', 'report'],
    programme_manager: ['records', 'dashboard', 'report', 'audit'],
  };

  // Annual participant targets per district (FR-05). Khulna has no target set yet.
  const TARGETS = { Dhaka: 200, Sylhet: 150, Rangpur: 100, Khulna: 0 };

  const $ = (sel) => document.querySelector(sel);
  const load = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));

  const state = {
    get user() { return USERS[localStorage.getItem('ft_user')] ? localStorage.getItem('ft_user') : 'fo_shapla'; },
    get server() { return load('ft_server', []); },
    get queue() { return load('ft_queue', []); },
    get conflicts() { return load('ft_conflicts', []); },
    get audit() { return load('ft_audit', []); },
  };
  const currentUser = () => USERS[state.user];

  function nextId() {
    const n = (load('ft_seq', 0) || 0) + 1;
    save('ft_seq', n);
    return 'R-' + n;
  }

  function today() {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function logAudit(action, recordId, changes) {
    const audit = state.audit;
    audit.push({ time: new Date().toISOString(), user: currentUser().name, action, recordId, changes });
    save('ft_audit', audit);
  }

  function setMessage(text) { $('#message').textContent = text; }

  // ---------- Validation (FR-01 to FR-03) ----------
  function readForm() {
    return {
      date: $('#date').value,
      district: $('#district').value,
      activity: $('#activity').value,
      partner: currentUser().partner,
      male: $('#male').value.trim(),
      female: $('#female').value.trim(),
      phone: $('#phone').value.trim(),
      notes: $('#notes').value,
    };
  }

  function validCount(value) {
    // BUG-001: whole-number check is missing, so decimals such as 12.5 are accepted.
    const n = Number(value);
    return value !== '' && !Number.isNaN(n) && n >= 0 && n <= 500;
  }

  function validate(r) {
    const errors = [];
    if (!r.date) errors.push(['date', 'Activity date is required']);
    else if (r.date > today()) errors.push(['date', 'Activity date cannot be in the future']);
    if (!r.district) errors.push(['district', 'District is required']);
    if (!r.activity) errors.push(['activity', 'Activity type is required']);
    if (!validCount(r.male)) errors.push(['male', 'Male participants must be a whole number from 0 to 500']);
    if (!validCount(r.female)) errors.push(['female', 'Female participants must be a whole number from 0 to 500']);
    if (validCount(r.male) && validCount(r.female) && Number(r.male) + Number(r.female) === 0) {
      errors.push(['female', 'At least one participant is required']);
    }
    if (r.phone && !/^01[3-9]\d{8}$/.test(r.phone)) errors.push(['phone', 'Phone must be a valid Bangladeshi mobile number (01XXXXXXXXX)']);
    if (r.notes.length > 250) errors.push(['notes', 'Notes cannot be longer than 250 characters']);
    return errors;
  }

  function showErrors(errors) {
    const ul = $('#errors');
    ul.innerHTML = '';
    errors.forEach(([field, text]) => {
      const li = document.createElement('li');
      li.dataset.field = field;
      li.textContent = text;
      ul.appendChild(li);
    });
  }

  function updateTotal() {
    const m = Number($('#male').value) || 0;
    const f = Number($('#female').value) || 0;
    $('#total').value = m + f;
  }

  // ---------- Save, edit, offline queue and sync (FR-04, FR-06) ----------
  const FIELDS = ['date', 'district', 'activity', 'male', 'female', 'total', 'phone', 'notes'];

  function toRecord(r) {
    return { ...r, male: Number(r.male), female: Number(r.female), total: Number(r.male) + Number(r.female) };
  }

  function sameActivity(a, b) {
    return a.date === b.date && a.district === b.district && a.activity === b.activity && a.partner === b.partner;
  }

  function onSubmit(e) {
    e.preventDefault();
    const input = readForm();
    const errors = validate(input);
    showErrors(errors);
    if (errors.length) { setMessage('Please fix the errors and save again.'); return; }

    const editId = $('#edit-id').value;
    if (editId) { updateRecord(editId, toRecord(input)); return; }

    const record = { id: nextId(), ...toRecord(input), createdBy: currentUser().name };
    if (navigator.onLine) {
      const server = state.server;
      server.push({ ...record, status: 'Synced' });
      save('ft_server', server);
      setMessage(`Record ${record.id} saved.`);
    } else {
      const queue = state.queue;
      queue.push({ ...record, status: 'Pending' });
      save('ft_queue', queue);
      setMessage(`Saved offline as ${record.id}. It will sync when the connection is back.`);
    }
    logAudit('CREATE', record.id, `total: ${record.total}`);
    resetForm();
    render();
  }

  function findRecord(id) {
    for (const key of ['ft_server', 'ft_queue', 'ft_conflicts']) {
      const list = load(key, []);
      const i = list.findIndex((r) => r.id === id);
      if (i >= 0) return { key, list, i };
    }
    return null;
  }

  function updateRecord(id, changes) {
    const hit = findRecord(id);
    if (!hit) return;
    const before = hit.list[hit.i];
    const after = { ...before, ...changes };
    // BUG-003: the audit diff skips the notes field, so edits to notes are not recorded.
    const diff = FIELDS.filter((f) => f !== 'notes' && String(before[f] ?? '') !== String(after[f] ?? ''))
      .map((f) => `${f}: ${before[f] ?? ''} → ${after[f] ?? ''}`);
    hit.list[hit.i] = after;
    save(hit.key, hit.list);
    if (diff.length) logAudit('UPDATE', id, diff.join('; '));
    setMessage(`Record ${id} updated.`);
    resetForm();
    render();
  }

  function startEdit(id) {
    const hit = findRecord(id);
    if (!hit) return;
    const r = hit.list[hit.i];
    $('#edit-id').value = id;
    FIELDS.forEach((f) => { if ($('#' + f)) $('#' + f).value = r[f] ?? ''; });
    $('#form-title').textContent = `Edit record ${id}`;
    $('#cancel-edit').hidden = false;
    go('entry');
  }

  function resetForm() {
    $('#record-form').reset();
    $('#edit-id').value = '';
    $('#partner').value = currentUser().partner || '';
    $('#form-title').textContent = 'New activity record';
    $('#cancel-edit').hidden = true;
    $('#errors').innerHTML = '';
    updateTotal();
  }

  function sync() {
    if (!navigator.onLine) { setMessage('You are offline. Connect to the internet to sync.'); return; }
    const queue = state.queue;
    if (!queue.length) { setMessage('Nothing to sync.'); return; }
    const server = state.server;
    const conflicts = state.conflicts;
    let synced = 0;
    queue.forEach((r) => {
      if (server.some((s) => sameActivity(s, r))) {
        conflicts.push({ ...r, status: 'Conflict' });
        logAudit('SYNC_CONFLICT', r.id, 'possible duplicate of an existing record');
      } else {
        server.push({ ...r, status: 'Synced' });
        logAudit('SYNC', r.id, 'synced to server');
        synced++;
      }
    });
    save('ft_server', server);
    save('ft_queue', []);
    save('ft_conflicts', conflicts);
    const failed = queue.length - synced;
    setMessage(`Synced ${synced} record(s).` + (failed ? ` ${failed} record(s) need review: possible duplicate.` : ''));
    render();
  }

  // ---------- Views ----------
  function visibleRecords() {
    const all = [...state.server, ...state.queue, ...state.conflicts];
    const u = currentUser();
    return u.partner ? all.filter((r) => r.partner === u.partner) : all;
  }

  function renderRecords() {
    const tbody = $('#records-table tbody');
    tbody.innerHTML = '';
    const u = currentUser();
    visibleRecords().forEach((r) => {
      const tr = document.createElement('tr');
      tr.dataset.id = r.id;
      [r.id, r.date, r.district, r.partner, r.activity, r.male, r.female, r.total, r.status].forEach((v) => {
        const td = document.createElement('td'); td.textContent = v; tr.appendChild(td);
      });
      const td = document.createElement('td');
      if (u.role !== 'programme_manager' && r.partner === u.partner) {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = 'Edit'; b.className = 'ghost edit';
        b.addEventListener('click', () => startEdit(r.id));
        td.appendChild(b);
      }
      tr.appendChild(td);
      tbody.appendChild(tr);
    });
  }

  function renderDashboard() {
    const tbody = $('#dashboard-table tbody');
    tbody.innerHTML = '';
    const synced = state.server;
    Object.entries(TARGETS).forEach(([district, target]) => {
      const achieved = synced.filter((r) => r.district === district).reduce((s, r) => s + r.total, 0);
      // BUG-002: no guard for a zero target, so a district without a target shows "Infinity%" or "NaN%".
      const pct = (achieved / target) * 100;
      const status = pct >= 75 ? 'On track' : pct >= 50 ? 'At risk' : 'Off track';
      const tr = document.createElement('tr');
      tr.dataset.district = district;
      [district, target, achieved, pct.toFixed(1) + '%', status].forEach((v) => {
        const td = document.createElement('td'); td.textContent = v; tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }

  function renderReport() {
    const tbody = $('#report-table tbody');
    tbody.innerHTML = '';
    const u = currentUser();
    const synced = state.server.filter((r) => !u.partner || r.partner === u.partner);
    const byPartner = {};
    synced.forEach((r) => {
      byPartner[r.partner] = byPartner[r.partner] || { records: 0, total: 0 };
      byPartner[r.partner].records++;
      byPartner[r.partner].total += r.total;
    });
    Object.entries(byPartner).forEach(([partner, v]) => {
      const tr = document.createElement('tr');
      tr.dataset.partner = partner;
      [partner, v.records, v.total].forEach((x) => { const td = document.createElement('td'); td.textContent = x; tr.appendChild(td); });
      tbody.appendChild(tr);
    });
    $('#report-records').textContent = synced.length;
    $('#report-total').textContent = synced.reduce((s, r) => s + r.total, 0);
  }

  function renderAudit() {
    const tbody = $('#audit-table tbody');
    tbody.innerHTML = '';
    state.audit.forEach((a) => {
      const tr = document.createElement('tr');
      tr.dataset.record = a.recordId;
      tr.dataset.action = a.action;
      [a.time, a.user, a.action, a.recordId, a.changes].forEach((v) => {
        const td = document.createElement('td'); td.textContent = v; tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }

  function renderStatus() {
    const online = navigator.onLine;
    const net = $('#net-status');
    net.textContent = online ? 'Online' : 'Offline';
    net.className = 'net ' + (online ? 'online' : 'offline');
    $('#pending-count').textContent = state.queue.length;
    $('#sync').disabled = !online || state.queue.length === 0;
  }

  function go(view) {
    const allowed = ACCESS[currentUser().role];
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    document.querySelectorAll('.tab').forEach((t) => {
      t.hidden = !allowed.includes(t.dataset.view);
      t.classList.toggle('active', t.dataset.view === view);
    });
    const denied = !allowed.includes(view);
    $('#denied').hidden = !denied;
    if (!denied) $('#view-' + view).classList.add('active');
    if (location.hash !== '#' + view) history.replaceState(null, '', '#' + view);
  }

  function render() {
    renderStatus();
    renderRecords();
    renderDashboard();
    renderReport();
    renderAudit();
  }

  // ---------- Wiring ----------
  function init() {
    $('#user').value = state.user;
    $('#partner').value = currentUser().partner || '';
    $('#user').addEventListener('change', (e) => {
      localStorage.setItem('ft_user', e.target.value);
      resetForm();
      render();
      go(ACCESS[currentUser().role][0]);
    });
    $('#record-form').addEventListener('submit', onSubmit);
    $('#male').addEventListener('input', updateTotal);
    $('#female').addEventListener('input', updateTotal);
    $('#cancel-edit').addEventListener('click', resetForm);
    $('#sync').addEventListener('click', sync);
    $('#reset').addEventListener('click', () => {
      ['ft_server', 'ft_queue', 'ft_conflicts', 'ft_audit', 'ft_seq'].forEach((k) => localStorage.removeItem(k));
      resetForm(); render(); setMessage('Demo data cleared.');
    });
    document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => go(t.dataset.view)));
    window.addEventListener('online', renderStatus);
    window.addEventListener('offline', renderStatus);
    window.addEventListener('hashchange', () => go(location.hash.slice(1)));
    render();
    go(location.hash.slice(1) || ACCESS[currentUser().role][0]);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
