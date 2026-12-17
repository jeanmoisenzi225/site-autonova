/* Site vitrine d'Autonova Group : menu, coordonnées, horaires du jour,
   envoi du formulaire « Être recontacté » à l'appli (BACKLOG 53, EPIC-15) et
   mesure d'audience sans cookie (BACKLOG 55). */
(function () {
  "use strict";
  var config = window.SITE_CONFIG || {};
  var TO_FILL = "[à compléter]";

  /* ---------- Mesure d'audience (BACKLOG 55) ----------
     Page vue et clics utiles envoyés à l'appli du garage. Ni cookie ni
     stockage dans le navigateur ; rien n'est envoyé si le visiteur a
     demandé à ne pas être suivi (« Do Not Track », « Global Privacy
     Control »). */
  var optOut = navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true;
  function measure(kind, action) {
    if (optOut || !config.apiUrl || !config.garageSlug || location.protocol === "file:") return;
    var params = new URLSearchParams(location.search);
    var event = { kind: kind, page: location.pathname };
    if (action) event.action = action;
    if (kind === "view" && document.referrer) event.referrer = document.referrer.slice(0, 500);
    if (params.get("utm_source")) event.utmSource = params.get("utm_source").slice(0, 60);
    if (params.get("utm_campaign")) event.utmCampaign = params.get("utm_campaign").slice(0, 60);
    var url = config.apiUrl.replace(/\/$/, "") + "/api/public/garages/" + encodeURIComponent(config.garageSlug) + "/events";
    var body = JSON.stringify(event);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(url, body)) return;
      fetch(url, { method: "POST", body: body, keepalive: true, mode: "cors" }).catch(function () {});
    } catch (e) { /* la mesure ne doit jamais gêner la visite */ }
  }
  measure("view");

  /* ---------- Menu (tablette et téléphone) ---------- */
  var toggle = document.querySelector(".menu-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      // Le menu s'ouvre juste sous l'en-tête, où qu'il soit à l'écran.
      var header = document.querySelector(".site-header");
      document.documentElement.style.setProperty("--menu-top", Math.max(0, header.getBoundingClientRect().bottom) + "px");
      var open = document.body.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) toggle.click();
    });
  }

  /* ---------- Coordonnées, depuis config.js ---------- */
  function digits(phone) {
    var d = String(phone || "").replace(/[^\d]/g, "");
    if (d.indexOf("00") === 0) d = d.slice(2);
    if (d.length === 10) d = "225" + d;
    return d;
  }
  var links = {
    tel: config.phone ? "tel:+" + digits(config.phone) : "",
    whatsapp: config.whatsapp ? "https://wa.me/" + digits(config.whatsapp) : "",
    mail: config.email ? "mailto:" + config.email : "",
    map: config.mapUrl || "",
    app: config.appUrl || "",
  };
  document.querySelectorAll("[data-fill]").forEach(function (el) {
    el.textContent = config[el.getAttribute("data-fill")] || TO_FILL;
  });
  document.querySelectorAll("[data-link]").forEach(function (el) {
    var href = links[el.getAttribute("data-link")];
    // Coordonnée pas encore renseignée : le lien mène à la page Contact.
    el.setAttribute("href", href || "contact.html");
    if (el.getAttribute("data-link") === "whatsapp" || el.getAttribute("data-link") === "map" || el.getAttribute("data-link") === "app") {
      if (href) { el.setAttribute("target", "_blank"); el.setAttribute("rel", "noopener"); }
    }
    var action = { tel: "call", whatsapp: "whatsapp", mail: "email", map: "map", app: "app" }[el.getAttribute("data-link")];
    if (href && action) el.addEventListener("click", function () { measure("action", action); });
  });

  /* ---------- Ouvert / fermé (Abidjan = UTC toute l'année) ----------
     Horaires réglés dans l'appli (config.openingHours, écrit à la
     construction) : 7 jours, dimanche en premier, null = fermé. */
  var status = document.querySelector("[data-open-status]");
  var hours = (window.SITE_CONFIG && window.SITE_CONFIG.openingHours) || null;
  if (status && hours && hours.length === 7) {
    var DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
    var toMin = function (t) { return Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5)); };
    var fmt = function (t) { var m = t.slice(3, 5); return Number(t.slice(0, 2)) + " h" + (m === "00" ? "" : " " + m); };
    var now = new Date();
    var day = now.getUTCDay();
    var minutes = now.getUTCHours() * 60 + now.getUTCMinutes();
    var today = hours[day];
    var label = status.querySelector("[data-open-label]");
    var dot = status.querySelector(".open-dot");
    if (today && minutes >= toMin(today.open) && minutes < toMin(today.close)) {
      label.innerHTML = "<strong>Ouvert</strong> · ferme à " + fmt(today.close);
    } else {
      // Prochaine ouverture : plus tard aujourd'hui, demain, ou le prochain jour ouvert.
      var next = "";
      if (today && minutes < toMin(today.open)) next = "à " + fmt(today.open);
      for (var i = 1; !next && i <= 7; i++) {
        var d = hours[(day + i) % 7];
        if (d) next = (i === 1 ? "demain" : DAYS[(day + i) % 7]) + " à " + fmt(d.open);
      }
      label.innerHTML = "<strong>Fermé</strong> · ouvre " + next;
      if (dot) dot.classList.add("is-closed");
    }
  }

  /* ---------- Onglets de la page Contact ---------- */
  var tabs = document.querySelectorAll("[data-tab]");
  function showTab(name) {
    tabs.forEach(function (tab) {
      var on = tab.getAttribute("data-tab") === name;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      var panel = document.getElementById(tab.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
  }
  if (tabs.length) {
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () { showTab(tab.getAttribute("data-tab")); });
    });
    showTab(location.hash === "#candidature" ? "candidat" : "client");
  }

  /* ---------- Envoi des formulaires ---------- */
  var today = new Date().toISOString().slice(0, 10);
  document.querySelectorAll('input[type="date"]').forEach(function (el) { el.min = today; });

  function clearErrors(form) {
    form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
    form.querySelectorAll(".field-error").forEach(function (el) { el.remove(); });
    var box = form.querySelector(".form-error");
    if (box) { box.hidden = true; box.textContent = ""; }
  }

  function showFieldErrors(form, fieldErrors) {
    var first = null;
    Object.keys(fieldErrors || {}).forEach(function (name) {
      var input = form.elements[name === "consent" ? "consent" : name];
      if (!input || !fieldErrors[name] || !fieldErrors[name][0]) return;
      input.setAttribute("aria-invalid", "true");
      var msg = document.createElement("span");
      msg.className = "field-error";
      msg.textContent = fieldErrors[name][0];
      (input.closest(".field") || input.closest(".consent") || input.parentNode).appendChild(msg);
      if (!first) first = input;
    });
    if (first) first.focus();
  }

  document.querySelectorAll("form[data-kind]").forEach(function (form) {
    var prefix = form.getAttribute("data-kind") === "CANDIDATE" ? "jobs_form_" : "contact_form_";
    var started = false;
    form.addEventListener("focusin", function () {
      if (started) return;
      started = true;
      measure("action", prefix + "open");
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors(form);
      var box = form.querySelector(".form-error");
      var data = { kind: form.getAttribute("data-kind") };
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name) return;
        data[el.name] = el.type === "checkbox" ? el.checked : el.value.trim();
      });
      if (!config.apiUrl || !config.garageSlug) {
        box.textContent = "Le formulaire n'est pas encore relié à l'appli. Appelez-nous ou écrivez-nous sur WhatsApp.";
        box.hidden = false;
        return;
      }
      var button = form.querySelector('button[type="submit"]');
      var label = button.textContent;
      button.disabled = true;
      button.textContent = "Envoi en cours…";
      fetch(config.apiUrl.replace(/\/$/, "") + "/api/public/garages/" + encodeURIComponent(config.garageSlug) + "/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (body) { return { ok: res.ok, status: res.status, body: body }; });
        })
        .then(function (r) {
          if (r.ok) {
            measure("action", prefix + "sent");
            var success = document.getElementById(form.getAttribute("data-success"));
            form.hidden = true;
            if (success) { success.hidden = false; success.focus(); }
            return;
          }
          if (r.status === 503 && r.body.closed) {
            // Fermeture nocturne des serveurs de l'appli : de 23 h à 5 h, heure d'Abidjan.
            box.textContent = "Le formulaire est fermé chaque nuit de 23 h à 5 h (heure d'Abidjan). Réessayez à partir de 5 h, ou appelez-nous.";
          } else if (r.status === 400 && r.body.details && r.body.details.fieldErrors) {
            box.textContent = "Vérifiez les champs signalés en rouge.";
            showFieldErrors(form, r.body.details.fieldErrors);
          } else {
            box.textContent = r.body.error || "L'envoi n'a pas abouti. Réessayez dans un instant, ou appelez-nous.";
          }
          box.hidden = false;
        })
        .catch(function () {
          box.textContent = "Pas de connexion au serveur. Vérifiez votre connexion internet et réessayez, ou appelez-nous.";
          box.hidden = false;
        })
        .then(function () {
          button.disabled = false;
          button.textContent = label;
        });
    });
  });

  document.querySelectorAll("[data-again]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var success = btn.closest(".form-success");
      var form = document.querySelector('form[data-success="' + success.id + '"]');
      success.hidden = true;
      form.reset();
      form.hidden = false;
      var first = form.querySelector("input, select, textarea");
      if (first) first.focus();
    });
  });
})();
