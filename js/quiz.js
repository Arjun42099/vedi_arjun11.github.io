/* The Brain Explained: quiz
   Questions and button text are in data/quiz.json (Arjun writes the questions there).
   Used on quiz.html (all topics, with topic buttons) and at the end of each brain part page (one topic). */
(function () {
  "use strict";

  document.querySelectorAll("[data-quiz]").forEach(function (root) {
    fetch(root.getAttribute("data-src") || "data/quiz.json")
      .then(function (r) { return r.json(); })
      .then(function (data) { setup(root, data); })
      .catch(function () { /* leaves the <noscript>-style message in place */ });
  });

  function fill(text, values) {
    return text.replace(/\{(\w+)\}/g, function (m, k) { return values[k] !== undefined ? values[k] : m; });
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function setup(root, data) {
    var ui = data.ui;
    var fixedTopic = root.getAttribute("data-topic");
    var withFilter = root.hasAttribute("data-filter");
    var headingTag = fixedTopic ? "h3" : "h2";
    var topicNames = {};
    data.topics.forEach(function (t) { topicNames[t.id] = t.name; });

    var topic = fixedTopic || "all";
    if (withFilter) {
      var fromUrl = new URLSearchParams(location.search).get("topic");
      if (fromUrl && topicNames[fromUrl]) topic = fromUrl;
    }

    root.textContent = "";
    var box = el("div", "quiz-card");

    if (withFilter) {
      var fs = el("fieldset", "quiz-topics");
      fs.append(el("legend", "", ui.topicsLabel));
      [{ id: "all", name: ui.allTopics }].concat(data.topics).forEach(function (t) {
        var label = el("label", "chip");
        var input = document.createElement("input");
        input.type = "radio";
        input.name = "quiz-topic";
        input.value = t.id;
        input.checked = t.id === topic;
        input.addEventListener("change", function () {
          topic = t.id;
          var u = new URL(location.href);
          if (topic === "all") u.searchParams.delete("topic"); else u.searchParams.set("topic", topic);
          history.replaceState(null, "", u);
          begin();
        });
        label.append(input);
        if (t.id !== "all") {
          var sw = el("span", "swatch");
          sw.style.setProperty("--c", "var(--" + t.id + ")");
          sw.setAttribute("aria-hidden", "true");
          label.append(sw);
        }
        label.append(document.createTextNode(t.name));
        fs.append(label);
      });
      root.append(fs);
    }
    root.append(box);

    var questions, index, score;

    function begin(focus) {
      questions = data.questions.filter(function (q) { return topic === "all" || q.topic === topic; });
      index = 0;
      score = 0;
      if (!questions.length) {
        box.textContent = "";
        box.append(el("p", "quiz-empty", ui.empty));
        return;
      }
      show(focus);
    }

    function show(focus) {
      var q = questions[index];
      box.textContent = "";

      var top = el("div", "quiz-progress");
      top.append(el("span", "", fill(ui.progress, { n: index + 1, total: questions.length })));
      box.append(top);
      var bar = el("div", "quiz-bar");
      bar.setAttribute("aria-hidden", "true");
      var fillBar = el("span");
      fillBar.style.width = (index / questions.length) * 100 + "%";
      bar.append(fillBar);
      box.append(bar);

      if (!fixedTopic && topicNames[q.topic]) {
        var tag = el("p", "tag quiz-topic-tag");
        var sw = el("span", "swatch");
        sw.style.setProperty("--c", "var(--" + q.topic + ")");
        sw.setAttribute("aria-hidden", "true");
        tag.append(sw, document.createTextNode(topicNames[q.topic]));
        box.append(tag);
      }

      var h = el(headingTag, "quiz-question", q.question);
      h.tabIndex = -1;
      box.append(h);

      var list = el("ul", "quiz-options");
      var buttons = q.options.map(function (opt, i) {
        var li = el("li");
        var b = el("button", "quiz-option");
        b.type = "button";
        var key = el("span", "quiz-option__key", String.fromCharCode(65 + i));
        key.setAttribute("aria-hidden", "true");
        b.append(key, el("span", "quiz-option__text", opt));
        b.addEventListener("click", function () { answer(i); });
        li.append(b);
        list.append(li);
        return b;
      });
      box.append(list);

      var feedback = el("div", "quiz-feedback");
      feedback.setAttribute("role", "status");
      feedback.setAttribute("aria-live", "polite");
      box.append(feedback);

      var actions = el("div", "button-row");
      box.append(actions);

      function answer(i) {
        if (list.hasAttribute("data-done")) return;
        list.setAttribute("data-done", "");
        var right = i === q.answer;
        if (right) score++;
        buttons.forEach(function (b, j) {
          b.setAttribute("aria-disabled", "true");
          b.disabled = j !== i; // the chosen answer keeps keyboard focus
          var mark = null;
          if (j === q.answer) { b.classList.add("is-correct"); mark = "✓ " + ui.rightPick; }
          else if (j === i) { b.classList.add("is-wrong"); mark = "✗ " + ui.yourPick; }
          if (mark) b.append(el("span", "quiz-option__mark", mark));
        });
        feedback.className = "quiz-feedback " + (right ? "is-correct" : "is-wrong");
        feedback.append(el("b", "", right ? ui.correct : ui.wrong));
        if (!right) feedback.append(el("span", "", fill(ui.rightAnswer, { answer: q.options[q.answer] }) + " "));
        if (q.explanation) feedback.append(el("span", "", q.explanation));
        var last = index === questions.length - 1;
        var next = el("button", "button", last ? ui.finish : ui.next);
        next.type = "button";
        next.addEventListener("click", function () {
          if (last) result(); else { index++; show(true); }
        });
        actions.append(next);
        fillBar.style.width = ((index + 1) / questions.length) * 100 + "%";
      }
      if (focus) h.focus();
    }

    function result() {
      box.textContent = "";
      var wrap = el("div", "quiz-result");
      var h = el(headingTag, "", ui.scoreTitle);
      h.tabIndex = -1;
      wrap.append(h);
      wrap.append(el("p", "quiz-result__score", fill(ui.score, { score: score, total: questions.length })));
      wrap.append(el("p", "", fill(ui.scoreText, { score: score, total: questions.length })));
      var row = el("div", "button-row");
      var again = el("button", "button", ui.again);
      again.type = "button";
      again.addEventListener("click", function () { begin(true); });
      row.append(again);
      if (fixedTopic) {
        var full = el("a", "button button--ghost", ui.fullQuiz);
        full.href = "quiz.html?topic=" + encodeURIComponent(fixedTopic);
        row.append(full);
      }
      wrap.append(row);
      box.append(wrap);
      h.focus();
    }

    begin(false);
  }
})();
