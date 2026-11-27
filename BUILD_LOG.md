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
