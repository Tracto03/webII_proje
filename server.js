/**
 * Carma Pastacılık - Node.js Web Sunucusu (Express + SQLite)
 *
 * Kurulum:
 *     npm install
 * Çalıştırma:
 *     npm start
 * Site:   http://localhost:8000
 * Admin:  http://localhost:8000/admin   (varsayılan kullanıcı adı: admin)
 */
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const express = require("express");
const initSqlJs = require("sql.js");

const BASE_DIR = __dirname;
const PUBLIC_DIR = path.join(BASE_DIR, "public");
const DB_DIR = path.join(BASE_DIR, "database");
const DB_PATH = process.env.DB_PATH || path.join(BASE_DIR, "basvurular.db");
const HOST = process.env.HOST || "0.0.0.0";
const PORT = parseInt(process.env.PORT || "8000", 10);
const ADMIN_USER = process.env.ADMIN_USER || "admin";
let ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_PASSWORD) {
  ADMIN_PASSWORD = crypto.randomBytes(9).toString("base64url");
  console.log(`[!] ADMIN_PASSWORD tanımlı değil. Bu çalıştırma için geçici şifre: ${ADMIN_PASSWORD}`);
}

const SESSION_COOKIE = "carma_admin_sid";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 saat
const adminSessions = new Map();

const RATE_LIMIT = 8;        // IP başına
const RATE_WINDOW = 600_000; // milisaniye (10 dk)
const hits = new Map();

const ROUTES = {
  "/": "index.html",
  "/urunlerimiz": "urunlerimiz.html",
  "/hakkimizda": "hakkimizda.html",
  "/tedarikcilerimiz": "tedarikcilerimiz.html",
  "/iletisim": "iletisim.html",
  "/pasta-tasarla": "pasta-tasarla.html",
  "/cerez-politikasi": "cerez-politikasi.html",
  "/kvkk": "kvkk.html",
};

const BASVURU_TURLERI = {
  musteri: "Müşteri / Bayi",
  tedarikci: "Tedarikçi",
  diger: "Diğer",
};

const BASVURU_DURUMLARI = {
  yeni: "Yeni",
  inceleniyor: "İnceleniyor",
  teklif_verildi: "Teklif Verildi",
  tamamlandi: "Tamamlandı",
};

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^[0-9+()\-\s]{7,20}$/;

let db = null;

