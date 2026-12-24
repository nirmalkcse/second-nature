/* Which state is showing, and what the buttons do. No network and no library: put your own calls where it says so. */
(function () {
  var root = document.documentElement;

  /** Show one state: next, first, working, empty, error, offline, denied or long. */
  function show(state) { root.setAttribute('data-state', state); }

  var asked = /[?&]state=([a-z]+)/.exec(location.search || '');
  if (asked && (root.getAttribute('data-states') || '').split(' ').indexOf(asked[1]) >= 0) show(asked[1]);

  /** One row of the day. Text goes in as text, never as HTML: stores refuse panels that build HTML from data. */
  function row(sailing) {
    var li = document.createElement('li'), time = document.createElement('time'), box = document.createElement('div'), state = document.createElement('span');
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), use = document.createElementNS(ns, 'use');
    time.textContent = sailing.at; state.className = 'state ' + sailing.state;
    svg.setAttribute('class', 'glyph'); svg.setAttribute('aria-hidden', 'true'); use.setAttribute('href', '#' + sailing.state); svg.appendChild(use);
    state.appendChild(svg); state.appendChild(document.createTextNode(sailing.says)); box.appendChild(state);
    if (sailing.why) { var p = document.createElement('p'); p.textContent = sailing.why; box.appendChild(p); }
    li.appendChild(time); li.appendChild(box); return li;
  }

  /** Put real sailings in place of the sample: [{ at: '15:40', state: 'runs' | 'doubt' | 'stays', says: 'Running', why: '' }] */
  function later(sailings) { var list = document.getElementById('later'); list.textContent = ''; sailings.forEach(function (s) { list.appendChild(row(s)); }); }

  /** Heights in metres, evenly spaced over the time shown, as the line of the chart. low and high are the ends of the scale. */
  function tide(heights, low, high) {
    var d = heights.map(function (m, i) { return (i ? 'L' : 'M') + (i / (heights.length - 1) * 100).toFixed(1) + ' ' + (38 - (m - low) / (high - low) * 36).toFixed(1); }).join('');
    document.querySelector('.water').setAttribute('d', d);
  }

  /* Places on the chart are set here and not as style attributes: VS Code's content policy drops those. */
  document.querySelectorAll('[data-at]').forEach(function (e) { var at = e.getAttribute('data-at').split(' '); e.style.left = at[0] + '%'; e.style.top = at[1] + '%'; });

  document.addEventListener('click', function (e) {
    var button = e.target.closest ? e.target.closest('button') : null; if (!button) return;
    var go = button.getAttribute('data-go');
    if (go === 'working') { show('working'); setTimeout(function () { show('next'); }, 900); return; } // ask your server here, then show what it says
    if (go) return show(go);
    if (button.hasAttribute('data-tell')) { // a button that is on says so, and how to turn it off
      var on = button.getAttribute('aria-pressed') !== 'true';
      if (!button.dataset.says) button.dataset.says = button.textContent;
      button.setAttribute('aria-pressed', String(on));
      button.textContent = on ? 'We will tell you. Stop' : button.dataset.says;
    }
  });

  window.panel = { show: show, later: later, tide: tide };
})();
