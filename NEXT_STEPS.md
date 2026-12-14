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
- BELUM terkonfirmasi: token Atlassian yang sempat ditempel di chat
  dicabut dan dibuat baru (Rio belum bilang sudah)

## Sisa, urut
1. Cek panel TriageAI di issue TRIAGE-11 (mata Rio).
2. ~~Tes MCP Rovo live.~~ Beres 14 Des di situs demo Forge
   one-atlas-tghm.atlassian.net: agent "Triage Helper" terbit (Live v1)
   dengan tool triage-issue + triage-draft; panggilan live ke TRIAGE-9
   menghasilkan Highest, label bug, confidence 75%.
3. ~~Deploy production + installation link buat juri.~~ Beres 14 Des:
   production v2.0.0 ter-deploy, distribution aktif, installation link:
   https://developer.atlassian.com/console/install/85adf25c-3042-4abb-ab99-01633cea1a0f?signature=AYABePkztvNEHoL49ZeX58wec10AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBCktXCtNDTQCYljkChQH6tAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDHFmcAwpxw7g56uMngIBEIA7Jqds3iNvACdD8tgxgAqrkPGq2yxvK9HPuUaTo0ogUd4n7NNiyR6E9smA38Myf4RMOWs3B1ntNDL7wP0AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgEXjLBJ5%2B35YTHRik%2Fqq3L7AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAyH%2FIqzW8NnpxkZEOgCARCAO9jgZe62lH9T8Cd0MsPx4GQLHvug%2FDvuN6Qhe9PIj8c4ICdzOOv%2FpEkAASkpfE9Zd%2F2aLP71XuuzMxwUAgAAAAAMAAAQAAAAAAAAAAAAAAAAAB4lsfGV2lRt5aKWzFCLDgf%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKihf%2B7BZ8jZSkyuPbaP%2FFhLnNh0x7KfKw0HriltIasTzh5W5PWOxrkzTpL2Yld%2BlQe74ttj%2F5uMmtlrTW79kdG3Hg%3D&product=jira
4. ~~Akun Devpost.~~ Beres 14 Des, Rio sudah daftar.
5. ~~Akun YouTube + video demo.~~ Beres 14 Des: channel @TriageAIJira, video https://youtu.be/eGAFPXqZt1Y (1:45, publik).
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
