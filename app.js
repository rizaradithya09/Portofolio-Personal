// ============================================================================
// 1. DATA DUMMY AWAL (Untuk Preview Langsung di Browser Tanpa Backend)
// ============================================================================

const DUMMY_PORTFOLIOS = [
  {
    id: "dummy-1",
    title: "Mini-Game Tebak Angka",
    category: "Mini-Game",
    summary: "Permainan tebak angka acak 1-100 dengan petunjuk terlalu tinggi atau terlalu rendah.",
    content:
      "Proyek ini adalah latihan logika percabangan dan manipulasi DOM menggunakan Vanilla JavaScript. Pemain diminta menebak angka rahasia antara 1 sampai 100 dengan batas 7 kesempatan. Setiap tebakan akan memberikan umpan balik langsung serta mencatat riwayat angka yang sudah dicoba.",
    image_url: "",
    created_at: "2026-12-10T08:00:00Z"
  },
  {
    id: "dummy-2",
    title: "Tic-Tac-Toe 2 Pemain",
    category: "Web Game",
    summary: "Papan permainan X dan O klasik yang dibuat menggunakan CSS Grid dan JavaScript.",
    content:
      "Tic-Tac-Toe sederhana untuk 2 pemain secara bergantian di satu layar. Menggunakan CSS Grid untuk tata letak papan 3x3 yang responsif dan fungsi pengecekan kombinasi pemenang otomatis beserta tombol reset permainan.",
    image_url: "",
    created_at: "2026-12-11T09:30:00Z"
  },
  {
    id: "dummy-3",
    title: "Kuis Interaktif Dasar Web",
    category: "Interactive Sandbox",
    summary: "Kuis pilihan ganda seputar HTML, CSS, dan JavaScript dengan skor otomatis.",
    content:
      "Kumpulan soal pilihan ganda interaktif untuk menguji pemahaman dasar pemrograman web. Fitur utamanya mencakup perpindahan pertanyaan otomatis, penandaan jawaban benar/salah, dan tampilan skor akhir setelah semua soal selesai dijawab.",
    image_url: "",
    created_at: "2026-12-12T10:15:00Z"
  }
];

const PLACEHOLDER_IMAGE_URL = "https://placehold.co/600x400";
const DUMMY_ADMIN_EMAIL = "admin@riza.dev";
const DUMMY_ADMIN_PASSWORD = "admin123";
const STORAGE_KEYS = {
  PORTFOLIOS: "riza_portfolio_dummy_items",
  SESSION: "riza_portfolio_dummy_session"
};

// ============================================================================
// 2. KONFIGURASI SUPABASE (TODO: INTEGRASI SUPABASE)
// ============================================================================

// TODO: INTEGRASI SUPABASE - Ganti dengan URL dan Anon Key proyek Supabase kamu
const SUPABASE_URL = "YOUR_SUPABASE_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

const isSupabaseConfigured =
  SUPABASE_URL !== "YOUR_SUPABASE_URL" &&
  SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY" &&
  Boolean(window.supabase && typeof window.supabase.createClient === "function");

const supabaseClient = isSupabaseConfigured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// ============================================================================
// 3. HELPER PENYIMPANAN DUMMY & KEAMANAN DOM
// ============================================================================

function getDummyPortfolios() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.PORTFOLIOS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Gagal membaca data lokal, menggunakan data dummy default.", err);
  }
  localStorage.setItem(STORAGE_KEYS.PORTFOLIOS, JSON.stringify(DUMMY_PORTFOLIOS));
  return [...DUMMY_PORTFOLIOS];
}

function saveDummyPortfolios(items) {
  localStorage.setItem(STORAGE_KEYS.PORTFOLIOS, JSON.stringify(items));
}

function getSafeImageUrl(url) {
  if (typeof url !== "string") {
    return PLACEHOLDER_IMAGE_URL;
  }
  const trimmed = url.trim();
  if (!trimmed) {
    return PLACEHOLDER_IMAGE_URL;
  }
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return PLACEHOLDER_IMAGE_URL;
}

