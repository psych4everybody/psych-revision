/* Quiz results: "Save these to my notes".
   Loaded on the six unit quiz pages, after ap-notes.js. buildReviewBlock() on each page adds the
   button under "Terms to Review" (only when something was missed). One click makes one note in the
   Mistakes notebook, for example:

     Missed: Unit 2, Topic 2.3, 1 Dec
     From Vocabulary MCQ. Click a box to tick a term off once you can explain it without looking.
     [ ] encoding: the process of getting information into memory
     [ ] ...

   Term activities give "term: definition" (the definition comes from the page's own term list);
   practice questions give the question, shortened, with its correct answer.
   Uses the page's globals S (session, S.log and S.topic) and getTerms(). */
(function () {
  var TERM_IS_ANSWER = { "Vocabulary MCQ": 1, "Vocabulary": 1, "Match'em Up": 1, "Hangman": 1 };
  var savedFor = null, savedId = null;

  function strip(h) { var d = document.createElement("div"); d.innerHTML = String(h == null ? "" : h); return (d.textContent || "").replace(/\s+/g, " ").trim(); }
  function key(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
  function unit() { var m = location.pathname.match(/unit(\d)_revision_quiz\.html$/i); return m ? +m[1] : null; }
  function session() { try { return S; } catch (e) { return null; } }       // the page's session object
  function lookup(term) {
    try {
      var k = key(term), t = getTerms("all").filter(function (x) { return key(x.term) === k; })[0];
      return t ? { term: strip(t.term), def: strip(t.def) } : null;
    } catch (e) { return null; }
  }
  function line(r) {
    var stem = strip(r.stem), ans = strip(r.correctAnswer), term = null, m;
    if (TERM_IS_ANSWER[r.type]) term = ans;
    else if (r.type === "Flashcards") term = stem;
    else if (r.type === "True/False" || r.type === "True or False") { m = stem.match(/- definition of (.+)\?$/); if (m) term = m[1].trim(); }
    if (term) {
      var hit = lookup(term);
      if (hit) return "[ ] " + hit.term + ": " + hit.def;
      if (r.type === "Flashcards") return "[ ] " + term + ": " + ans;
      if (TERM_IS_ANSWER[r.type]) return "[ ] " + term + ": " + stem;
    }
    var q = stem.length > 220 ? stem.slice(0, 217).replace(/\s+\S*$/, "") + "..." : stem;
    return "[ ] " + q + " Answer: " + ans;
  }
  function dateText() { return new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" }); }

  function savedHTML() {
    return '<span class="mt-done">&#10003; Saved to My notes, in Mistakes.</span> <button type="button" class="mt-open" onclick="APMissed.open()">Open it</button>';
  }

  window.APMissed = {
    button: function () {
      var s = session();
      var inner = s && savedFor === s.log && savedId ? savedHTML()
        : '<button type="button" class="btn-restart mt-btn" onclick="APMissed.save(this)">&#9998; Save these to my notes</button>' +
          '<span class="mt-hint">They go into your Mistakes notebook as a list you can tick off.</span>';
      return '<div class="mt-save">' + inner + "</div>";
    },
    save: function (btn) {
      var N = window.APNotes, s = session(); if (!N || !s) return;
      var missed = s.log.filter(function (r) { return !r.correct; }); if (!missed.length) return;
      var lines = [], seen = {};
      missed.forEach(function (r) { var l = line(r); if (!seen[l]) { seen[l] = 1; lines.push(l); } });
      var types = []; missed.forEach(function (r) { if (types.indexOf(r.type) < 0) types.push(r.type); });
      var u = unit(), topic = s.topic && s.topic !== "all" ? s.topic : null;
      var title = "Missed: Unit " + u + ", " + (topic ? "Topic " + topic : "all topics") + ", " + dateText();
      var body = title + "\nFrom " + types.join(", ") + ". Click a box to tick a term off once you can explain it without looking.\n" + lines.join("\n");
      var page = { f: location.pathname, h: topic ? "?topic=" + encodeURIComponent(topic) : "", t: "Unit " + u + " quiz" + (topic ? " › Topic " + topic : "") };
      var n = N.create(N.ensureNotebook("mistakes", "Mistakes"), page, body);
      savedFor = s.log; savedId = n.id;
      var box = btn && btn.closest(".mt-save");
      if (box) box.innerHTML = N.saveOK() ? savedHTML() : '<span class="mt-done">This browser could not save it (storage full or turned off).</span>';
    },
    // Open the saved note: in this page's drawer, in the Focus Room's drawer when this page is one
    // of its panes, or on the notes page in a new tab while a Bluebook test view is open.
    open: function () {
      if (!savedId) return;
      var host = null;
      try { host = window.top !== window && window.top.APNotes && window.top.APNotes.drawer ? window.top.APNotes : null; } catch (e) { host = null; }
      if (!host && window.APNotes && window.APNotes.drawer && !document.querySelector(".bb-shell")) host = window.APNotes;
      if (host) { if (host !== window.APNotes) host.reload(); host.drawer.openNote(savedId, true); return; }
      window.open("/ap-psych-notes/notes.html?note=" + encodeURIComponent(savedId), "_blank", "noopener");
    }
  };

  var st = document.createElement("style");
  st.textContent =
    ".mt-save{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;margin:14px 0 6px;text-align:center}" +
    ".mt-save .mt-btn{margin:0}" +
    ".mt-hint{flex-basis:100%;font-size:13px;color:#4a6080}" +
    ".mt-done{font-weight:700;color:#1e6e34}" +
    ".mt-open{border:1.5px solid #2E75B6;background:#fff;color:#1F3864;border-radius:8px;padding:6px 12px;font:inherit;font-weight:700;font-size:14px;cursor:pointer}" +
    ".mt-open:hover{background:#DEEAF1}" +
    "html[data-theme=dark] .mt-hint{color:#b5c0c6}html[data-theme=dark] .mt-done{color:#8fd3a9}" +
    "html[data-theme=dark] .mt-open{background:#20272e;color:#cfe0ea;border-color:#6f8fa3}" +
    // the Bluebook view always stays light
    "html[data-theme=dark] .bb-shell .mt-hint{color:#4a6080}html[data-theme=dark] .bb-shell .mt-done{color:#1e6e34}" +
    "html[data-theme=dark] .bb-shell .mt-open{background:#fff;color:#1F3864;border-color:#2E75B6}" +
    "@media print{.mt-save{display:none}}";
  document.head.appendChild(st);
})();
