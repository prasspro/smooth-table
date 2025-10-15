# SmoothTable.js

💡 Tabel data modern, ringan, dan bebas dependensi — dirancang agar tampil **smooth**, cepat, dan mudah disesuaikan untuk berbagai kebutuhan web modern.

---

## ✨ Tentang SmoothTable.js

**SmoothTable.js** adalah pustaka **JavaScript murni (vanilla JS, tanpa jQuery)** untuk membuat tabel data interaktif dengan fitur lengkap seperti:

- 🔄 Pemanggilan data dinamis via AJAX atau file JSON  
- 🔍 Pencarian instan (live search)  
- 🧮 Sorting kolom otomatis  
- 📄 Pagination yang fleksibel & responsif  
- 📱 Tampilan responsif dengan kolom adaptif  
- 📤 Ekspor ke Excel, CSV, dan PDF  
- 🎛️ Toolbar dan filter kustom (role, status, tanggal, dsb.)  
- 💾 Penyimpanan status tabel (opsional, via localStorage)  
- 🧩 Desain modular, mudah diintegrasikan dengan framework apa pun (CodeIgniter, Laravel, React, dsb.)  

---

## 🚀 Instalasi Cepat

### 1️⃣ Menggunakan File Lokal

Salin file berikut ke proyekmu:  
`dist/smooth-table.js` atau `dist/smooth-table.min.js`

Lalu panggil di halaman HTML kamu:

```html
<script src="dist/smooth-table.min.js"></script>
```

### 2️⃣ Jalankan Demo

Kamu bisa langsung mencoba demo bawaan di folder:

```
demo/index.html
```

Atau jalankan melalui localhost:

```
http://localhost/smooth-table/demo/
```

---

## 🧩 Contoh Penggunaan

```html
<table id="table_data"></table>

<script>
document.addEventListener('DOMContentLoaded', () => {
  initSmoothTable({
    tableId: "table_data",
    url: "./dist/users.json", // Ganti sesuai endpoint API kamu
    searchInputId: "search",
    paginationId: "pagination",
    paginationInfoId: "paginationInfo",
    responsive: true,
    formats: [
      { type: "excel", export: true },
      { type: "csv", export: true },
      { type: "pdf", export: true }
    ],
  });
});
</script>
```

---

## 📂 Struktur Proyek

```
smooth-table/
├── demo/
│   ├── index.html
│   └── assets/
│       ├── css/
│       │   └── demo.css
│       └── js/
│           ├── server-side.js
│           └── smooth-table.min.js
├── dist/
│   ├── smooth-table.js
│   ├── users.json
├── examples/
│   ├── codeigniter4/
│   │   ├── app/
│   │   │   ├── Controllers/
│   │   │   │   └── UserController.php
│   │   │   ├── Models/
│   │   │   │   └── UserModel.php
│   │   │   └── Views/
│   │   │       └── users/
│   │   │           ├── list.php
│   │   │           └── table.php
│   │   ├── public/
│   │   │   ├── smooth-table.js
│   │   │   ├── smooth-table.min.js
│   │   │   └── users.json
│   │   ├── composer.json
│   │   └── README.md
│   └── laravel/
│       ├── app/
│       │   ├── Http/
│       │   │   └── Controllers/
│       │   │       └── UserController.php
│       │   └── Models/
│       │       └── User.php
│       ├── database/
│       │   └── seeders/
│       │       └── UserSeeder.php
│       ├── resources/
│       │   └── views/
│       │       └── users/
│       │           ├── index.blade.php
│       │           └── table.blade.php
│       ├── routes/
│       │   └── web.php
│       ├── public/
│       │   ├── smooth-table.js
│       │   └── users.json
│       ├── composer.json
│       └── README.md
├── docs/
│   ├── api.md
│   └── integration.md
├── src/
│   ├── smooth-table.js
│   ├── users.json
├── .gitignore
├── CHANGELOG.md
├── LICENSE
├── package.json
└── README.md
```

---

## 🧪 Demo Online

Demo GitHub Pages (placeholder):  
[https://prasspro.github.io/smooth-table/demo/](https://prasspro.github.io/smooth-table/demo/)

---

## ⚙️ Integrasi Framework

SmoothTable.js dapat digunakan di berbagai framework:

- **CodeIgniter 4 / Laravel** — contoh lengkap tersedia di folder `examples/`
- **React / Vue** — panggil dari lifecycle `useEffect()` atau `mounted()`
- **Plain HTML / PHP** — cukup sisipkan `<script>` langsung seperti pada demo

Dokumentasi tambahan dapat dilihat di folder `docs/`:
- 📘 `docs/api.md` — Panduan API & opsi konfigurasi  
- ⚙️ `docs/integration.md` — Cara integrasi dengan framework

---

## 🧰 Fitur Utama

| Fitur | Deskripsi |
|-------|------------|
| 🔍 Pencarian Cepat | Filter baris secara instan berdasarkan input teks |
| 🧮 Sorting Kolom | Klik header kolom untuk urutkan naik/turun |
| 📄 Pagination Dinamis | Navigasi data dengan tombol prev/next |
| 📱 Tabel Responsif | Otomatis menyesuaikan di layar kecil |
| 📤 Ekspor Data | Simpan data ke Excel, CSV, atau PDF |
| 🔧 Filter Dinamis | Role, status, dan rentang tanggal |
| 💾 Simpan Preferensi | Menyimpan halaman dan filter terakhir di localStorage |

---

## 🧑‍💻 Kontribusi

Kontribusi sangat terbuka:
- Buat **pull request** untuk perbaikan atau fitur baru  
- Tambahkan dokumentasi atau contoh di folder `examples/`  
- Beri ⭐ di GitHub jika kamu menyukai proyek ini!  

---

## ☕ Dukung Pengembangan

Jika kamu merasa **SmoothTable.js** bermanfaat, kamu bisa mendukung pengembang melalui:

- 💖 [Trakteer](https://trakteer.id/prasspro)  
- 💖 [Saweria](https://saweria.co/prasspro)

Setiap dukungan sangat berarti 🙏

---

## 🧾 Lisensi

Lisensi: **MIT (Versi Bahasa Indonesia)**  
© 2025 prasspro

Lihat berkas `LICENSE` untuk detail lengkap.
