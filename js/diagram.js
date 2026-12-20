/* The Brain Explained: labelled diagrams.
   Select a label (or a part of the drawing) to highlight that part and show Arjun's note about it.
   Select it again to clear. The notes are in the page's HTML, under each diagram. */
(function () {
  document.querySelectorAll("[data-diagram]").forEach(function (fig) {
    var selected = null, hovered = null;
    var buttons = [].slice.call(fig.querySelectorAll(".ldiagram__label"));
    var parts = [].slice.call(fig.querySelectorAll("svg [data-region]"));
    var notes = [].slice.call(fig.querySelectorAll("[data-note]"));
    var prompt = fig.querySelector(".ldiagram__prompt");

    function paint() {
      var on = hovered || selected;
      fig.classList.toggle("is-active", !!on);
      parts.concat(buttons).forEach(function (el) { el.classList.toggle("is-on", el.getAttribute("data-region") === on); });
    }
    function select(id) {
      selected = selected === id ? null : id;
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-region") === selected)); });
      notes.forEach(function (n) { n.hidden = n.getAttribute("data-note") !== selected; });
      if (prompt) prompt.hidden = !!selected;
      paint();
    }
    function hover(id) { hovered = id; paint(); }

    var targets = buttons.concat([].slice.call(fig.querySelectorAll(".ldiagram__region")));
    targets.forEach(function (el) {
      var id = el.getAttribute("data-region");
      el.addEventListener("click", function () { select(id); });
      el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hover(id); });
      el.addEventListener("pointerleave", function () { hover(null); });
    });
  });
})();
