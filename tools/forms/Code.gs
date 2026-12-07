/**
 * horizon2100.com: report requests.
 *
 * Each request from the form on horizon2100.com is saved as a row in the Google Sheet
 * "Horizon 2100: report requests" and emailed to you (and to anyone in ALSO_NOTIFY).
 * Reply to that email to answer the person directly.
 *
 * SETUP (once, about 5 minutes)
 *   1. Go to https://script.google.com while signed in to the Google account that should own the requests,
 *      and click "New project". Name it "horizon2100.com forms".
 *   2. Delete the sample code, paste this whole file and click Save.
 *   3. Optional: put other addresses that should get each request in ALSO_NOTIFY below, then Save.
 *   4. In the function menu at the top, choose "setup" and click Run. Approve access when Google asks
 *      (it needs to create the Sheet and send you an email when a request arrives).
 *      The log at the bottom shows the link to the new Sheet; it is also in your Drive.
 *   5. Click Deploy > New deployment > Select type: Web app.
 *        Execute as: Me
 *        Who has access: Anyone
 *      Click Deploy and copy the Web app URL (it ends in /exec). Send that URL to Claude.
 *
 * If you change this code later: Deploy > Manage deployments > Edit (pencil) > Version: New version > Deploy.
 * The URL stays the same.
 */

var ALSO_NOTIFY = '';              // e.g. 'partner@example.com, info@horizon2100.com' (comma-separated); '' = only you
var MIN_SECONDS = 3;               // submissions faster than this are treated as bots
var MAX_EMAILS_PER_HOUR = 20;      // protects your daily email quota from spam bursts

var SHEET = {
  title: 'Horizon 2100: report requests',
  tab: 'requests',
  columns: ['received_at', 'name', 'email', 'organization', 'report_type', 'message', 'page',
            'status', 'proposal_sent_on', 'notes_internal']
};
var KINDS = ['Institutional report', 'State and regional report', 'System and program review', 'Not sure yet'];

/** Run once from the editor to create the Sheet. Safe to run again. */
function setup() {
  Logger.log(SHEET.title + ': ' + sheet_().getParent().getUrl());
}

function doGet() {
  return ContentService.createTextOutput('The horizon2100.com request collector is running.');
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.website) return json_({ ok: true });                       // spam trap filled in: drop quietly
    var t0 = Number(p.t0 || 0);
    if (t0 && (Date.now() - t0) / 1000 < MIN_SECONDS) return json_({ ok: true });
    if (p.form !== 'request') throw new Error('unknown form');
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try { return json_(saveRequest_(p)); } finally { lock.releaseLock(); }
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

function saveRequest_(p) {
  var name = clean_(p.name, 120), email = clean_(p.email, 160), org = clean_(p.org, 200), msg = clean_(p.message, 5000);
  if (!name || !org || !msg || !validEmail_(email)) throw new Error('missing name, email, organization or message');
  var kind = pick_(p.kind, KINDS);
  sheet_().appendRow([new Date(), name, email, org, kind, msg, clean_(p.page, 300), 'new', '', '']);
  var cache = CacheService.getScriptCache(), n = Number(cache.get('mails') || 0);
  if (n < MAX_EMAILS_PER_HOUR) {
    cache.put('mails', String(n + 1), 3600);
    var to = [Session.getEffectiveUser().getEmail()].concat(ALSO_NOTIFY.split(',').map(function (s) { return s.trim(); }).filter(validEmail_)).join(',');
    try {
      MailApp.sendEmail({
        to: to,
        replyTo: email.replace(/^'/, ''),
        name: 'horizon2100.com request form',
        subject: '[Horizon 2100] ' + (kind || 'Report request') + ': ' + org,
        body: msg + '\n\n--\n' + name + '\n' + org + '\n' + email +
              '\nReport type: ' + (kind || '(not given)') + '\nSent from: ' + (p.page || 'horizon2100.com') +
              '\n\nReply to this email to answer ' + name + ' directly. All requests are in the Sheet "' + SHEET.title + '".'
      });
    } catch (e) {}
  }
  return { ok: true };
}

// ---------- helpers ----------
function sheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('sheet_requests'), ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) { ss = SpreadsheetApp.create(SHEET.title); props.setProperty('sheet_requests', ss.getId()); }
  var sh = ss.getSheetByName(SHEET.tab);
  if (!sh) { sh = ss.getSheets()[0]; sh.setName(SHEET.tab); }
  if (sh.getLastRow() === 0) {
    sh.appendRow(SHEET.columns);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, SHEET.columns.length).setFontWeight('bold');
  }
  return sh;
}
function clean_(v, max) {
  v = String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
  if (/^[=+\-@]/.test(v)) v = "'" + v;                               // stop spreadsheet formulas
  return v.slice(0, max);
}
function pick_(v, list) { v = String(v || ''); return list.indexOf(v) >= 0 ? v : ''; }
function validEmail_(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || ''); }
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
