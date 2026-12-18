const API = (location.hostname === "localhost" || location.hostname === "127.0.0.1")
  ? "http://localhost:8080/api"
  : "https://seat-booking-backend-5675.onrender.com/api";

function saveAuth(d) {
  localStorage.setItem("token", d.token);
  localStorage.setItem("name", d.name);
  localStorage.setItem("role", d.role);
}
function isLoggedIn() { return !!localStorage.getItem("token"); }
function logout() { localStorage.clear(); location.href = "login.html"; }

function renderNav() {
  const nav = document.getElementById("nav");
  if (!nav) return;
  if (isLoggedIn()) {
    const admin = localStorage.getItem("role") === "ADMIN"
      ? `<a href="admin.html">Admin</a>` : "";
    nav.innerHTML = `
      <a href="index.html">Events</a>
      <a href="my-bookings.html">My Bookings</a>
      ${admin}
      <span class="who">Hi, ${localStorage.getItem("name")}</span>
      <button onclick="logout()">Logout</button>`;
  } else {
    nav.innerHTML = `<a href="index.html">Events</a><a href="login.html">Login</a>`;
  }
}

async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const token = localStorage.getItem("token");
  if (token) headers["Authorization"] = "Bearer " + token;

  const res = await fetch(API + path, { ...options, headers });
  const text = await res.text();
  let data = null;
  if (text) { try { data = JSON.parse(text); } catch { data = text; } }

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      if (isLoggedIn() && !path.startsWith("/auth")) {
        throw new Error("Please log in again.");
      }
    }
    const msg = (data && (data.message || data.error)) || "Request failed (" + res.status + ")";
    throw new Error(msg);
  }
  return data;
}