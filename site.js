/* Horizon 2100: report request form.
   FORM_URL: the Google Apps Script web app that stores requests (set once it exists).
   Until then, the form opens an email to info@horizon2100.com with the request filled in. */
(function () {
  var FORM_URL = 'https://script.google.com/macros/s/AKfycbyRJW9xUPqFEra3dUNVpZn7rp_dbtb8dBjob7scooFBVWgsVE4ceoEnQU6q6mzM70l1/exec';
  var TO = 'info@horizon2100.com';
  var f = document.getElementById('req-form'); if (!f) return;
  var note = document.getElementById('req-note'), t0 = Date.now();
  function v(n) { return (f.elements[n].value || '').trim(); }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (v('website')) return;
    var miss = ['name', 'email', 'org', 'message'].filter(function (n) { return !v(n); });
    if (miss.length) { note.textContent = 'Please fill in your name, email, organization and what you would like to understand.'; f.elements[miss[0]].focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) { note.textContent = 'Please check your email address.'; f.elements.email.focus(); return; }
    var body = 'Name: ' + v('name') + '\nEmail: ' + v('email') + '\nOrganization: ' + v('org') + '\nType of report: ' + v('kind') + '\n\n' + v('message');
    if (!FORM_URL) { location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent('Report request: ' + v('org')) + '&body=' + encodeURIComponent(body); note.textContent = 'Your email app should open with the request filled in. If it does not, write to ' + TO + '.'; return; }
    var d = new URLSearchParams({ form: 'request', name: v('name'), email: v('email'), org: v('org'), kind: v('kind'), message: v('message'), page: location.href, t0: String(t0), website: '' });
    var em = v('email');
    f.querySelector('button').disabled = true; note.textContent = 'Sending…';
    fetch(FORM_URL, { method: 'POST', body: d }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) throw new Error();
      f.innerHTML = '<p class="done" role="status"><b>Thank you. Your request has been sent.</b> We will reply to ' + em.replace(/</g, '&lt;') + ' within a few working days.</p>';
    }).catch(function () { f.querySelector('button').disabled = false; note.innerHTML = 'The request could not be sent. Please email <a href="mailto:' + TO + '">' + TO + '</a>.'; });
  });
})();
