(function () {
  "use strict";

  // ----- Tema anahtarı -----
  var toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      toggle.setAttribute("aria-pressed", next === "dark");
    });
  }

  // ----- Mobil menü -----
  var menuBtn = document.querySelector(".menu-toggle");
  var nav = document.querySelector(".nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open);
    });
  }

  // ----- Kaydırınca belirme -----
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  // ----- Sayaç animasyonu -----
  var counters = document.querySelectorAll("[data-count]");
  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var suffix = el.getAttribute("data-suffix") || "";
    var start = performance.now(), dur = 1600;
    function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString("tr-TR") + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { co.observe(c); });
  }

  // ----- Tedarikçi filtreleri -----
  var chips = document.querySelectorAll(".chip[data-filter]");
  var sups = document.querySelectorAll(".sup[data-cat]");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.classList.remove("on"); c.setAttribute("aria-pressed", "false"); });
      chip.classList.add("on");
      chip.setAttribute("aria-pressed", "true");
      var f = chip.getAttribute("data-filter");
      sups.forEach(function (s) { s.hidden = !(f === "all" || s.getAttribute("data-cat") === f); });
    });
  });

  // ----- Başvuru formu -----
  var form = document.getElementById("basvuru-form");
  if (!form) return;
  var status = document.getElementById("form-status");
  var btn = form.querySelector("button[type=submit]");

  function setError(name, msg) {
    var field = form.querySelector('[data-field="' + name + '"]');
    if (!field) return;
    field.classList.toggle("invalid", !!msg);
    var err = field.querySelector(".err");
    if (err) err.textContent = msg || "";
  }
  function clearErrors() {
    form.querySelectorAll("[data-field]").forEach(function (f) {
      f.classList.remove("invalid");
      var e = f.querySelector(".err"); if (e) e.textContent = "";
    });
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    clearErrors();
    status.className = "form-status"; status.textContent = "";

    var fd = new FormData(form);
    var data = {};
    fd.forEach(function (v, k) { data[k] = v; });
    data.kvkk = form.querySelector("[name=kvkk]").checked;

    btn.disabled = true;
    var label = btn.textContent;
    btn.textContent = "Gönderiliyor…";

    fetch("/api/basvuru", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
      .then(function (res) {
        if (res.body.ok) {
          form.reset();
          status.className = "form-status ok";
          status.textContent = "Teşekkürler! Başvurunuz bize ulaştı. En kısa sürede sizinle iletişime geçeceğiz.";
        } else if (res.body.errors) {
          Object.keys(res.body.errors).forEach(function (k) { setError(k, res.body.errors[k]); });
          status.className = "form-status bad";
          status.textContent = "Lütfen işaretli alanları kontrol edin.";
          var first = form.querySelector(".invalid");
          if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          status.className = "form-status bad";
          status.textContent = res.body.error || "Bir hata oluştu. Lütfen tekrar deneyin.";
        }
      })
      .catch(function () {
        status.className = "form-status bad";
        status.textContent = "Sunucuya ulaşılamadı. Lütfen bağlantınızı kontrol edip tekrar deneyin.";
      })
      .finally(function () { btn.disabled = false; btn.textContent = label; });
  });
})();
