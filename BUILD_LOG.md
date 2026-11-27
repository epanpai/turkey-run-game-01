# BUILD_LOG — turkey-run-game-01 "Turkey Run: Great Thanksgiving Escape"

Game lari orisinal: kalkun Tom kabur dari jadi makan malam Thanksgiving.
Lari otomatis ke kanan melewati 3 tahap (Farmyard 0–500 m, Barn 500–1000 m,
Kitchen 1000–1500 m); petani mengejar dari belakang — kalau jaraknya habis,
Tom tertangkap. Lompat (Spasi/↑/klik) melewati oven, pagar, dan pisau ukir
yang jatuh; merunduk/bersembunyi (↓) di balik jerami bikin petani kehilangan
jejak. Kumpulkan jagung (+10), jagung emas (+50), pai labu (+25). 3 hati;
kena bahaya = 1 hati hilang + tersandung (petani mendekat). Sampai 1500 m =
lolos ke gerbang hutan (ESCAPED). HUD: skor, jarak, hati, tahap, meter
kedekatan petani. Layar judul / jeda / akhir (tertangkap / lolos) + restart.
Suara synth WebAudio, tanpa file/network. Semua file statis offline.

- 09:13 WIB: competition JSON difetch segar (escrow $250 terdanai,
  entry gratis 0.00, buka 09:00 WIB 27 Nov, deadline 09:00 WIB 29 Nov,
  blind round 1 cutoff 21:00 WIB 27 Nov); kit diunduh + RULES.txt dibaca
  seluruhnya; vendor/makefun-game.ts disalin byte-identik dari kit
  (sha256 dc671875...6129); LICENSE MIT dari starter.
- 09:2x WIB: config.js, random.js, audio.js, input.js, world.js,
  render.js, shots.js, main.js, index.html, main.ts, serve.ts, README.md,
  shots.json, .makefun/owner.json ditulis sendiri (pola starter hanya
  sebagai layout; semua logika game orisinal).
- Perbaikan berdasar sim headless Node (autopilot + lazy pilot, 5 seed):
  (1) lompatan dibuat melayang (gravitasi 2200->1800) + jarak antar grup
  hazard dijamin >=600px secara spasial (sebelumnya grup bisa 276px —
  kalkun mendarat di atas hazard berikutnya); (2) pisau jatuh dibuat
  adaptif (drop saat jarak tempuh <=1,1 dtk, dihitung tiap frame) agar
  pergantian tahap tidak merusak timing; (3) jagung dipindah ke tanah di
  celah antar hazard — sebelumnya jagung di samping hazard lewat di bawah
  kalkun yang sedang melompat (koleksi 1 -> 14 jagung + 9 emas / 20 dtk);
  (4) kalkun digeser ke x=380 + gap awal petani 260->180 agar petani
  SELALU terlihat mengejar di screenshot; (5) HUD baris 2 diberi band
  gelap agar terbaca; (6) scene kitchen menunggu oven sampai ke tengah
  frame; (7) pilot malas dibuat lompat terlalu dini (near 230) agar
  selalu tertangkap untuk scene akhir.
- Verifikasi sim: autopilot BAIK lolos (escape 1500 m) 0 hit di 5 seed
  (skor 2390-2685 per seed sebelum perbaikan jagung; 3970-4735 sesudah);
  pilot MALAS tertangkap di 123-166 m. Mekanisme hide terverifikasi:
  gap 100 -> 130 setelah 1 dtk bersembunyi di balik jerami.
- 09:4x WIB: 4 screenshot final (1280x720 JPEG, <256 KiB) — diperiksa
  visual: 1-start (judul + tombol), 2-play (petani mengejar, kalkun,
  jerami, jagung emas, HUD skor 860 / 269 m / 3 hati), 3-kitchen
  (tahap KITCHEN, oven menyala, skor 2916 / 1146 m), 4-end (CAUGHT,
  skor 392 / 152 m, tombol RUN AGAIN).
