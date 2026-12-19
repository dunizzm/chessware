// ChessWare — проверка перед доступом к сайту.
// Полноэкранный слой поверх текущей страницы (URL не меняется): два раунда,
// в каждом поле 3×3 нужно выбрать три одинаковые SVG-фигуры.
// Пока проверка не пройдена, html имеет класс cw-locked и контент скрыт (styles.css).
(function () {
  'use strict';

  var ROUNDS = 2;
  var html = document.documentElement;
  html.classList.add('cw-locked');

  var LOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20 7.4 14.4 3.8 11.8l.6-2.6 6.2-4.8L12.6 2l1.6 2.4c3 1.8 5.2 5.8 5.2 10.2V20Z"/><rect x="4" y="20" width="16" height="2.4" rx="1.1"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M7.8 12.4l2.9 2.9 5.5-6"/></svg>';

  // Набор фигур: stroke-иконки 24×24.
  var ICONS = {
    star: '<path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.3L12 17.1l-5.6 3 1.1-6.3L2.9 9.4l6.3-.9z"/>',
    diamond: '<path d="M12 2.5 21.5 12 12 21.5 2.5 12z"/><path d="M12 8 16 12l-4 4-4-4z"/>',
    shield: '<path d="M12 2.8 20 6v6c0 4.6-3.4 8.2-8 9.2-4.6-1-8-4.6-8-9.2V6z"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8"/>',
    crown: '<path d="M3.5 18.5h17"/><path d="M4.5 8.5l4 4L12 5l3.5 7.5 4-4-1.8 8H6.3z"/>',
    hexagon: '<path d="M12 2.6 20.1 7.3v9.4L12 21.4 3.9 16.7V7.3z"/><circle cx="12" cy="12" r="2.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
    bolt: '<path d="M13 2.5 4.5 13.5H11L10 21.5l8.5-11H12z"/>',
    flag: '<path d="M5.5 21V3.5"/><path d="M5.5 4.5h11.5l-2.2 3.5 2.2 3.5H5.5"/>',
    key: '<circle cx="7.5" cy="15.5" r="3.5"/><path d="M10 13 20 3M15.5 7.5 18 10M18.5 4.5 21 7"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.8 2.5H4.2z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    pawn: '<circle cx="12" cy="6.5" r="3"/><path d="M9.5 10h5c0 2.2.8 3.8 2.6 5.6 1.4 1.3 2.2 2.3 2.4 3.9H4.5c.2-1.6 1-2.6 2.4-3.9 1.8-1.8 2.6-3.4 2.6-5.6z"/>',
    rook: '<path d="M5 21V8h3v3h2V8h4v3h2V8h3v13z"/><path d="M4 21h16"/>',
    arrow: '<path d="M5 19 19 5M11 5h8v8"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
    triangle: '<path d="M12 3.5 21.5 20H2.5z"/><path d="M12 10 16 17H8z"/>'
  };
  var NAMES = Object.keys(ICONS);

  var gate = null;
  var card = null;
  var grid = null;
  var roundText = null;
  var dots = null;
  var doneEl = null;
  var state = { round: 1, tiles: [], selected: [], locked: false };

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  function pick(arr, n) {
    return shuffle(arr.slice()).slice(0, n);
  }

  function svgIcon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }

  // Новое поле: 3 одинаковые фигуры + 6 разных других.
  function newBoard() {
    var target = NAMES[Math.floor(Math.random() * NAMES.length)];
    var others = NAMES.filter(function (n) { return n !== target; });
    var tiles = [];
    for (var i = 0; i < 3; i++) tiles.push({ name: target, target: true });
    pick(others, 6).forEach(function (n) { tiles.push({ name: n, target: false }); });
    state.tiles = shuffle(tiles);
    state.selected = [];
    state.locked = false;
  }

  function paintBoard() {
    grid.innerHTML = '';
    state.tiles.forEach(function (tile, idx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cw-tile';
      b.setAttribute('aria-label', 'Фигура ' + (idx + 1));
      b.innerHTML = svgIcon(tile.name);
      b.addEventListener('click', function () { onTile(idx, b); });
      grid.appendChild(b);
    });
  }

  function paintRound() {
    roundText.textContent = 'Раунд ' + state.round + ' из ' + ROUNDS;
    dots.innerHTML = '';
    for (var i = 1; i <= ROUNDS; i++) {
      var d = document.createElement('i');
      if (i < state.round) d.className = 'pass';
      else if (i === state.round) d.className = 'on';
      dots.appendChild(d);
    }
  }

  function startBoard() {
    newBoard();
    paintBoard();
    paintRound();
  }

  function onTile(idx, el) {
    if (state.locked) return;
    var pos = state.selected.indexOf(idx);
    if (pos !== -1) {
      state.selected.splice(pos, 1);
      el.classList.remove('sel');
      return;
    }
    if (state.selected.length >= 3) return;
    state.selected.push(idx);
    el.classList.add('sel');
    if (state.selected.length === 3) check();
  }

  function check() {
    state.locked = true;
    var nodes = grid.querySelectorAll('.cw-tile');
    var ok = state.selected.every(function (i) { return state.tiles[i].target; });
    state.selected.forEach(function (i) { nodes[i].classList.add(ok ? 'ok' : 'bad'); });

    if (ok) {
      setTimeout(function () {
        if (state.round < ROUNDS) {
          state.round++;
          startBoard();
        } else {
          finish();
        }
      }, 520);
      return;
    }

    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
    setTimeout(function () {
      card.classList.remove('shake');
      startBoard();
    }, 680);
  }

  function finish() {
    card.classList.add('done');
    doneEl.hidden = false;
    setTimeout(function () {
      gate.classList.add('out');
      setTimeout(function () {
        if (gate && gate.parentNode) gate.parentNode.removeChild(gate);
        html.classList.remove('cw-locked');
        gate = null;
      }, 380);
    }, 420);
  }

  function mount() {
    if (gate || document.getElementById('cw-gate')) return;

    gate = document.createElement('div');
    gate.id = 'cw-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-label', 'Проверка безопасности');
    gate.innerHTML = [
      '<div class="cw-card" id="cw-card">',
      '  <div class="cw-brand"><span class="cw-mark">' + LOGO + '</span><span>ChessWare</span></div>',
      '  <h2 class="cw-title">Подтвердите, что вы человек</h2>',
      '  <p class="cw-sub">Выберите три одинаковые фигуры</p>',
      '  <div class="cw-round"><span id="cw-round-text">Раунд 1 из 2</span><span class="cw-dots" id="cw-dots"></span></div>',
      '  <div class="cw-grid" id="cw-grid"></div>',
      '  <div class="cw-done" id="cw-done" hidden>' + CHECK + '<span>Проверено</span></div>',
      '</div>'
    ].join('');

    document.body.appendChild(gate);

    card = gate.querySelector('#cw-card');
    grid = gate.querySelector('#cw-grid');
    roundText = gate.querySelector('#cw-round-text');
    dots = gate.querySelector('#cw-dots');
    doneEl = gate.querySelector('#cw-done');

    startBoard();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