// ---------- Veritabanı (SQLite / sql.js) ----------
async function initDb() {
  const SQL = await initSqlJs();
  const dbExisted = fs.existsSync(DB_PATH);
  if (dbExisted) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS basvurular (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      olusturma TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      tur TEXT NOT NULL,
      ad_soyad TEXT NOT NULL,
      firma TEXT DEFAULT '',
      vergi_no TEXT DEFAULT '',
      email TEXT NOT NULL,
      telefon TEXT NOT NULL,
      il TEXT NOT NULL,
      ilce TEXT DEFAULT '',
      adres TEXT NOT NULL,
      mesaj TEXT DEFAULT '',
      ip TEXT DEFAULT '',
      okundu INTEGER NOT NULL DEFAULT 0,
      durum TEXT NOT NULL DEFAULT 'yeni',
      admin_notu TEXT DEFAULT '',
      guncelleme TEXT DEFAULT ''
    )
  `);

  // Eski veritabanları için güvenli şema göçü (migration)
  const existingCols = queryAll("PRAGMA table_info(basvurular)").map((c) => c.name);
  if (!existingCols.includes("durum")) {
    db.run("ALTER TABLE basvurular ADD COLUMN durum TEXT NOT NULL DEFAULT 'yeni'");
  }
  if (!existingCols.includes("admin_notu")) {
    db.run("ALTER TABLE basvurular ADD COLUMN admin_notu TEXT DEFAULT ''");
  }
  if (!existingCols.includes("guncelleme")) {
    db.run("ALTER TABLE basvurular ADD COLUMN guncelleme TEXT DEFAULT ''");
  }

  // Yeni oluşturulan boş veritabanına örnek test kayıtlarını yükle (DISABLE_SEED=true ile kapatılabilir)
  const countRow = queryAll("SELECT COUNT(*) AS cnt FROM basvurular")[0];
  if (!dbExisted && countRow && Number(countRow.cnt) === 0 && process.env.DISABLE_SEED !== "true") {
    const seedPath = path.join(DB_DIR, "seed.sql");
    if (fs.existsSync(seedPath)) {
      try {
        const seedSql = fs.readFileSync(seedPath, "utf8");
        db.run(seedSql);
      } catch (e) {
        console.warn("[!] Örnek seed.sql yüklenemedi:", e.message);
      }
    }
  }

  saveDb();
}

function saveDb() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length > 0) {
    stmt.bind(params);
  }
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

// ---------- Yardımcı fonksiyonlar ----------
function nowIstanbul() {
  try {
    return new Date().toLocaleString("sv-SE", { timeZone: "Europe/Istanbul" });
  } catch (e) {
    return new Date().toISOString().replace("T", " ").slice(0, 19);
  }
}

function clean(v, limit) {
  return String(v || "").replace(/\s+/g, " ").trim().slice(0, limit);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function csvCell(value) {
  let v = value === null || value === undefined ? "" : String(value);
  if (v && "=+-@".includes(v[0])) {
    v = "'" + v;
  }
  if (/[",\r\n]/.test(v)) {
    v = '"' + v.replace(/"/g, '""') + '"';
  }
  return v;
}

function clientIp(req) {
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.trim()) {
    return xff.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "unknown";
}

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW);
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function validate(data) {
  const errors = {};
  const out = {
    tur: clean(data.tur, 20),
    ad_soyad: clean(data.ad_soyad, 100),
    firma: clean(data.firma, 150),
    vergi_no: clean(data.vergi_no, 20),
    email: clean(data.email, 150),
    telefon: clean(data.telefon, 25),
    il: clean(data.il, 60),
    ilce: clean(data.ilce, 60),
    adres: clean(data.adres, 400),
    mesaj: String(data.mesaj || "").trim().slice(0, 8000),
  };

  if (!Object.prototype.hasOwnProperty.call(BASVURU_TURLERI, out.tur)) {
    errors.tur = "Lütfen başvuru türünü seçin.";
  }
  if (out.ad_soyad.length < 3) {
    errors.ad_soyad = "Ad soyad gerekli.";
  }
  if (!EMAIL_RE.test(out.email)) {
    errors.email = "Geçerli bir e-posta girin.";
  }
  if (!PHONE_RE.test(out.telefon)) {
    errors.telefon = "Geçerli bir telefon numarası girin.";
  }
  if (out.il.length < 2) {
    errors.il = "İl gerekli.";
  }
  if (out.adres.length < 10) {
    errors.adres = "Lütfen açık adresinizi yazın.";
  }
  if (out.vergi_no && !/^[0-9]{10,11}$/.test(out.vergi_no)) {
    errors.vergi_no = "Vergi/TC no 10 veya 11 haneli olmalı.";
  }
  const kvkkOk = [true, "true", "on", "1", 1].includes(data.kvkk);
  if (!kvkkOk) {
    errors.kvkk = "Devam etmek için onay vermelisiniz.";
  }

  return { out, errors };
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a), "utf8");
  const bufB = Buffer.from(String(b), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// ---------- Oturum & Kimlik Doğrulama ----------
function parseCookies(req) {
  const out = {};
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function createSession(username) {
  const now = Date.now();
  for (const [sid, exp] of adminSessions.entries()) {
    if (exp.expiresAt < now) adminSessions.delete(sid);
  }
  const sid = crypto.randomBytes(24).toString("base64url");
  adminSessions.set(sid, { user: username, expiresAt: now + SESSION_TTL_MS });
  return sid;
}

function hasValidSession(req) {
  const cookies = parseCookies(req);
  const sid = cookies[SESSION_COOKIE];
  if (sid && adminSessions.has(sid)) {
    const sess = adminSessions.get(sid);
    if (sess.expiresAt > Date.now()) {
      return true;
    }
    adminSessions.delete(sid);
  }
  const header = req.headers.authorization || "";
  if (header.startsWith("Basic ")) {
    try {
      const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
      const sep = decoded.indexOf(":");
      if (sep !== -1) {
        const user = decoded.slice(0, sep);
        const pw = decoded.slice(sep + 1);
        if (safeEqual(user, ADMIN_USER) && safeEqual(pw, ADMIN_PASSWORD)) {
          return true;
        }
      }
    } catch (e) {}
  }
  return false;
}

function requireAuth(req, res, next) {
  if (hasValidSession(req)) {
    return next();
  }
  if (
    req.method !== "GET" ||
    req.path.startsWith("/api/") ||
    (req.headers.accept || "").includes("application/json")
  ) {
    return res.status(401).json({ ok: false, error: "Oturum gerekli." });
  }
  return res.redirect("/admin/login");
}

// ---------- Pasta Tasarla Mesaj Çözümleyici ----------
function parsePastaMessage(raw) {
  const text = String(raw || "").trim();
  if (!text) return null;
  if (!text.includes("PASTA TASARIM ATÖLYESİ") && !text.includes("[PASTA]")) {
    return null;
  }

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const cakes = [];
  const products = [];
  let currentCake = null;
  let section = "header";

  for (const line of lines) {
    if (/^-{4,}$/.test(line) || line.startsWith("PASTA TASARIM ATÖLYESİ")) continue;

    if (line.startsWith("[PASTA]")) {
      section = "cake";
      currentCake = { title: line.replace(/^\[PASTA\]\s*/, "").trim(), details: [] };
      cakes.push(currentCake);
      continue;
    }

    if (line.startsWith("[ÜRÜNLER]") || /^Talep Edilen/i.test(line)) {
      section = "products";
      continue;
    }

    if (section === "products") {
      if (line.startsWith("- ")) {
        const parts = line.slice(2).split("|").map((p) => p.trim());
        products.push({
          name: parts[0] || "",
          gramaj: parts[1] || "Toptan",
          role: parts[2] || "",
          cakes: parts[3] || "",
        });
        continue;
      }
      const mNum = line.match(/^\d+\.\s*(.+)$/);
      if (mNum) {
        const body = mNum[1];
        const colonIdx = body.indexOf(":");
        if (colonIdx !== -1) {
          const grp = body.slice(0, colonIdx).trim();
          const rest = body.slice(colonIdx + 1).trim();
          const items = rest.split(/,\s*/).filter(Boolean);
          for (const it of items) {
            const gm = it.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
            products.push({
              name: gm ? gm[1].trim() : it.trim(),
              gramaj: gm ? gm[2].trim() : "Toptan",
              role: grp,
              cakes: "",
            });
          }
        } else {
          products.push({ name: body, gramaj: "Toptan", role: "", cakes: "" });
        }
        continue;
      }
    }

    if (section === "cake" && currentCake) {
      currentCake.details.push(line);
    } else if (section === "header") {
      if (!currentCake) {
        currentCake = { title: "Tasarlanan Pasta", details: [] };
        cakes.push(currentCake);
      }
      currentCake.details.push(line);
    }
  }

  return { cakes, products };
}

function renderAdminMessageCell(mesaj) {
  const parsed = parsePastaMessage(mesaj);
  if (!parsed) {
    return `<div class="msg-plain">${escapeHtml(mesaj || "-")}</div>`;
  }

  const cakeBlocks = parsed.cakes
    .map((c) => {
      const dets = c.details
        .map((d) => {
          const idx = d.indexOf(":");
          if (idx !== -1) {
            return `<span><b>${escapeHtml(d.slice(0, idx))}:</b> ${escapeHtml(d.slice(idx + 1).trim())}</span>`;
          }
          return `<span>${escapeHtml(d)}</span>`;
        })
        .join("");
      return `<div class="cake-pill">
        <div class="cake-pill-title">${escapeHtml(c.title)}</div>
        <div class="cake-pill-meta">${dets}</div>
      </div>`;
    })
    .join("");

  const prodRows = parsed.products
    .map(
      (p, i) => `<tr>
        <td class="p-idx">${i + 1}</td>
        <td class="p-name">${escapeHtml(p.name)}${p.cakes ? `<div class="p-cakes">${escapeHtml(p.cakes)}</div>` : ""}</td>
        <td><span class="gram-badge">${escapeHtml(p.gramaj || "Toptan")}</span></td>
        <td class="p-role">${escapeHtml(p.role || "-")}</td>
      </tr>`
    )
    .join("");

  return `<div class="pasta-order-box">
    <div class="pasta-order-head">
      <span class="studio-badge">Pasta Tasarla Talebi</span>
      <span class="count-badge">${parsed.cakes.length} pasta · ${parsed.products.length} ürün</span>
    </div>
    <div class="cake-list">${cakeBlocks}</div>
    ${
      parsed.products.length
        ? `<details open class="prod-details">
            <summary>Talep Edilen Ürünler (${parsed.products.length} kalem)</summary>
            <table class="mini-table">
              <thead><tr><th>#</th><th>Ürün Adı</th><th>Gramaj</th><th>Bölüm / Grup</th></tr></thead>
              <tbody>${prodRows}</tbody>
            </table>
          </details>`
        : ""
    }
  </div>`;
}

// ---------- Express uygulaması ----------
const app = express();
app.disable("x-powered-by");

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data: https:; media-src 'self'; " +
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
      "font-src 'self' https://fonts.gstatic.com; " +
      "script-src 'self'; frame-src https://www.google.com https://maps.google.com; " +
      "form-action 'self'; base-uri 'self'"
  );
  next();
});

app.use(express.json({ limit: "64kb" }));
app.use(express.urlencoded({ extended: false, limit: "16kb" }));
app.use((err, req, res, next) => {
  if (err && (err.type === "entity.parse.failed" || err.type === "entity.too.large")) {
    return res.status(400).set("Cache-Control", "no-store").json({ ok: false, error: "Geçersiz istek." });
  }
  return next(err);
});

// Sağlık kontrolü
app.get("/healthz", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).type("text/plain; charset=utf-8").send("ok");
});

// Ürün kataloğu API
app.get("/api/urunler", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.sendFile(path.join(BASE_DIR, "data", "urunler.json"));
});

// CRUD - CREATE: Yeni başvuru ekleme
app.post("/api/basvuru", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const data = req.body;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return res.status(400).json({ ok: false, error: "Geçersiz istek." });
  }
  if (data.website) {
    return res.status(200).json({ ok: true });
  }
  const ip = clientIp(req);
  if (isRateLimited(ip)) {
    return res.status(429).json({
      ok: false,
      error: "Çok fazla deneme. Lütfen biraz sonra tekrar deneyin.",
    });
  }

  const { out, errors } = validate(data);
  if (Object.keys(errors).length > 0) {
    return res.status(422).json({ ok: false, errors });
  }

  db.run(
    `INSERT INTO basvurular
     (olusturma, tur, ad_soyad, firma, vergi_no, email, telefon, il, ilce, adres, mesaj, ip, okundu, durum, admin_notu, guncelleme)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,'yeni','','')`,
    [
      nowIstanbul(),
      out.tur,
      out.ad_soyad,
      out.firma,
      out.vergi_no,
      out.email,
      out.telefon,
      out.il,
      out.ilce,
      out.adres,
      out.mesaj,
      ip,
    ]
  );
  saveDb();

  return res.status(201).json({ ok: true });
});

// ---------- Yönetim Giriş Sayfası (/admin/login) ----------
function renderLoginPage(errorMsg = "") {
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Yönetim Girişi | Carma Pastacılık</title>
<link rel="icon" href="/img/carma-favicon.png?v=12" type="image/png">
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;font:15px/1.5 system-ui,-apple-system,sans-serif;background:radial-gradient(circle at top right,#fdecef,#f4f4f7 55%);color:#17171a}
.login-card{width:min(400px,100%);background:#fff;border:1px solid #e6e6ea;border-radius:20px;padding:32px 28px;box-shadow:0 18px 40px -18px rgba(20,20,30,.22)}
.logo-wrap{display:flex;justify-content:center;margin-bottom:18px}
.logo-wrap img{height:48px;width:auto}
h1{margin:0 0 6px;font-size:22px;text-align:center}
.sub{margin:0 0 22px;color:#5d5d66;font-size:14px;text-align:center}
label{display:block;font-weight:600;font-size:13px;margin-bottom:6px;color:#333}
input{width:100%;padding:11px 14px;border:1.5px solid #dcdce2;border-radius:12px;font:inherit;margin-bottom:14px;outline:none;transition:border-color .18s,box-shadow .18s}
input:focus{border-color:#c8102e;box-shadow:0 0 0 4px rgba(200,16,46,.14)}
button{width:100%;padding:12px 16px;border:0;border-radius:999px;background:#c8102e;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer;margin-top:4px}
button:hover{background:#9b0d24}
.err{background:#fdecef;color:#a80d26;border:1px solid #f7c2cc;padding:10px 12px;border-radius:12px;font-size:13px;font-weight:600;margin-bottom:14px;text-align:center}
.back{display:block;text-align:center;margin-top:16px;font-size:13px;color:#5d5d66;text-decoration:none}
.back:hover{color:#c8102e}
</style></head><body>
<div class="login-card">
  <div class="logo-wrap"><img src="/img/logo.png?v=12" alt="Carma Pastacılık"></div>
  <h1>Yönetim Paneli</h1>
  <p class="sub">Başvuruları ve Pasta Tasarla taleplerini yönetmek için giriş yapın.</p>
  ${errorMsg ? `<div class="err">${escapeHtml(errorMsg)}</div>` : ""}
  <form method="POST" action="/admin/login">
    <label for="username">Kullanıcı Adı</label>
    <input id="username" name="username" autocomplete="username" required autofocus placeholder="admin">
    <label for="password">Şifre</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required placeholder="••••••••">
    <button type="submit">Giriş Yap</button>
  </form>
  <a class="back" href="/">Siteye dön</a>
</div></body></html>`;
}

