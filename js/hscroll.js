/* Rows that scroll sideways (filter pills, the poet chips on phones) get an arrow at each
   end that still has more to see. An arrow shows only while there is more that way, and
   tapping it moves the row by most of its width. A new row opts in with data-hscroll. */
(function () {
  var SEL = '.pills, .quick, [data-hscroll]';

  function setup(el) {
    if (el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('hs')) return;
    var wrap = document.createElement('div');
    wrap.className = 'hs';
    el.parentNode.insertBefore(wrap, el);
    wrap.appendChild(el);
    el.classList.add('hs-s');
    var bl = button('hs-l', '‹', -1), br = button('hs-r', '›', 1);
    wrap.appendChild(bl);
    wrap.appendChild(br);

    function button(cls, text, dir) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'hs-btn ' + cls;
      b.textContent = text;
      // A pointer convenience only: keyboard and screen-reader users reach every option in the row itself.
      b.tabIndex = -1;
      b.setAttribute('aria-hidden', 'true');
      b.addEventListener('click', function () {
        el.scrollBy({ left: dir * Math.max(120, el.clientWidth * 0.7), behavior: 'smooth' });
      });
      return b;
    }

    var raf = 0;
    function update() {
      raf = 0;
      var w = el.clientWidth, max = el.scrollWidth - w;
      var l = w > 0 && el.scrollLeft > 2;
      var r = w > 0 && el.scrollLeft < max - 2;
      wrap.classList.toggle('l', l);
      wrap.classList.toggle('r', r);
      if (l || r) {
        var top = el.offsetTop + (el.clientHeight - 32) / 2;
        bl.style.top = br.style.top = top + 'px';
        bl.style.left = (el.offsetLeft + 6) + 'px';
        br.style.left = (el.offsetLeft + el.offsetWidth - 38) + 'px';
      }
    }
    function later() { if (!raf) raf = requestAnimationFrame(update); }

    el.addEventListener('scroll', later, { passive: true });
    window.addEventListener('resize', later);
    if (window.ResizeObserver) new ResizeObserver(later).observe(el);
    if (window.MutationObserver) new MutationObserver(later).observe(el, { childList: true, subtree: true, characterData: true });
    // The language switch changes the options' width without touching the row itself.
    if (window.MutationObserver) new MutationObserver(later).observe(document.documentElement, { attributes: true });
    // Fonts change the width of the options once they load.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
    later();
  }

  function all() { Array.prototype.forEach.call(document.querySelectorAll(SEL), setup); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
})();
