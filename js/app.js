/* ===========================================
   CONFIG
=========================================== */
const AUTH_USERNAME = "seiah";
const AUTH_PASSWORD = "27092023";

const SPOTIFY_URL =
  "https://open.spotify.com/playlist/6FdaCCKQYZ7DbOzB8c5g91?si=1c4162f887354c17";

/* Utility */
function el(id) {
  return document.getElementById(id);
}

/* ===========================================
   PAGE PROTECTION
=========================================== */
(function protectPages() {
  const protectedPages = [
    "dashboard.html",
    "ucapan.html",
    "little-gift.html",
    "wish.html",
    "plan.html",
  ];

  const current = location.pathname.split("/").pop();

  if (protectedPages.includes(current)) {
    const logged = sessionStorage.getItem("seiday_logged");
    if (!logged) {
      location.href = "login.html";
    }
  }
})();

/* ===========================================
   DOM READY
=========================================== */
document.addEventListener("DOMContentLoaded", () => {
  setupLogin();
  setupSpotify();
  setupWishPage();
  setupPlanPage();
});

/* ===========================================
   LOGIN PAGE
=========================================== */
function setupLogin() {
  const btnLogin = el("btnLogin");
  const togglePass = el("togglePass");

  // toggle password
  if (togglePass) {
    togglePass.addEventListener("click", () => {
      const p = el("password");
      if (!p) return;
      p.type = p.type === "password" ? "text" : "password";
    });
  }

  // login
  if (btnLogin) {
    btnLogin.addEventListener("click", (e) => {
      e.preventDefault();

      const u = el("username").value.trim();
      const p = el("password").value.trim();

      if (u === AUTH_USERNAME && p === AUTH_PASSWORD) {
        sessionStorage.setItem("seiday_logged", "1");
        location.href = "splash.html";
      } else {
        alert("Hey… lupa tanggal jadian apa gimana?? 😡😆");
      }
    });
  }
}

/* ===========================================
   SPOTIFY BUTTON
=========================================== */
function setupSpotify() {
  const btn = el("spotifyOpen");
  if (!btn) return;

  btn.addEventListener("click", (ev) => {
    ev.preventDefault();
    window.open(SPOTIFY_URL, "_blank");
  });
}

/* ===========================================
   WISH PAGE
=========================================== */
function setupWishPage() {
  const wishText = el("wishText");
  if (!wishText) return;

  const wc = el("wordCount");
  const btnSend = el("sendWish");

  function countWords(s) {
    if (!s) return 0;
    return s.trim().split(/\s+/).filter(Boolean).length;
  }

  // hitung kata
  wishText.addEventListener("input", () => {
    const n = countWords(wishText.value);
    wc.textContent = n;

    if (n > 500) {
      wishText.value = wishText.value.split(/\s+/).slice(0, 500).join(" ");
      wc.textContent = 500;
      alert("Maksimal 500 kata.");
    }
  });

  // kirim wish → simpan ke server
  btnSend.addEventListener("click", () => {
    const txt = wishText.value.trim();

    if (!txt) {
      alert("Tolong isi ucapan dulu.");
      return;
    }

    fetch("/save-wish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: txt }),
    })
      .then((res) => res.json())
      .then(() => {
        el("wishMessage").textContent =
          "Terima kasih! Wish kamu tersimpan ❤️";
        wishText.value = "";
        wc.textContent = "0";
      })
      .catch((err) => {
        console.error(err);
        alert("Gagal menyimpan wish.");
      });
  });
}

/* ===========================================
   PLAN PAGE
=========================================== */
function setupPlanPage() {
  const planList = el("planList");
  const addPlan = el("addPlan");
  const savePlan = el("savePlan");

  if (!planList) return;

  const MAX_PLAN = 10;

  /* BUAT 1 ITEM PLAN */
  function createPlanItem(text = "") {
    const wrap = document.createElement("div");
    wrap.className = "plan-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Type here...";
    input.value = text;

    const del = document.createElement("button");
    del.className = "delete-btn";
    del.innerHTML = "🗑️";
    del.addEventListener("click", () => wrap.remove());

    wrap.appendChild(checkbox);
    wrap.appendChild(input);
    wrap.appendChild(del);

    return wrap;
  }

  // Tampilkan 1 baris awal
  planList.appendChild(createPlanItem());

  // Tambah baris
  addPlan.addEventListener("click", () => {
    if (planList.children.length >= MAX_PLAN) {
      alert("Maksimal 10 rencana.");
      return;
    }
    planList.appendChild(createPlanItem());
  });

  // SAVE PLAN
  savePlan.addEventListener("click", () => {
    const items = [];

    Array.from(planList.children).forEach((row) => {
      const done = row.querySelector("input[type=checkbox]").checked;
      const text = row.querySelector("input[type=text]").value.trim();

      if (text) items.push({ text, done });
    });

    if (items.length === 0) {
      alert("Isi dulu minimal 1 rencana.");
      return;
    }

    fetch("/save-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    })
      .then((res) => res.json())
      .then(() => {
        el("planMessage").textContent = "Rencana kamu tersimpan ❤️";
      })
      .catch((err) => {
        console.error(err);
        alert("Gagal menyimpan rencana.");
      });
  });
}