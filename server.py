#!/usr/bin/env python3
"""
Toptancı web sitesi sunucusu.
Harici paket gerektirmez (yalnızca Python 3.9+ standart kütüphanesi).

Çalıştırma:
    ADMIN_PASSWORD="guclu-bir-sifre" python3 server.py
Site:   http://localhost:8000
Admin:  http://localhost:8000/admin   (kullanıcı adı: admin)
"""
import base64
import csv
import hmac
import html
import io
import json
import os
import re
import secrets
import sqlite3
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
DB_PATH = Path(os.environ.get("DB_PATH", BASE_DIR / "basvurular.db"))
HOST = os.environ.get("HOST", "0.0.0.0")
PORT = int(os.environ.get("PORT", "8000"))
ADMIN_USER = os.environ.get("ADMIN_USER", "admin")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD")
if not ADMIN_PASSWORD:
    ADMIN_PASSWORD = secrets.token_urlsafe(9)
    print(f"[!] ADMIN_PASSWORD tanımlı değil. Bu çalıştırma için geçici şifre: {ADMIN_PASSWORD}", flush=True)

MAX_BODY = 20_000          # byte
RATE_LIMIT = 5             # IP başına
RATE_WINDOW = 600          # saniye (10 dk)
_hits: dict[str, list[float]] = {}

MIME = {
    ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8", ".json": "application/json",
    ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif",
    ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8", ".woff2": "font/woff2",
}

ROUTES = {
    "/": "index.html", "/hakkimizda": "hakkimizda.html",
    "/tedarikcilerimiz": "tedarikcilerimiz.html", "/iletisim": "iletisim.html",
}

BASVURU_TURLERI = {"musteri": "Müşteri / Bayi", "tedarikci": "Tedarikçi", "diger": "Diğer"}
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PHONE_RE = re.compile(r"^[0-9+()\-\s]{7,20}$")


def db():
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    return con


def init_db():
    with db() as con:
        con.execute(
            """CREATE TABLE IF NOT EXISTS basvurular (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                olusturma TEXT NOT NULL DEFAULT (datetime('now','localtime')),
                tur TEXT NOT NULL,
                ad_soyad TEXT NOT NULL,
                firma TEXT,
                vergi_no TEXT,
                email TEXT NOT NULL,
                telefon TEXT NOT NULL,
                il TEXT NOT NULL,
                ilce TEXT,
                adres TEXT NOT NULL,
                mesaj TEXT,
                ip TEXT,
                okundu INTEGER NOT NULL DEFAULT 0
            )"""
        )


def clean(v, limit):
    return re.sub(r"\s+", " ", str(v or "")).strip()[:limit]


def validate(data):
    errors = {}
    out = {
        "tur": clean(data.get("tur"), 20),
        "ad_soyad": clean(data.get("ad_soyad"), 100),
        "firma": clean(data.get("firma"), 150),
        "vergi_no": clean(data.get("vergi_no"), 20),
        "email": clean(data.get("email"), 150),
        "telefon": clean(data.get("telefon"), 25),
        "il": clean(data.get("il"), 60),
        "ilce": clean(data.get("ilce"), 60),
        "adres": clean(data.get("adres"), 400),
        "mesaj": str(data.get("mesaj") or "").strip()[:1500],
    }
    if out["tur"] not in BASVURU_TURLERI:
        errors["tur"] = "Lütfen başvuru türünü seçin."
    if len(out["ad_soyad"]) < 3:
        errors["ad_soyad"] = "Ad soyad gerekli."
    if not EMAIL_RE.match(out["email"]):
        errors["email"] = "Geçerli bir e-posta girin."
    if not PHONE_RE.match(out["telefon"]):
        errors["telefon"] = "Geçerli bir telefon numarası girin."
    if len(out["il"]) < 2:
        errors["il"] = "İl gerekli."
    if len(out["adres"]) < 10:
        errors["adres"] = "Lütfen açık adresinizi yazın."
    if out["vergi_no"] and not re.fullmatch(r"[0-9]{10,11}", out["vergi_no"]):
        errors["vergi_no"] = "Vergi/TC no 10 veya 11 haneli olmalı."
    if data.get("kvkk") not in (True, "true", "on", "1", 1):
        errors["kvkk"] = "Devam etmek için onay vermelisiniz."
    return out, errors


def rate_limited(ip):
    now = time.time()
    hits = [t for t in _hits.get(ip, []) if now - t < RATE_WINDOW]
    if len(hits) >= RATE_LIMIT:
        _hits[ip] = hits
        return True
    hits.append(now)
    _hits[ip] = hits
    return False