app.get("/admin/login", (req, res) => {
  if (hasValidSession(req)) {
    return res.redirect("/admin");
  }
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Security-Policy", "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; form-action 'self'");
  return res.status(200).type("text/html; charset=utf-8").send(renderLoginPage());
});

app.post("/admin/login", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const ip = clientIp(req);
  if (isRateLimited("login:" + ip)) {
    res.setHeader("Content-Security-Policy", "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; form-action 'self'");
    return res.status(429).type("text/html; charset=utf-8").send(renderLoginPage("Çok fazla başarısız deneme. Lütfen biraz sonra tekrar deneyin."));
  }
  const user = String((req.body && req.body.username) || "").trim();
  const pw = String((req.body && req.body.password) || "");
  if (safeEqual(user, ADMIN_USER) && safeEqual(pw, ADMIN_PASSWORD)) {
    const sid = createSession(user);
    res.setHeader(
      "Set-Cookie",
      `${SESSION_COOKIE}=${encodeURIComponent(sid)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
    );
    return res.redirect("/admin");
  }
  res.setHeader("Content-Security-Policy", "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; form-action 'self'");
  return res.status(401).type("text/html; charset=utf-8").send(renderLoginPage("Kullanıcı adı veya şifre hatalı."));
});

app.post("/admin/logout", (req, res) => {
  const cookies = parseCookies(req);
  if (cookies[SESSION_COOKIE]) {
    adminSessions.delete(cookies[SESSION_COOKIE]);
  }
  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`);
  return res.redirect("/admin/login");
});

