/* 讀欣樹（DuXinShu）網頁版閱讀器：雲端 OAuth 2.0 PKCE 換證／續期與啟動前書櫃預讀模組
 * 自 web-reader-gate-client.js 無損拆離，專責處理 Google Drive / Dropbox / Microsoft OneDrive
 * 的授權網址組裝、PKCE Code 交換、Refresh Token 續期與 Sync/library_and_progress.json 啟動預讀（零 DOM 耦合）。
 */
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
  var FOLDER_MIME = "application/vnd.google-apps.folder";

  // ==================== GOOGLE DRIVE WORKSPACE DISCOVERY & PRELOAD ====================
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

  // ==================== DROPBOX & ONEDRIVE OAUTH 2.0 PKCE ====================
  function base64UrlBytes(bytes) {
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  async function buildDropboxPkceAuthUrl(redirectUri) {
    var verifierBytes = new Uint8Array(48);
    crypto.getRandomValues(verifierBytes);
    var verifier = base64UrlBytes(verifierBytes);
    var stateToken = "dbx_" + base64UrlBytes(crypto.getRandomValues(new Uint8Array(16)));
    var digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
    var challenge = base64UrlBytes(new Uint8Array(digest));

    sessionStorage.setItem("dxs_oauth_provider", "dropbox");
    sessionStorage.setItem("dxs_dbx_verifier", verifier);
    sessionStorage.setItem("dxs_dbx_state", stateToken);

    return "https://www.dropbox.com/oauth2/authorize" +
      "?client_id=" + encodeURIComponent(DROPBOX_APP_KEY) +
      "&response_type=code" +
      "&token_access_type=offline" +
      "&code_challenge=" + encodeURIComponent(challenge) +
      "&code_challenge_method=S256" +
      "&redirect_uri=" + encodeURIComponent(redirectUri) +
      "&state=" + encodeURIComponent(stateToken) +
      "&scope=" + encodeURIComponent("account_info.read files.metadata.read files.content.read files.content.write");
  }

  async function exchangeDropboxAuthorizationCode(code, verifier, redirectUri) {
    var form = new URLSearchParams();
    form.set("code", code);
    form.set("grant_type", "authorization_code");
    form.set("client_id", DROPBOX_APP_KEY);
    form.set("code_verifier", verifier);
    form.set("redirect_uri", redirectUri);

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
    return {
      accessToken: tokData.access_token,
      refreshToken: tokData.refresh_token || "",
      accountId: String(tokData.account_id || "").trim(),
      accessExpiresAt: Date.now() + Math.max(300, expiresInSec - 180) * 1000
    };
  }

  async function refreshDropboxAccessToken(refreshToken) {
    if (!refreshToken) return null;
    var form = new URLSearchParams();
    form.set("grant_type", "refresh_token");
    form.set("refresh_token", refreshToken);
    form.set("client_id", DROPBOX_APP_KEY);
    var resp;
    try {
      resp = await fetch("https://api.dropboxapi.com/oauth2/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: form.toString()
      });
    } catch (_) {
      return { networkError: true };
    }
    var data = await resp.json().catch(function () { return {}; });
    if (!resp.ok || !data.access_token) {
      if (resp.status >= 500) return { networkError: true };
      return null;
    }
    var expiresInSec = Number(data.expires_in || 14400);
    return {
      accessToken: data.access_token,
      accessExpiresAt: Date.now() + Math.max(300, expiresInSec - 180) * 1000
    };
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

  async function buildOneDrivePkceAuthUrl(clientId, redirectUri) {
    var effectiveCid = clientId || DEFAULT_ONEDRIVE_CLIENT_ID;
    var verifierBytes = new Uint8Array(48);
    crypto.getRandomValues(verifierBytes);
    var verifier = base64UrlBytes(verifierBytes);
    var stateToken = "od_" + base64UrlBytes(crypto.getRandomValues(new Uint8Array(16)));
    var digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
    var challenge = base64UrlBytes(new Uint8Array(digest));

    sessionStorage.setItem("dxs_oauth_provider", "onedrive");
    sessionStorage.setItem("dxs_od_verifier", verifier);
    sessionStorage.setItem("dxs_od_state", stateToken);
    sessionStorage.setItem("dxs_od_client_id", effectiveCid);

    return "https://login.microsoftonline.com/consumers/oauth2/v2.0/authorize" +
      "?client_id=" + encodeURIComponent(effectiveCid) +
      "&response_type=code" +
      "&response_mode=query" +
      "&redirect_uri=" + encodeURIComponent(redirectUri) +
      "&scope=" + encodeURIComponent(ONEDRIVE_SCOPES) +
      "&code_challenge=" + encodeURIComponent(challenge) +
      "&code_challenge_method=S256" +
      "&prompt=select_account" +
      "&state=" + encodeURIComponent(stateToken);
  }

  async function exchangeOneDriveAuthorizationCode(code, verifier, redirectUri, clientId) {
    var effectiveCid = clientId || DEFAULT_ONEDRIVE_CLIENT_ID;
    var odForm = new URLSearchParams();
    odForm.set("client_id", effectiveCid);
    odForm.set("grant_type", "authorization_code");
    odForm.set("code", code);
    odForm.set("redirect_uri", redirectUri);
    odForm.set("scope", ONEDRIVE_SCOPES);
    odForm.set("code_verifier", verifier);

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
    return {
      accessToken: odTokData.access_token,
      refreshToken: odTokData.refresh_token || "",
      accessExpiresAt: Date.now() + Math.max(300, odExpSec - 180) * 1000
    };
  }

  async function refreshOneDriveAccessToken(refreshToken, overrideCid) {
    if (!refreshToken) return null;
    var clientId = overrideCid || DEFAULT_ONEDRIVE_CLIENT_ID;
    var form = new URLSearchParams();
    form.set("client_id", clientId);
    form.set("grant_type", "refresh_token");
    form.set("refresh_token", refreshToken);
    form.set("scope", ONEDRIVE_SCOPES);
    var resp;
    try {
      resp = await fetch("https://login.microsoftonline.com/consumers/oauth2/v2.0/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: form.toString()
      });
    } catch (_) {
      return { networkError: true };
    }
    var data = await resp.json().catch(function () { return {}; });
    if (!resp.ok || !data.access_token) {
      if (resp.status >= 500) return { networkError: true };
      return null;
    }
    var expiresInSec = Number(data.expires_in || 3600);
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken,
      accessExpiresAt: Date.now() + Math.max(300, expiresInSec - 180) * 1000
    };
  }

  // ==================== ONEDRIVE WORKSPACE DISCOVERY & PRELOAD ====================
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

  window.__DXS_WEB_CLOUD_AUTH__ = {
    GOOGLE_PROFILES: GOOGLE_PROFILES,
    DROPBOX_APP_KEY: DROPBOX_APP_KEY,
    DEFAULT_ONEDRIVE_CLIENT_ID: DEFAULT_ONEDRIVE_CLIENT_ID,
    ONEDRIVE_SCOPES: ONEDRIVE_SCOPES,
    readGoogleLibraryAndWorkspace: readGoogleLibraryAndWorkspace,
    buildDropboxPkceAuthUrl: buildDropboxPkceAuthUrl,
    exchangeDropboxAuthorizationCode: exchangeDropboxAuthorizationCode,
    refreshDropboxAccessToken: refreshDropboxAccessToken,
    readDropboxLibrary: readDropboxLibrary,
    buildOneDrivePkceAuthUrl: buildOneDrivePkceAuthUrl,
    exchangeOneDriveAuthorizationCode: exchangeOneDriveAuthorizationCode,
    refreshOneDriveAccessToken: refreshOneDriveAccessToken,
    readOneDriveLibraryAndWorkspace: readOneDriveLibraryAndWorkspace,
    extractCloudEntitlements: extractCloudEntitlements,
    stripInvisibleAndSpace: stripInvisibleAndSpace,
    sanitizeEinkCredentialInput: sanitizeEinkCredentialInput
  };
})();
