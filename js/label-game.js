/* The Brain Explained: "Label the brain" game
   Put each name on the right numbered label. Works with a mouse (drag or click),
   touch (drag or tap) and keyboard (Tab to a name, Enter, then Tab to a label, Enter).
   All visible text comes from the HTML (data-* attributes on the game). */
(function () {
  "use strict";
  var game = document.querySelector("[data-game]");
  if (!game) return;

  var t = function (key, values) {
    return (game.getAttribute("data-" + key) || "").replace(/\{(\w+)\}/g, function (m, k) { return values && values[k] !== undefined ? values[k] : m; });
  };
  var board = game.querySelector(".game-board__map");
  var svg = board.querySelector("svg");
  var status = game.querySelector(".game-status");
  var chips = [].slice.call(game.querySelectorAll(".game-chip"));
  var names = {};
  chips.forEach(function (c) { names[c.getAttribute("data-name")] = c.textContent.trim(); });

  // Numbered labels, in an order that does not give the answers away. x/y are map coordinates.
  var TARGETS = [
    { part: "parietal", x: 272, y: 92 },
    { part: "brainstem", x: 242, y: 300 },
    { part: "frontal", x: 128, y: 112 },
    { part: "cerebellum", x: 330, y: 250 },
    { part: "occipital", x: 364, y: 138 },
    { part: "temporal", x: 252, y: 194 },
  ];
  var vb = svg.viewBox.baseVal;
  var placed = {}; // label number -> part id
  var selected = null;

  var targets = TARGETS.map(function (tg, i) {
    var n = i + 1;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "game-target";
    b.style.left = ((tg.x - vb.x) / vb.width) * 100 + "%";
    b.style.top = ((tg.y - vb.y) / vb.height) * 100 + "%";
    b.innerHTML = '<span class="game-target__num" aria-hidden="true">' + n + '</span> <span class="game-target__text"></span> <span class="game-target__state" aria-hidden="true"></span>';
    b.addEventListener("click", function () { drop(n); });
    board.append(b);
    return b;
  });

  function render() {
    targets.forEach(function (b, i) {
      var n = i + 1;
      var id = placed[n];
      b.classList.toggle("is-filled", !!id);
      b.querySelector(".game-target__text").textContent = id ? names[id] : "";
      b.setAttribute("aria-label", t("target", { n: n, name: id ? names[id] : t("empty") }));
    });
    var used = {};
    Object.keys(placed).forEach(function (k) { used[placed[k]] = true; });
    chips.forEach(function (c) { c.parentElement.hidden = !!used[c.getAttribute("data-name")]; });
  }
  function clearMarks() {
    targets.forEach(function (b) {
      b.classList.remove("is-correct", "is-wrong");
      b.querySelector(".game-target__state").textContent = "";
    });
    svg.querySelectorAll(".brain-map__part").forEach(function (g) { g.classList.remove("is-correct"); });
    status.classList.remove("is-win");
  }
  function select(chip) {
    chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
    selected = chip ? chip.getAttribute("data-name") : null;
    if (chip) status.textContent = t("pick", { name: names[selected] });
  }
  function place(id, n) {
    Object.keys(placed).forEach(function (k) { if (placed[k] === id) delete placed[k]; });
    placed[n] = id;
    clearMarks();
    select(null);
    render();
    status.textContent = t("placed", { name: names[id], n: n });
  }
  function drop(n) {
    if (selected) { place(selected, n); return; }
    if (placed[n]) { // take a name back off a label
      var id = placed[n];
      delete placed[n];
      clearMarks();
      render();
      var chip = chips.filter(function (c) { return c.getAttribute("data-name") === id; })[0];
      if (chip) chip.focus();
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (chip.getAttribute("data-dragged")) { chip.removeAttribute("data-dragged"); return; }
      select(chip.getAttribute("aria-pressed") === "true" ? null : chip);
    });
    // Drag and drop (mouse, pen and touch)
    chip.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      var startX = e.clientX, startY = e.clientY, ghost = null, over = null;
      function move(ev) {
        if (!ghost) {
          if (Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) < 6) return;
          ghost = chip.cloneNode(true);
          ghost.classList.add("game-ghost");
          ghost.removeAttribute("aria-pressed");
          ghost.setAttribute("aria-hidden", "true");
          document.body.append(ghost);
          chip.classList.add("is-dragging");
        }
        ghost.style.transform = "translate(" + ev.clientX + "px," + ev.clientY + "px)";
        var hit = document.elementFromPoint(ev.clientX, ev.clientY);
        var tgt = hit && hit.closest(".game-target");
        if (over && over !== tgt) over.classList.remove("is-over");
        over = tgt;
        if (over) over.classList.add("is-over");
      }
      function up() {
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", up);
        document.removeEventListener("pointercancel", up);
        if (!ghost) return;
        ghost.remove();
        chip.classList.remove("is-dragging");
        chip.setAttribute("data-dragged", "1");
        setTimeout(function () { chip.removeAttribute("data-dragged"); }, 0);
        if (over) {
          over.classList.remove("is-over");
          place(chip.getAttribute("data-name"), targets.indexOf(over) + 1);
        }
      }
      document.addEventListener("pointermove", move);
      document.addEventListener("pointerup", up);
      document.addEventListener("pointercancel", up);
    });
  });

  game.querySelector("[data-game-check]").addEventListener("click", function () {
    var right = 0;
    targets.forEach(function (b, i) {
      var n = i + 1;
      var id = placed[n];
      var ok = id === TARGETS[i].part;
      if (ok) right++;
      b.classList.toggle("is-correct", ok);
      b.classList.toggle("is-wrong", !!id && !ok);
      b.querySelector(".game-target__state").textContent = id ? (ok ? "✓" : "✗") : "";
      b.setAttribute("aria-label", t("target", { n: n, name: id ? names[id] + ", " + (ok ? t("correct") : t("wrong")) : t("empty") }));
      var g = svg.querySelector('.brain-map__part[data-part="' + TARGETS[i].part + '"]');
      if (g) g.classList.toggle("is-correct", ok);
    });
    status.textContent = right === TARGETS.length ? t("win") : t("result", { n: right });
    status.classList.toggle("is-win", right === TARGETS.length);
  });
  game.querySelector("[data-game-reset]").addEventListener("click", function () {
    placed = {};
    clearMarks();
    select(null);
    render();
    status.textContent = "";
  });

  render();
})();
