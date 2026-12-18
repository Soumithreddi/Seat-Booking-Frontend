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
        // token expired or not allowed
        throw new Error("Please log in again.");
      }
    }
      const msg = (data && (data.message || data.error)) || "Request failed (" + res.status + ")";    throw new Error(msg);
  }
  return data;
  async function loadSeats() {
  seats = await api("/shows/" + showId + "/seats");

  // restore my own hold after coming back to this page
  const mine = seats.filter(s => s.mine);
  if (mine.length > 0 && !locked) {
    selected = new Set(mine.map(s => s.showSeatId));
    enterHoldMode(Math.min(...mine.map(s => s.secondsLeft)));
    showMsg("Welcome back! Your held seats are still reserved. Confirm before the timer ends.", "ok");
  } else if (!locked) {
    // drop selections that are no longer available
    selected.forEach(id => {
      const s = seats.find(x => x.showSeatId === id);
      if (!s || s.status !== "AVAILABLE") selected.delete(id);
    });
  }
  renderSeats();
}

function enterHoldMode(seconds) {
  locked = true;
  document.getElementById("lockBtn").style.display = "none";
  document.getElementById("confirmBtn").style.display = "inline-block";
  document.getElementById("cancelBtn").style.display = "inline-block";
  document.getElementById("timerLine").style.display = "block";
  startTimer(seconds);
}

async function lockSeats() {
  if (!isLoggedIn()) {
    location.href = "login.html";
    return;
  }
  try {
    await api("/shows/" + showId + "/lock", {
      method: "POST",
      body: JSON.stringify({ showSeatIds: [...selected] })
    });
    enterHoldMode(5 * 60);
    showMsg("Seats held! Confirm your booking before the timer ends.", "ok");
    renderSeats();
  } catch (err) {
    showMsg(err.message, "error");
    await loadSeats();   // refresh so the taken seat shows up
  }
}

async function resetSelection() {
  clearInterval(timerId);
  if (locked) {
    // free my seats on the server too, so they don't come back as "held"
    try { await api("/shows/" + showId + "/release", { method: "POST" }); } catch (e) {}
  }
  locked = false;
  selected.clear();
  document.getElementById("lockBtn").style.display = "inline-block";
  document.getElementById("confirmBtn").style.display = "none";
  document.getElementById("cancelBtn").style.display = "none";
  document.getElementById("timerLine").style.display = "none";
  await loadSeats();
}
}