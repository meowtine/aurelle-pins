/* Aurelle: one gentle Etsy review ask, 3+ days after first use (buyers only, never in demo) */
(function () {
  try {
    if (/[?&]demo\b/.test(location.search)) return;
    var licensed = Object.keys(localStorage).some(function (k) { return /_lic$/.test(k) && localStorage.getItem(k); });
    if (!licensed) return;
    var K = 'aurelle_rv', s = JSON.parse(localStorage.getItem(K) || '{}'), now = Date.now(), DAY = 864e5;
    if (!s.first) { s.first = now; localStorage.setItem(K, JSON.stringify(s)); return; }
    if (s.done || (s.shown || 0) >= 2 || now - s.first < 3 * DAY || (s.snooze && now < s.snooze)) return;
    var name = (document.title || 'this planner').split(/[|·–-]/)[0].trim();
    setTimeout(function () {
      if (document.getElementById('gate') || document.getElementById('aurelle-review')) return;
      var d = document.createElement('div');
      d.id = 'aurelle-review';
      d.setAttribute('role', 'dialog');
      d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:9999;width:min(92vw,420px);background:#fff;color:#3e3330;border-radius:18px;box-shadow:0 12px 40px rgba(40,30,30,.22);padding:16px 18px;font:14px/1.45 system-ui,-apple-system,sans-serif;text-align:left';
      d.innerHTML = '<div style="font-weight:700;font-size:15px;margin-bottom:4px">Enjoying ' + name.replace(/</g, '') + '? \u2B50</div>' +
        '<div style="opacity:.8">We\u2019re a tiny shop, and a quick Etsy review truly helps other planners find us. Something not working? Message us on Etsy and we\u2019ll fix it.</div>' +
        '<div style="display:flex;gap:8px;margin-top:12px;justify-content:flex-end">' +
        '<button type="button" data-a="later" style="border:0;background:#f3ece6;color:#3e3330;border-radius:999px;padding:8px 14px;font:600 13px system-ui;cursor:pointer">Maybe later</button>' +
        '<a data-a="go" href="https://www.etsy.com/your/purchases" target="_blank" rel="noopener" style="background:#3e3330;color:#fff;border-radius:999px;padding:8px 14px;font:600 13px system-ui;text-decoration:none">Leave a review</a></div>';
      d.addEventListener('click', function (e) {
        var a = e.target.closest('[data-a]'); if (!a) return;
        if (a.dataset.a === 'go') s.done = 1; else s.snooze = Date.now() + 7 * DAY;
        localStorage.setItem(K, JSON.stringify(s)); d.remove();
      });
      s.shown = (s.shown || 0) + 1; localStorage.setItem(K, JSON.stringify(s));
      document.body.appendChild(d);
    }, 8000);
  } catch (e) {}
})();
