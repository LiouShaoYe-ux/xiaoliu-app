/* 小刘电子站点统计：访问量 / 下载量 / 访客信息
   纯前端，无需后端。数据由 abacus 免费计数服务保存。 */
(function () {
  var NS = "xiaoliudianzi";
  var API = "https://abacus.jasoncameron.dev";

  var CSS = ''
    + '.xl-stats{background:#fff;border:1px solid #E4EAE6;border-radius:18px;padding:20px 22px;margin-top:22px;}'
    + '.xl-stats h3{font-size:16px;font-weight:800;color:#1F2933;margin:0 0 4px;}'
    + '.xl-stats .xl-sub{font-size:12.5px;color:#6B7A8D;margin-bottom:14px;}'
    + '.xl-nums{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:16px;}'
    + '.xl-num{flex:1;min-width:110px;background:#F1F8F2;border:1px solid #DDEDDF;border-radius:14px;padding:12px 14px;}'
    + '.xl-num b{display:block;font-size:22px;color:#2E7D32;line-height:1.2;font-variant-numeric:tabular-nums;}'
    + '.xl-num span{font-size:12px;color:#6B7A8D;}'
    + '.xl-kv{display:grid;grid-template-columns:88px 1fr;gap:8px 12px;font-size:13px;}'
    + '.xl-kv dt{color:#6B7A8D;}'
    + '.xl-kv dd{color:#1F2933;word-break:break-all;}'
    + '.xl-tip{margin-top:12px;font-size:11.5px;color:#9AA8B5;line-height:1.7;}'
    + '.xl-dlc{display:inline-block;margin-left:8px;font-size:11.5px;color:#2E7D32;background:#F1F8F2;border-radius:8px;padding:2px 7px;vertical-align:middle;font-variant-numeric:tabular-nums;}';

  function injectCSS() {
    if (document.getElementById("xl-stats-css")) return;
    var s = document.createElement("style");
    s.id = "xl-stats-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function fkey(name) {
    name = String(name).split("/").pop().split("?")[0];
    var h = 0;
    for (var i = 0; i < name.length; i++) { h = (h * 31 + name.charCodeAt(i)) >>> 0; }
    return "f" + h.toString(36);
  }

  function hit(key) {
    try { fetch(API + "/hit/" + NS + "/" + key, { cache: "no-store" }).catch(function () {}); } catch (e) {}
  }

  function getVal(key, cb) {
    try {
      fetch(API + "/get/" + NS + "/" + key, { cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (d) { if (d && typeof d.value === "number") cb(d.value); })
        .catch(function () {});
    } catch (e) {}
  }

  /* ===== 访问量 ===== */
  function countVisit() {
    hit("site-pv");
    var dlEls0 = document.querySelectorAll('[data-xl="dl"]');
    if (dlEls0.length) getVal("site-dl", function (v) {
      Array.prototype.forEach.call(dlEls0, function (el) { el.textContent = v.toLocaleString(); });
    });
    var seen = false;
    try { seen = !!localStorage.getItem("xl_visitor"); } catch (e) {}
    if (!seen) { hit("site-uv"); try { localStorage.setItem("xl_visitor", "1"); } catch (e) {} }

    var pvEls = document.querySelectorAll('[data-xl="pv"]');
    var uvEls = document.querySelectorAll('[data-xl="uv"]');
    if (pvEls.length) getVal("site-pv", function (v) {
      Array.prototype.forEach.call(pvEls, function (el) { el.textContent = v.toLocaleString(); });
    });
    if (uvEls.length) getVal("site-uv", function (v) {
      Array.prototype.forEach.call(uvEls, function (el) { el.textContent = v.toLocaleString(); });
    });
  }

  /* ===== 下载量 ===== */
  function paintDownloads() {
    var as = document.querySelectorAll('a[href*=".apk"]');
    Array.prototype.forEach.call(as, function (a) {
      if (a.getAttribute("data-xldl") === "1") return;
      a.setAttribute("data-xldl", "1");
      var href = a.getAttribute("href") || "";
      var name = href;
      try { name = decodeURIComponent(href); } catch (e) {}
      getVal(fkey(name), function (v) {
        if (v <= 0) return;
        var tag = document.createElement("span");
        tag.className = "xl-dlc";
        tag.textContent = v.toLocaleString() + " 次";
        a.parentNode.insertBefore(tag, a.nextSibling);
      });
    });
  }

  function bindDownloadClick() {
    document.addEventListener("click", function (e) {
      var el = e.target;
      while (el && el !== document.body) {
        if (el.tagName === "A" && /\.apk/i.test(el.getAttribute("href") || "")) {
          var href = el.getAttribute("href") || "";
          var name = href;
          try { name = decodeURIComponent(href); } catch (err) {}
          hit(fkey(name));
          hit("site-dl");
          return;
        }
        el = el.parentNode;
      }
    }, true);
  }

  /* ===== 访客信息 ===== */
  function parseUA(ua) {
    var os = "未知", dev = "电脑", br = "未知";
    if (/Windows NT 10/.test(ua)) os = "Windows 10/11";
    else if (/Windows NT 6\.3/.test(ua)) os = "Windows 8.1";
    else if (/Windows/.test(ua)) os = "Windows";
    else if (/Android\s([\d.]+)/.test(ua)) os = "Android " + RegExp.$1;
    else if (/iPhone OS ([\d_]+)/.test(ua)) os = "iOS " + RegExp.$1.replace(/_/g, ".");
    else if (/iPad/.test(ua)) os = "iPadOS";
    else if (/Mac OS X/.test(ua)) os = "macOS";
    else if (/Linux/.test(ua)) os = "Linux";
    else if (/HarmonyOS/.test(ua)) os = "HarmonyOS";

    if (/iPhone/.test(ua)) dev = "iPhone";
    else if (/iPad/.test(ua)) dev = "iPad";
    else if (/Android/.test(ua)) {
      var m = ua.match(/Android[^;]*;\s*([^;)]+?)(?:\s+Build|\))/);
      dev = m && m[1] ? m[1].replace(/;\s*$/, "").trim() : "Android 手机";
    } else if (/Macintosh/.test(ua)) dev = "Mac";
    else if (/Windows/.test(ua)) dev = "Windows 电脑";

    if (/MicroMessenger/i.test(ua)) br = "微信内置浏览器";
    else if (/QQ\//.test(ua) && !/MQQBrowser/.test(ua)) br = "QQ 内置浏览器";
    else if (/MQQBrowser/i.test(ua)) br = "QQ 浏览器";
    else if (/UCBrowser/i.test(ua)) br = "UC 浏览器";
    else if (/HuaweiBrowser/i.test(ua)) br = "华为浏览器";
    else if (/MiuiBrowser/i.test(ua)) br = "小米浏览器";
    else if (/Quark/i.test(ua)) br = "夸克";
    else if (/Edg\//.test(ua)) br = "Edge";
    else if (/Chrome\//.test(ua)) br = "Chrome";
    else if (/Firefox\//.test(ua)) br = "Firefox";
    else if (/Safari\//.test(ua)) br = "Safari";
    return { os: os, dev: dev, br: br };
  }

  function renderDevice() {
    var box = document.querySelector('[data-xl="device"]');
    if (!box) return;
    var ua = navigator.userAgent || "";
    var info = parseUA(ua);
    var scr = (window.screen && screen.width ? screen.width + "×" + screen.height : "未知");
    var lang = navigator.language || "未知";
    var tz = "未知";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "未知"; } catch (e) {}

    var rows = [
      ["设备", info.dev],
      ["系统", info.os],
      ["浏览器", info.br],
      ["屏幕", scr + " · 像素比 " + (window.devicePixelRatio || 1)],
      ["语言", lang],
      ["时区", tz],
      ["网络", (navigator.onLine ? "在线" : "离线") + (navigator.connection && navigator.connection.effectiveType ? " · " + navigator.connection.effectiveType : "")],
      ["来源页", document.referrer ? document.referrer : "直接访问"]
    ];

    var dl = document.createElement("dl");
    dl.className = "xl-kv";
    rows.forEach(function (r) {
      var dt = document.createElement("dt"); dt.textContent = r[0];
      var dd = document.createElement("dd"); dd.textContent = r[1];
      dl.appendChild(dt); dl.appendChild(dd);
    });
    box.appendChild(dl);

    // 粗略位置与运营商
    try {
      fetch("https://ipwho.is/", { cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (!d || d.success === false) return;
          var loc = [d.country, d.region, d.city].filter(Boolean).join(" · ");
          var isp = (d.connection && (d.connection.isp || d.connection.org)) || "";
          var extra = document.createElement("dl");
          extra.className = "xl-kv";
          extra.style.marginTop = "10px";
          [["地区", loc || "未知"], ["运营商", isp || "未知"]].forEach(function (r) {
            var dt = document.createElement("dt"); dt.textContent = r[0];
            var dd = document.createElement("dd"); dd.textContent = r[1];
            extra.appendChild(dt); extra.appendChild(dd);
          });
          box.appendChild(extra);
        })
        .catch(function () {});
    } catch (e) {}
  }

  function boot() {
    injectCSS();
    countVisit();
    paintDownloads();
    bindDownloadClick();
    renderDevice();
    // 动态渲染的版本列表晚一点再补计数
    setTimeout(paintDownloads, 1200);
    setTimeout(paintDownloads, 3000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.XLSTAT = { hit: hit, get: getVal, fkey: fkey };
})();
