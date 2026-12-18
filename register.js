/* Signature move: misregistration.
   Every .reg heading prints with two colour plates offset from the key plate.
   As the heading rises into the reading zone the plates converge to perfect
   register (--mis 1 -> 0). The folio's registration mark mirrors the heading
   of the chapter currently on screen, and the folio takes that chapter's ink. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var heads = Array.prototype.slice.call(document.querySelectorAll('.reg'));
  var chapters = Array.prototype.slice.call(document.querySelectorAll('[data-ch]'));
  var folio = document.querySelector('.folio');
  var folioNo = document.querySelector('.folio__no');
  var current = null;
  var ticking = false;
  // Title page prints itself on load: plates start out of register and lock in.
  var intro = reduce ? 0 : 1, introStart = null;
  function introTick(ts) {
    if (introStart === null) introStart = ts;
    intro = Math.max(0, 1 - (ts - introStart - 250) / 1100);
    if (ts - introStart < 250) intro = 1;
    frame();
    if (intro > 0) requestAnimationFrame(introTick);
  }

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  function frame() {
    ticking = false;
    var vh = window.innerHeight;
    heads.forEach(function (h) {
      if (reduce) { h.style.setProperty('--mis', 0); return; }
      var r = h.getBoundingClientRect();
      // 0 when the heading's top is at 95% of the viewport, 1 at 55%.
      var p = clamp((vh * 0.95 - r.top) / (vh * 0.4));
      var m = 1 - ease(p);
      if (h.classList.contains('reg--intro')) m = Math.max(m, ease(intro));
      h.style.setProperty('--mis', m.toFixed(3));
    });

    // Current chapter: the one under the folio line (top 12% of the viewport).
    var line = vh * 0.12, found = chapters[0];
    for (var i = 0; i < chapters.length; i++) {
      var cr = chapters[i].getBoundingClientRect();
      if (cr.top <= line && cr.bottom > line) { found = chapters[i]; break; }
    }
    if (found !== current) {
      current = found;
      folio.setAttribute('data-ground', found.className.match(/ch--(\w+)/)[1]);
      folioNo.textContent = found.getAttribute('data-ch');
    }
    var head = found.querySelector('.reg');
    var mis = head ? parseFloat(head.style.getPropertyValue('--mis')) || 0 : 0;
    folio.style.setProperty('--mis', mis.toFixed(3));
  }

  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();
  if (intro > 0) requestAnimationFrame(introTick);
})();
