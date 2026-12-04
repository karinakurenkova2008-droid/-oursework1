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

  // --- 2. Interactive Registration / Login Modal ---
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

  if (authModal) {
    document.querySelectorAll("[data-auth-modal]").forEach((trigger) => {
      trigger.addEventListener("click", (e) => {
        e.preventDefault();
        const mode = trigger.getAttribute("data-auth-modal") || "register";
        toggleMobileMenu(false);
        openAuthModal(mode);
      });
    });

    if (heroRegisterForm) {
      heroRegisterForm.addEventListener("submit", (e) => {
        e.preventDefault();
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
        const marketsEl = document.getElementById("markets");
        if (marketsEl) marketsEl.scrollIntoView({ behavior: "smooth" });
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
          if (authSuccessTitle) {
            authSuccessTitle.textContent = isRegister
              ? `Вітаємо, ${nickname}!`
              : `З поверненням, ${nickname}!`;
          }
          if (authSuccessText) {
            authSuccessText.textContent = isRegister
              ? `Акаунт ${email} успішно зареєстровано та захищено. Можете починати торгівлю!`
              : `Ви успішно увійшли в акаунт ${email}.`;
          }
          showAuthView("success");

          const headerRegBtn = document.querySelector(".btn-header-register");
          if (headerRegBtn) {
            headerRegBtn.textContent = `${nickname} ✓`;
            headerRegBtn.classList.add("btn-header-registered");
          }
        }, 1650));
      });
    }
  }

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

  function openNewsModal(highlightIdx) {
    if (!newsModal) return;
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
      openAuthModal("register");
    });
  }

  document.querySelectorAll("[data-close-modal]").forEach((closeBtn) => {
    closeBtn.addEventListener("click", () => {
      const modalId = closeBtn.getAttribute("data-close-modal");
      closeSimpleModal(document.getElementById(modalId));
    });
  });

  [newsModal, securityModal].forEach((modalEl) => {
    if (!modalEl) return;
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) closeSimpleModal(modalEl);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    [newsModal, securityModal].forEach((modalEl) => {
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
      const lineColor = isLight ? "rgba(37, 99, 235, 0.05)" : "rgba(49, 109, 239, 0.08)";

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