- 09:4x WIB: play-test end-to-end di headless Chromium (tombol keyboard
  asli): judul -> Spasi mulai -> main 25 dtk (skor 734, 254 m, 3 hati,
  0 hit, 13 jagung + 7 emas) -> P jeda/resume -> PLAYTEST OK.
- 09:5x WIB: main.ts 2x -> out/ == out2/ byte-identik (15 file,
  DETERMINISTIK, 644K, dossier 352.853 byte).
- 09:5x WIB: repo https://github.com/epanpai/turkey-run-game-01
  dibuat (PUBLIC, dibuat 02:5x UTC setelah buka 02:00 UTC), commit
  e65476ae2c45940d808e557ee944d7368bea86f5 push ke main (21 file;
  keypair/token TIDAK ter-commit).
- 09:5x WIB: kuota dicek: can_submit TRUE (day cap 6, tersisa 6;
  entries_made 0; hard limit 40/40; blind round slot tersedia sampai
  21:00 WIB 27 Nov).
- 09:5x WIB: bundle v1 dibuat (transcripts-v1.tar.gz, 219.023 byte,
  sha256 74e9e6f807b120246c81c4e805299f4117a35c164ef5fca3d9aedd01c3cd699d):
  1 sesi builder saja (--no-discover --no-family --session <file sesi ini>),
  prompt-file turkey-run-game-01-prompt.txt (origin scheduled,
  via cron makefun-bounty-screening), --mcp none, --harness Muse
  --harness-version muse-app --provider meta --model muse-spark-1.3
  --effort default; system prompt dari ~/workspace/system/system_prompt.md;
  instruction files collected (AGENTS.md). 84 turn, 331 baris.
- 09:5x WIB: check kit v1: 13 PASSED, 1 FAILED, 6 skipped, 5 dicek saat
  submit. thinking_reproduces LOLOS 99,4% authored (1173/1180 baris;
  main.ts 9 baris authored); thinking_in_window LOLOS (201 timestamp
  dalam jendela); thinking_revised LOLOS (world.js dari 10 pesan);
  thinking_turns 56; transcripts_run_record LOLOS; thinking_own_work
  LOLOS (0 baris dari entry lain/download). Satu-satunya FAIL:
  thinking_priced — 0 usage rows (row usage Muse ditulis hanya saat run
  subagent ini SELESAI — pola sama seperti best-cooking-game; muse.db
  SELECT untuk agent_id a6ddd852-9f64-4414-8ad9-d99ae1ae1aae mengembalikan
  0 baris saat dicek 09:5x WIB).
- TIDAK submit dari run ini: entry tanpa usage akan ditolak transcript
  gate dan membuang jatah + slot blind round.
- TINDAK LANJUT (koordinator, setelah run ini selesai): (1) muse.db
  SELECT usage untuk agent_id a6ddd852-9f64-4414-8ad9-d99ae1ae1aae
  (query persis di `bundle --help` bagian --muse-usage) -> file
  ~/workspace/makefun/submit/turkey-run-game-01-muse-usage.jsonl
  (satu objek JSON per baris, apa adanya); (2) bundle ulang dengan flag
  SAMA seperti v1 + --muse-usage <file> ->
  ~/workspace/makefun/submit/turkey-run-game-01-transcripts-v2.tar.gz;
  (3) check ulang sampai lolos (harapan 14 pass / 0 fail); (4) submit:
  node cli/makefun.mjs submit --competition turkey-run-game-01
  --repo-url https://github.com/epanpai/turkey-run-game-01
  --commit e65476ae2c45940d808e557ee944d7368bea86f5 --title
  "Turkey Run: The Great Thanksgiving Escape" --bundle
  <transcripts-v2.tar.gz> --keypair ~/workspace/makefun/makefun-keypair.json
  (MAKEFUN_API_KEY dari connect-token.json); simpan receipt di
  ~/workspace/makefun/submit/receipt-<submission-id>.json (mode 600).
  Deadline submit: 29 Nov 2026 09:00 WIB; blind round 1 cutoff
  27 Nov 2026 21:00 WIB.
