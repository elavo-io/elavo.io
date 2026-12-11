(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var smooth = reduce ? "auto" : "smooth";

  function onFrame(fn) {
    var ticking = false;
    return function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        fn();
      });
    };
  }

  /* Section pills: mark the section being read. */
  document.querySelectorAll(".local-nav").forEach(function (nav) {
    var list = nav.querySelector(".local-nav-list");
    var links = Array.prototype.slice.call(nav.querySelectorAll("a[href^='#']"));
    var sections = links
      .map(function (link) {
        return document.getElementById(link.getAttribute("href").slice(1));
      })
      .filter(Boolean);
    if (!list || !sections.length) return;
    var currentId = null;

    function setCurrent(id) {
      if (id === currentId) return;
      var first = currentId === null;
      currentId = id;
      links.forEach(function (link) {
        if (link.getAttribute("href") === "#" + id) {
          link.setAttribute("aria-current", "true");
          if (!first && list.scrollWidth > list.clientWidth) {
            list.scrollTo({
              left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2,
              behavior: smooth
            });
          }
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    function update() {
      var box = nav.getBoundingClientRect();
      var line = box.bottom + 32;
      var current = sections[0].id;
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= line) current = section.id;
      });
      setCurrent(current);
      nav.classList.toggle("is-stuck", box.top <= 0 && window.scrollY > 0);
    }

    window.addEventListener("scroll", onFrame(update), { passive: true });
    window.addEventListener("resize", onFrame(update));
    update();
  });

  /* Highlights: one slide at a time, with dots and a play button. */
  document.querySelectorAll("[data-highlights]").forEach(function (root) {
    var track = root.querySelector(".highlights-track");
    var controls = root.querySelector(".highlights-controls");
    var dotnav = root.querySelector(".dotnav");
    var toggle = root.querySelector("[data-play]");
    if (!track || !controls || !dotnav || !toggle) return;
    var slides = Array.prototype.slice.call(track.querySelectorAll(".highlight"));
    if (slides.length < 2) return;

    var dwell = 6000;
    var index = -1;
    var playing = !reduce;
    var inView = false;
    var timer = null;

    root.style.setProperty("--dwell", dwell + "ms");

    function go(i) {
      var slide = slides[i];
      track.scrollTo({
        left: slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2,
        behavior: smooth
      });
    }

    function schedule() {
      window.clearTimeout(timer);
      timer = null;
      var running = playing && inView;
      root.classList.toggle("is-playing", running);
      if (!running) return;
      timer = window.setTimeout(function () {
        go((index + 1) % slides.length);
      }, dwell);
    }

    function render() {
      toggle.classList.toggle("is-paused", !playing);
      toggle.setAttribute("aria-label", playing ? "Pause highlights" : "Play highlights");
      schedule();
    }

    function stop() {
      if (!playing) return;
      playing = false;
      render();
    }

    var dots = slides.map(function (slide, i) {
      var dot = document.createElement("button");
      var mark = document.createElement("span");
      dot.type = "button";
      dot.className = "dot";
      dot.setAttribute("aria-label", "Highlight " + (i + 1) + " of " + slides.length);
      mark.className = "dot-mark";
      dot.appendChild(mark);
      dot.addEventListener("click", function () {
        stop();
        go(i);
      });
      dotnav.appendChild(dot);
      return dot;
    });

    function update() {
      var center = track.scrollLeft + track.clientWidth / 2;
      var nearest = 0;
      var best = Infinity;
      slides.forEach(function (slide, i) {
        var distance = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - center);
        if (distance < best) {
          best = distance;
          nearest = i;
        }
      });
      if (nearest === index) return;
      index = nearest;
      dots.forEach(function (dot, i) {
        if (i === index) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      schedule();
    }

    toggle.addEventListener("click", function () {
      playing = !playing;
      render();
    });

    /* Anyone moving the slides by hand keeps control of them. */
    ["pointerdown", "wheel", "touchstart", "keydown"].forEach(function (type) {
      track.addEventListener(type, stop, { passive: true });
    });

    track.addEventListener("scroll", onFrame(update), { passive: true });
    window.addEventListener("resize", onFrame(update));

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          inView = entries[entries.length - 1].isIntersecting;
          schedule();
        },
        { threshold: 0.5 }
      ).observe(track);
    } else {
      playing = false;
    }

    controls.hidden = false;
    update();
    render();
  });

  /* Galleries: arrows appear when there is more to one side. */
  document.querySelectorAll("[data-scroller]").forEach(function (root) {
    var track = root.querySelector(".gallery-track");
    var controls = root.querySelector(".paddles");
    var prev = root.querySelector("[data-prev]");
    var next = root.querySelector("[data-next]");
    if (!track || !controls || !prev || !next) return;

    function step() {
      var card = track.querySelector(".gallery-card");
      var styles = getComputedStyle(track);
      var gap = parseFloat(styles.columnGap) || 20;
      var room = track.clientWidth - 2 * (parseFloat(styles.paddingLeft) || 0);
      if (!card) return room;
      var unit = card.getBoundingClientRect().width + gap;
      return Math.max(unit, Math.floor((room + gap) / unit) * unit);
    }

    function update() {
      var max = track.scrollWidth - track.clientWidth;
      controls.hidden = max <= 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max - 2;
    }

    prev.addEventListener("click", function () {
      track.scrollBy({ left: -step(), behavior: smooth });
    });
    next.addEventListener("click", function () {
      track.scrollBy({ left: step(), behavior: smooth });
    });
    track.addEventListener("scroll", onFrame(update), { passive: true });
    window.addEventListener("resize", onFrame(update));
    window.addEventListener("load", update);
    update();
  });

  /* Copy buttons on command blocks. */
  document.querySelectorAll(".command").forEach(function (block) {
    var code = block.querySelector("code");
    if (!code || !navigator.clipboard) return;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "copy";
    button.textContent = "Copy";
    button.addEventListener("click", function () {
      navigator.clipboard.writeText(code.textContent).then(
        function () {
          button.textContent = "Copied";
          window.setTimeout(function () {
            button.textContent = "Copy";
          }, 1500);
        },
        function () {
          button.textContent = "Copy";
        }
      );
    });
    block.appendChild(button);
  });
})();
