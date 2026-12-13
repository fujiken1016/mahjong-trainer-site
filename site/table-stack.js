/* J1461（K86・375px）説明文の長い表（役・何切るの比較表など）を、狭い画面ではカードに積む。
   数字だけの表（確率の行列表・18列など）は比較のために表のまま残し、横スクロールの影で続きを示す。
   手本＝マイベスト（比較表は列ごとに見出しつきの縦カード）・Wise（ラベルは上・1項目1行）。
   各セルに data-label（列見出し）を付けるだけ。見た目は _article_style.css の `.stk`（max-width:560px）が決める。 */
(function () {
  function clean(s) { return (s || '').replace(/[​⁠­]/g, '').replace(/\s+/g, ' ').trim(); }
  function run() {
    /* J1565：短い手牌（6字以下）は途中で折らない（CSS の td .hand.sh） */
    document.querySelectorAll('td .hand').forEach(function (h) { if (clean(h.textContent).length <= 6) h.classList.add('sh'); });
    document.querySelectorAll('table.cmp').forEach(function (t) {
      var head = t.tHead && t.tHead.rows[0];
      if (!head || t.tBodies.length === 0) return;
      var n = head.cells.length, rows = [].slice.call(t.tBodies[0].rows);
      if (n < 2 || n > 5 || rows.length < 2) return;
      if (rows.some(function (r) { return r.cells.length !== n; })) return;
      var long = 0;
      rows.forEach(function (r) { [].slice.call(r.cells).forEach(function (c, i) { if (i > 0 && clean(c.textContent).length >= 12) long++; }); });
      /* J1562：data-stack を付けた表は、短い表でも積む（4列で肝心の列が右に隠れる表） */
      if (long < 2 && !t.hasAttribute('data-stack')) return;
      var labels = [].slice.call(head.cells).map(function (c) { return clean(c.textContent); });
      rows.forEach(function (r) { [].slice.call(r.cells).forEach(function (c, i) { c.setAttribute('data-label', labels[i]); }); });
      t.classList.add('stk');
      var box = t.closest('.scroll-x'); if (box) box.classList.add('stacked');
    });
  }
  /* J1562：表が横にはみ出していない時は「← 表は横にスクロールできます →」を出さない（出ているのに動かない＝嘘の案内になる） */
  function hint() {
    document.querySelectorAll('.scroll-x').forEach(function (b) {
      var stacked = b.classList.contains('stacked') && window.matchMedia('(max-width:560px)').matches;
      var over = !stacked && b.scrollWidth > b.clientWidth + 1;
      var cap = b.querySelector('caption'); if (cap && !/スクロール/.test(cap.textContent)) cap = null;
      var pv = b.previousElementSibling; if (!(pv && pv.tagName === 'P' && /スクロール/.test(pv.textContent) && pv.textContent.length < 30)) pv = null;
      /* 文で書かれた案内（表の直前の段落・表の見出し）は、実際にはみ出す表だけに出す。同じ案内を CSS でも重ねない */
      if (pv) pv.style.display = over ? '' : 'none';
      if (cap) cap.style.display = over ? '' : 'none';
      b.classList.toggle('fits', stacked || !over || !!(pv || cap));
    });
  }
  function go() { run(); hint(); }
  window.addEventListener('resize', hint);
  window.addEventListener('load', hint);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