// ---------- Yönetim REST API (READ / UPDATE / DELETE) ----------
app.get("/api/admin/basvurular", requireAuth, (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const rows = queryAll("SELECT * FROM basvurular ORDER BY id DESC LIMIT 500");
  return res.status(200).json({ ok: true, basvurular: rows });
});

function handleUpdateBasvuru(req, res, rid) {
  res.setHeader("Cache-Control", "no-store");
  if (!Number.isInteger(rid) || rid <= 0) {
    return res.status(400).json({ ok: false, error: "Geçersiz kayıt numarası." });
  }
  const existing = queryAll("SELECT id, durum, admin_notu, okundu FROM basvurular WHERE id = ?", [rid])[0];
  if (!existing) {
    return res.status(404).json({ ok: false, error: "Başvuru bulunamadı." });
  }

  const body = req.body || {};
  const nextDurum = Object.prototype.hasOwnProperty.call(BASVURU_DURUMLARI, body.durum)
    ? body.durum
    : existing.durum || "yeni";
  const nextNot = body.admin_notu !== undefined
    ? String(body.admin_notu || "").trim().slice(0, 1000)
    : (existing.admin_notu || "");
  const nextOkundu = nextDurum === "yeni"
    ? (body.okundu ? 1 : 0)
    : 1;
  const updatedAt = nowIstanbul();

  db.run(
    "UPDATE basvurular SET durum = ?, admin_notu = ?, okundu = ?, guncelleme = ? WHERE id = ?",
    [nextDurum, nextNot, nextOkundu, updatedAt, rid]
  );
  saveDb();
  return res.status(200).json({ ok: true, id: rid, durum: nextDurum, admin_notu: nextNot, okundu: nextOkundu, guncelleme: updatedAt });
}

