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
      offset: 50
    });
  }

  // -------------------------------------------------------
  // 2. Lottie — Векторні інтерактивні іконки
  //    - loadAnimation() у форматі SVG
  //    - mouseenter / mouseleave — зміна швидкості
  //    - click — пауза / відновлення
  // -------------------------------------------------------
  if (typeof lottie !== 'undefined') {

    var fallbackData = {
      'lottie-leaf': {
        v: '5.7.4', fr: 30, ip: 0, op: 90, w: 64, h: 64, nm: 'leaf-pulse', ddd: 0, assets: [],
        layers: [
          {
            ddd: 0, ind: 1, ty: 4, nm: 'leaf-group', sr: 1,
            ks: {
              o: { a: 1, k: [{ i: { x: [0.4], y: [1] }, o: { x: [0.6], y: [0] }, t: 0, s: [100] }, { i: { x: [0.4], y: [1] }, o: { x: [0.6], y: [0] }, t: 45, s: [65] }, { t: 90, s: [100] }] },
              r: { a: 1, k: [{ i: { x: [0.4], y: [1] }, o: { x: [0.6], y: [0] }, t: 0, s: [-25] }, { i: { x: [0.4], y: [1] }, o: { x: [0.6], y: [0] }, t: 45, s: [-40] }, { t: 90, s: [-25] }] },
              p: { a: 0, k: [32, 30, 0] }, a: { a: 0, k: [0, 0, 0] },
              s: { a: 1, k: [{ i: { x: [0.4, 0.4], y: [1, 1] }, o: { x: [0.6, 0.6], y: [0, 0] }, t: 0, s: [100, 100] }, { i: { x: [0.4, 0.4], y: [1, 1] }, o: { x: [0.6, 0.6], y: [0, 0] }, t: 45, s: [116, 116] }, { t: 90, s: [100, 100] }] }
            },
            ao: 0,
            shapes: [{ ty: 'gr', it: [{ ty: 'el', d: 1, s: { a: 0, k: [34, 20] }, p: { a: 0, k: [0, 0] } }, { ty: 'fl', c: { a: 0, k: [0.192, 0.427, 0.937, 1] }, o: { a: 0, k: 100 }, r: 1 }, { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }] }],
            ip: 0, op: 90, st: 0
          },
          {
            ddd: 0, ind: 2, ty: 4, nm: 'stem', sr: 1,
            ks: { o: { a: 0, k: 90 }, r: { a: 0, k: -25 }, p: { a: 0, k: [30, 36, 0] }, a: { a: 0, k: [0, 0, 0] }, s: { a: 0, k: [100, 100] } },
            ao: 0,
            shapes: [{ ty: 'gr', it: [{ ty: 'rc', d: 1, s: { a: 0, k: [3, 18] }, p: { a: 0, k: [0, 9] }, r: { a: 0, k: 1.5 } }, { ty: 'fl', c: { a: 0, k: [0, 0.824, 1, 1] }, o: { a: 0, k: 100 }, r: 1 }, { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }] }],
            ip: 0, op: 90, st: 0
          }
        ]
      },
      'lottie-compass': {
        v: '5.7.4', fr: 30, ip: 0, op: 120, w: 64, h: 64, nm: 'compass-spin', ddd: 0, assets: [],
        layers: [
          {
            ddd: 0, ind: 1, ty: 4, nm: 'needle', sr: 1,
            ks: { o: { a: 0, k: 100 }, r: { a: 1, k: [{ i: { x: [0.33], y: [1] }, o: { x: [0.67], y: [0] }, t: 0, s: [0] }, { t: 120, s: [360] }] }, p: { a: 0, k: [32, 32, 0] }, a: { a: 0, k: [0, 0, 0] }, s: { a: 0, k: [100, 100] } },
            ao: 0,
            shapes: [{ ty: 'gr', it: [{ ty: 'sr', sy: 1, d: 1, pt: { a: 0, k: 3 }, p: { a: 0, k: [0, 0] }, r: { a: 0, k: 0 }, ir: { a: 0, k: 6 }, is: { a: 0, k: 0 }, or: { a: 0, k: 19 }, os: { a: 0, k: 0 } }, { ty: 'fl', c: { a: 0, k: [0, 0.824, 1, 1] }, o: { a: 0, k: 100 }, r: 1 }, { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }] }],
            ip: 0, op: 120, st: 0
          },
          {
            ddd: 0, ind: 2, ty: 4, nm: 'ring', sr: 1,
            ks: { o: { a: 0, k: 85 }, r: { a: 0, k: 0 }, p: { a: 0, k: [32, 32, 0] }, a: { a: 0, k: [0, 0, 0] }, s: { a: 1, k: [{ i: { x: [0.4, 0.4], y: [1, 1] }, o: { x: [0.6, 0.6], y: [0, 0] }, t: 0, s: [100, 100] }, { i: { x: [0.4, 0.4], y: [1, 1] }, o: { x: [0.6, 0.6], y: [0, 0] }, t: 60, s: [110, 110] }, { t: 120, s: [100, 100] }] } },
            ao: 0,
            shapes: [{ ty: 'gr', it: [{ ty: 'el', d: 1, s: { a: 0, k: [48, 48] }, p: { a: 0, k: [0, 0] } }, { ty: 'st', c: { a: 0, k: [0.192, 0.427, 0.937, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 3 }, lc: 1, lj: 1 }, { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }] }],
            ip: 0, op: 120, st: 0
          }
        ]
      },
      'lottie-water': {
        v: '5.7.4', fr: 30, ip: 0, op: 90, w: 64, h: 64, nm: 'water-ripple', ddd: 0, assets: [],
        layers: [
          {
            ddd: 0, ind: 1, ty: 4, nm: 'ripple1', sr: 1,
            ks: { o: { a: 1, k: [{ t: 0, s: [90] }, { t: 90, s: [0] }] }, r: { a: 0, k: 0 }, p: { a: 0, k: [32, 32, 0] }, a: { a: 0, k: [0, 0, 0] }, s: { a: 1, k: [{ t: 0, s: [30, 30] }, { t: 90, s: [135, 135] }] } },
            ao: 0,
            shapes: [{ ty: 'gr', it: [{ ty: 'el', d: 1, s: { a: 0, k: [40, 40] }, p: { a: 0, k: [0, 0] } }, { ty: 'st', c: { a: 0, k: [0, 0.824, 1, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 3 }, lc: 1, lj: 1 }, { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }] }],
            ip: 0, op: 90, st: 0
          },
          {
            ddd: 0, ind: 3, ty: 4, nm: 'center', sr: 1,
            ks: { o: { a: 0, k: 100 }, r: { a: 0, k: 0 }, p: { a: 0, k: [32, 32, 0] }, a: { a: 0, k: [0, 0, 0] }, s: { a: 1, k: [{ i: { x: [0.4, 0.4], y: [1, 1] }, o: { x: [0.6, 0.6], y: [0, 0] }, t: 0, s: [100, 100] }, { i: { x: [0.4, 0.4], y: [1, 1] }, o: { x: [0.6, 0.6], y: [0, 0] }, t: 45, s: [130, 130] }, { t: 90, s: [100, 100] }] } },
            ao: 0,
            shapes: [{ ty: 'gr', it: [{ ty: 'el', d: 1, s: { a: 0, k: [12, 12] }, p: { a: 0, k: [0, 0] } }, { ty: 'fl', c: { a: 0, k: [0, 0.824, 1, 1] }, o: { a: 0, k: 100 }, r: 1 }, { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }] }],
            ip: 0, op: 90, st: 0
          }
        ]
      }
    };

    var lottieDefs = [
      { id: 'lottie-leaf',    src: 'static/lottie/leaf-pulse.json',   speed: 1   },
      { id: 'lottie-compass', src: 'static/lottie/compass-spin.json', speed: 0.8 },
      { id: 'lottie-water',   src: 'static/lottie/water-ripple.json', speed: 1   }
    ];

    var isFileProtocol = window.location.protocol === 'file:';

    function bindInteractions(container, anim, baseSpeed) {
      anim.setSpeed(baseSpeed);

      container.addEventListener('mouseenter', function () {
        anim.setSpeed(baseSpeed * 2.5);
      });

      container.addEventListener('mouseleave', function () {
        anim.setSpeed(baseSpeed);
      });

      container.addEventListener('click', function () {
        if (anim.isPaused) {
          anim.play();
          container.classList.remove('paused');
        } else {
          anim.pause();
          container.classList.add('paused');
        }
      });
    }

    lottieDefs.forEach(function (def) {
      var container = document.getElementById(def.id);
      if (!container) return;

      var config = {
        container: container,
        renderer: 'svg',
        loop: true,
        autoplay: true
      };

      if (isFileProtocol && fallbackData[def.id]) {
        config.animationData = fallbackData[def.id];
      } else {
        config.path = def.src;
      }

      var anim = lottie.loadAnimation(config);
      bindInteractions(container, anim, def.speed);

      anim.addEventListener('data_failed', function () {
        if (fallbackData[def.id]) {
          container.innerHTML = '';
          var fallbackAnim = lottie.loadAnimation({
            container: container,
            renderer: 'svg',
            loop: true,
            autoplay: true,
            animationData: fallbackData[def.id]
          });
          bindInteractions(container, fallbackAnim, def.speed);
        }
      });
    });
  }
});
