# 🧾 Changelog
Semua perubahan penting pada **SmoothTable.js** akan didokumentasikan di file ini.  
Format mengikuti pedoman [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)  
dan versi mengikuti [Semantic Versioning](https://semver.org/).

---

## [1.0.0] - 2025-10-16
### 🚀 Rilis Pertama (First Commit)

Rilis perdana **SmoothTable.js**, pustaka JavaScript murni untuk membuat tabel data interaktif tanpa ketergantungan (no jQuery).

#### ✨ Fitur Utama
- 🔄 Pemanggilan data dinamis via **AJAX / JSON**
- 🔍 **Pencarian instan (Live Search)** tanpa reload halaman
- 🧮 **Sorting kolom otomatis**
- 📄 **Pagination dinamis** dengan navigasi mudah
- 📱 **Desain responsif** yang beradaptasi dengan ukuran layar
- 📤 **Ekspor data ke Excel, CSV, dan PDF**
- 🎛️ **Filter & toolbar kustom** (role, status, tanggal, dsb.)
- 💾 **Penyimpanan status tabel** via localStorage (opsional)
- 🧩 **Integrasi lintas framework** (CodeIgniter, Laravel, React, Vue)

#### 📂 Struktur Direktori Awal
```
smooth-table/
├── demo/
│   ├── index.html
│   └── assets/
│       ├── css/demo.css
│       └── js/
│           ├── server-side.js
│           └── smooth-table.min.js
├── dist/
│   ├── smooth-table.js
│   ├── users.json
├── examples/
│   ├── codeigniter4/
│   └── laravel/
├── docs/
│   ├── api.md
│   └── integration.md
├── src/
│   └── smooth-table.js
├── LICENSE
├── README.md
├── .gitignore
└── package.json
```

#### 📘 Dokumentasi
- **README.md** — Panduan instalasi dan contoh penggunaan  
- **docs/api.md** — Dokumentasi API & konfigurasi  
- **docs/integration.md** — Panduan integrasi framework  
- **examples/** — Implementasi siap pakai untuk CodeIgniter 4 & Laravel  

#### 🧑‍💻 Kontributor Awal
- **Prasetya** — Pengembang utama & pemelihara proyek

---

## 🗓️ Rencana Berikutnya
### Untuk versi 1.1.0:
- ✅ Penambahan fitur **server-side processing**
- ✅ Dukungan **Dark Mode otomatis**
- ✅ Komponen toolbar kustom (dropdown & filter rentang tanggal)
- ✅ Penambahan dokumentasi React & Vue di `examples/`

---

## 📄 Lisensi
Dirilis di bawah lisensi **MIT (Bahasa Indonesia)**  
© 2025 Prasetya
