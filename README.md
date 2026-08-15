# Rifka & Imam Wedding Invitation — React + Vite

Template ini dibuat dari nol dengan React + Vite dan terinspirasi dari struktur fitur KI-08:
opening, personalized guest, hero, quote, couple, countdown, event, live wedding, Instagram filter,
love story, gallery, wedding gift, RSVP, wedding wish, dan closing.

## 1. Prasyarat

Gunakan Node.js versi yang didukung Vite saat ini.

## 2. Install

```bash
npm install
```

## 3. Jalankan

```bash
npm run dev
```

Buka URL yang ditampilkan terminal, biasanya:
http://localhost:5173

## 4. Personalisasi nama tamu

Coba:
http://localhost:5173/?to=Andi

Maka halaman opening dan form RSVP akan otomatis memakai "Andi".

## 5. Gambar

Masukkan gambar ke:
public/images/

Nama file yang digunakan:
cover.jpg
groom.jpg
bride.jpg
gallery-1.jpg sampai gallery-6.jpg

## 6. Musik

Masukkan:
public/music/wedding.mp3

## 7. Data acara

Edit:
src/data.js

Di sana kamu bisa mengubah:
- nama pengantin
- nama orang tua
- tanggal
- jam akad
- jam resepsi
- venue
- Google Maps
- WhatsApp
- rekening
- link live wedding
- link Instagram filter

## 8. Build production

```bash
npm run build
```

Hasil production ada di:
dist/

## 9. Tahap berikutnya: Supabase

RSVP dan Wedding Wish saat ini masih demo/local state.

Tahap berikutnya dapat ditambahkan:
- tabel guests
- tabel rsvp
- tabel wishes
- admin dashboard
- statistik kehadiran
- personalized invitation dari database
- export data
- Row Level Security

## Catatan

Jangan menyalin source code, aset, foto, font berlisensi, atau konten milik situs referensi.
Template ini menggunakan struktur fitur dan pola UI yang dibuat ulang dengan kode sendiri.
