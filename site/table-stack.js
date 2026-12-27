/* J1723（K103）カード積みは廃止。説明文の長い表も、通常の表（横スクロール可）のまま出す。
   理由＝「説明文の長い表を375pxで1行ずつカードに積む」手本が3件揃わなかった（確認できたのはマイベストの仕様表1件。
   Wise の比較表は積みだが数字・短語で説明文ではない）。J1720 の結論に合わせる。記録＝副業/design_compare/K103_構造点検/J1723_table_stack/。
   残す機能＝短い手牌（6字以下）を折らない／はみ出さない表の「← 表は横にスクロールできます →」を隠す。
   data-label の付与と .stk の付与は行わない（_article_style.css の .stk 規則は無効のまま残る・触らない）。 */
(function () {
  function clean(s) { return (s || '').replace(/[​⁠­]/g, '').replace(/\s+/g, ' ').trim(); }
  /* J1568：数字・記号がほとんどのセル（「1,000・2,000点」「282,105（15.8%）」）は「説明文」ではない */
  function isProse(s) {
    s = clean(s); if (s.length < 12) return false;
    var d = (s.match(/[0-9０-９,.\/%()（）：:+＋\-－×・~〜、=＝]/g) || []).length;
    return d / s.length < 0.4;
  }
  function run() {
    var mobile = window.matchMedia('(max-width:560px)').matches;
    /* J1565：短い手牌（6字以下）は途中で折らない（CSS の td .hand.sh） */
    document.querySelectorAll('td .hand').forEach(function (h) { if (clean(h.textContent).length <= 6) h.classList.add('sh'); });
    document.querySelectorAll('table.cmp').forEach(function (t) {
      var box = t.closest('.scroll-x');
      t.classList.remove('stk'); if (box) box.classList.remove('stacked');
      var head = t.tHead && t.tHead.rows[0];
      if (!head || t.tBodies.length === 0) return;
      if (t.hasAttribute('data-nostack')) return;
      var n = head.cells.length, rows = [].slice.call(t.tBodies[0].rows);
      if (n < 2 || n > 5 || rows.length < 2) return;
      if (rows.some(function (r) { return r.cells.length !== n; })) return;
      var longOld = 0, longNew = 0;
      rows.forEach(function (r) { [].slice.call(r.cells).forEach(function (c, i) {
        if (i > 0 && clean(c.textContent).length >= 12) longOld++;
        if (i > 0 && isProse(c.textContent)) longNew++;
      }); });
      var forced = t.hasAttribute('data-stack');
      /* J1562：data-stack を付けた表は、短い表でも積む（4列で肝心の列が右に隠れる表） */
      var fos = t.hasAttribute('data-fit-or-stack'); /* J1568：幅に収まる時は表、収まらない時だけカードに積む */
      if (longOld < 2 && !forced && !fos) return;
      var labels = [].slice.call(head.cells).map(function (c) { return clean(c.textContent); });
      rows.forEach(function (r) { [].slice.call(r.cells).forEach(function (c, i) { c.setAttribute('data-label', labels[i]); }); });
      /* J1568：行ごとに説明文が入っている表だけ積む。短い語・数字の表（13行の経過表・年別の数字表・点数表）は
         カードにすると1行が200px超に伸びて比べられないので、表のまま。ただし表のままだと幅を超える時は従来どおり積む */
      var ratio = longNew / (rows.length * (n - 1));
      if (fos) { if (!mobile || t.getBoundingClientRect().width <= (box || t.parentElement).clientWidth + 1) return; }
      else if (!forced && !(longNew >= 2 && ratio >= 0.3)) {
        var w = t.getBoundingClientRect().width, bw = (box || t.parentElement).clientWidth;
        if (!mobile || w <= bw + 1) {
          /* 表のままだと、どれかの列が細すぎて1つのセルが4行以上に伸びる（説明文の列）なら、従来どおり積む */
          var squeezed = false;
          for (var ci = 1; ci < n; ci++) {
            var mx = 0; rows.forEach(function (r) { mx = Math.max(mx, clean(r.cells[ci].textContent).length); });
            var cw = head.cells[ci].getBoundingClientRect().width - 12;
            if (mobile && cw > 0 && mx * 13.5 / cw > 3.2) squeezed = true;
          }
          if (!squeezed) return;
        }
      }
      /* J1723：ここで積まない（手本3件未満） */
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
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(go, 150); });
  window.addEventListener('load', go);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
