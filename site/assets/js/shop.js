/* Template Shop tabs: the chosen category moves to the top (with a short fade) */
(function () {
  'use strict';
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.shop .tab'));
  var box = document.querySelector('.shop .sections');
  if (!box || !tabs.length) return;
  var order = Array.prototype.map.call(box.children, function (s) { return s.id; });
  tabs.forEach(function (t) {
    t.setAttribute('type', 'button');
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.classList.toggle('on', x === t); x.setAttribute('aria-pressed', x === t ? 'true' : 'false'); });
      var k = t.dataset.k;
      var secs = Array.prototype.slice.call(box.children);
      secs.forEach(function (s) { s.classList.add('fade'); });
      setTimeout(function () {
        var ids = k === 'all' ? order : [k].concat(order.filter(function (i) { return i !== k; }));
        ids.forEach(function (i) { box.appendChild(document.getElementById(i)); });
        requestAnimationFrame(function () { secs.forEach(function (s) { s.classList.remove('fade'); }); });
      }, 220);
    });
  });
})();
