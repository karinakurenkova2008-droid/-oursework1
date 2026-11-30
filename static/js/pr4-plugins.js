/* ============================================================
   Практична робота №4 — Ініціалізація AOS та Lottie
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  // -------------------------------------------------------
  // 1. AOS — Animate On Scroll
  //    once: true  — анімація програється один раз
  //    easing      — крива згладжування
  // -------------------------------------------------------
  if (typeof AOS !== 'undefined') {
    AOS.init({
      once: true,
      easing: 'ease-out-cubic',
      duration: 700,
      offset: 60
    });
  }

  // -------------------------------------------------------
  // 2. Lottie — Векторні інтерактивні іконки
  //    - loadAnimation() у форматі SVG
  //    - mouseenter / mouseleave — зміна швидкості
  //    - click — пауза / відновлення
  // -------------------------------------------------------
  if (typeof lottie !== 'undefined') {

    var lottieDefs = [
      { id: 'lottie-leaf',    src: 'static/lottie/leaf-pulse.json',   speed: 1   },
      { id: 'lottie-compass', src: 'static/lottie/compass-spin.json', speed: 0.8 },
      { id: 'lottie-water',   src: 'static/lottie/water-ripple.json', speed: 1   }
    ];

    lottieDefs.forEach(function (def) {
      var container = document.getElementById(def.id);
      if (!container) return;

      // --- lottie.loadAnimation() у форматі SVG ---
      var anim = lottie.loadAnimation({
        container: container,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: def.src
      });

      anim.setSpeed(def.speed);

      // --- mouseenter: збільшення швидкості ---
      container.addEventListener('mouseenter', function () {
        anim.setSpeed(def.speed * 2.5);
      });

      // --- mouseleave: повернення до нормальної швидкості ---
      container.addEventListener('mouseleave', function () {
        anim.setSpeed(def.speed);
      });

      // --- click: пауза / відновлення ---
      container.addEventListener('click', function () {
        if (anim.isPaused) {
          anim.play();
          container.classList.remove('paused');
        } else {
          anim.pause();
          container.classList.add('paused');
        }
      });
    });
  }
});