function attachImageFallback(imgElement) {
  imgElement.onerror = function handleImageError() {
    this.onerror = null;
    this.src = PLACEHOLDER_IMAGE_URL;
  };
}

function setMessage(elementId, message, isError = false) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = message;
  el.classList.remove("is-error", "is-success");
  if (message) {
    el.classList.add(isError ? "is-error" : "is-success");
  }
}

function createWindowControlSvg(type) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 10 10");
  svg.setAttribute("width", "10");
  svg.setAttribute("height", "10");

  if (type === "min") {
    const rect = document.createElementNS(svgNS, "rect");
    rect.setAttribute("x", "2");
    rect.setAttribute("y", "7");
    rect.setAttribute("width", "6");
    rect.setAttribute("height", "2");
    rect.setAttribute("fill", "#000");
    svg.appendChild(rect);
  } else if (type === "max") {
    const rect = document.createElementNS(svgNS, "rect");
    rect.setAttribute("x", "1");
    rect.setAttribute("y", "1");
    rect.setAttribute("width", "8");
    rect.setAttribute("height", "8");
    rect.setAttribute("fill", "none");
    rect.setAttribute("stroke", "#000");
    rect.setAttribute("stroke-width", "2");
    svg.appendChild(rect);
  } else {
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", "M2 2 L8 8 M8 2 L2 8");
    path.setAttribute("stroke", "#000");
    path.setAttribute("stroke-width", "2");
    svg.appendChild(path);
  }
  return svg;
}

function createRetroWindowChrome(titleText) {
  const titlebar = document.createElement("div");
  titlebar.className = "retro-window-titlebar";

  const titleSpan = document.createElement("span");
  titleSpan.className = "retro-window-title";
  titleSpan.textContent = titleText;

  const controls = document.createElement("div");
  controls.className = "retro-window-controls";
  controls.setAttribute("aria-hidden", "true");

  ["min", "max", "close"].forEach((ctrlType) => {
    const ctrlBtn = document.createElement("span");
    ctrlBtn.className = "win-ctrl-btn";
    ctrlBtn.appendChild(createWindowControlSvg(ctrlType));
    controls.appendChild(ctrlBtn);
  });

  titlebar.append(titleSpan, controls);

  const bodyWrap = document.createElement("div");
  bodyWrap.className = "retro-window-body-wrap";

  const body = document.createElement("div");
  body.className = "retro-window-body";

  const scrollbar = document.createElement("div");
  scrollbar.className = "retro-fake-scrollbar";
  scrollbar.setAttribute("aria-hidden", "true");

  const upArrow = document.createElement("span");
  upArrow.className = "scroll-arrow";
  upArrow.textContent = "▲";

  const thumb = document.createElement("span");
  thumb.className = "scroll-thumb";

  const downArrow = document.createElement("span");
  downArrow.className = "scroll-arrow";
  downArrow.textContent = "▼";

  scrollbar.append(upArrow, thumb, downArrow);
  bodyWrap.append(body, scrollbar);

  return { titlebar, bodyWrap, body };
}

// ============================================================================
// 4. FUNGSI ASYNC DATA & AUTENTIKASI (SIAP INTEGRASI SUPABASE)
// ============================================================================

// TODO: INTEGRASI SUPABASE - Mengambil seluruh data karya dari tabel 'portfolios'
async function fetchPortfolios() {
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("portfolios")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }
    return data || [];
  }

  return getDummyPortfolios();
}

// TODO: INTEGRASI SUPABASE - Menambahkan karya baru ke tabel 'portfolios'
async function createPortfolio(payload) {
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("portfolios")
      .insert([payload])
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }
    return data;
  }

  const currentItems = getDummyPortfolios();
  const newItem = {
    id: "dummy-" + Date.now(),
    title: payload.title,
    category: payload.category,
    summary: payload.summary,
    content: payload.content,
    image_url: payload.image_url || "",
    created_at: new Date().toISOString()
  };
  const updatedItems = [newItem, ...currentItems];
  saveDummyPortfolios(updatedItems);
  return newItem;
}

