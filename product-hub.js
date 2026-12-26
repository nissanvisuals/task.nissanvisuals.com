(() => {
  const HUB_KEY = "nv_product_video_hub_v1";
  const COMPANIES_KEY = "nv_companies_v1";

  const normalizeUrl = (url) => {
    try {
      const u = new URL(url.trim());
      u.hash = "";
      return (u.origin + u.pathname + u.search).toLowerCase().replace(/\/+$/, "");
    } catch {
      return url.trim().toLowerCase().replace(/\/+$/, "");
    }
  };

  const loadCompanies = () => {
    try {
      const list = JSON.parse(localStorage.getItem(COMPANIES_KEY) || "[]");
      return list.length ? list : ["Imam Cycle Store ICS"];
    } catch {
      return ["Imam Cycle Store ICS"];
    }
  };

  const saveCompanies = (list) => localStorage.setItem(COMPANIES_KEY, JSON.stringify(list));

  const loadHub = () => {
    try { return JSON.parse(localStorage.getItem(HUB_KEY) || "{}"); }
    catch { return {}; }
  };

  const saveHub = (data) => localStorage.setItem(HUB_KEY, JSON.stringify(data));

  const companySelect = document.getElementById("companySelect");
  const getCompany = () => companySelect.value;

  const syncCompanySelect = () => {
    const current = companySelect.value;
    const list = loadCompanies();
    companySelect.innerHTML = list.map((c) => `<option value="${c}">${c}</option>`).join("");
    if (list.includes(current)) companySelect.value = current;
    syncReportLink();
  };

  const syncReportLink = () => {
    const comp = encodeURIComponent(getCompany());
    const month = encodeURIComponent(document.getElementById("monthInput").value || "2026-12");
    const url = `${window.location.origin}/report.html?company=${comp}&month=${month}`;
    document.getElementById("reportUrlInput").value = url;
    document.getElementById("openReportLink").href = url;
  };

  const switchView = (view) => {
    const isProducts = view === "products";
    document.getElementById("trackerView").classList.toggle("hidden", isProducts);
    document.getElementById("productsView").classList.toggle("hidden", !isProducts);
    document.querySelectorAll(".view-btn").forEach((btn) => {
      const active = btn.dataset.view === view;
      btn.className = `view-btn px-3 py-1.5 rounded-md text-sm font-medium ${
        active ? "bg-indigo-600 text-white" : "text-slate-300 hover:text-white"
      }`;
    });
    if (isProducts) renderHub();
  };

  const renderHub = () => {
    const comp = getCompany();
    const hub = loadHub();
    const items = hub[comp] || [];
    const q = (document.getElementById("hubSearch").value || "").trim().toLowerCase();
    const filter = document.getElementById("hubFilter").value;

    const total = items.length;
    const shorts = items.filter((i) => i.category === "short_uploaded").length;
    const reviews = items.filter((i) => i.category === "review_video").length;
    const doneReviews = items.filter((i) => i.reviewStatus === "reviewed").length;

    document.getElementById("hubStats").innerHTML = [
      ["মোট এন্ট্রি", total],
      ["Short Uploaded", shorts],
      ["Review Video", reviews],
      ["রিভিউ সম্পন্ন", doneReviews],
    ].map(([label, val]) => `
      <div class="rounded-xl border border-slate-800 bg-[#111520] p-4">
        <div class="text-xs text-slate-400">${label}</div>
        <div class="text-2xl font-bold text-white mt-1">${val}</div>
      </div>
    `).join("");

    const filtered = items.filter((i) => {
      const matchCat = filter === "all" || i.category === filter;
      const matchQ = !q || i.product.toLowerCase().includes(q) || i.url.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    const container = document.getElementById("hubItems");
    if (!filtered.length) {
      container.innerHTML = `<p class="text-sm text-slate-400">এই ফিল্টারে কোনো প্রোডাক্ট ভিডিও নেই।</p>`;
      return;
    }

    container.innerHTML = filtered.map((it) => `
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/70 p-3">
        <div class="space-y-1 min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-semibold text-white">${it.product}</span>
            <span class="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-200">${it.category}</span>
            <span class="text-xs px-2 py-0.5 rounded ${
              it.reviewStatus === "reviewed"
                ? "bg-emerald-950 text-emerald-300 border border-emerald-700/40"
                : "bg-amber-950 text-amber-300 border border-amber-700/40"
            }">${it.reviewStatus === "reviewed" ? "Reviewed (Skip)" : "রিভিউ বাকি"}</span>
          </div>
          <a href="${it.url}" target="_blank" class="text-xs text-sky-400 hover:underline break-all">${it.url}</a>
          ${it.note ? `<div class="text-xs text-slate-400">${it.note}</div>` : ""}
        </div>
        <div class="flex items-center gap-2">
          <button data-toggle-id="${it.id}" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-white">
            ${it.reviewStatus === "reviewed" ? "Pending করো" : "Reviewed মার্ক"}
          </button>
          <button data-del-id="${it.id}" class="px-2.5 py-1 rounded bg-rose-950 hover:bg-rose-900 text-xs text-rose-200">
            মুছুন
          </button>
        </div>
      </div>
    `).join("");
  };

  document.getElementById("viewSwitch").addEventListener("click", (e) => {
    const btn = e.target.closest(".view-btn");
    if (btn) switchView(btn.dataset.view);
  });

  document.getElementById("addCompanyBtn").addEventListener("click", () => {
    const name = prompt("নতুন কোম্পানির নাম লিখুন:");
    if (!name || !name.trim()) return;
    const list = loadCompanies();
    const clean = name.trim();
    if (!list.includes(clean)) {
      list.push(clean);
      saveCompanies(list);
    }
    companySelect.value = clean;
    syncCompanySelect();
    renderHub();
  });

  companySelect.addEventListener("change", () => {
    syncReportLink();
    renderHub();
  });
  document.getElementById("monthInput").addEventListener("change", syncReportLink);

  document.getElementById("copyReportBtn").addEventListener("click", () => {
    navigator.clipboard?.writeText(document.getElementById("reportUrlInput").value);
  });

  document.getElementById("productVideoForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const product = document.getElementById("prodName").value.trim();
    const category = document.getElementById("prodCategory").value;
    const url = document.getElementById("prodUrl").value.trim();
    const reviewStatus = document.getElementById("prodReviewStatus").value;
    const note = document.getElementById("prodNote").value.trim();
    const feedback = document.getElementById("hubFeedback");

    const comp = getCompany();
    const hub = loadHub();
    hub[comp] = hub[comp] || [];

    const norm = normalizeUrl(url);
    const existing = hub[comp].find((x) => normalizeUrl(x.url) === norm);
    if (existing && existing.reviewStatus === "reviewed" && reviewStatus === "reviewed") {
      feedback.className = "text-sm text-amber-300";
      feedback.textContent = `সতর্কতা: "${existing.product}"-এর এই লিংকটি ইতিমধ্যে Reviewed হিসেবে আছে—আবার রিভিউ করার দরকার নেই।`;
      return;
    }

    hub[comp].unshift({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      product,
      category,
      url,
      reviewStatus,
      note,
      createdAt: new Date().toISOString(),
    });
    saveHub(hub);
    feedback.className = "text-sm text-emerald-300";
    feedback.textContent = "সেভ হয়েছে (ডুপ্লিকেট চেক সম্পন্ন)।";
    document.getElementById("prodUrl").value = "";
    document.getElementById("prodNote").value = "";
    renderHub();
  });

  document.getElementById("hubItems").addEventListener("click", (e) => {
    const comp = getCompany();
    const hub = loadHub();
    hub[comp] = hub[comp] || [];

    const toggleId = e.target.dataset.toggleId;
    if (toggleId) {
      const target = hub[comp].find((x) => x.id === toggleId);
      if (target) target.reviewStatus = target.reviewStatus === "reviewed" ? "pending" : "reviewed";
      saveHub(hub);
      renderHub();
      return;
    }

    const delId = e.target.dataset.delId;
    if (delId) {
      hub[comp] = hub[comp].filter((x) => x.id !== delId);
      saveHub(hub);
      renderHub();
    }
  });

  document.getElementById("hubSearch").addEventListener("input", renderHub);
  document.getElementById("hubFilter").addEventListener("change", renderHub);

  document.getElementById("exportAllBtn").addEventListener("click", () => {
    const dump = {
      exportedAt: new Date().toISOString(),
      companies: loadCompanies(),
      productVideoHub: loadHub(),
      localStorageKeys: Object.keys(localStorage).reduce((acc, k) => {
        acc[k] = localStorage.getItem(k);
        return acc;
      }, {}),
    };
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `work-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  });

  document.getElementById("importJsonInput").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.localStorageKeys && typeof data.localStorageKeys === "object") {
        Object.entries(data.localStorageKeys).forEach(([k, v]) => {
          if (typeof v === "string") localStorage.setItem(k, v);
        });
      }
      if (data.productVideoHub) saveHub(data.productVideoHub);
      if (data.companies) saveCompanies(data.companies);
      syncCompanySelect();
      renderHub();
      alert("JSON ব্যাকআপ সফলভাবে রিস্টোর হয়েছে।");
    } catch {
      alert("সঠিক JSON ফাইল নয়।");
    }
  });

  syncCompanySelect();
})();
