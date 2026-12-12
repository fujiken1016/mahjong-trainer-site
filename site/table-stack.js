/* J1461（K86・375px）説明文の長い表（役・何切るの比較表など）を、狭い画面ではカードに積む。
   数字だけの表（確率の行列表・18列など）は比較のために表のまま残し、横スクロールの影で続きを示す。
   手本＝マイベスト（比較表は列ごとに見出しつきの縦カード）・Wise（ラベルは上・1項目1行）。
   各セルに data-label（列見出し）を付けるだけ。見た目は _article_style.css の `.stk`（max-width:560px）が決める。 */
(function () {
  function clean(s) { return (s || '').replace(/[​⁠­]/g, '').replace(/\s+/g, ' ').trim(); }
  function run() {
    document.querySelectorAll('table.cmp').forEach(function (t) {
      var head = t.tHead && t.tHead.rows[0];
      if (!head || t.tBodies.length === 0) return;
      var n = head.cells.length, rows = [].slice.call(t.tBodies[0].rows);
      if (n < 2 || n > 5 || rows.length < 2) return;
      if (rows.some(function (r) { return r.cells.length !== n; })) return;
      var long = 0;
      rows.forEach(function (r) { [].slice.call(r.cells).forEach(function (c, i) { if (i > 0 && clean(c.textContent).length >= 12) long++; }); });
      if (long < 2) return;
      var labels = [].slice.call(head.cells).map(function (c) { return clean(c.textContent); });
      rows.forEach(function (r) { [].slice.call(r.cells).forEach(function (c, i) { c.setAttribute('data-label', labels[i]); }); });
      t.classList.add('stk');
      var box = t.closest('.scroll-x'); if (box) box.classList.add('stacked');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
