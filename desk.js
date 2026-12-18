/* SMART - desktop layer (V5.6). Phones are untouched: nothing below runs
   under 980px wide, and every rule in desk.css is scoped the same way. */
(function () {
  var MQ = 980;
  if (window.innerWidth < MQ) {
    window.addEventListener('resize', function () {
      if (window.innerWidth >= MQ) location.reload();
    });
    return;
  }

  function $(id) { return document.getElementById(id); }
  function srcEl(id) {
    if (id === 'logoutBtn') return document.querySelector('#s2 button[onclick*="logout"]');
    return $(id);
  }
  function shown(id) { var e = srcEl(id); return !!e && e.style.display !== 'none'; }

  var NAV = [
    { key: 'home',   label: 'الرئيسية' },
    { key: 'parts',  label: 'قطع غيار',      src: 'partsBtn' },
    { key: 'compat', label: 'التوافقات',     src: 'compatBtn' },
    { key: 'chat',   label: 'شات عام',       src: 'chatBtn', badge: 'chatBadge' },
    { key: 'owner',  label: 'لوحة المالك',   src: 'ownBtn' },
    { key: 'sup',    label: 'حساب الموردين', src: 'supBtn' },
    { key: 'appr',   label: 'اعتماد الحضور', src: 'apprBtn', badge: 'apprBadge' },
    { key: 'sheet',  label: 'شيت الحسابات',  src: 'ownerBtn' },
    { key: 'out',    label: 'خروج',          src: 'logoutBtn', danger: true }
  ];

  var side = document.createElement('aside');
  side.id = 'dskSide';
  side.innerHTML =
    '<div class="dsBrand"><img alt="" src="' +
    (document.querySelector('img.logo') ? document.querySelector('img.logo').getAttribute('src') : '') +
    '"><div><b>SMART</b><i>FOR REPAIR</i></div></div>' +
    '<div class="dsNav" id="dsNav"></div>' +
    '<div class="dsWho"><div class="av" id="dsAv">?</div><div><b id="dsName">—</b><span id="dsSub">—</span></div></div>' +
    '<div class="dsVer" id="dsVer"></div>';
  document.body.appendChild(side);

  function curScreen() { var e = document.querySelector('.screen.on'); return e ? e.id : ''; }

  var lastSig = '';

  function signature() {
    var s = [];
    NAV.forEach(function (it) {
      if (it.src && !srcEl(it.src)) return;
      if (it.src && !shown(it.src)) return;
      var bd = it.badge ? $(it.badge) : null;
      s.push(it.key + (bd && bd.style.display !== 'none' ? ':' + bd.textContent.trim() : ''));
    });
    s.push('|' + (window.U ? U.n : '') + '|' + (window.U ? U.br : '') + '|' + (window.U && U.own ? 1 : 0));
    var v = $('bld');
    s.push('|' + (v ? v.textContent : ''));
    return s.join(',');
  }

  function buildNav() {
    var nav = $('dsNav');
    nav.innerHTML = '';
    NAV.forEach(function (it) {
      var src = it.src ? srcEl(it.src) : null;
      if (it.src && (!src || !shown(it.src))) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'dnav';
      b.setAttribute('data-key', it.key);
      b.textContent = it.label;
      if (it.badge) {
        var bd = $(it.badge);
        if (bd && bd.style.display !== 'none' && bd.textContent.trim()) {
          var sp = document.createElement('span');
          sp.className = 'dsBadge';
          sp.textContent = bd.textContent.trim();
          b.appendChild(sp);
        }
      }
      if (it.danger) b.style.color = '#ff5a4d';
      b.addEventListener('click', function () {
        if (it.key === 'home') { go('s2'); }
        else if (src) { src.click(); }
        sync(true);
      });
      nav.appendChild(b);
    });
  }

  function markActive() {
    var s = curScreen(), key = '';
    if (s === 's2') key = 'home';
    else if (s === 's10' || s === 's14') key = 'parts';
    else if (s === 's11') key = 'compat';
    else if (s === 's15') key = 'chat';
    else if (s === 's12') key = 'appr';
    else if (s === 's9') key = 'sup';
    Array.prototype.forEach.call(document.querySelectorAll('#dsNav .dnav'), function (b) {
      var want = !!key && b.getAttribute('data-key') === key;
      if (b.classList.contains('on') !== want) b.classList.toggle('on', want);
    });
  }

  function sync(force) {
    var s = curScreen();
    var logged = !!(s && s !== 's1' && window.U && U.n);
    side.classList.toggle('on', logged);
    document.body.classList.toggle('dsk', logged);
    if (!logged) { lastSig = 'out'; return; }
    var sig = signature();
    if (force || sig !== lastSig) { lastSig = sig; buildNav(); }
    markActive();
    var nm = U.n || '';
    var sub = (U.own ? 'المالك' : 'موظف') + (U.br ? ' · ' + U.br : '');
    if ($('dsName').textContent !== nm) $('dsName').textContent = nm;
    if ($('dsSub').textContent !== sub) $('dsSub').textContent = sub;
    var av = nm ? nm.trim().charAt(0) : '?';
    if ($('dsAv').textContent !== av) $('dsAv').textContent = av;
    var v = $('bld');
    var vt = v ? v.textContent : '';
    if ($('dsVer').textContent !== vt) $('dsVer').textContent = vt;
    gridify('s3');
    gridify('sE');
  }

  /* follow the app's own navigator */
  if (typeof window.go === 'function') {
    var _go = window.go;
    window.go = function (s) { var r = _go(s); try { sync(); } catch (e) {} return r; };
  }

  /* group label + field pairs so the form lays out in columns on desktop */
  function gridify(id) {
    var sc = $(id);
    if (!sc || sc.getAttribute('data-dg')) return;
    sc.setAttribute('data-dg', '1');

    var kids = Array.prototype.slice.call(sc.children);
    var grid = document.createElement('div');
    grid.className = 'dgrid';
    var btnrow = null, prevBtn = false;
    var deferred = [];

    kids.forEach(function (el) {
      if (!el.parentNode || el.parentNode !== sc) return;   /* already moved */

      if (el.tagName === 'LABEL') {
        var nx = el.nextElementSibling;
        var wrap = document.createElement('div');
        wrap.className = 'fld';
        wrap.appendChild(el);
        if (nx && nx.parentNode === sc &&
            (nx.tagName === 'INPUT' || nx.tagName === 'SELECT' || nx.classList.contains('cb') || nx.classList.contains('pmw'))) {
          wrap.appendChild(nx);
        }
        grid.appendChild(wrap);
        prevBtn = false;
        return;
      }

      if (el.tagName === 'BUTTON') {
        if (el.id === 'dlv') {
          var dv = el.nextElementSibling;
          var w2 = document.createElement('div');
          w2.className = 'fld full';
          w2.appendChild(el);
          if (dv && dv.id === 'dvI') w2.appendChild(dv);
          deferred.push(w2);
          prevBtn = false;
          return;
        }
        if (!btnrow || !prevBtn) {
          btnrow = document.createElement('div');
          btnrow.className = 'fld full btnrow';
          grid.appendChild(btnrow);
        }
        btnrow.appendChild(el);
        prevBtn = true;
        return;
      }

      /* divs and anything else: keep the element itself, mark it full width */
      el.classList.add('fld');
      el.classList.add('full');
      grid.appendChild(el);
      prevBtn = false;
    });

    if (deferred.length) {
      var anchor = (btnrow && btnrow.parentNode === grid) ? btnrow : null;
      deferred.forEach(function (w) {
        if (anchor) { grid.insertBefore(w, anchor); } else { grid.appendChild(w); }
      });
    }
    if (grid.children.length) sc.appendChild(grid);
  }

  /* ---------- desktop dashboard: numbers strip + latest records ---------- */
  var AR_M = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var dash = { at: 0, busy: false, key: '', okShown: false };

  function num(v) {
    var n = parseFloat(String(v == null ? '' : v).replace(/[^\d.\-]/g, ''));
    return isNaN(n) ? 0 : n;
  }

  function dashWanted() { return !!(window.U && U.own && U.n && U.br); }

  function mountDash() {
    var sc = $('s3');
    if (!sc) return false;
    if (!dashWanted()) {
      ['dskStats', 'dskRecs'].forEach(function (id) { var e = $(id); if (e) e.remove(); });
      return false;
    }
    var stats = $('dskStats');
    if (!stats) {
      stats = document.createElement('div');
      stats.id = 'dskStats';
      stats.className = 'dsStats';
      stats.innerHTML = '<div class="st"><b>—</b><span>جاري التحميل</span></div>';
    }
    if (stats.parentNode !== sc) sc.insertBefore(stats, sc.firstChild);
    var recs = $('dskRecs');
    if (!recs) {
      recs = document.createElement('section');
      recs.id = 'dskRecs';
      recs.className = 'dsRecs';
      recs.innerHTML = '<div class="dsEmpty">جاري التحميل...</div>';
    }
    if (recs.parentNode !== sc) sc.appendChild(recs);
    return true;
  }

  function loadDash(force) {
    if (!dashWanted() || typeof window.run !== 'function') return;
    var m = (typeof today === 'function' ? today() : '').slice(0, 7);
    var key = U.br + '|' + m;
    var now = Date.now();
    if (!force && key === dash.key && now - dash.at < 45000) return;
    if (dash.busy) return;
    dash.busy = true;
    dash.key = key;
    run('ownerBranchEntries', [U.n, U.p, U.br], function (r) {
      dash.busy = false; dash.at = Date.now();
      if (!r || !r.ok) return;
      try { renderDash(r.rows || []); } catch (e) {}
    }, function () { dash.busy = false; dash.at = Date.now(); });
  }

  function statCard(v, label, sub) {
    return '<div class="st"><b>' + v + '</b><span>' + label + '</span>' + (sub ? '<em>' + sub + '</em>' : '') + '</div>';
  }

  function renderDash(rows) {
    var stats = $('dskStats'), recs = $('dskRecs');
    if (!stats || !recs) return;
    var m = (typeof today === 'function' ? today() : '').slice(0, 7);
    var mi = parseInt(m.slice(5, 7), 10) - 1;
    var mname = AR_M[mi] || '';
    var month = rows.filter(function (x) { return String(x.t).slice(0, 7) === m; });
    var del = 0, part = 0;
    month.forEach(function (x) { del += num(x.del); part += num(x.part); });
    stats.innerHTML =
      statCard(month.length, 'أجهزة ' + mname) +
      statCard(del, 'التسليم (جنيه)') +
      statCard(part, 'قطع الغيار (جنيه)') +
      statCard(del - part, 'الفرق', 'تسليم − قطع غيار');

    var last = rows.slice().sort(function (a, b) { return String(a.t) < String(b.t) ? 1 : -1; }).slice(0, 5);
    var head = '<div class="dsHead"><h3>آخر التسجيلات · ' + esc(U.br) + '</h3><span>' +
      (month.length ? 'آخر ' + last.length + ' من ' + month.length + ' جهاز في ' + mname : '') + '</span></div>';
    if (!last.length) {
      recs.innerHTML = head + '<div class="dsEmpty">مفيش تسجيلات في ' + mname + ' لحد دلوقتي</div>';
      return;
    }
    var body = last.map(function (x) {
      var p = (x.part === '' || x.part == null) ? '—' : esc(x.part);
      return '<tr><td>' + esc(x.dev) + '</td><td>' + esc(x.flt) + '</td>' +
        '<td class="n">' + p + '</td>' +
        '<td class="dim">' + (x.sup ? esc(x.sup) : '—') + '</td>' +
        '<td class="n">' + esc(x.del) + '</td>' +
        '<td>' + (x.pay ? esc(x.pay) : '—') + '</td>' +
        '<td class="dim">' + fd(String(x.t).slice(0, 10)) + '</td></tr>';
    }).join('');
    recs.innerHTML = head +
      '<table><thead><tr><th>الجهاز</th><th>العطل</th><th>قطعة الغيار</th><th>المورد</th>' +
      '<th>التسليم</th><th>الدفع</th><th>التاريخ</th></tr></thead><tbody>' + body + '</tbody></table>';
  }

  function dashTick() {
    var s = curScreen();
    if (s !== 's3') { dash.okShown = false; return; }
    if (!mountDash()) return;
    var ok = $('okMsg');
    if (ok && ok.style.display !== 'none' && !dash.okShown) { dash.okShown = true; loadDash(true); return; }
    if (ok && ok.style.display === 'none') dash.okShown = false;
    loadDash(false);
  }

  sync(true);
  setInterval(function () { try { sync(); dashTick(); } catch (e) {} }, 800);
  window.addEventListener('resize', function () {
    if (window.innerWidth < MQ) location.reload();
  });
})();
