(function () {
  "use strict";

  function normTr(str) {
    return String(str || "")
      .replace(/İ/g, "i").replace(/I/g, "ı").replace(/Ş/g, "ş")
      .replace(/Ğ/g, "ğ").replace(/Ü/g, "ü").replace(/Ö/g, "ö").replace(/Ç/g, "ç")
      .toLowerCase();
  }

  var TABANLAR = {
    sade: {
      label: "Sade Pandispanya",
      color: "#f3d79e",
      items: [{ slug: "kek-ve-kurabiye-miksleri", kw: ["sade"], reason: "Hafif ve kabarık klasik pandispanya tabanı için." }]
    },
    cikolata: {
      label: "Kakaolu / Çikolatalı Kek",
      color: "#4b2b1f",
      items: [
        { slug: "kek-ve-kurabiye-miksleri", kw: ["kakaolu", "çikolatalı", "dark brown"], reason: "Yoğun kakaolu pandispanya ve çikolatalı kek katmanları için." },
        { slug: "toz-kakao", kw: ["kakao"], reason: "Kek hamurunun kakao derinliğini artırmak için." }
      ]
    },
    "red-velvet": {
      label: "Red Velvet (Kırmızı Kadife)",
      color: "#a71d31",
      items: [{ slug: "kek-ve-kurabiye-miksleri", kw: ["red velvet"], reason: "Canlı kırmızı renkli kadife kek katmanları için." }]
    },
    "renkli-velvet": {
      label: "Renkli Kadife (Black / Purple / Green / Orange)",
      color: "#562d66",
      items: [{ slug: "kek-ve-kurabiye-miksleri", kw: ["black velvet", "purple velvet", "green velvet", "orange velvet", "kadife"], reason: "Özel konsept koyu, mor, yeşil veya turuncu kadife kek için." }]
    },
    browni: {
      label: "Brownie / Islak Kek",
      color: "#311b13",
      items: [{ slug: "kek-ve-kurabiye-miksleri", kw: ["brownie", "ıslak", "sufle"], reason: "Yoğun ve nemli çikolatalı kek tabanı için." }]
    },
    aromali: {
      label: "Meyveli / Karamelize Bisküvili Kek",
      color: "#d98b3c",
      items: [{ slug: "kek-ve-kurabiye-miksleri", kw: ["meyveli", "karamelize"], reason: "Meyveli veya karamelize bisküvi aromalı özel kek tabanı için." }]
    },
    cheesecake: {
      label: "Soğuk Cheesecake Tabanı",
      color: "#f7ebd2",
      items: [
        { slug: "ozel-pastacilik-cesitleri", kw: ["cheesecake"], reason: "Fırınsız soğuk cheesecake gövdesi için." },
        { slug: "lotus", kw: ["biscoff", "crumble", "tozu"], reason: "Karamelize çıtır cheesecake tabanı için." },
        { slug: "oreo", kw: ["oreo", "bisküvi", "petibör"], reason: "Kakaolu veya sade bisküvili cheesecake tabanı alternatifi." }
      ]
    },
    tartolet: {
      label: "Tartolet / Kedi Dili Tabanı",
      color: "#d8aa6e",
      items: [
        { slug: "tartolet", kw: ["tartolet"], reason: "Hazır kıtır tart ve tartolet tabanı için." },
        { slug: "ozel-pastacilik-cesitleri", kw: ["kedi dili"], reason: "Tiramisu ve şarlot tarzı pastalarda bisküvi tabanı için." }
      ]
    }
  };

  var KREMALAR = {
    patisseri: {
      label: "Krem Patisseri",
      color: "#fff2cc",
      items: [{ slug: "krem-santi-pastacilik-kremasi", kw: ["patiseri"], reason: "Klasik pastane kreması katmanı için." }]
    },
    "hazir-krema": {
      label: "Hazır Pastacılık Kreması",
      color: "#fdf6e3",
      items: [{ slug: "krem-santi-pastacilik-kremasi", kw: ["pastacılık", "vala"], reason: "Pratik ve standart kıvamlı ara kat kreması için." }]
    },
    santi: {
      label: "Sıvı / Toz Krem Şanti Bazlı",
      color: "#ffffff",
      items: [{ slug: "krem-santi-pastacilik-kremasi", kw: ["şanti"], reason: "Hafif ve yüksek hacimli krem şanti ara katı için." }]
    },
    ganaj: {
      label: "Çikolatalı Ganaj Krema",
      color: "#5a3322",
      items: [
        { slug: "kuvertur-cesitleri", kw: ["bitter", "sütlü"], reason: "Gerçek çikolatalı ganaj kreması için." },
        { slug: "kaplama-soslari-joleler", kw: ["ganaj"], reason: "Kullanıma hazır bitter/fildişi/frambuaz ganaj seçenekleri." },
        { slug: "krem-santi-pastacilik-kremasi", kw: ["sıvı", "bianca", "whippak"], reason: "Kuvertürü açıp sürülebilir ganaj kıvamına getirmek için." }
      ]
    },
    "beyaz-pul": {
      label: "Beyaz / Sütlü Pul Çikolatalı Krema",
      color: "#f9f1dc",
      items: [
        { slug: "pul-cikolata-cesitleri", kw: ["beyaz", "sütlü", "drop"], reason: "Hızlı eriyen pul/drop çikolatalı krema lezzeti için." },
        { slug: "krem-santi-pastacilik-kremasi", kw: ["sıvı", "şanti"], reason: "İpeksi çikolatalı krema gövdesi için." }
      ]
    },
    mousse: {
      label: "Mousse / Şarlot (Jelatin & Pelte)",
      color: "#f7e2d4",
      items: [
        { slug: "ozel-pastacilik-cesitleri", kw: ["pelteleştirici", "jelatin", "şarlot", "pastacılık karışımı"], reason: "Mousse ve soğuk kremaların formunu sabitlemek için." },
        { slug: "krem-santi-pastacilik-kremasi", kw: ["sıvı", "bianca", "whippak"], reason: "Hafif ve köpüksü mousse gövdesi için." }
      ]
    }
  };

  var DOLGULAR = {
    "meyve-dolgu":     { label: "Hazır Meyve Dolgusu", color: "#d6335c", items: [{ slug: "dolgu-cesitleri", kw: [], reason: "Ara katlarda meyve ve aroma dolgusu için." }] },
    "donuk-meyve":     { label: "Donuk Meyveler", color: "#6d1d45", items: [{ slug: "donuk-meyveler", kw: [], reason: "Taneli, doğal ve ferah donuk meyve katmanı için." }] },
    "visne-konserve":  { label: "Vişne / Şeftali / Armut Konserve", color: "#7a1026", items: [{ slug: "visne-konserve", kw: [], reason: "Çikolatalı ve Kara Orman pastalarda mayhoş vişne dolgusu için." }, { slug: "seftali-konserve", kw: [], reason: "Hafif meyveli yaş pasta ara katları için." }, { slug: "armut-konserve", kw: [], reason: "Tart ve meyveli pastalar için armut konservesi." }] },
    kestane:           { label: "Kestane (Bütün / Kırık / Püre)", color: "#8a5632", items: [{ slug: "kestane-konserve", kw: [], reason: "Kestaneli pasta iç dolgusu ve püre katmanı için." }] },
    "fistik-kadayif":  { label: "Antep Fıstıklı Kadayıflı Krema", color: "#7ca342", items: [{ slug: "special-cikolata-dolgu", kw: ["kadayıflı"], reason: "Dubai stili çıtır kadayıflı Antep fıstığı dolgusu için." }] },
    "special-cikolata":{ label: "Special Çikolata & Gofretli Dolgu", color: "#3c1f14", items: [{ slug: "special-cikolata-dolgu", kw: ["çikolatalı", "gofret"], reason: "Akışkan çikolata ve gofret parçacıklı özel dolgu için." }] },
    pralin:            { label: "Fındık / Tahinli Pralin", color: "#7d4927", items: [{ slug: "pralin-cesitleri", kw: [], reason: "Fındıklı, tahinli ve bakestable kremsi pralin dolgusu için." }] },
    "biskuvi-dolgu":   { label: "Lotus / Karamelize Bisküvi / Oreo", color: "#b06d38", items: [{ slug: "special-cikolata-dolgu", kw: ["karamelize"], reason: "Sürülebilir karamelize bisküvi kreması dolgusu için." }, { slug: "lotus", kw: ["spread", "biscoff", "karamelize"], reason: "Lotus Biscoff sürülebilir krema ve bisküvi katmanı için." }, { slug: "oreo", kw: ["oreo", "heyo", "kakaolu"], reason: "Kakaolu kremalı bisküvi katmanı için." }] }
  };

  var CITIRLAR = {
    krokan:           { label: "Klasik / Lüks Krokan", items: [{ slug: "krokan-klasik", kw: [], reason: "Karamelize kıtır krokan katmanı için." }, { slug: "krokan-luks", kw: [], reason: "Yüksek kuruyemişli lüks krokan alternatifi." }] },
    "krep-pirinc":    { label: "Krep Kırığı & Pirinç Patlağı", items: [{ slug: "lotus", kw: ["krep kırığı", "crispy"], reason: "Pralin ve çikolatalı katlarda kalıcı kıtırlık için." }, { slug: "mat-fistik-pikola", kw: ["pirinç patlağı"], reason: "Çikolata kaplı çıtır pirinç patlağı katmanı için." }] },
    "damla-cikolata": { label: "Damla / Parça Çikolata", items: [{ slug: "damla-parca-cikolata", kw: [], reason: "Krema ve kek içinde damla/parça çikolata dokusu için." }] },
    findik:           { label: "Fındık", items: [{ slug: "findik", kw: [], reason: "Katlar arasında kavrulmuş, file veya pirinç fındık için." }] },
    "antep-fistigi":  { label: "Antep Fıstığı", items: [{ slug: "antep-fistigi", kw: [], reason: "İç katmanlarda yoğun Antep fıstığı aroması için." }] },
    "ceviz-badem":    { label: "Ceviz / Badem", items: [{ slug: "ceviz", kw: [], reason: "Kek ve pasta ara katlarında ceviz kıtırlığı için." }, { slug: "badem", kw: [], reason: "Zarif badem dokusu ve file/toz badem için." }] },
    "hindistan-cevizi":{ label: "Hindistan Cevizi", items: [{ slug: "hindistan-cevizi", kw: [], reason: "Sütlü ve meyveli pastalarda yağlı Hindistan cevizi aroması için." }] },
    "uzum-yerfistigi":{ label: "Kuru Üzüm / Yer Fıstığı", items: [{ slug: "kuru-uzum", kw: [], reason: "Meyveli ve baharatlı kek içi için." }, { slug: "yer-fistigi", kw: [], reason: "Karamelli ve çikolatalı kombinasyonlarda çıtır denge için." }] }
  };

  var KAPLAMALAR = {
    santi:         { label: "Sıvama Krem Şanti", color: "#fffdf9", border: "#e7dfd1", items: [{ slug: "krem-santi-pastacilik-kremasi", kw: ["şanti"], reason: "Pastanın dış yüzeyini pürüzsüz sıvamak için." }] },
    "seker-hamuru":{ label: "Şeker Hamuru (Butik)", color: "#fde3e8", border: "#e7b6c0", items: [{ slug: "seker-hamurlari", kw: [], reason: "Butik ve figürlü dış kaplama için 17 farklı renk seçeneği." }] },
    "ayna-jel":    { label: "Parlak Ayna Sos / Jöle", color: "#c8102e", border: "#9b0d24", items: [{ slug: "kaplama-soslari-joleler", kw: ["jel", "jöle", "chococover", "decocover", "crunch"], reason: "Vitrinlik parlak ayna kaplama ve meyve jölesi için." }] },
    ganaj:         { label: "Gerçek Çikolata Ganaj", color: "#3b1f15", border: "#25120b", items: [{ slug: "kuvertur-cesitleri", kw: ["kuvertür"], reason: "Pürüzsüz dış çikolata ganaj kaplaması için." }, { slug: "kaplama-soslari-joleler", kw: ["ganaj"], reason: "Hazır bitter/fildişi/frambuaz dış ganaj kaplaması." }] },
    kokolin:       { label: "Konfiseri / Kokolin", color: "#7a432b", border: "#552c1b", items: [{ slug: "konfiseri-kokolin", kw: [], reason: "Temperleme gerektirmeyen pratik ve parlak dış kaplama için." }] },
    naked:         { label: "Naked Cake (Kaplamasız)", color: "transparent", border: "transparent", items: [] }
  };

  var SOSLAR = {
    yok:               { label: "Akışkan Sossuz", color: "", items: [] },
    "cikolata-topping":{ label: "Çikolata / Beyaz Çikolata Sos", color: "#3e2015", items: [{ slug: "topping-soslar", kw: ["çikolata"], reason: "Kenarlardan akan drip ve üst servis sosu için." }, { slug: "waffle-sos", kw: ["bitter", "beyaz", "sütlü", "chocodeli"], reason: "Yoğun akışkan çikolata üst sosu alternatifleri." }] },
    "karamel-topping": { label: "Karamel Topping & Sos", color: "#c57b24", items: [{ slug: "topping-soslar", kw: ["karamel"], reason: "Üst akışkan karamel topping sosu için." }, { slug: "kaplama-soslari-joleler", kw: ["karamel"], reason: "Yoğun parlak karamel akıtması ve jölesi için." }] },
    "meyve-topping":   { label: "Meyveli Topping Sos", color: "#d9264e", items: [{ slug: "topping-soslar", kw: ["çilek", "frambuaz", "muz"], reason: "Renkli ve aromalı meyve sosu akıtması için." }, { slug: "kaplama-soslari-joleler", kw: ["decocover", "frambuaz", "çilek"], reason: "Parlak meyveli üst kaplama sosu alternatifi." }] },
    "dekor-sos":       { label: "Glazür & Parlatıcı Sprey", color: "#6d3b2c", items: [{ slug: "dekor-soslari", kw: [], reason: "İnce siyah glazür çizgileri ve parlak yüzey bitişi için." }] }
  };

  var DEKORLAR = {
    "dekor-cikolata": { label: "Dekor, Bukle & Hasır Çikolata", dot: "#4b291d", shape: "shard", items: [{ slug: "dekor-cikolatalar", kw: [], reason: "Üst ve kenar süslemede profesyonel bukle, hasır ve figür çikolatalar." }] },
    draje:            { label: "Draje, Vermiçelli & Çokofleks", dot: "#f4b400", shape: "dot", items: [{ slug: "dekoratif-drajeler", kw: ["arjantin", "boncuk", "bonibon", "çakıltaşı", "vermiçelli", "çokofleks"], reason: "Renkli, altın/gümüş inci ve çikolatalı üst süsleme için." }] },
    pikola:           { label: "Mat Fıstık & Pirinç Patlağı", dot: "#6d4c3d", shape: "dot", items: [{ slug: "mat-fistik-pikola", kw: [], reason: "Çıtır çikolata topları, altın/gümüş patlak ve mat fıstık dekoru için." }] },
    "kuruyemis-dekor":{ label: "Kuruyemiş Süsleme", dot: "#7fa446", shape: "dot", items: [{ slug: "antep-fistigi", kw: [], reason: "Üst ve kenar yeşil fıstık kaplaması için." }, { slug: "findik", kw: ["file", "pirinç"], reason: "Kenar kaplama ve üst serpiştirme için." }, { slug: "badem", kw: ["file", "beyaz"], reason: "File badem ile zarif kenar süslemesi için." }] },
    "biskuvi-dekor":  { label: "Oreo / Lotus Bisküvi Dekoru", dot: "#a86432", shape: "shard", items: [{ slug: "lotus", kw: ["biscoff", "crumble"], reason: "Bütün veya kırıntı Lotus bisküvi süslemesi için." }, { slug: "oreo", kw: ["oreo", "heyo"], reason: "Kakaolu bisküvi üst süslemesi için." }] },
    makaron:          { label: "Hazır Makaron Dekoru", dot: "#f39bb1", shape: "dot", items: [{ slug: "ozel-pastacilik-cesitleri", kw: ["makaron"], reason: "Butik pastaların üstünde renkli hazır makaron sunumu için." }] },
    "kiraz-meyve":    { label: "Kiraz / Donuk Meyve / Kestane", dot: "#c8102e", shape: "dot", items: [{ slug: "kiraz-konserve", kw: [], reason: "Klasik parlak kiraz veya meyve şekerlemesi üst süslemesi için." }, { slug: "donuk-meyveler", kw: [], reason: "Böğürtlen, frambuaz, yaban mersini veya çilek üst süslemesi için." }, { slug: "kestane-konserve", kw: ["bütün"], reason: "Bütün kestane ile kış pastası üst sunumu için." }] },
    "kakao-pudra":    { label: "Toz Kakao / Erimeyen Pudra Şekeri", dot: "#5c3422", shape: "shard", items: [{ slug: "toz-kakao", kw: [], reason: "Üst yüzeyde mat kadife kakao serpmesi için." }, { slug: "yardimci-hammaddeler", kw: ["pudra", "mont blanc"], reason: "Soğuk ve nemli pastalarda erimeden kalan pudra şekeri serpmesi için." }] },
    "kutlama-sus":    { label: "Mum, Maytap & Kutlama Süsü", dot: "#e5b73b", shape: "dot", items: [{ slug: "dekoratif-drajeler", kw: ["mum", "maytap", "gül", "disko", "kelebek", "top süs", "yazı", "kurdele"], reason: "Doğum günü ve özel gün pastaları için kutlama aksesuarları." }] }
  };

  var FORMLAR = { yuvarlak: "Yuvarlak Klasik", kare: "Kare / Tepsi", baton: "Baton / Rulo" };
  var PORSIYONLAR = {
    "8-10":  { label: "8–10 Kişilik" },
    "15-20": { label: "15–20 Kişilik" },
    "30-50": { label: "30–50 Kişilik" },
    "100+":  { label: "100+ Kişilik" }
  };

  var PRESETS = {
    "cikolata-krokan": {
      name: "Çikolatalı & Krokanlı Klasik",
      taban: "cikolata", kat: 2, form: "yuvarlak", porsiyon: "15-20",
      krema: "ganaj", dolgulu: true, dolgular: ["pralin", "special-cikolata"],
      citirlar: ["krokan", "findik"], kaplama: "ayna-jel", renkli: false,
      sos: "cikolata-topping", dekorlar: ["dekor-cikolata", "pikola"]
    },
    "dubai-fistik": {
      name: "Antep Fıstıklı & Kadayıflı",
      taban: "browni", kat: 2, form: "kare", porsiyon: "15-20",
      krema: "ganaj", dolgulu: true, dolgular: ["fistik-kadayif"],
      citirlar: ["antep-fistigi", "krep-pirinc"], kaplama: "ganaj", renkli: false,
      sos: "cikolata-topping", dekorlar: ["kuruyemis-dekor", "dekor-cikolata"]
    },
    "red-velvet-butik": {
      name: "Red Velvet & Donuk Meyveli",
      taban: "red-velvet", kat: 3, form: "yuvarlak", porsiyon: "30-50",
      krema: "beyaz-pul", dolgulu: true, dolgular: ["donuk-meyve", "meyve-dolgu"],
      citirlar: ["damla-cikolata"], kaplama: "seker-hamuru", renkli: true,
      sos: "yok", dekorlar: ["draje", "makaron", "kutlama-sus"]
    },
    "lotus-cheesecake": {
      name: "Lotus & Karamelli Cheesecake",
      taban: "cheesecake", kat: 1, form: "yuvarlak", porsiyon: "8-10",
      krema: "santi", dolgulu: true, dolgular: ["biskuvi-dolgu"],
      citirlar: ["krep-pirinc"], kaplama: "naked", renkli: false,
      sos: "karamel-topping", dekorlar: ["biskuvi-dekor"]
    },
    "kestane-fistik": {
      name: "Kestaneli & Fıstıklı Davet",
      taban: "sade", kat: 3, form: "kare", porsiyon: "30-50",
      krema: "patisseri", dolgulu: true, dolgular: ["kestane"],
      citirlar: ["antep-fistigi", "damla-cikolata"], kaplama: "santi", renkli: false,
      sos: "dekor-sos", dekorlar: ["kiraz-meyve", "kuruyemis-dekor"]
    }
  };

  function defaultState() {
    return {
      taban: "sade",
      kat: 2,
      form: "yuvarlak",
      porsiyon: "15-20",
      krema: "patisseri",
      dolgulu: true,
      dolgular: ["meyve-dolgu"],
      citirlar: ["damla-cikolata"],
      kaplama: "santi",
      renkli: false,
      sos: "cikolata-topping",
      dekorlar: ["dekor-cikolata"]
    };
  }

  var state = defaultState();
  var bakeryQueue = []; // Fırın/pastane çoklu pasta listesi [{ id, name, qty, config }]
  var nextCakeId = 1;
  var listMode = "active"; // "active" | "batch"
  var excludedProdKeys = {}; // "slug::urun::miktar" -> true
  var collapsedGroups = {};
  var activeFilter = "all";
  var recSearchQuery = "";
  var catalogBySlug = {};
  var currentGroups = [];

  var dolguBox = document.getElementById("dolgu-secenekleri");
  var cakeVisual = document.getElementById("cake-visual");
  var previewBadge = document.getElementById("preview-badge");
  var summaryList = document.getElementById("summary-list");
  var chefTipText = document.getElementById("chef-tip-text");
  var recCountBadge = document.getElementById("rec-count-badge");
  var bakeryRecCountEl = document.getElementById("bakery-rec-count");
  var recMeta = document.getElementById("rec-meta");
  var recGroupsEl = document.getElementById("rec-groups");
  var recTitleEl = document.getElementById("rec-title");
  var recEyebrowEl = document.getElementById("rec-eyebrow");
  var recSearchEl = document.getElementById("rec-search");
  var toggleAllCollapseBtn = document.getElementById("btn-toggle-all-collapse");
  var bakeryItemsEl = document.getElementById("bakery-items");
  var batchCountEl = document.getElementById("batch-count");
  var modeActiveBtn = document.getElementById("mode-active");
  var modeBatchBtn = document.getElementById("mode-batch");
  var batchClearBtn = document.getElementById("btn-batch-clear");
  var cakeNameInput = document.getElementById("cake-name-input");
  var cakeQtyInput = document.getElementById("cake-qty-input");
  var printCakeSummaryEl = document.getElementById("print-cake-summary");
  var toastEl = document.getElementById("studio-toast");

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }

  function autoCakeName(cfg) {
    var t = TABANLAR[cfg.taban] ? TABANLAR[cfg.taban].label : "Özel Pasta";
    var k = KAPLAMALAR[cfg.kaplama] ? KAPLAMALAR[cfg.kaplama].label : "";
    return t + " (" + cfg.kat + " Katlı · " + k + ")";
  }

  function prodKey(slug, u) {
    return slug + "::" + u.urun + "::" + (u.miktar || "Toptan");
  }

  function syncButtons() {
    document.querySelectorAll("[data-radio-group]").forEach(function (group) {
      var key = group.getAttribute("data-radio-group");
      group.querySelectorAll(".opt-card").forEach(function (btn) {
        var on = btn.getAttribute("data-value") === state[key];
        btn.classList.toggle("on", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
    });

    document.querySelectorAll("[data-seg-group]").forEach(function (group) {
      var key = group.getAttribute("data-seg-group");
      var cur = String(state[key]);
      if (key === "dolgulu") cur = state.dolgulu ? "evet" : "hayir";
      if (key === "renkli") cur = state.renkli ? "renkli" : "dogal";
      group.querySelectorAll(".seg-btn").forEach(function (btn) {
        var on = btn.getAttribute("data-value") === cur;
        btn.classList.toggle("on", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
    });

    document.querySelectorAll("[data-multi-group]").forEach(function (group) {
      var key = group.getAttribute("data-multi-group");
      var arr = state[key] || [];
      group.querySelectorAll(".opt-card").forEach(function (btn) {
        var on = arr.indexOf(btn.getAttribute("data-value")) !== -1;
        btn.classList.toggle("on", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
    });

    if (dolguBox) dolguBox.hidden = !state.dolgulu;
    if (modeActiveBtn) modeActiveBtn.classList.toggle("on", listMode === "active");
    if (modeBatchBtn) modeBatchBtn.classList.toggle("on", listMode === "batch");
  }

  function renderCakePreview() {
    if (!cakeVisual) return;
    var taban = TABANLAR[state.taban] || TABANLAR.sade;
    var krema = KREMALAR[state.krema] || KREMALAR.patisseri;
    var kaplama = KAPLAMALAR[state.kaplama] || KAPLAMALAR.santi;
    var sos = SOSLAR[state.sos] || SOSLAR.yok;
    var fillColor = "#d6335c";
    if (state.dolgulu && state.dolgular.length && DOLGULAR[state.dolgular[0]]) {
      fillColor = DOLGULAR[state.dolgular[0]].color;
    }

    cakeVisual.innerHTML = "";

    var topRow = document.createElement("div");
    topRow.className = "cake-toppings";
    state.dekorlar.slice(0, 6).forEach(function (k) {
      var d = DEKORLAR[k];
      if (!d) return;
      var el = document.createElement("span");
      el.className = d.shape === "shard" ? "cake-top-shard" : "cake-top-dot";
      el.style.background = d.dot;
      el.title = d.label;
      topRow.appendChild(el);
    });
    cakeVisual.appendChild(topRow);

    var wrap = document.createElement("div");
    wrap.className = "cake-body-wrap form-" + state.form + (state.kaplama === "naked" ? " naked" : "");
    if (state.kaplama !== "naked") {
      wrap.style.background = state.renkli && state.kaplama === "santi" ? "#ffd6e0" : kaplama.color;
      wrap.style.border = "2px solid " + (state.renkli && state.kaplama === "santi" ? "#e89cb0" : kaplama.border);
    }

    if (sos.color) {
      var drip = document.createElement("div");
      drip.className = "cake-drip";
      drip.style.background = sos.color;
      drip.style.color = sos.color;
      wrap.appendChild(drip);
    }

    var layers = document.createElement("div");
    layers.className = "cake-layers";
    var tierCount = Number(state.kat) || 2;
    for (var i = 0; i < tierCount; i++) {
      var sponge = document.createElement("div");
      sponge.className = "cake-sponge";
      sponge.style.background = taban.color;
      if (state.citirlar.length > 0) {
        var cr = document.createElement("span");
        cr.className = "cake-crunch";
        sponge.appendChild(cr);
      }
      layers.appendChild(sponge);

      if (i < tierCount - 1 || tierCount === 1) {
        var cream = document.createElement("div");
        cream.className = "cake-cream";
        cream.style.background = krema.color;
        layers.appendChild(cream);

        if (state.dolgulu && state.dolgular.length > 0) {
          var fill = document.createElement("div");
          fill.className = "cake-filling";
          fill.style.background = fillColor;
          layers.appendChild(fill);
        }
      }
    }
    wrap.appendChild(layers);
    cakeVisual.appendChild(wrap);

    var board = document.createElement("div");
    board.className = "cake-board";
    cakeVisual.appendChild(board);

    var cap = document.createElement("div");
    cap.className = "cake-caption";
    cap.textContent = FORMLAR[state.form] + " · " + kaplama.label;
    cakeVisual.appendChild(cap);

    if (previewBadge) {
      previewBadge.textContent = tierCount + " Katlı · " + PORSIYONLAR[state.porsiyon].label;
    }
  }

  function describeConfig(cfg) {
    var dolguText = !cfg.dolgulu || !cfg.dolgular.length
      ? "Dolgusuz"
      : cfg.dolgular.map(function (k) { return DOLGULAR[k] ? DOLGULAR[k].label : k; }).join(", ");
    var citirText = !cfg.citirlar.length
      ? "Yok"
      : cfg.citirlar.map(function (k) { return CITIRLAR[k] ? CITIRLAR[k].label : k; }).join(", ");
    var dekorText = !cfg.dekorlar.length
      ? "Sade"
      : cfg.dekorlar.map(function (k) { return DEKORLAR[k] ? DEKORLAR[k].label : k; }).join(", ");
    return {
      taban: TABANLAR[cfg.taban].label,
      olcek: cfg.kat + " Katlı · " + FORMLAR[cfg.form] + " · " + PORSIYONLAR[cfg.porsiyon].label,
      krema: KREMALAR[cfg.krema].label,
      dolgu: dolguText,
      citir: citirText,
      kaplama: KAPLAMALAR[cfg.kaplama].label + (cfg.renkli ? " (Renkli)" : ""),
      sos: SOSLAR[cfg.sos].label,
      dekor: dekorText
    };
  }

  function renderSummaryAndTip() {
    var info = describeConfig(state);
    var rows = [
      ["Taban", info.taban],
      ["Kat & Ölçek", info.olcek],
      ["Ara Krema", info.krema],
      ["İç Dolgu", info.dolgu],
      ["İç Çıtır", info.citir],
      ["Dış Kaplama", info.kaplama],
      ["Üst Sos", info.sos],
      ["Dekorasyon", info.dekor]
    ];

    if (summaryList) {
      summaryList.innerHTML = "";
      rows.forEach(function (pair) {
        var dt = document.createElement("dt");
        var dd = document.createElement("dd");
        dt.textContent = pair[0];
        dd.textContent = pair[1];
        summaryList.appendChild(dt);
        summaryList.appendChild(dd);
      });
    }

    var tip = "Seçtiğiniz katmanlar dengeli bir vitrin pastası için uyumlu. Kekleri montaj öncesi hafif şerbetle nemlendirmeniz dilim kalitesini artırır.";
    if (state.dolgulu && state.dolgular.indexOf("fistik-kadayif") !== -1) {
      tip = "Antep fıstıklı kadayıflı krema dolgusunun çıtırlığını koruması için bu katmanı doğrudan nemli kek yerine ince bir çikolata ganaj tabakası üzerine yayın.";
    } else if (state.kaplama === "seker-hamuru") {
      tip = "Şeker hamuru kaplamalı pastalarda nemin hamuru eritmemesi için alt katmanda mutlaka ince bir çikolata ganaj sıvamalı bariyer önerilir.";
    } else if (state.kaplama === "naked" && state.dolgulu) {
      tip = "Naked Cake stilinde iç dolgunun dışarı akmaması için kek kenarına sıkma torbasıyla krema çemberi (baraj) çekip dolguyu ortaya yerleştirin.";
    } else if (state.taban === "cheesecake") {
      tip = "Soğuk cheesecake üretiminde bisküvi tabanını tereyağı ile sıkıca bastırıp dolgu öncesi en az 20 dakika soğutmanız temiz kesim sağlar.";
    } else if (Number(state.kat) >= 3) {
      tip = "3 kat ve üzeri yüksek pastalarda ağırlığı güvenle taşımak için 3 mm kalın pasta altlığı kullanın ve katlar arası dinlendirme süresini uzatın.";
    } else if (state.kaplama === "ayna-jel") {
      tip = "Ayna sos ve soğuk jel uygulamasından önce pastanın yüzeyini çok iyi soğutmanız, kaplamanın cam gibi pürüzsüz akmasını sağlar.";
    }
    if (chefTipText) chefTipText.textContent = tip;
  }

  function renderBakeryQueue() {
    if (batchCountEl) batchCountEl.textContent = String(bakeryQueue.length);
    if (batchClearBtn) batchClearBtn.hidden = bakeryQueue.length === 0;
    if (!bakeryItemsEl) return;

    bakeryItemsEl.innerHTML = "";
    if (!bakeryQueue.length) {
      var p = document.createElement("p");
      p.className = "bakery-empty";
      p.innerHTML = "Henüz üretim listesine pasta eklenmedi. Aşağıda pastanızı tasarlayıp sağdaki <strong>“+ Üretim Listesine Ekle”</strong> butonuna basabilir veya yukarıdan <strong>“Fırın Vitrin Paketi Ekle (4 Pasta)”</strong> ile çoklu üretimi hemen deneyebilirsiniz.";
      bakeryItemsEl.appendChild(p);
      return;
    }

    bakeryQueue.forEach(function (entry) {
      var info = describeConfig(entry.config);
      var card = document.createElement("div");
      card.className = "bakery-card";

      var top = document.createElement("div");
      top.className = "bakery-card-top";
      var title = document.createElement("strong");
      title.textContent = entry.name;
      var badge = document.createElement("span");
      badge.className = "tag";
      badge.textContent = entry.config.kat + " Kat · " + PORSIYONLAR[entry.config.porsiyon].label;
      top.appendChild(title);
      top.appendChild(badge);
      card.appendChild(top);

      var meta = document.createElement("div");
      meta.className = "bakery-card-meta";
      meta.textContent = info.taban + " · " + info.krema + " · " + info.dolgu + " · " + info.kaplama;
      card.appendChild(meta);

      var foot = document.createElement("div");
      foot.className = "bakery-card-foot";

      var qtyCtrl = document.createElement("div");
      qtyCtrl.className = "qty-ctrl";
      var btnMinus = document.createElement("button");
      btnMinus.type = "button";
      btnMinus.textContent = "−";
      btnMinus.setAttribute("data-cake-dec", String(entry.id));
      var qtySpan = document.createElement("span");
      qtySpan.textContent = entry.qty + " adet";
      var btnPlus = document.createElement("button");
      btnPlus.type = "button";
      btnPlus.textContent = "+";
      btnPlus.setAttribute("data-cake-inc", String(entry.id));
      qtyCtrl.appendChild(btnMinus);
      qtyCtrl.appendChild(qtySpan);
      qtyCtrl.appendChild(btnPlus);

      var acts = document.createElement("div");
      acts.className = "bakery-card-acts";
      var btnEdit = document.createElement("button");
      btnEdit.type = "button";
      btnEdit.className = "mini-btn";
      btnEdit.textContent = "Düzenle";
      btnEdit.setAttribute("data-cake-edit", String(entry.id));
      var btnDel = document.createElement("button");
      btnDel.type = "button";
      btnDel.className = "mini-btn";
      btnDel.textContent = "Sil";
      btnDel.setAttribute("data-cake-del", String(entry.id));
      acts.appendChild(btnEdit);
      acts.appendChild(btnDel);

      foot.appendChild(qtyCtrl);
      foot.appendChild(acts);
      card.appendChild(foot);
      bakeryItemsEl.appendChild(card);
    });
  }

  function filterStockItems(allItems, keywords) {
    if (!allItems || !allItems.length) return [];
    if (!keywords || !keywords.length) return allItems.slice();
    var matched = allItems.filter(function (u) {
      var hay = normTr(u.urun + " " + u.aciklama);
      for (var i = 0; i < keywords.length; i++) {
        if (hay.indexOf(normTr(keywords[i])) !== -1) return true;
      }
      return false;
    });
    return matched.length ? matched : allItems.slice();
  }

  // Tek bir pasta konfigürasyonu için gereken ürün gruplarını çıkar
  function collectForConfig(cfg, cakeTag, addFn) {
    (TABANLAR[cfg.taban].items || []).forEach(function (it) {
      addFn(it.slug, "Taban / Kek", "taban", it.kw, it.reason, cakeTag);
    });
    (KREMALAR[cfg.krema].items || []).forEach(function (it) {
      addFn(it.slug, "Ara Krema", "krema-dolgu", it.kw, it.reason, cakeTag);
    });
    if (cfg.dolgulu) {
      cfg.dolgular.forEach(function (dk) {
        var d = DOLGULAR[dk];
        if (!d) return;
        d.items.forEach(function (it) {
          addFn(it.slug, "İç Dolgu", "krema-dolgu", it.kw, it.reason, cakeTag);
        });
      });
    }
    cfg.citirlar.forEach(function (ck) {
      var c = CITIRLAR[ck];
      if (!c) return;
      c.items.forEach(function (it) {
        addFn(it.slug, "İç Çıtır / Doku", "doku", it.kw, it.reason, cakeTag);
      });
    });
    (KAPLAMALAR[cfg.kaplama].items || []).forEach(function (it) {
      addFn(it.slug, "Dış Kaplama", "kaplama-sos", it.kw, it.reason, cakeTag);
    });
    if (cfg.renkli) {
      addFn("gida-boyalari", "Renklendirme & Varak", "kaplama-sos", [], "Krema, şeker hamuru veya çikolataya özel renk ve metalik dokunuş için.", cakeTag);
    }
    (SOSLAR[cfg.sos].items || []).forEach(function (it) {
      addFn(it.slug, "Üst Sos / Drip", "kaplama-sos", it.kw, it.reason, cakeTag);
    });
    cfg.dekorlar.forEach(function (dk) {
      var d = DEKORLAR[dk];
      if (!d) return;
      d.items.forEach(function (it) {
        addFn(it.slug, "Üst Dekorasyon", "dekor-ekipman", it.kw, it.reason, cakeTag);
      });
    });

    var boardKw = cfg.form === "kare"
      ? ["kare", "30x34", "34x40", "26x35", "30x30", "32x32", "34x34", "40x40"]
      : cfg.form === "baton"
        ? ["baton"]
        : ["turta altı", "yuvarlak", "strafor"];
    var altlikNot = FORMLAR[cfg.form] + " sunum ve taşıma için uygun ebatta pasta altlıkları.";
    addFn("pasta-altliklari", "Ekipman / Altlık", "dekor-ekipman", boardKw, altlikNot, cakeTag);
    addFn(
      "kalip-ve-mutfak-ekipmanlari",
      "Üretim Ekipmanı",
      "dekor-ekipman",
      ["şanti torba", "krema torbası", "krema sıkma", "palet bıçağı", "pasta bıçağı", "kesme hızarı"],
      "Krema sıkımı, pandispanya kesimi ve pürüzsüz sıvama ekipmanları.",
      cakeTag
    );
  }

  function getActiveCakeList() {
    if (listMode === "batch" && bakeryQueue.length > 0) {
      return bakeryQueue.map(function (b) {
        return { name: b.name, qty: b.qty, config: b.config };
      });
    }
    var customName = cakeNameInput && cakeNameInput.value.trim() ? cakeNameInput.value.trim() : autoCakeName(state);
    var qty = cakeQtyInput ? Math.max(1, parseInt(cakeQtyInput.value, 10) || 1) : 1;
    return [{ name: customName, qty: qty, config: state }];
  }

  function buildRecommendations() {
    var map = {};
    var order = [];
    var cakes = getActiveCakeList();

    function addEntry(slug, roleLabel, filterKey, kw, reason, cakeTag) {
      if (!slug) return;
      var catInfo = catalogBySlug[slug];
      if (catInfo && (!catInfo.rows || !catInfo.rows.length)) return;

      if (!map[slug]) {
        map[slug] = {
          slug: slug,
          roles: [],
          filters: [],
          reasons: [],
          prodMap: {},
          prodOrder: []
        };
        order.push(slug);
      }
      var rec = map[slug];
      if (rec.roles.indexOf(roleLabel) === -1) rec.roles.push(roleLabel);
      if (rec.filters.indexOf(filterKey) === -1) rec.filters.push(filterKey);
      if (reason && rec.reasons.indexOf(reason) === -1) rec.reasons.push(reason);

      var rows = catInfo ? filterStockItems(catInfo.rows, kw) : [];
      rows.forEach(function (u) {
        var pk = prodKey(slug, u);
        if (!rec.prodMap[pk]) {
          rec.prodMap[pk] = {
            key: pk,
            urun: u.urun,
            miktar: u.miktar || "Toptan",
            aciklama: u.aciklama || "",
            roles: [],
            cakes: []
          };
          rec.prodOrder.push(pk);
        }
        var pItem = rec.prodMap[pk];
        if (pItem.roles.indexOf(roleLabel) === -1) pItem.roles.push(roleLabel);
        if (cakeTag && pItem.cakes.indexOf(cakeTag) === -1) pItem.cakes.push(cakeTag);
      });
    }

    cakes.forEach(function (c) {
      var tag = c.name + (c.qty > 1 ? " (x" + c.qty + ")" : "");
      collectForConfig(c.config, tag, addEntry);
    });

    currentGroups = order.map(function (slug) {
      var r = map[slug];
      var catInfo = catalogBySlug[slug] || {
        catSlug: "pastacilik-urunleri",
        catTitle: "Carma Pastacılık",
        title: slug
      };
      return {
        slug: slug,
        catTitle: catInfo.catTitle,
        title: catInfo.title,
        roles: r.roles,
        filters: r.filters,
        reason: r.reasons.join(" "),
        products: r.prodOrder.map(function (pk) { return r.prodMap[pk]; })
      };
    });
  }

  function renderPrintSummary() {
    if (!printCakeSummaryEl) return;
    var cakes = getActiveCakeList();
    printCakeSummaryEl.innerHTML = "";
    cakes.forEach(function (c, i) {
      var info = describeConfig(c.config);
      var div = document.createElement("div");
      div.className = "print-cake-item";
      div.innerHTML =
        "<b>" + (i + 1) + ". " + escapeHtml(c.name) + (c.qty > 1 ? " · " + c.qty + " Adet" : "") + "</b> — " +
        "Taban: " + escapeHtml(info.taban) + " | " + escapeHtml(info.olcek) +
        " | Krema: " + escapeHtml(info.krema) + " | Dolgu: " + escapeHtml(info.dolgu) +
        " | Kaplama: " + escapeHtml(info.kaplama) + " | Sos: " + escapeHtml(info.sos);
      printCakeSummaryEl.appendChild(div);
    });
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderRecommendations() {
    buildRecommendations();
    renderPrintSummary();

    var isBatch = listMode === "batch" && bakeryQueue.length > 0;
    if (recEyebrowEl) {
      recEyebrowEl.textContent = isBatch
        ? "Fırın Çoklu Üretim · " + bakeryQueue.length + " Pasta Birleştirilmiş Stok Listesi"
        : "Güncel Depo Stoğu · Tüm Ürünler Açık Liste";
    }
    if (recTitleEl) {
      recTitleEl.textContent = isBatch
        ? "Üretim Listenizdeki " + bakeryQueue.length + " Pasta İçin Tüm Hammaddeler"
        : "Bu Pasta İçin Bizden Alabileceğiniz Tüm Ürünler";
    }

    var totalProducts = 0;
    var selectedProducts = 0;
    currentGroups.forEach(function (g) {
      g.products.forEach(function (p) {
        totalProducts += 1;
        if (!excludedProdKeys[p.key]) selectedProducts += 1;
      });
    });

    if (recCountBadge) recCountBadge.textContent = String(totalProducts);
    if (bakeryRecCountEl) bakeryRecCountEl.textContent = String(totalProducts);
    if (recMeta) {
      recMeta.textContent = currentGroups.length + " grup · " + totalProducts + " stok ürünü (" + selectedProducts + " seçili)";
    }

    if (!recGroupsEl) return;
    recGroupsEl.innerHTML = "";

    var q = normTr(recSearchQuery).trim();
    var renderedGroups = 0;

    currentGroups.forEach(function (grp) {
      if (activeFilter !== "all" && grp.filters.indexOf(activeFilter) === -1) return;

      var visibleProducts = grp.products.filter(function (p) {
        if (!q) return true;
        var hay = normTr(p.urun + " " + p.miktar + " " + p.aciklama + " " + grp.title + " " + p.roles.join(" "));
        return hay.indexOf(q) !== -1;
      });

      if (!visibleProducts.length) return;
      renderedGroups += 1;

      var groupSelectedCount = visibleProducts.filter(function (p) { return !excludedProdKeys[p.key]; }).length;

      var isCollapsed = !!collapsedGroups[grp.slug];
      var sec = document.createElement("div");
      sec.className = "rec-group" + (groupSelectedCount === 0 ? " group-empty-print" : "") + (isCollapsed ? " is-collapsed" : "");

      var head = document.createElement("div");
      head.className = "rec-group-head";

      var titleWrap = document.createElement("div");
      titleWrap.className = "rec-group-title";
      titleWrap.setAttribute("data-collapse-group", grp.slug);
      titleWrap.title = isCollapsed ? "Grubu genişletmek için tıklayın" : "Grubu küçültmek için tıklayın";
      var h3 = document.createElement("h3");
      h3.textContent = grp.title;
      titleWrap.appendChild(h3);
      grp.roles.forEach(function (role) {
        var tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = role;
        titleWrap.appendChild(tag);
      });
      var reasonDiv = document.createElement("div");
      reasonDiv.className = "rec-group-reason";
      reasonDiv.textContent = grp.catTitle + " · " + grp.reason;
      titleWrap.appendChild(reasonDiv);

      var acts = document.createElement("div");
      acts.className = "rec-group-actions";
      var cnt = document.createElement("span");
      cnt.className = "rec-group-count";
      cnt.textContent = groupSelectedCount + " / " + visibleProducts.length + " seçili";
      var toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "mini-btn";
      toggleBtn.textContent = groupSelectedCount === visibleProducts.length ? "Grubu Kaldır" : "Grubu Seç";
      toggleBtn.setAttribute("data-toggle-group", grp.slug);
      var collapseBtn = document.createElement("button");
      collapseBtn.type = "button";
      collapseBtn.className = "mini-btn collapse-btn";
      collapseBtn.textContent = isCollapsed ? "Genişlet" : "Küçült";
      collapseBtn.setAttribute("data-collapse-group", grp.slug);
      collapseBtn.setAttribute("aria-expanded", isCollapsed ? "false" : "true");
      acts.appendChild(cnt);
      acts.appendChild(toggleBtn);
      acts.appendChild(collapseBtn);

      head.appendChild(titleWrap);
      head.appendChild(acts);
      sec.appendChild(head);

      var tw = document.createElement("div");
      tw.className = "rec-table-wrap";
      var tbl = document.createElement("table");
      tbl.className = "rec-table";
      var thead = document.createElement("thead");
      thead.innerHTML =
        '<tr><th class="col-cb">Seç</th><th>Ürün Adı &amp; Açıklama</th><th class="col-gram">Gramaj / Miktar</th><th class="col-usage">' +
        (isBatch ? "Kullanıldığı Pastalar" : "Kullanım Alanı") +
        "</th></tr>";
      tbl.appendChild(thead);

      var tbody = document.createElement("tbody");
      visibleProducts.forEach(function (p) {
        var checked = !excludedProdKeys[p.key];
        var tr = document.createElement("tr");
        if (!checked) tr.className = "row-unchecked";

        var tdCb = document.createElement("td");
        tdCb.className = "col-cb";
        var cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = checked;
        cb.setAttribute("data-prod-key", p.key);
        cb.setAttribute("aria-label", p.urun + " seç");
        tdCb.appendChild(cb);

        var tdName = document.createElement("td");
        var nm = document.createElement("span");
        nm.className = "prod-main-name";
        nm.textContent = p.urun;
        tdName.appendChild(nm);
        if (p.aciklama) {
          var ds = document.createElement("span");
          ds.className = "prod-sub-desc";
          ds.textContent = p.aciklama;
          tdName.appendChild(ds);
        }

        var tdGram = document.createElement("td");
        tdGram.className = "col-gram";
        var gp = document.createElement("span");
        gp.className = "gram-pill";
        gp.textContent = p.miktar || "Toptan";
        tdGram.appendChild(gp);

        var tdUsage = document.createElement("td");
        tdUsage.className = "col-usage";
        tdUsage.textContent = isBatch ? p.cakes.join(", ") : p.roles.join(" · ");

        tr.appendChild(tdCb);
        tr.appendChild(tdName);
        tr.appendChild(tdGram);
        tr.appendChild(tdUsage);
        tbody.appendChild(tr);
      });

      tbl.appendChild(tbody);
      tw.appendChild(tbl);
      sec.appendChild(tw);
      recGroupsEl.appendChild(sec);
    });

    if (toggleAllCollapseBtn) {
      var allCol = currentGroups.length > 0 && currentGroups.every(function (g) { return !!collapsedGroups[g.slug]; });
      toggleAllCollapseBtn.textContent = allCol ? "Tümünü Genişlet" : "Tümünü Küçült";
    }
    if (renderedGroups === 0) {
      var empty = document.createElement("p");
      empty.className = "lead";
      empty.textContent = "Filtre veya arama kriterinize uyan stok ürünü bulunamadı.";
      recGroupsEl.appendChild(empty);
    }
  }

  function renderAll() {
    syncButtons();
    renderCakePreview();
    renderSummaryAndTip();
    renderBakeryQueue();
    renderRecommendations();
  }

  // Admin paneli tarafından kolayca ayrıştırılan düzenli yapısal metin
  function buildShareText() {
    var cakes = getActiveCakeList();
    var isBatch = listMode === "batch" && bakeryQueue.length > 0;
    var lines = [
      "PASTA TASARIM ATÖLYESİ - TOPTAN TEKLİF TALEBİ",
      "--------------------------------------------"
    ];

    cakes.forEach(function (c, i) {
      var info = describeConfig(c.config);
      lines.push("[PASTA] " + (i + 1) + ". " + c.name + (c.qty > 1 ? " (x" + c.qty + " Adet)" : ""));
      lines.push("Taban: " + info.taban + " | Ölçek: " + info.olcek);
      lines.push("Krema: " + info.krema + " | Dolgu: " + info.dolgu);
      lines.push("Kaplama: " + info.kaplama + " | Sos: " + info.sos + " | Dekor: " + info.dekor);
    });

    var chosenProducts = [];
    currentGroups.forEach(function (g) {
      g.products.forEach(function (p) {
        if (!excludedProdKeys[p.key]) {
          chosenProducts.push({
            urun: p.urun,
            miktar: p.miktar || "Toptan",
            grup: g.title,
            cakes: isBatch ? p.cakes.join(", ") : ""
          });
        }
      });
    });

    lines.push("");
    lines.push("[ÜRÜNLER] (" + chosenProducts.length + " kalem)");
    chosenProducts.forEach(function (p) {
      var row = "- " + p.urun + " | " + p.miktar + " | " + p.grup;
      if (p.cakes) row += " | " + p.cakes;
      lines.push(row);
    });

    return lines.join("\n");
  }

  function loadCatalogArray(catalog) {
    if (!Array.isArray(catalog)) return;
    catalog.forEach(function (cat) {
      (cat.items || []).forEach(function (item) {
        catalogBySlug[item.slug] = {
          catSlug: cat.slug,
          catTitle: cat.title,
          title: item.title,
          img: item.img,
          rows: item.urunler || []
        };
      });
    });
  }

  function bindEvents() {
    document.addEventListener("change", function (ev) {
      var t = ev.target;
      if (t && t.matches && t.matches("input[data-prod-key]")) {
        var pk = t.getAttribute("data-prod-key");
        if (t.checked) delete excludedProdKeys[pk];
        else excludedProdKeys[pk] = true;
        renderRecommendations();
      }
    });

    if (recSearchEl) {
      recSearchEl.addEventListener("input", function () {
        recSearchQuery = recSearchEl.value || "";
        renderRecommendations();
      });
    }

    document.addEventListener("click", function (ev) {
      var target = ev.target;
      if (!target || !target.closest) return;

      // 1. Tekli / Çoklu seçenek kartları
      var optCard = target.closest(".opt-card");
      if (optCard) {
        var radioGroup = optCard.closest("[data-radio-group]");
        if (radioGroup) {
          state[radioGroup.getAttribute("data-radio-group")] = optCard.getAttribute("data-value");
          renderAll();
          return;
        }
        var multiGroup = optCard.closest("[data-multi-group]");
        if (multiGroup) {
          var mKey = multiGroup.getAttribute("data-multi-group");
          var mVal = optCard.getAttribute("data-value");
          var list = (state[mKey] || []).slice();
          var idx = list.indexOf(mVal);
          if (idx === -1) list.push(mVal);
          else list.splice(idx, 1);
          state[mKey] = list;
          if (mKey === "dolgular" && list.length === 0) state.dolgulu = false;
          renderAll();
          return;
        }
      }

      // 2. Segment butonları
      var segBtn = target.closest(".seg-btn");
      if (segBtn) {
        var segGroup = segBtn.closest("[data-seg-group]");
        if (segGroup) {
          var sKey = segGroup.getAttribute("data-seg-group");
          var sVal = segBtn.getAttribute("data-value");
          if (sKey === "kat") state.kat = parseInt(sVal, 10) || 2;
          else if (sKey === "dolgulu") {
            state.dolgulu = sVal === "evet";
            if (state.dolgulu && !state.dolgular.length) state.dolgular = ["meyve-dolgu"];
          } else if (sKey === "renkli") state.renkli = sVal === "renkli";
          else state[sKey] = sVal;
          renderAll();
          return;
        }
      }

      // 3. Örnek reçeteler
      var presetBtn = target.closest(".preset-btn");
      if (presetBtn) {
        var p = PRESETS[presetBtn.getAttribute("data-preset")];
        if (!p) return;
        var clone = JSON.parse(JSON.stringify(p));
        if (cakeNameInput) cakeNameInput.value = clone.name || "";
        delete clone.name;
        state = clone;
        document.querySelectorAll(".preset-btn").forEach(function (b) { b.classList.toggle("on", b === presetBtn); });
        renderAll();
        showToast("Örnek reçete yüklendi: " + presetBtn.textContent.trim());
        return;
      }

      // 4. Liste modu (Aktif Pasta / Tüm Üretim Listesi)
      var modeBtn = target.closest("[data-list-mode]");
      if (modeBtn) {
        var nextMode = modeBtn.getAttribute("data-list-mode");
        if (nextMode === "batch" && bakeryQueue.length === 0) {
          showToast("Önce sağdan '+ Üretim Listesine Ekle' ile en az 1 pasta ekleyin.");
          return;
        }
        listMode = nextMode;
        renderAll();
        return;
      }

      // 4b. Grup başlığına veya Küçült/Genişlet butonuna tıklama
      var colEl = target.closest("[data-collapse-group]");
      if (colEl) {
        var cSlug = colEl.getAttribute("data-collapse-group");
        if (collapsedGroups[cSlug]) delete collapsedGroups[cSlug];
        else collapsedGroups[cSlug] = true;
        renderRecommendations();
        return;
      }

      // 5. Fırın listesi kart aksiyonları
      var btnEl = target.closest("button");
      if (!btnEl) return;

      if (btnEl.hasAttribute("data-cake-inc")) {
        var incId = parseInt(btnEl.getAttribute("data-cake-inc"), 10);
        bakeryQueue.forEach(function (b) { if (b.id === incId) b.qty = Math.min(500, b.qty + 1); });
        renderAll();
        return;
      }
      if (btnEl.hasAttribute("data-cake-dec")) {
        var decId = parseInt(btnEl.getAttribute("data-cake-dec"), 10);
        bakeryQueue.forEach(function (b) { if (b.id === decId) b.qty = Math.max(1, b.qty - 1); });
        renderAll();
        return;
      }
      if (btnEl.hasAttribute("data-cake-del")) {
        var delId = parseInt(btnEl.getAttribute("data-cake-del"), 10);
        bakeryQueue = bakeryQueue.filter(function (b) { return b.id !== delId; });
        if (bakeryQueue.length === 0) listMode = "active";
        renderAll();
        showToast("Pasta üretim listesinden kaldırıldı.");
        return;
      }
      if (btnEl.hasAttribute("data-cake-edit")) {
        var editId = parseInt(btnEl.getAttribute("data-cake-edit"), 10);
        var found = bakeryQueue.filter(function (b) { return b.id === editId; })[0];
        if (found) {
          state = JSON.parse(JSON.stringify(found.config));
          if (cakeNameInput) cakeNameInput.value = found.name;
          if (cakeQtyInput) cakeQtyInput.value = String(found.qty);
          listMode = "active";
          renderAll();
          showToast("Düzenlemek için yüklendi: " + found.name);
        }
        return;
      }

      // 6. Grup bazlı toplu seç/kaldır
      if (btnEl.hasAttribute("data-toggle-group")) {
        var gSlug = btnEl.getAttribute("data-toggle-group");
        var grpObj = currentGroups.filter(function (g) { return g.slug === gSlug; })[0];
        if (grpObj) {
          var allSel = grpObj.products.every(function (p) { return !excludedProdKeys[p.key]; });
          grpObj.products.forEach(function (p) {
            if (allSel) excludedProdKeys[p.key] = true;
            else delete excludedProdKeys[p.key];
          });
          renderRecommendations();
        }
        return;
      }

      // 7. Öneri filtre chipleri
      var recChip = target.closest("[data-rec-filter]");
      if (recChip) {
        activeFilter = recChip.getAttribute("data-rec-filter") || "all";
        document.querySelectorAll("[data-rec-filter]").forEach(function (c) {
          var on = c === recChip;
          c.classList.toggle("on", on);
          c.setAttribute("aria-pressed", on ? "true" : "false");
        });
        renderRecommendations();
        return;
      }

      // 8. Diğer aksiyon butonları
      if (btnEl.id === "btn-add-batch") {
        var nm = cakeNameInput && cakeNameInput.value.trim() ? cakeNameInput.value.trim() : autoCakeName(state);
        var qNum = cakeQtyInput ? Math.max(1, parseInt(cakeQtyInput.value, 10) || 1) : 1;
        bakeryQueue.push({
          id: nextCakeId++,
          name: nm,
          qty: qNum,
          config: JSON.parse(JSON.stringify(state))
        });
        listMode = "batch";
        if (cakeNameInput) cakeNameInput.value = "";
        if (cakeQtyInput) cakeQtyInput.value = "1";
        renderAll();
        showToast("Üretim listesine eklendi: " + nm + " (x" + qNum + ")");
      } else if (btnEl.id === "btn-firin-paketi") {
        var packKeys = ["cikolata-krokan", "dubai-fistik", "red-velvet-butik", "lotus-cheesecake"];
        var packQtys = [5, 4, 3, 4];
        packKeys.forEach(function (pk, i) {
          var pr = JSON.parse(JSON.stringify(PRESETS[pk]));
          var pName = pr.name;
          delete pr.name;
          bakeryQueue.push({ id: nextCakeId++, name: pName, qty: packQtys[i], config: pr });
        });
        listMode = "batch";
        renderAll();
        showToast("Fırın Vitrin Paketi (4 farklı pasta) üretim listesine eklendi.");
      } else if (btnEl.id === "btn-batch-clear") {
        bakeryQueue = [];
        listMode = "active";
        renderAll();
        showToast("Üretim listesi temizlendi.");
      } else if (btnEl.id === "citir-temizle") {
        state.citirlar = [];
        renderAll();
      } else if (btnEl.id === "dekor-temizle") {
        state.dekorlar = [];
        renderAll();
      } else if (btnEl.id === "btn-sifirla") {
        state = defaultState();
        if (cakeNameInput) cakeNameInput.value = "";
        if (cakeQtyInput) cakeQtyInput.value = "1";
        document.querySelectorAll(".preset-btn").forEach(function (b) { b.classList.remove("on"); });
        renderAll();
        showToast("Aktif pasta tasarımı sıfırlandı.");
      } else if (btnEl.id === "btn-toggle-all-collapse") {
        var allCurrentlyCollapsed = currentGroups.length > 0 && currentGroups.every(function (g) { return !!collapsedGroups[g.slug]; });
        if (allCurrentlyCollapsed) {
          collapsedGroups = {};
        } else {
          currentGroups.forEach(function (g) { collapsedGroups[g.slug] = true; });
        }
        renderRecommendations();
      } else if (btnEl.id === "btn-select-all") {
        excludedProdKeys = {};
        renderRecommendations();
      } else if (btnEl.id === "btn-deselect-all") {
        currentGroups.forEach(function (g) {
          g.products.forEach(function (p) { excludedProdKeys[p.key] = true; });
        });
        renderRecommendations();
      } else if (btnEl.id === "btn-teklif-iste") {
        var anyChosen = currentGroups.some(function (g) {
          return g.products.some(function (p) { return !excludedProdKeys[p.key]; });
        });
        if (!anyChosen) {
          showToast("Lütfen teklif için en az 1 ürün seçili bırakın.");
          return;
        }
        var text = buildShareText();
        try { sessionStorage.setItem("carma_pasta_teklif", text); } catch (e) {}
        window.location.href = "/iletisim?kaynak=pasta-tasarla&tur=musteri#basvuru";
      } else if (btnEl.id === "btn-kopyala") {
        var copyText = buildShareText();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(copyText).then(function () {
            showToast("Pasta reçetesi ve tüm seçili ürünler panoya kopyalandı.");
          }).catch(function () {
            showToast("Panoya kopyalanamadı; Yazdır / PDF seçeneğini kullanabilirsiniz.");
          });
        } else {
          showToast("Tarayıcı kopyalamayı desteklemiyor, Yazdır / PDF kullanabilirsiniz.");
        }
      } else if (btnEl.id === "btn-yazdir") {
        renderPrintSummary();
        window.print();
      }
    });
  }

  function startStudio() {
    try {
      if (window.CARMA_CATALOG) loadCatalogArray(window.CARMA_CATALOG);
      bindEvents();
      renderAll();
    } catch (err) {
      if (window.console && console.error) console.error("Pasta Tasarla başlatma hatası:", err);
    }

    if (window.location.protocol !== "file:") {
      fetch("/api/urunler", { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (catalog) {
          if (catalog && catalog.length) {
            loadCatalogArray(catalog);
            renderAll();
          }
        })
        .catch(function () {});
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startStudio);
  } else {
    startStudio();
  }
})();
