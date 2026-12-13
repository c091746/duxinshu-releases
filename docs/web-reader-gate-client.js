    (function () {
      "use strict";

      var GOOGLE_PROFILES = {
        standard: {
          edition: "standard",
          clientId: "680357148101-8vc3ohc6c525duca45psue1mgq0pe30i.apps.googleusercontent.com",
          scope: "https://www.googleapis.com/auth/drive.file",
          btnLabel: "🔐 使用 Google Drive 帳號登入",
          providerLabel: "☁️ Google Drive",
          descHtml: "與《讀欣樹》Play 商店版／電子紙獨立版共用相同官方 GCP 專案與 <code>drive.file</code> 最小權限，僅讀寫專屬 <code>讀欣樹</code> 資料夾，絕不觸碰其他私人雲端檔案。",
          toggleText: "🤝 使用親友版 App？切換「親友版通道」"
        },
        friends: {
          edition: "friends",
          clientId: "12312420128-dtq2hmv9oetb3ojf2i6ih2c8rjmkpr2p.apps.googleusercontent.com",
          scope: "https://www.googleapis.com/auth/drive",
          btnLabel: "🤝 使用 Google Drive 登入（親友版書櫃）",
          providerLabel: "☁️ Google Drive（親友版書櫃）",
          descHtml: "🤝 <strong>已切換為親友版專屬通道</strong>：與手機「讀欣樹親友版」共用同一專案，可直接讀寫親友版 Google Drive <code>讀欣樹</code> 書櫃、原書檔與閱讀進度，100% 雙向即時同步！",
          toggleText: "↩️ 切回一般正式版／電子紙版通道"
        }
      };
      var DROPBOX_APP_KEY = "bpw3hvqtszx1f1j";
      var DEFAULT_ONEDRIVE_CLIENT_ID = "1ab59527-e29e-44c6-9d80-b6e9426df359";
      var ONEDRIVE_SCOPES = "Files.ReadWrite.AppFolder User.Read openid email profile offline_access";
      var ONEDRIVE_CUSTOM_CID_KEY = "dxs_wr_onedrive_custom_cid_v1";
      var DEFAULT_WORKER_BASE = "https://duxinshu-license.duxinshu.workers.dev";
      var FOLDER_MIME = "application/vnd.google-apps.folder";

      function resolveWorkerBase() {
        if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
          var qp = new URLSearchParams(location.search).get("worker");
          if (qp && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(qp)) return qp.replace(/\/+$/, "");
        }
        return DEFAULT_WORKER_BASE;
      }
      var WORKER_BASE = resolveWorkerBase();

      var googleLoginBtn = document.getElementById("googleLoginBtn");
      var googleCardDesc = document.getElementById("googleCardDesc");
      var googleFriendsPill = document.getElementById("googleFriendsPill");
      var toggleGoogleEditionBtn = document.getElementById("toggleGoogleEditionBtn");
      var googleProviderCard = document.getElementById("googleProviderCard");
      var dropboxLoginBtn = document.getElementById("dropboxLoginBtn");
      var onedriveLoginBtn = document.getElementById("onedriveLoginBtn");
      var customOneDriveClientInput = document.getElementById("customOneDriveClientInput");
      var statusBox = document.getElementById("statusBox");
      var pendingInviteBanner = document.getElementById("pendingInviteBanner");
      var quickResumeCard = document.getElementById("quickResumeCard");
      var quickResumeMeta = document.getElementById("quickResumeMeta");
      var quickResumeBtn = document.getElementById("quickResumeBtn");
      var quickResumeForgetBtn = document.getElementById("quickResumeForgetBtn");
      var rememberDeviceChk = document.getElementById("rememberDeviceChk");
      var entitleGateCard = document.getElementById("entitleGateCard");
      var entitleGateMsg = document.getElementById("entitleGateMsg");
      var gateEmailMirror = document.getElementById("gateEmailMirror");
      var gateSignOutBtn = document.getElementById("gateSignOutBtn");
      var recheckCloudProBtn = document.getElementById("recheckCloudProBtn");
      var einkBindForm = document.getElementById("einkBindForm");
      var einkDeviceInput = document.getElementById("einkDeviceInput");
      var einkCredInput = document.getElementById("einkCredInput");
      var einkBindBtn = document.getElementById("einkBindBtn");
      var inviteRedeemForm = document.getElementById("inviteRedeemForm");
      var inviteCodeInput = document.getElementById("inviteCodeInput");
      var inviteRedeemBtn = document.getElementById("inviteRedeemBtn");
      var gateContainer = document.getElementById("gateContainer");
      var readerMount = document.getElementById("readerMount");

      var LEGACY_REMEMBER_PREF_KEY = "dxs_wr_remember_device_v1";
      var REMEMBER_PREF_KEY = "dxs_wr_remember_optin_v2";
      var SESSION_STORAGE_KEY = "dxs_wr_saved_session_v1";

      var gisLoaded = false;
      var tokenClients = { standard: null, friends: null };
      var googleEdition = "standard";
      var activeAuthGoogleEdition = "standard";
      var rememberedGoogleHint = null;
      var pendingGoogleReauth = null;
      var currentSession = {
        provider: "",
        googleEdition: "standard",
        accessToken: "",
        accessExpiresAt: 0,
        refreshToken: "",
        email: "",
        displayName: "",
        entitlementLabel: "",
        workspace: null,
        alternateWorkspaces: [],
        initialLibrary: null,
        workerToken: "",
        workerExpiresAt: 0
      };

      function isRememberDeviceEnabled() {
        if (rememberDeviceChk) return Boolean(rememberDeviceChk.checked);
        try { return localStorage.getItem(REMEMBER_PREF_KEY) === "1"; } catch (_) { return false; }
      }

      function initRememberCheckbox() {
        var enabled = false;
        try {
          localStorage.removeItem(LEGACY_REMEMBER_PREF_KEY);
          var v = localStorage.getItem(REMEMBER_PREF_KEY);
          if (v === "1") enabled = true;
        } catch (_) {}
        if (!enabled) {
          try { localStorage.removeItem(SESSION_STORAGE_KEY); } catch (_) {}
        }
        if (rememberDeviceChk) {
          rememberDeviceChk.checked = enabled;
          rememberDeviceChk.addEventListener("change", function () {
            var next = Boolean(rememberDeviceChk.checked);
            try { localStorage.setItem(REMEMBER_PREF_KEY, next ? "1" : "0"); } catch (_) {}
            var existing = loadPersistedSession();
            if (existing) savePersistedSession(existing);
            if (!next) {
              try { localStorage.removeItem(SESSION_STORAGE_KEY); } catch (_) {}
            }
          });
        }
      }

      function resolveOneDriveClientId() {
        var custom = customOneDriveClientInput ? String(customOneDriveClientInput.value || "").trim() : "";
        if (!custom) {
          try { custom = String(localStorage.getItem(ONEDRIVE_CUSTOM_CID_KEY) || "").trim(); } catch (_) {}
        }
        return custom || DEFAULT_ONEDRIVE_CLIENT_ID;
      }

      if (customOneDriveClientInput) {
        try {
          var savedOdCid = localStorage.getItem(ONEDRIVE_CUSTOM_CID_KEY) || "";
          if (savedOdCid) customOneDriveClientInput.value = savedOdCid;
        } catch (_) {}
        customOneDriveClientInput.addEventListener("change", function () {
          var v = String(customOneDriveClientInput.value || "").trim();
          try {
            if (v) localStorage.setItem(ONEDRIVE_CUSTOM_CID_KEY, v);
            else localStorage.removeItem(ONEDRIVE_CUSTOM_CID_KEY);
          } catch (_) {}
        });
      }

      function savePersistedSession(sess) {
        if (!sess || !sess.provider) return;
        var payload = JSON.stringify({
          provider: sess.provider,
          googleEdition: sess.googleEdition || "standard",
          onedriveClientId: sess.onedriveClientId || "",
          accessToken: sess.accessToken || "",
          accessExpiresAt: Number(sess.accessExpiresAt || 0),
          refreshToken: sess.refreshToken || "",
          email: sess.email || "",
          displayName: sess.displayName || "",
          entitlementLabel: sess.entitlementLabel || "",
          workerToken: sess.workerToken || "",
          workerExpiresAt: Number(sess.workerExpiresAt || 0)
        });
        try {
          if (isRememberDeviceEnabled()) {
            localStorage.setItem(SESSION_STORAGE_KEY, payload);
            sessionStorage.removeItem(SESSION_STORAGE_KEY);
          } else {
            sessionStorage.setItem(SESSION_STORAGE_KEY, payload);
            localStorage.removeItem(SESSION_STORAGE_KEY);
          }
        } catch (_) {}
      }

      function loadPersistedSession() {
        try {
          var raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
          if (!raw && isRememberDeviceEnabled()) {
            raw = localStorage.getItem(SESSION_STORAGE_KEY);
          }
          if (!raw) return null;
          var parsed = JSON.parse(raw);
          return (parsed && typeof parsed === "object" && parsed.provider) ? parsed : null;
        } catch (_) {
          return null;
        }
      }

      function clearPersistedSession(keepGoogleHint) {
        if (keepGoogleHint && keepGoogleHint.provider === "google" && keepGoogleHint.email && isRememberDeviceEnabled()) {
          savePersistedSession({
            provider: "google",
            googleEdition: keepGoogleHint.googleEdition || "standard",
            accessToken: "",
            accessExpiresAt: 0,
            refreshToken: "",
            email: keepGoogleHint.email,
            displayName: keepGoogleHint.displayName || "",
            entitlementLabel: keepGoogleHint.entitlementLabel || "",
            workerToken: keepGoogleHint.workerToken || "",
            workerExpiresAt: Number(keepGoogleHint.workerExpiresAt || 0)
          });
          return;
        }
        try { localStorage.removeItem(SESSION_STORAGE_KEY); } catch (_) {}
        try { sessionStorage.removeItem(SESSION_STORAGE_KEY); } catch (_) {}
      }

      function updateQuickResumeCard(saved) {
        if (!quickResumeCard) return;
        if (saved && saved.provider === "google" && saved.email) {
          rememberedGoogleHint = saved;
          var edLabel = saved.googleEdition === "friends" ? "🤝 親友版書櫃通道" : "☁️ 正式版／電子紙版通道";
          quickResumeMeta.textContent = "記憶帳號：" + saved.email + "（" + edLabel + "）";
          quickResumeCard.style.display = "block";
          if (gisLoaded) {
            quickResumeBtn.disabled = false;
            quickResumeBtn.textContent = "⚡ 一鍵續簽並回到書櫃";
          }
        } else {
          rememberedGoogleHint = null;
          quickResumeCard.style.display = "none";
        }
      }

      function setGoogleEdition(ed, persist) {
        googleEdition = ed === "friends" ? "friends" : "standard";
        if (persist) {
          try { localStorage.setItem("dxs_wr_google_edition", googleEdition); } catch (_) {}
        }
        var prof = GOOGLE_PROFILES[googleEdition];
        googleCardDesc.innerHTML = prof.descHtml;
        toggleGoogleEditionBtn.textContent = prof.toggleText;
        googleFriendsPill.style.display = googleEdition === "friends" ? "inline-block" : "none";
        googleProviderCard.style.borderColor = googleEdition === "friends" ? "#6BB38E" : "#D5E4DA";
        if (gisLoaded) {
          googleLoginBtn.disabled = false;
          googleLoginBtn.textContent = prof.btnLabel;
        }
      }

      function getPendingInviteCode() {
        try { return String(sessionStorage.getItem("dxs_wr_pending_code") || "").trim(); } catch (_) { return ""; }
      }
      function setPendingInviteCode(code) {
        try {
          if (code) sessionStorage.setItem("dxs_wr_pending_code", code);
          else sessionStorage.removeItem("dxs_wr_pending_code");
        } catch (_) {}
      }

      function captureInviteCodeFromUrl() {
        var params = new URLSearchParams(window.location.search);
        var edParam = String(params.get("edition") || "").trim().toLowerCase();
        var savedEd = "";
        try { savedEd = String(localStorage.getItem("dxs_wr_google_edition") || "").trim().toLowerCase(); } catch (_) {}
        var urlDirty = false;
        if (edParam === "friends" || edParam === "standard") {
          setGoogleEdition(edParam, true);
          params.delete("edition");
          urlDirty = true;
        } else if (savedEd === "friends" || savedEd === "standard") {
          setGoogleEdition(savedEd, false);
        } else {
          setGoogleEdition("standard", false);
        }

        // Note: Dropbox PKCE also uses ?code=..., distinguished by presence of &state= or not starting with DXSW
        var raw = String(params.get("code") || "").trim();
        var hasState = params.has("state");
        if (raw && !hasState && /^DXSW/i.test(raw.replace(/[^A-Za-z0-9]/g, ""))) {
          var normalized = raw.toUpperCase();
          setPendingInviteCode(normalized);
          inviteCodeInput.value = normalized;
          params.delete("code");
          urlDirty = true;
        }
        // 電子紙付款成功頁帶來的裝置碼；存入 sessionStorage 以撐過 Dropbox／OneDrive 登入跳轉
        var devRaw = String(params.get("device") || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
        if (params.has("device")) {
          if (devRaw.length === 8) {
            try { sessionStorage.setItem("dxs_wr_pending_device", devRaw.slice(0, 4) + "-" + devRaw.slice(4)); } catch (_) {}
          }
          params.delete("device");
          urlDirty = true;
        }
        if (urlDirty) {
          var rest = params.toString();
          window.history.replaceState({}, document.title, window.location.pathname + (rest ? "?" + rest : ""));
        }
        var pendingDevice = "";
        try { pendingDevice = String(sessionStorage.getItem("dxs_wr_pending_device") || ""); } catch (_) {}
        if (pendingDevice && einkDeviceInput) {
          einkDeviceInput.value = pendingDevice;
          pendingInviteBanner.textContent = "🖥️ 已帶入閱讀器裝置碼 " + pendingDevice + "：請點選下方雲端服務登入。登入購買時填寫的 Email 帳號會自動開通；其他帳號請在登入後貼上 DXS1- 啟用碼。";
          pendingInviteBanner.style.display = "block";
        }
        var pending = getPendingInviteCode();
        if (pending) {
          inviteCodeInput.value = pending;
          pendingInviteBanner.textContent = "🎟️ 已自動帶入受邀通行碼 " + pending + "：點選下方 Google Drive、Dropbox 或 OneDrive 登入後，將自動為您完成永久綁定！";
          pendingInviteBanner.style.display = "block";
        }
      }

      function showStatus(msg, isError) {
        if (!msg) {
          statusBox.style.display = "none";
          statusBox.textContent = "";
          statusBox.className = "wr-status-box";
          return;
        }
        statusBox.textContent = msg;
        statusBox.className = "wr-status-box" + (isError ? " error" : "");
        statusBox.style.display = "block";
      }

      function resetToGate(noticeMsg, isError, opts) {
        var keepHint = opts && opts.keepGoogleHint ? Object.assign({}, currentSession) : null;
        if (keepHint && keepHint.provider === "google" && keepHint.email) {
          clearPersistedSession(keepHint);
        } else if (!opts || !opts.preserveStorage) {
          clearPersistedSession(null);
        }
        currentSession = {
          provider: "",
          googleEdition: googleEdition,
          accessToken: "",
          accessExpiresAt: 0,
          refreshToken: "",
          email: "",
          displayName: "",
          entitlementLabel: "",
          workspace: null,
          alternateWorkspaces: [],
          initialLibrary: null,
          workerToken: "",
          workerExpiresAt: 0
        };
        try { sessionStorage.removeItem("dxs_wr_token"); } catch (_) {}
        if (opts && opts.clearWorkspacePrefs) {
          try {
            Object.keys(localStorage).forEach(function (k) {
              if (k && k.indexOf("dxs_wr_pref_ws_v1:") === 0) localStorage.removeItem(k);
            });
          } catch (_) {}
        }
        readerMount.innerHTML = "";
        var openReaderShell = document.getElementById("dwr-reader-shell");
        if (openReaderShell) openReaderShell.remove();
        document.body.classList.remove("dwr-reading-active");
        gateContainer.style.display = "block";
        entitleGateCard.style.display = "none";
        updateQuickResumeCard(loadPersistedSession());
        showStatus(noticeMsg || "", Boolean(isError));
      }

      // ==================== GOOGLE DRIVE GIS AUTH ====================
      function getOrCreateTokenClient(ed) {
        var key = ed === "friends" ? "friends" : "standard";
        if (tokenClients[key]) return tokenClients[key];
        if (window.google && window.google.accounts && window.google.accounts.oauth2) {
          var prof = GOOGLE_PROFILES[key];
          tokenClients[key] = window.google.accounts.oauth2.initTokenClient({
            client_id: prof.clientId,
            scope: prof.scope,
            include_granted_scopes: false,
            callback: handleGoogleTokenResp,
            error_callback: function (err) {
              var errType = (err && err.type) ? String(err.type) : "cancelled";
              var friendly = errType === "popup_blocked"
                ? "瀏覽器封鎖了 Google 驗證彈窗，請允許彈出視窗後再按一次。"
                : "Google 重新驗證彈窗已關閉或取消，請再點擊一次重新驗證。";
              if (pendingGoogleReauth) {
                var reauth = pendingGoogleReauth;
                pendingGoogleReauth = null;
                reauth.reject(new Error(friendly));
              } else {
                showStatus(friendly, true);
              }
            }
          });
          return tokenClients[key];
        }
        return null;
      }

      function initGisIfReady() {
        if (gisLoaded) return;
        if (window.google && window.google.accounts && window.google.accounts.oauth2) {
          gisLoaded = true;
          googleLoginBtn.disabled = false;
          googleLoginBtn.textContent = GOOGLE_PROFILES[googleEdition].btnLabel;
          if (quickResumeBtn && rememberedGoogleHint) {
            quickResumeBtn.disabled = false;
            quickResumeBtn.textContent = "⚡ 一鍵續簽並回到書櫃";
          }
        }
      }
      window.__onGisLoaded = initGisIfReady;

      if (quickResumeBtn) {
        quickResumeBtn.addEventListener("click", function () {
          initGisIfReady();
          var hint = rememberedGoogleHint;
          if (!hint || hint.provider !== "google") return;
          var targetEd = hint.googleEdition === "friends" ? "friends" : "standard";
          setGoogleEdition(targetEd, true);
          var client = getOrCreateTokenClient(targetEd);
          if (!client) {
            showStatus("Google 安全登入元件尚未載入完成，請稍候重試。", true);
            return;
          }
          activeAuthGoogleEdition = targetEd;
          entitleGateCard.style.display = "none";
          showStatus("⚡ 正在為 " + hint.email + " 續簽 Google 雲端授權…", false);
          var reqOpts = { prompt: "" };
          if (hint.email) reqOpts.hint = hint.email;
          client.requestAccessToken(reqOpts);
        });
      }
      if (quickResumeForgetBtn) {
        quickResumeForgetBtn.addEventListener("click", function () {
          clearPersistedSession(null);
          updateQuickResumeCard(null);
          showStatus("已清除本機記憶的登入帳號。", false);
        });
      }

      toggleGoogleEditionBtn.addEventListener("click", function () {
        var nextEd = googleEdition === "friends" ? "standard" : "friends";
        setGoogleEdition(nextEd, true);
        showStatus(
          nextEd === "friends"
            ? "🤝 已切換為「親友版 Google Drive 專屬通道」，現在點擊上方按鈕即可直接連結親友版雲端書櫃！"
            : "已切回一般「Play 正式版／電子紙版 Google Drive 通道」。",
          false
        );
      });

      googleLoginBtn.addEventListener("click", function () {
        initGisIfReady();
        var client = getOrCreateTokenClient(googleEdition);
        if (!client) {
          showStatus("Google 安全登入元件尚未載入完成，請檢查網路或關閉廣告阻擋外掛後重整。", true);
          return;
        }
        activeAuthGoogleEdition = googleEdition;
        entitleGateCard.style.display = "none";
        showStatus(
          googleEdition === "friends"
            ? "正在開啟 Google 安全登入視窗（親友版書櫃通道）…"
            : "正在開啟 Google 安全登入視窗…",
          false
        );
        client.requestAccessToken({ prompt: "" });
      });

      function escapeDriveQ(s) {
        return String(s || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");
      }

      async function driveJsonFetch(url, token) {
        var r = await fetch(url, { headers: { Authorization: "Bearer " + token } });
        if (!r.ok) {
          var err = new Error("Google Drive 讀取失敗（HTTP " + r.status + "）");
          err.status = r.status;
          throw err;
        }
        return r.json();
      }

      function filterEffectiveActiveBooks(lib) {
        if (!lib || !Array.isArray(lib.books)) return [];
        var tombstones = {};
        if (Array.isArray(lib.deletedBooks)) {
          for (var ti = 0; ti < lib.deletedBooks.length; ti++) {
            var t = lib.deletedBooks[ti];
            if (!t || !t.syncKey) continue;
            var dAt = Number(t.deletedAt || 0);
            if (!(t.syncKey in tombstones) || dAt > tombstones[t.syncKey]) {
              tombstones[t.syncKey] = dAt;
            }
          }
        }
        var byKey = {};
        var order = [];
        for (var i = 0; i < lib.books.length; i++) {
          var b = lib.books[i];
          if (!b || !b.syncKey || b.isFileDeletedArchive) continue;
          if (b.syncKey in tombstones && Number(b.addedAt || 0) <= tombstones[b.syncKey]) continue;
          var prev = byKey[b.syncKey];
          if (!prev) {
            byKey[b.syncKey] = b;
            order.push(b.syncKey);
          } else if (Math.max(Number(b.progressUpdatedAt || 0), Number(b.metadataUpdatedAt || 0)) >= Math.max(Number(prev.progressUpdatedAt || 0), Number(prev.metadataUpdatedAt || 0))) {
            byKey[b.syncKey] = b;
          }
        }
        var realClaimedIds = {};
        for (var r = 0; r < order.length; r++) {
          var rk = order[r];
          if (rk.indexOf("drive_") === 0) continue;
          var rb = byKey[rk];
          if (rb.driveFileId) realClaimedIds[rb.driveFileId] = true;
          if (rb.cloudFileIds && typeof rb.cloudFileIds === "object") {
            Object.keys(rb.cloudFileIds).forEach(function (pk) {
              if (rb.cloudFileIds[pk]) realClaimedIds[rb.cloudFileIds[pk]] = true;
            });
          }
        }
        var out = [];
        for (var o = 0; o < order.length; o++) {
          var k = order[o];
          var bk = byKey[k];
          if (k.indexOf("drive_") === 0) {
            var suf = k.slice(6);
            var isDup = (suf && realClaimedIds[suf]) ||
              (bk.driveFileId && realClaimedIds[bk.driveFileId]) ||
              (bk.cloudFileIds && typeof bk.cloudFileIds === "object" && Object.keys(bk.cloudFileIds).some(function (pk) {
                return bk.cloudFileIds[pk] && realClaimedIds[bk.cloudFileIds[pk]];
              }));
            if (isDup) continue;
          }
          out.push(bk);
        }
        return out;
      }

      function formatWorkspaceSyncTime(tsMs) {
        var n = Number(tsMs || 0);
        if (!n || !isFinite(n)) return "無同步紀錄";
        try {
          var d = new Date(n);
          var mm = String(d.getMonth() + 1).padStart(2, "0");
          var dd = String(d.getDate()).padStart(2, "0");
          var hh = String(d.getHours()).padStart(2, "0");
          var mi = String(d.getMinutes()).padStart(2, "0");
          return d.getFullYear() + "/" + mm + "/" + dd + " " + hh + ":" + mi;
        } catch (_) {
          return "未知時間";
        }
      }

      function rankGoogleRootCandidates(candidates, preferFriendsFlavor) {
        function flavorAffinity(c) {
          var fl = String(c.writerFlavor || "").trim().toLowerCase();
          if (preferFriendsFlavor) {
            if (fl === "friends") return 2;
            if (!fl && !c.hasProReceipt) return 1;
            return 0;
          }
          if (fl === "play" || fl === "eink" || c.hasProReceipt) return 2;
          if (!fl) return 1;
          return 0;
        }
        return candidates.slice().sort(function (a, b) {
          var aHasBooks = a.bookCount > 0 ? 1 : 0;
          var bHasBooks = b.bookCount > 0 ? 1 : 0;
          if (aHasBooks !== bHasBooks) return bHasBooks - aHasBooks;
          if (aHasBooks === 0) {
            var aHasLib = (a.workspace && a.workspace.libraryFileId) ? 1 : 0;
            var bHasLib = (b.workspace && b.workspace.libraryFileId) ? 1 : 0;
            if (aHasLib !== bHasLib) return bHasLib - aHasLib;
            var aHasSync = (a.workspace && a.workspace.syncId) ? 1 : 0;
            var bHasSync = (b.workspace && b.workspace.syncId) ? 1 : 0;
            if (aHasSync !== bHasSync) return bHasSync - aHasSync;
          }
          var aInRoot = a.isInMyDriveRoot ? 1 : 0;
          var bInRoot = b.isInMyDriveRoot ? 1 : 0;
          if (aInRoot !== bInRoot) return bInRoot - aInRoot;
          var aAff = flavorAffinity(a);
          var bAff = flavorAffinity(b);
          if (aAff !== bAff) return bAff - aAff;
          if (a.effectiveUpdatedAt !== b.effectiveUpdatedAt) return b.effectiveUpdatedAt - a.effectiveUpdatedAt;
          if (a.bookCount !== b.bookCount) return b.bookCount - a.bookCount;
          return String((a.workspace && a.workspace.rootId) || "").localeCompare(String((b.workspace && b.workspace.rootId) || ""));
        });
      }

      async function inspectSingleGoogleRoot(rootFolder, token, myDriveRootId) {
        var parents = Array.isArray(rootFolder.parents) ? rootFolder.parents : [];
        var isInRoot = !myDriveRootId || parents.length === 0 || parents.indexOf(myDriveRootId) >= 0;
        var ws = {
          rootId: rootFolder.id,
          shortId: rootFolder.id.length > 6 ? rootFolder.id.slice(-6) : rootFolder.id,
          createdTime: rootFolder.createdTime || "",
          booksId: "",
          syncId: "",
          libraryFileId: "",
          notesFileId: ""
        };
        var parentNamePromise = (!isInRoot && parents.length > 0)
          ? driveJsonFetch("https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(parents[0]) + "?fields=name", token)
              .then(function (p) { return (p && p.name) || ""; })
              .catch(function () { return ""; })
          : Promise.resolve("");

        async function listAllDriveFilesPaged(query, fieldsStr, maxPages) {
          var limit = maxPages || 25;
          var collected = [];
          var pageToken = "";
          var page = 0;
          do {
            page++;
            var pageParam = pageToken ? ("&pageToken=" + encodeURIComponent(pageToken)) : "";
            var data = await driveJsonFetch(
              "https://www.googleapis.com/drive/v3/files?q=" + encodeURIComponent(query) +
                "&orderBy=modifiedTime%20desc&pageSize=100" + pageParam +
                "&fields=" + encodeURIComponent("nextPageToken,files(" + fieldsStr + ")") + "&spaces=drive",
              token
            );
            if (data && Array.isArray(data.files)) {
              for (var i = 0; i < data.files.length; i++) collected.push(data.files[i]);
            }
            pageToken = (data && data.nextPageToken) ? String(data.nextPageToken) : "";
          } while (pageToken && page < limit);
          return collected;
        }

        var qSub = "'" + escapeDriveQ(ws.rootId) + "' in parents and mimeType='" + FOLDER_MIME + "' and trashed=false";
        var subFiles = await listAllDriveFilesPaged(qSub, "id,name,modifiedTime", 10);
        var syncFolders = [];
        subFiles.forEach(function (f) {
          if (f.name === "Books" && !ws.booksId) ws.booksId = f.id;
          if (f.name === "Sync") syncFolders.push(f.id);
        });
        var parentFolderName = await parentNamePromise;
        if (syncFolders.length === 0) {
          return {
            workspace: ws,
            library: null,
            bookCount: 0,
            hasProReceipt: false,
            writerFlavor: "",
            exportedAt: 0,
            libraryModifiedAt: 0,
            effectiveUpdatedAt: 0,
            isInMyDriveRoot: isInRoot,
            parentFolderName: parentFolderName
          };
        }

        // Check all Sync subfolders (paginated so > 20 files in /Sync never hides library_and_progress.json or notes_vault.json!)
        var bestSyncId = syncFolders[0];
        var bestLibId = "";
        var bestNotesId = "";
        var bestLibModMs = 0;
        var syncChecks = await Promise.all(syncFolders.slice(0, 5).map(function (sid) {
          var qFiles = "'" + escapeDriveQ(sid) + "' in parents and trashed=false";
          return listAllDriveFilesPaged(qFiles, "id,name,modifiedTime", 20).then(function (allFiles) {
            var libFile = null;
            var notesFile = null;
            allFiles.forEach(function (f) {
              if (f.name === "library_and_progress.json" && !libFile) libFile = f;
              if (f.name === "notes_vault.json" && !notesFile) notesFile = f;
            });
            return {
              sid: sid,
              libId: libFile ? libFile.id : "",
              libModMs: (libFile && libFile.modifiedTime) ? (Date.parse(libFile.modifiedTime) || 0) : 0,
              notesId: notesFile ? notesFile.id : ""
            };
          }).catch(function () {
            return { sid: sid, libId: "", libModMs: 0, notesId: "" };
          });
        }));
        for (var sc = 0; sc < syncChecks.length; sc++) {
          var item = syncChecks[sc];
          if (item.libId && (!bestLibId || item.libModMs > bestLibModMs)) {
            bestSyncId = item.sid;
            bestLibId = item.libId;
            bestNotesId = item.notesId;
            bestLibModMs = item.libModMs;
          }
        }
        ws.syncId = bestSyncId;
        ws.libraryFileId = bestLibId;
        ws.notesFileId = bestNotesId;

        if (!ws.libraryFileId) {
          return {
            workspace: ws,
            library: null,
            bookCount: 0,
            hasProReceipt: false,
            writerFlavor: "",
            exportedAt: 0,
            libraryModifiedAt: 0,
            effectiveUpdatedAt: 0,
            isInMyDriveRoot: isInRoot,
            parentFolderName: parentFolderName
          };
        }

        var mediaResp = await fetch(
          "https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(ws.libraryFileId) + "?alt=media",
          { headers: { Authorization: "Bearer " + token }, cache: "no-store" }
        );
        if (!mediaResp.ok) {
          return {
            workspace: ws,
            library: null,
            bookCount: 0,
            hasProReceipt: false,
            writerFlavor: "",
            exportedAt: 0,
            libraryModifiedAt: bestLibModMs,
            effectiveUpdatedAt: bestLibModMs,
            isInMyDriveRoot: isInRoot,
            parentFolderName: parentFolderName
          };
        }
        var txt = await mediaResp.text();
        var lib = null;
        try { lib = txt ? JSON.parse(txt) : null; } catch (_) {}
        var activeCount = filterEffectiveActiveBooks(lib).length;
        var hasPro = Boolean(lib && lib.proEntitlement && lib.proEntitlement.purchaseJson);
        var writerFlavor = String((lib && lib.writerFlavor) || "").trim().toLowerCase();
        var expAt = Number((lib && lib.exportedAt) || 0);
        return {
          workspace: ws,
          library: lib,
          bookCount: activeCount,
          hasProReceipt: hasPro,
          writerFlavor: writerFlavor,
          exportedAt: expAt,
          libraryModifiedAt: bestLibModMs,
          effectiveUpdatedAt: Math.max(expAt, bestLibModMs),
          isInMyDriveRoot: isInRoot,
          parentFolderName: parentFolderName
        };
      }

      async function readGoogleLibraryAndWorkspace(token, edition, email) {
        var emptyWs = { rootId: "", shortId: "", booksId: "", syncId: "", libraryFileId: "", notesFileId: "" };
        var strictQ = "mimeType='" + FOLDER_MIME + "' and name='讀欣樹' and trashed=false and 'me' in owners";
        var fallbackQ = "mimeType='" + FOLDER_MIME + "' and name='讀欣樹' and trashed=false";
        var rootFiles = [];
        try {
          var rpTok = "";
          var rpCount = 0;
          do {
            rpCount++;
            var rpParam = rpTok ? ("&pageToken=" + encodeURIComponent(rpTok)) : "";
            var rData = await driveJsonFetch(
              "https://www.googleapis.com/drive/v3/files?q=" + encodeURIComponent(strictQ) + "&orderBy=modifiedTime%20desc&pageSize=100" + rpParam + "&fields=nextPageToken,files(id,name,parents,createdTime,modifiedTime,ownedByMe)&spaces=drive",
              token
            );
            if (rData && Array.isArray(rData.files)) rootFiles = rootFiles.concat(rData.files);
            rpTok = (rData && rData.nextPageToken) ? String(rData.nextPageToken) : "";
          } while (rpTok && rpCount < 10);
        } catch (qErr) {
          if (qErr && qErr.status === 400) {
            var fbTok = "";
            var fbCount = 0;
            do {
              fbCount++;
              var fbParam = fbTok ? ("&pageToken=" + encodeURIComponent(fbTok)) : "";
              var fbData = await driveJsonFetch(
                "https://www.googleapis.com/drive/v3/files?q=" + encodeURIComponent(fallbackQ) + "&orderBy=modifiedTime%20desc&pageSize=100" + fbParam + "&fields=nextPageToken,files(id,name,parents,createdTime,modifiedTime,ownedByMe)&spaces=drive",
                token
              );
              if (fbData && Array.isArray(fbData.files)) rootFiles = rootFiles.concat(fbData.files);
              fbTok = (fbData && fbData.nextPageToken) ? String(fbData.nextPageToken) : "";
            } while (fbTok && fbCount < 10);
          } else {
            throw qErr;
          }
        }
        var ownedFiles = rootFiles.filter(function (f) { return f && f.ownedByMe !== false; });
        if (ownedFiles.length === 0) {
          return { workspace: emptyWs, library: null, alternateWorkspaces: [], activeWsIdx: 0 };
        }

        var myDriveRootId = "";
        if (ownedFiles.length > 1) {
          myDriveRootId = await driveJsonFetch("https://www.googleapis.com/drive/v3/files/root?fields=id", token)
            .then(function (r) { return (r && r.id) || ""; })
            .catch(function () { return ""; });
        }
        var rawCandidates = await Promise.all(
          ownedFiles.map(function (rf) { return inspectSingleGoogleRoot(rf, token, myDriveRootId); })
        );
        var candidates = rankGoogleRootCandidates(rawCandidates, edition === "friends");
        var chosen = candidates[0];

        var visibleCandidates = candidates.filter(function (c) { return c.bookCount > 0 || c === chosen; });
        var baseTagCounts = {};
        var baseTags = visibleCandidates.map(function (c) {
          var t = c.writerFlavor === "friends"
            ? "親友版書櫃"
            : ((c.writerFlavor === "play" || c.hasProReceipt)
                ? "正式版書櫃"
                : (c.writerFlavor === "eink"
                    ? "電子紙書櫃"
                    : (!c.isInMyDriveRoot ? "子資料夾書櫃" : "讀欣樹書櫃")));
          baseTagCounts[t] = (baseTagCounts[t] || 0) + 1;
          return t;
        });
        var seenTagIdx = {};
        var altEntries = visibleCandidates.map(function (c, idx) {
          var baseTag = baseTags[idx];
          seenTagIdx[baseTag] = (seenTagIdx[baseTag] || 0) + 1;
          var title = baseTagCounts[baseTag] > 1
            ? (idx === 0 ? (baseTag + " #1（主書櫃）") : (baseTag + " #" + seenTagIdx[baseTag]))
            : baseTag;
          var originLabel = c.writerFlavor === "friends"
            ? "親友版 App"
            : ((c.writerFlavor === "play" || c.hasProReceipt)
                ? "Play 正式版"
                : (c.writerFlavor === "eink" ? "電子紙獨立版" : "未標記通道（舊版／其他版本）"));
          var locLabel = c.isInMyDriveRoot
            ? "我的雲端硬碟根目錄"
            : ("子資料夾：" + (c.parentFolderName || "非根目錄"));
          var shortId = c.workspace.shortId;
          return {
            rootId: c.workspace.rootId,
            shortId: shortId,
            title: title,
            label: title + " #" + shortId + "（" + c.bookCount + " 本）",
            bookCount: c.bookCount,
            effectiveUpdatedAt: c.effectiveUpdatedAt,
            updatedTimeLabel: formatWorkspaceSyncTime(c.effectiveUpdatedAt),
            locationLabel: locLabel,
            originLabel: originLabel,
            isCanonical: idx === 0,
            isInMyDriveRoot: c.isInMyDriveRoot,
            driveUrl: "https://drive.google.com/drive/folders/" + encodeURIComponent(c.workspace.rootId),
            workspace: c.workspace,
            library: c.library
          };
        });

        var activeIdx = 0;
        var prefKey = "dxs_wr_pref_ws_v1:" + (edition || "standard") + ":" + String(email || "").toLowerCase();
        try {
          var savedRootId = localStorage.getItem(prefKey) || "";
          if (savedRootId && altEntries.length > 1) {
            for (var ai = 0; ai < altEntries.length; ai++) {
              if (altEntries[ai].rootId === savedRootId) {
                activeIdx = ai;
                break;
              }
            }
          }
        } catch (_) {}
        var activeEntry = altEntries[activeIdx] || altEntries[0];
        return {
          workspace: activeEntry ? activeEntry.workspace : chosen.workspace,
          library: activeEntry ? activeEntry.library : chosen.library,
          alternateWorkspaces: altEntries,
          activeWsIdx: activeIdx,
          workspacePrefKey: prefKey
        };
      }

      async function handleGoogleTokenResp(resp) {
        if (pendingGoogleReauth) {
          var reauth = pendingGoogleReauth;
          pendingGoogleReauth = null;
          if (!resp || resp.error) {
            reauth.reject(new Error("Google 重新驗證未完成（" + (resp ? resp.error : "cancelled") + "），請再試一次。"));
            return;
          }
          var reauthProf = GOOGLE_PROFILES[reauth.edition] || GOOGLE_PROFILES.standard;
          if (window.google && window.google.accounts && window.google.accounts.oauth2 &&
              !window.google.accounts.oauth2.hasGrantedAllScopes(resp, reauthProf.scope)) {
            reauth.reject(new Error("請勾選 Google 雲端硬碟檔案存取權限，才能繼續同步您的閱讀進度。"));
            return;
          }
          var reauthExpSec = Number(resp.expires_in || 3600);
          currentSession.accessToken = resp.access_token;
          currentSession.accessExpiresAt = Date.now() + Math.max(300, reauthExpSec - 90) * 1000;
          savePersistedSession(currentSession);
          reauth.resolve(resp.access_token);
          return;
        }
        if (!resp || resp.error) {
          showStatus("Google 登入未完成（" + (resp ? resp.error : "cancelled") + "），請重試。", true);
          return;
        }
        var prof = GOOGLE_PROFILES[activeAuthGoogleEdition] || GOOGLE_PROFILES.standard;
        if (window.google && window.google.accounts && window.google.accounts.oauth2 &&
            !window.google.accounts.oauth2.hasGrantedAllScopes(resp, prof.scope)) {
          showStatus("請務必勾選 Google 雲端硬碟檔案存取權限，才能讀取您的《讀欣樹》書櫃與進度。", true);
          return;
        }
        var expiresInSec = Number(resp.expires_in || 3600);
        currentSession.provider = "google";
        currentSession.googleEdition = activeAuthGoogleEdition;
        currentSession.accessToken = resp.access_token;
        currentSession.accessExpiresAt = Date.now() + Math.max(300, expiresInSec - 90) * 1000;
        currentSession.refreshToken = "";
        await verifyPassAndBootReader(getPendingInviteCode(), false);
      }

      function requestGoogleReauthInPlace(emailHint, edition) {
        return new Promise(function (resolve, reject) {
          initGisIfReady();
          var targetEd = edition === "friends" ? "friends" : (currentSession.googleEdition === "friends" ? "friends" : "standard");
          var client = getOrCreateTokenClient(targetEd);
          if (!client) {
            reject(new Error("Google 安全登入元件尚未載入完成，請檢查網路後重試。"));
            return;
          }
          if (pendingGoogleReauth) {
            pendingGoogleReauth.reject(new Error("已有新的續簽請求正在進行。"));
            pendingGoogleReauth = null;
          }
          activeAuthGoogleEdition = targetEd;
          pendingGoogleReauth = { resolve: resolve, reject: reject, edition: targetEd };
          var reqOpts = { prompt: "" };
          var hintMail = String(emailHint || currentSession.email || "").trim();
          if (hintMail) reqOpts.hint = hintMail;
          try {
            client.requestAccessToken(reqOpts);
          } catch (reqErr) {
            pendingGoogleReauth = null;
            reject(reqErr);
          }
        });
      }

      // ==================== DROPBOX OAUTH 2.0 PKCE ====================
      function base64UrlBytes(bytes) {
        var bin = "";
        for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
      }

      async function startDropboxPkceLogin() {
        entitleGateCard.style.display = "none";
        var verifierBytes = new Uint8Array(48);
        crypto.getRandomValues(verifierBytes);
        var verifier = base64UrlBytes(verifierBytes);
        var stateToken = "dbx_" + base64UrlBytes(crypto.getRandomValues(new Uint8Array(16)));
        var digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
        var challenge = base64UrlBytes(new Uint8Array(digest));

        sessionStorage.setItem("dxs_oauth_provider", "dropbox");
        sessionStorage.setItem("dxs_dbx_verifier", verifier);
        sessionStorage.setItem("dxs_dbx_state", stateToken);

        var redirectUri = window.location.origin + window.location.pathname;
        var authUrl = "https://www.dropbox.com/oauth2/authorize" +
          "?client_id=" + encodeURIComponent(DROPBOX_APP_KEY) +
          "&response_type=code" +
          "&token_access_type=offline" +
          "&code_challenge=" + encodeURIComponent(challenge) +
          "&code_challenge_method=S256" +
          "&redirect_uri=" + encodeURIComponent(redirectUri) +
          "&state=" + encodeURIComponent(stateToken) +
          "&scope=" + encodeURIComponent("account_info.read files.metadata.read files.content.read files.content.write");
        window.location.href = authUrl;
      }

      // ==================== ONEDRIVE OAUTH 2.0 PKCE ====================
      async function startOneDrivePkceLogin() {
        entitleGateCard.style.display = "none";
        var clientId = resolveOneDriveClientId();
        var verifierBytes = new Uint8Array(48);
        crypto.getRandomValues(verifierBytes);
        var verifier = base64UrlBytes(verifierBytes);
        var stateToken = "od_" + base64UrlBytes(crypto.getRandomValues(new Uint8Array(16)));
        var digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
        var challenge = base64UrlBytes(new Uint8Array(digest));

        sessionStorage.setItem("dxs_oauth_provider", "onedrive");
        sessionStorage.setItem("dxs_od_verifier", verifier);
        sessionStorage.setItem("dxs_od_state", stateToken);
        sessionStorage.setItem("dxs_od_client_id", clientId);

        var redirectUri = window.location.origin + window.location.pathname;
        var authUrl = "https://login.microsoftonline.com/consumers/oauth2/v2.0/authorize" +
          "?client_id=" + encodeURIComponent(clientId) +
          "&response_type=code" +
          "&response_mode=query" +
          "&redirect_uri=" + encodeURIComponent(redirectUri) +
          "&scope=" + encodeURIComponent(ONEDRIVE_SCOPES) +
          "&code_challenge=" + encodeURIComponent(challenge) +
          "&code_challenge_method=S256" +
          "&prompt=select_account" +
          "&state=" + encodeURIComponent(stateToken);
        window.location.href = authUrl;
      }

      async function refreshOneDriveAccessToken(refreshToken, overrideCid) {
        if (!refreshToken) return null;
        var clientId = overrideCid || resolveOneDriveClientId();
        var form = new URLSearchParams();
        form.set("client_id", clientId);
        form.set("grant_type", "refresh_token");
        form.set("refresh_token", refreshToken);
        form.set("scope", ONEDRIVE_SCOPES);
        var resp = await fetch("https://login.microsoftonline.com/consumers/oauth2/v2.0/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: form.toString()
        });
        var data = await resp.json().catch(function () { return {}; });
        if (!resp.ok || !data.access_token) return null;
        var expiresInSec = Number(data.expires_in || 3600);
        return {
          accessToken: data.access_token,
          refreshToken: data.refresh_token || refreshToken,
          accessExpiresAt: Date.now() + Math.max(300, expiresInSec - 180) * 1000
        };
      }

      function extractOneDriveDownloadUrl(meta) {
        if (!meta || typeof meta !== "object") return "";
        return String(meta["@microsoft.graph.downloadUrl"] || meta["@content.downloadUrl"] || "").trim();
      }

      function parseOneDriveJsonText(txt) {
        if (!txt) return null;
        var clean = String(txt).replace(/^\uFEFF/, "").trim();
        if (!clean) return null;
        try { return JSON.parse(clean); } catch (_) { return null; }
      }

      async function listOneDriveItemsByUrl(initUrl, token) {
        var all = [];
        var nextUrl = initUrl;
        var pages = 0;
        while (nextUrl && pages < 20) {
          pages++;
          var resp = await fetch(nextUrl, { headers: { Authorization: "Bearer " + token } });
          if (resp.status === 401) {
            var e401 = new Error("OneDrive 授權已過期（HTTP 401）");
            e401.status = 401;
            throw e401;
          }
          if (resp.status === 404) return all;
          if (!resp.ok) {
            var eHttp = new Error("無法讀取 OneDrive 目錄（HTTP " + resp.status + "）");
            eHttp.status = resp.status;
            throw eHttp;
          }
          var data = await resp.json().catch(function () { return {}; });
          if (data && Array.isArray(data.value)) {
            for (var i = 0; i < data.value.length; i++) all.push(data.value[i]);
          }
          nextUrl = (data && data["@odata.nextLink"]) || "";
        }
        return all;
      }

      async function downloadOneDriveItemText(itemMeta, fallbackRelPath, token, diag) {
        var itemId = (itemMeta && itemMeta.id) ? String(itemMeta.id) : "";
        var dlUrl = extractOneDriveDownloadUrl(itemMeta);
        // Never use $select=id,@microsoft.graph.downloadUrl: OneDrive Personal omits OData instance annotations when $select is set!
        if (!dlUrl && itemId) {
          try {
            var fullResp = await fetch(
              "https://graph.microsoft.com/v1.0/me/drive/items/" + encodeURIComponent(itemId),
              { headers: { Authorization: "Bearer " + token } }
            );
            if (fullResp.status === 401) {
              var e401 = new Error("OneDrive 授權已過期（HTTP 401）");
              e401.status = 401;
              throw e401;
            }
            if (fullResp.ok) {
              var fullMeta = await fullResp.json().catch(function () { return null; });
              dlUrl = extractOneDriveDownloadUrl(fullMeta);
            }
          } catch (metaErr) {
            if (metaErr && metaErr.status === 401) throw metaErr;
            if (diag) diag.lastError = "meta:" + (metaErr && metaErr.message ? metaErr.message : String(metaErr));
          }
        }
        if (dlUrl) {
          try {
            // Pure CORS-simple GET (no Authorization, no cache-control header) to avoid preflight rejection on 1drv/microsoftpersonalcontent
            var fileResp = await fetch(dlUrl);
            if (fileResp.ok) {
              return await fileResp.text();
            }
            if (diag) diag.lastError = "downloadUrl HTTP " + fileResp.status;
          } catch (dlErr) {
            if (diag) diag.lastError = "downloadUrl:" + (dlErr && dlErr.message ? dlErr.message : String(dlErr));
          }
        }
        // Fallback: direct Graph /content stream (modern browsers strip Authorization across cross-origin 302 redirect)
        var contentUrl = itemId
          ? ("https://graph.microsoft.com/v1.0/me/drive/items/" + encodeURIComponent(itemId) + "/content")
          : ("https://graph.microsoft.com/v1.0/me/drive/special/approot:" + fallbackRelPath + ":/content");
        try {
          var contentResp = await fetch(contentUrl, { headers: { Authorization: "Bearer " + token } });
          if (contentResp.status === 401) {
            var c401 = new Error("OneDrive 授權已過期（HTTP 401）");
            c401.status = 401;
            throw c401;
          }
          if (contentResp.ok) {
            return await contentResp.text();
          }
          if (diag && !diag.lastError) diag.lastError = "content HTTP " + contentResp.status;
        } catch (cErr) {
          if (cErr && cErr.status === 401) throw cErr;
          if (diag && !diag.lastError) diag.lastError = "content:" + (cErr && cErr.message ? cErr.message : String(cErr));
        }
        return "";
      }

      async function readOneDriveLibraryAndWorkspace(token) {
        var diag = {
          approotId: "",
          approotName: "",
          topFolders: [],
          hasSyncFolder: false,
          hasBooksFolder: false,
          hasLibraryFile: false,
          lastError: ""
        };
        var ws = {
          approotId: "",
          booksFolderId: "",
          syncFolderId: "",
          libraryFileId: "",
          notesFileId: "",
          onedriveDiag: diag
        };
        var libItem = null;

        // 1. Resolve /me/drive/special/approot first (wakes consumer AppFolder & initializes first-time accounts if 404)
        try {
          var approotResp = await fetch(
            "https://graph.microsoft.com/v1.0/me/drive/special/approot",
            { headers: { Authorization: "Bearer " + token } }
          );
          if (approotResp.status === 401) {
            var a401 = new Error("OneDrive 授權已過期（HTTP 401）");
            a401.status = 401;
            throw a401;
          }
          if (approotResp.status === 404) {
            // First-time consumer OneDrive AppFolder initialization (matching Android OneDriveSyncManager.ensureApprootInitialized)
            var initPutResp = await fetch(
              "https://graph.microsoft.com/v1.0/me/drive/special/approot:/Sync/.duxinshu_init:/content",
              {
                method: "PUT",
                headers: {
                  Authorization: "Bearer " + token,
                  "Content-Type": "application/octet-stream"
                },
                body: "{}"
              }
            );
            if (initPutResp.status === 401) {
              var i401 = new Error("OneDrive 授權已過期（HTTP 401）");
              i401.status = 401;
              throw i401;
            }
            if (initPutResp.ok) {
              await fetch(
                "https://graph.microsoft.com/v1.0/me/drive/special/approot:/Books/.duxinshu_init:/content",
                {
                  method: "PUT",
                  headers: {
                    Authorization: "Bearer " + token,
                    "Content-Type": "application/octet-stream"
                  },
                  body: "{}"
                }
              ).catch(function () {});
              approotResp = await fetch(
                "https://graph.microsoft.com/v1.0/me/drive/special/approot",
                { headers: { Authorization: "Bearer " + token } }
              );
            }
          }
          if (approotResp.ok) {
            var approotObj = await approotResp.json().catch(function () { return null; });
            if (approotObj && approotObj.id) {
              ws.approotId = String(approotObj.id);
              diag.approotId = ws.approotId;
              diag.approotName = String(approotObj.name || "");
              var topChildren = await listOneDriveItemsByUrl(
                "https://graph.microsoft.com/v1.0/me/drive/items/" + encodeURIComponent(ws.approotId) + "/children?$top=200",
                token
              );
              for (var ti = 0; ti < topChildren.length; ti++) {
                var child = topChildren[ti];
                if (!child || !child.name) continue;
                var lower = String(child.name).trim().toLowerCase();
                if (child.folder) {
                  diag.topFolders.push(String(child.name));
                  if (lower === "sync" && !ws.syncFolderId) {
                    ws.syncFolderId = String(child.id || "");
                    diag.hasSyncFolder = Boolean(ws.syncFolderId);
                  } else if (lower === "books" && !ws.booksFolderId) {
                    ws.booksFolderId = String(child.id || "");
                    diag.hasBooksFolder = Boolean(ws.booksFolderId);
                  }
                }
              }
              if (ws.syncFolderId) {
                var syncChildren = await listOneDriveItemsByUrl(
                  "https://graph.microsoft.com/v1.0/me/drive/items/" + encodeURIComponent(ws.syncFolderId) + "/children?$top=200",
                  token
                );
                for (var si = 0; si < syncChildren.length; si++) {
                  var sf = syncChildren[si];
                  if (!sf || sf.folder || !sf.name) continue;
                  var sLower = String(sf.name).trim().toLowerCase();
                  if (sLower === "library_and_progress.json" && !libItem) {
                    libItem = sf;
                    ws.libraryFileId = String(sf.id || "");
                  } else if (sLower === "notes_vault.json" && !ws.notesFileId) {
                    ws.notesFileId = String(sf.id || "");
                  }
                }
              }
            }
          } else if (approotResp.status !== 404) {
            diag.lastError = "approot HTTP " + approotResp.status;
          }
        } catch (apErr) {
          if (apErr && apErr.status === 401) throw apErr;
          diag.lastError = "approot:" + (apErr && apErr.message ? apErr.message : String(apErr));
        }

        // 2. Fallback: direct path lookup WITHOUT $select (so Graph computes @microsoft.graph.downloadUrl)
        if (!libItem) {
          var directResp = await fetch(
            "https://graph.microsoft.com/v1.0/me/drive/special/approot:/Sync/library_and_progress.json",
            { headers: { Authorization: "Bearer " + token } }
          );
          if (directResp.status === 401) {
            var d401 = new Error("OneDrive 授權已過期（HTTP 401）");
            d401.status = 401;
            throw d401;
          }
          if (directResp.ok) {
            libItem = await directResp.json().catch(function () { return null; });
            if (libItem && libItem.id) ws.libraryFileId = String(libItem.id);
          } else if (directResp.status !== 404) {
            var err = new Error("無法讀取 OneDrive 同步檔案（HTTP " + directResp.status + "）");
            err.status = directResp.status;
            throw err;
          }
        }

        if (!libItem) {
          return { workspace: ws, library: null, alternateWorkspaces: [], activeWsIdx: 0 };
        }
        diag.hasLibraryFile = true;
        var txt = await downloadOneDriveItemText(libItem, "/Sync/library_and_progress.json", token, diag);
        var parsedLib = parseOneDriveJsonText(txt);
        if (parsedLib) {
          diag.lastError = "";
        } else if (!diag.lastError) {
          diag.lastError = txt ? "library JSON 解析失敗" : "無法下載 OneDrive 同步檔內容";
        }
        return { workspace: ws, library: parsedLib, alternateWorkspaces: [], activeWsIdx: 0 };
      }

      if (onedriveLoginBtn) {
        onedriveLoginBtn.addEventListener("click", function () {
          startOneDrivePkceLogin().catch(function (err) {
            showStatus("無法啟動 OneDrive 登入：" + (err && err.message ? err.message : String(err)), true);
          });
        });
      }

      async function refreshDropboxAccessToken(refreshToken) {
        if (!refreshToken) return null;
        var form = new URLSearchParams();
        form.set("grant_type", "refresh_token");
        form.set("refresh_token", refreshToken);
        form.set("client_id", DROPBOX_APP_KEY);
        var resp = await fetch("https://api.dropboxapi.com/oauth2/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: form.toString()
        });
        var data = await resp.json().catch(function () { return {}; });
        if (!resp.ok || !data.access_token) return null;
        var expiresInSec = Number(data.expires_in || 14400);
        return {
          accessToken: data.access_token,
          accessExpiresAt: Date.now() + Math.max(300, expiresInSec - 180) * 1000
        };
      }

      dropboxLoginBtn.addEventListener("click", function () {
        startDropboxPkceLogin().catch(function (err) {
          showStatus("無法啟動 Dropbox 登入：" + (err && err.message ? err.message : String(err)), true);
        });
      });

      async function completeDropboxPkceIfReturning() {
        var params = new URLSearchParams(window.location.search);
        var code = params.get("code");
        var returnedState = params.get("state") || "";
        var errParam = params.get("error");
        var pendingProv = sessionStorage.getItem("dxs_oauth_provider") || "";
        var isOneDriveCb = returnedState.indexOf("od_") === 0 || (pendingProv === "onedrive" && Boolean(sessionStorage.getItem("dxs_od_verifier")));

        if (errParam) {
          window.history.replaceState({}, document.title, window.location.pathname);
          sessionStorage.removeItem("dxs_oauth_provider");
          var errDesc = params.get("error_description") || errParam;
          if (isOneDriveCb && /redirect_uri|AADSTS50011/i.test(errDesc)) {
            showStatus("OneDrive 授權回跳網址尚未登記：請於 Microsoft Entra（Azure）應用程式「驗證 → 單頁應用程式 (SPA)」加入 " + (window.location.origin + window.location.pathname), true);
          } else {
            showStatus((isOneDriveCb ? "OneDrive" : "Dropbox") + " 授權已取消或失敗：" + errDesc, true);
          }
          return true;
        }

        if (isOneDriveCb && code) {
          var expectedOdState = sessionStorage.getItem("dxs_od_state") || "";
          var odVerifier = sessionStorage.getItem("dxs_od_verifier") || "";
          var odClientId = sessionStorage.getItem("dxs_od_client_id") || resolveOneDriveClientId();
          sessionStorage.removeItem("dxs_oauth_provider");
          sessionStorage.removeItem("dxs_od_state");
          sessionStorage.removeItem("dxs_od_verifier");
          sessionStorage.removeItem("dxs_od_client_id");
          window.history.replaceState({}, document.title, window.location.pathname);

          if (!odVerifier || (expectedOdState && returnedState !== expectedOdState)) {
            showStatus("OneDrive 登入狀態已過期或不相符，請重新點擊 OneDrive 登入。", true);
            return true;
          }
          showStatus("⏳ 正在完成 OneDrive 安全授權並驗證通行證資格…", false);
          var odRedirectUri = window.location.origin + window.location.pathname;
          var odForm = new URLSearchParams();
          odForm.set("client_id", odClientId);
          odForm.set("grant_type", "authorization_code");
          odForm.set("code", code);
          odForm.set("redirect_uri", odRedirectUri);
          odForm.set("scope", ONEDRIVE_SCOPES);
          odForm.set("code_verifier", odVerifier);

          try {
            var odTokResp = await fetch("https://login.microsoftonline.com/consumers/oauth2/v2.0/token", {
              method: "POST",
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
              body: odForm.toString()
            });
            var odTokData = await odTokResp.json();
            if (!odTokResp.ok || !odTokData.access_token) {
              throw new Error(odTokData.error_description || odTokData.error || ("HTTP " + odTokResp.status));
            }
            var odExpSec = Number(odTokData.expires_in || 3600);
            currentSession.provider = "onedrive";
            currentSession.googleEdition = "standard";
            currentSession.onedriveClientId = odClientId;
            currentSession.accessToken = odTokData.access_token;
            currentSession.refreshToken = odTokData.refresh_token || "";
            currentSession.accessExpiresAt = Date.now() + Math.max(300, odExpSec - 180) * 1000;
            await verifyPassAndBootReader(getPendingInviteCode(), false);
          } catch (odErr) {
            showStatus("OneDrive 權杖交換失敗：" + (odErr && odErr.message ? odErr.message : String(odErr)), true);
          }
          return true;
        }

        // Only treat ?code= as Dropbox OAuth callback when state is present (or verifier exists)
        if (!code || (!returnedState && !sessionStorage.getItem("dxs_dbx_verifier"))) return false;

        var expectedState = sessionStorage.getItem("dxs_dbx_state") || "";
        var verifier = sessionStorage.getItem("dxs_dbx_verifier") || "";
        sessionStorage.removeItem("dxs_oauth_provider");
        sessionStorage.removeItem("dxs_dbx_state");
        sessionStorage.removeItem("dxs_dbx_verifier");
        window.history.replaceState({}, document.title, window.location.pathname);

        if (!verifier || (expectedState && returnedState !== expectedState)) {
          showStatus("Dropbox 登入狀態已過期或不相符，請重新點擊 Dropbox 登入。", true);
          return true;
        }

        showStatus("⏳ 正在完成 Dropbox 安全授權並驗證通行證資格…", false);
        var redirectUri = window.location.origin + window.location.pathname;
        var form = new URLSearchParams();
        form.set("code", code);
        form.set("grant_type", "authorization_code");
        form.set("client_id", DROPBOX_APP_KEY);
        form.set("code_verifier", verifier);
        form.set("redirect_uri", redirectUri);

        try {
          var tokResp = await fetch("https://api.dropboxapi.com/oauth2/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: form.toString()
          });
          var tokData = await tokResp.json();
          if (!tokResp.ok || !tokData.access_token) {
            throw new Error(tokData.error_description || tokData.error || ("HTTP " + tokResp.status));
          }
          var expiresInSec = Number(tokData.expires_in || 14400);
          currentSession.provider = "dropbox";
          currentSession.googleEdition = "standard";
          currentSession.accessToken = tokData.access_token;
          currentSession.refreshToken = tokData.refresh_token || "";
          currentSession.accessExpiresAt = Date.now() + Math.max(300, expiresInSec - 180) * 1000;
          await verifyPassAndBootReader(getPendingInviteCode(), false);
        } catch (err) {
          showStatus("Dropbox 權杖交換失敗：" + (err && err.message ? err.message : String(err)), true);
        }
        return true;
      }

      async function readDropboxLibrary(token) {
        var resp = await fetch("https://content.dropboxapi.com/2/files/download", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + token,
            "Dropbox-API-Arg": JSON.stringify({ path: "/Sync/library_and_progress.json" })
          }
        });
        if (resp.status === 409) return null;
        if (!resp.ok) {
          var err = new Error("無法讀取 Dropbox 同步檔案（HTTP " + resp.status + "）");
          err.status = resp.status;
          throw err;
        }
        var txt = await resp.text();
        try { return txt ? JSON.parse(txt) : null; } catch (_) { return null; }
      }

      // ==================== WORKER PASS VERIFICATION & GATED BUNDLE LOAD ====================
      function loadCloudWorkspaceAndLibrary() {
        if (currentSession.provider === "google") {
          return readGoogleLibraryAndWorkspace(currentSession.accessToken, currentSession.googleEdition, currentSession.email);
        }
        if (currentSession.provider === "onedrive") {
          return readOneDriveLibraryAndWorkspace(currentSession.accessToken);
        }
        return readDropboxLibrary(currentSession.accessToken).then(function (lib) {
          return { workspace: null, library: lib, alternateWorkspaces: [], activeWsIdx: 0 };
        });
      }

      function extractCloudEntitlements(cloudRes) {
        var foundPro = null;
        var foundEink = null;
        if (!cloudRes) return { proEntitlement: null, einkEntitlement: null };
        var libs = [];
        if (cloudRes.library) libs.push(cloudRes.library);
        if (Array.isArray(cloudRes.alternateWorkspaces)) {
          cloudRes.alternateWorkspaces.forEach(function (w) {
            if (w && w.library && libs.indexOf(w.library) === -1) libs.push(w.library);
          });
        }
        for (var i = 0; i < libs.length; i++) {
          var lib = libs[i];
          if (!foundPro && lib.proEntitlement && lib.proEntitlement.purchaseJson && lib.proEntitlement.googleSignature) {
            foundPro = lib.proEntitlement;
          }
          if (!foundEink && lib.einkEntitlement && lib.einkEntitlement.deviceCode && lib.einkEntitlement.licenseKey) {
            foundEink = lib.einkEntitlement;
          }
        }
        return { proEntitlement: foundPro, einkEntitlement: foundEink };
      }

      function loadGatedBundleScript(opts) {
        if (typeof window.__DXS_WEB_READER_BOOT__ === "function") {
          return Promise.resolve(true);
        }
        var ticket = opts && opts.ticket ? String(opts.ticket).trim() : "";
        var token = opts && opts.token ? String(opts.token).trim() : "";
        var integrity = opts && opts.integrity ? String(opts.integrity).trim() : "";
        var qs = ticket
          ? ("ticket=" + encodeURIComponent(ticket))
          : ("token=" + encodeURIComponent(token));
        return new Promise(function (resolve, reject) {
          var s = document.createElement("script");
          s.src = WORKER_BASE + "/api/v1/web-reader/bundle?" + qs;
          s.async = true;
          s.crossOrigin = "anonymous";
          if (integrity) {
            s.integrity = integrity;
          }
          s.onload = function () {
            try { s.remove(); } catch (_) {}
            if (typeof window.__DXS_WEB_READER_BOOT__ !== "function") {
              reject(new Error("核心閱讀器初始化異常，請重新整理後再試。"));
              return;
            }
            resolve(true);
          };
          s.onerror = function () {
            try { s.remove(); } catch (_) {}
            var bErr = new Error("核心閱讀器載入或完整性驗證（SRI）失敗，請重新登入。");
            bErr.status = 403;
            bErr.isBundleAuth = true;
            reject(bErr);
          };
          document.head.appendChild(s);
        });
      }

      async function tryRefreshCloudTokenOn401(canReuseWorker, auth401RetryCount) {
        var usedRetries = Number(auth401RetryCount || 0);
        if (usedRetries >= 1) {
          return false;
        }
        if (currentSession.provider === "dropbox" && currentSession.refreshToken) {
          var refreshed = await refreshDropboxAccessToken(currentSession.refreshToken);
          if (refreshed && refreshed.accessToken) {
            currentSession.accessToken = refreshed.accessToken;
            currentSession.accessExpiresAt = refreshed.accessExpiresAt;
            savePersistedSession(currentSession);
            await verifyPassAndBootReader("", canReuseWorker, usedRetries + 1);
            return true;
          }
        }
        if (currentSession.provider === "onedrive" && currentSession.refreshToken) {
          var odRefreshed = await refreshOneDriveAccessToken(currentSession.refreshToken, currentSession.onedriveClientId);
          if (odRefreshed && odRefreshed.accessToken) {
            currentSession.accessToken = odRefreshed.accessToken;
            currentSession.refreshToken = odRefreshed.refreshToken || currentSession.refreshToken;
            currentSession.accessExpiresAt = odRefreshed.accessExpiresAt;
            savePersistedSession(currentSession);
            await verifyPassAndBootReader("", canReuseWorker, usedRetries + 1);
            return true;
          }
        }
        if (currentSession.provider === "google" && currentSession.email) {
          clearPersistedSession(currentSession);
          updateQuickResumeCard(loadPersistedSession());
          showStatus("", false);
          return true;
        }
        return false;
      }

      async function verifyPassAndBootReader(claimOpt, reuseExistingWorkerToken, _auth401RetryCount) {
        var auth401RetryCount = Number(_auth401RetryCount || 0);
        entitleGateCard.style.display = "none";
        var inviteCode = "";
        var einkClaim = null;
        var forceRecheckCloud = false;
        if (typeof claimOpt === "string") {
          inviteCode = claimOpt.trim();
        } else if (claimOpt && typeof claimOpt === "object") {
          inviteCode = String(claimOpt.inviteCode || "").trim();
          einkClaim = claimOpt.einkClaim || null;
          forceRecheckCloud = Boolean(claimOpt.forceRecheckCloud);
        }

        var canReuseWorker = Boolean(
          !inviteCode &&
          !einkClaim &&
          !forceRecheckCloud &&
          reuseExistingWorkerToken &&
          currentSession.workerToken &&
          currentSession.workerExpiresAt > Date.now() + 60000
        );
        var authData = null;
        var freshBundleTicket = "";
        var freshBundleIntegrity = "";
        var preloadedCloudResult = null;

        try {
          // Always start loading cloud library immediately so existing users load in parallel
          // and first-time Google Play / E-Ink Pro buyers can auto-claim without double-fetching!
          var cloudPromise = loadCloudWorkspaceAndLibrary();
          // Prevent unhandled rejection before awaiting cloudPromise
          cloudPromise.catch(function () {});

          if (canReuseWorker) {
            showStatus("⚡ 已自動恢復登入狀態，正在開啟雲端書櫃…", false);
          } else {
            showStatus(
              einkClaim
                ? "⏳ 正在驗證電子紙買斷資格並綁定至您的雲端帳號…"
                : (inviteCode
                    ? "⏳ 正在核銷通行碼並永久綁定至您的雲端帳號…"
                    : "⏳ 正在核對《讀欣樹・完整買斷版》網頁閱讀權限…"),
              false
            );
            var reqBody = {
              provider: currentSession.provider,
              accessToken: currentSession.accessToken
            };
            if (inviteCode) reqBody.inviteCode = inviteCode;
            if (einkClaim) reqBody.einkClaim = einkClaim;

            var authResp = await fetch(WORKER_BASE + "/api/v1/web-reader/auth", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(reqBody)
            });
            authData = await authResp.json();

            if (authResp.status === 401) {
              var verifiedMail401 = authData.verifiedEmail || "";
              if (verifiedMail401) currentSession.email = verifiedMail401;
              var recovered = await tryRefreshCloudTokenOn401(reuseExistingWorkerToken, auth401RetryCount);
              if (recovered) return;
              showStatus(authData.error || "雲端登入憑證無效或重試後仍過期（HTTP 401），請重新點擊登入。", true);
              return;
            }

            // If not yet in KV (and not explicitly revoked!) and user didn't submit manual code, inspect synced cloud library for Play/E-Ink Pro receipt!
            var isRevokedReason = authData && (
              authData.reason === "PASS_REVOKED" ||
              authData.reason === "PLAY_ENTITLEMENT_REVOKED" ||
              authData.reason === "EINK_DEVICE_REVOKED" ||
              authData.reason === "CODE_REVOKED"
            );
            if ((!authResp.ok || !authData.entitled || !authData.sessionToken) && !inviteCode && !einkClaim && !isRevokedReason) {
              try {
                preloadedCloudResult = await cloudPromise;
              } catch (cloudPreErr) {
                if (cloudPreErr && cloudPreErr.status === 401) {
                  var rec2 = await tryRefreshCloudTokenOn401(false, auth401RetryCount);
                  if (rec2) return;
                }
                preloadedCloudResult = null;
              }
              var cloudEnts = extractCloudEntitlements(preloadedCloudResult);
              if (cloudEnts.proEntitlement || cloudEnts.einkEntitlement) {
                showStatus("⏳ 已從雲端同步紀錄偵測到完整買斷版憑證，正在自動開通網頁閱讀器…", false);
                var autoBody = {
                  provider: currentSession.provider,
                  accessToken: currentSession.accessToken
                };
                if (cloudEnts.proEntitlement) autoBody.proEntitlement = cloudEnts.proEntitlement;
                if (cloudEnts.einkEntitlement) autoBody.einkEntitlement = cloudEnts.einkEntitlement;
                authResp = await fetch(WORKER_BASE + "/api/v1/web-reader/auth", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(autoBody)
                });
                authData = await authResp.json();
              }
            }

            if (!authResp.ok || !authData.entitled || !authData.sessionToken) {
              var verifiedMail = authData.verifiedEmail || "";
              currentSession.email = verifiedMail;
              // Clear invalid auto-filled pending code so user can correct it
              if (inviteCode) setPendingInviteCode("");
              showStatus("", false);
              entitleGateMsg.textContent =
                (authData.error || "此雲端帳號尚未偵測到《讀欣樹・完整買斷版》授權紀錄。") +
                (verifiedMail ? ("（目前登入帳號：" + verifiedMail + "）") : "");
              gateEmailMirror.textContent = verifiedMail || "您登入的雲端帳號";
              if (einkCredInput && !einkCredInput.value.trim() && verifiedMail) {
                einkCredInput.placeholder = verifiedMail + " 或 DXS1-...";
              }
              entitleGateCard.style.display = "block";
              return;
            }

            // Pass verified! Clear any pending invite code and save persisted session
            setPendingInviteCode("");
            try { sessionStorage.removeItem("dxs_wr_pending_device"); } catch (_) {}
            pendingInviteBanner.style.display = "none";
            currentSession.email = authData.verifiedEmail || currentSession.email || "";
            currentSession.displayName = authData.displayName || currentSession.displayName || "";
            currentSession.entitlementLabel = authData.entitlementLabel || "完整買斷版網頁權限";
            currentSession.workerToken = authData.sessionToken;
            currentSession.workerExpiresAt = Number(authData.expiresAt || (Date.now() + 11 * 3600 * 1000));
            freshBundleTicket = String(authData.bundleTicket || "");
            freshBundleIntegrity = String(authData.bundleIntegrity || "");
            try { sessionStorage.setItem("dxs_wr_token", authData.sessionToken); } catch (_) {}
            savePersistedSession(currentSession);

            showStatus(
              (authData.newlyActivated ? "🎉 已驗證完整買斷版資格並永久開通！" : "✅ 買斷權限驗證通過") +
              "（" + currentSession.entitlementLabel + "），正在讀取雲端書櫃與載入閱讀器…",
              false
            );
          }

          var bundlePromise = loadGatedBundleScript({
            ticket: freshBundleTicket,
            token: currentSession.workerToken,
            integrity: freshBundleIntegrity
          });

          var results;
          try {
            results = await Promise.all([
              preloadedCloudResult ? Promise.resolve(preloadedCloudResult) : cloudPromise,
              bundlePromise
            ]);
          } catch (loadErr) {
            if (canReuseWorker && loadErr && loadErr.isBundleAuth) {
              currentSession.workerToken = "";
              currentSession.workerExpiresAt = 0;
              return verifyPassAndBootReader("", false, auth401RetryCount);
            }
            if (loadErr && loadErr.status === 401) {
              var recoveredLoad = await tryRefreshCloudTokenOn401(canReuseWorker, auth401RetryCount);
              if (recoveredLoad) return;
            }
            throw loadErr;
          }

          currentSession.workspace = results[0].workspace;
          currentSession.initialLibrary = results[0].library;
          currentSession.alternateWorkspaces = results[0].alternateWorkspaces || [];
          currentSession.activeWsIdx = Number(results[0].activeWsIdx || 0);
          currentSession.workspacePrefKey = results[0].workspacePrefKey || "";

          if (typeof window.__DXS_WEB_READER_BOOT__ !== "function") {
            throw new Error("核心閱讀器初始化異常，請重新整理後再試。");
          }

          showStatus("", false);
          gateContainer.style.display = "none";
          entitleGateCard.style.display = "none";
          if (quickResumeCard) quickResumeCard.style.display = "none";

          var resolvedProviderLabel = currentSession.provider === "dropbox"
            ? "📦 Dropbox"
            : (currentSession.provider === "onedrive"
                ? "🟦 OneDrive"
                : (GOOGLE_PROFILES[currentSession.googleEdition] || GOOGLE_PROFILES.standard).providerLabel);

          window.__DXS_WEB_READER_BOOT__({
            mountEl: readerMount,
            provider: currentSession.provider,
            googleEdition: currentSession.googleEdition,
            providerLabel: resolvedProviderLabel,
            accessToken: currentSession.accessToken,
            email: currentSession.email,
            displayName: currentSession.displayName,
            entitlementLabel: currentSession.entitlementLabel || "網頁閱讀終身通行證",
            initialLibrary: currentSession.initialLibrary,
            workspace: currentSession.workspace,
            alternateWorkspaces: currentSession.alternateWorkspaces,
            activeWsIdx: currentSession.activeWsIdx,
            workspacePrefKey: currentSession.workspacePrefKey,
            onRefreshAccessToken: async function () {
              if (currentSession.provider === "dropbox" && currentSession.refreshToken) {
                var nextTok = await refreshDropboxAccessToken(currentSession.refreshToken);
                if (nextTok && nextTok.accessToken) {
                  currentSession.accessToken = nextTok.accessToken;
                  currentSession.accessExpiresAt = nextTok.accessExpiresAt;
                  savePersistedSession(currentSession);
                  return nextTok.accessToken;
                }
              }
              if (currentSession.provider === "onedrive" && currentSession.refreshToken) {
                var nextOd = await refreshOneDriveAccessToken(currentSession.refreshToken, currentSession.onedriveClientId);
                if (nextOd && nextOd.accessToken) {
                  currentSession.accessToken = nextOd.accessToken;
                  currentSession.refreshToken = nextOd.refreshToken || currentSession.refreshToken;
                  currentSession.accessExpiresAt = nextOd.accessExpiresAt;
                  savePersistedSession(currentSession);
                  return nextOd.accessToken;
                }
              }
              return "";
            },
            onRequestGoogleReauth: function (emailHint, edition) {
              return requestGoogleReauthInPlace(emailHint, edition);
            },
            onSwitchGoogleEdition: function (targetEd) {
              var nextEd = targetEd === "friends" ? "friends" : "standard";
              var prevMail = currentSession.email || "";
              setGoogleEdition(nextEd, true);
              resetToGate(
                nextEd === "friends"
                  ? "🤝 正在切換至「親友版 Google Drive 專屬通道」，請於彈出視窗完成授權…"
                  : "☁️ 正在切回「正式版／電子紙版 Google Drive 通道」，請於彈出視窗完成授權…",
                false,
                { keepGoogleHint: false }
              );
              initGisIfReady();
              var client = getOrCreateTokenClient(nextEd);
              if (client) {
                activeAuthGoogleEdition = nextEd;
                var reqOpts = { prompt: "" };
                if (prevMail) reqOpts.hint = prevMail;
                client.requestAccessToken(reqOpts);
              }
            },
            onSignOut: function () {
              if (currentSession.provider === "google" && currentSession.accessToken && window.google && window.google.accounts && window.google.accounts.oauth2) {
                try { window.google.accounts.oauth2.revoke(currentSession.accessToken, function () {}); } catch (_) {}
              } else if (currentSession.provider === "dropbox" && currentSession.accessToken) {
                try {
                  fetch("https://api.dropboxapi.com/2/auth/token/revoke", {
                    method: "POST",
                    headers: { Authorization: "Bearer " + currentSession.accessToken }
                  }).catch(function () {});
                } catch (_) {}
              }
              resetToGate("已安全登出並清除本機登入憑證。", false, { clearWorkspacePrefs: true });
            },
            onAuthExpired: function (msg) {
              var isGoogle = currentSession.provider === "google";
              resetToGate(
                isGoogle ? "" : (msg || "雲端權杖已過期，請重新登入繼續閱讀。"),
                !isGoogle,
                { keepGoogleHint: isGoogle }
              );
            },
            onTrackEvent: function (ev) {
              if (window.dxsTrackEvent) window.dxsTrackEvent(ev);
            }
          });
        } catch (err) {
          showStatus("❌ 驗證或載入失敗：" + (err && err.message ? err.message : String(err)), true);
        }
      }

      async function tryAutoRestoreSession() {
        var saved = loadPersistedSession();
        if (!saved || !saved.provider) return;

        if (saved.provider === "dropbox") {
          currentSession.provider = "dropbox";
          currentSession.googleEdition = "standard";
          currentSession.accessToken = saved.accessToken || "";
          currentSession.accessExpiresAt = Number(saved.accessExpiresAt || 0);
          currentSession.refreshToken = saved.refreshToken || "";
          currentSession.email = saved.email || "";
          currentSession.displayName = saved.displayName || "";
          currentSession.entitlementLabel = saved.entitlementLabel || "網頁閱讀終身通行證";
          currentSession.workerToken = saved.workerToken || "";
          currentSession.workerExpiresAt = Number(saved.workerExpiresAt || 0);

          if (currentSession.accessToken && currentSession.accessExpiresAt > Date.now() + 30000) {
            await verifyPassAndBootReader("", true);
            return;
          }
          if (currentSession.refreshToken) {
            showStatus("⚡ 正在自動續期 Dropbox 登入狀態…", false);
            var refreshed = await refreshDropboxAccessToken(currentSession.refreshToken);
            if (refreshed && refreshed.accessToken) {
              currentSession.accessToken = refreshed.accessToken;
              currentSession.accessExpiresAt = refreshed.accessExpiresAt;
              savePersistedSession(currentSession);
              await verifyPassAndBootReader("", true);
              return;
            }
            clearPersistedSession(null);
            showStatus("上次的 Dropbox 登入授權已失效，請重新點擊 Dropbox 登入。", false);
          }
          return;
        }

        if (saved.provider === "onedrive") {
          currentSession.provider = "onedrive";
          currentSession.googleEdition = "standard";
          currentSession.onedriveClientId = saved.onedriveClientId || resolveOneDriveClientId();
          currentSession.accessToken = saved.accessToken || "";
          currentSession.accessExpiresAt = Number(saved.accessExpiresAt || 0);
          currentSession.refreshToken = saved.refreshToken || "";
          currentSession.email = saved.email || "";
          currentSession.displayName = saved.displayName || "";
          currentSession.entitlementLabel = saved.entitlementLabel || "網頁閱讀終身通行證";
          currentSession.workerToken = saved.workerToken || "";
          currentSession.workerExpiresAt = Number(saved.workerExpiresAt || 0);

          if (currentSession.accessToken && currentSession.accessExpiresAt > Date.now() + 30000) {
            await verifyPassAndBootReader("", true);
            return;
          }
          if (currentSession.refreshToken) {
            showStatus("⚡ 正在自動續期 OneDrive 登入狀態…", false);
            var odRef = await refreshOneDriveAccessToken(currentSession.refreshToken, currentSession.onedriveClientId);
            if (odRef && odRef.accessToken) {
              currentSession.accessToken = odRef.accessToken;
              currentSession.refreshToken = odRef.refreshToken || currentSession.refreshToken;
              currentSession.accessExpiresAt = odRef.accessExpiresAt;
              savePersistedSession(currentSession);
              await verifyPassAndBootReader("", true);
              return;
            }
            clearPersistedSession(null);
            showStatus("上次的 OneDrive 登入授權已失效，請重新點擊 OneDrive 登入。", false);
          }
          return;
        }

        if (saved.provider === "google") {
          var savedEd = saved.googleEdition === "friends" ? "friends" : "standard";
          setGoogleEdition(savedEd, false);
          if (saved.accessToken && Number(saved.accessExpiresAt || 0) > Date.now() + 30000) {
            currentSession.provider = "google";
            currentSession.googleEdition = savedEd;
            currentSession.accessToken = saved.accessToken;
            currentSession.accessExpiresAt = Number(saved.accessExpiresAt || 0);
            currentSession.refreshToken = "";
            currentSession.email = saved.email || "";
            currentSession.displayName = saved.displayName || "";
            currentSession.entitlementLabel = saved.entitlementLabel || "網頁閱讀終身通行證";
            currentSession.workerToken = saved.workerToken || "";
            currentSession.workerExpiresAt = Number(saved.workerExpiresAt || 0);
            await verifyPassAndBootReader("", true);
          } else if (saved.email) {
            updateQuickResumeCard(saved);
          }
        }
      }

      gateSignOutBtn.addEventListener("click", function () {
        resetToGate("已登出雲端帳號，請選擇其他帳號重新登入。", false, { clearWorkspacePrefs: true });
      });

      if (recheckCloudProBtn) {
        recheckCloudProBtn.addEventListener("click", function () {
          if (!currentSession.accessToken) {
            resetToGate("請先登入您的 Google Drive、Dropbox 或 OneDrive 雲端帳號。", true);
            return;
          }
          recheckCloudProBtn.disabled = true;
          recheckCloudProBtn.textContent = "⏳ 正在重新讀取雲端同步買斷憑證…";
          verifyPassAndBootReader({ forceRecheckCloud: true }, false).finally(function () {
            recheckCloudProBtn.disabled = false;
            recheckCloudProBtn.textContent = "🔄 我已在手機同步完成，重新檢查並自動開通";
          });
        });
      }

      function stripInvisibleAndSpace(raw) {
        return String(raw || "")
          .replace(/[\u0000-\u001F\u007F-\u009F\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\s\u00A0\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]+/g, "");
      }

      function sanitizeEinkCredentialInput(raw) {
        var cleaned = stripInvisibleAndSpace(raw);
        var normalizedDash = cleaned.replace(/[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g, "-").replace(/\uFF3F/g, "_");
        if (/^DXS1-/i.test(normalizedDash)) {
          return "DXS1-" + normalizedDash.slice(5);
        }
        return cleaned;
      }

      if (einkBindForm) {
        einkBindForm.addEventListener("submit", function (e) {
          e.preventDefault();
          if (!currentSession.accessToken) {
            resetToGate("請先登入您的 Google Drive、Dropbox 或 OneDrive 雲端帳號。", true);
            return;
          }
          var devVal = stripInvisibleAndSpace(einkDeviceInput.value);
          var credVal = sanitizeEinkCredentialInput(einkCredInput.value);
          einkDeviceInput.value = devVal;
          einkCredInput.value = credVal;
          if (!devVal || !credVal) return;
          einkBindBtn.disabled = true;
          einkBindBtn.textContent = "⏳ 驗證電子紙買斷資格中…";
          verifyPassAndBootReader({ einkClaim: { deviceCode: devVal, credential: credVal } }, false).finally(function () {
            einkBindBtn.disabled = false;
            einkBindBtn.textContent = "🔓 驗證電子紙買斷資格並綁定本帳號";
          });
        });
      }

      inviteRedeemForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!currentSession.accessToken) {
          resetToGate("請先登入您的 Google Drive、Dropbox 或 OneDrive 雲端帳號。", true);
          return;
        }
        var codeVal = stripInvisibleAndSpace(inviteCodeInput.value).replace(/[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g, "-");
        inviteCodeInput.value = codeVal;
        if (!codeVal) return;
        inviteRedeemBtn.disabled = true;
        inviteRedeemBtn.textContent = "⏳ 驗證並綁定中…";
        verifyPassAndBootReader(codeVal, false).finally(function () {
          inviteRedeemBtn.disabled = false;
          inviteRedeemBtn.textContent = "🎟️ 兌換受邀通行碼並永久綁定";
        });
      });

      document.addEventListener("DOMContentLoaded", function () {
        initRememberCheckbox();
        captureInviteCodeFromUrl();
        var gisScriptEl = document.getElementById("gisClientScript");
        if (gisScriptEl) {
          gisScriptEl.addEventListener("load", initGisIfReady);
        }
        initGisIfReady();
        var gisPollCount = 0;
        var gisPollTimer = setInterval(function () {
          gisPollCount++;
          initGisIfReady();
          if (gisLoaded || gisPollCount >= 40) clearInterval(gisPollTimer);
        }, 250);
        completeDropboxPkceIfReturning().then(function (handledDropboxCallback) {
          if (!handledDropboxCallback) {
            tryAutoRestoreSession();
          }
        });
      });
    })();
