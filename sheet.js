/* Signature move: the contact sheet marks itself up.
   Each frame's red loop draws as its object arrives (vertical or lateral), and
   un-draws when the reader scrolls back. At the inquiry, frame 05 gets a second
   loop and the word "select". Drives only CSS variables; no engine changes. */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-sheet]'));
  var frames = links.map(function (a) {
    return { a: a, target: document.getElementById(a.getAttribute('data-sheet')) };
  });
  var sheet = document.querySelector('.sheet');
  var inquiry = document.getElementById('inquiry');
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var ticking = false;

  function update() {
    ticking = false;
    var w = innerWidth, h = innerHeight;
    frames.forEach(function (f) {
      if (!f.target) return;
      var r = f.target.getBoundingClientRect();
      // arrived when its leading corner is well inside the viewport on both axes
      var px = clamp((w * 0.92 - r.left) / (w * 0.42));
      var py = clamp((h * 0.92 - r.top) / (h * 0.5));
      var gone = r.bottom < 0 && r.right < 0;
      f.a.style.setProperty('--draw', gone ? 1 : Math.min(px, py).toFixed(3));
    });
    if (inquiry && sheet) {
      var ri = inquiry.getBoundingClientRect();
      var s = clamp((h * 0.75 - ri.top) / (h * 0.45));
      var last = links[links.length - 1];
      last.style.setProperty('--draw2', s.toFixed(3));
      sheet.style.setProperty('--sel', clamp(s * 2 - 1).toFixed(3));
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  // the first frame draws itself on arrival rather than appearing pre-drawn
  var t0 = null, first = links[0];
  function intro(ts) {
    if (t0 === null) t0 = ts;
    var k = clamp((ts - t0 - 450) / 900);
    var e = 1 - Math.pow(1 - k, 3);
    if (window.scrollY < 10) first.style.setProperty('--draw', e.toFixed(3));
    if (k < 1) requestAnimationFrame(intro); else update();
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) update();
  else { update(); first.style.setProperty('--draw', 0); requestAnimationFrame(intro); }
})();
