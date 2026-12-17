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
            (nx.tagName === 'INPUT' || nx.tagName === 'SELECT' || nx.classList.contains('cb'))) {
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

  sync(true);
  setInterval(function () { try { sync(); } catch (e) {} }, 800);
  window.addEventListener('resize', function () {
    if (window.innerWidth < MQ) location.reload();
  });
})();
