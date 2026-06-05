const API = "http://127.0.0.1:8000";

//token
function setToken(token) {
    localStorage.setItem("token", token);
}

function getToken() {
    return localStorage.getItem("token");
}

function logout() {
    localStorage.removeItem("token");
    alert("Logged out successfully!");
    window.location.href = "login.html";
}

// auth
async function register() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !password) {
        alert("Please fill all fields!");
        return;
    }

    try {
        const res = await fetch(API + "/register", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ username, password })
        });

        if (!res.ok) throw new Error("Registration failed");

        alert("🎉 Registered successfully!");
        window.location.href = "login.html";

    } catch (err) {
        alert("❌ Error: " + err.message);
    }
}

async function login() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !password) {
        alert("Please fill all fields!");
        return;
    }

    try {
        const res = await fetch(API + "/login", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ username, password })
        });

        if (!res.ok) throw new Error("Invalid credentials");

        const data = await res.json();
        setToken(data.access_token);

        alert("✅ Login successful!");
        window.location.href = "dashboard.html";

    } catch (err) {
        alert("❌ " + err.message);
    }
}

// books
async function loadBooks() {
    const token = getToken();

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {
        const res = await fetch(API + "/books/", {
            headers: { Authorization: "Bearer " + token }
        });

        if (!res.ok) throw new Error("Failed to fetch books");

        const books = await res.json();
        const list = document.getElementById("bookList");

        if (!list) return;

        list.innerHTML = "";

        if (books.length === 0) {
            list.innerHTML = `<p style="text-align:center; color:#999;">No books yet 📭</p>`;
            return;
        }

        books.forEach(b => {
            const div = document.createElement("div");
            div.className = "book-card";

            div.innerHTML = `
                <h4>📖 ${b.title}</h4>
                <p>by ${b.author}</p>
                <small>${b.status}</small>
                <button class="delete-btn" onclick="deleteBook(${b.id})">Delete</button>
            `;

            list.appendChild(div);
        });

    } catch (err) {
        console.error(err);
        alert("❌ Error loading books");
    }
}

async function deleteBook(id) {
    const token = getToken();

    if (!confirm("Delete this book?")) return;

    try {
        await fetch(API + "/books/" + id, {
            method: "DELETE",
            headers: { Authorization: "Bearer " + token }
        });

        loadBooks();

    } catch (err) {
        alert("❌ Failed to delete book");
    }
}

//add book
const form = document.getElementById("bookForm");

if (form) {
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const token = getToken();

        const title = document.getElementById("title").value.trim();
        const author = document.getElementById("author").value.trim();
        const status = document.getElementById("status").value;

        if (!title || !author) {
            alert("Please fill all fields!");
            return;
        }

        try {
            const res = await fetch(API + "/books/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + token
                },
                body: JSON.stringify({ title, author, status })
            });

            if (!res.ok) throw new Error("Failed to add book");

            form.reset();
            loadBooks();

        } catch (err) {
            alert("❌ Error adding book");
        }
    });
}

// ================= AUTO LOAD =================
if (document.getElementById("bookList")) {
    loadBooks();
}