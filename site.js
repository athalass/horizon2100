/* Horizon 2100: report request form.
   FORM_URL: the Google Apps Script web app that stores requests and emails them.
   Links to the form can carry a choice: data-want / data-kind on this page, ?want= and ?kind= from others. */
(function () {
  var FORM_URL = 'https://script.google.com/macros/s/AKfycbyRJW9xUPqFEra3dUNVpZn7rp_dbtb8dBjob7scooFBVWgsVE4ceoEnQU6q6mzM70l1/exec';
  var TO = 'info@horizon2100.com';
  var f = document.getElementById('req-form'); if (!f) return;
  var note = document.getElementById('req-note'), t0 = Date.now();
  var KIND = { college: 'Institutional report', state: 'State and regional report', system: 'System and program review', any: 'Not sure yet' };
  function choose(want, kind) {
    var w = f.elements.want; if (want && w.querySelector('option[value="' + want + '"]')) w.value = want;
    if (KIND[kind]) f.elements.kind.value = KIND[kind];
  }
  var q = new URLSearchParams(location.search); choose((q.get('want') || '').replace(/\W/g, ''), q.get('kind'));
  document.querySelectorAll('a[href="#request"]').forEach(function (a) {
    if (a.dataset.want || a.dataset.kind) a.addEventListener('click', function () { choose(a.dataset.want, a.dataset.kind); });
  });
  function v(n) { return (f.elements[n].value || '').trim(); }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (v('website')) return;
    var miss = ['name', 'email', 'org'].filter(function (n) { return !v(n); });
    if (miss.length) { note.textContent = 'Please fill in your name, email and organization.'; f.elements[miss[0]].focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) { note.textContent = 'Please check your email address.'; f.elements.email.focus(); return; }
    var w = f.elements.want, ask = 'Asked for: ' + w.options[w.selectedIndex].text.replace(/^My free/, 'Free') + (v('message') ? '\n\n' + v('message') : '');
    var body = 'Name: ' + v('name') + '\nEmail: ' + v('email') + '\nOrganization: ' + v('org') + '\nType of report: ' + v('kind') + '\n\n' + ask;
    if (!FORM_URL) { location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent('Report request: ' + v('org')) + '&body=' + encodeURIComponent(body); note.textContent = 'Your email app should open with the request filled in. If it does not, write to ' + TO + '.'; return; }
    var d = new URLSearchParams({ form: 'request', name: v('name'), email: v('email'), org: v('org'), kind: v('kind'), message: ask, page: location.href, t0: String(t0), website: '' });
    var em = v('email');
    f.querySelector('button').disabled = true; note.textContent = 'Sending…';
    fetch(FORM_URL, { method: 'POST', body: d }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) throw new Error();
      f.innerHTML = '<p role="status" style="margin: 0; font-size: 18px"><b>Thank you. Your request has been sent.</b> We will reply to ' + em.replace(/</g, '&lt;') + ' within a few working days.</p>';
    }).catch(function () { f.querySelector('button').disabled = false; note.innerHTML = 'The request could not be sent. Please email <a href="mailto:' + TO + '">' + TO + '</a>.'; });
  });
})();
