# 2nd JOINTS 2027 – Halaman Registrasi

Halaman registrasi mini **2nd JOINTS 2027** (Jakarta Orthopaedic Innovative Training and Symposium), Jakarta, 9–10 April 2027. Event Migunesia Ticket **id 41**, kode `PbxPiP5GaYBV`, pembayaran transfer manual.

Situs statis murni: **HTML, CSS, JS saja**, tanpa build dan tanpa framework. Warna diambil dari logo (oranye `#E85A22`→`#F28A2E`, abu `#5C5650`, latar krem).

## Isi halaman

Satu layar saja (format seperti ticket.igx.co.id), hanya bahasa Inggris:

- Bar atas: logo + nama event + kota/tanggal.
- Tengah: badge lokasi/tanggal, judul, hitung mundur ke hari pertama (`EVENT_START` di `js/config.js`, hilang sendiri sesudah lewat), lalu deretan kartu tiket.
- Kartu tiket: harga, periode jual, habis/tutup diambil **langsung dari API** per kode tiket (`GET /api/v1/tickets/{code}`), jadi ubah di dashboard, bukan di sini.
- Tombol **Register** membuka embed tiket tersebut di jendela **penuh satu layar** (desktop dan mobile):
  `https://embed.migunesia-ticket.com/?event=PbxPiP5GaYBV&type=app_2&ticket={code}`
- Menutup jendela (tombol ×, Esc, tombol back Android) selalu **minta konfirmasi dulu**; refresh/tutup tab juga diperingatkan browser.
- Footer satu baris: alamat, link peta, Migunesia Ticket.

## Struktur

```
index.html
css/style.css
js/config.js   ← daftar tiket (kode, kelompok, teks kartu)
js/main.js     ← render kartu, status live dari API, jendela registrasi
assets/img/    ← logo, favicon, og-image
```

## Menambah / mengubah tiket

Edit `js/config.js`: tambahkan objek `{ code, title, audience, note, price }` di kelompok yang sesuai. `price` hanya cadangan kalau API tidak bisa dihubungi. Kalau **Deskripsi tiket** di dashboard diisi, teks itu menggantikan `note` di kartu.

## Lihat di lokal

```
python3 -m http.server 8080
```

lalu buka http://localhost:8080 (harga diambil dari API produksi, jadi perlu internet).

## Deploy (Cloudflare Pages)

- Framework preset: **None**
- Build command: `mkdir -p dist && cp -r index.html css js assets dist/`
- Build output directory: `dist`

File baru di root harus ditambahkan ke build command.