app.put("/api/admin/basvurular/:id", requireAuth, (req, res) => {
  const rid = Number.parseInt(req.params.id, 10);
  return handleUpdateBasvuru(req, res, rid);
});

app.post("/admin/guncelle", requireAuth, (req, res) => {
  const rid = Number.parseInt(req.body && req.body.id, 10);
  return handleUpdateBasvuru(req, res, rid);
});

app.post("/admin/okundu", requireAuth, (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const rid = Number.parseInt(req.body && req.body.id, 10);
  if (!Number.isInteger(rid) || rid <= 0) {
    return res.status(400).json({ ok: false });
  }
  db.run(
    "UPDATE basvurular SET okundu = 1, durum = CASE WHEN durum = 'yeni' THEN 'inceleniyor' ELSE durum END, guncelleme = ? WHERE id = ?",
    [nowIstanbul(), rid]
  );
  saveDb();
  return res.status(200).json({ ok: true });
});

function handleDeleteBasvuru(req, res, rid) {
  res.setHeader("Cache-Control", "no-store");
  if (!Number.isInteger(rid) || rid <= 0) {
    return res.status(400).json({ ok: false, error: "Geçersiz kayıt numarası." });
  }
  const existing = queryAll("SELECT id FROM basvurular WHERE id = ?", [rid])[0];
  if (!existing) {
    return res.status(404).json({ ok: false, error: "Başvuru bulunamadı." });
  }
  db.run("DELETE FROM basvurular WHERE id = ?", [rid]);
  saveDb();
  return res.status(200).json({ ok: true, deletedId: rid });
}

app.delete("/api/admin/basvurular/:id", requireAuth, (req, res) => {
  const rid = Number.parseInt(req.params.id, 10);
  return handleDeleteBasvuru(req, res, rid);
});

app.post("/admin/sil", requireAuth, (req, res) => {
  const rid = Number.parseInt(req.body && req.body.id, 10);
  return handleDeleteBasvuru(req, res, rid);
});

