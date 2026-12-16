function forceScrollToHeroTop() {
  const htmlEl = document.documentElement;
  const prevBehavior = htmlEl.style.scrollBehavior;
  htmlEl.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  requestAnimationFrame(() => {
    htmlEl.style.scrollBehavior = prevBehavior;
  });
}

document.addEventListener("DOMContentLoaded", function () {
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }
  if (window.location.hash) {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  forceScrollToHeroTop();

  // Keep section links scrolling smoothly without writing #hash into the URL
  document
    .querySelectorAll('a[href^="#"]:not([data-auth-modal]):not([data-toggle-markets]):not([data-open-news]):not([data-open-security]):not(#step-detail-action)')
    .forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href) return;
        if (href === "#") {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

  // --- 1. Mobile Drawer Navigation ---
  const burgerBtn = document.getElementById("burger-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link, .mobile-actions a");

  function toggleMobileMenu(forceState) {
    if (!burgerBtn || !mobileMenu) return;
    const isActive = forceState !== undefined
      ? forceState
      : !burgerBtn.classList.contains("is-active");

    burgerBtn.classList.toggle("is-active", isActive);
    burgerBtn.setAttribute("aria-expanded", String(isActive));
    mobileMenu.classList.toggle("is-active", isActive);
    document.body.classList.toggle("no-scroll", isActive);
  }

  if (burgerBtn && mobileMenu) {
    burgerBtn.addEventListener("click", () => toggleMobileMenu());

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => toggleMobileMenu(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && burgerBtn.classList.contains("is-active")) {
        toggleMobileMenu(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1024 && burgerBtn.classList.contains("is-active")) {
        toggleMobileMenu(false);
      }
    }, { passive: true });
  }

  // --- 2. Interactive Registration / Login Modal & Personal Cabinet ---
  const CABINET_STORAGE_KEY = "zerocoin-cabinet-v2";
  const AVATAR_EMOJIS = ["🚀", "💎", "🦊", "⚡", "👑", "🐉", "🐱", "🌌", "🔥", "🛸"];
  const CORE_WALLET_COINS = ["BTC", "ETH", "SOL", "TON", "BNB", "XRP", "ADA"];
  const MARKET_COINS = {
    BTC:  { name: "Bitcoin",   price: 63362.92, change: "-0.85%", color: "#f59e0b", chart: [48, 44, 52, 39, 43, 30, 26] },
    ETH:  { name: "Ethereum",  price: 1865.00,  change: "-0.44%", color: "#3b82f6", chart: [42, 46, 38, 41, 33, 35, 29] },
    BNB:  { name: "BNB",       price: 609.89,   change: "+1.58%", color: "#eab308", chart: [56, 50, 52, 40, 34, 24, 18] },
    SOL:  { name: "Solana",    price: 131.33,   change: "-1.35%", color: "#00d2ff", chart: [32, 36, 44, 41, 49, 46, 52] },
    XRP:  { name: "XRP",       price: 0.52,     change: "-0.90%", color: "#64748b", chart: [38, 42, 39, 46, 44, 50, 48] },
    ADA:  { name: "Cardano",   price: 0.68,     change: "+2.45%", color: "#2563eb", chart: [58, 50, 54, 38, 42, 22, 14] },
    AVAX: { name: "Avalanche", price: 34.18,    change: "+3.12%", color: "#ef4444", chart: [60, 48, 50, 34, 36, 18, 12] },
    TON:  { name: "Toncoin",   price: 5.84,     change: "+4.06%", color: "#0ea5e9", chart: [56, 58, 42, 44, 26, 28, 10] },
    DOGE: { name: "Dogecoin",  price: 0.19,     change: "-1.12%", color: "#d97706", chart: [24, 32, 28, 42, 38, 52, 48] },
    LINK: { name: "Chainlink", price: 18.42,    change: "+1.94%", color: "#1d4ed8", chart: [50, 54, 38, 40, 26, 28, 18] }
  };

  function loadCabinetState() {
    try {
      const rawV2 = localStorage.getItem(CABINET_STORAGE_KEY);
      if (rawV2) return JSON.parse(rawV2);
      const rawV1 = localStorage.getItem("zerocoin-cabinet-v1");
      if (rawV1) {
        const prev = JSON.parse(rawV1);
        if (prev && prev.user) {
          prev.balances = Object.assign({ USDT: 7850, BTC: 0.008, ETH: 0.35, SOL: 2.5, TON: 55, BNB: 0.5, XRP: 180 }, prev.balances || {});
          saveCabinetState(prev);
          return prev;
        }
      }
    } catch (e) {}
    return null;
  }

  function saveCabinetState(state) {
    try {
      if (state) {
        localStorage.setItem(CABINET_STORAGE_KEY, JSON.stringify(state));
      } else {
        localStorage.removeItem(CABINET_STORAGE_KEY);
        localStorage.removeItem("zerocoin-cabinet-v1");
      }
    } catch (e) {}
  }

  function createInitialAccount(nickname, email) {
    const cleanName = nickname || "Трейдер";
    const nowTime = new Date().toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
    return {
      user: {
        name: cleanName,
        email: email || "trader@zerocoin.io",
        address: "ZC-0x7F4A...9E2C"
      },
      currency: "USD",
      balances: {
        USDT: 7850,
        BTC: 0.008,
        ETH: 0.35,
        SOL: 2.5,
        TON: 55,
        BNB: 0.5,
        XRP: 180
      },
      tradesCount: 0,
      history: [
        {
          title: "Стартовий крипто-портфель ZeroCoin",
          amount: "$10,000+ у 7 активах",
          time: nowTime
        }
      ]
    };
  }

  let cabinetState = loadCabinetState();

  const authModal = document.getElementById("auth-modal");
  const authCloseBtn = document.getElementById("auth-modal-close");
  const authTabs = document.querySelectorAll("[data-auth-tab]");
  const authFormView = document.getElementById("auth-form-view");
  const authLoadingView = document.getElementById("auth-loading-view");
  const authSuccessView = document.getElementById("auth-success-view");
  const authForm = document.getElementById("auth-form");
  const authEmailInput = document.getElementById("auth-email");
  const authPasswordInput = document.getElementById("auth-password");
  const authNameField = document.getElementById("auth-name-field");
  const authNameInput = document.getElementById("auth-name");
  const authTermsRow = document.getElementById("auth-terms-row");
  const authTermsCheckbox = document.getElementById("auth-terms");
  const authTitle = document.getElementById("auth-modal-title");
  const authSubtitle = document.getElementById("auth-modal-subtitle");
  const authSubmitBtn = document.getElementById("auth-submit-btn");
  const authLoadingTitle = document.getElementById("auth-loading-title");
  const authLoadingStep = document.getElementById("auth-loading-step");
  const authProgressFill = document.getElementById("auth-progress-fill");
  const authSuccessTitle = document.getElementById("auth-success-title");
  const authSuccessText = document.getElementById("auth-success-text");
  const authDoneBtn = document.getElementById("auth-done-btn");
  const heroRegisterForm = document.getElementById("hero-register-form");
  const heroEmailInput = document.getElementById("hero-email-input");

  let currentAuthMode = "register";
  let authTimers = [];

  function clearAuthTimers() {
    authTimers.forEach((id) => clearTimeout(id));
    authTimers = [];
  }

  function setAuthMode(mode) {
    currentAuthMode = mode === "login" ? "login" : "register";

    authTabs.forEach((tab) => {
      const isMatch = tab.getAttribute("data-auth-tab") === currentAuthMode;
      tab.classList.toggle("is-active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
    });

    if (currentAuthMode === "register") {
      if (authTitle) authTitle.textContent = "Створіть акаунт ZeroCoin";
      if (authSubtitle) authSubtitle.textContent = "Приєднуйтесь до безпечної торгівлі криптовалютою за 30 секунд.";
      if (authSubmitBtn) authSubmitBtn.textContent = "Зареєструватися";
      if (authNameField) authNameField.hidden = false;
      if (authTermsRow) authTermsRow.hidden = false;
      if (authTermsCheckbox) authTermsCheckbox.required = true;
      if (authPasswordInput) authPasswordInput.setAttribute("autocomplete", "new-password");
    } else {
      if (authTitle) authTitle.textContent = "Вхід у ZeroCoin";
      if (authSubtitle) authSubtitle.textContent = "Увійдіть у свій кабінет, щоб продовжити торгівлю.";
      if (authSubmitBtn) authSubmitBtn.textContent = "Увійти";
      if (authNameField) authNameField.hidden = true;
      if (authTermsRow) authTermsRow.hidden = true;
      if (authTermsCheckbox) authTermsCheckbox.required = false;
      if (authPasswordInput) authPasswordInput.setAttribute("autocomplete", "current-password");
    }
  }

  function showAuthView(view) {
    if (authFormView) authFormView.hidden = view !== "form";
    if (authLoadingView) authLoadingView.hidden = view !== "loading";
    if (authSuccessView) authSuccessView.hidden = view !== "success";
  }

  function openAuthModal(mode, prefillEmail) {
    if (!authModal) return;
    clearAuthTimers();
    setAuthMode(mode);
    showAuthView("form");
    if (authProgressFill) authProgressFill.style.width = "0%";
    if (prefillEmail && authEmailInput) {
      authEmailInput.value = prefillEmail;
    }
    authModal.classList.add("is-open");
    authModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");

    setTimeout(() => {
      if (prefillEmail && authPasswordInput) {
        authPasswordInput.focus();
      } else if (authEmailInput) {
        authEmailInput.focus();
      }
    }, 150);
  }

  function closeAuthModal() {
    if (!authModal) return;
    clearAuthTimers();
    authModal.classList.remove("is-open");
    authModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  const cabinetModal = document.getElementById("cabinet-modal");
  const headerRegBtn = document.querySelector(".btn-header-register");
  const headerLoginLink = document.querySelector(".header-actions .login");
  const mobileRegBtn = document.querySelector('.mobile-actions [data-auth-modal="register"]');
  const mobileLoginBtn = document.querySelector('.mobile-actions [data-auth-modal="login"]');

  const CURRENCIES = {
    USD: { symbol: "$", rate: 1 },
    UAH: { symbol: "₴", rate: 41.35 },
    EUR: { symbol: "€", rate: 0.92 },
    GBP: { symbol: "£", rate: 0.79 },
    PLN: { symbol: "zł", rate: 4.02 }
  };

  let pendingTradeSymbol = null;
  let selectedTradePair = "BTC";
  let currentTradeSide = "buy";
  let currentChartTf = "1d";

  function getActiveCurrency() {
    const code = (cabinetState && cabinetState.currency && CURRENCIES[cabinetState.currency])
      ? cabinetState.currency
      : "USD";
    return { code, ...CURRENCIES[code] };
  }

  function syncHeaderAuthUI() {
    if (cabinetState && cabinetState.user) {
      const name = cabinetState.user.name;
      const emojiPrefix = cabinetState.user.avatarEmoji ? `${cabinetState.user.avatarEmoji} ` : "";
      if (headerRegBtn) {
        headerRegBtn.textContent = `${emojiPrefix}${name} • Кабінет`;
        headerRegBtn.classList.add("btn-header-registered");
      }
      if (headerLoginLink) headerLoginLink.style.display = "none";
      if (mobileRegBtn) mobileRegBtn.textContent = `Кабінет (${emojiPrefix}${name})`;
      if (mobileLoginBtn) mobileLoginBtn.style.display = "none";
    } else {
      if (headerRegBtn) {
        headerRegBtn.textContent = "Зареєструватися";
        headerRegBtn.classList.remove("btn-header-registered");
      }
      if (headerLoginLink) headerLoginLink.style.display = "";
      if (mobileRegBtn) mobileRegBtn.textContent = "Зареєструватися";
      if (mobileLoginBtn) mobileLoginBtn.style.display = "";
    }
  }

  function formatUsd(usdVal) {
    const cur = getActiveCurrency();
    const converted = usdVal * cur.rate;
    const formatted = converted.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return cur.code === "PLN" ? `${formatted} ${cur.symbol}` : `${cur.symbol}${formatted}`;
  }

  function formatCoinAmount(val, sym) {
    if (sym === "USDT") return val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const price = MARKET_COINS[sym] ? MARKET_COINS[sym].price : 1;
    const digits = price >= 1000 ? 5 : price >= 10 ? 3 : 2;
    return Number(val.toFixed(digits)).toString();
  }

  function getPortfolioMetrics() {
    if (!cabinetState) return { totalUsd: 0, items: [] };
    const balances = cabinetState.balances || {};
    const items = [];
    let totalUsd = 0;

    const usdtBal = balances.USDT || 0;
    totalUsd += usdtBal;
    items.push({ sym: "USDT", name: "Tether USD", amount: usdtBal, usd: usdtBal, color: "#10b981" });

    Object.keys(MARKET_COINS).forEach((sym) => {
      const amt = balances[sym] || 0;
      const isCore = CORE_WALLET_COINS.includes(sym);
      if (amt > 0.000001 || isCore) {
        const usd = amt * MARKET_COINS[sym].price;
        totalUsd += usd;
        items.push({ sym, name: MARKET_COINS[sym].name, amount: amt, usd, color: MARKET_COINS[sym].color });
      }
    });

    items.sort((a, b) => b.usd - a.usd);
    return { totalUsd, items };
  }

  function switchCabinetTab(tabName) {
    if (!cabinetModal) return;
    cabinetModal.querySelectorAll("[data-cabinet-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-cabinet-tab") === tabName);
    });
    const panes = {
      wallet: document.getElementById("cabinet-pane-wallet"),
      trade: document.getElementById("cabinet-pane-trade"),
      perks: document.getElementById("cabinet-pane-perks")
    };
    Object.keys(panes).forEach((key) => {
      if (panes[key]) panes[key].hidden = key !== tabName;
    });
  }

  function getChartSeriesForTf(baseChart, tf) {
    if (tf === "1h") return baseChart.map((y, idx) => Math.max(8, Math.min(64, y + (idx % 2 === 0 ? -5 : 4))));
    if (tf === "1w") return baseChart.map((y, idx) => Math.max(8, Math.min(64, Math.round(y * 0.88 + (6 - idx) * 2))));
    return baseChart;
  }

  function closeAllCustomDropdowns() {
    document.querySelectorAll(".zc-dropdown.is-open").forEach((dd) => {
      dd.classList.remove("is-open");
      const btn = dd.querySelector(".zc-dropdown-btn");
      const menu = dd.querySelector(".zc-dropdown-menu");
      if (btn) btn.setAttribute("aria-expanded", "false");
      if (menu) menu.hidden = true;
    });
  }

  function renderCustomDropdowns() {
    const curLabel = document.getElementById("currency-dropdown-label");
    const curMenu = document.getElementById("currency-dropdown-menu");
    const activeCur = getActiveCurrency();
    if (curLabel) curLabel.textContent = `${activeCur.code} (${activeCur.symbol})`;
    if (curMenu) {
      curMenu.innerHTML = Object.keys(CURRENCIES).map((code) => {
        const info = CURRENCIES[code];
        const isSel = code === activeCur.code;
        return `
          <button type="button" class="zc-dropdown-option ${isSel ? "is-selected" : ""}" data-currency-opt="${code}">
            <span>${code} (${info.symbol})</span>
            <span>${isSel ? "✓" : ""}</span>
          </button>`;
      }).join("");
      curMenu.querySelectorAll("[data-currency-opt]").forEach((opt) => {
        opt.addEventListener("click", (e) => {
          e.stopPropagation();
          if (!cabinetState) return;
          cabinetState.currency = opt.getAttribute("data-currency-opt");
          saveCabinetState(cabinetState);
          closeAllCustomDropdowns();
          renderCabinet();
        });
      });
    }

    const pairLabel = document.getElementById("pair-dropdown-label");
    const pairMenu = document.getElementById("pair-dropdown-menu");
    const curCoin = MARKET_COINS[selectedTradePair] || MARKET_COINS.BTC;
    if (pairLabel) {
      pairLabel.innerHTML = `<span class="zc-opt-left"><span class="zc-opt-dot" style="background:${curCoin.color}"></span><span>${selectedTradePair} / USDT — ${curCoin.name}</span></span>`;
    }
    if (pairMenu) {
      pairMenu.innerHTML = Object.keys(MARKET_COINS).map((sym) => {
        const c = MARKET_COINS[sym];
        const isSel = sym === selectedTradePair;
        return `
          <button type="button" class="zc-dropdown-option ${isSel ? "is-selected" : ""}" data-pair-opt="${sym}">
            <span class="zc-opt-left"><span class="zc-opt-dot" style="background:${c.color}"></span><span>${sym} / USDT · ${c.name}</span></span>
            <span class="zc-opt-price">${formatUsd(c.price)}</span>
          </button>`;
      }).join("");
      pairMenu.querySelectorAll("[data-pair-opt]").forEach((opt) => {
        opt.addEventListener("click", (e) => {
          e.stopPropagation();
          selectedTradePair = opt.getAttribute("data-pair-opt") || "BTC";
          closeAllCustomDropdowns();
          renderCustomDropdowns();
          updateTradePreview();
        });
      });
    }
  }

  function updateTradePreview() {
    const priceEl = document.getElementById("trade-live-price");
    const changeEl = document.getElementById("trade-live-change");
    const hlEl = document.getElementById("trade-chart-hl");
    const chartLine = document.getElementById("trade-chart-line");
    const chartArea = document.getElementById("trade-chart-area");
    const chartDot = document.getElementById("trade-chart-dot");
    const availEl = document.getElementById("trade-available-balance");
    const labelEl = document.getElementById("trade-amount-label");
    const inputEl = document.getElementById("trade-amount-input");
    const receiveEl = document.getElementById("trade-receive-preview");
    const fiatEl = document.getElementById("trade-fiat-preview");
    const feeEl = document.getElementById("trade-fee-preview");
    const submitBtn = document.getElementById("trade-submit-btn");

    if (!cabinetState) return;
    const sym = selectedTradePair || "BTC";
    const coin = MARKET_COINS[sym] || MARKET_COINS.BTC;

    if (cabinetModal) {
      cabinetModal.querySelectorAll("[data-quick-pair]").forEach((chip) => {
        chip.classList.toggle("is-active", chip.getAttribute("data-quick-pair") === sym);
      });
    }

    if (priceEl) priceEl.textContent = formatUsd(coin.price);
    if (changeEl) changeEl.textContent = coin.change;
    if (hlEl) {
      const spread = currentChartTf === "1h" ? 0.008 : currentChartTf === "1w" ? 0.048 : 0.022;
      hlEl.textContent = `Макс: ${formatUsd(coin.price * (1 + spread))} • Мін: ${formatUsd(coin.price * (1 - spread))}`;
    }

    if (chartLine && chartArea && coin.chart) {
      const series = getChartSeriesForTf(coin.chart, currentChartTf);
      const pts = series.map((y, idx) => `${idx * 40},${y}`).join(" ");
      chartLine.setAttribute("points", pts);
      chartArea.setAttribute("points", `0,72 ${pts} 240,72`);
      if (chartDot && series.length) {
        chartDot.setAttribute("cx", String((series.length - 1) * 40));
        chartDot.setAttribute("cy", String(series[series.length - 1]));
      }
    }

    const usdtAvail = cabinetState.balances.USDT || 0;
    const coinAvail = cabinetState.balances[sym] || 0;

    if (currentTradeSide === "buy") {
      if (availEl) availEl.textContent = `${formatCoinAmount(usdtAvail, "USDT")} USDT`;
      if (labelEl) labelEl.textContent = "Сума в USDT";
      if (submitBtn) submitBtn.textContent = `Купити ${sym}`;
    } else {
      if (availEl) availEl.textContent = `${formatCoinAmount(coinAvail, sym)} ${sym}`;
      if (labelEl) labelEl.textContent = `Кількість ${sym}`;
      if (submitBtn) submitBtn.textContent = `Продати ${sym}`;
    }

    const rawVal = Math.max(0, parseFloat(inputEl ? inputEl.value : "0") || 0);
    const feeRate = 0.001;
    if (currentTradeSide === "buy") {
      const feeUsd = rawVal * feeRate;
      const gotCoins = rawVal > 0 ? ((rawVal - feeUsd) / coin.price) : 0;
      if (receiveEl) receiveEl.textContent = `${formatCoinAmount(gotCoins, sym)} ${sym}`;
      if (fiatEl) fiatEl.textContent = formatUsd(rawVal);
      if (feeEl) feeEl.textContent = formatUsd(feeUsd);
    } else {
      const grossUsd = rawVal * coin.price;
      const feeUsd = grossUsd * feeRate;
      const gotUsd = Math.max(0, grossUsd - feeUsd);
      if (receiveEl) receiveEl.textContent = `${formatCoinAmount(gotUsd, "USDT")} USDT`;
      if (fiatEl) fiatEl.textContent = formatUsd(gotUsd);
      if (feeEl) feeEl.textContent = formatUsd(feeUsd);
    }
  }

  function renderAvatarPicker() {
    const emojiGrid = document.getElementById("avatar-emoji-grid");
    if (!emojiGrid || !cabinetState) return;
    const currentEmoji = cabinetState.user.avatarEmoji || "";
    emojiGrid.innerHTML = AVATAR_EMOJIS.map((em) => `
      <button type="button" class="avatar-emoji-btn ${currentEmoji === em ? "is-active" : ""}" data-pick-emoji="${em}">${em}</button>
    `).join("");
    emojiGrid.querySelectorAll("[data-pick-emoji]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!cabinetState || !cabinetState.user) return;
        cabinetState.user.avatarEmoji = btn.getAttribute("data-pick-emoji");
        delete cabinetState.user.avatarDataUrl;
        saveCabinetState(cabinetState);
        syncHeaderAuthUI();
        renderCabinet();
      });
    });
  }

  function renderCabinet() {
    if (!cabinetModal || !cabinetState) return;
    const { user, balances, tradesCount, history } = cabinetState;
    const { totalUsd, items } = getPortfolioMetrics();

    const avatarEl = document.getElementById("cabinet-avatar");
    const avatarImg = document.getElementById("cabinet-avatar-img");
    const resetPhotoLink = document.getElementById("cabinet-reset-photo-link");
    const nameEl = document.getElementById("cabinet-user-name");
    const emailEl = document.getElementById("cabinet-user-email");
    const addrEl = document.getElementById("cabinet-wallet-addr");
    const totalEl = document.getElementById("cabinet-total-usd");
    const countEl = document.getElementById("cabinet-asset-count");
    const allocBar = document.getElementById("cabinet-alloc-bar");
    const assetsList = document.getElementById("cabinet-assets-list");
    const achGrid = document.getElementById("cabinet-achievements-grid");
    const histList = document.getElementById("cabinet-history-list");

    const initials = (user.name || "ZC").slice(0, 2).toUpperCase();
    if (avatarEl) {
      avatarEl.textContent = user.avatarEmoji || initials;
      avatarEl.style.fontSize = user.avatarEmoji ? "26px" : "18px";
    }
    if (avatarImg && avatarEl) {
      if (user.avatarDataUrl) {
        avatarImg.src = user.avatarDataUrl;
        avatarImg.hidden = false;
        avatarEl.hidden = true;
        if (resetPhotoLink) resetPhotoLink.hidden = false;
      } else {
        avatarImg.hidden = true;
        avatarEl.hidden = false;
        if (resetPhotoLink) resetPhotoLink.hidden = !user.avatarEmoji;
      }
    }
    renderAvatarPicker();
    renderCustomDropdowns();
    if (nameEl) nameEl.textContent = user.name;
    if (emailEl) emailEl.textContent = user.email;
    if (addrEl) addrEl.textContent = user.address;
    if (totalEl) totalEl.textContent = formatUsd(totalUsd);
    const heldCount = items.filter((i) => i.amount > 0.000001).length;
    if (countEl) countEl.textContent = `${heldCount} актив${heldCount === 1 ? "" : heldCount < 5 ? "и" : "ів"}`;

    if (allocBar) {
      const heldItems = items.filter((i) => i.usd > 0.01);
      allocBar.innerHTML = heldItems.map((item) => {
        const pct = totalUsd > 0 ? Math.max(3, (item.usd / totalUsd) * 100) : 100;
        return `<div class="alloc-seg" style="width:${pct.toFixed(1)}%;background:${item.color}" title="${item.sym}"></div>`;
      }).join("");
    }

    if (assetsList) {
      assetsList.innerHTML = items.map((item) => {
        const coinObj = MARKET_COINS[item.sym];
        const changeText = item.sym === "USDT" ? "+0.01%" : (coinObj ? coinObj.change : "0.00%");
        const targetCoin = item.sym === "USDT" ? "BTC" : item.sym;
        const chartPts = coinObj && coinObj.chart
          ? coinObj.chart.map((y, idx) => `${idx * 30},${y}`).join(" ")
          : "0,36 30,35 60,36 90,34 120,35 150,34 180,35";
        return `
          <div class="cabinet-asset-row">
            <svg class="asset-bg-chart" viewBox="0 0 180 72" preserveAspectRatio="none" aria-hidden="true">
              <polygon fill="rgba(49, 109, 239, 0.14)" points="0,72 ${chartPts} 180,72"></polygon>
              <polyline fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${chartPts}"></polyline>
            </svg>
            <div class="asset-card-top">
              <div class="asset-title-group">
                <span class="asset-badge">${item.sym}</span>
                <span class="asset-card-name">${item.name}</span>
              </div>
              <span class="asset-change-pill">${changeText}</span>
            </div>
            <div class="asset-card-bottom">
              <div class="asset-amounts">
                <strong>${formatCoinAmount(item.amount, item.sym)} ${item.sym}</strong>
                <span>${formatUsd(item.usd)}</span>
              </div>
              <button type="button" class="asset-trade-mini" data-quick-coin="${targetCoin}">Торгувати</button>
            </div>
          </div>`;
      }).join("");

      assetsList.querySelectorAll("[data-quick-coin]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const coinSym = btn.getAttribute("data-quick-coin");
          if (MARKET_COINS[coinSym]) selectedTradePair = coinSym;
          renderCustomDropdowns();
          switchCabinetTab("trade");
          updateTradePreview();
        });
      });
    }

    if (achGrid) {
      const uniqueNonZeroCoins = Object.keys(balances).filter((k) => (balances[k] || 0) > 0.000001).length;
      const achievements = [
        { icon: "★", title: "Перший крок", desc: "Реєстрація на ZeroCoin", unlocked: true },
        { icon: "⚡", title: "Перша угода", desc: "Виконайте хоча б 1 ордер", unlocked: (tradesCount || 0) >= 1 },
        { icon: "◈", title: "Крипто-портфель", desc: "Майте 3+ різних активи", unlocked: uniqueNonZeroCoins >= 3 },
        { icon: "♛", title: "Кит платформи", desc: "Баланс понад $12,000", unlocked: totalUsd >= 12000 }
      ];
      achGrid.innerHTML = achievements.map((a) => `
        <div class="ach-card ${a.unlocked ? "is-unlocked" : ""}">
          <span class="ach-icon">${a.icon}</span>
          <div class="ach-info">
            <strong>${a.title}</strong>
            <span>${a.desc}</span>
          </div>
        </div>
      `).join("");
    }

    if (histList) {
      histList.innerHTML = (history || []).slice(0, 8).map((h) => `
        <div class="history-row">
          <div><strong>${h.title}</strong><br><span>${h.time}</span></div>
          <strong>${h.amount}</strong>
        </div>
      `).join("");
    }

    updateTradePreview();
  }

  function openCabinetModal(tabName, preselectCoin) {
    if (!cabinetModal) return;
    if (!cabinetState) {
      openAuthModal("register");
      return;
    }
    if (preselectCoin && MARKET_COINS[preselectCoin]) {
      selectedTradePair = preselectCoin;
    }
    closeAllCustomDropdowns();
    const avatarDrawer = document.getElementById("avatar-picker-drawer");
    if (avatarDrawer) avatarDrawer.hidden = true;
    const fb = document.getElementById("trade-feedback");
    if (fb) fb.hidden = true;
    const promoFb = document.getElementById("promo-feedback");
    if (promoFb) promoFb.hidden = true;
    renderCabinet();
    switchCabinetTab(tabName || "wallet");
    openSimpleModal(cabinetModal);
  }

  function setupCustomDropdown(wrapperId, btnId, menuId) {
    const wrapper = document.getElementById(wrapperId);
    const btn = document.getElementById(btnId);
    const menu = document.getElementById(menuId);
    if (!wrapper || !btn || !menu) return;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = menu.hidden;
      closeAllCustomDropdowns();
      if (willOpen) {
        wrapper.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        menu.hidden = false;
      }
    });
  }

  setupCustomDropdown("currency-dropdown", "currency-dropdown-btn", "currency-dropdown-menu");
  setupCustomDropdown("pair-dropdown", "pair-dropdown-btn", "pair-dropdown-menu");
  document.addEventListener("click", closeAllCustomDropdowns);

  syncHeaderAuthUI();

  if (cabinetModal) {
    cabinetModal.querySelectorAll("[data-cabinet-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchCabinetTab(btn.getAttribute("data-cabinet-tab"));
        updateTradePreview();
      });
    });

    const quickTradeCta = document.getElementById("cabinet-quick-trade-cta");
    if (quickTradeCta) {
      quickTradeCta.addEventListener("click", () => {
        switchCabinetTab("trade");
        updateTradePreview();
      });
    }

    const bonusBtn = document.getElementById("cabinet-bonus-btn");
    if (bonusBtn) {
      bonusBtn.addEventListener("click", () => {
        if (!cabinetState) return;
        cabinetState.balances.USDT = (cabinetState.balances.USDT || 0) + 1000;
        const nowTime = new Date().toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
        cabinetState.history.unshift({
          title: "Бонусне поповнення",
          amount: "+1,000.00 USDT",
          time: nowTime
        });
        saveCabinetState(cabinetState);
        renderCabinet();
        bonusBtn.textContent = "+1,000 USDT додано ✓";
        setTimeout(() => {
          bonusBtn.textContent = "+1,000 USDT Бонус";
        }, 1400);
      });
    }

    const logoutBtn = document.getElementById("cabinet-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        cabinetState = null;
        saveCabinetState(null);
        syncHeaderAuthUI();
        closeSimpleModal(cabinetModal);
      });
    }

    function bindCopyButton(btnId, textToCopy, defaultLabel) {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      btn.addEventListener("click", () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textToCopy).catch(() => {});
        }
        btn.textContent = "Скопійовано ✓";
        setTimeout(() => {
          btn.textContent = defaultLabel;
        }, 1500);
      });
    }
    bindCopyButton("cabinet-copy-addr", "ZC-0x7F4A89B2C10D9E2C", "Копіювати");
    bindCopyButton("cabinet-copy-ref", "ZEROCOIN-VIP", "Скопіювати");
    bindCopyButton("cabinet-copy-api", "zc_live_98F4B2D1E0C4A71C", "Скопіювати");

    // Custom Avatar Picker Drawer & Photo Upload (resized cleanly to 160x160 JPEG)
    const avatarBtn = document.getElementById("cabinet-avatar-btn");
    const openAvatarPickerLink = document.getElementById("cabinet-open-avatar-picker");
    const avatarDrawer = document.getElementById("avatar-picker-drawer");
    const closeAvatarPickerBtn = document.getElementById("avatar-picker-close");
    const uploadPhotoLink = document.getElementById("cabinet-upload-photo-link");
    const resetPhotoLink = document.getElementById("cabinet-reset-photo-link");
    const avatarInput = document.getElementById("cabinet-avatar-input");

    [avatarBtn, openAvatarPickerLink].forEach((trigger) => {
      if (trigger && avatarDrawer) {
        trigger.addEventListener("click", () => {
          avatarDrawer.hidden = !avatarDrawer.hidden;
        });
      }
    });

    if (closeAvatarPickerBtn && avatarDrawer) {
      closeAvatarPickerBtn.addEventListener("click", () => {
        avatarDrawer.hidden = true;
      });
    }

    if (uploadPhotoLink && avatarInput) {
      uploadPhotoLink.addEventListener("click", () => avatarInput.click());
    }

    if (resetPhotoLink) {
      resetPhotoLink.addEventListener("click", () => {
        if (!cabinetState || !cabinetState.user) return;
        delete cabinetState.user.avatarDataUrl;
        delete cabinetState.user.avatarEmoji;
        saveCabinetState(cabinetState);
        syncHeaderAuthUI();
        renderCabinet();
      });
    }

    if (avatarInput) {
      avatarInput.addEventListener("change", () => {
        const file = avatarInput.files && avatarInput.files[0];
        if (!file || !cabinetState || !cabinetState.user) return;
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const size = 160;
            const c = document.createElement("canvas");
            c.width = size;
            c.height = size;
            const ctx = c.getContext("2d");
            const minSide = Math.min(img.width, img.height);
            const sx = (img.width - minSide) / 2;
            const sy = (img.height - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
            cabinetState.user.avatarDataUrl = c.toDataURL("image/jpeg", 0.82);
            delete cabinetState.user.avatarEmoji;
            saveCabinetState(cabinetState);
            syncHeaderAuthUI();
            renderCabinet();
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
        avatarInput.value = "";
      });
    }

    // Quick Pair Chips & Chart Timeframe Buttons
    cabinetModal.querySelectorAll("[data-quick-pair]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const sym = chip.getAttribute("data-quick-pair");
        if (MARKET_COINS[sym]) {
          selectedTradePair = sym;
          renderCustomDropdowns();
          updateTradePreview();
        }
      });
    });

    cabinetModal.querySelectorAll("[data-tf]").forEach((tfBtn) => {
      tfBtn.addEventListener("click", () => {
        currentChartTf = tfBtn.getAttribute("data-tf") || "1d";
        cabinetModal.querySelectorAll("[data-tf]").forEach((b) => {
          b.classList.toggle("is-active", b === tfBtn);
        });
        updateTradePreview();
      });
    });

    // Promo Code Redemption
    const promoForm = document.getElementById("promo-redeem-form");
    const promoInput = document.getElementById("promo-code-input");
    const promoFeedback = document.getElementById("promo-feedback");
    if (promoForm && promoInput && promoFeedback) {
      promoForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!cabinetState) return;
        const code = promoInput.value.trim().toUpperCase();
        const validCodes = ["START500", "ZEROCOIN-VIP"];
        cabinetState.redeemedCodes = cabinetState.redeemedCodes || [];

        if (!validCodes.includes(code)) {
          promoFeedback.textContent = "Промокод не знайдено. Спробуйте ZEROCOIN-VIP або START500.";
          promoFeedback.classList.add("is-error");
          promoFeedback.hidden = false;
          return;
        }
        if (cabinetState.redeemedCodes.includes(code)) {
          promoFeedback.textContent = `Промокод ${code} вже активовано для цього акаунта.`;
          promoFeedback.classList.add("is-error");
          promoFeedback.hidden = false;
          return;
        }

        cabinetState.redeemedCodes.push(code);
        cabinetState.balances.USDT = (cabinetState.balances.USDT || 0) + 500;
        const nowTime = new Date().toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
        cabinetState.history.unshift({
          title: `Промокод ${code}`,
          amount: "+500.00 USDT",
          time: nowTime
        });
        saveCabinetState(cabinetState);
        renderCabinet();
        promoInput.value = "";
        promoFeedback.textContent = `✓ Промокод ${code} активовано: нараховано +500 USDT!`;
        promoFeedback.classList.remove("is-error");
        promoFeedback.hidden = false;
      });
    }

    cabinetModal.querySelectorAll("[data-trade-side]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentTradeSide = btn.getAttribute("data-trade-side") === "sell" ? "sell" : "buy";
        cabinetModal.querySelectorAll("[data-trade-side]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        const inputEl = document.getElementById("trade-amount-input");
        if (inputEl && cabinetState) {
          const sym = selectedTradePair || "BTC";
          inputEl.value = currentTradeSide === "buy" ? "500" : formatCoinAmount((cabinetState.balances[sym] || 0) * 0.5, sym);
        }
        updateTradePreview();
      });
    });

    const tradeAmountInput = document.getElementById("trade-amount-input");
    if (tradeAmountInput) {
      tradeAmountInput.addEventListener("input", updateTradePreview);
    }

    cabinetModal.querySelectorAll("[data-trade-pct]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!cabinetState || !tradeAmountInput) return;
        const pct = parseFloat(btn.getAttribute("data-trade-pct")) || 0;
        const sym = selectedTradePair || "BTC";
        if (currentTradeSide === "buy") {
          const avail = cabinetState.balances.USDT || 0;
          tradeAmountInput.value = (avail * pct).toFixed(2);
        } else {
          const avail = cabinetState.balances[sym] || 0;
          tradeAmountInput.value = formatCoinAmount(avail * pct, sym);
        }
        updateTradePreview();
      });
    });

    const tradeForm = document.getElementById("trade-order-form");
    const tradeFeedback = document.getElementById("trade-feedback");
    if (tradeForm) {
      tradeForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!cabinetState || !tradeAmountInput) return;
        const sym = selectedTradePair || "BTC";
        const coin = MARKET_COINS[sym];
        const rawVal = parseFloat(tradeAmountInput.value) || 0;
        const nowTime = new Date().toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });

        function showFeedback(msg, isError) {
          if (!tradeFeedback) return;
          tradeFeedback.textContent = msg;
          tradeFeedback.classList.toggle("is-error", !!isError);
          tradeFeedback.hidden = false;
        }

        if (rawVal <= 0) {
          showFeedback("Введіть коректну суму для угоди.", true);
          return;
        }

        const feeRate = 0.001;
        if (currentTradeSide === "buy") {
          const usdtBal = cabinetState.balances.USDT || 0;
          if (rawVal > usdtBal + 0.0001) {
            showFeedback("Недостатньо USDT на балансі. Натисніть «+1,000 USDT Бонус»!", true);
            return;
          }
          const received = (rawVal * (1 - feeRate)) / coin.price;
          cabinetState.balances.USDT = Math.max(0, usdtBal - rawVal);
          cabinetState.balances[sym] = (cabinetState.balances[sym] || 0) + received;
          cabinetState.tradesCount = (cabinetState.tradesCount || 0) + 1;
          cabinetState.history.unshift({
            title: `Купівля ${sym} / USDT`,
            amount: `+${formatCoinAmount(received, sym)} ${sym}`,
            time: nowTime
          });
          showFeedback(`✓ Ордер виконано за 1.8 мс: куплено ${formatCoinAmount(received, sym)} ${sym}!`, false);
        } else {
          const coinBal = cabinetState.balances[sym] || 0;
          if (rawVal > coinBal + 1e-8) {
            showFeedback(`Недостатньо ${sym} для продажу.`, true);
            return;
          }
          const receivedUsd = rawVal * coin.price * (1 - feeRate);
          cabinetState.balances[sym] = Math.max(0, coinBal - rawVal);
          cabinetState.balances.USDT = (cabinetState.balances.USDT || 0) + receivedUsd;
          cabinetState.tradesCount = (cabinetState.tradesCount || 0) + 1;
          cabinetState.history.unshift({
            title: `Продаж ${sym} / USDT`,
            amount: `+${formatUsd(receivedUsd)}`,
            time: nowTime
          });
          showFeedback(`✓ Ордер виконано за 1.8 мс: отримано ${formatUsd(receivedUsd)}!`, false);
        }

        saveCabinetState(cabinetState);
        renderCabinet();
      });
    }
  }

  if (authModal) {
    document.querySelectorAll("[data-auth-modal]").forEach((trigger) => {
      trigger.addEventListener("click", (e) => {
        e.preventDefault();
        toggleMobileMenu(false);
        if (cabinetState && cabinetState.user) {
          openCabinetModal("wallet");
          return;
        }
        const mode = trigger.getAttribute("data-auth-modal") || "register";
        openAuthModal(mode);
      });
    });

    if (heroRegisterForm) {
      heroRegisterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (cabinetState && cabinetState.user) {
          openCabinetModal("trade");
          return;
        }
        const emailVal = heroEmailInput ? heroEmailInput.value.trim() : "";
        openAuthModal("register", emailVal);
      });
    }

    authTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        setAuthMode(tab.getAttribute("data-auth-tab"));
        showAuthView("form");
      });
    });

    if (authCloseBtn) {
      authCloseBtn.addEventListener("click", closeAuthModal);
    }

    if (authDoneBtn) {
      authDoneBtn.addEventListener("click", () => {
        closeAuthModal();
        const targetCoin = pendingTradeSymbol;
        pendingTradeSymbol = null;
        openCabinetModal("trade", targetCoin);
      });
    }

    authModal.addEventListener("click", (e) => {
      if (e.target === authModal) closeAuthModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && authModal.classList.contains("is-open")) {
        closeAuthModal();
      }
    });

    if (authForm) {
      authForm.addEventListener("submit", (e) => {
        e.preventDefault();
        clearAuthTimers();

        const email = authEmailInput ? authEmailInput.value.trim() : "";
        const nickname = authNameInput && authNameInput.value.trim()
          ? authNameInput.value.trim()
          : (email.split("@")[0] || "Трейдер");

        const isRegister = currentAuthMode === "register";
        if (authLoadingTitle) {
          authLoadingTitle.textContent = isRegister ? "Триває реєстрація..." : "Виконується вхід...";
        }
        if (authLoadingStep) {
          authLoadingStep.textContent = isRegister
            ? "Перевірка даних та генерація ключів безпеки..."
            : "Перевірка облікових даних...";
        }
        showAuthView("loading");

        authTimers.push(setTimeout(() => {
          if (authProgressFill) authProgressFill.style.width = "35%";
        }, 80));

        authTimers.push(setTimeout(() => {
          if (authProgressFill) authProgressFill.style.width = "72%";
          if (authLoadingStep) {
            authLoadingStep.textContent = isRegister
              ? "Налаштування захищеного гаманця ZeroCoin..."
              : "Синхронізація балансу та ринків...";
          }
        }, 650));

        authTimers.push(setTimeout(() => {
          if (authProgressFill) authProgressFill.style.width = "100%";
        }, 1250));

        authTimers.push(setTimeout(() => {
          if (!cabinetState || isRegister) {
            cabinetState = createInitialAccount(nickname, email);
          } else {
            cabinetState.user.name = nickname;
            cabinetState.user.email = email || cabinetState.user.email;
          }
          saveCabinetState(cabinetState);
          syncHeaderAuthUI();

          if (authSuccessTitle) {
            authSuccessTitle.textContent = isRegister
              ? `Вітаємо, ${nickname}!`
              : `З поверненням, ${nickname}!`;
          }
          if (authSuccessText) {
            authSuccessText.textContent = isRegister
              ? `Акаунт ${email} створено, а на демо-гаманець нараховано $10,000 у стартових активах. Можете починати торгівлю!`
              : `Ви успішно увійшли в акаунт ${email}.`;
          }
          showAuthView("success");
        }, 1650));
      });
    }
  }

  // Click any coin row in Popular Markets to open Quick Trade for that coin
  document.querySelectorAll(".markets-table tbody tr[data-symbol]").forEach((row) => {
    row.addEventListener("click", () => {
      const sym = (row.getAttribute("data-symbol") || "BTC").toUpperCase();
      if (cabinetState && cabinetState.user) {
        openCabinetModal("trade", sym);
      } else {
        pendingTradeSymbol = sym;
        openAuthModal("register");
      }
    });
  });

  // --- 2b. Expandable Markets + News & Security Modals ---
  const marketToggleLinks = document.querySelectorAll("[data-toggle-markets]");
  const extraMarketRows = document.querySelectorAll(".extra-market-row");
  let marketsExpanded = false;

  const marketsGrid = document.querySelector(".markets-grid");

  if (marketToggleLinks.length && extraMarketRows.length) {
    marketToggleLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        marketsExpanded = !marketsExpanded;

        if (marketsGrid) {
          marketsGrid.classList.toggle("markets-expanded", marketsExpanded);
        }

        extraMarketRows.forEach((row) => {
          row.hidden = !marketsExpanded;
        });

        marketToggleLinks.forEach((btn) => {
          if (btn.classList.contains("bottom-link")) {
            btn.textContent = marketsExpanded ? "Приховати додаткові ринки ↑" : "Переглянути всі ринки →";
          } else {
            btn.textContent = marketsExpanded ? "Згорнути ↑" : "Переглянути всі →";
          }
        });
      });
    });
  }

  function openSimpleModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.add("is-open");
    modalEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }

  function closeSimpleModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.remove("is-open");
    modalEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  const newsModal = document.getElementById("news-modal");
  const securityModal = document.getElementById("security-modal");

  function applyNewsFilter(cat) {
    if (!newsModal) return;
    newsModal.querySelectorAll("[data-news-filter]").forEach((pill) => {
      pill.classList.toggle("is-active", pill.getAttribute("data-news-filter") === cat);
    });
    newsModal.querySelectorAll(".info-news-item").forEach((card) => {
      const cardCat = card.getAttribute("data-news-cat");
      card.hidden = cat !== "all" && cardCat !== cat;
    });
  }

  if (newsModal) {
    newsModal.querySelectorAll("[data-news-filter]").forEach((pill) => {
      pill.addEventListener("click", () => {
        applyNewsFilter(pill.getAttribute("data-news-filter") || "all");
      });
    });

    newsModal.querySelectorAll("[data-toggle-news-extra]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".info-news-item");
        const extra = card ? card.querySelector(".news-extra") : null;
        if (!extra) return;
        const willOpen = extra.hidden;
        extra.hidden = !willOpen;
        btn.textContent = willOpen ? "Згорнути ↑" : "Детальніше ↓";
      });
    });
  }

  function openNewsModal(highlightIdx) {
    if (!newsModal) return;
    applyNewsFilter("all");
    newsModal.querySelectorAll(".info-news-item").forEach((card) => {
      card.classList.remove("is-highlighted");
    });

    openSimpleModal(newsModal);

    if (highlightIdx !== undefined && highlightIdx !== null) {
      const targetCard = newsModal.querySelector(`[data-news-card="${highlightIdx}"]`);
      if (targetCard) {
        targetCard.classList.add("is-highlighted");
        setTimeout(() => {
          targetCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }, 100);
      }
    }
  }

  document.querySelectorAll("[data-open-news]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openNewsModal();
    });
  });

  document.querySelectorAll(".news-list li[data-news-index]").forEach((item) => {
    item.addEventListener("click", () => {
      openNewsModal(item.getAttribute("data-news-index"));
    });
  });

  document.querySelectorAll("[data-open-security]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openSimpleModal(securityModal);
    });
  });

  const securityRegisterBtn = document.getElementById("security-register-btn");
  if (securityRegisterBtn) {
    securityRegisterBtn.addEventListener("click", () => {
      closeSimpleModal(securityModal);
      if (cabinetState && cabinetState.user) {
        openCabinetModal("wallet");
      } else {
        openAuthModal("register");
      }
    });
  }

  document.querySelectorAll("[data-close-modal]").forEach((closeBtn) => {
    closeBtn.addEventListener("click", () => {
      const modalId = closeBtn.getAttribute("data-close-modal");
      closeSimpleModal(document.getElementById(modalId));
    });
  });

  [newsModal, securityModal, cabinetModal].forEach((modalEl) => {
    if (!modalEl) return;
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) closeSimpleModal(modalEl);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    [newsModal, securityModal, cabinetModal].forEach((modalEl) => {
      if (modalEl && modalEl.classList.contains("is-open")) {
        closeSimpleModal(modalEl);
      }
    });
  });

  // --- 3. Dynamic Animated Number Counters ---
  const statItems = document.querySelectorAll(".stat-item h3[data-count]");
  let animatedStats = false;

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function animateCounters() {
    if (animatedStats) return;
    const statsContainer = document.querySelector(".stats-grid");
    if (!statsContainer) return;

    const rect = statsContainer.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      animatedStats = true;

      statItems.forEach((statEl) => {
        const target = parseFloat(statEl.getAttribute("data-count"));
        const prefix = statEl.getAttribute("data-prefix") || "";
        const suffix = statEl.getAttribute("data-suffix") || "";
        const decimals = parseInt(statEl.getAttribute("data-decimals") || "0", 10);
        const duration = 2000;
        const startTime = performance.now();

        function updateCounter(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const currentVal = easeOutCubic(progress) * target;

          statEl.textContent = `${prefix}${currentVal.toFixed(decimals)}${suffix}`;

          if (progress < 1) {
            requestAnimationFrame(updateCounter);
          } else {
            statEl.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
          }
        }

        requestAnimationFrame(updateCounter);
      });
    }
  }

  window.addEventListener("scroll", animateCounters, { passive: true });
  animateCounters();

  // --- 4. Interactive How-To-Buy Steps & Ecosystem Horizontal Scroll ---
  const flowSteps = document.querySelectorAll(".flow-step[data-step]");
  const stepDetailBadge = document.getElementById("step-detail-badge");
  const stepDetailText = document.getElementById("step-detail-text");
  const stepDetailAction = document.getElementById("step-detail-action");

  const stepDetails = {
    "1": {
      badge: "Крок 01",
      text: "Натисніть «Зареєструватися», вкажіть електронну пошту й підтвердіть профіль за 1 хвилину.",
      label: "Почати зараз →",
      href: "#register",
      modal: "register"
    },
    "2": {
      badge: "Крок 02",
      text: "Поповнюйте баланс банківською карткою, через P2P без комісій або переказом з іншого гаманця.",
      label: "Створити гаманець →",
      href: "#register",
      modal: "register"
    },
    "3": {
      badge: "Крок 03",
      text: "Обирайте потрібну торгову пару серед 350+ активів та купуйте криптовалюту в один клік.",
      label: "Перейти до ринків →",
      href: "#markets",
      modal: null
    },
    "4": {
      badge: "Крок 04",
      text: "Тримайте активи під захистом 24/7, торгуйте на споті чи ф’ючерсах та отримуйте пасивний дохід.",
      label: "Огляд сервісів →",
      href: "#ecosystem",
      modal: null
    }
  };

  if (flowSteps.length && stepDetailBadge && stepDetailText && stepDetailAction) {
    flowSteps[0].classList.add("is-active");

    flowSteps.forEach((stepEl) => {
      stepEl.addEventListener("click", () => {
        const key = stepEl.getAttribute("data-step");
        const info = stepDetails[key];
        if (!info) return;

        flowSteps.forEach((s) => s.classList.remove("is-active"));
        stepEl.classList.add("is-active");

        stepDetailBadge.textContent = info.badge;
        stepDetailText.textContent = info.text;
        stepDetailAction.textContent = info.label;
        stepDetailAction.setAttribute("href", info.href);

        if (info.modal) {
          stepDetailAction.setAttribute("data-step-modal", info.modal);
        } else {
          stepDetailAction.removeAttribute("data-step-modal");
        }
      });
    });

    stepDetailAction.addEventListener("click", (e) => {
      const modalMode = stepDetailAction.getAttribute("data-step-modal");
      if (modalMode) {
        e.preventDefault();
        openAuthModal(modalMode);
        return;
      }
      const targetId = stepDetailAction.getAttribute("href");
      if (targetId && targetId.startsWith("#")) {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: "smooth" });
        }
      }
    });
  }

  const ecoTrack = document.getElementById("eco-scroll-track");
  const ecoPrev = document.getElementById("eco-prev");
  const ecoNext = document.getElementById("eco-next");

  if (ecoTrack && ecoPrev && ecoNext) {
    ecoPrev.addEventListener("click", () => {
      ecoTrack.scrollBy({ left: -340, behavior: "smooth" });
    });
    ecoNext.addEventListener("click", () => {
      ecoTrack.scrollBy({ left: 340, behavior: "smooth" });
    });
  }

  // --- 4b. Trader Reviews Slider ---
  const reviewsSlider = document.getElementById("reviews-slider");
  const reviewsTrack = document.getElementById("reviews-track");
  const reviewsPrev = document.getElementById("reviews-prev");
  const reviewsNext = document.getElementById("reviews-next");
  const reviewsDots = document.getElementById("reviews-dots");

  if (reviewsSlider && reviewsTrack && reviewsDots) {
    const reviewCards = Array.from(reviewsTrack.querySelectorAll(".review-card"));
    let currentSlide = 0;
    let autoplayTimer = null;
    let touchStartX = 0;

    function getVisibleCount() {
      if (window.innerWidth <= 680) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    }

    function getMaxSlide() {
      return Math.max(0, reviewCards.length - getVisibleCount());
    }

    function buildDots() {
      const totalPositions = getMaxSlide() + 1;
      reviewsDots.innerHTML = "";
      for (let i = 0; i < totalPositions; i++) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "review-dot" + (i === currentSlide ? " is-active" : "");
        dot.setAttribute("aria-label", `Слайд ${i + 1}`);
        dot.addEventListener("click", () => {
          goToSlide(i);
          restartAutoplay();
        });
        reviewsDots.appendChild(dot);
      }
    }

    function updateSliderPosition() {
      if (!reviewCards.length) return;
      const maxSlide = getMaxSlide();
      if (currentSlide > maxSlide) currentSlide = maxSlide;

      const cardWidth = reviewCards[0].getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(reviewsTrack).gap) || 20;
      const offset = currentSlide * (cardWidth + gap);
      reviewsTrack.style.transform = `translateX(-${offset}px)`;

      reviewsDots.querySelectorAll(".review-dot").forEach((dot, idx) => {
        dot.classList.toggle("is-active", idx === currentSlide);
      });
    }

    function goToSlide(index) {
      const maxSlide = getMaxSlide();
      if (index < 0) {
        currentSlide = maxSlide;
      } else if (index > maxSlide) {
        currentSlide = 0;
      } else {
        currentSlide = index;
      }
      updateSliderPosition();
    }

    function startAutoplay() {
      stopAutoplay();
      autoplayTimer = setInterval(() => {
        goToSlide(currentSlide + 1);
      }, 5000);
    }

    function stopAutoplay() {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    function restartAutoplay() {
      startAutoplay();
    }

    if (reviewsPrev) {
      reviewsPrev.addEventListener("click", () => {
        goToSlide(currentSlide - 1);
        restartAutoplay();
      });
    }

    if (reviewsNext) {
      reviewsNext.addEventListener("click", () => {
        goToSlide(currentSlide + 1);
        restartAutoplay();
      });
    }

    reviewsSlider.addEventListener("mouseenter", stopAutoplay);
    reviewsSlider.addEventListener("mouseleave", startAutoplay);

    reviewsSlider.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].clientX;
      stopAutoplay();
    }, { passive: true });

    reviewsSlider.addEventListener("touchend", (e) => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1);
      }
      startAutoplay();
    }, { passive: true });

    window.addEventListener("resize", () => {
      buildDots();
      updateSliderPosition();
    }, { passive: true });

    buildDots();
    updateSliderPosition();
    startAutoplay();
  }

  // --- 5. Ambient Canvas Starfield / Particle Constellations ---
  const canvas = document.getElementById("ambient-particles");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }, { passive: true });

    const particleCount = window.innerWidth > 768 ? 40 : 18;
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 2 + 1,
        alpha: Math.random() * 0.5 + 0.2,
      });
    }

    function renderParticles() {
      ctx.clearRect(0, 0, width, height);

      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      const particleColor = isLight ? "rgba(37, 99, 235, " : "rgba(96, 165, 250, ";
      const lineColor = isLight ? "rgba(37, 99, 235, 0.16)" : "rgba(49, 109, 239, 0.08)";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = particleColor + p.alpha + ")";
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(renderParticles);
    }

    requestAnimationFrame(renderParticles);
  }
});

