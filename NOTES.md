# NOTES — u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f

- Bounty: Fastest Log Secret Redactor: Mask PII & Keys
- Deadline: 2026-12-20 13:00 WIB
- Judul usulan: Latin-1 Triple Pass
- Repo usulan: AridropVip/makefun-log-redactor-6f4a7b4f
- Cap: main.ts; /input/<id>.in -> /output/<id>.out; maks 4 MiB; limit 1,5 dtk/test

## Pendekatan

`main.ts` (Node 22, stdlib saja): baca satu-satunya file `/input/<id>.in` sebagai latin1 (byte 0-255 petak 1:1, jadi UTF-8 round-trip persis byte-for-byte dan `\b` ASCII sesuai RULES), tiga `replace` utuh berurutan KEY -> EMAIL -> CARD persis pola RULES (key ditulis `(?:[sp]k|mfk)_...` dan card di-unroll, bahasa regex sama), tulis `/output/<id>.out` latin1. Guard murah `includes("k_")`/`includes("@")`/`/\d/` melewati scan regex bila syarat perlu absen (scan email paling mahal; di log sparse tanpa `@` ~70 ms -> ~10-17 ms per 2 MB lokal). Tanpa `/input` (uji lokal saja) baca stdin/tulis stdout.

## Validasi lokal

LULUS: contoh brief persis `user=[EMAIL] token=[KEY] card=[CARD] ok=200`; 11/11 kasus tepi RULES (disk_usage_bytes_total, SK_/Pk_, a@b.co1, a@b.com.x@y.org, key di dalam email, card nempel email, x/_/é sebelum card, gap campur, -4444 sisa, card mulai 5678, CRLF, non-ASCII, kosong, 15/17 digit) sama persis dengan implementasi referensi UTF-8; fuzz 3.000 potongan acak (seed tetap, 129.303 karakter) identik dengan referensi. Benchmark lokal: log padat 2.031.315 byte -> 1.072.951 byte, `node main.ts` wall ~0,50 dtk termasuk startup (user 0,22 dtk); latin1 ~59-83 ms/run vs utf8 ~121 ms/run dalam proses. Deterministik (regex murni).