// ---------- Yönetim Paneli (/admin) ----------
app.get("/admin", requireAuth, (req, res) => {
  const rows = queryAll("SELECT * FROM basvurular ORDER BY id DESC LIMIT 500");
  const pastaCount = rows.filter((r) => parsePastaMessage(r.mesaj)).length;
  const unreadCount = rows.filter((r) => !r.okundu).length;

  const items = rows
    .map((r) => {
      const isPasta = !!parsePastaMessage(r.mesaj);
      const durumKey = Object.prototype.hasOwnProperty.call(BASVURU_DURUMLARI, r.durum) ? r.durum : (r.okundu ? "inceleniyor" : "yeni");
      const durumLabel = BASVURU_DURUMLARI[durumKey];
      const yeni = r.okundu ? "" : '<span class="new">Yeni</span>';
      const turLabel = BASVURU_TURLERI[r.tur] || r.tur;
      const ilIlce = escapeHtml(r.il) + (r.ilce ? " / " + escapeHtml(r.ilce) : "");

      const durumOpts = Object.entries(BASVURU_DURUMLARI)
        .map(([k, v]) => `<option value="${k}"${k === durumKey ? " selected" : ""}>${escapeHtml(v)}</option>`)
        .join("");

      return `<tr class="${r.okundu ? "" : "unread"}" data-kind="${isPasta ? "pasta" : "normal"}" data-status="${durumKey}">
<td class="col-id">#${r.id}<br>${yeni}<br><span class="st-badge st-${durumKey}">${escapeHtml(durumLabel)}</span></td>
<td class="col-date">${escapeHtml(r.olusturma)}<br><span class="type-pill">${escapeHtml(turLabel)}</span>${r.guncelleme ? `<div class="upd-at">Güncelleme:<br>${escapeHtml(r.guncelleme)}</div>` : ""}</td>
<td class="col-who"><b>${escapeHtml(r.ad_soyad)}</b>${r.firma ? `<br><span class="firma">${escapeHtml(r.firma)}</span>` : ""}<br><small>Vergi/TC: ${escapeHtml(r.vergi_no || "-")}</small>
  <div class="contact-mini"><a href="mailto:${escapeHtml(r.email)}">${escapeHtml(r.email)}</a><br><a href="tel:${escapeHtml(r.telefon)}">${escapeHtml(r.telefon)}</a></div>
  <div class="addr-mini"><b>${ilIlce}</b><br><small>${escapeHtml(r.adres)}</small></div>
</td>
<td class="col-msg">${renderAdminMessageCell(r.mesaj)}</td>
<td class="col-act">
  <div class="act-box" data-row-id="${r.id}">
    <label class="act-lbl">Durum</label>
    <select class="status-sel">${durumOpts}</select>
    <label class="act-lbl">Yönetici Notu</label>
    <textarea class="note-inp" rows="2" maxlength="1000" placeholder="Teklif / takip notu...">${escapeHtml(r.admin_notu || "")}</textarea>
    <div class="act-btns">
      <button type="button" class="btn-save" data-save-id="${r.id}">Kaydet</button>
      <button type="button" class="btn-del" data-del-id="${r.id}">Sil</button>
    </div>
    <span class="row-feedback" aria-live="polite"></span>
  </div>
</td></tr>`;
    })
    .join("");

  const page = `<!doctype html><html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Yönetim Paneli | Carma Pastacılık</title><link rel="icon" href="/img/carma-favicon.png?v=12" type="image/png">
<style>
*{box-sizing:border-box}
body{font:14px/1.5 system-ui,-apple-system,sans-serif;margin:0;background:#f4f5f7;color:#1a1a1d}
header{background:#c8102e;color:#fff;padding:14px 24px;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}
.h-left{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.h-left h1{margin:0;font-size:18px}
.h-stats{font-size:12px;background:rgba(255,255,255,.18);padding:4px 10px;border-radius:999px;font-weight:600}
.h-actions{display:flex;align-items:center;gap:10px}
.h-btn{color:#fff;text-decoration:none;font-weight:600;font-size:13px;padding:7px 13px;border-radius:999px;border:1.5px solid rgba(255,255,255,.55);background:transparent;cursor:pointer}
.h-btn:hover{background:#fff;color:#c8102e}
main{padding:20px 24px;max-width:1540px;margin:0 auto}
.toolbar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
.f-chip{padding:7px 14px;border-radius:999px;border:1px solid #d9d9e0;background:#fff;color:#333;font:600 13px system-ui,sans-serif;cursor:pointer}
.f-chip.on{background:#c8102e;border-color:#c8102e;color:#fff}
.table-wrap{overflow-x:auto;background:#fff;border-radius:14px;border:1px solid #e5e5eb;box-shadow:0 8px 24px -16px rgba(0,0,0,.2)}
table.main-tbl{border-collapse:collapse;width:100%;min-width:1100px}
table.main-tbl>thead>tr>th,table.main-tbl>tbody>tr>td{padding:14px 14px;border-bottom:1px solid #ececf1;text-align:left;vertical-align:top}
table.main-tbl>thead>tr>th{background:#fafafa;font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#555}
tr.unread{background:#fff8f9}
tr[hidden]{display:none}
.col-id{width:102px;font-weight:700}
.col-date{width:150px;font-size:13px}
.col-who{width:245px}
.col-act{width:230px}
.new{display:inline-block;margin-top:4px;background:#c8102e;color:#fff;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700}
.st-badge{display:inline-block;margin-top:6px;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700;white-space:nowrap}
.st-yeni{background:#fdecef;color:#a80d26}
.st-inceleniyor{background:#fff3cd;color:#856404}
.st-teklif_verildi{background:#e0ecff;color:#1d4ed8}
.st-tamamlandi{background:#e7f6ec;color:#11602d}
.type-pill{display:inline-block;margin-top:5px;background:#eef0f4;color:#333;border-radius:6px;padding:2px 7px;font-size:11px;font-weight:600}
.upd-at{margin-top:8px;font-size:11.5px;color:#666}
.firma{font-weight:600;color:#444}
.contact-mini,.addr-mini{margin-top:8px;padding-top:8px;border-top:1px dashed #e6e6ec;font-size:13px}
.contact-mini a{color:#c8102e;text-decoration:none}
.contact-mini a:hover{text-decoration:underline}
small{color:#666}
.msg-plain{white-space:pre-wrap;font-size:13.5px;color:#222}
/* İşlem Kutusu */
.act-box{display:flex;flex-direction:column;gap:6px;background:#fafafa;border:1px solid #e7e7ee;border-radius:10px;padding:10px}
.act-lbl{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:#555}
.status-sel,.note-inp{width:100%;font:inherit;font-size:12.5px;padding:6px 8px;border:1px solid #d5d5de;border-radius:8px;background:#fff;color:#1a1a1d}
.note-inp{resize:vertical;min-height:54px}
.act-btns{display:flex;gap:6px;margin-top:2px}
.btn-save{flex:1;cursor:pointer;padding:7px 10px;border:0;background:#c8102e;color:#fff;border-radius:8px;font-weight:700;font-size:12px}
.btn-save:hover{background:#9b0d24}
.btn-del{cursor:pointer;padding:7px 10px;border:1px solid #dc3545;background:#fff;color:#dc3545;border-radius:8px;font-weight:700;font-size:12px}
.btn-del:hover{background:#dc3545;color:#fff}
.row-feedback{font-size:11.5px;font-weight:700;min-height:16px;color:#11602d}
/* Pasta Tasarla Yapısal Görünüm */
.pasta-order-box{background:#fcfcfd;border:1px solid #e6e6ee;border-radius:12px;padding:12px 14px}
.pasta-order-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.studio-badge{background:#c8102e;color:#fff;font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;letter-spacing:.03em;text-transform:uppercase}
.count-badge{background:#fdecef;color:#a80d26;font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px}
.cake-list{display:grid;gap:8px;margin-bottom:10px}
.cake-pill{background:#fff;border:1px solid #e8e8ef;border-left:3px solid #c8102e;border-radius:8px;padding:8px 10px}
.cake-pill-title{font-weight:700;font-size:13.5px;margin-bottom:4px;color:#111}
.cake-pill-meta{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;color:#555}
.prod-details summary{cursor:pointer;font-weight:700;font-size:13px;color:#c8102e;padding:4px 0}
.mini-table{width:100%;border-collapse:collapse;margin-top:8px;background:#fff;border:1px solid #e8e8ef;border-radius:8px;overflow:hidden}
.mini-table th,.mini-table td{padding:7px 9px;border-bottom:1px solid #f0f0f4;font-size:12.5px;text-align:left;vertical-align:top}
.mini-table th{background:#f7f7fa;font-size:11px;text-transform:uppercase;color:#666}
.mini-table tbody tr:last-child td{border-bottom:0}
.p-idx{width:30px;color:#888;font-weight:700}
.p-name{font-weight:600;color:#17171a}
.p-cakes{font-size:11.5px;font-weight:500;color:#666;margin-top:2px}
.gram-badge{display:inline-block;background:#fdecef;color:#a80d26;font-weight:700;font-size:11.5px;padding:2px 8px;border-radius:999px;white-space:nowrap}
.p-role{color:#555;font-size:12px}
</style></head><body>
<header>
  <div class="h-left">
    <h1>Carma Pastacılık · Yönetim Paneli</h1>
    <span class="h-stats">Toplam: ${rows.length} · Okunmamış: ${unreadCount} · Pasta Tasarla: ${pastaCount}</span>
  </div>
  <div class="h-actions">
    <a class="h-btn" href="/admin/export.csv">CSV İndir</a>
    <a class="h-btn" href="/">Siteye Git</a>
    <form method="POST" action="/admin/logout" style="margin:0"><button class="h-btn" type="submit">Çıkış Yap</button></form>
  </div>
</header>
<main>
  <div class="toolbar">
    <button class="f-chip on" type="button" data-f="all">Tümü (${rows.length})</button>
    <button class="f-chip" type="button" data-f="pasta">Pasta Tasarla (${pastaCount})</button>
    <button class="f-chip" type="button" data-f="normal">Diğer Başvurular (${rows.length - pastaCount})</button>
    <button class="f-chip" type="button" data-f="unread">Okunmamış (${unreadCount})</button>
    <button class="f-chip" type="button" data-f="st:yeni">Durum: Yeni</button>
    <button class="f-chip" type="button" data-f="st:inceleniyor">İnceleniyor</button>
    <button class="f-chip" type="button" data-f="st:teklif_verildi">Teklif Verildi</button>
    <button class="f-chip" type="button" data-f="st:tamamlandi">Tamamlandı</button>
  </div>
  <div class="table-wrap">
    <table class="main-tbl">
      <thead><tr><th># / Durum</th><th>Tarih &amp; Tür</th><th>Kişi / Firma / İletişim</th><th>Talep İçeriği &amp; Ürünler</th><th>Güncelle / Sil</th></tr></thead>
      <tbody>${items || '<tr><td colspan="5">Henüz başvuru yok.</td></tr>'}</tbody>
    </table>
  </div>
</main>
<script>
document.querySelectorAll('button[data-save-id]').forEach(function(btn){
  btn.addEventListener('click', async function(){
    var id = btn.getAttribute('data-save-id');
    var box = btn.closest('.act-box');
    var sel = box.querySelector('.status-sel');
    var note = box.querySelector('.note-inp');
    var fb = box.querySelector('.row-feedback');
    btn.disabled = true;
    fb.textContent = 'Kaydediliyor...';
    try {
      var r = await fetch('/api/admin/basvurular/' + encodeURIComponent(id), {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ durum: sel.value, admin_notu: note.value, okundu: sel.value !== 'yeni' })
      });
      var j = await r.json();
      if (j.ok) {
        fb.textContent = 'Kaydedildi ✓';
        setTimeout(function(){ location.reload(); }, 450);
      } else {
        fb.textContent = j.error || 'Hata oluştu';
        btn.disabled = false;
      }
    } catch (e) {
      fb.textContent = 'Bağlantı hatası';
      btn.disabled = false;
    }
  });
});

document.querySelectorAll('button[data-del-id]').forEach(function(btn){
  btn.addEventListener('click', async function(){
    var id = btn.getAttribute('data-del-id');
    if (!confirm('#' + id + ' numaralı başvuruyu kalıcı olarak silmek istediğinize emin misiniz?')) return;
    btn.disabled = true;
    try {
      var r = await fetch('/api/admin/basvurular/' + encodeURIComponent(id), { method: 'DELETE' });
      var j = await r.json();
      if (j.ok) {
        location.reload();
      } else {
        alert(j.error || 'Silme işlemi başarısız oldu.');
        btn.disabled = false;
      }
    } catch (e) {
      alert('Sunucuya ulaşılamadı.');
      btn.disabled = false;
    }
  });
});

document.querySelectorAll('.f-chip').forEach(function(btn){
  btn.addEventListener('click', function(){
    document.querySelectorAll('.f-chip').forEach(function(c){c.classList.toggle('on', c===btn);});
    var f = btn.dataset.f;
    document.querySelectorAll('table.main-tbl>tbody>tr[data-kind]').forEach(function(tr){
      if (f === 'all') tr.hidden = false;
      else if (f === 'unread') tr.hidden = !tr.classList.contains('unread');
      else if (f.indexOf('st:') === 0) tr.hidden = tr.dataset.status !== f.slice(3);
      else tr.hidden = tr.dataset.kind !== f;
    });
  });
});
</script></body></html>`;

  res.setHeader("Cache-Control", "no-store");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'self'"
  );
  res.status(200).type("text/html; charset=utf-8").send(page);
});

