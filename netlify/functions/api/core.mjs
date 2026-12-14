// Core API for Chinese with SOL self-study app.
// Storage is injected so the logic can be tested without Netlify.
import { scryptSync, randomBytes, timingSafeEqual, createHash, randomInt } from "node:crypto";

const DAY = 864e5;
const TZ = 7 * 3600e3; // Asia/Ho_Chi_Minh
export const vnDay = (t = Date.now()) => Math.floor((t + TZ) / DAY);
export const weekStart = (d) => d - ((d + 3) % 7); // Monday of the week (day 0 = Thu 1970-01-01)
const ymOf = (d) => { const t = new Date(d * DAY); return [t.getUTCFullYear(), t.getUTCMonth()]; };
const XPD_DAYS = 400;
const KINDS = ["daily", "quiz", "unit", "speed", "write", "type", "read"];
const lessonId = (v) => {
  if (typeof v === "string" && /^[a-z0-9-]{1,16}$/.test(v)) return v;
  return int(v, 0, 99);
};

const STUDENT_DAYS = 120;
const ADMIN_HOURS = 24;
const MAX_FAILS = 8;
const LOCK_MIN = 15;
const HIST_MAX = 500;

const json = (o, s = 200) =>
  new Response(JSON.stringify(o), {
    status: s,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
const err = (m, s = 400) => json({ error: m }, s);

export function normPhone(p) {
  let s = String(p ?? "").replace(/[\s.\-()]/g, "");
  if (s.startsWith("+84")) s = "0" + s.slice(3);
  else if (/^84\d{9,10}$/.test(s)) s = "0" + s.slice(2);
  return /^0\d{9,10}$/.test(s) ? s : null;
}
const clean = (s, n = 60) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
const int = (v, lo, hi) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
};

function hashSecret(secret, salt = randomBytes(16).toString("hex")) {
  return { salt, hash: scryptSync(String(secret), salt, 32).toString("hex") };
}
function checkSecret(secret, rec) {
  if (!rec || !rec.salt || !rec.hash) return false;
  const a = scryptSync(String(secret), rec.salt, 32);
  const b = Buffer.from(rec.hash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
const sha = (t) => createHash("sha256").update(t).digest("hex");
const newPin = () => String(randomInt(0, 1e6)).padStart(6, "0");

// ---- storage helpers ----
const K = {
  admin: "admin",
  student: (ph) => `students/${ph}`,
  prog: (ph) => `progress/${ph}`,
  sess: (h) => `sess/${h}`,
  audIdx: "audio/index",
  aud: (id) => `audio/f/${id}`,
};
async function getJ(store, key) {
  try {
    return (await store.get(key, { type: "json" })) ?? null;
  } catch {
    return null;
  }
}
const put = (store, key, v) => store.setJSON(key, v);
async function listKeys(store, prefix) {
  const { blobs } = await store.list({ prefix });
  return blobs.map((b) => b.key);
}

async function newSession(store, data, ms) {
  const token = randomBytes(24).toString("base64url");
  await put(store, K.sess(sha(token)), { ...data, exp: Date.now() + ms });
  return token;
}
function bearer(req) {
  const h = req.headers.get("authorization") || "";
  return h.startsWith("Bearer ") ? h.slice(7).trim() : "";
}
async function readSession(store, req) {
  const t = bearer(req);
  if (!t || t.length > 100) return null;
  const s = await getJ(store, K.sess(sha(t)));
  if (!s || s.exp < Date.now()) return null;
  return { ...s, key: K.sess(sha(t)) };
}

// ---- progress / stats ----
function emptyProg() {
  return { p: {}, cur: 1, xp: 0, streak: 0, last: null, done: 0, hist: [], u: {}, xpd: {} };
}
export function summarize(pr, today = vnDay()) {
  pr = pr || emptyProg();
  const ws = weekStart(today);
  let weekXp = 0, monthXp = 0, yearXp = 0, weekSessions = 0, weekSecs = 0, totalSecs = 0;
  const [ty, tm] = ymOf(today);
  const xpd = pr.xpd && typeof pr.xpd === "object" ? pr.xpd : null;
  for (const h of pr.hist || []) {
    totalSecs += h.secs || 0;
    const d = vnDay(h.at);
    if (d >= ws) { weekSessions++; weekSecs += h.secs || 0; }
    if (!xpd) {
      const [y, m] = ymOf(d);
      if (d >= ws) weekXp += h.xp || 0;
      if (y === ty) { yearXp += h.xp || 0; if (m === tm) monthXp += h.xp || 0; }
    }
  }
  if (xpd) {
    for (const [k, v] of Object.entries(xpd)) {
      const d = Number(k), x = Number(v) || 0;
      if (d > today) continue;
      const [y, m] = ymOf(d);
      if (d >= ws) weekXp += x;
      if (y === ty) { yearXp += x; if (m === tm) monthXp += x; }
    }
  }
  const streak = pr.last != null && pr.last >= today - 1 ? pr.streak || 0 : 0;
  const known = Object.values(pr.p || {}).filter((r) => r && r.b >= 2).length;
  const seen = Object.keys(pr.p || {}).length;
  return {
    xp: pr.xp || 0, weekXp, monthXp, yearXp, weekSessions, weekMins: Math.round(weekSecs / 60), totalMins: Math.round(totalSecs / 60),
    streak, lastDay: pr.last, lastAt: (pr.hist || []).at(-1)?.at || null, sessions: pr.done || 0, known, seen, cur: pr.cur || 1,
  };
}
function sanitizeCards(p) {
  const out = {};
  if (!p || typeof p !== "object") return out;
  let n = 0;
  for (const [k, v] of Object.entries(p)) {
    if (n++ >= 3000) break;
    if (typeof k !== "string" || k.length > 20 || !v || typeof v !== "object") continue;
    out[k] = { b: int(v.b, 0, 6), d: int(v.d, 0, 1e6) };
  }
  return out;
}

// ---- student-facing ----
async function studentAuth(store, req) {
  const s = await readSession(store, req);
  if (!s || s.role !== "s") return { error: err("Phiên đăng nhập đã hết, vui lòng đăng nhập lại.", 401) };
  const st = await getJ(store, K.student(s.phone));
  if (!st) { await store.delete(s.key); return { error: err("Tài khoản không còn trong lớp.", 401) }; }
  if (!st.active) return { error: err("Tài khoản đang tạm khoá. Chị/anh nhắn cô để được mở lại nhé.", 403) };
  if ((st.pinGen || 0) !== (s.gen || 0)) { await store.delete(s.key); return { error: err("Mã đã được đổi, vui lòng đăng nhập lại.", 401) }; }
  return { sess: s, student: st };
}
const publicStudent = (st) => ({ phone: st.phone, name: st.name, cls: st.cls || "" });

async function login(store, body) {
  const phone = normPhone(body.phone);
  const pin = String(body.pin ?? "").replace(/\D/g, "");
  const bad = err("Số điện thoại hoặc mã học viên chưa đúng.", 401);
  if (!phone || pin.length !== 6) return bad;
  const st = await getJ(store, K.student(phone));
  if (!st) return bad;
  if (st.lockUntil && st.lockUntil > Date.now())
    return err(`Nhập sai nhiều lần. Thử lại sau ${Math.ceil((st.lockUntil - Date.now()) / 60000)} phút nhé.`, 429);
  if (!checkSecret(pin, st.pin)) {
    st.fails = (st.fails || 0) + 1;
    if (st.fails >= MAX_FAILS) { st.lockUntil = Date.now() + LOCK_MIN * 60000; st.fails = 0; }
    await put(store, K.student(phone), st);
    return bad;
  }
  if (!st.active) return err("Tài khoản đang tạm khoá. Chị/anh nhắn cô để được mở lại nhé.", 403);
  st.fails = 0; st.lockUntil = 0; st.lastLogin = Date.now();
  await put(store, K.student(phone), st);
  const token = await newSession(store, { role: "s", phone, gen: st.pinGen || 0 }, STUDENT_DAYS * DAY);
  return json({ token, student: publicStudent(st) });
}

async function me(store, a) {
  const pr = (await getJ(store, K.prog(a.student.phone))) || emptyProg();
  return json({ student: publicStudent(a.student), progress: { p: pr.p || {}, cur: pr.cur || 1, u: pr.u || {} }, stats: summarize(pr) });
}

async function saveProgress(store, a, body) {
  const key = K.prog(a.student.phone);
  const pr = (await getJ(store, key)) || emptyProg();
  if (body.p) pr.p = { ...(pr.p || {}), ...sanitizeCards(body.p) };
  if (body.reset === true) pr.p = {};
  if (body.cur != null) pr.cur = int(body.cur, 1, 99);
  pr.updatedAt = Date.now();
  await put(store, key, pr);
  return json({ ok: true });
}

async function finishSession(store, a, body) {
  const key = K.prog(a.student.phone);
  const pr = (await getJ(store, key)) || emptyProg();
  if (body.p) pr.p = { ...(pr.p || {}), ...sanitizeCards(body.p) };
  const kind = KINDS.includes(body.kind) ? body.kind : "quiz";
  const lesson = lessonId(body.lesson);
  const total = int(body.total, 0, 60);
  const score = Math.min(int(body.score, 0, 60), total);
  const learned = int(body.learned, 0, 30);
  const reviewed = int(body.reviewed, 0, 60);
  const secs = int(body.secs, 0, 3 * 3600);
  const xp = score * 10 + learned * 5 + reviewed * 2 + (kind === "daily" ? 20 : 0);
  const today = vnDay();
  pr.xpd = pr.xpd && typeof pr.xpd === "object" ? pr.xpd : {};
  for (const k of Object.keys(pr.xpd)) if (Number(k) < today - XPD_DAYS) delete pr.xpd[k];
  pr.xpd[today] = (pr.xpd[today] || 0) + xp;
  if (typeof lesson === "string" && total > 0 && kind === "unit") {
    pr.u = pr.u && typeof pr.u === "object" ? pr.u : {};
    const pct = Math.round((score / total) * 100);
    const old = pr.u[lesson] || { best: 0, n: 0 };
    pr.u[lesson] = { best: Math.max(old.best || 0, pct), n: (old.n || 0) + 1, at: Date.now() };
  }
  if (pr.last !== today) {
    pr.streak = pr.last === today - 1 ? (pr.streak || 0) + 1 : 1;
    pr.last = today;
  }
  pr.xp = (pr.xp || 0) + xp;
  pr.done = (pr.done || 0) + 1;
  pr.hist = [...(pr.hist || []), { at: Date.now(), kind, lesson, score, total, learned, reviewed, secs, xp }].slice(-HIST_MAX);
  pr.updatedAt = Date.now();
  await put(store, key, pr);
  return json({ gained: xp, stats: summarize(pr), u: pr.u || {} });
}

async function loadAll(store) {
  const keys = await listKeys(store, "students/");
  const rows = await Promise.all(
    keys.map(async (k) => {
      const st = await getJ(store, k);
      if (!st) return null;
      const pr = await getJ(store, K.prog(st.phone));
      return { st, pr };
    })
  );
  return rows.filter(Boolean);
}

async function leaderboard(store, a) {
  const today = vnDay();
  const rows = (await loadAll(store))
    .filter((r) => r.st.active)
    .map((r) => ({ phone: r.st.phone, name: r.st.name, cls: r.st.cls || "", ...summarize(r.pr, today) }));
  const by = (f) => [...rows].sort((x, y) => y[f] - x[f] || y.xp - x.xp || x.name.localeCompare(y.name));
  const pack = (list) => {
    const out = list.map((r, i) => ({ rank: i + 1, name: r.name, cls: r.cls, weekXp: r.weekXp, monthXp: r.monthXp, yearXp: r.yearXp, xp: r.xp, streak: r.streak, me: r.phone === a.student.phone }));
    return { top: out.slice(0, 20), mine: out.find((r) => r.me) || null, count: out.length };
  };
  return json({ week: pack(by("weekXp")), month: pack(by("monthXp")), year: pack(by("yearXp")), all: pack(by("xp")) });
}

// ---- admin ----
async function adminAuth(store, req) {
  const s = await readSession(store, req);
  const ad = await getJ(store, K.admin);
  if (!s || s.role !== "a" || !ad || s.gen !== ad.gen) return { error: err("Vui lòng đăng nhập trang quản lý.", 401) };
  return { sess: s, admin: ad };
}

async function adminStatus(store, user) {
  const ad = await getJ(store, K.admin);
  return json({ hasAdmin: !!ad, teamUser: !!user });
}

async function adminSetup(store, user, body) {
  if (!user) return err("Chỉ đặt được mật khẩu khi trang đang ở chế độ riêng tư và chị đã đăng nhập Netlify.", 403);
  const pw = String(body.password ?? "");
  if (pw.length < 8) return err("Mật khẩu cần ít nhất 8 ký tự.");
  const old = await getJ(store, K.admin);
  const ad = { ...hashSecret(pw), gen: (old?.gen || 0) + 1, setBy: user.id, setAt: Date.now(), fails: 0, lockUntil: 0 };
  await put(store, K.admin, ad);
  const token = await newSession(store, { role: "a", gen: ad.gen }, ADMIN_HOURS * 3600e3);
  return json({ token });
}

async function adminLogin(store, body) {
  const ad = await getJ(store, K.admin);
  if (!ad) return err("Trang quản lý chưa được thiết lập.", 409);
  if (ad.lockUntil && ad.lockUntil > Date.now()) return err("Nhập sai nhiều lần, thử lại sau ít phút.", 429);
  if (!checkSecret(String(body.password ?? ""), ad)) {
    ad.fails = (ad.fails || 0) + 1;
    if (ad.fails >= MAX_FAILS) { ad.lockUntil = Date.now() + LOCK_MIN * 60000; ad.fails = 0; }
    await put(store, K.admin, ad);
    return err("Mật khẩu chưa đúng.", 401);
  }
  ad.fails = 0; ad.lockUntil = 0;
  await put(store, K.admin, ad);
  const token = await newSession(store, { role: "a", gen: ad.gen }, ADMIN_HOURS * 3600e3);
  return json({ token });
}

function adminRow(st, pr, today) {
  return {
    phone: st.phone, name: st.name, cls: st.cls || "", note: st.note || "", active: !!st.active,
    createdAt: st.createdAt, lastLogin: st.lastLogin || null, locked: !!(st.lockUntil && st.lockUntil > Date.now()),
    ...summarize(pr, today),
  };
}

async function adminList(store) {
  const today = vnDay();
  const rows = (await loadAll(store)).map((r) => adminRow(r.st, r.pr, today));
  rows.sort((a, b) => (a.cls || "").localeCompare(b.cls || "") || a.name.localeCompare(b.name));
  return json({ students: rows, today });
}

async function adminAdd(store, body) {
  const rows = Array.isArray(body.rows) ? body.rows.slice(0, 300) : [];
  const out = [];
  for (const r of rows) {
    const phone = normPhone(r.phone);
    const name = clean(r.name, 40);
    const cls = clean(r.cls, 20);
    if (!phone) { out.push({ input: clean(r.phone, 20), name, status: "bad_phone" }); continue; }
    if (!name) { out.push({ phone, status: "no_name" }); continue; }
    if (await getJ(store, K.student(phone))) { out.push({ phone, name, status: "exists" }); continue; }
    const pin = newPin();
    await put(store, K.student(phone), { phone, name, cls, active: true, pin: hashSecret(pin), pinGen: 0, createdAt: Date.now() });
    out.push({ phone, name, cls, pin, status: "added" });
  }
  return json({ results: out });
}

async function adminUpdate(store, phone, body) {
  const st = await getJ(store, K.student(phone));
  if (!st) return err("Không tìm thấy học viên.", 404);
  if (body.name != null) { const n = clean(body.name, 40); if (n) st.name = n; }
  if (body.cls != null) st.cls = clean(body.cls, 20);
  if (body.note != null) st.note = clean(body.note, 200);
  if (body.active != null) st.active = !!body.active;
  let pin;
  if (body.resetPin === true) {
    pin = newPin();
    st.pin = hashSecret(pin);
    st.pinGen = (st.pinGen || 0) + 1;
    st.fails = 0; st.lockUntil = 0;
  }
  if (body.unlock === true) { st.fails = 0; st.lockUntil = 0; }
  await put(store, K.student(phone), st);
  const pr = await getJ(store, K.prog(phone));
  return json({ student: adminRow(st, pr, vnDay()), pin });
}

async function adminDetail(store, phone) {
  const st = await getJ(store, K.student(phone));
  if (!st) return err("Không tìm thấy học viên.", 404);
  const pr = await getJ(store, K.prog(phone));
  return json({ student: adminRow(st, pr, vnDay()), hist: [...(pr?.hist || [])].reverse() });
}

async function adminDelete(store, phone) {
  await store.delete(K.student(phone));
  await store.delete(K.prog(phone));
  return json({ ok: true });
}


// ---- audio recorded by the teacher ----
// index: { [text]: { id, v, mime, dur } }; file bytes in audio/f/<id>.
const AUD_MAX = 1_500_000; // bytes after decoding
const AUD_MIME = /^audio\/(webm|mp4|ogg|mpeg|wav|x-wav|aac|x-m4a)(;\s*codecs="?[\w.,\s-]{1,40}"?)?$/i;
const audText = (t) => String(t ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 120);
async function anyAuth(store, req) {
  const s = await readSession(store, req);
  if (s && s.role === "a") return adminAuth(store, req);
  return studentAuth(store, req);
}
async function audioIndex(store) {
  return (await getJ(store, K.audIdx)) || {};
}
async function audioFile(store, id) {
  if (!/^[a-f0-9]{24}$/.test(id)) return err("Not found", 404);
  const r = await store.getWithMetadata(K.aud(id), { type: "arrayBuffer" });
  if (!r || !r.data) return err("Not found", 404);
  const mime = (r.metadata && r.metadata.mime) || "audio/webm";
  return new Response(r.data, { headers: { "content-type": mime, "cache-control": "private, max-age=31536000, immutable" } });
}
async function audioSave(store, body) {
  const text = audText(body.text);
  if (!text) return err("Thiếu chữ cần thu âm.");
  const mime = String(body.mime || "").trim();
  if (!AUD_MIME.test(mime)) return err("Định dạng âm thanh chưa hỗ trợ.");
  const b64 = String(body.data || "");
  if (!b64 || b64.length > AUD_MAX * 1.4) return err("File thu âm quá lớn, chị thu ngắn hơn nhé.");
  const buf = Buffer.from(b64, "base64");
  if (!buf.length || buf.length > AUD_MAX) return err("File thu âm quá lớn, chị thu ngắn hơn nhé.");
  const id = sha("aud:" + text).slice(0, 24);
  await store.set(K.aud(id), buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), { metadata: { mime } });
  const idx = await audioIndex(store);
  idx[text] = { id, v: Date.now().toString(36), mime, dur: Math.max(0, Math.min(60, Number(body.dur) || 0)) };
  await put(store, K.audIdx, idx);
  return json({ ok: true, text, ...idx[text] });
}
async function audioDelete(store, id) {
  const idx = await audioIndex(store);
  const text = Object.keys(idx).find((t) => idx[t].id === id);
  if (!text) return err("Not found", 404);
  delete idx[text];
  await put(store, K.audIdx, idx);
  await store.delete(K.aud(id));
  return json({ ok: true });
}

// ---- router ----
export async function handle(req, { store, user = null }) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api/, "").replace(/\/+$/, "") || "/";
  const m = req.method;
  let body = {};
  if (m === "POST" || m === "PUT" || m === "PATCH") {
    try { body = (await req.json()) || {}; } catch { body = {}; }
    if (typeof body !== "object") body = {};
  }
  try {
    if (path === "/login" && m === "POST") return await login(store, body);

    if (path === "/me" || path === "/progress" || path === "/session" || path === "/leaderboard" || path === "/logout") {
      const a = await studentAuth(store, req);
      if (a.error) return a.error;
      if (path === "/me" && m === "GET") return await me(store, a);
      if (path === "/progress" && m === "PUT") return await saveProgress(store, a, body);
      if (path === "/session" && m === "POST") return await finishSession(store, a, body);
      if (path === "/leaderboard" && m === "GET") return await leaderboard(store, a);
      if (path === "/logout" && m === "POST") { await store.delete(a.sess.key); return json({ ok: true }); }
      return err("Not found", 404);
    }

    if (path === "/audio" && m === "GET") {
      const a = await anyAuth(store, req);
      if (a.error) return a.error;
      return json({ audio: await audioIndex(store) });
    }
    const am = path.match(/^\/audio\/([a-f0-9]{24})$/);
    if (am && m === "GET") {
      const a = await anyAuth(store, req);
      if (a.error) return a.error;
      return await audioFile(store, am[1]);
    }

    if (path === "/admin/status" && m === "GET") return await adminStatus(store, user);
    if (path === "/admin/setup" && m === "POST") return await adminSetup(store, user, body);
    if (path === "/admin/login" && m === "POST") return await adminLogin(store, body);

    if (path.startsWith("/admin/")) {
      const a = await adminAuth(store, req);
      if (a.error) return a.error;
      if (path === "/admin/logout" && m === "POST") { await store.delete(a.sess.key); return json({ ok: true }); }
      if (path === "/admin/students" && m === "GET") return await adminList(store);
      if (path === "/admin/students" && m === "POST") return await adminAdd(store, body);
      if (path === "/admin/audio" && m === "POST") return await audioSave(store, body);
      const dm = path.match(/^\/admin\/audio\/([a-f0-9]{24})$/);
      if (dm && m === "DELETE") return await audioDelete(store, dm[1]);
      const mm = path.match(/^\/admin\/students\/([^/]+)$/);
      if (mm) {
        const phone = normPhone(decodeURIComponent(mm[1]));
        if (!phone) return err("Số điện thoại không hợp lệ.");
        if (m === "GET") return await adminDetail(store, phone);
        if (m === "PATCH") return await adminUpdate(store, phone, body);
        if (m === "DELETE") return await adminDelete(store, phone);
      }
    }
    return err("Not found", 404);
  } catch (e) {
    console.error(e);
    return err("Máy chủ đang bận, thử lại sau ít phút nhé.", 500);
  }
}