// TODO: INTEGRASI SUPABASE - Menghapus karya berdasarkan id dari tabel 'portfolios'
async function deletePortfolio(id) {
  if (supabaseClient) {
    const { error } = await supabaseClient
      .from("portfolios")
      .delete()
      .eq("id", id);

    if (error) {
      throw new Error(error.message);
    }
    return true;
  }

  const currentItems = getDummyPortfolios();
  const updatedItems = currentItems.filter((item) => item.id !== id);
  saveDummyPortfolios(updatedItems);
  return true;
}

// TODO: INTEGRASI SUPABASE - Mengecek status sesi login admin saat ini
async function checkAuthSession() {
  if (supabaseClient) {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) {
      console.error("Gagal mengecek sesi Supabase:", error.message);
      return null;
    }
    return data.session;
  }

  const dummySession = localStorage.getItem(STORAGE_KEYS.SESSION);
  return dummySession === "logged_in" ? { user: { email: DUMMY_ADMIN_EMAIL } } : null;
}

// TODO: INTEGRASI SUPABASE - Login admin menggunakan email & password
async function signInAdmin(email, password) {
  if (supabaseClient) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw new Error(error.message);
    }
    return data.session;
  }

  if (email === DUMMY_ADMIN_EMAIL && password === DUMMY_ADMIN_PASSWORD) {
    localStorage.setItem(STORAGE_KEYS.SESSION, "logged_in");
    return { user: { email } };
  }

  throw new Error("Email atau password salah. Gunakan akun demo yang tertera.");
}

// TODO: INTEGRASI SUPABASE - Logout admin
async function signOutAdmin() {
  if (supabaseClient) {
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
      throw new Error(error.message);
    }
    return true;
  }

  localStorage.removeItem(STORAGE_KEYS.SESSION);
  return true;
}

// ============================================================================
// 5. LOGIKA HALAMAN PUBLIK (index.html)
// ============================================================================