app.get("/admin/export.csv", requireAuth, (req, res) => {
  const cols = [
    "id", "olusturma", "tur", "durum", "ad_soyad", "firma", "vergi_no",
    "email", "telefon", "il", "ilce", "adres", "mesaj", "admin_notu", "guncelleme", "okundu",
  ];
  const rows = queryAll("SELECT * FROM basvurular ORDER BY id DESC");
  const lines = [cols.join(",")];
  for (const r of rows) {
    lines.push(cols.map((c) => csvCell(r[c])).join(","));
  }
  const csvBody = "\ufeff" + lines.join("\r\n") + "\r\n";
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Disposition", 'attachment; filename="basvurular.csv"');
  res.status(200).type("text/csv; charset=utf-8").send(csvBody);
});

// Eski .html uzantılı URL'leri kalıcı olarak temiz URL'lere yönlendir (301)
const HTML_REDIRECTS = {
  "/index.html": "/",
  "/urunlerimiz.html": "/urunlerimiz",
  "/hakkimizda.html": "/hakkimizda",
  "/tedarikcilerimiz.html": "/tedarikcilerimiz",
  "/iletisim.html": "/iletisim",
  "/pasta-tasarla.html": "/pasta-tasarla",
  "/cerez-politikasi.html": "/cerez-politikasi",
  "/kvkk.html": "/kvkk",
};
app.use((req, res, next) => {
  if (req.method === "GET" && Object.prototype.hasOwnProperty.call(HTML_REDIRECTS, req.path)) {
    const qsIdx = req.originalUrl.indexOf("?");
    const qs = qsIdx !== -1 ? req.originalUrl.slice(qsIdx) : "";
    return res.redirect(301, HTML_REDIRECTS[req.path] + qs);
  }
  return next();
});

