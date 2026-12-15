/* 讀欣樹（DuXinShu）網頁版閱讀器專屬 Service Worker
 * 職責：
 * 1. 快取網頁閱讀器靜態外殼（web-reader.html、site.css、gate-client、圖示）與 4 項 SRI 鎖定之解析套件（JSZip / PDF.js / OpenCC），支援桌面／iPad PWA 秒開與斷網離線開書。
 * 2. 嚴格限制攔截範圍：不快取官網其他宣傳頁面，且對所有雲端硬碟 API（Google Drive / Dropbox / OneDrive）與授權驗證 API 一律保持純網路直連。
 * 3. 受保護核心閱讀模組（/api/v1/web-reader/bundle）採「網路優先（Network-First）＋ 撤銷立即清除」：
 *    - 有網路時必定先向 Worker 驗證；若收到撤銷／解綁（PASS_REVOKED / PASS_UNBOUND）立即刪除本機快取並回傳 403。
 *    - 僅在真實斷網（fetch 拋出網路例外）且前端持有有效離線通行租約（allow_offline=1）時回退至本機快取，並繼續由瀏覽器執行 SHA-384 SRI 完整性校驗。
 */
"use strict";

var SHELL_CACHE = "dxs-wr-shell-v2";
var CDN_CACHE = "dxs-wr-cdn-v1";
var AUTH_BUNDLE_CACHE = "dxs-wr-auth-bundle-v1";
var CANONICAL_BUNDLE_CACHE_URL = "https://duxinshu-license.duxinshu.workers.dev/__offline_cache__/web-reader-bundle-v1";

var SHELL_RELATIVE_PATHS = [
  "./web-reader.html",
  "./web-reader.webmanifest",
  "./site.css",
  "./web-reader-cloud-auth.js",
  "./web-reader-gate-client.js",
  "./site-assistant.js",
  "./assets/app-icon.png",
  "./assets/app-icon-192.png",
  "./assets/apple-touch-icon.png"
];

var PINNED_CDN_URLS = [
  "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js",
  "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js",
  "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js",
  "https://cdn.jsdelivr.net/npm/opencc-js@1.0.5/dist/umd/full.js"
];

function getScopeBaseUrl() {
  var raw = (self.registration && self.registration.scope) ? self.registration.scope : self.location.href;
  return new URL("./", raw);
}

function buildShellAssetSet() {
  var base = getScopeBaseUrl();
  var map = {};
  for (var i = 0; i < SHELL_RELATIVE_PATHS.length; i++) {
    var u = new URL(SHELL_RELATIVE_PATHS[i], base);
    map[u.pathname] = u.href;
  }
  return map;
}

function isPinnedCdnUrl(href) {
  return PINNED_CDN_URLS.indexOf(href) !== -1;
}

function isWorkerBundleRequest(url) {
  if (url.pathname !== "/api/v1/web-reader/bundle") return false;
  return (
    url.origin === "https://duxinshu-license.duxinshu.workers.dev" ||
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1"
  );
}