// --- 6. Scroll Progress Indicator & Floating Scroll-to-Top ---
const scrollTopBtn = document.getElementById("scroll-top-btn");

function updateScrollProgress() {
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const progress = scrollHeight > 0 ? scrollTop / scrollHeight : 0;

  document.documentElement.style.setProperty("--scroll-progress", progress.toFixed(4));

  if (scrollTopBtn) {
    scrollTopBtn.classList.toggle("is-visible", scrollTop > 380);
  }
}

if (scrollTopBtn) {
  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("load", () => {
  forceScrollToHeroTop();
  updateScrollProgress();
});
updateScrollProgress();

// --- 7. AI Support Assistant ---
(function initAISupport() {
  const supportBtn = document.getElementById("ai-support-btn");
  const chatWindow = document.getElementById("ai-chat-window");
  const closeBtn = document.getElementById("ai-chat-close");
  const chatForm = document.getElementById("ai-chat-form");
  const chatInput = document.getElementById("ai-chat-input");
  const messagesBox = document.getElementById("ai-chat-messages");
  const quickChips = document.querySelectorAll(".ai-chip");

  if (!supportBtn || !chatWindow || !chatForm || !chatInput || !messagesBox) return;

  let lastTopic = "";
  let isOperatorMode = false;
  let operatorName = "Олена";
  const operatorNames = ["Олена", "Максим", "Софія", "Андрій", "Вікторія"];
  const chatTitleStrong = chatWindow.querySelector(".ai-chat-title div strong");
  const chatTitleSpan = chatWindow.querySelector(".ai-chat-title div span");
  const operatorBtn = document.getElementById("ai-operator-btn");

  function connectOperator() {
    if (isOperatorMode) return;
    isOperatorMode = true;
    operatorName = operatorNames[Math.floor(Math.random() * operatorNames.length)];
    if (operatorBtn) operatorBtn.style.display = "none";
    const waitMsg = appendMessage("<i>З'єднуємо вас із вільним оператором підтримки...</i>", false);
    setTimeout(() => {
      if (chatTitleStrong) chatTitleStrong.textContent = "Оператор " + operatorName;
      if (chatTitleSpan) chatTitleSpan.textContent = "Жива підтримка • Онлайн";
      waitMsg.innerHTML = `Привіт! Мене звати <b>${operatorName}</b>, я оператор підтримки ZeroCoin. Підкажіть, будь ласка, що саме у вас сталося або з чим потрібна допомога?`;
      messagesBox.scrollTop = messagesBox.scrollHeight;
    }, 900);
  }

  if (operatorBtn) {
    operatorBtn.addEventListener("click", () => {
      appendMessage("Покликати живого оператора", true);
      connectOperator();
    });
  }

  function toggleChat(force) {
    const isOpen = force !== undefined ? force : !chatWindow.classList.contains("is-open");
    chatWindow.classList.toggle("is-open", isOpen);
    chatWindow.setAttribute("aria-hidden", String(!isOpen));
    if (isOpen) {
      setTimeout(() => chatInput.focus(), 120);
    }
  }

  supportBtn.addEventListener("click", () => toggleChat());
  if (closeBtn) closeBtn.addEventListener("click", () => toggleChat(false));

  function getOperatorResponse(text) {
    const q = text.toLowerCase().trim();
    if (/^(привіт|вітаю|хай|добрий|здоров)/.test(q)) {
      return "Привіт ще раз! Слухаю вас уважно, розкажіть, будь ласка, яке у вас питання?";
    }
    if (q.includes("гарного дня") || q.includes("дяку") || q.includes("спасиб")) {
      return "Будь ласка! Рада була допомогти. Якщо ще щось знадобиться — пишіть у будь-який час, гарного вам дня!";
    }
    if (q.includes("кабінет") || q.includes("увійти") || q.includes("реєстр") || q.includes("парол")) {
      return "Дивіться, тут усе просто: натисніть у верхньому правому куті кнопку «Увійти» або «Зареєструватися». Якщо вже ввели пошту на головному екрані, вона підтягнеться сама, залишиться лише придумати пароль.";
    }
    if (q.includes("грош") || q.includes("вивес") || q.includes("поповн") || q.includes("картк") || q.includes("p2p")) {
      return "Поповнити рахунок або вивести кошти на картку найзручніше через наш P2P-розділ — там комісія 0%. Зайдіть у свій кабінет, оберіть потрібну валюту і натисніть «Поповнити». Якщо раптом щось зависне, напишіть мені номер заявки, я перевірю.";
    }
    if (q.includes("безпек") || q.includes("злам") || q.includes("перевір")) {
      return "За це можете не хвилюватися — у нас усі основні кошти лежать на холодних гаманцях, плюс працює 2FA. Я б радила одразу після реєстрації увімкнути двофакторну перевірку в налаштуваннях, так точно буде спокійніше.";
    }
    return "Зрозуміла вас! Я вже зафіксувала ваше звернення. Якщо підкажете трохи детальніше, на якому саме кроці виникло питання (вхід, поповнення чи вибір монети), я одразу підкажу, куди натиснути.";
  }

  function getAIResponse(text) {
    const q = text.toLowerCase().trim();

    if (isOperatorMode) {
      return getOperatorResponse(text);
    }

    if (q.includes("оператор") || q.includes("людин") || q.includes("менеджер") || q.includes("жив") || q.includes("покликати")) {
      connectOperator();
      return null;
    }

    if (/^(привіт|вітаю|хай|добрий|здоров|hello|hi)/.test(q)) {
      lastTopic = "greeting";
      return "Привіт! Я AI-консультант <b>ZeroCoin</b>. Можемо поспілкуватися про курси криптовалют, вигідну купівлю через P2P, пасивний дохід у Earn, безпеку акаунта або роботу нашої платформи. Що саме тебе цікавить?";
    }

    if (q.includes("гарного дня") || q.includes("хорошего дня") || q.includes("гарного вечора") || q.includes("удач") || q.includes("всього найкращого") || q.includes("бувай") || q.includes("пока")) {
      return "Дякую, взаємно! Бажаю успіхів та вдалих угод на ZeroCoin!";
    }

    if (q.includes("як справи") || q.includes("как дела") || q.includes("що робиш") || q.includes("что делаешь") || q.includes("як ти") || q.includes("хто ти") || q.includes("кто ты")) {
      return "Будь ласка, сформулюйте ваше питання стосовно сайту, курсів криптовалют, реєстрації, P2P-обміну чи безпеки — із радістю допоможу.";
    }

    if (q.includes("дяку") || q.includes("спасиб") || q.includes("супер") || q.includes("круто") || q.includes("клас")) {
      return "Завжди радий допомогти! Якщо виникнуть ще питання про криптовалюту, торгівлю чи налаштування кабінету — просто напиши сюди.";
    }

    if (q.includes("вигідн") || q.includes("выгодн") || q.includes("краще купит") || q.includes("лучше купит") || q.includes("яку крипт") || q.includes("какую крипт") || q.includes("порад") || q.includes("посовет") || q.includes("вкласт") || q.includes("інвест") || q.includes("аналіз") || q.includes("росте") || q.includes("падає")) {
      lastTopic = "analysis";
      const rows = Array.from(document.querySelectorAll(".markets-table tbody tr"));
      const parsed = rows.map((tr) => {
        const pair = (tr.querySelector(".pair-cell b")?.textContent || "").trim();
        const price = (tr.querySelector(".price-cell")?.textContent || "").trim();
        const changeText = (tr.querySelector(".change-cell")?.textContent || "0%").trim();
        const change = parseFloat(changeText.replace("%", "").replace("+", "")) || 0;
        return { pair, price, changeText, change };
      }).filter((item) => item.pair);

      if (parsed.length > 0) {
        const topGainer = [...parsed].sort((a, b) => b.change - a.change)[0];
        const topDip = [...parsed].sort((a, b) => a.change - b.change)[0];
        return `Я проаналізував поточний ринок на ZeroCoin:<br><br>` +
          `📈 <b>Лідер росту зараз:</b> ${topGainer.pair} (ціна <b>${topGainer.price}</b>, зміна <b>${topGainer.changeText}</b>) — показує найкращий імпульс для трендової торгівлі.<br>` +
          `💎 <b>Вигідно на просадці:</b> ${topDip.pair} (ціна <b>${topDip.price}</b>, зміна <b>${topDip.changeText}</b>) — можна взяти дешевше на відскок.<br><br>` +
          `Для надійності новачкам зазвичай радять тримати основу портфеля в <b>BTC</b> або <b>ETH</b>, а частину — у перспективних альткоїнах. Пам'ятай: це ринковий огляд, а не фінансова гарантія.`;
      }
      return "Зараз на ринку найкращий ріст показує <b>BNB / USDT (+1.58%)</b>, а <b>BTC</b> та <b>SOL</b> торгуються на невеликій просадці — це зручний момент для поступового входу.";
    }

    if (q.includes("біткоїн") || q.includes("биткоин") || q.includes("btc")) {
      lastTopic = "btc";
      return "<b>Bitcoin (BTC)</b> зараз торгується на рівні <b>63,362.92 USDT</b> (зміна за добу: -0.85%). Це головний цифровий актив ринку з найбільшою ліквідністю. На ZeroCoin його можна купити на споті або через P2P без комісії. Хочеш дізнатися, як вигідно зайти в угоду?";
    }

    if (q.includes("ефір") || q.includes("eth") || q.includes("solana") || q.includes("sol") || q.includes("ton") || q.includes("bnb") || q.includes("xrp")) {
      lastTopic = "altcoins";
      return "На ZeroCoin доступно понад <b>350+ торгових пар</b>! Популярні зараз: <b>ETH</b> ($1,865), <b>BNB</b> ($609.89, +1.58%), <b>SOL</b> ($131.33), <b>XRP</b> ($0.52), а також TON, ADA, AVAX і LINK. Усі актуальні графіки є в таблиці «Популярні ринки».";
    }

    if (q.includes("курс") || q.includes("ціна") || q.includes("ринок") || q.includes("ринк") || q.includes("графік")) {
      lastTopic = "markets";
      return "Поточні курси оновлюються в блоці <b>«Популярні ринки»</b>. Натисни <b>«Переглянути всі →»</b> під таблицею, щоб відкрити додаткові монети, або зайди в особистий кабінет — там є інтерактивний термінал купівлі та продажу.";
    }

    if (q.includes("p2p") || q.includes("грн") || q.includes("гривн") || q.includes("картк") || q.includes("банк")) {
      lastTopic = "p2p";
      return "Через <b>P2P-обмін</b> на ZeroCoin можна купити або продати криптовалюту напряму з картки будь-якого українського банку в гривні з <b>0% комісією</b>. Усі угоди захищені ескроу-сервісом платформи.";
    }

    if (q.includes("earn") || q.includes("стейк") || q.includes("пасив") || q.includes("депозит") || q.includes("зароб")) {
      lastTopic = "earn";
      return "У розділі <b>ZeroCoin Earn</b> ти можеш отримувати пасивний дохід: є гнучкі депозити (зняття в будь-який момент) та фіксований стейкінг популярних монет із щоденним нарахуванням відсотків.";
    }

    if (q.includes("ф'ючерс") || q.includes("марж") || q.includes("плеч") || q.includes("бот") || q.includes("api")) {
      lastTopic = "pro";
      return "Для досвідчених трейдерів у нас є <b>ф'ючерси з контрольованим кредитним плечем</b>, швидкий стоп-лосс на графіку, а також <b>REST і WebSocket API</b> для підключення торгових ботів.";
    }

    if (q.includes("промокод") || q.includes("бонус") || q.includes("кешбек") || q.includes("знижк")) {
      lastTopic = "promo";
      return "У нас діють тестові промокоди для кабінету: <b>START500</b> (дає +500 USDT на тестовий баланс) та <b>ZEROCOIN-VIP</b> (+20% кешбеку комісії). Ввести їх можна прямо в особистому кабінеті!";
    }

    if (q.includes("реєстр") || q.includes("зареєстр") || q.includes("акаунт") || q.includes("почати")) {
      lastTopic = "register";
      return "Реєстрація займає до 1 хвилини: введи пошту на першому екрані або натисни <b>«Зареєструватися»</b> в шапці. Одразу після цього відкриється твій особистий кабінет із гаманцем.";
    }

    if (q.includes("увійти") || q.includes("вхід") || q.includes("зайти") || q.includes("логін") || q.includes("парол")) {
      lastTopic = "login";
      return "Щоб увійти, натисни кнопку <b>«Увійти»</b> у правому верхньому куті (або в бургер-меню на телефоні) та обери вкладку авторизації.";
    }

    if (q.includes("кабінет") || q.includes("гаман") || q.includes("баланс") || q.includes("поповн") || q.includes("аватар") || q.includes("валют")) {
      lastTopic = "cabinet";
      return "В <b>Особистому кабінеті</b> ти можеш переглядати свій баланс у різних валютах (USD, EUR, UAH), змінювати аватар, копіювати API-ключ, активувати промокоди та робити миттєві угоди купівлі/продажу.";
    }

    if (q.includes("безпек") || q.includes("захист") || q.includes("злам") || q.includes("safu") || q.includes("2fa") || q.includes("надійн")) {
      lastTopic = "security";
      return "Безпека — наш головний пріоритет: 95%+ активів зберігаються на холодних гаманцях, працює резервування 1:1 (SAFU-фонд), 2FA та моніторинг транзакцій 24/7. Натисни «Дізнатися більше» у блоці безпеки, щоб побачити деталі.";
    }

    if (q.includes("коміс") || q.includes("скільки") || q.includes("кошту")) {
      if (lastTopic === "p2p") {
        return "На <b>P2P-обміні</b> комісія складає <b>0%</b> — ти платиш лише за курсом обраного мерчанта.";
      }
      return "Комісія на спотовій торгівлі дуже низька — від <b>0.1%</b> за угоду, а для P2P-переказів — взагалі <b>0%</b>.";
    }

    if (q.includes("тем") || q.includes("біл") || q.includes("світл") || q.includes("чорн") || q.includes("темн")) {
      return "Перемкнути світлу або темну тему можна в один клік кнопкою сонця/місяця у верхній шапці. Сайт запам'ятає твій вибір автоматично!";
    }

    if (q.includes("детал") || q.includes("більше") || q.includes("як це") || q.includes("поясн")) {
      if (lastTopic === "btc" || lastTopic === "markets") {
        return "Щоб купити монету на ZeroCoin, не обов'язково брати цілий біткоїн — можна почати навіть з невеликої суми в USDT або гривні через P2P, а курс фіксується миттєво в момент угоди.";
      }
      if (lastTopic === "earn") {
        return "У ZeroCoin Earn відсотки нараховуються щодня прямо на твій гаманець. Гнучкі плани підходять тим, хто хоче мати доступ до грошей у будь-який момент.";
      }
      return "Розкажи, що саме тебе цікавить детальніше: курси монет, P2P-обмін, пасивний дохід, безпека чи робота особистого кабінету?";
    }

    return "Цікаве питання! На <b>ZeroCoin</b> усе побудовано так, щоб було зручно і новачкам, і профі: є спот від 0.1%, P2P без комісії, стейкінг Earn та захист SAFU 24/7. Запитай мене про будь-яку монету, комісію, безпеку або функцію сайту — я детально поясню!";
  }

  function appendMessage(html, isUser) {
    const msg = document.createElement("div");
    msg.className = "ai-msg " + (isUser ? "ai-msg-user" : "ai-msg-bot");
    if (isUser) {
      msg.textContent = html;
    } else {
      msg.innerHTML = html;
    }
    messagesBox.appendChild(msg);
    messagesBox.scrollTop = messagesBox.scrollHeight;
    return msg;
  }

  function handleQuestion(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    appendMessage(trimmed, true);

    const typing = appendMessage(isOperatorMode ? `${operatorName} друкує...` : "Друкую відповідь...", false);
    setTimeout(() => {
      const reply = getAIResponse(trimmed);
      if (reply === null) {
        typing.remove();
        return;
      }
      typing.innerHTML = reply;
      messagesBox.scrollTop = messagesBox.scrollHeight;
    }, isOperatorMode ? 700 : 450);
  }

  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = chatInput.value;
    chatInput.value = "";
    handleQuestion(val);
  });

  quickChips.forEach((chip) => {
    if (chip.id === "ai-operator-btn") return;
    chip.addEventListener("click", () => {
      handleQuestion(chip.getAttribute("data-q") || chip.textContent);
    });
  });
})();
