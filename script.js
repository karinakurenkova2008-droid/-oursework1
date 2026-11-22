document.addEventListener("DOMContentLoaded", function () {
  // --- 1. Dynamic Zoom-In Scroll Reveal Animations ("Приближается") ---
  const elementsToReveal = document.querySelectorAll(
    ".glass-card, .hero-text, .hero-visual, .footer-grid > div, .section h2, .flow-step, .benefit-item, .stat-item, .globe-system, .feature-item, .about-info, .cta-text"
  );

  elementsToReveal.forEach((el, index) => {
    el.classList.add("scroll-reveal");
    // Assign staggered delay attribute for grouped elements
    const staggerIndex = index % 4;
    el.style.setProperty("--stagger-delay", `${staggerIndex * 0.08}s`);
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    elementsToReveal.forEach((el) => observer.observe(el));
  } else {
    // Fallback for older browsers
    const checkScroll = () => {
      const triggerBottom = window.innerHeight * 0.94;
      elementsToReveal.forEach((el) => {
        const boxTop = el.getBoundingClientRect().top;
        if (boxTop < triggerBottom) {
          el.classList.add("visible");
        }
      });
    };
    window.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll, { passive: true });
    checkScroll();
  }

  // --- 2. Mobile Drawer Navigation ---
  const burgerBtn = document.getElementById("burger-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link, .mobile-actions a");

  if (burgerBtn && mobileMenu) {
    function toggleMobileMenu(forceState) {
      const isActive = forceState !== undefined 
        ? forceState 
        : !burgerBtn.classList.contains("is-active");

      burgerBtn.classList.toggle("is-active", isActive);
      burgerBtn.setAttribute("aria-expanded", String(isActive));
      mobileMenu.classList.toggle("is-active", isActive);
      document.body.classList.toggle("no-scroll", isActive);
    }

    burgerBtn.addEventListener("click", () => toggleMobileMenu());

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => toggleMobileMenu(false));
    });

    // Close on Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && burgerBtn.classList.contains("is-active")) {
        toggleMobileMenu(false);
      }
    });

    // Close on resize above tablet breakpoint
    window.addEventListener("resize", () => {
      if (window.innerWidth > 1024 && burgerBtn.classList.contains("is-active")) {
        toggleMobileMenu(false);
      }
    }, { passive: true });
  }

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

  // --- 4. Interactive Markets Table (Full-row illumination handled in CSS, no distracting cell flickering) ---

  // --- 5. Clean CSS Hover is used for Cards (No JS tilt to guarantee 60-120fps zero lag) ---

  // --- 6. Ambient Canvas Starfield / Particle Constellations ---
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

    let mouseX = width / 2;
    let mouseY = height / 2;
    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    }, { passive: true });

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

// --- 7. Scroll Progress Indicator ---
function updateScrollProgress() {
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const progress = scrollHeight > 0 ? scrollTop / scrollHeight : 0;

  document.documentElement.style.setProperty("--scroll-progress", progress.toFixed(4));
}

window.addEventListener("scroll", updateScrollProgress, { passive: true });
updateScrollProgress();


