(() => {
  "use strict";

  const STORAGE_KEY = "gabi_mina_wedding_v1";
  const SYNC_CONFIG_KEY = "gabi_mina_supabase_sync_v1";

  const CATEGORIES = [
    "Venue",
    "Food & Catering",
    "Tables & Rentals",
    "Wedding Planner",
    "DJ & Sound",
    "Photographer & Video",
    "Flowers & Decor",
    "Attire & Beauty",
    "Invitations & Stationery",
    "Other",
  ];

  const RATING_CRITERIA = [
    { key: "landscape", label: "Landscape & View" },
    { key: "rooms", label: "Rooms & Suites" },
    { key: "food", label: "Food & Catering" },
    { key: "service", label: "Service & Staff" },
    { key: "value", label: "Value for Money" },
  ];

  const DEFAULT_STATE = {
    settings: {
      currency: "$",
      weddingDate: "2027-10-15",
    },
    venues: [
      {
        id: "v-safir",
        name: "Safir Hotel",
        location: "Waterfront / City Center",
        baseCost: 14500,
        capacity: 250,
        shortlisted: true,
        ratings: {
          landscape: 4,
          rooms: 5,
          food: 5,
          service: 4,
          value: 4,
        },
        included: [
          "Food & Buffet Catering",
          "Main Ballroom",
          "Bridal Suite (1 Night)",
          "Valet Parking",
          "Service Staff",
        ],
        excluded: [
          "Tables & Chairs",
          "DJ & Sound System",
          "Photographer & Videographer",
          "Wedding Planner",
          "Floral & Stage Decor",
        ],
        notes:
          "Hotel provides full catering and great rooms for guests, but tables, DJ, and photography must be arranged externally with our wedding planner.",
      },
      {
        id: "v-jardin",
        name: "Le Jardin Estate",
        location: "Garden & Open Air",
        baseCost: 17000,
        capacity: 300,
        shortlisted: false,
        ratings: {
          landscape: 5,
          rooms: 3,
          food: 4,
          service: 4,
          value: 3,
        },
        included: [
          "Outdoor Garden Landscape",
          "Tables & Chairs",
          "Basic String Lighting",
          "Generator Backup",
        ],
        excluded: [
          "Food & Catering",
          "DJ & Sound System",
          "Photographer & Videographer",
          "Guest Rooms (No Hotel)",
        ],
        notes:
          "Stunning outdoor landscape and tables are included, but no on-site rooms for guests and catering must be hired externally.",
      },
    ],
    expenses: [
      {
        id: "e-1",
        title: "Safir Hotel — Venue & Food Quote",
        category: "Food & Catering",
        source: "venue",
        vendor: "Safir Hotel",
        amount: 14500,
        dueDate: "2027-06-01",
        notes: "Includes buffet catering and ballroom rental; tables excluded.",
        payments: [
          { id: "p-101", amount: 3000, date: "2026-12-01", note: "Initial Reservation Deposit" },
        ],
      },
      {
        id: "e-2",
        title: "Tables, Chiavari Chairs & Linens",
        category: "Tables & Rentals",
        source: "external",
        vendor: "Via Wedding Planner",
        amount: 2400,
        dueDate: "2027-08-15",
        notes: "Needed externally since Safir Hotel does not provide tables.",
        payments: [
          { id: "p-102", amount: 600, date: "2026-12-02", note: "Booking retainer" },
        ],
      },
      {
        id: "e-3",
        title: "Wedding Planner Full Coordination",
        category: "Wedding Planner",
        source: "external",
        vendor: "Atelier Events",
        amount: 3200,
        dueDate: "2027-05-01",
        notes: "Coordinates external DJ, photographer, tables, and timeline.",
        payments: [
          { id: "p-103", amount: 1000, date: "2026-11-20", note: "1st Installment" },
        ],
      },
      {
        id: "e-4",
        title: "DJ & Sound + Dancefloor Lighting",
        category: "DJ & Sound",
        source: "external",
        vendor: "DJ Karim (External)",
        amount: 1800,
        dueDate: "2027-09-10",
        notes: "Booked externally with planner.",
        payments: [],
      },
      {
        id: "e-5",
        title: "Photography & Cinema Package",
        category: "Photographer & Video",
        source: "external",
        vendor: "Lumière Studio",
        amount: 2900,
        dueDate: "2027-09-01",
        notes: "Full day coverage + 2 photographers.",
        payments: [
          { id: "p-104", amount: 900, date: "2026-11-28", note: "Save-the-date deposit" },
        ],
      },
    ],
    guests: [
      {
        id: "g-1",
        name: "Nabil & Sarah Mansour",
        side: "Gabi",
        group: "Family",
        count: 4,
        sent: true,
        status: "confirmed",
        notes: "VIP family table",
      },
      {
        id: "g-2",
        name: "Tarek & Dina El-Sayed",
        side: "Mina",
        group: "Family",
        count: 2,
        sent: true,
        status: "confirmed",
        notes: "Needs hotel room at Safir",
      },
      {
        id: "g-3",
        name: "University Friends Group",
        side: "Mutual",
        group: "Friends",
        count: 6,
        sent: true,
        status: "invited",
        notes: "Awaiting final headcount",
      },
      {
        id: "g-4",
        name: "Mina’s Work Colleagues",
        side: "Mina",
        group: "Colleagues",
        count: 5,
        sent: false,
        status: "not_sent",
        notes: "Send digital invite in Jan",
      },
    ],
  };

  const DEFAULT_SYNC_CONFIG = {
    url: "https://egbtwamrbfdssjmxbwje.supabase.co",
    key: "sb_publishable_Zm8kHnHnH6NCtFulfW7eww_DQXLW0Q3",
    roomId: "gabi-mina-2027",
  };

  let state = loadState();
  let venueViewMode = "cards"; // 'cards' | 'compare'
  let syncConfig = loadSyncConfig();

  function loadSyncConfig() {
    try {
      const raw = localStorage.getItem(SYNC_CONFIG_KEY);
      if (!raw) return { ...DEFAULT_SYNC_CONFIG };
      const parsed = JSON.parse(raw);
      return parsed.url && parsed.key ? parsed : { ...DEFAULT_SYNC_CONFIG };
    } catch {
      return { ...DEFAULT_SYNC_CONFIG };
    }
  }

  // ==================== UTILITIES ====================
  function uid(prefix = "id") {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMoney(num) {
    const val = Number(num) || 0;
    const sym = state.settings.currency || "$";
    return `${sym}${val.toLocaleString(undefined, {
      minimumFractionDigits: val % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    })}`;
  }

  function parseListInput(text) {
    return text
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function getExpenseTotals(exp) {
    const total = Number(exp.amount) || 0;
    const paid = (exp.payments || []).reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const left = Math.max(0, total - paid);
    const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
    const today = new Date().toISOString().slice(0, 10);
    const isOverdue = Boolean(exp.dueDate && left > 0 && exp.dueDate < today);
    let status = "unpaid";
    if (left <= 0 && total > 0) status = "paid";
    else if (isOverdue) status = "overdue";
    else if (paid > 0) status = "partial";
    return { total, paid, left, pct, isOverdue, status };
  }

  function getVenueAvgRating(venue) {
    const vals = RATING_CRITERIA.map((c) => Number(venue.ratings?.[c.key]) || 0);
    const sum = vals.reduce((a, b) => a + b, 0);
    return (sum / RATING_CRITERIA.length).toFixed(1);
  }

  function showToast(msg) {
    const container = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  // ==================== STORAGE & CLOUD SYNC ====================
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
        venues: Array.isArray(parsed.venues) ? parsed.venues : structuredClone(DEFAULT_STATE.venues),
        expenses: Array.isArray(parsed.expenses) ? parsed.expenses : structuredClone(DEFAULT_STATE.expenses),
        guests: Array.isArray(parsed.guests) ? parsed.guests : structuredClone(DEFAULT_STATE.guests),
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState(pushCloud = true) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (pushCloud && isSyncConfigured()) {
      pushToCloud(true);
    }
  }

  function isSyncConfigured() {
    return Boolean(syncConfig?.url && syncConfig?.key && syncConfig?.roomId);
  }

  function getSupabaseHeaders() {
    const headers = {
      "Content-Type": "application/json",
      apikey: syncConfig.key,
    };
    if (syncConfig.key && syncConfig.key.startsWith("eyJ")) {
      headers.Authorization = `Bearer ${syncConfig.key}`;
    }
    return headers;
  }

  async function pushToCloud(silent = false) {
    if (!isSyncConfigured()) return;
    const base = syncConfig.url.trim().replace(/\/+$/, "");
    const endpoint = `${base}/rest/v1/wedding_planner?on_conflict=id`;
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          ...getSupabaseHeaders(),
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify({
          id: syncConfig.roomId.trim(),
          data: state,
          updated_at: new Date().toISOString(),
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      updateSyncIndicator(true);
      if (!silent) showToast("Synced to Supabase!");
    } catch (err) {
      updateSyncIndicator(false);
      if (!silent) showToast(`Supabase sync failed: ${err.message}`);
    }
  }

  async function pullFromCloud(silent = false) {
    if (!isSyncConfigured()) return;
    const base = syncConfig.url.trim().replace(/\/+$/, "");
    const room = encodeURIComponent(syncConfig.roomId.trim());
    const endpoint = `${base}/rest/v1/wedding_planner?id=eq.${room}&select=data`;
    try {
      const res = await fetch(endpoint, {
        headers: getSupabaseHeaders(),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = await res.json();
      const data = rows?.[0]?.data;
      if (data && typeof data === "object") {
        state = {
          settings: { ...DEFAULT_STATE.settings, ...(data.settings || {}) },
          venues: Array.isArray(data.venues) ? data.venues : [],
          expenses: Array.isArray(data.expenses) ? data.expenses : [],
          guests: Array.isArray(data.guests) ? data.guests : [],
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        renderAll();
        updateSyncIndicator(true);
        if (!silent) showToast("Pulled latest data from Supabase!");
      } else if (!silent) {
        await pushToCloud(false);
      }
    } catch (err) {
      updateSyncIndicator(false);
      if (!silent) showToast(`Supabase pull failed: ${err.message}`);
    }
  }

  function updateSyncIndicator(connected) {
    const dot = document.getElementById("sync-status-dot");
    const label = document.getElementById("sync-status-label");
    if (isSyncConfigured() && connected) {
      dot.classList.add("connected");
      label.textContent = "Supabase Synced";
    } else if (isSyncConfigured()) {
      dot.classList.remove("connected");
      label.textContent = "Sync Configured";
    } else {
      dot.classList.remove("connected");
      label.textContent = "Local & Share";
    }
  }

  // ==================== COUNTDOWN ====================
  function updateCountdown() {
    const targetStr = state.settings.weddingDate || "2027-10-15";
    const target = new Date(`${targetStr}T16:00:00`);
    const now = new Date();
    const diffMs = Math.max(0, target.getTime() - now.getTime());

    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    const weeks = Math.floor(days / 7);
    const months = (days / 30.4375).toFixed(1);

    document.getElementById("cd-days").textContent = String(days);
    document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("cd-mins").textContent = String(mins).padStart(2, "0");
    document.getElementById("cd-secs").textContent = String(secs).padStart(2, "0");
    document.getElementById("header-days-left").textContent = `${days} days left`;
    document.getElementById("countdown-months-weeks").textContent =
      `${months} months • ${weeks} weeks remaining`;

    // Progress bar from 730 days (2 years) out down to 0
    const journeyTotalDays = 730;
    const pct = Math.min(100, Math.max(5, Math.round(((journeyTotalDays - days) / journeyTotalDays) * 100)));
    document.getElementById("countdown-progress-bar").style.width = `${pct}%`;

    const formattedDate = target.toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    document.querySelector(".hero-title").textContent = formattedDate;
    document.querySelector(".countdown-date").textContent = target.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  // ==================== RENDER: OVERVIEW ====================
  function renderOverview() {
    let totalQuoted = 0;
    let totalPaid = 0;
    state.expenses.forEach((exp) => {
      const t = getExpenseTotals(exp);
      totalQuoted += t.total;
      totalPaid += t.paid;
    });
    const totalLeft = Math.max(0, totalQuoted - totalPaid);
    const paidPct = totalQuoted > 0 ? Math.round((totalPaid / totalQuoted) * 100) : 0;

    document.getElementById("kpi-items-count").textContent = `${state.expenses.length} items`;
    document.getElementById("kpi-total-quoted").textContent = formatMoney(totalQuoted);
    document.getElementById("kpi-paid-pct").textContent = `${paidPct}%`;
    document.getElementById("kpi-budget-bar").style.width = `${paidPct}%`;
    document.getElementById("kpi-total-remaining").textContent = formatMoney(totalLeft);
    document.getElementById("kpi-total-paid").textContent = formatMoney(totalPaid);

    // Top Venue
    document.getElementById("kpi-venues-count").textContent = `${state.venues.length} venues`;
    if (state.venues.length > 0) {
      const sortedVenues = [...state.venues].sort(
        (a, b) => Number(getVenueAvgRating(b)) - Number(getVenueAvgRating(a))
      );
      const top = sortedVenues[0];
      document.getElementById("kpi-top-venue").textContent = top.name;
      document.getElementById("kpi-top-venue-rating").textContent =
        `★ ${getVenueAvgRating(top)} / 5.0 • ${formatMoney(top.baseCost)} base`;
    } else {
      document.getElementById("kpi-top-venue").textContent = "No venues yet";
      document.getElementById("kpi-top-venue-rating").textContent = "Add a venue to compare";
    }

    // Guests
    const totalGuests = state.guests.reduce((s, g) => s + (Number(g.count) || 1), 0);
    const sentGuests = state.guests
      .filter((g) => g.sent || g.status === "invited" || g.status === "confirmed")
      .reduce((s, g) => s + (Number(g.count) || 1), 0);
    const confirmedGuests = state.guests
      .filter((g) => g.status === "confirmed")
      .reduce((s, g) => s + (Number(g.count) || 1), 0);

    document.getElementById("kpi-invites-sent").textContent = `${sentGuests} sent`;
    document.getElementById("kpi-guests-confirmed").textContent = String(confirmedGuests);
    document.getElementById("kpi-guests-total-sub").textContent = `confirmed of ${totalGuests} total guests`;

    // Upcoming Due Payments
    const dueContainer = document.getElementById("overview-due-list");
    const unpaidItems = state.expenses
      .map((e) => ({ exp: e, totals: getExpenseTotals(e) }))
      .filter((item) => item.totals.left > 0)
      .sort((a, b) => (a.exp.dueDate || "9999-99-99").localeCompare(b.exp.dueDate || "9999-99-99"))
      .slice(0, 5);

    if (unpaidItems.length === 0) {
      dueContainer.innerHTML = `<div class="empty-state">All quoted items are fully paid!</div>`;
    } else {
      dueContainer.innerHTML = unpaidItems
        .map(({ exp, totals }) => {
          const dueText = exp.dueDate ? `Due ${exp.dueDate}` : "No due date";
          const badge = totals.isOverdue
            ? `<span class="status-pill status-overdue">Overdue</span>`
            : `<span class="status-pill status-partial">${totals.pct}% paid</span>`;
          return `
            <div class="due-row">
              <div>
                <div class="due-row-title">${escapeHtml(exp.title)}</div>
                <div class="due-row-meta">${escapeHtml(exp.vendor || exp.category)} • ${dueText}</div>
              </div>
              <div class="due-row-right">
                <div class="due-amount">${formatMoney(totals.left)} left</div>
                ${badge}
              </div>
            </div>
          `;
        })
        .join("");
    }

    // Category Breakdown
    const catContainer = document.getElementById("overview-category-bars");
    const catMap = {};
    state.expenses.forEach((e) => {
      const t = getExpenseTotals(e);
      if (!catMap[e.category]) catMap[e.category] = { total: 0, paid: 0 };
      catMap[e.category].total += t.total;
      catMap[e.category].paid += t.paid;
    });
    const entries = Object.entries(catMap).sort((a, b) => b[1].total - a[1].total);
    if (entries.length === 0) {
      catContainer.innerHTML = `<div class="empty-state">Add quotes in Budget &amp; Payments to see category breakdown.</div>`;
    } else {
      const maxTotal = Math.max(...entries.map(([, v]) => v.total), 1);
      catContainer.innerHTML = entries
        .map(([cat, v]) => {
          const barW = Math.round((v.total / maxTotal) * 100);
          return `
            <div class="cat-bar-item">
              <div class="cat-bar-top">
                <strong>${escapeHtml(cat)}</strong>
                <span>${formatMoney(v.paid)} / ${formatMoney(v.total)}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill sage" style="width: ${barW}%"></div>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  // ==================== RENDER: VENUES ====================
  function renderVenues() {
    const cardsEl = document.getElementById("venue-cards-container");
    const compareEl = document.getElementById("venue-compare-container");

    if (venueViewMode === "cards") {
      cardsEl.classList.remove("hidden");
      compareEl.classList.add("hidden");
    } else {
      cardsEl.classList.add("hidden");
      compareEl.classList.remove("hidden");
    }

    if (state.venues.length === 0) {
      cardsEl.innerHTML = `<div class="empty-state">No venues added yet. Click <strong>+ Add Venue</strong> to start comparing options like Safir Hotel.</div>`;
      document.getElementById("venue-compare-table-wrap").innerHTML =
        `<div class="empty-state">Add at least one venue to view the comparison matrix.</div>`;
      return;
    }

    cardsEl.innerHTML = state.venues
      .map((v) => {
        const avg = getVenueAvgRating(v);
        const ratingRows = RATING_CRITERIA.map((c) => {
          const score = Number(v.ratings?.[c.key]) || 0;
          const starsHtml = [1, 2, 3, 4, 5]
            .map(
              (n) =>
                `<button type="button" class="star-btn ${n <= score ? "filled" : ""}" data-rate-venue="${v.id}" data-rate-key="${c.key}" data-rate-val="${n}" title="Rate ${n} stars">★</button>`
            )
            .join("");
          return `
            <div class="rating-row">
              <span>${escapeHtml(c.label)}</span>
              <span class="stars interactive">${starsHtml}</span>
            </div>
          `;
        }).join("");

        const incChips = (v.included || [])
          .map((item) => `<span class="chip chip-included">✓ ${escapeHtml(item)}</span>`)
          .join("");
        const excChips = (v.excluded || [])
          .map((item) => `<span class="chip chip-excluded">✕ ${escapeHtml(item)}</span>`)
          .join("");

        return `
          <article class="venue-card ${v.shortlisted ? "shortlisted" : ""}">
            <div class="venue-top">
              <div>
                <h3 class="venue-name">${escapeHtml(v.name)} ${v.shortlisted ? "★" : ""}</h3>
                <div class="venue-loc">${escapeHtml(v.location || "Location not set")}</div>
              </div>
              <div class="venue-score-pill">★ ${avg} / 5</div>
            </div>

            <div class="venue-meta-row">
              <div><strong>Quote:</strong> ${formatMoney(v.baseCost)}</div>
              <div><strong>Capacity:</strong> ${v.capacity ? `${v.capacity} guests` : "—"}</div>
            </div>

            <div class="venue-ratings-box">${ratingRows}</div>

            <div>
              <div class="chips-section-title">Included by Venue (Internal)</div>
              <div class="chip-list">${incChips || '<span class="muted">None listed</span>'}</div>
            </div>

            <div>
              <div class="chips-section-title">Not Included (External Needed)</div>
              <div class="chip-list">${excChips || '<span class="muted">None listed</span>'}</div>
            </div>

            ${v.notes ? `<p class="muted" style="font-size:12.5px">${escapeHtml(v.notes)}</p>` : ""}

            <div class="venue-actions">
              <button class="btn btn-outline btn-sm" data-edit-venue="${v.id}" type="button">Edit Details</button>
              <button class="btn btn-ghost btn-sm danger-text" data-delete-venue="${v.id}" type="button">Delete</button>
            </div>
          </article>
        `;
      })
      .join("");

    // Render Comparison Matrix
    const matrixHeaders = state.venues
      .map(
        (v) =>
          `<th>${escapeHtml(v.name)} ${v.shortlisted ? "★" : ""}<br><span style="font-weight:500;text-transform:none">${formatMoney(v.baseCost)}</span></th>`
      )
      .join("");

    const ratingMatrixRows = RATING_CRITERIA.map((c) => {
      const cells = state.venues
        .map((v) => {
          const val = Number(v.ratings?.[c.key]) || 0;
          return `<td><span class="stars">${"★".repeat(val)}${"☆".repeat(5 - val)}</span> (${val}/5)</td>`;
        })
        .join("");
      return `<tr><td><strong>${escapeHtml(c.label)}</strong></td>${cells}</tr>`;
    }).join("");

    const avgRow = `<tr><td><strong>Overall Rating</strong></td>${state.venues
      .map((v) => `<td><strong>★ ${getVenueAvgRating(v)} / 5.0</strong></td>`)
      .join("")}</tr>`;

    const capacityRow = `<tr><td><strong>Max Capacity</strong></td>${state.venues
      .map((v) => `<td>${v.capacity ? `${v.capacity} guests` : "—"}</td>`)
      .join("")}</tr>`;

    const includedRow = `<tr><td><strong>Included (Internal)</strong></td>${state.venues
      .map(
        (v) =>
          `<td><div class="chip-list">${(v.included || [])
            .map((i) => `<span class="chip chip-included">✓ ${escapeHtml(i)}</span>`)
            .join("")}</div></td>`
      )
      .join("")}</tr>`;

    const excludedRow = `<tr><td><strong>Not Included (External)</strong></td>${state.venues
      .map(
        (v) =>
          `<td><div class="chip-list">${(v.excluded || [])
            .map((i) => `<span class="chip chip-excluded">✕ ${escapeHtml(i)}</span>`)
            .join("")}</div></td>`
      )
      .join("")}</tr>`;

    document.getElementById("venue-compare-table-wrap").innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Comparison Criteria</th>
            ${matrixHeaders}
          </tr>
        </thead>
        <tbody>
          ${avgRow}
          ${capacityRow}
          ${ratingMatrixRows}
          ${includedRow}
          ${excludedRow}
        </tbody>
      </table>
    `;
  }

  // ==================== RENDER: BUDGET & PAYMENTS ====================
  function renderBudget() {
    let totalQuoted = 0;
    let totalPaid = 0;
    let dueOrOverdueCount = 0;

    state.expenses.forEach((e) => {
      const t = getExpenseTotals(e);
      totalQuoted += t.total;
      totalPaid += t.paid;
      if (t.isOverdue || (e.dueDate && t.left > 0)) {
        const daysToDue = (new Date(e.dueDate) - new Date()) / 86400000;
        if (t.isOverdue || daysToDue <= 30) dueOrOverdueCount++;
      }
    });

    document.getElementById("budget-strip-total").textContent = formatMoney(totalQuoted);
    document.getElementById("budget-strip-paid").textContent = formatMoney(totalPaid);
    document.getElementById("budget-strip-left").textContent = formatMoney(Math.max(0, totalQuoted - totalPaid));
    document.getElementById("budget-strip-due").textContent = `${dueOrOverdueCount} items`;

    const search = document.getElementById("budget-search").value.trim().toLowerCase();
    const catFilter = document.getElementById("budget-filter-category").value;
    const statusFilter = document.getElementById("budget-filter-status").value;
    const sourceFilter = document.getElementById("budget-filter-source").value;

    const filtered = state.expenses.filter((e) => {
      const t = getExpenseTotals(e);
      if (catFilter !== "all" && e.category !== catFilter) return false;
      if (sourceFilter !== "all" && e.source !== sourceFilter) return false;
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (search) {
        const hay = `${e.title} ${e.vendor} ${e.category} ${e.notes}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const listEl = document.getElementById("expenses-list");
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">No cost items match your filters. Click <strong>+ Add Quote / Cost</strong> to log one.</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((e) => {
        const t = getExpenseTotals(e);
        const statusLabel = {
          paid: "Fully Paid",
          partial: "Partially Paid",
          unpaid: "Unpaid",
          overdue: "Overdue",
        }[t.status];

        const sourceBadge =
          e.source === "venue"
            ? `<span class="chip chip-included">Venue-Provided</span>`
            : `<span class="chip" style="background:var(--gold-soft);color:var(--gold)">External / Planner</span>`;

        return `
          <article class="expense-card">
            <div class="expense-head">
              <div>
                <h3 class="expense-title">${escapeHtml(e.title)}</h3>
                <div class="expense-vendor">${escapeHtml(e.vendor || "No vendor")} • ${escapeHtml(e.category)}</div>
              </div>
              <span class="status-pill status-${t.status}">${statusLabel}</span>
            </div>

            <div class="chip-list">
              ${sourceBadge}
              ${e.dueDate ? `<span class="chip" style="background:var(--bg-soft)">Due: ${e.dueDate}</span>` : ""}
            </div>

            <div class="expense-amounts">
              <div><span>Quoted</span><strong>${formatMoney(t.total)}</strong></div>
              <div><span>Paid</span><strong class="sage-text">${formatMoney(t.paid)}</strong></div>
              <div><span>Remaining</span><strong class="accent-text">${formatMoney(t.left)}</strong></div>
            </div>

            <div>
              <div class="progress-track">
                <div class="progress-fill ${t.status === "paid" ? "sage" : "gold"}" style="width:${t.pct}%"></div>
              </div>
            </div>

            ${e.notes ? `<p class="muted" style="font-size:12.5px">${escapeHtml(e.notes)}</p>` : ""}

            <div class="expense-footer">
              <button class="btn btn-primary btn-sm" data-log-payment="${e.id}" type="button">
                + Log Payment
              </button>
              <div>
                <button class="btn btn-ghost btn-sm" data-edit-expense="${e.id}" type="button">Edit</button>
                <button class="btn btn-ghost btn-sm danger-text" data-delete-expense="${e.id}" type="button">Delete</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // ==================== RENDER: GUESTS ====================
  function renderGuests() {
    const total = state.guests.reduce((s, g) => s + (Number(g.count) || 1), 0);
    const sent = state.guests
      .filter((g) => g.sent || g.status === "invited" || g.status === "confirmed")
      .reduce((s, g) => s + (Number(g.count) || 1), 0);
    const confirmed = state.guests
      .filter((g) => g.status === "confirmed")
      .reduce((s, g) => s + (Number(g.count) || 1), 0);
    const awaiting = state.guests
      .filter((g) => g.status === "invited" || g.status === "not_sent")
      .reduce((s, g) => s + (Number(g.count) || 1), 0);
    const declined = state.guests
      .filter((g) => g.status === "declined")
      .reduce((s, g) => s + (Number(g.count) || 1), 0);

    document.getElementById("guest-stat-total").textContent = String(total);
    document.getElementById("guest-stat-sent").textContent = String(sent);
    document.getElementById("guest-stat-confirmed").textContent = String(confirmed);
    document.getElementById("guest-stat-pending").textContent = `${awaiting} / ${declined}`;

    const search = document.getElementById("guest-search").value.trim().toLowerCase();
    const sideFilter = document.getElementById("guest-filter-side").value;
    const statusFilter = document.getElementById("guest-filter-status").value;

    const filtered = state.guests.filter((g) => {
      if (sideFilter !== "all" && g.side !== sideFilter) return false;
      if (statusFilter !== "all" && g.status !== statusFilter) return false;
      if (search) {
        const hay = `${g.name} ${g.group} ${g.notes}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const tbody = document.getElementById("guest-table-body");
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:24px" class="muted">No guests match your filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((g) => {
        const statusSelect = `
          <select class="input" style="padding:5px 8px;font-size:12.5px" data-guest-status="${g.id}">
            <option value="not_sent" ${g.status === "not_sent" ? "selected" : ""}>Not Invited Yet</option>
            <option value="invited" ${g.status === "invited" ? "selected" : ""}>Invitation Sent</option>
            <option value="confirmed" ${g.status === "confirmed" ? "selected" : ""}>Confirmed</option>
            <option value="declined" ${g.status === "declined" ? "selected" : ""}>Declined</option>
          </select>
        `;
        return `
          <tr>
            <td><strong>${escapeHtml(g.name)}</strong></td>
            <td>${escapeHtml(g.side)}</td>
            <td>${escapeHtml(g.group || "—")}</td>
            <td><strong>${Number(g.count) || 1}</strong></td>
            <td>
              <label class="checkbox-row">
                <input type="checkbox" data-guest-sent="${g.id}" ${g.sent ? "checked" : ""} />
                <span>${g.sent ? "Sent" : "No"}</span>
              </label>
            </td>
            <td>${statusSelect}</td>
            <td class="muted">${escapeHtml(g.notes || "—")}</td>
            <td class="text-right">
              <button class="btn btn-ghost btn-sm" data-edit-guest="${g.id}" type="button">Edit</button>
              <button class="btn btn-ghost btn-sm danger-text" data-delete-guest="${g.id}" type="button">✕</button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderAll() {
    updateCountdown();
    renderOverview();
    renderVenues();
    renderBudget();
    renderGuests();
  }

  // ==================== MODALS & FORMS ====================
  function openModal(id) {
    document.getElementById(id).classList.remove("hidden");
  }

  function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
  }

  function openVenueModal(venue = null) {
    document.getElementById("modal-venue-title").textContent = venue ? `Edit ${venue.name}` : "Add Venue";
    document.getElementById("venue-id").value = venue ? venue.id : "";
    document.getElementById("venue-name").value = venue ? venue.name : "";
    document.getElementById("venue-location").value = venue ? venue.location || "" : "";
    document.getElementById("venue-base-cost").value = venue ? venue.baseCost || "" : "";
    document.getElementById("venue-capacity").value = venue ? venue.capacity || "" : "";
    document.getElementById("venue-shortlisted").checked = Boolean(venue?.shortlisted);
    document.getElementById("venue-included").value = venue ? (venue.included || []).join("\n") : "";
    document.getElementById("venue-excluded").value = venue ? (venue.excluded || []).join("\n") : "";
    document.getElementById("venue-notes").value = venue ? venue.notes || "" : "";

    const ratingBox = document.getElementById("venue-rating-inputs");
    ratingBox.innerHTML = RATING_CRITERIA.map((c) => {
      const val = venue?.ratings?.[c.key] ?? 4;
      return `
        <div class="rating-input-item">
          <span>${escapeHtml(c.label)}</span>
          <select class="input" style="width:82px;padding:4px 8px" data-rating-input="${c.key}">
            ${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n === val ? "selected" : ""}>${n} ★</option>`).join("")}
          </select>
        </div>
      `;
    }).join("");

    openModal("modal-venue");
  }

  function openExpenseModal(exp = null) {
    document.getElementById("modal-expense-title").textContent = exp ? "Edit Quote / Cost" : "Add Quote / Cost";
    document.getElementById("expense-id").value = exp ? exp.id : "";
    document.getElementById("expense-title").value = exp ? exp.title : "";
    document.getElementById("expense-category").value = exp ? exp.category : CATEGORIES[0];
    document.getElementById("expense-source").value = exp ? exp.source || "external" : "external";
    document.getElementById("expense-vendor").value = exp ? exp.vendor || "" : "";
    document.getElementById("expense-amount").value = exp ? exp.amount : "";
    document.getElementById("expense-due").value = exp ? exp.dueDate || "" : "";
    document.getElementById("expense-initial-paid").value = "";
    document.getElementById("expense-initial-paid").closest(".form-group").style.display = exp ? "none" : "flex";
    document.getElementById("expense-notes").value = exp ? exp.notes || "" : "";
    openModal("modal-expense");
  }

  function openPaymentModal(expenseId) {
    const exp = state.expenses.find((e) => e.id === expenseId);
    if (!exp) return;
    const t = getExpenseTotals(exp);
    document.getElementById("payment-expense-id").value = exp.id;
    document.getElementById("payment-amount").value = t.left > 0 ? t.left : "";
    document.getElementById("payment-date").value = new Date().toISOString().slice(0, 10);
    document.getElementById("payment-note").value = "";

    document.getElementById("payment-modal-summary").innerHTML = `
      <div>
        <strong>${escapeHtml(exp.title)}</strong>
        <div class="muted" style="font-size:12.5px">Quoted: ${formatMoney(t.total)} • Paid: ${formatMoney(t.paid)}</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:11px;color:var(--ink-muted)">REMAINING</div>
        <strong class="accent-text" style="font-size:18px">${formatMoney(t.left)}</strong>
      </div>
    `;

    const historyEl = document.getElementById("payment-history-list");
    const payments = exp.payments || [];
    if (payments.length === 0) {
      historyEl.innerHTML = `<p class="muted">No payments logged yet.</p>`;
    } else {
      historyEl.innerHTML = payments
        .map(
          (p) => `
          <div class="payment-history-row">
            <div>
              <strong>${formatMoney(p.amount)}</strong>
              <span class="muted"> • ${escapeHtml(p.date)} ${p.note ? `(${escapeHtml(p.note)})` : ""}</span>
            </div>
            <button class="btn btn-ghost btn-sm danger-text" data-delete-payment="${p.id}" data-exp-id="${exp.id}" type="button">✕</button>
          </div>
        `
        )
        .join("");
    }
    openModal("modal-payment");
  }

  function openGuestModal(guest = null) {
    document.getElementById("modal-guest-title").textContent = guest ? "Edit Guest" : "Add Guest / Party";
    document.getElementById("guest-id").value = guest ? guest.id : "";
    document.getElementById("guest-name").value = guest ? guest.name : "";
    document.getElementById("guest-side").value = guest ? guest.side : "Gabi";
    document.getElementById("guest-group").value = guest ? guest.group || "" : "";
    document.getElementById("guest-count").value = guest ? guest.count : 1;
    document.getElementById("guest-status").value = guest ? guest.status : "not_sent";
    document.getElementById("guest-sent").checked = Boolean(guest?.sent);
    document.getElementById("guest-notes").value = guest ? guest.notes || "" : "";
    openModal("modal-guest");
  }

  // ==================== EVENT LISTENERS ====================
  function initSelectOptions() {
    const filterCat = document.getElementById("budget-filter-category");
    const expCat = document.getElementById("expense-category");
    CATEGORIES.forEach((c) => {
      filterCat.insertAdjacentHTML("beforeend", `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`);
      expCat.insertAdjacentHTML("beforeend", `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`);
    });
  }

  function switchTab(tabName) {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });
  }

  function bindEvents() {
    // Tabs
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
    document.querySelectorAll("[data-goto-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.gotoTab));
    });

    // Modal close buttons & backdrop click
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.add("hidden");
      });
    });

    // Venue View Toggle & Add
    document.getElementById("btn-venue-cards-view").addEventListener("click", () => {
      venueViewMode = "cards";
      document.getElementById("btn-venue-cards-view").classList.add("active");
      document.getElementById("btn-venue-compare-view").classList.remove("active");
      renderVenues();
    });
    document.getElementById("btn-venue-compare-view").addEventListener("click", () => {
      venueViewMode = "compare";
      document.getElementById("btn-venue-compare-view").classList.add("active");
      document.getElementById("btn-venue-cards-view").classList.remove("active");
      renderVenues();
    });
    document.getElementById("btn-add-venue").addEventListener("click", () => openVenueModal());

    // Venue Card Delegated Actions
    document.getElementById("venue-cards-container").addEventListener("click", (e) => {
      const starBtn = e.target.closest("[data-rate-venue]");
      if (starBtn) {
        const venue = state.venues.find((v) => v.id === starBtn.dataset.rateVenue);
        if (venue) {
          venue.ratings = venue.ratings || {};
          venue.ratings[starBtn.dataset.rateKey] = Number(starBtn.dataset.rateVal);
          saveState();
          renderVenues();
          renderOverview();
        }
        return;
      }
      const editBtn = e.target.closest("[data-edit-venue]");
      if (editBtn) {
        const venue = state.venues.find((v) => v.id === editBtn.dataset.editVenue);
        if (venue) openVenueModal(venue);
        return;
      }
      const delBtn = e.target.closest("[data-delete-venue]");
      if (delBtn) {
        if (confirm("Delete this venue?")) {
          state.venues = state.venues.filter((v) => v.id !== delBtn.dataset.deleteVenue);
          saveState();
          renderAll();
          showToast("Venue removed.");
        }
      }
    });

    // Save Venue Form
    document.getElementById("form-venue").addEventListener("submit", (e) => {
      e.preventDefault();
      const id = document.getElementById("venue-id").value;
      const ratings = {};
      document.querySelectorAll("[data-rating-input]").forEach((sel) => {
        ratings[sel.dataset.ratingInput] = Number(sel.value);
      });

      const payload = {
        id: id || uid("v"),
        name: document.getElementById("venue-name").value.trim(),
        location: document.getElementById("venue-location").value.trim(),
        baseCost: Number(document.getElementById("venue-base-cost").value) || 0,
        capacity: Number(document.getElementById("venue-capacity").value) || 0,
        shortlisted: document.getElementById("venue-shortlisted").checked,
        ratings,
        included: parseListInput(document.getElementById("venue-included").value),
        excluded: parseListInput(document.getElementById("venue-excluded").value),
        notes: document.getElementById("venue-notes").value.trim(),
      };

      if (id) {
        state.venues = state.venues.map((v) => (v.id === id ? payload : v));
        showToast("Venue updated.");
      } else {
        state.venues.push(payload);
        showToast("Venue added.");
      }
      saveState();
      closeModal("modal-venue");
      renderAll();
    });

    // Budget Filters & Add
    document.getElementById("btn-add-expense").addEventListener("click", () => openExpenseModal());
    ["budget-search", "budget-filter-category", "budget-filter-status", "budget-filter-source"].forEach((id) => {
      document.getElementById(id).addEventListener("input", renderBudget);
      document.getElementById(id).addEventListener("change", renderBudget);
    });

    // Expenses Delegated Actions
    document.getElementById("expenses-list").addEventListener("click", (e) => {
      const payBtn = e.target.closest("[data-log-payment]");
      if (payBtn) return openPaymentModal(payBtn.dataset.logPayment);

      const editBtn = e.target.closest("[data-edit-expense]");
      if (editBtn) {
        const exp = state.expenses.find((x) => x.id === editBtn.dataset.editExpense);
        if (exp) openExpenseModal(exp);
        return;
      }

      const delBtn = e.target.closest("[data-delete-expense]");
      if (delBtn) {
        if (confirm("Delete this quote / cost item?")) {
          state.expenses = state.expenses.filter((x) => x.id !== delBtn.dataset.deleteExpense);
          saveState();
          renderAll();
          showToast("Cost item deleted.");
        }
      }
    });

    // Save Expense Form
    document.getElementById("form-expense").addEventListener("submit", (e) => {
      e.preventDefault();
      const id = document.getElementById("expense-id").value;
      const existing = id ? state.expenses.find((x) => x.id === id) : null;
      const initialPaid = Number(document.getElementById("expense-initial-paid").value) || 0;

      const payments = existing
        ? existing.payments || []
        : initialPaid > 0
        ? [{ id: uid("p"), amount: initialPaid, date: new Date().toISOString().slice(0, 10), note: "Initial Deposit" }]
        : [];

      const payload = {
        id: id || uid("e"),
        title: document.getElementById("expense-title").value.trim(),
        category: document.getElementById("expense-category").value,
        source: document.getElementById("expense-source").value,
        vendor: document.getElementById("expense-vendor").value.trim(),
        amount: Number(document.getElementById("expense-amount").value) || 0,
        dueDate: document.getElementById("expense-due").value,
        notes: document.getElementById("expense-notes").value.trim(),
        payments,
      };

      if (id) {
        state.expenses = state.expenses.map((x) => (x.id === id ? payload : x));
        showToast("Quote updated.");
      } else {
        state.expenses.unshift(payload);
        showToast("Quote added.");
      }
      saveState();
      closeModal("modal-expense");
      renderAll();
    });

    // Record Payment Form
    document.getElementById("form-payment").addEventListener("submit", (e) => {
      e.preventDefault();
      const expId = document.getElementById("payment-expense-id").value;
      const exp = state.expenses.find((x) => x.id === expId);
      if (!exp) return;

      const amt = Number(document.getElementById("payment-amount").value) || 0;
      if (amt <= 0) return;

      exp.payments = exp.payments || [];
      exp.payments.push({
        id: uid("p"),
        amount: amt,
        date: document.getElementById("payment-date").value,
        note: document.getElementById("payment-note").value.trim(),
      });

      saveState();
      openPaymentModal(expId);
      renderAll();
      showToast(`Recorded payment of ${formatMoney(amt)}.`);
    });

    // Delete Payment from History
    document.getElementById("payment-history-list").addEventListener("click", (e) => {
      const delBtn = e.target.closest("[data-delete-payment]");
      if (!delBtn) return;
      const exp = state.expenses.find((x) => x.id === delBtn.dataset.expId);
      if (!exp) return;
      exp.payments = (exp.payments || []).filter((p) => p.id !== delBtn.dataset.deletePayment);
      saveState();
      openPaymentModal(exp.id);
      renderAll();
      showToast("Payment removed.");
    });

    // Guests
    document.getElementById("btn-add-guest").addEventListener("click", () => openGuestModal());
    ["guest-search", "guest-filter-side", "guest-filter-status"].forEach((id) => {
      document.getElementById(id).addEventListener("input", renderGuests);
      document.getElementById(id).addEventListener("change", renderGuests);
    });

    document.getElementById("guest-table-body").addEventListener("change", (e) => {
      const sentCb = e.target.closest("[data-guest-sent]");
      if (sentCb) {
        const g = state.guests.find((x) => x.id === sentCb.dataset.guestSent);
        if (g) {
          g.sent = sentCb.checked;
          if (g.sent && g.status === "not_sent") g.status = "invited";
          if (!g.sent && g.status === "invited") g.status = "not_sent";
          saveState();
          renderAll();
        }
        return;
      }
      const statusSel = e.target.closest("[data-guest-status]");
      if (statusSel) {
        const g = state.guests.find((x) => x.id === statusSel.dataset.guestStatus);
        if (g) {
          g.status = statusSel.value;
          if (g.status === "invited" || g.status === "confirmed") g.sent = true;
          saveState();
          renderAll();
        }
      }
    });

    document.getElementById("guest-table-body").addEventListener("click", (e) => {
      const editBtn = e.target.closest("[data-edit-guest]");
      if (editBtn) {
        const g = state.guests.find((x) => x.id === editBtn.dataset.editGuest);
        if (g) openGuestModal(g);
        return;
      }
      const delBtn = e.target.closest("[data-delete-guest]");
      if (delBtn) {
        if (confirm("Remove this guest?")) {
          state.guests = state.guests.filter((x) => x.id !== delBtn.dataset.deleteGuest);
          saveState();
          renderAll();
          showToast("Guest removed.");
        }
      }
    });

    document.getElementById("form-guest").addEventListener("submit", (e) => {
      e.preventDefault();
      const id = document.getElementById("guest-id").value;
      const status = document.getElementById("guest-status").value;
      const sent = document.getElementById("guest-sent").checked || status === "invited" || status === "confirmed";

      const payload = {
        id: id || uid("g"),
        name: document.getElementById("guest-name").value.trim(),
        side: document.getElementById("guest-side").value,
        group: document.getElementById("guest-group").value.trim(),
        count: Math.max(1, Number(document.getElementById("guest-count").value) || 1),
        status,
        sent,
        notes: document.getElementById("guest-notes").value.trim(),
      };

      if (id) {
        state.guests = state.guests.map((x) => (x.id === id ? payload : x));
        showToast("Guest updated.");
      } else {
        state.guests.push(payload);
        showToast("Guest added.");
      }
      saveState();
      closeModal("modal-guest");
      renderAll();
    });

    // Settings Modal
    document.getElementById("btn-settings-modal").addEventListener("click", () => {
      document.getElementById("setting-currency").value = state.settings.currency || "$";
      document.getElementById("setting-date").value = state.settings.weddingDate || "2027-10-15";
      openModal("modal-settings");
    });

    document.getElementById("form-settings").addEventListener("submit", (e) => {
      e.preventDefault();
      state.settings.currency = document.getElementById("setting-currency").value;
      state.settings.weddingDate = document.getElementById("setting-date").value;
      saveState();
      closeModal("modal-settings");
      renderAll();
      showToast("Settings saved.");
    });

    // Sync & Share Modal
    document.getElementById("btn-sync-modal").addEventListener("click", () => {
      document.getElementById("sync-supabase-url").value = syncConfig.url || "";
      document.getElementById("sync-supabase-key").value = syncConfig.key || "";
      document.getElementById("sync-room-id").value = syncConfig.roomId || "gabi-mina-2027";
      openModal("modal-sync");
    });

    document.getElementById("btn-save-sync-url").addEventListener("click", async () => {
      syncConfig = {
        url: document.getElementById("sync-supabase-url").value.trim(),
        key: document.getElementById("sync-supabase-key").value.trim(),
        roomId: document.getElementById("sync-room-id").value.trim() || "gabi-mina-2027",
      };
      localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(syncConfig));
      updateSyncIndicator(false);
      if (isSyncConfigured()) {
        await pullFromCloud(false);
      } else {
        showToast("Please enter both Supabase URL and Key.");
      }
    });

    document.getElementById("btn-sync-push").addEventListener("click", () => pushToCloud(false));
    document.getElementById("btn-sync-pull").addEventListener("click", () => pullFromCloud(false));
    document.getElementById("btn-sync-disconnect").addEventListener("click", () => {
      syncConfig = { url: "", key: "", roomId: "gabi-mina-2027" };
      localStorage.removeItem(SYNC_CONFIG_KEY);
      document.getElementById("sync-supabase-url").value = "";
      document.getElementById("sync-supabase-key").value = "";
      updateSyncIndicator(false);
      showToast("Disconnected from Supabase.");
    });

    document.getElementById("btn-export-json").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gabi-mina-wedding-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Backup downloaded!");
    });

    document.getElementById("input-import-json").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (!data || !Array.isArray(data.venues) || !Array.isArray(data.expenses)) {
            throw new Error("Invalid wedding planner backup file.");
          }
          state = {
            settings: { ...DEFAULT_STATE.settings, ...(data.settings || {}) },
            venues: data.venues,
            expenses: data.expenses,
            guests: Array.isArray(data.guests) ? data.guests : [],
          };
          saveState();
          renderAll();
          closeModal("modal-sync");
          showToast("Backup imported successfully!");
        } catch (err) {
          showToast(`Import error: ${err.message}`);
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    document.getElementById("btn-reset-demo").addEventListener("click", () => {
      if (confirm("Reset to the default sample data (Safir Hotel, sample quotes & guests)?")) {
        state = structuredClone(DEFAULT_STATE);
        saveState();
        renderAll();
        closeModal("modal-sync");
        showToast("Sample data restored.");
      }
    });
  }

  // ==================== BOOTSTRAP ====================
  initSelectOptions();
  bindEvents();
  updateSyncIndicator(isSyncConfigured());
  renderAll();
  setInterval(updateCountdown, 1000);
  if (isSyncConfigured()) {
    pullFromCloud(true);
  }
})();
