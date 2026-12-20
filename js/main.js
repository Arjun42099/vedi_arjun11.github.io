/* The Brain Explained: code shared by every page
   1. Menus   2. Accessibility settings   3. Read aloud   4. Glossary pop-ups
   5. "On this page" highlight   6. Footer year
   Text shown to visitors lives in the HTML or in data/*.json, never here. */
(function () {
  "use strict";
  var doc = document.documentElement;

  /* ---------- 1. Menus ---------- */
  var header = document.querySelector(".site-header");
  var navToggle = document.querySelector(".nav-toggle");
  var subs = [].slice.call(document.querySelectorAll(".nav-sub-toggle"));

  function closeSubs(except) {
    subs.forEach(function (b) {
      if (b === except) return;
      b.setAttribute("aria-expanded", "false");
      b.parentElement.classList.remove("is-open");
    });
  }
  subs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      closeSubs(btn);
      btn.setAttribute("aria-expanded", String(open));
      btn.parentElement.classList.toggle("is-open", open);
    });
  });
  if (navToggle && header) {
    navToggle.addEventListener("click", function () {
      var open = navToggle.getAttribute("aria-expanded") !== "true";
      navToggle.setAttribute("aria-expanded", String(open));
      header.classList.toggle("nav-open", open);
    });
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".has-sub")) closeSubs();
    if (header && header.classList.contains("nav-open") && !e.target.closest(".site-nav")) {
      header.classList.remove("nav-open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var openSub = subs.filter(function (b) { return b.getAttribute("aria-expanded") === "true"; })[0];
    if (openSub) { closeSubs(); openSub.focus(); }
    if (header && header.classList.contains("nav-open")) {
      header.classList.remove("nav-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.focus();
    }
  });
  // Close a dropdown when keyboard focus leaves it
  document.querySelectorAll(".has-sub").forEach(function (li) {
    li.addEventListener("focusout", function (e) {
      if (!li.contains(e.relatedTarget)) {
        var b = li.querySelector(".nav-sub-toggle");
        b.setAttribute("aria-expanded", "false");
        li.classList.remove("is-open");
      }
    });
  });

  /* ---------- 2. Accessibility settings (saved on this device) ---------- */
  var KEY = "tbe-settings";
  var settings = {};
  try { settings = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { settings = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { /* private mode */ } }
  function apply() {
    if (settings.theme === "light" || settings.theme === "dark") doc.setAttribute("data-theme", settings.theme);
    else doc.removeAttribute("data-theme");
    doc.style.setProperty("--text-scale", settings.text || 1);
    doc.toggleAttribute("data-easy", !!settings.easy);
    doc.toggleAttribute("data-motion", !!settings.motion);
    if (settings.motion) doc.setAttribute("data-motion", "reduce");
    document.dispatchEvent(new CustomEvent("tbe:settings", { detail: settings }));
  }

  var panel = document.getElementById("a11y-panel");
  var panelToggle = document.querySelector(".a11y-toggle");
  function setPanel(open, returnFocus) {
    if (!panel) return;
    panel.hidden = !open;
    panelToggle.setAttribute("aria-expanded", String(open));
    if (open) {
      var first = panel.querySelector("[aria-pressed='true'], input:checked, button, input");
      if (first) first.focus();
    } else if (returnFocus) panelToggle.focus();
  }
  if (panel && panelToggle) {
    panelToggle.addEventListener("click", function () { setPanel(panel.hidden); });
    panel.querySelector("[data-a11y-close]").addEventListener("click", function () { setPanel(false, true); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) setPanel(false, true); });
    document.addEventListener("click", function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !panelToggle.contains(e.target)) setPanel(false);
    });

    var sizeButtons = [].slice.call(panel.querySelectorAll("[data-text-size]"));
    function showSize() {
      var cur = String(settings.text || 1);
      sizeButtons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-text-size") === cur)); });
    }
    sizeButtons.forEach(function (b) {
      b.addEventListener("click", function () {
        var v = parseFloat(b.getAttribute("data-text-size"));
        if (v === 1) delete settings.text; else settings.text = v;
        save(); apply(); showSize();
      });
    });
    showSize();

    panel.querySelectorAll("input[name='theme']").forEach(function (r) {
      r.checked = (settings.theme || "auto") === r.value;
      r.addEventListener("change", function () {
        if (r.value === "auto") delete settings.theme; else settings.theme = r.value;
        save(); apply();
      });
    });
    panel.querySelectorAll("[data-setting]").forEach(function (c) {
      var k = c.getAttribute("data-setting");
      c.checked = !!settings[k];
      c.addEventListener("change", function () {
        if (c.checked) settings[k] = true; else delete settings[k];
        save(); apply();
      });
    });
  }

  /* ---------- 3. Read aloud (uses the browser's own voices) ---------- */
  var readBtn = document.querySelector("[data-read-aloud]");
  if (readBtn && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window) {
    readBtn.hidden = false;
    var label = readBtn.querySelector("span");
    var startText = label.textContent;
    var reading = false;
    var blocks = [];
    var current = null;
    function stop() {
      reading = false;
      window.speechSynthesis.cancel();
      if (current) current.classList.remove("is-reading");
      current = null;
      label.textContent = startText;
    }
    function next() {
      if (current) current.classList.remove("is-reading");
      if (!reading || !blocks.length) { stop(); return; }
      current = blocks.shift();
      current.classList.add("is-reading");
      current.scrollIntoView({ block: "center", behavior: doc.hasAttribute("data-motion") ? "auto" : "smooth" });
      var u = new SpeechSynthesisUtterance(current.textContent.replace(/\s+/g, " ").trim());
      u.lang = "en-GB";
      u.rate = 0.95;
      u.onend = next;
      u.onerror = stop;
      window.speechSynthesis.speak(u);
    }
    readBtn.addEventListener("click", function () {
      if (reading) { stop(); return; }
      var main = document.getElementById("main");
      blocks = [].slice.call(main.querySelectorAll("h1, h2, h3, p, li, dt, dd, figcaption"))
        .filter(function (el) {
          return el.offsetParent !== null && el.textContent.trim() && !el.closest("[aria-hidden='true'], .brain-stage, nav, .toc") &&
            !el.querySelector("p, li, h2, h3");
        });
      reading = true;
      label.textContent = readBtn.getAttribute("data-label-stop");
      setPanel(false);
      next();
    });
    window.addEventListener("pagehide", stop);
  }

  /* ---------- 4. Glossary: underlined words open a short definition ---------- */
  var scopes = document.querySelectorAll("[data-glossary-scope]");
  var list = document.querySelector("[data-glossary-list]");
  if (scopes.length || list) {
    fetch("data/glossary.json").then(function (r) { return r.json(); }).then(function (data) {
      if (list) renderGlossary(data);
      if (scopes.length) linkTerms(data);
    }).catch(function () { /* the page still works without the pop-ups */ });
  }
  var slug = function (s) { return "term-" + s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };

  function renderGlossary(data) {
    var terms = data.terms.slice().sort(function (a, b) { return a.term.localeCompare(b.term); });
    var search = document.querySelector("[data-glossary-search]");
    var none = document.querySelector("[data-glossary-none]");
    terms.forEach(function (t) {
      var wrap = document.createElement("div");
      wrap.id = slug(t.term);
      var dt = document.createElement("dt");
      dt.textContent = t.term;
      var dd = document.createElement("dd");
      dd.textContent = t.definition;
      wrap.append(dt, dd);
      list.append(wrap);
    });
    if (location.hash) {
      var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) target.scrollIntoView();
    }
    if (search) {
      search.addEventListener("input", function () {
        var q = search.value.trim().toLowerCase();
        var shown = 0;
        [].forEach.call(list.children, function (el) {
          var hit = !q || el.textContent.toLowerCase().indexOf(q) > -1;
          el.hidden = !hit;
          if (hit) shown++;
        });
        none.hidden = shown > 0;
      });
    }
  }

  var pop = null, popTrigger = null;
  function closePop(returnFocus) {
    if (!pop) return;
    pop.remove();
    pop = null;
    if (popTrigger) {
      popTrigger.setAttribute("aria-expanded", "false");
      if (returnFocus) popTrigger.focus();
    }
    popTrigger = null;
  }
  function openPop(btn, t, ui) {
    closePop();
    popTrigger = btn;
    btn.setAttribute("aria-expanded", "true");
    pop = document.createElement("div");
    pop.className = "term-pop";
    pop.id = "term-pop";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-labelledby", "term-pop-title");
    var h = document.createElement("h2"); h.id = "term-pop-title"; h.textContent = t.term;
    var p = document.createElement("p"); p.textContent = t.definition;
    var more = document.createElement("a"); more.className = "term-pop__more"; more.href = "glossary.html#" + slug(t.term); more.textContent = ui.more;
    var close = document.createElement("button");
    close.type = "button"; close.className = "icon-button"; close.setAttribute("aria-label", ui.close);
    close.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    close.addEventListener("click", function () { closePop(true); });
    pop.append(close, h, p, more);
    document.body.append(pop);
    var r = btn.getBoundingClientRect();
    var w = pop.offsetWidth;
    var left = Math.min(Math.max(12, r.left + window.scrollX + r.width / 2 - w / 2), window.scrollX + doc.clientWidth - w - 12);
    var top = r.bottom + window.scrollY + 8;
    if (r.bottom + pop.offsetHeight + 16 > window.innerHeight && r.top > pop.offsetHeight + 16) top = r.top + window.scrollY - pop.offsetHeight - 8;
    pop.style.left = left + "px";
    pop.style.top = top + "px";
    close.focus();
    pop.addEventListener("keydown", function (e) {
      if (e.key === "Tab") { // keep focus inside the small pop-up
        var f = [close, more];
        var i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    });
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && pop) closePop(true); });
  document.addEventListener("click", function (e) { if (pop && !pop.contains(e.target) && !e.target.closest(".term")) closePop(); });

  function linkTerms(data) {
    var ui = data.ui;
    var done = {};
    var items = data.terms.map(function (t) {
      var forms = (t.match || [t.term]).map(esc).join("|");
      return { t: t, re: new RegExp("\\b(" + forms + ")(?![\\w’'])", "i") };
    });
    scopes.forEach(function (scope) {
      var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
          return n.parentElement.closest("a, button, h1, h2, h3, h4, .term, .quiz, noscript, script, strong, svg") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        },
      });
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function (node) {
        // Link the earliest word in this text first, then carry on with the rest of the text
        while (node && node.parentNode) {
          var best = null;
          items.forEach(function (it) {
            if (done[it.t.term]) return;
            var m = it.re.exec(node.nodeValue);
            if (m && (!best || m.index < best.m.index)) best = { it: it, m: m };
          });
          if (!best) break;
          done[best.it.t.term] = true;
          var after = node.splitText(best.m.index);
          after.nodeValue = after.nodeValue.slice(best.m[0].length);
          node.parentNode.insertBefore(makeTerm(best.m[0], best.it.t, ui), after);
          node = after;
        }
      });
    });
  }
  function makeTerm(text, term, ui) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "term";
    btn.textContent = text;
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-haspopup", "dialog");
    btn.addEventListener("click", function () {
      if (popTrigger === btn) closePop(); else openPop(btn, term, ui);
    });
    return btn;
  }

  /* ---------- 5. "On this page": highlight the section being read ---------- */
  var tocLinks = [].slice.call(document.querySelectorAll(".toc a[href^='#']"));
  if (tocLinks.length && "IntersectionObserver" in window) {
    var map = new Map();
    tocLinks.forEach(function (a) {
      var s = document.getElementById(a.getAttribute("href").slice(1));
      if (s) map.set(s, a);
    });
    var visible = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target); });
      var first = null;
      map.forEach(function (a, s) { if (!first && visible.has(s)) first = a; });
      if (first) tocLinks.forEach(function (a) { a.classList.toggle("is-active", a === first); });
    }, { rootMargin: "-20% 0px -55% 0px" });
    map.forEach(function (a, s) { io.observe(s); });
  }

  /* ---------- 6. Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