function openDetailModal(item) {
  const modal = document.getElementById("detail-modal");
  const modalImage = document.getElementById("modal-image");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalContent = document.getElementById("modal-content");

  if (!modal || !modalImage || !modalCategory || !modalTitle || !modalContent) {
    return;
  }

  attachImageFallback(modalImage);
  modalImage.src = getSafeImageUrl(item.image_url);
  modalImage.alt = item.title || "Pratinjau karya";
  modalCategory.textContent = item.category || "Karya";
  modalTitle.textContent = item.title || "Tanpa Judul";
  modalContent.textContent = item.content || "";

  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeDetailModal() {
  const modal = document.getElementById("detail-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  document.body.style.overflow = "";
}

function createPortfolioCard(item, index) {
  const card = document.createElement("article");
  card.className = "retro-window portfolio-card";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Lihat detail ${item.title || "karya"}`);

  const missionCode = `MISSION_${String(index + 1).padStart(2, "0")}.EXE`;
  const { titlebar, bodyWrap, body } = createRetroWindowChrome(missionCode);

  const imgFrame = document.createElement("div");
  imgFrame.className = "portfolio-card-img-frame";

  const img = document.createElement("img");
  img.className = "portfolio-card-img";
  img.alt = item.title || "Sampul karya";
  attachImageFallback(img);
  img.src = getSafeImageUrl(item.image_url);
  imgFrame.appendChild(img);

  const categoryBadge = document.createElement("span");
  categoryBadge.className = "window-label-pill";
  categoryBadge.textContent = item.category || "Umum";

  const titleEl = document.createElement("h3");
  titleEl.className = "portfolio-card-title";
  titleEl.textContent = item.title || "Tanpa Judul";

  const summaryEl = document.createElement("p");
  summaryEl.className = "portfolio-card-summary";
  summaryEl.textContent = item.summary || "";

  body.append(imgFrame, categoryBadge, titleEl, summaryEl);
  card.append(titlebar, bodyWrap);

  card.addEventListener("click", () => openDetailModal(item));
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openDetailModal(item);
    }
  });

  return card;
}

async function renderPublicPortfolio() {
  const grid = document.getElementById("portfolio-grid");
  const statusEl = document.getElementById("portfolio-status");
  if (!grid) return;

  if (statusEl) {
    statusEl.textContent = "LOADING MISSIONS...";
  }
  grid.innerHTML = "";

  try {
    const items = await fetchPortfolios();
    if (items.length === 0) {
      if (statusEl) {
        statusEl.textContent = "NO MISSIONS FOUND.";
      }
      return;
    }

    if (statusEl) {
      statusEl.textContent = "";
    }

    items.forEach((item, index) => {
      grid.appendChild(createPortfolioCard(item, index));
    });
  } catch (err) {
    console.error("Gagal memuat portofolio:", err);
    if (statusEl) {
      statusEl.textContent = "ERROR LOADING MISSIONS.";
    }
  }
}

function initNdsConsole() {
  const statusReadout = document.getElementById("nds-status-readout");
  const touchLabel = document.getElementById("nds-touch-label");
  if (!statusReadout || !touchLabel) return;

  const targetIds = ["focus-card-1", "weapons-card", "focus-card-2", "focus-card-3"];
  const targetLabels = [
    "MODE: HELLO WEB DEV",
    "MODE: WEAPONS STACK",
    "MODE: GAMING HOBBY",
    "MODE: TARGET BELAJAR"
  ];
  const moods = [
    { mode: "MODE: WEB DEV", touch: "SMKN 1 CIBINONG" },
    { mode: "MODE: GAMING", touch: "PLAYER 01 READY" },
    { mode: "MODE: JS SANDBOX", touch: "RPL CLASS 10" }
  ];
  let moodIndex = 0;

  function clearHubHighlights() {
    targetIds.forEach((id) => {
      const card = document.getElementById(id);
      if (card) card.classList.remove("is-nds-focused");
    });
  }

  document.querySelectorAll("[data-nds-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.ndsAction);
      clearHubHighlights();
      const targetCard = document.getElementById(targetIds[idx]);
      if (targetCard) {
        targetCard.classList.add("is-nds-focused");
      }
      statusReadout.textContent = targetLabels[idx] || "MODE: WEB DEV";
      touchLabel.textContent = "CARD SELECTED!";
    });
  });

  document.querySelectorAll("[data-nds-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.ndsMode;
      if (action === "reset") {
        clearHubHighlights();
        statusReadout.textContent = "MODE: WEB DEV";
        touchLabel.textContent = "SMKN 1 CIBINONG";
        return;
      }
      moodIndex = (moodIndex + 1) % moods.length;
      statusReadout.textContent = moods[moodIndex].mode;
      touchLabel.textContent = moods[moodIndex].touch;
    });
  });
}

function initPublicPage() {
  const portfolioGrid = document.getElementById("portfolio-grid");
  if (!portfolioGrid) return;

  renderPublicPortfolio();
  initNdsConsole();

  const closeBtn = document.getElementById("modal-close-btn");
  if (closeBtn) {
    closeBtn.addEventListener("click", closeDetailModal);
  }

  const modal = document.getElementById("detail-modal");
  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeDetailModal();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeDetailModal();
    }
  });
}

// ============================================================================
// 6. LOGIKA HALAMAN ADMIN MINI CMS (admin.html)
// ============================================================================

function toggleAdminViews(isLoggedIn) {
  const loginSection = document.getElementById("login-section");
  const cmsDashboard = document.getElementById("cms-dashboard");

  if (loginSection) {
    loginSection.classList.toggle("hidden", isLoggedIn);
  }
  if (cmsDashboard) {
    cmsDashboard.classList.toggle("hidden", !isLoggedIn);
  }
}

function createAdminListItem(item) {
  const row = document.createElement("div");
  row.className = "admin-list-item";

  const info = document.createElement("div");
  info.className = "admin-list-info";

  const badge = document.createElement("span");
  badge.className = "window-label-pill";
  badge.textContent = item.category || "Umum";

  const title = document.createElement("h3");
  title.textContent = item.title || "Tanpa Judul";

  const summary = document.createElement("p");
  summary.textContent = item.summary || "";

  info.append(badge, title, summary);

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "btn-pixel btn-pixel-danger btn-delete";
  deleteBtn.textContent = "Hapus";
  deleteBtn.dataset.id = item.id;

  deleteBtn.addEventListener("click", async () => {
    deleteBtn.disabled = true;
    try {
      await deletePortfolio(item.id);
      setMessage("form-message", "Konten berhasil dihapus.");
      await renderAdminContentList();
    } catch (err) {
      console.error("Gagal menghapus konten:", err);
      setMessage("form-message", `Gagal menghapus konten: ${err.message}`, true);
      deleteBtn.disabled = false;
    }
  });

  row.append(info, deleteBtn);
  return row;
}

async function renderAdminContentList() {
  const listEl = document.getElementById("admin-content-list");
  const statusEl = document.getElementById("admin-content-status");
  if (!listEl) return;

  if (statusEl) {
    statusEl.textContent = "Memuat daftar konten...";
  }
  listEl.innerHTML = "";

  try {
    const items = await fetchPortfolios();
    if (items.length === 0) {
      if (statusEl) {
        statusEl.textContent = "Belum ada konten tersimpan.";
      }
      return;
    }

    if (statusEl) {
      statusEl.textContent = "";
    }

    items.forEach((item) => {
      listEl.appendChild(createAdminListItem(item));
    });
  } catch (err) {
    console.error("Gagal memuat daftar konten admin:", err);
    if (statusEl) {
      statusEl.textContent = "Gagal memuat daftar konten.";
    }
  }
}

async function initAdminPage() {
  const loginForm = document.getElementById("login-form");
  const addContentForm = document.getElementById("add-content-form");
  const logoutBtn = document.getElementById("logout-btn");

  if (!document.getElementById("cms-dashboard")) return;

  // Auth Guard: Cek sesi login terlebih dahulu sebelum menampilkan dashboard
  const session = await checkAuthSession();
  const isLoggedIn = Boolean(session);
  toggleAdminViews(isLoggedIn);

  if (isLoggedIn) {
    await renderAdminContentList();
  }

  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const emailInput = document.getElementById("login-email");
      const passwordInput = document.getElementById("login-password");
      if (!emailInput || !passwordInput) return;

      setMessage("login-message", "Memproses login...");
      try {
        await signInAdmin(emailInput.value.trim(), passwordInput.value);
        setMessage("login-message", "");
        loginForm.reset();
        toggleAdminViews(true);
        await renderAdminContentList();
      } catch (err) {
        setMessage("login-message", err.message || "Login gagal.", true);
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await signOutAdmin();
        setMessage("form-message", "");
        toggleAdminViews(false);
      } catch (err) {
        setMessage("form-message", `Gagal logout: ${err.message}`, true);
      }
    });
  }

  if (addContentForm) {
    addContentForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const titleInput = document.getElementById("content-title");
      const categoryInput = document.getElementById("content-category");
      const imageUrlInput = document.getElementById("content-image-url");
      const summaryInput = document.getElementById("content-summary");
      const bodyInput = document.getElementById("content-body");

      if (!titleInput || !categoryInput || !summaryInput || !bodyInput) return;

      const payload = {
        title: titleInput.value.trim(),
        category: categoryInput.value.trim(),
        image_url: imageUrlInput ? imageUrlInput.value.trim() : "",
        summary: summaryInput.value.trim(),
        content: bodyInput.value.trim()
      };

      if (!payload.title || !payload.category || !payload.summary || !payload.content) {
        setMessage("form-message", "Mohon lengkapi semua kolom wajib.", true);
        return;
      }

      setMessage("form-message", "Menyimpan konten...");
      try {
        await createPortfolio(payload);
        addContentForm.reset();
        setMessage("form-message", "Konten baru berhasil ditambahkan.");
        await renderAdminContentList();
      } catch (err) {
        console.error("Gagal menambah konten:", err);
        setMessage("form-message", `Gagal menyimpan konten: ${err.message}`, true);
      }
    });
  }
}

// ============================================================================
// 7. INISIALISASI APLIKASI
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  initPublicPage();
  initAdminPage();
});