class Handler(BaseHTTPRequestHandler):
    server_version = "Toptanci/1.0"

    # ---------- yardımcılar ----------
    def client_ip(self):
        xff = self.headers.get("X-Forwarded-For", "")
        if xff:
            return xff.split(",")[0].strip()
        return self.client_address[0]

    def security_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; img-src 'self' data: https:; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com; "
            "script-src 'self'; frame-src https://www.google.com https://maps.google.com; "
            "form-action 'self'; base-uri 'self'",
        )

    def send_bytes(self, status, body, ctype, extra=None):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.security_headers()
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def send_json(self, status, obj):
        self.send_bytes(status, json.dumps(obj, ensure_ascii=False).encode(),
                        "application/json; charset=utf-8", {"Cache-Control": "no-store"})

    def authorized(self):
        header = self.headers.get("Authorization", "")
        if not header.startswith("Basic "):
            return False
        try:
            user, _, pw = base64.b64decode(header[6:]).decode().partition(":")
        except Exception:
            return False
        return hmac.compare_digest(user, ADMIN_USER) and hmac.compare_digest(pw, ADMIN_PASSWORD)

    def require_auth(self):
        if self.authorized():
            return True
        self.send_bytes(401, "Yetkisiz".encode(), "text/plain; charset=utf-8",
                        {"WWW-Authenticate": 'Basic realm="Yonetim", charset="UTF-8"'})
        return False

    # ---------- GET ----------
    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/healthz":
            return self.send_bytes(200, b"ok", "text/plain; charset=utf-8", {"Cache-Control": "no-store"})
        if path == "/admin":
            return self.admin_page() if self.require_auth() else None
        if path == "/admin/export.csv":
            return self.admin_csv() if self.require_auth() else None
        self.serve_static(path)

    def serve_static(self, path):
        if path in ROUTES:
            rel = ROUTES[path]
        else:
            rel = path.lstrip("/")
            if rel.endswith("/"):
                rel += "index.html"
        target = (PUBLIC_DIR / rel).resolve()
        if PUBLIC_DIR.resolve() not in target.parents or not target.is_file():
            nf = PUBLIC_DIR / "404.html"
            body = nf.read_bytes() if nf.exists() else "404".encode()
            return self.send_bytes(404, body, "text/html; charset=utf-8")
        ctype = MIME.get(target.suffix.lower(), "application/octet-stream")
        cache = "no-cache" if target.suffix == ".html" else "public, max-age=3600"
        self.send_bytes(200, target.read_bytes(), ctype, {"Cache-Control": cache})

    # ---------- POST ----------
    def do_POST(self):
        path = urlparse(self.path).path
        if path == "/api/basvuru":
            return self.api_basvuru()
        if path == "/admin/okundu":
            return self.admin_mark_read() if self.require_auth() else None
        self.send_json(404, {"ok": False, "error": "Bulunamadı"})

    def read_json(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BODY:
            return None
        try:
            return json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            return None

    def api_basvuru(self):
        data = self.read_json()
        if not isinstance(data, dict):
            return self.send_json(400, {"ok": False, "error": "Geçersiz istek."})
        # Honeypot: botlar bu gizli alanı doldurur; sessizce başarılı gibi davran
        if data.get("website"):
            return self.send_json(200, {"ok": True})
        if rate_limited(self.client_ip()):
            return self.send_json(429, {"ok": False, "error": "Çok fazla deneme. Lütfen biraz sonra tekrar deneyin."})
        out, errors = validate(data)
        if errors:
            return self.send_json(422, {"ok": False, "errors": errors})
        with db() as con:
            con.execute(
                """INSERT INTO basvurular
                   (tur, ad_soyad, firma, vergi_no, email, telefon, il, ilce, adres, mesaj, ip)
                   VALUES (?,?,?,?,?,?,?,?,?,?,?)""",
                (out["tur"], out["ad_soyad"], out["firma"], out["vergi_no"], out["email"],
                 out["telefon"], out["il"], out["ilce"], out["adres"], out["mesaj"], self.client_ip()),
            )
        self.send_json(200, {"ok": True})

    # ---------- Admin ----------
    def admin_mark_read(self):
        data = self.read_json() or {}
        try:
            rid = int(data.get("id"))
        except (TypeError, ValueError):
            return self.send_json(400, {"ok": False})
        with db() as con:
            con.execute("UPDATE basvurular SET okundu=1 WHERE id=?", (rid,))
        self.send_json(200, {"ok": True})

    def admin_csv(self):
        buf = io.StringIO()
        w = csv.writer(buf)
        cols = ["id", "olusturma", "tur", "ad_soyad", "firma", "vergi_no", "email",
                "telefon", "il", "ilce", "adres", "mesaj", "okundu"]
        w.writerow(cols)
        with db() as con:
            for r in con.execute("SELECT * FROM basvurular ORDER BY id DESC"):
                # CSV/Excel formül enjeksiyonuna karşı
                row = []
                for c in cols:
                    v = "" if r[c] is None else str(r[c])
                    row.append("'" + v if v and v[0] in "=+-@" else v)
                w.writerow(row)
        body = ("\ufeff" + buf.getvalue()).encode("utf-8")
        self.send_bytes(200, body, "text/csv; charset=utf-8",
                        {"Content-Disposition": 'attachment; filename="basvurular.csv"'})

    def admin_page(self):
        esc = html.escape
        with db() as con:
            rows = con.execute("SELECT * FROM basvurular ORDER BY id DESC LIMIT 500").fetchall()
        items = []
        for r in rows:
            yeni = "" if r["okundu"] else '<span class="new">Yeni</span>'
            items.append(
                f"""<tr class="{'' if r['okundu'] else 'unread'}">
<td>{r['id']}</td><td>{esc(r['olusturma'])}<br>{yeni}</td>
<td>{esc(BASVURU_TURLERI.get(r['tur'], r['tur']))}</td>
<td><b>{esc(r['ad_soyad'])}</b><br>{esc(r['firma'] or '')}<br><small>Vergi/TC: {esc(r['vergi_no'] or '-')}</small></td>
<td><a href="mailto:{esc(r['email'])}">{esc(r['email'])}</a><br><a href="tel:{esc(r['telefon'])}">{esc(r['telefon'])}</a></td>
<td>{esc(r['il'])}{' / ' + esc(r['ilce']) if r['ilce'] else ''}<br><small>{esc(r['adres'])}</small></td>
<td>{esc(r['mesaj'] or '')}</td>
<td>{'' if r['okundu'] else f'<button data-id="{r["id"]}">Okundu</button>'}</td></tr>"""
            )
        page = f"""<!doctype html><html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Başvurular</title>
<style>
body{{font:14px/1.5 system-ui,sans-serif;margin:0;background:#f6f6f7;color:#1a1a1a}}
header{{background:#c8102e;color:#fff;padding:16px 24px;display:flex;justify-content:space-between;align-items:center}}
header a{{color:#fff;font-weight:600}} main{{padding:24px;overflow-x:auto}}
table{{border-collapse:collapse;width:100%;background:#fff;border-radius:8px;overflow:hidden}}
th,td{{padding:10px 12px;border-bottom:1px solid #eee;text-align:left;vertical-align:top}}
th{{background:#fafafa;font-size:12px;text-transform:uppercase;letter-spacing:.04em}}
tr.unread{{background:#fff6f7}} .new{{background:#c8102e;color:#fff;border-radius:99px;padding:1px 8px;font-size:11px}}
small{{color:#666}} button{{cursor:pointer;padding:6px 10px;border:1px solid #c8102e;background:#fff;color:#c8102e;border-radius:6px}}
</style></head><body>
<header><h1 style="margin:0;font-size:18px">Başvurular ({len(rows)})</h1><a href="/admin/export.csv">CSV indir</a></header>
<main><table><thead><tr><th>#</th><th>Tarih</th><th>Tür</th><th>Kişi / Firma</th><th>İletişim</th><th>Adres</th><th>Mesaj</th><th></th></tr></thead>
<tbody>{''.join(items) or '<tr><td colspan="8">Henüz başvuru yok.</td></tr>'}</tbody></table></main>
<script>
document.querySelectorAll('button[data-id]').forEach(b=>b.addEventListener('click',async()=>{{
  await fetch('/admin/okundu',{{method:'POST',headers:{{'Content-Type':'application/json'}},body:JSON.stringify({{id:b.dataset.id}})}});
  location.reload();}}));
</script></body></html>"""
        body = page.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Content-Security-Policy",
                         "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - %s\n" % (self.log_date_time_string(), fmt % args))


if __name__ == "__main__":
    init_db()
    print(f"Site çalışıyor: http://localhost:{PORT}   |   Yönetim: http://localhost:{PORT}/admin  (kullanıcı: {ADMIN_USER})", flush=True)
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
