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
    var plain = el.hasAttribute("data-plain") || (target >= 1900 && target <= 2100);
    var start = performance.now(), dur = 1600;
    function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.round(target * eased);
      el.textContent = (plain ? String(val) : val.toLocaleString("tr-TR")) + suffix;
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

  // ----- Ürünler: 3 Seviyeli Görünüm (Ana Kategoriler -> Alt Kategoriler -> Tablo View) -----
  var catOverview = document.getElementById("cat-overview");
  var catDetails = document.querySelectorAll(".cat-detail[data-cat-view]");
  var prodView = document.getElementById("prod-view");
  var catSwitchChips = document.querySelectorAll(".chip[data-cat-open]");
  var catCrumb = document.getElementById("cat-crumb");
  var prodCrumb = document.getElementById("prod-crumb");
  var prodBackBtn = document.getElementById("prod-back-btn");
  var prodBackLabel = document.getElementById("prod-back-label");
  var prodQuoteBtn = document.getElementById("prod-quote-btn");
  var prodTableBody = document.getElementById("prod-table-body");

  if (catOverview && catDetails.length) {
    var catalogPromise = (window.location.protocol === "file:")
      ? Promise.resolve(window.CARMA_CATALOG || [])
      : fetch("/api/urunler", { cache: "no-store" })
          .then(function (r) { return r.ok ? r.json() : (window.CARMA_CATALOG || []); })
          .catch(function () { return window.CARMA_CATALOG || []; });

    var currentCatSlug = "";

    function setActiveChip(slug) {
      catSwitchChips.forEach(function (c) {
        var on = (c.getAttribute("data-cat-open") || "") === (slug || "");
        c.classList.toggle("on", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    function setCrumbs(catObj, itemObj) {
      if (catCrumb) {
        catCrumb.innerHTML = "";
        if (catObj) {
          catCrumb.appendChild(document.createTextNode(" / "));
          if (itemObj) {
            var a = document.createElement("a");
            a.href = "/urunlerimiz/" + encodeURIComponent(catObj.slug);
            a.className = "crumb-btn";
            a.textContent = catObj.title;
            a.addEventListener("click", function (ev) {
              ev.preventDefault();
              openCategory(catObj.slug, true);
            });
            catCrumb.appendChild(a);
          } else {
            catCrumb.appendChild(document.createTextNode(catObj.title));
          }
        }
      }
      if (prodCrumb) {
        prodCrumb.textContent = itemObj ? " / " + itemObj.title : "";
      }
    }

    function openCategory(slug, push) {
      var target = slug ? document.querySelector('.cat-detail[data-cat-view="' + slug + '"]') : null;
      if (prodView) prodView.hidden = true;
      var sv = document.getElementById("search-results-view"); if (sv) sv.hidden = true;
      currentCatSlug = target ? slug : "";

      if (target) {
        catOverview.hidden = true;
        catDetails.forEach(function (sec) {
          var active = sec === target;
          sec.hidden = !active;
          if (active) {
            sec.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
          }
        });
        setActiveChip(slug);
        var h2 = target.querySelector("h2");
        setCrumbs({ slug: slug, title: h2 ? h2.textContent : slug }, null);
        if (push) {
          try { history.pushState({ kat: slug, urun: "" }, "", "/urunlerimiz/" + encodeURIComponent(slug)); } catch (e) {}
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else {
        catDetails.forEach(function (sec) { sec.hidden = true; });
        catOverview.hidden = false;
        catOverview.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
        setActiveChip("");
        setCrumbs(null, null);
        if (push) {
          try { history.pushState({ kat: "", urun: "" }, "", "/urunlerimiz"); } catch (e) {}
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
    }

    function renderTableRows(rows) {
      if (!prodTableBody) return;
      prodTableBody.innerHTML = "";
      if (!rows || !rows.length) {
        var emptyTr = document.createElement("tr");
        var emptyTd = document.createElement("td");
        emptyTd.colSpan = 3;
        emptyTd.className = "empty-cell";
        emptyTd.textContent = "Bu alt kategoride ürün bulunmamaktadır.";
        emptyTr.appendChild(emptyTd);
        prodTableBody.appendChild(emptyTr);
        return;
      }
      rows.forEach(function (r) {
        var tr = document.createElement("tr");
        var td1 = document.createElement("td");
        var td2 = document.createElement("td");
        var td3 = document.createElement("td");
        td1.textContent = r.urun || "";
        td2.textContent = r.miktar || "";
        td3.textContent = r.aciklama || "";
        tr.appendChild(td1);
        tr.appendChild(td2);
        tr.appendChild(td3);
        prodTableBody.appendChild(tr);
      });
    }

    function openProductView(catSlug, prodSlug, push) {
      catalogPromise.then(function (catalog) {
        var foundCat = null;
        var foundItem = null;
        for (var i = 0; i < catalog.length; i++) {
          var c = catalog[i];
          if (catSlug && c.slug !== catSlug) continue;
          for (var j = 0; j < c.items.length; j++) {
            if (c.items[j].slug === prodSlug) {
              foundCat = c;
              foundItem = c.items[j];
              break;
            }
          }
          if (foundItem) break;
        }
        if (!foundCat || !foundItem || !prodView) {
          openCategory(catSlug || "", false);
          return;
        }

        currentCatSlug = foundCat.slug;
        catOverview.hidden = true;
        catDetails.forEach(function (sec) { sec.hidden = true; });
        prodView.hidden = false;

        setActiveChip(foundCat.slug);
        setCrumbs(foundCat, foundItem);

        if (prodBackLabel) prodBackLabel.textContent = foundCat.title + " Kategorisine Dön";
        if (prodQuoteBtn) {
          prodQuoteBtn.href = "/iletisim?urun=" + encodeURIComponent(foundCat.title + " - " + foundItem.title) + "#basvuru";
        }
        renderTableRows(foundItem.urunler);

        if (push) {
          try {
            history.pushState(
              { kat: foundCat.slug, urun: foundItem.slug },
              "",
              "/urunlerimiz/" + encodeURIComponent(foundCat.slug) + "/" + encodeURIComponent(foundItem.slug)
            );
          } catch (e) {}
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    }

    if (prodBackBtn) {
      prodBackBtn.addEventListener("click", function () {
        openCategory(currentCatSlug, true);
      });
    }

    document.querySelectorAll("[data-cat-open]").forEach(function (el) {
      el.addEventListener("click", function (ev) {
        ev.preventDefault();
        openCategory(el.getAttribute("data-cat-open") || "", true);
      });
    });

    document.querySelectorAll("[data-prod-open]").forEach(function (el) {
      el.addEventListener("click", function (ev) {
        ev.preventDefault();
        openProductView(el.getAttribute("data-prod-cat") || "", el.getAttribute("data-prod-open") || "", true);
      });
    });

    function parseCatalogRoute() {
      var p = new URLSearchParams(window.location.search);
      var qCat = p.get("kategori") || "";
      var qUrun = p.get("urun") || "";
      if (!qCat && !qUrun) {
        var segs = window.location.pathname.replace(/^\/+|\/+$/g, "").split("/");
        if (segs[0] === "urunlerimiz") {
          if (segs[1]) qCat = decodeURIComponent(segs[1]);
          if (segs[2]) qUrun = decodeURIComponent(segs[2]);
        }
      }
      return { cat: qCat, urun: qUrun };
    }

    function syncFromUrl() {
      var rt = parseCatalogRoute();
      if (rt.urun) {
        openProductView(rt.cat, rt.urun, false);
      } else if (rt.cat) {
        openCategory(rt.cat, false);
      } else {
        openCategory("", false);
      }
    }


    // ----- Canlı Katalog Araması (644+ stok ürünü içinde) -----
    var searchInput = document.getElementById("catalog-search");
    var searchClear = document.getElementById("catalog-search-clear");
    var searchMeta = document.getElementById("catalog-search-meta");
    var searchView = document.getElementById("search-results-view");
    var searchTitle = document.getElementById("search-results-title");
    var searchBody = document.getElementById("search-table-body");
    var searchCloseBtn = document.getElementById("search-close-btn");

    function normTr(str) {
      return String(str || "")
        .replace(/İ/g, "i").replace(/I/g, "ı").replace(/Ş/g, "ş")
        .replace(/Ğ/g, "ğ").replace(/Ü/g, "ü").replace(/Ö/g, "ö").replace(/Ç/g, "ç")
        .toLowerCase();
    }

    function runCatalogSearch(query) {
      var q = normTr(query).trim();
      if (searchClear) searchClear.hidden = !q;
      if (!q) {
        if (searchView) searchView.hidden = true;
        if (currentCatSlug) {
          openCategory(currentCatSlug, false);
        } else {
          openCategory("", false);
        }
        return;
      }
      catalogPromise.then(function (catalog) {
        var terms = q.split(/\s+/).filter(Boolean);
        var hits = [];
        for (var i = 0; i < catalog.length; i++) {
          var c = catalog[i];
          for (var j = 0; j < c.items.length; j++) {
            var it = c.items[j];
            var rows = it.urunler || [];
            for (var k = 0; k < rows.length; k++) {
              var u = rows[k];
              var hay = normTr(u.urun + " " + u.miktar + " " + u.aciklama + " " + it.title + " " + c.title);
              var ok = true;
              for (var t = 0; t < terms.length; t++) {
                if (hay.indexOf(terms[t]) === -1) { ok = false; break; }
              }
              if (ok) {
                hits.push({ cat: c, item: it, row: u });
              }
            }
          }
        }
        catOverview.hidden = true;
        catDetails.forEach(function (sec) { sec.hidden = true; });
        if (prodView) prodView.hidden = true;
      var sv = document.getElementById("search-results-view"); if (sv) sv.hidden = true;
        if (searchView) searchView.hidden = false;
        if (searchTitle) searchTitle.textContent = '"' + query.trim() + '" için ' + hits.length + " ürün bulundu";
        if (searchMeta) searchMeta.textContent = hits.length + " eşleşme";
        if (!searchBody) return;
        searchBody.innerHTML = "";
        if (!hits.length) {
          var tr0 = document.createElement("tr");
          var td0 = document.createElement("td");
          td0.colSpan = 3;
          td0.className = "empty-cell";
          td0.textContent = "Aramanızla eşleşen stoklu ürün bulunamadı.";
          tr0.appendChild(td0);
          searchBody.appendChild(tr0);
          return;
        }
        hits.slice(0, 120).forEach(function (h) {
          var tr = document.createElement("tr");
          var td1 = document.createElement("td");
          var td2 = document.createElement("td");
          var td3 = document.createElement("td");
          td1.textContent = h.row.urun;
          td2.textContent = h.row.miktar || "Toptan";
          var a = document.createElement("a");
          a.href = "/urunlerimiz/" + encodeURIComponent(h.cat.slug) + "/" + encodeURIComponent(h.item.slug);
          a.className = "search-cat-link";
          a.textContent = h.cat.title + " › " + h.item.title;
          a.addEventListener("click", function (ev) {
            ev.preventDefault();
            if (searchInput) searchInput.value = "";
            if (searchClear) searchClear.hidden = true;
            if (searchView) searchView.hidden = true;
            openProductView(h.cat.slug, h.item.slug, true);
          });
          td3.appendChild(a);
          if (h.row.aciklama) {
            td3.appendChild(document.createElement("br"));
            td3.appendChild(document.createTextNode(h.row.aciklama));
          }
          tr.appendChild(td1);
          tr.appendChild(td2);
          tr.appendChild(td3);
          searchBody.appendChild(tr);
        });
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        runCatalogSearch(searchInput.value);
      });
    }
    if (searchClear) {
      searchClear.addEventListener("click", function () {
        if (searchInput) searchInput.value = "";
        runCatalogSearch("");
      });
    }
    if (searchCloseBtn) {
      searchCloseBtn.addEventListener("click", function () {
        if (searchInput) searchInput.value = "";
        runCatalogSearch("");
      });
    }

    window.addEventListener("popstate", syncFromUrl);
    var initRt = parseCatalogRoute();
    if (initRt.urun || initRt.cat) {
      syncFromUrl();
    }
  }


  // ----- KVKK Aydınlatma Metni Modalı -----
  var kvkkModal = document.getElementById("kvkk-modal");
  var kvkkOpenBtn = document.getElementById("kvkk-open-btn");
  var kvkkCloseBtn = document.getElementById("kvkk-close-btn");
  var kvkkCancelBtn = document.getElementById("kvkk-cancel-btn");
  var kvkkAcceptBtn = document.getElementById("kvkk-accept-btn");
  var kvkkCheck = document.getElementById("kvkk-check");

  function closeKvkkModal() {
    if (!kvkkModal) return;
    kvkkModal.hidden = true;
    document.body.style.overflow = "";
  }
  function openKvkkModal() {
    if (!kvkkModal) return;
    kvkkModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (kvkkCloseBtn) kvkkCloseBtn.focus();
  }
  if (kvkkOpenBtn) kvkkOpenBtn.addEventListener("click", openKvkkModal);
  if (kvkkCloseBtn) kvkkCloseBtn.addEventListener("click", closeKvkkModal);
  if (kvkkCancelBtn) kvkkCancelBtn.addEventListener("click", closeKvkkModal);
  if (kvkkAcceptBtn) {
    kvkkAcceptBtn.addEventListener("click", function () {
      if (kvkkCheck) kvkkCheck.checked = true;
      closeKvkkModal();
    });
  }
  if (kvkkModal) {
    kvkkModal.addEventListener("click", function (ev) {
      if (ev.target === kvkkModal) closeKvkkModal();
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && !kvkkModal.hidden) closeKvkkModal();
    });
  }

  // ----- Başvuru formu -----
  var form = document.getElementById("basvuru-form");
  if (!form) return;
  var status = document.getElementById("form-status");
  var btn = form.querySelector("button[type=submit]");

  // URL parametrelerinden ön doldurma (?tur=tedarikci veya ?urun=...)
  try {
    var qp = new URLSearchParams(window.location.search);
    var qTur = qp.get("tur");
    if (qTur) {
      var radio = form.querySelector('input[name="tur"][value="' + qTur + '"]');
      if (radio) radio.checked = true;
    }
    var qKaynak = qp.get("kaynak");
    var msgEl = form.querySelector('[name="mesaj"]');
    if (qKaynak === "pasta-tasarla" && msgEl && !msgEl.value) {
      var savedDesign = "";
      try { savedDesign = sessionStorage.getItem("carma_pasta_teklif") || ""; } catch (e) {}
      if (savedDesign) {
        msgEl.value = savedDesign.slice(0, 8000);
      }
    }
    var qUrun = qp.get("urun");
    if (qUrun && msgEl && !msgEl.value) {
      msgEl.value = qUrun + " hakkında toptan fiyat teklifi almak istiyorum.";
    }
  } catch (e) {}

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
