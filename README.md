# Laporan Tugas E07: The Surface Realm (Web Deployment)

Repositori ini berisi implementasi penugasan **[E07] The Surface Realm** dari mata kuliah Pemrograman Web. Pada tahap ini, aplikasi Todo App lokal berhasil di-deploy ke lingkungan produksi agar dapat diakses secara publik melalui internet[cite: 8].

---

## 📋 Informasi Mahasiswa
* **Nama / NIM:** Nurmaida Intan / 5025251040
* **Mata Kuliah:** Pemrograman Web (Kelas A - ITS)
* **Branch Pengerjaan:** `e07`

---

## 🛠️ Ringkasan Implementasi Tugas E07

Sesuai dengan ketentuan pada lembar tugas modul E07, berikut adalah rincian pengerjaan yang telah diselesaikan:

1. **Deployment Aplikasi Full-Stack**
   * Berhasil melakukan *deploy* aplikasi Todo App yang mencakup komponen **Frontend**, **REST API (Backend)**, dan database **MySQL** ke platform cloud hosting / PaaS (Vercel / Railway)[cite: 8].

2. **Keamanan Kredensial & Environment Variables**
   * Seluruh informasi sensitif (seperti konfigurasi koneksi database, *port*, dan *secret keys*) telah dipindahkan dari kode sumber ke dalam file `.env`[cite: 8].
   * Membuat file contoh `.env.example` dan memastikan file `.env` asli diabaikan oleh Git (tercatat di dalam `.gitignore`) agar kredensial aman dari publik[cite: 8].

3. **Migrasi Basis Data**
   * Mengekspor database lokal MySQL (`todo_app`) dan melakukan *import* skema serta datanya ke server basis data online agar terhubung sempurna dengan backend yang di-deploy[cite: 8].

4. **Aksesibilitas Publik (HTTPS)**
   * Aplikasi kini dapat diakses secara publik dari perangkat apa pun menggunakan URL aman berprotokol **HTTPS**[cite: 8].
