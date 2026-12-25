// Security check script: attacks a running backend and reports PASS/FAIL for each check.
//
//   1. Use a LOCAL / TEST database (it creates and then deletes a few test accounts and events).
//   2. Start the backend with a high login limit so the checks are not rate limited:
//        PowerShell:  $env:AUTH_RATE_LIMIT=1000; npm start
//   3. In another terminal (with ADMIN_EMAIL / ADMIN_PASSWORD of an account made by seedAdmin.js):
//        node scripts/securityCheck.js
//
// Optional: TARGET=http://localhost:5000 (default)
require('dotenv').config();
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const B = process.env.TARGET || 'http://localhost:5000';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL, ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) { console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD first.'); process.exit(1); }
const rows = [];
const ok = (name, cond, extra = '') => rows.push([cond ? 'PASS' : 'FAIL', name, cond ? '' : extra]);
async function call(method, path, { token, body, raw, headers = {}, form } = {}) {
  const h = { ...headers }; if (token) h.Authorization = 'Bearer ' + token;
  let payload = raw;
  if (body !== undefined) { h['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  if (form) payload = form;
  if (raw !== undefined) h['Content-Type'] = h['Content-Type'] || 'application/json';
  const r = await fetch(B + path, { method, headers: h, body: payload });
  let j = null, t = ''; try { t = await r.text(); j = JSON.parse(t); } catch {}
  return { status: r.status, body: j, text: t, headers: r.headers };
}
const reg = (name, email, role = 'student') => call('POST', '/api/auth/register', { body: { name, email, password: 'password123', role } });
const login = async (email, password = 'password123') => (await call('POST', '/api/auth/login', { body: { email, password } })).body;
function ev(extra = {}) {
  const f = new FormData();
  const d = { title: 'T', description: 'D', date: new Date(Date.now() + 864e5 * 10).toISOString(), location: 'L', category: 'Workshop', ...extra };
  for (const [k, v] of Object.entries(d)) f.append(k, v);
  return f;
}
(async () => {
  const s = Date.now();
  const stuE = `st${s}@aau.edu.et`, o1E = `o1${s}@x.com`, o2E = `o2${s}@x.com`;
  await reg('Stu', stuE); await reg('Org1', o1E, 'organizer'); await reg('Org2', o2E, 'organizer');
  const stu = (await login(stuE)), o1 = (await login(o1E)), o2 = (await login(o2E)), adm = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
  ok('setup: 4 accounts logged in', stu.token && o1.token && o2.token && adm.token);

  // organizers must be verified by an admin before they can create events
  const verifyPath = (who) => `/api/admin/organizers/${jwt.decode(who.token).id}/verify`;
  let v = await call('POST', '/api/events', { token: o1.token, form: ev() }); ok('unverified organizer cannot create events (403)', v.status === 403, v.status);
  v = await call('PATCH', verifyPath(o1), { token: o1.token, body: { verified: true } }); ok('organizer cannot verify himself (403)', v.status === 403, v.status);
  v = await call('PATCH', verifyPath(o1), { body: { verified: true } }); ok('verify without token -> 401', v.status === 401, v.status);
  v = await call('PATCH', verifyPath(stu), { token: adm.token, body: { verified: true } }); ok('only organizers can be verified', v.status === 404, v.status);
  for (const who of [o1, o2]) { v = await call('PATCH', verifyPath(who), { token: adm.token, body: { verified: true } }); ok('admin can verify an organizer', v.status === 200 && v.body.verified === true && !v.text.includes('$2'), v.status); }

  // 1. no token
  const protectedRoutes = [['GET','/api/events/my'],['POST','/api/events'],['PUT','/api/events/'+'a'.repeat(24)],['DELETE','/api/events/'+'a'.repeat(24)],['GET','/api/events/admin/pending'],['GET','/api/events/admin/all'],['PATCH','/api/events/admin/approve/'+'a'.repeat(24)],['PATCH','/api/events/admin/reject/'+'a'.repeat(24)],['GET','/api/events/analytics'],['POST','/api/registrations/'+'a'.repeat(24)],['GET','/api/registrations/me'],['POST','/api/feedback/'+'a'.repeat(24)],['GET','/api/feedback/event/'+'a'.repeat(24)],['GET','/api/admin/users'],['PUT','/api/admin/users/'+'a'.repeat(24)+'/role'],['GET','/api/admin/stats'],['GET','/api/admin/events/analytics']];
  let bad = [];
  for (const [m, p] of protectedRoutes) { const r = await call(m, p); if (r.status !== 401) bad.push(`${m} ${p.slice(0,30)}=${r.status}`); }
  ok(`no token -> 401 on all ${protectedRoutes.length} protected routes`, !bad.length, bad.join('; '));

  // 2. bad tokens
  const secret = 'WRONG_SECRET_xxxxxxxxxxxxxxxxxxxxxxxx';
  const payload = jwt.decode(stu.token);
  const forged = jwt.sign({ id: payload.id, role: 'admin' }, secret);
  const noneTok = Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url') + '.' + Buffer.from(JSON.stringify({ id: payload.id, role: 'admin' })).toString('base64url') + '.';
  const expired = jwt.sign({ id: payload.id, role: 'student' }, process.env.JWT_SECRET, { expiresIn: -10 });
  for (const [n, t] of [['forged admin token (wrong secret)', forged], ['alg=none token', noneTok], ['garbage token', 'abc.def.ghi'], ['expired/invalid token', expired]]) {
    const r = await call('GET', '/api/admin/users', { token: t }); ok(`${n} -> 401`, r.status === 401, r.status);
  }
  // 3. wrong role
  const matrix = [
    ['student -> create event', 'POST', '/api/events', stu, ev()], ['student -> my events', 'GET', '/api/events/my', stu],
    ['student -> admin users', 'GET', '/api/admin/users', stu], ['student -> approve', 'PATCH', '/api/events/admin/approve/' + 'a'.repeat(24), stu],
    ['organizer -> admin users', 'GET', '/api/admin/users', o1], ['organizer -> admin stats', 'GET', '/api/admin/stats', o1], ['organizer -> approve', 'PATCH', '/api/events/admin/approve/' + 'a'.repeat(24), o1],
    ['organizer -> register for event', 'POST', '/api/registrations/' + 'a'.repeat(24), o1], ['admin -> register for event', 'POST', '/api/registrations/' + 'a'.repeat(24), adm],
    ['admin -> create event', 'POST', '/api/events', adm, ev()], ['student -> read feedback', 'GET', '/api/feedback/event/' + 'a'.repeat(24), stu],
    ['student -> change role', 'PUT', '/api/admin/users/' + 'a'.repeat(24) + '/role', stu, undefined, { role: 'admin' }],
  ];
  for (const [n, m, p, who, form, body] of matrix) { const r = await call(m, p, { token: who.token, form, body }); ok(`${n} -> 403`, r.status === 403, r.status); }

  // 4. account creation rules
  let r = await call('POST', '/api/auth/register', { body: { name: 'Evil', email: `ev${s}@x.com`, password: 'password123', role: 'admin' } }); ok('cannot self-register as admin', r.status === 400, r.status);
  r = await call('POST', '/api/auth/register', { body: { name: 'Evil', email: `ev${s}@gmail.com`, password: 'password123', role: 'student' } }); ok('student needs @aau.edu.et', r.status === 400, r.status);
  r = await call('POST', '/api/auth/register', { body: { name: 'X', email: `w${s}@aau.edu.et`, password: 'short', role: 'student' } }); ok('weak (<8 char) password refused', r.status === 400, r.status);
  r = await call('POST', '/api/auth/register', { body: { name: { $gt: '' }, email: `n${s}@aau.edu.et`, password: 'password123', role: 'student' } }); ok('register with object name refused', r.status === 400, r.status);
  r = await reg('Pw', `pw${s}@aau.edu.et`); ok('register response has no password', !JSON.stringify(r.body).includes('password'), JSON.stringify(r.body));
  // 5. injection on login
  r = await call('POST', '/api/auth/login', { body: { email: { $ne: null }, password: 'password123' } }); ok('NoSQL injection in login email -> 400', r.status === 400, r.status + ' ' + r.text.slice(0, 80));
  r = await call('POST', '/api/auth/login', { body: { email: stuE, password: { $ne: '' } } }); ok('NoSQL injection in login password -> 400', r.status === 400, r.status);
  r = await call('POST', '/api/auth/login', { body: { email: stuE, password: 'wrongwrong' } }); ok('wrong password -> 400 generic', r.status === 400 && r.body.message === 'Invalid credentials');
  r = await call('POST', '/api/auth/login', { body: { email: 'nobody@aau.edu.et', password: 'wrongwrong' } }); ok('unknown email gives the same message (no user enumeration)', r.body && r.body.message === 'Invalid credentials');
  r = await call('GET', '/api/admin/users', { token: adm.token }); ok('admin user list never contains password hashes', r.status === 200 && !r.text.includes('$2'), r.status);

  // 6. mass assignment
  const evil = ev({ status: 'approved', averageRating: '5', feedbackCount: '999', image: '/uploads/../../etc/passwd', createdBy: payload.id });
  r = await call('POST', '/api/events', { token: o1.token, form: evil });
  const e1 = r.body; ok('create: status forced to pending', r.status === 201 && e1.status === 'pending', JSON.stringify(e1));
  ok('create: owner is the caller, rating/image fields ignored', e1.createdBy === jwt.decode(o1.token).id && e1.averageRating === 0 && !e1.image && e1.feedbackCount === 0, JSON.stringify(e1));
  const fu = new FormData(); fu.append('status', 'approved'); fu.append('title', 'Renamed'); fu.append('createdBy', payload.id);
  r = await call('PUT', '/api/events/' + e1._id, { token: o1.token, form: fu });
  ok('update: title changes, status/owner unchanged', r.status === 200 && r.body.title === 'Renamed' && r.body.status === 'pending' && r.body.createdBy === jwt.decode(o1.token).id, JSON.stringify(r.body));
  // 7. ownership
  r = await call('PUT', '/api/events/' + e1._id, { token: o2.token, form: fu }); ok("organizer cannot edit another organizer's event", r.status === 403, r.status);
  r = await call('DELETE', '/api/events/' + e1._id, { token: o2.token }); ok("organizer cannot delete another organizer's event", r.status === 403, r.status);
  r = await call('GET', '/api/events/' + e1._id); ok('pending event is hidden from the public (404)', r.status === 404, r.status);
  r = await call('GET', '/api/events'); ok('pending event not in public list', !r.text.includes(e1._id));
  r = await call('POST', '/api/registrations/' + e1._id, { token: stu.token }); ok('cannot register for a pending event', r.status === 404, r.status);
  r = await call('GET', '/api/events/my', { token: o2.token }); ok("organizer cannot see another's events in /my", !r.text.includes(e1._id));
  // approve then lifecycle
  r = await call('PATCH', '/api/events/admin/approve/' + e1._id, { token: adm.token }); ok('admin can approve', r.status === 200, r.status);
  r = await call('GET', '/api/events/' + e1._id); ok('approved event is public', r.status === 200 && r.body.title === 'Renamed', r.status);
  r = await call('POST', '/api/registrations/' + e1._id, { token: stu.token }); ok('student can register', r.status === 201, r.status);
  r = await call('POST', '/api/registrations/' + e1._id, { token: stu.token }); ok('duplicate registration refused', r.status === 400 && /already/i.test(r.body.message), r.status);
  r = await call('GET', '/api/feedback/event/' + e1._id, { token: o2.token }); ok("organizer cannot read another's feedback", r.status === 403, r.status);
  // feedback input
  r = await call('POST', '/api/feedback/' + e1._id, { token: stu.token, body: { rating: 99 } }); ok('feedback rating 99 refused', r.status === 400, r.status);
  r = await call('POST', '/api/feedback/' + e1._id, { token: stu.token, body: { rating: { $gt: 0 } } }); ok('feedback rating object refused', r.status === 400, r.status);
  // 8. ids
  for (const p of ['/api/events/123', '/api/events/not-an-id', '/api/events/%7B%22%24ne%22%3Anull%7D']) { r = await call('GET', p); ok(`bad id ${p.slice(12, 30)} -> 400`, r.status === 400, r.status + r.text.slice(0, 60)); }
  r = await call('PUT', '/api/admin/users/' + jwt.decode(adm.token).id + '/role', { token: adm.token, body: { role: 'student' } }); ok('admin cannot change own role', r.status === 400, r.status);
  r = await call('PUT', '/api/admin/users/' + 'b'.repeat(24) + '/role', { token: adm.token, body: { role: 'superuser' } }); ok('unknown role refused', r.status === 400, r.status);
  // 9. uploads / body
  const f = new FormData(); for (const [k, v] of Object.entries({ title: 'T', description: 'D', date: new Date(Date.now() + 1e9).toISOString(), location: 'L' })) f.append(k, v);
  f.append('image', new Blob(['<?php echo 1; ?>'], { type: 'application/x-php' }), 'shell.php');
  r = await call('POST', '/api/events', { token: o1.token, form: f }); ok('non-image upload refused with clean JSON', r.status === 400 && r.body && /image/i.test(r.body.message), r.status + r.text.slice(0, 120));
  const f2 = new FormData(); for (const [k, v] of Object.entries({ title: 'T', description: 'D', date: new Date(Date.now() + 1e9).toISOString(), location: 'L' })) f2.append(k, v);
  f2.append('image', new Blob([new Uint8Array(6 * 1024 * 1024)], { type: 'image/png' }), 'big.png');
  r = await call('POST', '/api/events', { token: o1.token, form: f2 }); ok('6 MB image refused (limit 5 MB)', r.status === 400 && r.body, r.status + r.text.slice(0, 100));
  const f3 = new FormData(); for (const [k, v] of Object.entries({ title: 'T', description: 'D', date: new Date(Date.now() + 1e9).toISOString(), location: 'L' })) f3.append(k, v);
  f3.append('image', new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' }), 'a.png');
  r = await call('POST', '/api/events', { token: o1.token, form: f3 }); ok('valid png upload accepted', r.status === 201 && /^\/uploads\/events\/event-/.test(r.body.image), r.status + r.text.slice(0, 100));
  r = await call('POST', '/api/auth/login', { raw: '{"email": ' }); ok('malformed JSON -> 400 JSON (no stack trace)', r.status === 400 && r.body && !r.text.includes(' at '), r.status + r.text.slice(0, 80));
  r = await call('POST', '/api/auth/login', { raw: JSON.stringify({ email: 'a'.repeat(200 * 1024), password: 'x' }) }); ok('>100 KB JSON body -> 413', r.status === 413, r.status);
  r = await call('GET', '/api/test/protected'); ok('/api/test route is gone (404 JSON)', r.status === 404 && r.body, r.status);
  r = await call('GET', '/api/nonexistent'); ok('unknown route -> JSON 404', r.status === 404 && r.body && !r.text.includes('<html'), r.status);
  r = await call('GET', '/uploads/../.env'); ok('cannot read .env through /uploads', r.status !== 200 || !r.text.includes('JWT_SECRET'), r.status);
  r = await call('GET', '/uploads/%2e%2e/.env'); ok('cannot read .env via encoded traversal', !r.text.includes('JWT_SECRET'), r.status);
  // 10. headers + cors
  r = await call('GET', '/api/events'); ok('no X-Powered-By header', !r.headers.get('x-powered-by'));
  ok('security headers present (nosniff, frame, HSTS)', r.headers.get('x-content-type-options') === 'nosniff' && r.headers.get('x-frame-options') && r.headers.get('strict-transport-security'));
  r = await call('GET', '/api/events', { headers: { Origin: 'https://evil.example' } }); ok('CORS: evil origin gets no Access-Control-Allow-Origin', !r.headers.get('access-control-allow-origin'), r.headers.get('access-control-allow-origin'));
  r = await call('GET', '/api/events', { headers: { Origin: 'http://localhost:5173' } }); ok('CORS: our frontend origin is allowed', r.headers.get('access-control-allow-origin') === 'http://localhost:5173', r.headers.get('access-control-allow-origin'));
  // 11. deleted user's token
  const conn = await mongoose.connect(process.env.MONGO_URI);
  await mongoose.connection.collection('users').deleteOne({ email: stuE });
  r = await call('GET', '/api/registrations/me', { token: stu.token }); ok('token of a deleted user stops working immediately (401)', r.status === 401, r.status);
  // demote an organizer in the DB, old token must lose organizer rights
  await mongoose.connection.collection('users').updateOne({ email: o2E }, { $set: { role: 'student' } });
  r = await call('GET', '/api/events/my', { token: o2.token }); ok('demoted user keeps no old privileges (token role ignored)', r.status === 403, r.status);
  await mongoose.disconnect();
  // Clean up everything this script created
  await mongoose.connect(process.env.MONGO_URI);
  const db = mongoose.connection;
  const mine = await db.collection('users').find({ email: { $regex: `${s}` } }).toArray();
  const ids = mine.map((u) => u._id);
  await db.collection('events').deleteMany({ createdBy: { $in: ids } });
  await db.collection('eventregistrations').deleteMany({ user: { $in: ids } });
  await db.collection('users').deleteMany({ _id: { $in: ids } });
  await mongoose.disconnect();
  console.log(rows.map((r) => `${r[0]}  ${r[1]}${r[2] ? '   <-- ' + r[2] : ''}`).join('\n'));
  console.log(`\n${rows.filter((r) => r[0] === 'PASS').length}/${rows.length} passed`);
})().catch((e) => { console.log(rows.map((r) => r.join('  ')).join('\n')); console.error('CRASH', e); });
