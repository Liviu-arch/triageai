# TriageAI — Next steps (Rio only)

Deadline: Rabu 23 Des 2026, 03:00 WIB. 14 hari lagi dari 9 Des.
Status 12 Des 2026: kode siap, `npm test` 10/10 lolos (7 engine + 3 MCP). Bonus MCP ($1.500, 6 pemenang)
sudah dibangun: modul `rovo:mcp` + `src/mcp.js`, dua tool read-only
(`triage-issue`, `triage-draft`). Tool draft + guard input teruji lokal; tinggal aktifkan Rovo di situs dev buat uji
live tool-nya, pilih bonus MCP di Devpost, tampilkan panggilan tool di video.
Catatan: `forge lint` belum terverifikasi lokal (CLI minta prompt interaktif);
struktur manifest mengikuti tutorial resmi Atlassian Rovo MCP.
Yang belum: semua langkah di bawah butuh akun Rio. Lotus tidak bisa buat akun, deploy, atau submit atas nama Rio.

## 1. Akun (jawab yang sudah ada)
- Atlassian (gratis) + situs dev cloud gratis: https://go.atlassian.com/cloud-dev
- Devpost: https://codegeist2026.devpost.com/
- GitHub (repo publik, opsional tapi disarankan)
- YouTube (video demo < 5 menit)

Balas: akun mana sudah ada, mana harus dibuat. Email pendaftaran juga.

## 2. Deploy (setelah akun Atlassian ada)
```bash
npm install -g @forge/cli@latest
forge login
forge register
forge deploy
forge install --site <situs-anda>.atlassian.net --product jira
```
`forge register` ganti app id placeholder di `manifest.yml`.

## 3. Uji live
Buat issue baru di Jira, buka panel TriageAI, klik Apply. Siapkan 10+ issue lama biar saran assignee muncul.

## 4. Video (< 5 menit)
Naskah: `docs/VIDEO_SCRIPT.md`. Rekam layar app yang sudah terpasang, upload ke YouTube.

## 5. Submit Devpost
Deskripsi siap tempel: `docs/DEVPOST_DESCRIPTION.md`.
Butuh: URL video, URL repo GitHub, installation link dari Devpost setelah deploy.
Checklist lengkap: `docs/SUBMISSION.md`.

## Catatan
- Amplify gugur (Indonesia tidak eligible), ForgeHacks gugur (bukan pelajar). Codegeist satu-satunya lomba uang tersisa.
- DapurKu tetap portofolio, bukan entri lomba.
- Repo lokal ini sudah `git init` + commit awal (9 Des), siap push begitu repo GitHub dibuat. Remote belum dibuat.
