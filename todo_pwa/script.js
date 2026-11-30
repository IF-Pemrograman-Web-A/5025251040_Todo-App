// script.js : sisi klien terintegrasi dengan REST API Node.js & Express

const API_URL = "http://localhost:3000/todos";
const THEME_KEY = "todo-theme";
const $ = (id) => document.getElementById(id);

/* ---------- Tema terang / gelap ---------- */
const themeToggle = $("theme-toggle");

function setTheme(theme) {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark-mode", isDark);
    if (themeToggle) {
        themeToggle.setAttribute("aria-pressed", String(isDark));
        themeToggle.textContent = isDark ? "☀️ Mode Terang" : "🌙 Mode Gelap";
    }
    localStorage.setItem(THEME_KEY, theme);
}

const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
setTheme(localStorage.getItem(THEME_KEY) || (prefersDark ? "dark" : "light"));
if (themeToggle) {
    themeToggle.addEventListener("click", () =>
        setTheme(document.body.classList.contains("dark-mode") ? "light" : "dark")
    );
}

/* ---------- Integrasi REST API (CRUD Todos) ---------- */

// 1. Ambil dan Tampilkan Semua Todo (GET)
async function fetchTodos() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Gagal mengambil data dari server");
        const todos = await response.json();
        renderTodoList(todos);
    } catch (err) {
        console.error("Error:", err);
    }
}

// Render daftar todo ke elemen HTML (sesuaikan ID kontainer dengan HTML Anda)
function renderTodoList(todos) {
    const todoContainer = $("todo-list-container"); // Ganti dengan ID elemen penampung list Anda di HTML
    if (!todoContainer) return;

    todoContainer.innerHTML = "";
    todos.forEach((todo) => {
        const item = document.createElement("div");
        item.className = `todo-item ${todo.completed ? "completed" : ""}`;
        item.innerHTML = `
            <span style="text-decoration: ${todo.completed ? 'line-through' : 'none'}">${escapeHtml(todo.title)}</span>
            <div>
                <button onclick="toggleTodoStatus(${todo.id}, ${!todo.completed})">
                    ${todo.completed ? "Batal" : "Selesai"}
                </button>
                <button onclick="deleteTodoItem(${todo.id})">Hapus</button>
            </div>
        `;
        todoContainer.appendChild(item);
    });
}

// Fungsi bantu pencegahan XSS sederhana
function escapeHtml(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

// 2. Tambah Todo Baru (POST)
const taskForm = $("task-form"); // Ganti dengan ID form Anda
if (taskForm) {
    taskForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const titleInput = $("task-title"); // Ganti dengan ID input judul tugas Anda
        if (!titleInput) return;

        const title = titleInput.value.trim();
        if (!title) return;

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title })
            });

            if (response.ok) {
                titleInput.value = "";
                fetchTodos(); // Refresh daftar tugas
            } else {
                const errData = await response.json();
                alert(errData.message || "Gagal menambahkan tugas");
            }
        } catch (err) {
            console.error("Error saat POST:", err);
        }
    });
}

// 3. Ubah Status / Update Todo (PATCH)
window.toggleTodoStatus = async function(id, newCompletedStatus) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ completed: newCompletedStatus })
        });

        if (response.ok) {
            fetchTodos();
        }
    } catch (err) {
        console.error("Error saat PATCH:", err);
    }
};

// 4. Hapus Todo (DELETE)
window.deleteTodoItem = async function(id) {
    if (!confirm("Apakah Anda yakin ingin menghapus tugas ini?")) return;
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (response.status === 204 || response.ok) {
            fetchTodos();
        }
    } catch (err) {
        console.error("Error saat DELETE:", err);
    }
};

// Panggil fetchTodos saat pertama kali halaman dimuat
document.addEventListener("DOMContentLoaded", fetchTodos);


/* ---------- Kamera: hasil foto dimasukkan ke <input type="file"> ---------- */
const fileInput = $("image");
const video = $("camera-preview");
const canvas = $("photo-canvas");
const preview = $("photo-preview");
const camStatus = $("camera-status");
const btnStart = $("start-camera");
const btnShot = $("capture-photo");
const btnStop = $("stop-camera");
let stream = null;

function say(msg, isError = false) {
    if (!camStatus) return;
    camStatus.textContent = msg;
    camStatus.classList.toggle("error", isError);
}

function showPreview(file) {
    if (!preview) return;
    if (!file) { preview.hidden = true; return; }
    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
}

async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
        say("Browser tidak mendukung kamera.", true);
        return;
    }
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: "environment" } },
            audio: false,
        });
        if (video) {
            video.srcObject = stream;
            video.hidden = false;
        }
        if (btnStart) btnStart.disabled = true;
        if (btnShot) btnShot.disabled = false;
        if (btnStop) btnStop.disabled = false;
        say("Kamera aktif. Pilih Ambil Gambar.");
    } catch (err) {
        say("Kamera tidak dapat digunakan. Pastikan izin diberikan.", true);
    }
}

function stopCamera() {
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    if (video) {
        video.srcObject = null;
        video.hidden = true;
    }
    if (btnStart) btnStart.disabled = false;
    if (btnShot) btnShot.disabled = true;
    if (btnStop) btnStop.disabled = true;
}

function capturePhoto() {
    if (!stream || !canvas || !video || !fileInput) return;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
        if (!blob) { say("Gagal mengambil gambar.", true); return; }
        const file = new File([blob], "foto-tugas.jpg", { type: "image/jpeg" });
        const dt = new DataTransfer();
        dt.items.add(file);
        fileInput.files = dt.files;
        showPreview(file);
        say("Gambar berhasil diambil.");
    }, "image/jpeg", 0.8);
}

if (fileInput) {
    if (btnStart) btnStart.addEventListener("click", startCamera);
    if (btnShot) btnShot.addEventListener("click", capturePhoto);
    if (btnStop) btnStop.addEventListener("click", stopCamera);
    fileInput.addEventListener("change", () => showPreview(fileInput.files[0]));
    window.addEventListener("beforeunload", stopCamera);
}

/* ---------- Notifikasi pengingat ---------- */
const MAX_DELAY = 2147483647;

function scheduleNotifications() {
    const items = document.querySelectorAll("[data-notify]");
    if (!items.length || !("Notification" in window)) return;

    if (Notification.permission === "default") Notification.requestPermission();

    items.forEach((el) => {
        const when = new Date(el.dataset.notify.replace(" ", "T")).getTime();
        const delay = when - Date.now();
        if (delay <= 0 || delay > MAX_DELAY) return;

        setTimeout(() => {
            if (Notification.permission === "granted") {
                new Notification("Pengingat: " + el.dataset.title, {
                    body: "Jangan lupa mengerjakan tugas ini.",
                });
            }
        }, delay);
    });
}
scheduleNotifications();