// ZeroCoin Theme Switcher
(function () {
  function getPreferredTheme() {
    const saved = localStorage.getItem('zerocoin-theme');
    if (saved) return saved;
    // Default is dark (matches original website)
    return 'dark';
  }

  function updateThemeImages(isLight) {
    const imgs = document.querySelectorAll('img[data-light-src]');
    imgs.forEach((img) => {
      const darkSrc = img.getAttribute('data-dark-src') || img.getAttribute('src');
      const lightSrc = img.getAttribute('data-light-src');
      const jpgFallbackSrc = lightSrc ? lightSrc.replace(/\.png$/i, '.jpg') : null;
      const parentCard = img.closest('.glass-card');

      function markLightLoaded(activeSrc) {
        if (document.documentElement.getAttribute('data-theme') !== 'light') return;
        const isJpg = /\.jpe?g$/i.test(activeSrc || '');
        img.classList.toggle('is-light-art', isJpg);
        img.classList.toggle('is-light-png', !isJpg);
        if (parentCard) parentCard.classList.toggle('has-light-art', isJpg);
      }

      if (isLight && lightSrc) {
        let triedJpg = false;
        img.onload = function () {
          markLightLoaded(img.getAttribute('src'));
        };
        img.onerror = function () {
          if (!triedJpg && jpgFallbackSrc && jpgFallbackSrc !== lightSrc) {
            triedJpg = true;
            img.setAttribute('src', jpgFallbackSrc);
            return;
          }
          img.onerror = null;
          img.classList.remove('is-light-art', 'is-light-png');
          if (parentCard) parentCard.classList.remove('has-light-art');
          if (darkSrc) img.setAttribute('src', darkSrc);
        };
        if (img.getAttribute('src') !== lightSrc) {
          img.setAttribute('src', lightSrc);
        } else if (img.complete && img.naturalWidth > 0) {
          markLightLoaded(lightSrc);
        }
      } else {
        img.onload = null;
        img.onerror = null;
        img.classList.remove('is-light-art', 'is-light-png');
        if (parentCard) parentCard.classList.remove('has-light-art');
        if (darkSrc && img.getAttribute('src') !== darkSrc) {
          img.setAttribute('src', darkSrc);
        }
      }
    });
  }

  function applyTheme(theme) {
    const isLight = theme === 'light';
    if (isLight) {
      document.documentElement.setAttribute('data-theme', 'light');
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }
    localStorage.setItem('zerocoin-theme', theme);
    updateButtons(isLight);
    updateThemeImages(isLight);
  }

  function updateButtons(isLight) {
    const label = isLight ? 'Увімкнути темну тему' : 'Увімкнути світлу тему';

    const mainBtn = document.getElementById('theme-toggle');
    if (mainBtn) {
      mainBtn.setAttribute('aria-label', label);
      mainBtn.setAttribute('title', label);
    }

    const mobileBtn = document.getElementById('mobile-theme-toggle');
    if (mobileBtn) {
      mobileBtn.setAttribute('aria-label', label);
      mobileBtn.setAttribute('title', label);
      const textSpan = mobileBtn.querySelector('.theme-text');
      if (textSpan) {
        textSpan.textContent = isLight ? 'Темна тема' : 'Світла тема';
      }
    }
  }

  function toggleTheme() {
    const currentIsLight = document.documentElement.getAttribute('data-theme') === 'light';
    applyTheme(currentIsLight ? 'dark' : 'light');
  }

  function init() {
    applyTheme(getPreferredTheme());

    const mainBtn = document.getElementById('theme-toggle');
    if (mainBtn) {
      mainBtn.addEventListener('click', toggleTheme);
    }

    const mobileBtn = document.getElementById('mobile-theme-toggle');
    if (mobileBtn) {
      mobileBtn.addEventListener('click', toggleTheme);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
