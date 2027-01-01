/* GHAMIA & CO - حساب الزوار.
   لصق هنا الرابط ديال Apps Script بين " " (كيسالي ب /exec) */
var AR9AM_URL = "https://script.google.com/macros/s/AKfycbzkhM8iJVqZ_feCBtC_nauVAwMbvIpomUX2Wiz3CaZuwi5S7xEDqs8KN-wS732WT_p2/exec";

(function () {
  "use strict";
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  /* مول الشي ما كيتحسبش: كل تيليفون تحلات فيه ar9am.html ولا ghamia.com/?ana=1 */
  if (window.AR9AM_APP || /[?&]ana=1\b/.test(location.search)) { store.set("gh_ana", "1"); return; }
  if (!AR9AM_URL || store.get("gh_ana") === "1") return;
  if (!/(^|\.)ghamia\.com$|\.github\.io$/.test(location.hostname)) return;
  if (/bot|crawl|spider|facebookexternalhit|preview|lighthouse/i.test(navigator.userAgent)) return;

  var $ = function (id) { return document.getElementById(id); };
  function today() {
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Casablanca", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  var vid = store.get("gh_v");
  if (!vid) { vid = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); store.set("gh_v", vid); }

  /* منين جا: الإعلان كيبقى معقول عليه 7 أيام، بحال Meta */
  var AD = {};
  try { AD = JSON.parse(store.get("gh_ad")) || {}; } catch (e) {}
  (function () {
    var q = new URLSearchParams(location.search), ok = function (k) { var x = q.get(k) || ""; return /^\d{5,25}$/.test(x) ? x : ""; };
    if (ok("gad")) { AD = { cp: ok("gcp"), as: ok("gas"), ad: ok("gad"), at: Date.now() }; store.set("gh_ad", JSON.stringify(AD)); }
    else if (!AD.at || Date.now() - AD.at > 7 * 864e5) AD = {};
    /* من بعد ما تقرات، العلامة كتحيد من الرابط. اللي بقا (fbclid ديال Meta) ما كيتقاسش */
    try {
      if (q.has("gad") || q.has("gas") || q.has("gcp")) {
        var r = location.search.slice(1).split("&").filter(function (x) { return !/^(gcp|gas|gad)=/.test(x); }).join("&");
        history.replaceState(history.state, "", location.pathname + (r ? "?" + r : "") + location.hash);
      }
    } catch (e) {}
  })();
  function fresh() { return { d: today(), v: vid, s: 1, f: 0, g: "", c: "", t: 0, cp: "", as: "", ad: "", p: "" }; }
  var st;
  try { st = JSON.parse(store.get("gh_s")); } catch (e) {}
  if (!st || st.d !== today()) st = fresh();
  function tag() { if (AD.ad && !st.f) { st.cp = AD.cp; st.as = AD.as; st.ad = AD.ad; } }
  tag();
  var last = "";
  function send() {
    if (me) return;
    store.set("gh_s", JSON.stringify(st));
    var b = JSON.stringify(st);
    if (b === last) return;
    last = b;
    try { if (navigator.sendBeacon && navigator.sendBeacon(AR9AM_URL, b)) return; } catch (e) {}
    try { fetch(AR9AM_URL, { method: "POST", mode: "no-cors", keepalive: true, body: b }).catch(function () {}); } catch (e) {}
  }

  /* ---- المدينة ---- */
  var V = [[/casa|dar ?el? ?b[ae]i?da|بيضا|كازا/i, "كازا"], [/rabat|رباط/i, "الرباط"], [/^sal[eé]|سلا/i, "سلا"], [/t[eé]mara|تمارة/i, "تمارة"],
    [/moham+[eé]dia|محمدية/i, "المحمدية"], [/mar+ak|مراكش/i, "مراكش"], [/^f[eèé]s|^fez|فاس/i, "فاس"], [/tang|طنجة/i, "طنجة"], [/agadir|[أا]كادير/i, "أكادير"],
    [/mekn|مكناس/i, "مكناس"], [/k[eé]nitra|قنيطرة/i, "القنيطرة"], [/t[eé]t[ou]+an|تطوان/i, "تطوان"], [/oujda|وجدة/i, "وجدة"], [/jadida|جديدة/i, "الجديدة"],
    [/bouskoura|بوسكورة/i, "بوسكورة"], [/ber+echid|برشيد/i, "برشيد"], [/set+at|سطات/i, "سطات"], [/bouaza|بوعزة/i, "دار بوعزة"]];
  /* كازا كتجي هي اللخرة باش "بوسكورة كازا" تبقى بوسكورة */
  V.push(V.shift());
  function city(x) {
    x = String(x || "").trim();
    for (var i = 0; i < V.length; i++) if (V[i][0].test(x)) return V[i][1];
    return x.replace(/[^\p{L}\p{N} '\-]/gu, "").slice(0, 30);
  }
  function geo(list) {
    if (!list.length || st.c) return send();
    var go = false, nxt = function () { if (!go) { go = true; geo(list.slice(1)); } }, to = setTimeout(nxt, 4000);
    fetch(list[0]).then(function (r) { return r.json(); }).then(function (j) {
      clearTimeout(to);
      if (go || !j || !j.city) return nxt();
      go = true; if (!st.c) st.c = city(j.city); send();
    }).catch(function () { clearTimeout(to); nxt(); });
  }

  /* ---- ولد ولا بنت: من السمية فقط. السمية ما كتصيفطش ---- */
  var M = " mohamed mohammed muhammad mhamed med ahmed ayman aymane anas ali omar oumar youssef yousef yussef yassine yassin yasine hamza reda rida redha zakaria zakariae mustapha mostafa mustafa moustapha hassan hasan hussein houcine lahcen hicham hisham karim rachid said saaid khalid mehdi elmehdi amine amin nabil adil adel abdellah abdelah abdallah abdelilah ismail ismael ibrahim brahim driss idriss idris jamal kamal samir mounir tarik tarek aziz abdelaziz noureddine nordine badr bader othmane otmane otman bilal marouane marwan soufiane sofiane walid simo taha yahya yahia moussa issa ilyas ilias ilyass imad issam jawad fouad hakim larbi mourad nizar oussama osama usama saad salah taoufik toufik younes younis zouhair zouhir mohcine mouhcine achraf ayoub ayyoub ziad ziyad haitham haytam anouar anwar chakib faycal faisal fayçal ghali hatim jalal jaouad kacem mbarek miloud moad mouad mohssine naoufal nawfal rabie rayan riad rida sami tayeb yasser yasir zaid allal bouchaib boujemaa bouazza maati hamid hafid abdou daoud salim slimane soulaimane adam amir nassim wassim elhoussine hossam houssam ";
  var F = " fatima fatna fatimazahra fatimaezzahra khadija aicha amina zineb zaineb zaynab meryem mariam maryam meriem myriam sara sarah salma houda hoda nadia naima samira latifa malika rachida saida jamila karima hanane hanan hanae ihssane ilham imane iman ikram kaoutar kawtar kenza laila leila lamia loubna lobna majda manal mouna mona najat najwa nawal nora noura nour ouafae wafae wafaa ouiam wiam rajae rajaa rim rym sanae sanaa safae siham soukaina soumaia soumaya soumia souad touria wissal yasmine yasmina yousra youssra zahra zhour zohra chaimae chaima chaymae dounia doha doaa douae douaa asmae asma asmaa assia btissam ibtissam bouchra chadia farah fadwa fadoua ghita ghizlane ghizlan habiba hafsa hajar hajiba halima hasna hasnaa hayat hind jihane jihan khaoula kholoud maha marwa maroua nisrine nesrine nezha oumaima omaima oumayma rabia rania sabah sabrina selma wijdane widad batoul amal aya ines inas lina malak nada rihab rkia yamna zakia zoubida fettouma mina mounia nouhaila hiba ";
  var MA = " محمد احمد ايمن انس علي عمر يوسف ياسين حمزة رضا زكرياء زكريا مصطفى حسن حسين الحسين لحسن هشام كريم رشيد سعيد خالد مهدي المهدي امين نبيل عادل اسماعيل ابراهيم ادريس جمال كمال سمير منير طارق عزيز بدر عثمان بلال مروان سفيان وليد طه يحيى موسى عيسى الياس عماد عصام جواد فؤاد مراد اسامة سعد صلاح توفيق يونس زهير محسن اشرف ايوب زياد انور فيصل حاتم جلال معاد معاذ ريان سامي حميد سليمان ادم العربي ميلود ";
  var FA = " فاطمة خديجة عائشة امينة زينب مريم سارة سلمى هدى نادية نعيمة سميرة لطيفة مليكة رشيدة سعيدة جميلة كريمة حنان احسان الهام ايمان اكرام كوثر كنزة ليلى لمياء لبنى ماجدة منال منى نجاة نجوى نوال نورة وفاء وئام رجاء ريم سناء صفاء سهام سكينة سمية سعاد ثريا وصال ياسمين يسرى زهرة زهور شيماء دنيا ضحى دعاء اسماء اسية ابتسام بشرى فرح فدوى غيثة غزلان حبيبة حفصة هاجر حليمة حسناء حياة هند جيهان خولة مروة نسرين نزهة اميمة رباب رانية صباح وجدان وداد امل اية ايناس لينا ملاك ندى رحاب رقية هبة حورية ";
  function gender(n) {
    var w = String(n || "").toLowerCase().replace(/[أإآ]/g, "ا").replace(/[\u064B-\u0652]/g, "").split(/[\s\-_.]+/), i, x;
    for (i = 0; i < w.length; i++) {
      x = " " + w[i] + " "; if (x.length < 4) continue;
      if (/^(mme|mlle|madame|lalla|السيدة|لالة)$/.test(w[i])) return "f";
      if (F.indexOf(x) > -1 || FA.indexOf(x) > -1) return "f";
      if (M.indexOf(x) > -1 || MA.indexOf(x) > -1 || /^(abd(el|al|er|es|en|ou)|عبد)/.test(w[i])) return "m";
    }
    return "";
  }

  /* ---- فين وصل ---- */
  /* أيمن أكندور: السمية ولا النمرة ديالو = ما كيتحسبش، والزيارة ديالو كتمسح */
  var me = false;
  function owner(sent) {
    var n = ($("nom") ? $("nom").value : "").toLowerCase().replace(/[أإآ]/g, "ا"), p = ($("tel") ? $("tel").value : "").replace(/\D/g, "");
    var nm = (/a[iy]+m[ae]n/.test(n) && /[kq][ae]nd[aou]*r/.test(n)) || (/ايمن/.test(n) && /[كق]ا?ندو?ر/.test(n));
    if (sent && /(^|[^a-z])test([^a-z]|$)|تيست|تجربة/.test(n)) nm = true;
    if (!nm && !/721379888$/.test(p)) return false;
    me = true; store.set("gh_ana", "1");
    var b = JSON.stringify({ v: vid, d: st.d, x: 1 }), ok = false;
    try { ok = navigator.sendBeacon(AR9AM_URL, b); } catch (e) {}
    if (!ok) try { fetch(AR9AM_URL, { method: "POST", mode: "no-cors", keepalive: true, body: b }).catch(function () {}); } catch (e) {}
    return true;
  }
  function look() {
    if (me || owner()) return;
    var nx = $("nx"), ok = st.f, s = st.s;
    try { if (typeof idx === "number" && idx > 0) s = 2; } catch (e) {}
    try { if (done === true) ok = 1; } catch (e) {}
    if (nx && nx.disabled) ok = 1;
    if (ok && !st.f) {
      if (owner(true)) return;
      st.f = 1; st.s = 2;
      if ($("nom")) st.g = gender($("nom").value);
      if ($("tel")) st.p = $("tel").value.replace(/\D/g, "").slice(-9);
      if ($("ville") && $("ville").value.trim()) st.c = city($("ville").value);
      return send();
    }
    if (s !== st.s) { st.s = s; send(); }
  }
  document.addEventListener("input", function (e) {
    if (me || owner()) return;
    if (st.s < 2 && e.target && /^(nom|tel|ville)$/.test(e.target.id) && e.target.value.trim()) { st.s = 2; send(); }
  });
  document.addEventListener("click", function () { setTimeout(look, 30); });

  /* ---- الوقت: غير ملي الصفحة قدامو ---- */
  var n = 0;
  setInterval(function () {
    if (document.visibilityState !== "visible") return;
    if (st.d !== today()) { st = fresh(); tag(); }
    if (st.t < 1800) st.t++;
    look();
    if (++n === 10 || n === 30 || n % 60 === 0) send();
  }, 1000);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") send(); });
  window.addEventListener("pagehide", send);

  send();
  geo(["https://get.geojs.io/v1/ip/geo.json", "https://ipwho.is/"]);
})();
