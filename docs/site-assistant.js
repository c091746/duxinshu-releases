/* 《讀欣樹 DuXinShu Reader》官網純匿名流量統計 ＆ 雙引擎無縫 AI 客服小幫手（零 Cookie · 零個資收集） */
(function () {
  "use strict";

  var API_BASE = "https://duxinshu-license.duxinshu.workers.dev";
  var SUPPORT_EMAIL = "kashiwaforyt@gmail.com";

  // 手機橫向捲動頂部導覽列：載入子專頁或切換窄螢幕時，自動將目前作用中分頁置中顯示
  function centerActiveMobileNavPill() {
    try {
      var nav = document.querySelector(".nav-links");
      var active = nav && nav.querySelector(".nav-pill.active");
      if (!nav || !active || nav.scrollWidth <= nav.clientWidth + 4) return;
      var navRect = nav.getBoundingClientRect();
      var actRect = active.getBoundingClientRect();
      var delta = (actRect.left - navRect.left) - (navRect.width - actRect.width) / 2;
      nav.scrollLeft = Math.max(0, nav.scrollLeft + delta);
    } catch (_) {}
  }

  function scheduleCenterActiveNav() {
    centerActiveMobileNavPill();
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(centerActiveMobileNavPill);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleCenterActiveNav);
  } else {
    scheduleCenterActiveNav();
  }
  window.addEventListener("load", scheduleCenterActiveNav);
  try {
    var mqNav = window.matchMedia && window.matchMedia("(max-width: 740px)");
    if (mqNav && mqNav.addEventListener) {
      mqNav.addEventListener("change", function (e) {
        if (e.matches) scheduleCenterActiveNav();
      });
    }
  } catch (_) {}

  // Google Play 商店版 App 內外連模式（?source=play）：完全停用客服懸浮鈕與開發者伺服器匿名統計，確保零外部導流與零伺服器連線
  try {
    var _params = new URLSearchParams(window.location.search || "");
    if (
      (_params.get("source") || "").toLowerCase() === "play" ||
      document.documentElement.classList.contains("play-source")
    ) {
      return;
    }
  } catch (_) {}

  var DEFAULT_SUGGESTIONS = [
    "💻 電腦如何一次傳幾百本書到 Google Drive？",
    "📱 手機買斷後，電子紙閱讀器怎麼免費連動？",
    "📜 怎麼切換繁體直排與調整簡轉繁？",
    "✏️ 如何批次修改整套書名、集數並同步改雲端檔名？",
    "📓 怎麼開啟邊讀邊寫雙開筆記與記憶遮罩膠帶？",
    "🖥️ 電子紙無殘影模式與九宮格單手翻頁在哪設定？"
  ];

  function detectCurrentPageKey() {
    var path = (window.location.pathname || "").toLowerCase();
    if (path.indexOf("web-reader") !== -1) return "web_reader";
    if (path.indexOf("drive-uploader") !== -1) return "workbench";
    if (path.indexOf("reading-eink") !== -1) return "reading";
    if (path.indexOf("notes-studio") !== -1) return "notes";
    if (path.indexOf("cloud-companion") !== -1) return "cloud";
    if (path.indexOf("privacy-policy") !== -1) return "privacy";
    if (path.indexOf("terms") !== -1) return "terms";
    return "home";
  }

  function extractSafeReferrerHost() {
    if (!document.referrer) return "";
    try {
      return new URL(document.referrer).hostname || "";
    } catch (_) {
      return "";
    }
  }

  function trackEvent(eventName, extra) {
    try {
      var payload = { event: eventName };
      if (extra && typeof extra === "object") {
        for (var k in extra) {
          if (Object.prototype.hasOwnProperty.call(extra, k)) {
            payload[k] = extra[k];
          }
        }
      }
      var bodyStr = JSON.stringify(payload);
      var endpoint = API_BASE + "/api/v1/telemetry/collect";
      if (navigator.sendBeacon) {
        var blob = new Blob([bodyStr], { type: "text/plain;charset=UTF-8" });
        if (navigator.sendBeacon(endpoint, blob)) return;
      }
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: bodyStr,
        keepalive: true
      }).catch(function () {});
    } catch (_) {}
  }

  window.dxsTrackEvent = trackEvent;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInlineTokens(str) {
    var safe = escapeHtml(str);
    safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/`([^`]+)`/g, "<code>$1</code>");
    safe = safe.replace(/【([^】]+)】/g, '<code class="path-chip">$1</code>');
    return safe;
  }

  function formatAnswerHtml(text) {
    var lines = String(text || "").split(/\r?\n/);
    var out = [];
    var inList = false;
    for (var i = 0; i < lines.length; i++) {
      var raw = lines[i].trim();
      if (!raw) {
        if (inList) {
          out.push("</div>");
          inList = false;
        }
        out.push('<div style="height:6px;"></div>');
        continue;
      }
      var bulletMatch = raw.match(/^([・•\-*]|\d+\.)\s*(.+)$/);
      if (bulletMatch) {
        if (!inList) {
          out.push('<div class="dxs-ai-point-group">');
          inList = true;
        }
        var marker = /^\d+\.$/.test(bulletMatch[1]) ? bulletMatch[1].replace(".", "") : "▸";
        out.push(
          '<div class="dxs-ai-point-row">' +
            '<span class="dxs-ai-point-marker">' + escapeHtml(marker) + "</span>" +
            '<div class="dxs-ai-point-body">' + formatInlineTokens(bulletMatch[2]) + "</div>" +
          "</div>"
        );
      } else {
        if (inList) {
          out.push("</div>");
          inList = false;
        }
        out.push('<div style="margin:3px 0;">' + formatInlineTokens(raw) + "</div>");
      }
    }
    if (inList) out.push("</div>");
    return out.join("");
  }

  function ensureFallbackStyles() {
    if (document.querySelector('link[href*="site.css"]')) return;
    var style = document.createElement("style");
    style.textContent =
      ".path-chip{background:#FFF;border:1px solid #C6DCD0;color:#174B31;padding:1px 5px;border-radius:5px;font-size:0.81rem;font-weight:700;}" +
      ".dxs-ai-fab{position:fixed;right:20px;bottom:20px;z-index:90;display:inline-flex;align-items:center;gap:7px;background:#1E5E3F;color:#FFF;border:none;border-radius:999px;padding:11px 18px;font-size:0.92rem;font-weight:700;cursor:pointer;box-shadow:0 8px 26px rgba(20,55,35,0.28);}" +
      ".dxs-ai-panel{position:fixed;right:20px;bottom:76px;z-index:95;width:385px;max-width:calc(100vw - 24px);height:530px;max-height:calc(100vh - 104px);background:#FFF;border:1.5px solid #C8DDD0;border-radius:18px;box-shadow:0 16px 46px rgba(18,42,28,0.22);display:none;flex-direction:column;overflow:hidden;}" +
      ".dxs-ai-panel.open{display:flex;}" +
      ".dxs-ai-header{background:#1E5E3F;color:#FFF;padding:13px 16px;display:flex;align-items:center;justify-content:space-between;}" +
      ".dxs-ai-header-title{font-size:0.95rem;font-weight:800;}" +
      ".dxs-ai-header-sub{font-size:0.75rem;opacity:0.86;}" +
      ".dxs-ai-close{background:rgba(255,255,255,0.18);color:#FFF;border:none;width:28px;height:28px;border-radius:999px;cursor:pointer;}" +
      ".dxs-ai-messages{flex:1;overflow-y:auto;padding:14px;background:#F5F9F6;display:flex;flex-direction:column;gap:10px;}" +
      ".dxs-ai-bubble{max-width:90%;padding:10px 13px;border-radius:13px;font-size:0.86rem;line-height:1.6;}" +
      ".dxs-ai-bubble.bot{align-self:flex-start;background:#FFF;border:1px solid #D5E4DA;color:#1F2D24;}" +
      ".dxs-ai-bubble.user{align-self:flex-end;background:#1E5E3F;color:#FFF;}" +
      ".dxs-ai-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;}" +
      ".dxs-ai-chip{background:#EDF5F0;border:1px solid #C6DCD0;color:#184B32;border-radius:999px;padding:5px 10px;font-size:0.78rem;font-weight:600;cursor:pointer;text-align:left;}" +
      ".dxs-ai-link-btn{display:inline-block;margin-top:8px;padding:5px 10px;background:#F1F8F4;border:1px solid #BBD5C6;border-radius:8px;color:#185235;font-size:0.8rem;font-weight:700;text-decoration:none;}" +
      ".dxs-ai-foot-tools{margin-top:7px;padding-top:6px;border-top:1px dashed #E2ECE5;display:flex;justify-content:flex-end;}" +
      ".dxs-ai-escalate-trigger{background:none;border:none;color:#9A4E0D;font-size:0.77rem;font-weight:700;cursor:pointer;text-decoration:underline;}" +
      ".dxs-ai-escalate-card{background:#FFF9F2;border:1.5px solid #EDC9A7;border-radius:12px;padding:11px 12px;font-size:0.81rem;}" +
      ".dxs-ai-escalate-card input{width:100%;box-sizing:border-box;padding:7px 9px;margin:6px 0 8px 0;border:1px solid #D9C3AE;border-radius:7px;}" +
      ".dxs-ai-input-bar{padding:10px 12px;background:#FFF;border-top:1px solid #DCE7DF;display:flex;gap:8px;}" +
      ".dxs-ai-input-bar input{flex:1;padding:9px 12px;border:1.5px solid #C6D8CE;border-radius:10px;font-size:0.88rem;}" +
      ".dxs-ai-input-bar button{padding:9px 15px;background:#1E5E3F;color:#FFF;border:none;border-radius:10px;font-weight:700;cursor:pointer;}";
    document.head.appendChild(style);
  }

  function initAssistantWidget() {
    ensureFallbackStyles();

    var chatHistory = [];
    var isBusy = false;
    var openedOnce = false;

    var fab = document.createElement("button");
    fab.type = "button";
    fab.className = "dxs-ai-fab";
    fab.setAttribute("aria-label", "開啟讀欣樹 AI 客服小幫手");
    fab.innerHTML = "<span>💬</span><span>AI 客服小幫手</span>";

    var panel = document.createElement("section");
    panel.className = "dxs-ai-panel";
    panel.setAttribute("aria-label", "讀欣樹 AI 客服對話視窗");
    panel.innerHTML =
      '<div class="dxs-ai-header">' +
        "<div>" +
          '<div class="dxs-ai-header-title">🌳 讀欣樹 AI 客服小幫手</div>' +
          '<div class="dxs-ai-header-sub">官方操作路徑即時解答 · 未解決可一鍵轉客服信箱</div>' +
        "</div>" +
        '<button type="button" class="dxs-ai-close" title="收合視窗">✕</button>' +
      "</div>" +
      '<div class="dxs-ai-messages" id="dxsAiMsgList"></div>' +
      '<form class="dxs-ai-input-bar" id="dxsAiForm">' +
        '<input type="text" id="dxsAiInput" placeholder="請用自然語言輸入功能或問題…" maxlength="300" autocomplete="off" />' +
        '<button type="submit" id="dxsAiSendBtn">送出</button>' +
      "</form>";

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    var msgList = panel.querySelector("#dxsAiMsgList");
    var form = panel.querySelector("#dxsAiForm");
    var input = panel.querySelector("#dxsAiInput");
    var sendBtn = panel.querySelector("#dxsAiSendBtn");
    var closeBtn = panel.querySelector(".dxs-ai-close");

    function scrollToBottom() {
      msgList.scrollTop = msgList.scrollHeight;
    }

    function openEscalationCard(questionContext) {
      var existing = msgList.querySelector(".dxs-ai-escalate-card.active-card");
      if (existing) existing.remove();

      var recentQuestions = chatHistory
        .filter(function (m) { return m.role === "user"; })
        .slice(-3)
        .map(function (m, idx) { return (idx + 1) + ". " + m.content; })
        .join("\n");
      if (!recentQuestions && questionContext) {
        recentQuestions = "1. " + questionContext;
      }

      var card = document.createElement("div");
      card.className = "dxs-ai-escalate-card active-card";
      card.innerHTML =
        '<div style="font-weight:800;color:#8C480B;margin-bottom:4px;">✉️ 轉接《讀欣樹》真人客服信箱</div>' +
        '<div style="color:#4E3C2B;">已自動為您整理好剛剛的提問摘要，選填裝置資訊後即可一鍵寄信至 <code>' + SUPPORT_EMAIL + "</code>：</div>" +
        '<input type="text" class="esc-device-input" placeholder="選填：裝置型號 或 8 碼裝置碼／訂單編號（如 K7M9-P4X2）" maxlength="100" />' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
          '<button type="button" class="dxs-ai-chip esc-mailto-btn" style="background:#1E5E3F;color:#FFF;border-color:#1E5E3F;">📧 開啟信箱寄出（自動帶入摘要）</button>' +
          '<button type="button" class="dxs-ai-chip esc-copy-btn" style="background:#FFF;border-color:#C9A889;color:#7A3E08;">📋 複製客服信內容與信箱</button>' +
        "</div>" +
        '<div class="esc-feedback" style="display:none;margin-top:6px;font-weight:700;color:#175736;"></div>';

      msgList.appendChild(card);
      scrollToBottom();

      function buildMailStrings() {
        var devInfo = card.querySelector(".esc-device-input").value.trim() || "（未填寫）";
        var subject = "【讀欣樹客服詢問】讀者功能／授權協助";
        var body =
          "黃欣開發者您好：\n\n" +
          "我在官網詢問以下問題仍需真人客服協助：\n" +
          (recentQuestions || "（請在此補充您的問題描述）") + "\n\n" +
          "・裝置型號／8 碼裝置識別碼／訂單編號：" + devInfo + "\n" +
          "・來源頁面：" + window.location.href + "\n\n" +
          "謝謝協助！";
        return { subject: subject, body: body };
      }

      card.querySelector(".esc-mailto-btn").addEventListener("click", function () {
        var mail = buildMailStrings();
        trackEvent("ai_escalate");
        window.location.href =
          "mailto:" + SUPPORT_EMAIL +
          "?subject=" + encodeURIComponent(mail.subject) +
          "&body=" + encodeURIComponent(mail.body);
      });

      card.querySelector(".esc-copy-btn").addEventListener("click", function () {
        var mail = buildMailStrings();
        var fullCopy = "收件信箱：" + SUPPORT_EMAIL + "\n信件主旨：" + mail.subject + "\n\n" + mail.body;
        trackEvent("ai_escalate");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(fullCopy).then(function () {
            var fb = card.querySelector(".esc-feedback");
            fb.style.display = "block";
            fb.textContent = "✓ 已複製信箱與問題摘要！可直接開啟您的信箱貼上寄至 " + SUPPORT_EMAIL;
          });
        }
      });
    }

    function appendWelcomeMessage() {
      var wrap = document.createElement("div");
      wrap.className = "dxs-ai-bubble bot";
      wrap.innerHTML =
        "您好！我是《讀欣樹》AI 客服小幫手 🌱<br />" +
        "您可以直接用自然語言問我任何<strong>功能開關路徑、電腦大量傳書、買斷與電子紙跨機連動</strong>等問題（若無法解決亦可一鍵轉寄真人客服）：";

      var chipsWrap = document.createElement("div");
      chipsWrap.className = "dxs-ai-chips";
      DEFAULT_SUGGESTIONS.forEach(function (q) {
        var chip = document.createElement("button");
        chip.type = "button";
        chip.className = "dxs-ai-chip";
        chip.textContent = q;
        chip.addEventListener("click", function () {
          askQuestion(q);
        });
        chipsWrap.appendChild(chip);
      });

      msgList.appendChild(wrap);
      msgList.appendChild(chipsWrap);
    }

    async function askQuestion(rawQ) {
      var q = String(rawQ || "").trim();
      if (!q || isBusy) return;

      isBusy = true;
      sendBtn.disabled = true;
      input.value = "";

      var userBubble = document.createElement("div");
      userBubble.className = "dxs-ai-bubble user";
      userBubble.textContent = q;
      msgList.appendChild(userBubble);

      var loadingBubble = document.createElement("div");
      loadingBubble.className = "dxs-ai-bubble bot";
      loadingBubble.textContent = "正在為您查詢官方操作路徑…";
      msgList.appendChild(loadingBubble);
      scrollToBottom();

      try {
        var resp = await fetch(API_BASE + "/api/v1/support/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: q,
            history: chatHistory.slice(-4)
          })
        });
        var data = await resp.json();
        if (!resp.ok || !data.ok) {
          loadingBubble.innerHTML =
            escapeHtml(data.error || "目前連線稍忙，請稍後再試或直接轉寄真人客服信箱。") +
            '<div class="dxs-ai-foot-tools"><button type="button" class="dxs-ai-escalate-trigger">✉️ 轉寄真人客服信箱</button></div>';
          loadingBubble.querySelector(".dxs-ai-escalate-trigger").addEventListener("click", function () {
            openEscalationCard(q);
          });
          if (data.needsHumanSupport) openEscalationCard(q);
        } else {
          chatHistory.push({ role: "user", content: q });
          chatHistory.push({ role: "assistant", content: data.answer });

          var linkHtml = "";
          if (data.relatedLink && data.relatedLink.url) {
            linkHtml =
              '<div><a class="dxs-ai-link-btn" href="' +
              escapeHtml(data.relatedLink.url) +
              '">' +
              escapeHtml(data.relatedLink.title || "查看對應圖文教學 →") +
              "</a></div>";
          }

          loadingBubble.innerHTML =
            "<div>" + formatAnswerHtml(data.answer) + "</div>" +
            linkHtml +
            '<div class="dxs-ai-foot-tools"><button type="button" class="dxs-ai-escalate-trigger">✉️ 沒解決問題？轉真人客服信箱</button></div>';

          loadingBubble.querySelector(".dxs-ai-escalate-trigger").addEventListener("click", function () {
            openEscalationCard(q);
          });

          if (data.needsHumanSupport) {
            openEscalationCard(q);
          }
        }
      } catch (_) {
        loadingBubble.innerHTML =
          "網路連線暫時異常，您可以稍後再試，或點擊下方一鍵轉寄真人客服信箱（<code>" + SUPPORT_EMAIL + "</code>）：" +
          '<div class="dxs-ai-foot-tools"><button type="button" class="dxs-ai-escalate-trigger">✉️ 轉寄真人客服信箱</button></div>';
        loadingBubble.querySelector(".dxs-ai-escalate-trigger").addEventListener("click", function () {
          openEscalationCard(q);
        });
      } finally {
        isBusy = false;
        sendBtn.disabled = false;
        scrollToBottom();
      }
    }

    fab.addEventListener("click", function () {
      var willOpen = !panel.classList.contains("open");
      if (willOpen) {
        panel.classList.add("open");
        if (!openedOnce) {
          openedOnce = true;
          appendWelcomeMessage();
          trackEvent("ai_open");
        }
        setTimeout(function () { input.focus(); }, 60);
      } else {
        panel.classList.remove("open");
      }
    });

    closeBtn.addEventListener("click", function () {
      panel.classList.remove("open");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      askQuestion(input.value);
    });
  }

  function hookApkDownloadLinks() {
    var links = document.querySelectorAll('a[href*="DuXinShu-EInk"]');
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener("click", function () {
        trackEvent("apk_download");
      });
    }
  }

  function boot() {
    trackEvent("pageview", {
      page: detectCurrentPageKey(),
      ref: extractSafeReferrerHost()
    });
    hookApkDownloadLinks();
    initAssistantWidget();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