self.addEventListener("install", function (event) {
  event.waitUntil(
    Promise.all([
      caches.open(SHELL_CACHE).then(function (cache) {
        var base = getScopeBaseUrl();
        var tasks = SHELL_RELATIVE_PATHS.map(function (rel) {
          var targetUrl = new URL(rel, base).href;
          return fetch(new Request(targetUrl, { cache: "reload" }))
            .then(function (resp) {
              if (resp && resp.status === 200) {
                return cache.put(targetUrl, resp);
              }
            })
            .catch(function () {});
        });
        return Promise.all(tasks);
      }),
      caches.open(CDN_CACHE).then(function (cache) {
        var cdnTasks = PINNED_CDN_URLS.map(function (cdnUrl) {
          return cache.match(cdnUrl).then(function (existing) {
            if (existing) return;
            return fetch(new Request(cdnUrl, { mode: "cors", credentials: "omit" }))
              .then(function (resp) {
                if (resp && resp.status === 200 && resp.type === "cors") {
                  return cache.put(cdnUrl, resp);
                }
              })
              .catch(function () {});
          });
        });
        return Promise.all(cdnTasks);
      })
    ]).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  var keep = [SHELL_CACHE, CDN_CACHE, AUTH_BUNDLE_CACHE];
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(
        names.map(function (name) {
          if (name.indexOf("dxs-wr-") === 0 && keep.indexOf(name) === -1) {
            return caches.delete(name);
          }
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("message", function (event) {
  var data = event && event.data;
  if (!data || typeof data !== "object") return;
  if (data.type === "DXS_CLEAR_AUTH_CACHE") {
    event.waitUntil(caches.delete(AUTH_BUNDLE_CACHE));
  } else if (data.type === "DXS_SKIP_WAITING") {
    self.skipWaiting();
  }
});

function fetchWithOptionalTimeout(req, timeoutMs) {
  if (!timeoutMs || typeof AbortController === "undefined") {
    return fetch(req);
  }
  var ctrl = new AbortController();
  var timer = setTimeout(function () {
    try { ctrl.abort(); } catch (_) {}
  }, timeoutMs);
  return fetch(req, {
    mode: req.mode,
    credentials: req.credentials,
    headers: req.headers,
    redirect: req.redirect,
    signal: ctrl.signal
  }).finally(function () {
    clearTimeout(timer);
  });
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (!req || req.method !== "GET") return;

  var url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }

  // 1. Pinned jsDelivr CDN parsing libraries (Cache-First, CORS mode preserved for SHA-384 SRI)
  if (isPinnedCdnUrl(url.href)) {
    event.respondWith(
      caches.open(CDN_CACHE).then(function (cache) {
        return cache.match(url.href).then(function (cached) {
          if (cached) return cached;
          return fetch(new Request(url.href, { mode: "cors", credentials: "omit" })).then(function (resp) {
            if (resp && resp.status === 200 && resp.type === "cors") {
              cache.put(url.href, resp.clone()).catch(function () {});
            }
            return resp;
          });
        });
      })
    );
    return;
  }

  // 2. Gated core bundle (/api/v1/web-reader/bundle): Network-First + immediate revocation purge + offline fallback
  if (isWorkerBundleRequest(url)) {
    var allowOffline = url.searchParams.get("allow_offline") === "1";
    event.respondWith(
      fetchWithOptionalTimeout(req, allowOffline ? 3500 : 0)
        .then(function (resp) {
          if (resp && resp.status === 200) {
            var copy = resp.clone();
            caches.open(AUTH_BUNDLE_CACHE).then(function (cache) {
              return cache.put(CANONICAL_BUNDLE_CACHE_URL, copy);
            }).catch(function () {});
            return resp;
          }
          if (resp && (resp.status === 401 || resp.status === 403)) {
            var errClone = resp.clone();
            errClone.json().then(function (body) {
              var reason = body && body.reason ? String(body.reason) : "";
              if (reason === "PASS_REVOKED" || reason === "PASS_UNBOUND") {
                caches.delete(AUTH_BUNDLE_CACHE).catch(function () {});
              }
            }).catch(function () {});
          }
          return resp;
        })
        .catch(function (netErr) {
          if (!allowOffline) throw netErr;
          return caches.open(AUTH_BUNDLE_CACHE).then(function (cache) {
            return cache.match(CANONICAL_BUNDLE_CACHE_URL).then(function (cached) {
              if (cached) return cached;
              throw netErr;
            });
          });
        })
    );
    return;
  }

  // 3. Same-origin Web Reader static shell ONLY (Network-First -> Cache Fallback)
  var scopeBase = getScopeBaseUrl();
  if (url.origin !== scopeBase.origin) return;

  var shellMap = buildShellAssetSet();
  var canonicalAssetUrl = shellMap[url.pathname];
  if (!canonicalAssetUrl) return;

  event.respondWith(
    fetch(req)
      .then(function (resp) {
        if (resp && resp.status === 200) {
          var copy = resp.clone();
          caches.open(SHELL_CACHE).then(function (cache) {
            cache.put(canonicalAssetUrl, copy).catch(function () {});
          }).catch(function () {});
        }
        return resp;
      })
      .catch(function (netErr) {
        return caches.open(SHELL_CACHE).then(function (cache) {
          return cache.match(canonicalAssetUrl).then(function (cached) {
            if (cached) return cached;
            throw netErr;
          });
        });
      })
  );
});
