(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Comparison table ---------- */
  var ICON = {
    y: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    n: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    m: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>'
  };
  var cell = function (v) { var k = v === "Yes" ? "y" : v === "No" ? "n" : "m"; return '<span class="' + k + '">' + ICON[k] + v + "</span>"; };
  var rows = [
    ["Warns before you pay", "Yes", "No", "If asked"],
    ["Just paste to check", "Yes", "No", "No"],
    ["Vibration + alarm on high risk", "Yes", "No", "No"],
    ["Live SEBI register check", "Yes", "No", "No"],
    ["Alerts the family", "Yes", "No", "No"],
    ["Community reports", "Yes", "Yes", "No"],
    ["Files a police complaint", "No", "Yes", "No"]
  ];
  $("compare-body").innerHTML = rows.map(function (r) {
    return "<tr><td>" + r[0] + '</td><td class="us">' + cell(r[1]) + "</td><td>" + cell(r[2]) + "</td><td>" + cell(r[3]) + "</td></tr>";
  }).join("");

  /* ---------- Sample data (demo only) ---------- */
  var SAMPLES = [
    { id: "vip", label: "VIP trading group", text: "Join our VIP trading group! Guaranteed 20% monthly profit. Pay ₹5,000 registration fee today only. UPI: vipprofits@ybl. Details: https://vip-trade-profits.xyz" },
    { id: "arrest", label: "Fake police / digital arrest", text: "This is an officer from CBI Mumbai. A parcel in your name contains drugs. You are under digital arrest. Transfer ₹50,000 to the verification account immediately or police will come to your house. Call 9876543210." },
    { id: "task", label: "Part-time task job", text: "Part-time job! Earn ₹3,000 daily just by liking YouTube videos. Pay ₹999 processing fee to start. Limited seats, join now: t.me/earnfast_tasks" },
    { id: "kyc", label: "KYC / account blocked", text: "Dear customer, your bank account will be blocked today. Update your KYC now at http://bank-kyc-update.in and share the OTP to verify." },
    { id: "ipo", label: "Stock tip group", text: "SEBI registered advisor Rakesh Capital Pro. Get 5x returns on our pre-IPO allotment. Risk-free. Act now, only 10 slots left. WhatsApp 9123456780." },
    { id: "lottery", label: "Lottery / prize", text: "Congratulations! You have won ₹25,00,000 in the KBC lucky draw. To claim your prize money pay ₹4,500 processing fee today. Call 9988776655 now." },
    { id: "parcel", label: "Courier fee", text: "Your parcel is held at customs. Pay delivery fee ₹49 within 24 hours at http://india-post-redelivery.top or it will be returned." },
    { id: "safe", label: "Normal message", safe: true, text: "Hey, are we still meeting at 5 for the project? Bring the laptop charger. Ma says dinner is at 9." }
  ];
  // Sample SEBI register (demo). Real build: download the official intermediaries list as CSV.
  var SEBI_REGISTERED = ["zerodha", "groww", "hdfc securities", "icici securities", "angel one", "kotak securities"];
  // Sample community reports (demo). Real build: SQLite / Google Sheets.
  var COMMUNITY = { "vipprofits@ybl": 37, "9876543210": 112, "vip-trade-profits.xyz": 21, "t.me/earnfast_tasks": 64, "bank-kyc-update.in": 48 };
  var OLD_DOMAINS = { "sebi.gov.in": 9000, "cybercrime.gov.in": 2300, "zerodha.com": 5200, "groww.in": 3300, "youtube.com": 7000, "google.com": 10000 };

  /* ---------- Rules: weight + reason in English and Bengali ---------- */
  var RULES = [
    { k: "guarantee", w: 25, re: /guarantee|assured|risk[- ]?free|fixed return|no risk|100% safe/i,
      en: "Promises “guaranteed” or risk-free profit. Real investments never do.", bn: "“গ্যারান্টি” বা ঝুঁকিহীন লাভের প্রতিশ্রুতি। আসল বিনিয়োগে এমন হয় না।" },
    { k: "highreturn", w: 15, re: /(\d+\s*%|\d+\s*x)\s*(monthly|daily|weekly|per (day|week|month)|returns?|profit)|double your money|earn ₹?\s?[\d,]+\s*(daily|per day|a day)/i,
      en: "Unrealistic returns or earnings.", bn: "অবাস্তব লাভ বা আয়ের কথা বলা হয়েছে।" },
    { k: "upfront", w: 20, re: /registration fee|processing fee|joining fee|pay ₹|transfer ₹|deposit|advance (fee|payment)|verification account/i,
      en: "Asks for money upfront.", bn: "আগে থেকে টাকা চাওয়া হচ্ছে।" },
    { k: "urgency", w: 12, re: /today only|urgent|act now|immediately|limited (seats|slots|offer)|only \d+ (slots|seats)|last chance|join now|within 24 hours/i,
      en: "Pressure to act fast (“today only”, “act now”).", bn: "তাড়াহুড়ো করার চাপ (“আজই”, “এখনই”)।" },
    { k: "threat", w: 28, re: /\b(cbi|police|court|arrest|narcotics|customs|ed officer|cyber cell)\b|digital arrest/i,
      en: "Threatens you using police, CBI or courts. Officials never ask for money on chat.", bn: "পুলিশ, CBI বা আদালতের ভয় দেখানো হচ্ছে। সরকারি অফিসার কখনো চ্যাটে টাকা চায় না।" },
    { k: "otp", w: 22, re: /\botp\b|\bpin\b|\bkyc\b|account (will be )?blocked|cvv/i,
      en: "Asks for OTP or KYC details, or says your account will be blocked.", bn: "OTP বা KYC চাইছে, বা অ্যাকাউন্ট বন্ধ হওয়ার ভয় দেখাচ্ছে।" },
    { k: "task", w: 18, re: /liking (youtube )?videos|like videos|rate (hotels|products)|part[- ]time job|work from home.*earn|task/i,
      en: "Looks like a paid “task job” scam.", bn: "এটি টাকার বিনিময়ে “টাস্ক জব” প্রতারণার মতো দেখাচ্ছে।" },
    { k: "group", w: 8, re: /vip (trading )?group|telegram|t\.me\/|whatsapp group/i,
      en: "Pushes you into a private group.", bn: "প্রাইভেট গ্রুপে যোগ দিতে বলছে।" },
    { k: "prize", w: 24, re: /lottery|you(?:'ve| have) won|lucky draw|prize money|\bkbc\b|congratulations.{0,40}(won|winner)/i,
      en: "Says you won a lottery or prize you never entered. Real prizes never need a fee.", bn: "লটারি বা পুরস্কার জেতার দাবি, যেখানে আপনি অংশই নেননি। আসল পুরস্কারে ফি লাগে না।" },
    { k: "parcel", w: 16, re: /(parcel|courier|package).{0,60}(held|stuck|customs|fee|address)|delivery fee|redelivery/i,
      en: "Claims a parcel is stuck and asks for a small fee. A common card-theft trick.", bn: "পার্সেল আটকে আছে বলে অল্প ফি চাইছে। এটি কার্ড চুরির পরিচিত কৌশল।" },
    { k: "loan", w: 16, re: /instant loan|loan approved|pre-approved loan|no cibil|loan app/i,
      en: "Instant-loan bait. Such apps often steal contacts and harass borrowers.", bn: "তাৎক্ষণিক লোনের টোপ। এসব অ্যাপ প্রায়ই কন্ট্যাক্ট চুরি করে হয়রানি করে।" },
    { k: "utility", w: 20, re: /(electricity|power|gas)\b.{0,50}(disconnect|cut|tonight)|will be disconnected/i,
      en: "Threatens to cut your electricity or gas unless you pay or call now.", bn: "এখনই টাকা না দিলে বিদ্যুৎ বা গ্যাস কেটে দেওয়ার ভয় দেখাচ্ছে।" },
    { k: "collect", w: 22, re: /collect request|scan (the |this )?qr|enter (your )?upi pin|accept (the )?(payment )?request/i,
      en: "Asks you to scan a QR or accept a request to “receive” money. Receiving money never needs a PIN.", bn: "টাকা “পেতে” QR স্ক্যান বা রিকোয়েস্ট অ্যাকসেপ্ট করতে বলছে। টাকা পেতে কখনো PIN লাগে না।" }
  ];
  var INVEST_RE = /trading|stock|share market|ipo|crypto|forex|invest|advisor|adviser|returns/i;

  /* ---------- Analyzer ---------- */
  function analyze(text) {
    var reasons = [], score = 0, hit = {};
    RULES.forEach(function (r) { if (r.re.test(text)) { score += r.w; hit[r.k] = true; reasons.push({ en: r.en, bn: r.bn }); } });

    // Links + website age (sample WHOIS)
    var links = text.match(/(https?:\/\/[^\s]+|t\.me\/[^\s]+|\b[a-z0-9-]+\.(xyz|in|com|top|online|site|club|live|info|net)\b[^\s]*)/gi) || [];
    var whois = { status: "none", text: "No links" };
    if (links.length) {
      var host = links[0].replace(/^https?:\/\//i, "").split(/[\/?#]/)[0].toLowerCase().replace(/[.,]$/, "");
      if (host === "t.me") { whois = { status: "flag", text: "Telegram link" }; score += 6; }
      else {
        var age = OLD_DOMAINS[host];
        if (age === undefined) { var h = 0; for (var i = 0; i < host.length; i++) h = (h * 31 + host.charCodeAt(i)) % 997; age = 3 + (h % 40); }
        if (age < 180) {
          score += 14; whois = { status: "flag", text: host + ": " + age + " days old" };
          reasons.push({ en: "Link to a new website (" + host + ", registered " + age + " days ago).", bn: "নতুন ওয়েবসাইটের লিঙ্ক (" + host + ", মাত্র " + age + " দিন আগে তৈরি)।" });
        } else { whois = { status: "ok", text: host + ": " + Math.round(age / 365) + "+ years old" }; }
      }
    }

    // SEBI check (sample register)
    var sebi = { status: "none", text: "Not an investment offer" };
    if (INVEST_RE.test(text)) {
      var lower = text.toLowerCase();
      var found = SEBI_REGISTERED.filter(function (n) { return lower.indexOf(n) !== -1; })[0];
      if (found) sebi = { status: "ok", text: "“" + found + "” is registered" };
      else {
        var claims = /sebi registered/i.test(text);
        score += claims ? 25 : 15;
        sebi = { status: "flag", text: claims ? "Claims SEBI, not found" : "Not on the register" };
        reasons.push(claims
          ? { en: "Claims to be SEBI-registered, but the name isn't on the SEBI register.", bn: "SEBI-নথিভুক্ত বলে দাবি করছে, কিন্তু SEBI তালিকায় নাম নেই।" }
          : { en: "Investment offer from someone not on the SEBI register.", bn: "SEBI তালিকায় নেই এমন কারও কাছ থেকে বিনিয়োগের প্রস্তাব।" });
      }
    }

    // Community reports (sample database + reports made in this session)
    var community = { status: "ok", text: "No reports" }, reportKeys = [];
    var ids = (text.match(/[\w.-]+@[a-z]{2,}|\b\d{10}\b|t\.me\/[\w_]+|[a-z0-9-]+\.(xyz|in|com|top|online|site)\b/gi) || []).map(function (s) { return s.toLowerCase(); });
    ids.forEach(function (id) { reportKeys.push(id); });
    var reported = ids.filter(function (id) { return COMMUNITY[id]; });
    if (reported.length) {
      var n = reported.reduce(function (a, id) { return a + COMMUNITY[id]; }, 0);
      score += 20; community = { status: "flag", text: "Reported " + n + " times" };
      reasons.push({ en: "This number, UPI ID or link was reported " + n + " times by other users.", bn: "এই নম্বর, UPI ID বা লিঙ্কটি অন্য ব্যবহারকারীরা " + n + " বার রিপোর্ট করেছেন।" });
    }

    var pattern = Object.keys(hit).length;
    score = Math.max(3, Math.min(99, score));
    var level = score >= 70 ? "high" : score >= 40 ? "med" : "low";
    return {
      score: score, level: level, reasons: reasons, reportKeys: reportKeys,
      checks: {
        pattern: pattern ? { status: "flag", text: pattern + " red flag" + (pattern > 1 ? "s" : "") } : { status: "ok", text: "None found" },
        ai: level === "low" ? { status: "ok", text: "Looks normal" } : { status: "flag", text: level === "high" ? "Likely scam" : "Suspicious" },
        sebi: sebi, whois: whois, community: community
      }
    };
  }

  /* ---------- Real backend (falls back to the in-browser demo rules if unreachable) ---------- */
  var API = window.SATARK_API || ((location.protocol === "file:" || location.port === "5500") ? "http://127.0.0.1:8000" : "");
  var JSONH = { "Content-Type": "application/json" };
  function reporterId() {
    try { var k = localStorage.getItem("satark_rid"); if (!k) { k = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now(); localStorage.setItem("satark_rid", k); } return k; }
    catch (e) { return "anon-" + Date.now(); }
  }
  function api(path, opts) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 12000);
    opts = opts || {}; opts.signal = c.signal;
    return fetch(API + path, opts).then(function (r) { clearTimeout(t); if (!r.ok) throw new Error(r.status); return r.json(); }, function (e) { clearTimeout(t); throw e; });
  }
  function analyzeRemote(text) {
    return api("/api/analyze", { method: "POST", headers: JSONH, body: JSON.stringify({ text: text }) })
      .catch(function () { toast("Server not reachable. Using offline demo checks."); return analyze(text); });
  }
  function reportRemote(keys) {
    var ids = keys.filter(function (k) { return k !== "message"; }); if (!ids.length) return;
    api("/api/report", { method: "POST", headers: JSONH, body: JSON.stringify({ identifiers: ids, reporter_id: reporterId() }) })
      .catch(function () { ids.forEach(function (k) { COMMUNITY[k] = (COMMUNITY[k] || 0) + 1; }); });
  }
  function lookupRemote(id) {
    return api("/api/lookup?id=" + encodeURIComponent(id)).then(function (d) { if (d.count) COMMUNITY[id] = d.count; else delete COMMUNITY[id]; }).catch(function () {});
  }

  /* ---------- UI state ---------- */
  var lang = "en", running = false, last = null;
  var msg = $("msg"), chat = $("chat"), phone = $("phone");

  var samplesEl = $("samples");
  samplesEl.innerHTML = SAMPLES.map(function (s, i) {
    return '<button type="button" class="chip' + (s.safe ? " safe" : "") + '" data-i="' + i + '" aria-pressed="' + (i === 0) + '">' + s.label + "</button>";
  }).join("");
  msg.value = SAMPLES[0].text;
  samplesEl.addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    samplesEl.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
    msg.value = SAMPLES[+b.dataset.i].text;
  });
  msg.addEventListener("input", function () { samplesEl.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", "false"); }); });

  function setLang(l) {
    lang = l;
    $("lang-en").setAttribute("aria-pressed", l === "en"); $("lang-bn").setAttribute("aria-pressed", l === "bn");
    if (last && !running) renderResult(last, true);
    if (bRes && bRes.length) renderBatch();
  }
  $("lang-en").addEventListener("click", function () { setLang("en"); });
  $("lang-bn").addEventListener("click", function () { setLang("bn"); });

  var famName = function () { return ($("fam-name").value.trim() || "Family"); };
  $("fam-name").addEventListener("input", function () { $("fam-label").textContent = famName() + "'s phone"; });

  // Clock on family phone
  function clock() {
    var d = new Date();
    $("clock").textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    $("date").textContent = d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  }
  clock(); setInterval(clock, 20000);

  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function addBubble(html, cls) { var d = document.createElement("div"); d.className = cls; d.innerHTML = html; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; }
  function track(n) { $("tracker").querySelectorAll("div").forEach(function (d, i) { d.classList.toggle("on", i < n); }); }
  function setCheck(k, state, text) {
    var li = document.querySelector('.check[data-k="' + k + '"]');
    li.className = "check " + state;
    li.querySelector(".st").innerHTML = state === "ok" ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>' : state === "flag" ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M12 6v8M12 18v.5"/></svg>' : "";
    li.querySelector(".res").textContent = text;
  }
  function toast(t) { var el = $("toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove("show"); }, 2600); }

  /* ---------- Alarm: Web Audio siren + Vibration API ---------- */
  var audio = null, alarmTimer = null;
  function startAlarm() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        var ctx = new Ctx(), osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = "square"; gain.gain.value = 0.06;
        osc.connect(gain); gain.connect(ctx.destination);
        var t = ctx.currentTime;
        for (var i = 0; i < 16; i++) { osc.frequency.setValueAtTime(i % 2 ? 660 : 960, t + i * 0.35); }
        osc.start(); osc.stop(t + 5.6);
        audio = ctx;
      }
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([500, 150, 500, 150, 900, 200, 500, 150, 500]); } catch (e) {}
    phone.classList.add("alarm");
    alarmTimer = setTimeout(stopAlarm, 5600);
  }
  function stopAlarm() {
    clearTimeout(alarmTimer);
    phone.classList.remove("alarm");
    try { if (audio) audio.close(); } catch (e) {} audio = null;
    try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) {}
  }
  $("stop").addEventListener("click", stopAlarm);

  /* ---------- Render result card in chat ---------- */
  var resultEl = null;
  function ring(score, level) {
    var c = level === "high" ? "#EF4444" : level === "med" ? "#F59E0B" : "#22C55E";
    var len = 2 * Math.PI * 26, off = len * (1 - score / 100);
    return '<svg viewBox="0 0 62 62" aria-hidden="true"><circle cx="31" cy="31" r="26" fill="none" stroke="#1F2937" stroke-width="6"/><circle cx="31" cy="31" r="26" fill="none" stroke="' + c + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + len.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 31 31)"/><text x="31" y="36" text-anchor="middle" font-size="16" font-weight="800" fill="#F1F5F9" font-family="Inter, sans-serif">' + score + "</text></svg>";
  }
  var T = {
    en: { high: "HIGH RISK · Vibrating · alarm playing", med: "MEDIUM RISK · Be careful", low: "LOW RISK · Looks safe", risk: "Risk", why: "Why:",
      adviceHigh: '<b>Don\'t pay.</b> Wait 24 hours, or call <span class="n">1930</span>.', adviceMed: "<b>Don't pay yet.</b> Check with someone you trust first.", adviceLow: "No scam signs found. Still, never share your OTP or PIN.",
      fam: function (n) { return "✓ " + n + " has been alerted"; }, none: "No scam patterns found." },
    bn: { high: "উচ্চ ঝুঁকি · ভাইব্রেট · অ্যালার্ম বাজছে", med: "মাঝারি ঝুঁকি · সাবধান থাকুন", low: "কম ঝুঁকি · নিরাপদ মনে হচ্ছে", risk: "ঝুঁকি", why: "কারণ:",
      adviceHigh: '<b>টাকা দেবেন না।</b> ২৪ ঘণ্টা অপেক্ষা করুন, বা <span class="n">1930</span>-এ ফোন করুন।', adviceMed: "<b>এখনই টাকা দেবেন না।</b> আগে বিশ্বস্ত কারও সঙ্গে কথা বলুন।", adviceLow: "প্রতারণার কোনো লক্ষণ পাওয়া যায়নি। তবুও কখনো OTP বা PIN কাউকে দেবেন না।",
      fam: function (n) { return "✓ " + n + "-কে জানানো হয়েছে"; }, none: "কোনো প্রতারণার লক্ষণ পাওয়া যায়নি।" }
  };
  function renderResult(r, replace) {
    var t = T[lang], bnAttr = lang === "bn" ? ' lang="bn"' : "";
    var vib = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="8" y="3" width="8" height="18" rx="2"/><path d="M4.5 8v8M1.5 10v4M19.5 8v8M22.5 10v4"/></svg>';
    var levelLabel = { high: "High", med: "Medium", low: "Low" }[r.level];
    var html =
      '<div class="banner ' + r.level + '"' + bnAttr + ">" + vib + t[r.level] + "</div>" +
      '<div class="result"' + bnAttr + '><div class="gauge">' + ring(r.score, r.level) + "<div><b>" + t.risk + ": " + r.score + "/100</b><span>" + levelLabel + " risk</span></div></div>" +
      (r.reasons.length ? "<div><b style=\"font-size:12.5px\">" + t.why + "</b><ul class=\"reasons\">" + r.reasons.map(function (x) { return "<li>" + esc(x[lang]) + "</li>"; }).join("") + "</ul></div>"
                        : '<ul class="reasons good"><li>' + t.none + "</li></ul>") +
      "</div>" +
      '<div class="result advice"' + bnAttr + "><p>" + (r.level === "high" ? t.adviceHigh : r.level === "med" ? t.adviceMed : t.adviceLow) + "</p>" +
      (r.level === "high" ? '<p class="fam-ok">' + esc(t.fam(famName())) + "</p>" : "") + "</div>";
    if (replace && resultEl) { resultEl.innerHTML = html; }
    else { resultEl = document.createElement("div"); resultEl.style.display = "grid"; resultEl.style.gap = "10px"; resultEl.innerHTML = html; chat.appendChild(resultEl); }
    chat.scrollTop = chat.scrollHeight;
  }

  function familyAlert(r) {
    var n = $("notif");
    n.innerHTML = '<div class="top"><img src="icon.jpg" alt="">SATARK · now</div><b>⚠ Scam alert: your family member just checked a high-risk message</b>' +
      "<span>Risk " + r.score + "/100. They've been told not to pay. Call them now.</span>";
    n.classList.add("show"); $("notif-empty").hidden = true;
  }

  /* ---------- Run ---------- */
  $("run").addEventListener("click", async function () {
    var text = msg.value.trim();
    if (!text) { toast("Paste or pick a message to check."); msg.focus(); return; }
    if (!$("consent").checked) { toast("Please tick the consent box first."); $("consent").focus(); return; }
    if (running) return;
    running = true; this.disabled = true; stopAlarm();
    $("actions").hidden = true; $("notif").classList.remove("show"); $("notif-empty").hidden = false;
    document.querySelectorAll(".check").forEach(function (li) { setCheck(li.dataset.k, "", "Waiting"); });
    var r = await analyzeRemote(text); last = r;

    track(1);
    addBubble('<span class="fwd"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h4"/></svg>You pasted</span>' + esc(text), "msg-out");
    await wait(400);
    var typing = addBubble("<i></i><i></i><i></i>", "typing");

    track(2);
    var order = ["pattern", "ai", "sebi", "whois", "community"];
    for (var i = 0; i < order.length; i++) {
      setCheck(order[i], "run", "Checking…");
      await wait(450);
      var c = r.checks[order[i]];
      setCheck(order[i], c.status === "flag" ? "flag" : "ok", c.text);
    }
    typing.remove();

    track(3); renderResult(r, false);
    await wait(300);
    if (r.level === "high") {
      track(4); startAlarm();
      await wait(900);
      track(5); familyAlert(r);
    } else { track(3); }

    saveHistory(text, r);
    $("actions").hidden = false;
    $("stop").hidden = r.level !== "high";
    $("report").hidden = r.level === "low";
    running = false; this.disabled = false;
  });

  $("report").addEventListener("click", function () {
    if (!last) return;
    var keys = last.reportKeys.length ? last.reportKeys : ["message"];
    reportRemote(keys);
    toast("Reported. Others who get this message will now be warned.");
    this.hidden = true;
  });

  $("reset").addEventListener("click", function () {
    stopAlarm(); if (window.speechSynthesis) speechSynthesis.cancel(); track(0); last = null; resultEl = null;
    chat.innerHTML = '<div class="msg-in">Paste any message, link or offer you\'re unsure about. Satark will tell you if it\'s a scam, and why.</div>';
    document.querySelectorAll(".check").forEach(function (li) { setCheck(li.dataset.k, "", "Waiting"); });
    $("notif").classList.remove("show"); $("notif-empty").hidden = false; $("actions").hidden = true;
    msg.focus();
  });
  /* ---------- Recent checks (kept only in this browser) ---------- */
  var HKEY = "satark_history";
  function loadHistory() { try { return JSON.parse(localStorage.getItem(HKEY) || "[]") || []; } catch (e) { return []; } }
  function storeHistory(h) { try { localStorage.setItem(HKEY, JSON.stringify(h)); } catch (e) {} }
  var memHist = null;
  function getHist() { if (memHist === null) memHist = loadHistory(); return memHist; }
  function saveHistory(text, r) {
    var h = getHist();
    h.unshift({ text: text.slice(0, 600), score: r.score, level: r.level });
    memHist = h.slice(0, 8); storeHistory(memHist); renderHistory();
  }
  function renderHistory() {
    var h = getHist(), el = $("hist");
    el.innerHTML = h.length ? h.map(function (x, i) {
      return '<li data-i="' + i + '" tabindex="0" title="Tap to check again"><span class="dot ' + x.level + '"></span><span class="tx">' + esc(x.text) + '</span><span class="sc">' + x.score + "</span></li>";
    }).join("") : '<p class="hist-empty">Nothing yet. Your checks will show up here.</p>';
    $("hist-clear").hidden = !h.length;
  }
  function loadFromHistory(li) {
    if (!li) return; var x = getHist()[+li.dataset.i]; if (!x) return;
    msg.value = x.text; samplesEl.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
    msg.scrollIntoView({ behavior: "smooth", block: "center" }); toast("Message loaded. Tap Check with Satark.");
  }
  $("hist").addEventListener("click", function (e) { loadFromHistory(e.target.closest("li")); });
  $("hist").addEventListener("keydown", function (e) { if (e.key === "Enter") loadFromHistory(e.target.closest("li")); });
  $("hist-clear").addEventListener("click", function () { memHist = []; storeHistory([]); renderHistory(); });
  renderHistory();

  /* ---------- Read aloud + copy warning ---------- */
  function summary() {
    if (!last) return "";
    var head = { high: "Satark warning: HIGH risk, likely a scam. Do not pay.", med: "Satark warning: this looks suspicious. Verify before you pay.", low: "Satark check: no major red flags found." };
    var bnHead = { high: "সতর্কতা: উচ্চ ঝুঁকি, সম্ভবত প্রতারণা। টাকা দেবেন না।", med: "সতর্কতা: সন্দেহজনক। টাকা দেওয়ার আগে যাচাই করুন।", low: "Satark: বড় কোনো সন্দেহজনক লক্ষণ পাওয়া যায়নি।" };
    var parts = [(lang === "bn" ? bnHead : head)[last.level]];
    last.reasons.forEach(function (x) { parts.push(x[lang]); });
    return parts.join(" ");
  }
  var speaking = false;
  $("speak").addEventListener("click", function () {
    if (!("speechSynthesis" in window)) { toast("Read aloud isn't supported on this browser."); return; }
    if (speaking) { speechSynthesis.cancel(); speaking = false; this.textContent = "Read aloud"; return; }
    var u = new SpeechSynthesisUtterance(summary()), btn = this;
    u.lang = lang === "bn" ? "bn-IN" : "en-IN"; u.rate = 0.9;
    u.onend = u.onerror = function () { speaking = false; btn.textContent = "Read aloud"; };
    speaking = true; btn.textContent = "Stop reading"; speechSynthesis.speak(u);
  });
  $("copy").addEventListener("click", function () {
    var t = summary() + (last && last.level !== "low" ? "\nCyber crime helpline: 1930" : "");
    function ok() { toast("Warning copied. Paste it into WhatsApp to warn others."); }
    function fallback() { var a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (e) { toast("Couldn't copy."); } a.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fallback); else fallback();
  });
  /* ---------- Panic mode ---------- */
  var PF = [["Says they are police, CBI, customs or a bank officer", 1], ["Says “digital arrest” or keeps me on a video call", 3], ["Tells me to keep this secret or not tell my family", 3], ["Asks me to move money to a “safe” or “verification” account", 3], ["Asks for an OTP, PIN, card details, screen share or app install", 3], ["Threatens arrest or a blocked account within hours", 2], ["Says a relative is in an accident or jail and needs money now", 2], ["Wants gift cards, crypto or cash handed to someone", 2]];
  var pl = $("pl"), pAlarm = false;
  pl.innerHTML = PF.map(function (f, i) { return '<li><label><input type="checkbox" data-i="' + i + '"><span>' + f[0] + "</span></label></li>"; }).join("");
  pl.addEventListener("change", function () {
    var s = 0, n = 0;
    pl.querySelectorAll("input").forEach(function (c) { c.parentNode.classList.toggle("on", c.checked); if (c.checked) { s += PF[+c.dataset.i][1]; n++; } });
    var st = $("pstate"), hang = s >= 3 || n >= 2, warn = !hang && n === 1;
    st.className = "pstate" + (hang ? " high" : warn ? " med" : "");
    st.textContent = hang ? "Danger: this matches a known scam call." : warn ? "Be careful. Keep listening, and don't share or pay anything." : "Nothing ticked yet.";
    $("hangup").classList.toggle("show", hang); $("p-idle").hidden = hang;
    if (hang && !pAlarm) { pAlarm = true; try { startAlarm(); } catch (e) {} try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {} $("hangup-wrap").scrollIntoView({ behavior: "smooth", block: "nearest" }); }
    if (!hang) { pAlarm = false; try { stopAlarm(); } catch (e) {} }
  });
  $("p-stop").addEventListener("click", function () { try { stopAlarm(); } catch (e) {} });
  function cp(t, m) {
    function ok() { toast(m); }
    function fb() { var a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (e) { toast("Couldn't copy."); } a.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fb); else fb();
  }
  $("p-copy").addEventListener("click", function () { cp("I think a scammer is calling me right now. Please call me. I am NOT sending any money. (Sent from Satark)", "Copied. Paste it to a family member."); });

  /* ---------- Family safe-word ---------- */
  var SKEY = "satark_safeword", swHash = null, WEAK = ["1234", "12345", "password", "family", "papa", "mummy", "maa", "baba", "love", "india"];
  try { swHash = localStorage.getItem(SKEY); } catch (e) {}
  function norm(s) { return s.trim().toLowerCase().replace(/\s+/g, " "); }
  function sha(s) {
    if (window.crypto && crypto.subtle && window.TextEncoder) return crypto.subtle.digest("SHA-256", new TextEncoder().encode("satark:" + s)).then(function (b) { return Array.from(new Uint8Array(b)).map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); });
    return Promise.resolve("p:" + s);
  }
  function swStatus() { $("sw-status").textContent = swHash ? "A safe-word is set on this device." : "No safe-word yet."; $("sw-clear").hidden = !swHash; }
  swStatus();
  $("sw-save").addEventListener("click", function () {
    var v = norm($("sw-set").value);
    if (v.length < 4) { toast("Use at least 4 characters."); return; }
    if (WEAK.indexOf(v) !== -1) { toast("Too easy to guess. Pick something unusual."); return; }
    sha(v).then(function (h) { swHash = h; try { localStorage.setItem(SKEY, h); } catch (e) {} $("sw-set").value = ""; swStatus(); toast("Safe-word saved. Tell your family in person."); });
  });
  $("sw-clear").addEventListener("click", function () { swHash = null; try { localStorage.removeItem(SKEY); } catch (e) {} $("sw-verdict").className = "verdict"; swStatus(); });
  $("sw-check").addEventListener("click", function () {
    var v = norm($("sw-try").value), box = $("sw-verdict");
    if (!swHash) { toast("Set a safe-word first."); return; }
    if (!v) { toast("Type the word the caller said."); return; }
    sha(v).then(function (h) {
      var ok = h === swHash;
      box.className = "verdict show " + (ok ? "ok" : "bad");
      box.innerHTML = ok ? "<b>Word matches.</b> Still hang up and call them back on the number saved in your phone before you send anything."
        : "<b>Wrong word. Treat this as a scam or a cloned voice.</b> Hang up, call your relative on their saved number, and do not send money. Helpline: <a href=\"tel:1930\"><b>1930</b></a>.";
      if (!ok) { try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {} }
    });
  });
  $("sw-share").addEventListener("click", function () { cp("Family safe-word rule: if anyone calls or messages saying they're one of us and need money or help urgently, ask for our safe-word first. No word, no money. Then call back on their saved number. Helpline for scams: 1930.", "Copied. Share it, but tell the word itself in person."); });
  /* ---------- Roadmap previews ---------- */
  var VT = { high: "High risk, likely a scam", med: "Suspicious, verify first", low: "Looks OK" };
  $("wa-send").addEventListener("click", function () {
    var t = $("wa-in").value.trim(), o = $("wa-out");
    if (!t) { toast("Paste a message to forward."); return; }
    var r = analyze(t), why = r.reasons.slice(0, 3).map(function (x) { return "• " + x.en; }).join("\n");
    o.textContent = "Satark: " + VT[r.level] + " (" + r.score + "/100)" + (why ? "\n" + why : "") + (r.level === "high" ? "\nDon't pay. Call 1930 if you already did." : "");
    o.className = "wa-bubble show";
  });

  var SMSDEMO = ["Dear customer, your bank account will be blocked today. Update your KYC now at http://bank-kyc-update.in and share the OTP.",
    "Part-time job! Earn ₹3,000 daily just by liking YouTube videos. Pay ₹999 processing fee to start. Join now: t.me/earnfast_tasks",
    "Hey, are we still meeting at 5? Ma says dinner is at 9.",
    "Your order has shipped and will arrive tomorrow."];
  $("sms-allow").addEventListener("click", function () {
    var ul = $("sms-list");
    ul.innerHTML = SMSDEMO.map(function (t) {
      var r = analyze(t);
      return '<li><span class="dot ' + r.level + '"></span><span><b>' + VT[r.level] + " · " + r.score + "/100</b>" + esc(t.length > 110 ? t.slice(0, 110) + "…" : t) + "</span></li>";
    }).join("");
    ul.hidden = false; $("sms-off").hidden = false; this.hidden = true; toast("Permission granted (demo). Scanned 4 sample SMS.");
  });
  $("sms-off").addEventListener("click", function () { $("sms-list").hidden = true; this.hidden = true; $("sms-allow").hidden = false; toast("Permission revoked. Satark no longer scans SMS."); });

  function upiShow(id, amt, paid) {
    var n = COMMUNITY[id], o = $("up-out"), a = "₹" + Number(amt).toLocaleString("en-IN");
    if (n && !paid) {
      o.innerHTML = '<div class="warnbox"><b>Wait. This UPI ID was reported ' + n + " times.</b><span>Paying " + a + " to " + esc(id) + ' could be a scam. We suggest you cancel.</span><div class="actions" style="justify-content:flex-start"><button class="btn btn-red" type="button" data-a="cancel">Cancel payment</button><button class="btn btn-ghost" type="button" data-a="go">Pay anyway</button></div></div>';
      try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {}
    } else if (paid === "cancel") { o.innerHTML = '<div class="okbox">Payment cancelled. Your money is safe.</div>'; }
    else { o.innerHTML = '<div class="okbox">' + (n ? "Payment of " + a + " sent (demo). If this was a scam, call 1930 now." : "No reports found for " + esc(id) + ". Payment of " + a + " would go through (demo).") + "</div>"; }
  }
  $("up-pay").addEventListener("click", function () {
    var id = $("up-id").value.trim().toLowerCase(), amt = +$("up-amt").value;
    if (id.indexOf("@") < 1) { toast("Enter a UPI ID like name@bank."); return; }
    if (!(amt > 0)) { toast("Enter an amount."); return; }
    lookupRemote(id).then(function () { upiShow(id, amt); });
  });
  $("up-out").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    upiShow($("up-id").value.trim().toLowerCase(), +$("up-amt").value, b.dataset.a);
  });
  /* ---------- Batch check ---------- */
  var BMAX = 30, bRes = [];
  function splitMsgs(t, perLine) {
    var parts = perLine ? t.split(/\r?\n/) : t.split(/\r?\n\s*\r?\n|^\s*-{3,}\s*$/m);
    return parts.map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 0; });
  }
  function bCount() {
    var n = splitMsgs($("b-in").value, $("b-line").checked).length;
    $("b-count").textContent = n ? (n > BMAX ? n + " messages found. Only the first " + BMAX + " will be checked." : n + (n === 1 ? " message found." : " messages found.")) : "No messages yet.";
  }
  $("b-in").addEventListener("input", bCount);
  $("b-line").addEventListener("change", bCount);
  $("b-sample").addEventListener("click", function () { $("b-in").value = SAMPLES.map(function (s) { return s.text; }).join("\n\n"); bCount(); });
  $("b-clear").addEventListener("click", function () { $("b-in").value = ""; bRes = []; $("b-sum").innerHTML = ""; $("b-list").innerHTML = ""; $("b-csv").hidden = true; bCount(); });
  $("b-file").addEventListener("change", function () {
    var f = this.files[0]; if (!f) return;
    if (f.size > 500000) { toast("File too large (max 500 KB)."); this.value = ""; return; }
    if (/\.csv$/i.test(f.name)) $("b-line").checked = true;
    var rd = new FileReader(); rd.onload = function () { $("b-in").value = String(rd.result); bCount(); }; rd.readAsText(f); this.value = "";
  });
  $("b-run").addEventListener("click", function () {
    if (!$("b-consent").checked) { toast("Please tick the consent box first."); $("b-consent").focus(); return; }
    var msgs = splitMsgs($("b-in").value, $("b-line").checked);
    if (!msgs.length) { toast("Paste some messages first."); return; }
    if (msgs.length > BMAX) { msgs = msgs.slice(0, BMAX); toast("Checking the first " + BMAX + " messages."); }
    var btn = this; btn.disabled = true; btn.textContent = "Checking…";
    api("/api/analyze-batch", { method: "POST", headers: JSONH, body: JSON.stringify({ messages: msgs }) })
      .then(function (d) { if (!d.results || d.results.length !== msgs.length) throw new Error("bad"); return d.results; })
      .catch(function () { toast("Server not reachable. Using offline demo checks."); return msgs.map(function (t) { return analyze(t); }); })
      .then(function (res) { bRes = res.map(function (r, i) { return { t: msgs[i], r: r }; }); renderBatch(); btn.disabled = false; btn.textContent = "Check all"; });
  });
  function renderBatch() {
    var order = { high: 0, med: 1, low: 2 }, cnt = { high: 0, med: 0, low: 0 };
    bRes.forEach(function (x) { cnt[x.r.level]++; });
    $("b-sum").innerHTML = '<span class="high">' + cnt.high + ' likely scam</span><span class="med">' + cnt.med + ' suspicious</span><span class="low">' + cnt.low + " look OK</span>";
    var sorted = bRes.slice().sort(function (a, b) { return order[a.r.level] - order[b.r.level] || b.r.score - a.r.score; });
    $("b-list").innerHTML = sorted.map(function (x) {
      var why = x.r.reasons.length ? "<ul>" + x.r.reasons.map(function (y) { return "<li>" + esc(y[lang] || y.en) + "</li>"; }).join("") + "</ul>" : "<ul><li>No red flags found.</li></ul>";
      return "<li><details" + (x.r.level === "high" ? " open" : "") + '><summary><span class="dot ' + x.r.level + '"></span><span class="tx">' + esc(x.t) + '</span><span class="sc">' + x.r.score + '</span></summary><p class="full">' + esc(x.t) + "</p>" + why + "</details></li>";
    }).join("");
    $("b-csv").hidden = !bRes.length;
  }
  $("b-csv").addEventListener("click", function () {
    function q(s) { s = String(s); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }
    var rows = ["level,score,message,reasons"].concat(bRes.map(function (x) { return [x.r.level, x.r.score, q(x.t), q(x.r.reasons.map(function (y) { return y.en; }).join(" | "))].join(","); }));
    try {
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" })); a.download = "satark-results.csv"; document.body.appendChild(a); a.click(); a.remove();
    } catch (e) { toast("Download isn't available here."); }
  });
})();
