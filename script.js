(function () {
  "use strict";

  // ---------- filters ----------
  var filterButtons = document.querySelectorAll(".filter");
  var cards = document.querySelectorAll(".entries > .card, .entries > section.card");

  function applyFilter(name) {
    cards.forEach(function (card) {
      var cats = (card.getAttribute("data-cat") || "").split(" ");
      var show = name === "all" || cats.indexOf(name) !== -1;
      card.classList.toggle("is-hidden", !show);
    });
    filterButtons.forEach(function (btn) {
      var on = btn.getAttribute("data-filter") === name;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyFilter(btn.getAttribute("data-filter"));
    });
  });

  // ---------- needle counter ----------
  var answers = {
    "2": "Two needles: Virginia pine, shortleaf (sometimes), and Scotch pine if somebody planted it. Check the cones next.",
    "3": "Three needles: loblolly, longleaf, pitch, or slash. Look at bark and cone size to narrow it down. Most of mine are loblolly.",
    "5": "Five needles: eastern white, limber, or sugar pine. Five is a good count for a soft, bluish needle. Check the fence line."
  };

  var needleOut = document.getElementById("needle-out");
  var chips = document.querySelectorAll(".chip[data-needles]");

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var n = chip.getAttribute("data-needles");
      chips.forEach(function (c) { c.classList.remove("is-on"); });
      chip.classList.add("is-on");
      if (needleOut && answers[n]) {
        needleOut.textContent = answers[n];
      }
    });
  });

  // ---------- sighting log (localStorage only) ----------
  var KEY = "cryptid-woods-sightings-v1";
  var form = document.getElementById("sighting-form");
  var list = document.getElementById("sightings");
  var msg = document.getElementById("form-msg");

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function save(items) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(items));
    } catch (e) {
      if (msg) msg.textContent = "Could not save on this device. Your note is still on screen for now.";
    }
  }

  function clean(text) {
    return String(text || "").replace(/\s+/g, " ").trim();
  }

  function render(items) {
    if (!list) return;
    list.innerHTML = "";
    if (!items.length) {
      var li = document.createElement("li");
      li.className = "empty";
      li.textContent = "No entries yet. Be the first one out there.";
      list.appendChild(li);
      return;
    }
    items.forEach(function (item, index) {
      var li = document.createElement("li");

      var what = document.createElement("strong");
      what.textContent = item.what;
      li.appendChild(what);

      if (item.where) {
        var w = document.createElement("span");
        w.className = "where";
        w.textContent = " at " + item.where;
        li.appendChild(w);
      }

      if (item.notes) {
        var n = document.createElement("p");
        n.style.margin = "6px 0 0";
        n.textContent = item.notes;
        li.appendChild(n);
      }

      var when = document.createElement("span");
      when.className = "when";
      when.textContent = item.when;
      li.appendChild(when);

      var del = document.createElement("button");
      del.type = "button";
      del.className = "del";
      del.textContent = "remove";
      del.addEventListener("click", function () {
        var current = load();
        current.splice(index, 1);
        save(current);
        render(current);
      });
      li.appendChild(del);

      list.appendChild(li);
    });
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var what = clean(document.getElementById("s-what").value);
      var where = clean(document.getElementById("s-where").value);
      var notes = clean(document.getElementById("s-notes").value);

      if (!what) {
        if (msg) msg.textContent = "Tell me what you saw or heard first.";
        return;
      }

      var when = new Date().toLocaleString(undefined, {
        month: "short", day: "numeric", hour: "numeric", minute: "2-digit"
      });

      var items = load();
      items.unshift({ what: what, where: where, notes: notes, when: when });
      items = items.slice(0, 50);
      save(items);
      render(items);

      form.reset();
      if (msg) msg.textContent = "Logged. Stay on the path.";
    });
  }

  render(load());
  applyFilter("all");
})();
