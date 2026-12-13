# TriageAI — Next steps

Deadline: Rabu 23 Des 2026, 03:00 WIB.
Status 14 Des 2026: ter-deploy dan terpasang di Jira `raziel2695.atlassian.net`
(v3.0.0, development). Proyek demo TRIAGE terisi 8 issue riwayat; trigger
terbukti live di TRIAGE-11 (prioritas Highest). Dua bug live sudah diperbaiki
(import Resolver, scope `storage:app`). `npm test` 10/10.
Repo publik: https://github.com/Liviu-arch/triageai (15 file, commit `3c4276c`;
pembaruan file ini belum ter-push).

## Sudah beres
- Akun Atlassian + situs dev `raziel2695.atlassian.net`
- `forge register` / deploy / install ke Jira
- Repo GitHub publik ter-push
- Token Atlassian yang sempat ditempel di chat: cabut dan buat baru

## Sisa, urut
1. Cek panel TriageAI di issue TRIAGE-11 (mata Rio).
2. Tes MCP Rovo live: tool `triage-issue` dan `triage-draft`
   (bonus "Best app with Atlassian MCP", $1.500, 6 pemenang).
3. Deploy production + installation link buat juri.
4. Akun Devpost: https://codegeist2026.devpost.com/ — Register / Join
   hackathon. Rio sedang diarahkan ke langkah ini 14 Des 05:55 WIB.
5. Akun YouTube + video demo publik < 5 menit. Naskah: `docs/VIDEO_SCRIPT.md`
   (sudah ada segmen MCP/Rovo 40 detik).
6. Submit Devpost sebelum deadline. Deskripsi siap tempel:
   `docs/DEVPOST_DESCRIPTION.md`. Butuh: URL video, URL repo GitHub di atas,
   installation link. Checklist: `docs/SUBMISSION.md`.

## Catatan
- Amplify gugur (Indonesia tidak eligible), ForgeHacks gugur (bukan pelajar).
  Codegeist satu-satunya lomba uang tersisa.
- DapurKu tetap portofolio, bukan entri lomba.
- Engine triage heuristik yang bisa diaudit, bukan LLM eksternal; sudah
  diungkap jujur di README dan dokumen submission.