// Temiz sayfa rotaları
for (const [routePath, fileName] of Object.entries(ROUTES)) {
  app.get(routePath, (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.sendFile(path.join(PUBLIC_DIR, fileName));
  });
}

// Ürün kataloğu alt rotaları (/urunlerimiz/cikolata-urunleri ve /urunlerimiz/cikolata-urunleri/kuvertur-cesitleri)
app.get(["/urunlerimiz/:kategori", "/urunlerimiz/:kategori/:urun"], (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.sendFile(path.join(PUBLIC_DIR, "urunlerimiz.html"));
});

// Statik dosyalar
app.use(
  express.static(PUBLIC_DIR, {
    setHeaders(res, filePath) {
      const ext = path.extname(filePath).toLowerCase();
      const baseName = path.basename(filePath).toLowerCase();
      if (ext === ".html" || ext === ".js" || ext === ".css" || ext === ".json" || ext === ".ico" || baseName.includes("favicon")) {
        res.setHeader("Cache-Control", "no-store");
      } else {
        res.setHeader("Cache-Control", "public, max-age=3600");
      }
    },
  })
);

// 404 yönetimi
app.use((req, res) => {
  if (req.method !== "GET" || req.path.startsWith("/api/")) {
    return res.status(404).set("Cache-Control", "no-store").json({ ok: false, error: "Bulunamadı" });
  }
  const notFoundPath = path.join(PUBLIC_DIR, "404.html");
  if (fs.existsSync(notFoundPath)) {
    return res.status(404).set("Cache-Control", "no-store").sendFile(notFoundPath);
  }
  return res.status(404).type("text/plain; charset=utf-8").send("404");
});

// Sunucuyu başlat
initDb()
  .then(() => {
    app.listen(PORT, HOST, () => {
      console.log(
        `Site çalışıyor: http://localhost:${PORT}   |   Yönetim: http://localhost:${PORT}/admin  (kullanıcı: ${ADMIN_USER})`
      );
    });
  })
  .catch((err) => {
    console.error("Sunucu başlatılamadı:", err);
    process.exit(1);
  });
