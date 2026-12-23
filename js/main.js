(function () {
  "use strict";

  var C = window.JOINTS_CONFIG;
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  // The API sends WIB datetimes without an offset ("2027-04-09T23:59:00").
  function wib(s) {
    if (!s) return null;
    var t = Date.parse(/(Z|[+-]\d\d:?\d\d)$/i.test(s) ? s : s + "+07:00");
    return isNaN(t) ? null : t;
  }

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtDate(t) {
    var d = new Date(t + 7 * 3600000); // show in WIB
    return d.getUTCDate() + " " + MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear();
  }

  function money(idr) {
    if (idr == null) return "–";
    return "IDR " + Number(idr).toLocaleString("en-US");
  }

  /* ---------- live ticket data ---------- */
  var tickets = {};   // code -> API ticket, or { missing: true }
  var loaded = false;
  var apiFailed = false;

  // state: open | soon | closed | soldout | loading
  function resolve(item) {
    var t = tickets[item.code];
    if (!loaded) return { state: "loading", price: item.price };
    if (!t) return { state: "open", price: item.price }; // API unreachable: let the embed decide
    if (t.missing || t.is_active !== "Y") return { state: "closed", price: item.price };

    var now = Date.now();
    var start = wib(t.period_start);
    var end = wib(t.period_end);
    var price = t.price != null ? Number(t.price) : item.price;
    var left = Number(t.quota || 0) - Number(t.quota_used || 0);

    if (start && now < start) return { state: "soon", price: price, opens: start };
    if (end && now > end) return { state: "closed", price: price };
    if (t.quota != null && left <= 0) return { state: "soldout", price: price };
    return { state: "open", price: price, ends: end };
  }

  function cardHtml(item, group, gi, ti) {
    var r = resolve(item);
    var t = tickets[item.code];
    var desc = t && !t.missing && t.description ? String(t.description).trim() : "";

    var status;
    if (r.state === "soldout") status = '<span class="tag tag--off">Sold out</span>';
    else if (r.state === "closed") status = '<span class="tag tag--off">Closed</span>';
    else if (r.state === "soon") status = '<span class="tag tag--off">Opens ' + esc(fmtDate(r.opens)) + "</span>";
    else if (item.note) status = '<span class="tag tag--note">' + esc(item.note) + "</span>";
    else status = '<span class="tag tag--note">Available now</span>';

    var action;
    if (r.state === "open") {
      action = '<button class="btn btn-primary btn-block" type="button" data-register="' + gi + "." + ti + '">Register <span aria-hidden="true">&rarr;</span></button>';
    } else if (r.state === "loading") {
      action = '<button class="btn btn-primary btn-block" type="button" disabled>Loading…</button>';
    } else {
      action = '<button class="btn btn-muted btn-block" type="button" disabled>Not available</button>';
    }

    return (
      '<article class="card' + (r.state === "open" || r.state === "loading" ? "" : " is-off") + '">' +
        '<div class="card-tags"><span class="tag tag--group">' + esc(group.name) + "</span>" + status + "</div>" +
        '<h3 class="card-title">' + esc(item.title) + "</h3>" +
        (item.audience ? '<p class="card-audience">' + esc(item.audience) + "</p>" : "") +
        (desc ? '<p class="card-desc">' + esc(desc) + "</p>" : "") +
        '<p class="card-price">' + (item.priceLabel ? esc(item.priceLabel) : money(r.price)) + "</p>" +
        action +
      "</article>"
    );
  }

  function render() {
    var html = "";
    C.groups.forEach(function (g, gi) {
      g.tickets.forEach(function (item, ti) { html += cardHtml(item, g, gi, ti); });
    });
    $("[data-cards]").innerHTML = html;
    $("[data-api-note]").hidden = !(loaded && apiFailed);
  }

  /* ---------- countdown to the event ---------- */
  var cdTarget = Date.parse(C.EVENT_START);
  var cdEl = $("[data-countdown]");
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    var left = Math.max(0, Math.floor((cdTarget - Date.now()) / 1000));
    if (!left) {
      cdEl.hidden = true;
      return false;
    }
    $('[data-cd="d"]').textContent = pad(Math.floor(left / 86400));
    $('[data-cd="h"]').textContent = pad(Math.floor(left % 86400 / 3600));
    $('[data-cd="m"]').textContent = pad(Math.floor(left % 3600 / 60));
    $('[data-cd="s"]').textContent = pad(left % 60);
    return true;
  }
  if (isNaN(cdTarget)) cdEl.hidden = true;
  else if (tick()) {
    var cdTimer = setInterval(function () { if (!tick()) clearInterval(cdTimer); }, 1000);
  }

  var codes = [];
  C.groups.forEach(function (g) { g.tickets.forEach(function (t) { codes.push(t.code); }); });

  function loadTickets() {
    var failed = false;
    return Promise.all(codes.map(function (code) {
      return fetch(C.API_BASE + "tickets/" + encodeURIComponent(code), { cache: "no-store" })
        .then(function (res) {
          if (res.status === 404) { tickets[code] = { missing: true }; return; }
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json().then(function (t) { tickets[code] = t; });
        })
        .catch(function () { failed = true; });
    })).then(function () { apiFailed = failed; loaded = true; render(); });
  }

  render();
  loadTickets();

  /* ---------- registration window ---------- */
  var regDialog = $("#reg-dialog");
  var regConfirm = $("[data-reg-confirm]", regDialog);
  var allowClose = false;

  function openRegistration(item) {
    $("#reg-dialog-title").textContent = item.title + (item.audience ? " · " + item.audience : "");
    var url = C.EMBED_BASE + "?event=" + encodeURIComponent(C.EVENT_CODE) +
      "&type=app_2&ticket=" + encodeURIComponent(item.code);
    $("[data-reg-body]", regDialog).innerHTML =
      '<iframe src="' + esc(url) + '" title="Registration form" allow="payment; clipboard-write" loading="eager"></iframe>' +
      '<a class="reg-newtab" href="' + esc(url) + '" target="_blank" rel="noopener">Having trouble? Open the form in a new tab</a>';
    regConfirm.hidden = true;
    regDialog.showModal();
    document.body.classList.add("dialog-open");
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-register]");
    if (!b) return;
    var idx = b.getAttribute("data-register").split(".");
    var item = C.groups[Number(idx[0])].tickets[Number(idx[1])];
    if (resolve(item).state !== "open") { render(); return; } // changed since render
    openRegistration(item);
  });

  /* ---------- closing the registration window ----------
   * While the form is open, every way out (× button, Esc, Android back,
   * refresh) asks first, so a buyer does not lose an order by accident. */
  function embedOpen() { return !!$("[data-reg-body] iframe", regDialog); }

  function askClose() {
    if (!embedOpen()) { allowClose = true; regDialog.close(); return; }
    regConfirm.hidden = false;
    $("[data-confirm-stay]", regConfirm).focus();
  }

  function stay() { regConfirm.hidden = true; }

  regDialog.addEventListener("click", function (e) {
    if (e.target.closest("[data-confirm-stay]")) { stay(); return; }
    if (e.target.closest("[data-confirm-close]")) { allowClose = true; regDialog.close(); return; }
    if (e.target.closest("[data-close]")) askClose();
  });

  // Esc / Android back
  regDialog.addEventListener("cancel", function (e) {
    e.preventDefault();
    if (!regConfirm.hidden) stay(); else askClose();
  });

  regDialog.addEventListener("close", function () {
    if (!allowClose && embedOpen()) {
      // the browser closed it without asking (e.g. repeated Esc): reopen, form intact
      regDialog.showModal();
      askClose();
      return;
    }
    allowClose = false;
    regConfirm.hidden = true;
    document.body.classList.remove("dialog-open");
    $("[data-reg-body]", regDialog).innerHTML = ""; // stop the embed when closed
    loadTickets(); // quota may have changed (e.g. this buyer just ordered)
  });

  // refresh / closing the tab while the form is open
  window.addEventListener("beforeunload", function (e) {
    if (regDialog.open && embedOpen()) { e.preventDefault(); e.returnValue = ""; }
  });
})();
