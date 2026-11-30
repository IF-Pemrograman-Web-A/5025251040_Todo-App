# 5025251040_Todo-App
Nurmaida Intan Permadani
Teknik Informatika


# [E06] The Endpoint of Portals — RESTful API To-Do List

Implementasi dan modifikasi kode pada proyek **To-Do List** penugasan **[E06]**, yaitu memigrasikan fungsi *backend* CRUD konvensional menjadi arsitektur **RESTful API** menggunakan **Node.js** dan **Express.js**, serta menghubungkannya dengan sisi *frontend*.

## 1. Ringkasan Perubahan & Arsitektur

Pada tahap sebelumnya (E04–E05), pengelolaan data tugas dilakukan secara *server-side* melalui PHP dan database MySQL. Pada tahap **[E06]**, arsitektur diubah menjadi komunikasi berbasis **REST API** menggunakan format pertukaran data **JSON**:

* **Backend (`server.js`):** Dibangun menggunakan Express.js yang berjalan pada port `3000` dengan dukungan middleware `cors` dan `express.json()`.
* **Frontend (`script.js`):** Dimodifikasi agar berkomunikasi secara asinkron dengan endpoint API menggunakan `fetch()` tanpa memuat ulang (*reload*) halaman.

## 2. Modifikasi Backend (`server.js`)

File `server.js` dirancang sebagai pusat layanan API dengan pembagian *endpoint*, metode HTTP, validasi input, dan kode status (*HTTP Response Code*) yang terstandar.

### Daftar Endpoint & HTTP Response Code

| Method | Endpoint | Deskripsi | Response Code Sukses | Response Code Error |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/todos` | Mengambil seluruh daftar tugas | `200 OK` | `500 Internal Server Error` |
| `GET` | `/todos/:id` | Mengambil detail tugas berdasarkan ID | `200 OK` | `400 Bad Request`, `404 Not Found` |
| `POST` | `/todos` | Menambahkan tugas baru | `201 Created` | `400 Bad Request` |
| `PATCH` | `/todos/:id` | Memperbarui judul atau status tugas | `200 OK` | `400 Bad Request`, `404 Not Found` |
| `DELETE` | `/todos/:id` | Menghapus tugas berdasarkan ID | `204 No Content` | `400 Bad Request`, `404 Not Found` |

### Fitur Utama yang Diimplementasikan pada `server.js`
1. **Validasi Parameter Otomatis (`app.param`):** Menyaring setiap parameter `:id` pada rute untuk memastikan nilainya berupa bilangan bulat positif sebelum diproses lebih lanjut (`400 Bad Request` jika tidak valid).
2. **Validasi Payload JSON:** Memastikan *field* `title` berupa teks tidak kosong saat membuat tugas baru (`POST`) dan memvalidasi tipe data `boolean` untuk status `completed` saat pembaruan (`PATCH`).
3. **Penanganan Endpoint Tidak Terdaftar:** Mengembalikan status `404 Not Found` dalam format JSON apabila klien mengakses URL yang tidak tersedia.
4. **Global Error Handler:** Menangani kesalahan parsing format JSON yang rusak (`400 Bad Request`) maupun kesalahan tak terduga pada server (`500 Internal Server Error`).

## 3. Modifikasi Frontend (`script.js`)

Kode pada `script.js` disesuaikan agar terhubung ke `http://localhost:3000/todos` sambil tetap mempertahankan fitur sisi klien dari tahap sebelumnya (pengaturan tema gelap/terang, pengambilan foto kamera, dan notifikasi pengingat).

* **`fetchTodos()` (`GET`):** Mengambil data tugas dari server Express saat halaman dimuat dan merendernya secara dinamis ke dalam elemen kontainer HTML (`renderTodoList`).
* **Event Listener Form Submit (`POST`):** Mengirimkan data tugas baru dalam format JSON menggunakan header `Content-Type: application/json`, lalu memperbarui tampilan daftar tugas secara otomatis.
* **`toggleTodoStatus()` (`PATCH`):** Mengubah status penyelesaian tugas (*completed*) secara *real-time* ketika tombol aksi ditekan.
* **`deleteTodoItem()` (`DELETE`):** Menghapus tugas yang dipilih dari server API dan memperbarui antarmuka pengguna setelah menerima status `204 No Content`.
* **Proteksi XSS (`escapeHtml`):** Menambahkan sanitasi karakter HTML saat merender teks tugas dari API ke DOM.
