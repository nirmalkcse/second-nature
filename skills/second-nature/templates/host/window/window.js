/* The day on screen, the choice, and what the window does when it is not the active one. No network and no library. */
(function () {
  var root = document.documentElement, NEED = 1.4, FROM = 6, TO = 21, LOW = 1, HIGH = 3.2;

  /* Sample. Put your own sailings here: when it leaves and lands (hours), state runs, doubt, stays or done, wind in knots. */
  var DAY = [
    { at: 7 + 5 / 60, state: 'done', wind: 14 }, { at: 10.25, state: 'done', wind: 18 },
    { at: 14 + 10 / 60, state: 'doubt', wind: 24, ask: 'The slip may hold 1.2\u00a0m when Sula lands at 14:25. She needs 1.4\u00a0m. Passengers were told they would hear by 13:20.' },
    { at: 15 + 40 / 60, state: 'runs', wind: 29 },
    { at: 17 + 55 / 60, state: 'doubt', wind: 38, ask: 'Gusts are forecast at 38\u00a0knots. Sula stays in over 40. Passengers were told they would hear by 17:00.' },
    { at: 19 + 20 / 60, state: 'stays', wind: 44, ask: 'Gusts are forecast at 44\u00a0knots. Sula stays in over 40.' }
  ];
  /* One day for each crossing in the sidebar, in its order. */
  var DAYS = [DAY,
    [{ at: 6 + 40 / 60, state: 'done', wind: 13 }, { at: 9.5, state: 'done', wind: 17 }, { at: 11 + 50 / 60, state: 'done', wind: 20 }, { at: 15.5, state: 'runs', wind: 27 }],
    [{ at: 9, state: 'done', wind: 16 }, { at: 11 + 40 / 60, state: 'done', wind: 20 }, { at: 16 + 20 / 60, state: 'runs', wind: 31 }, { at: 18 + 40 / 60, state: 'doubt', wind: 39, ask: 'Gusts are forecast at 39\u00a0knots. Sula stays in over 40. Passengers were told they would hear by 17:40.' }]
  ];
  var SAYS = { done: 'Sailed', runs: 'Running', doubt: 'In doubt', stays: 'Not running' }, chosen = 2;
  function tide(t) { return 2.1 - 0.9 * Math.cos(2 * Math.PI * (t - 13.92) / 12.42); } // your gauge and forecast go here

  function clock(t) { var m = Math.round(t * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function x(t) { return (t - FROM) / (TO - FROM) * 100; }
  function y(m) { return 96 - (m - LOW) / (HIGH - LOW) * 92; }
  function make(tag, className, text) { var e = document.createElement(tag); if (className) e.className = className; if (text != null) e.textContent = text; return e; }
  function glyph(name) { var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), u = document.createElementNS(ns, 'use'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#' + name); s.appendChild(u); return s; }
  function place(e, left, top) { e.style.left = left + '%'; if (top != null) e.style.top = top + '%'; return e; }

  function drawSea() {
    var sea = document.getElementById('sea'), line = '', short = '', t, was = false;
    for (t = FROM; t <= TO + 0.001; t += 0.25) line += (line ? 'L' : 'M') + x(t).toFixed(2) + ' ' + y(tide(t)).toFixed(2);
    for (t = FROM; t <= TO; t += 0.05) { var under = tide(t) < NEED; if (under) short += (was ? 'L' : 'M') + x(t).toFixed(2) + ' ' + y(was ? tide(t) : NEED).toFixed(2); else if (was) short += 'L' + x(t).toFixed(2) + ' ' + y(NEED).toFixed(2) + 'z'; was = under; }
    sea.querySelector('.water').setAttribute('d', line); sea.querySelector('.short').setAttribute('d', short); sea.querySelector('.need').setAttribute('d', 'M0 ' + y(NEED) + 'H100');
    sea.appendChild(place(make('span', 'mark', 'Sula needs 1.4\u00a0m'), 0, y(NEED)));
    var now = place(make('i', 'now'), x(12 + 52 / 60)); now.appendChild(make('span', '', 'Now, 12:52')); sea.appendChild(now);
    for (t = FROM; t <= TO; t += 3) document.getElementById('hours').appendChild(place(make('span', '', clock(t)), x(t)));
  }

  function draw() {
    var sea = document.getElementById('sea'), list = document.getElementById('day'); list.textContent = '';
    sea.querySelectorAll('.boat').forEach(function (b) { b.remove(); });
    DAY.forEach(function (s, i) {
      var on = i === chosen, lands = s.at + 0.25, row = make('div', 'line ' + s.state + (s.state === 'done' ? ' gone' : '') + (on ? ' chosen' : '')); row.setAttribute('role', 'row');
      function cell(name, inside) { var c = make('span', name === 'state' ? 'state' : ''); c.setAttribute('role', 'cell'); if (name !== 'state') c.setAttribute('data-' + name, ''); [].concat(inside).forEach(function (n) { c.append(n); }); row.appendChild(c); }
      var pick = make('button', 'pick', clock(s.at)); pick.type = 'button'; pick.dataset.pick = i; if (on) pick.setAttribute('aria-current', 'true');
      cell('leaves', pick); cell('state', [glyph(s.state), SAYS[s.state]]); cell('boat', 'Sula'); cell('water', tide(lands).toFixed(1) + ' m'); cell('wind', s.wind + ' knots'); list.appendChild(row);
      if (s.state === 'done') return;
      var boat = place(make('button', 'boat ' + s.state), x(lands), y(tide(lands))); boat.type = 'button'; boat.dataset.pick = i; boat.setAttribute('aria-label', clock(s.at) + ', ' + SAYS[s.state].toLowerCase()); if (on) boat.setAttribute('aria-current', 'true'); boat.appendChild(glyph(s.state)); sea.appendChild(boat);
    });
    var c = DAY[chosen], open = c.state === 'doubt';
    document.getElementById('ask').textContent = 'The ' + clock(c.at) + { doubt: ' is waiting for you', runs: ' is running', stays: ' is not running', done: ' has sailed' }[c.state];
    document.getElementById('why').textContent = c.said || (open || c.state === 'stays' ? c.ask : 'It lands at ' + clock(c.at + 0.25) + ' with ' + tide(c.at + 0.25).toFixed(1) + '\u00a0m of water at the slip, in ' + c.wind + ' knots of wind.');
    document.getElementById('do').style.visibility = open || c.undo ? 'visible' : 'hidden';
    document.querySelector('#do .primary').hidden = !open; document.querySelector('#do .plain').textContent = open ? 'Run it' : 'Undo'; document.querySelector('#do .plain').dataset.say = open ? 'runs' : 'undo';
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button'); if (!b) return;
    if (b.dataset.pick) { chosen = +b.dataset.pick; var kind = b.className.indexOf('boat') >= 0 ? '.boat' : '.pick'; draw(); document.querySelector(kind + '[data-pick="' + chosen + '"]').focus(); return; }
    if (b.className === 'place') { // another crossing: its name, its day, and the sailing that waits first
      var all = [].slice.call(document.querySelectorAll('.place')), name = b.firstElementChild.textContent;
      all.forEach(function (p) { if (p === b) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current'); });
      DAY = DAYS[all.indexOf(b)]; chosen = DAY.findIndex(function (s) { return s.state === 'doubt'; }); if (chosen < 0) chosen = Math.max(0, DAY.findIndex(function (s) { return s.state !== 'done'; }));
      document.querySelectorAll('[data-place]').forEach(function (e) { e.textContent = name; }); document.querySelector('.day').setAttribute('aria-label', 'Sailings to ' + name + ' today');
      draw(); if (root.getAttribute('data-side') === 'open') document.querySelector('.shade').click(); return;
    }
    if (b.hasAttribute('data-side')) { var open = root.getAttribute('data-side') !== 'open'; root.setAttribute('data-side', open ? 'open' : 'closed'); document.querySelector('.menu').setAttribute('aria-expanded', String(open)); document.querySelector(open ? '.place' : '.menu').focus(); return; }
    if (b.dataset.say) { var s = DAY[chosen]; if (b.dataset.say === 'undo') { s.state = s.undo; delete s.undo; delete s.said; } else { s.undo = s.state; s.state = b.dataset.say; s.said = 'Passengers on it are being told now.'; } draw(); document.querySelector('#do .plain').focus(); return; } // send it to your server here
    if (b.dataset.go) { root.setAttribute('data-state', b.dataset.go); if (b.dataset.go === 'working') setTimeout(function () { root.setAttribute('data-state', 'day'); }, 900); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.getAttribute('data-side') === 'open') document.querySelector('.shade').click(); });

  window.addEventListener('blur', function () { root.setAttribute('data-active', 'false'); });
  window.addEventListener('focus', function () { root.removeAttribute('data-active'); });
  var asked = /[?&]state=([a-z]+)/.exec(location.search || ''); if (asked && root.getAttribute('data-states').split(' ').indexOf(asked[1]) >= 0) root.setAttribute('data-state', asked[1]);
  drawSea(); draw();
})();
