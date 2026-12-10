/* 《讀欣樹 DuXinShu Reader》實機 14 款護眼紙色 × 12 款向量邊框 × 直橫排 × 電子紙高對比 互動預覽台 */
(function () {
  "use strict";

  var PAPER_THEMES = [
    { id: "WARM_RICE_PAPER", label: "溫潤宣紙", bg: "#F7F3E8", fg: "#232B25", sub: "#6B746B", bd: "#9E7B40", bdSub: "rgba(158,123,64,0.52)", dark: false },
    { id: "IVORY_SILK", label: "象牙絲絨", bg: "#FCFBF7", fg: "#222426", sub: "#6E7378", bd: "#8C734B", bdSub: "rgba(140,115,75,0.50)", dark: false },
    { id: "OAT_LATTE", label: "燕麥暖茶", bg: "#F4E9DA", fg: "#31251C", sub: "#776352", bd: "#946137", bdSub: "rgba(148,97,55,0.52)", dark: false },
    { id: "VINTAGE_PARCHMENT", label: "古籍羊皮", bg: "#EDE2CC", fg: "#33261B", sub: "#735F4D", bd: "#8C5D2B", bdSub: "rgba(140,93,43,0.52)", dark: false },
    { id: "DEWDROP_SAGE", label: "晨露松青", bg: "#E6EFE8", fg: "#1C2E24", sub: "#5A7265", bd: "#36634B", bdSub: "rgba(54,99,75,0.50)", dark: false },
    { id: "MISTY_CELADON", label: "煙雨天青", bg: "#E6EFF2", fg: "#1D2D33", sub: "#5B727B", bd: "#366D7E", bdSub: "rgba(54,109,126,0.50)", dark: false },
    { id: "SAKURA_BLOSSOM", label: "櫻粉花箋", bg: "#FCF0F2", fg: "#382428", sub: "#7E5F66", bd: "#B86478", bdSub: "rgba(184,100,120,0.52)", dark: false },
    { id: "LAVENDER_MIST", label: "霧紫香箋", bg: "#F1EEF8", fg: "#282336", sub: "#6B6380", bd: "#6F5B9E", bdSub: "rgba(111,91,158,0.50)", dark: false },
    { id: "CANDLELIGHT_AMBER", label: "燭光夜讀", bg: "#1E1813", fg: "#E6D6C1", sub: "#9A8772", bd: "#D49A54", bdSub: "rgba(212,154,84,0.56)", dark: true },
    { id: "MIDNIGHT_PINE", label: "靜夜深林", bg: "#131D17", fg: "#D6E2DA", sub: "#7E9487", bd: "#C8A75B", bdSub: "rgba(200,167,91,0.56)", dark: true },
    { id: "STARRY_NAVY", label: "星夜深海", bg: "#121924", fg: "#D6E0ED", sub: "#7D90A7", bd: "#88B2DC", bdSub: "rgba(136,178,220,0.55)", dark: true },
    { id: "CHARCOAL_DARK", label: "石墨暗夜", bg: "#18181A", fg: "#DADADA", sub: "#88888D", bd: "#C8A75B", bdSub: "rgba(200,167,91,0.56)", dark: true },
    { id: "OLED_PURE_BLACK", label: "極夜純黑", bg: "#000000", fg: "#CFCFCF", sub: "#7A7A7A", bd: "#B39758", bdSub: "rgba(179,151,88,0.52)", dark: true },
    { id: "EINK_PURE_WHITE", label: "電子紙純白", bg: "#FFFFFF", fg: "#000000", sub: "#222222", bd: "#000000", bdSub: "#444444", dark: false }
  ];

  var BORDER_STYLES = [
    { id: "GILDED_BOTANICAL", label: "鎏金花葉" },
    { id: "INK_BAMBOO_SCROLL", label: "松竹書卷" },
    { id: "ART_DECO_ARCH", label: "星芒幾何" },
    { id: "FOREST_VINE", label: "森語藤蔓" },
    { id: "MOONLIT_LATTICE", label: "花窗雅韻" },
    { id: "MINIMAL_DOUBLE_RULE", label: "極簡雙線" },
    { id: "SAKURA_WHISPER", label: "落櫻花箋" },
    { id: "STARLIGHT_CRESCENT", label: "星月童話" },
    { id: "COZY_CAT_PAW", label: "貓爪書語" },
    { id: "EX_LIBRIS_CROWN", label: "古典藏書票" },
    { id: "AUSPICIOUS_CLOUD", label: "祥雲瑞紋" },
    { id: "LACE_EYELET", label: "蕾絲花邊" },
    { id: "NONE", label: "無邊框" }
  ];

  var FONT_STYLES = [
    { id: "serif", label: "源雲明體（書卷宋體）", shortLabel: "源雲明體", stack: '"Noto Serif TC", "Songti TC", "PMingLiU", serif' },
    { id: "kai", label: "霞鶩文楷 TC", shortLabel: "霞鶩文楷", stack: '"Kaiti TC", "STKaiti", "BiauKai", "Noto Serif TC", serif' },
    { id: "sans", label: "清朗黑體", shortLabel: "清朗黑體", stack: '-apple-system, BlinkMacSystemFont, "Noto Sans TC", "PingFang TC", sans-serif' }
  ];

  function drawDiamond(ctx, cx, cy, r, color, filled, lineW) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
    if (filled !== false) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = lineW || 1;
      ctx.stroke();
    }
  }

  function drawStar4(ctx, cx, cy, r, color) {
    var ir = r * 0.32;
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = (i * Math.PI) / 4 - Math.PI / 2;
      var rad = i % 2 === 0 ? r : ir;
      var px = cx + Math.cos(a) * rad;
      var py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawLeaf(ctx, ox, oy, deg, len, hw, color) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.35, -hw * 1.4, len * 0.75, -hw * 0.8, len, 0);
    ctx.bezierCurveTo(len * 0.75, hw * 0.8, len * 0.35, hw * 1.4, 0, 0);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawBorder(ctx, w, h, borderId, p1, p2) {
    if (borderId === "NONE") return;
    var m = 11, inner = 18;
    ctx.lineCap = "round";

    if (borderId === "GILDED_BOTANICAL") {
      ctx.strokeStyle = p1;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(m, m, w - m * 2, h - m * 2);
      ctx.fillStyle = p2;
      for (var x = m + 48; x < w * 0.5 - 28; x += 9) {
        [x, w - x].forEach(function (px) {
          [inner, h - inner].forEach(function (py) {
            ctx.beginPath(); ctx.arc(px, py, 1.4, 0, Math.PI * 2); ctx.fill();
          });
        });
      }
      [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]].forEach(function (c) {
        drawDiamond(ctx, c[0] + 5 * c[2], c[1] + 5 * c[3], 3.2, p1, true);
        ctx.save();
        ctx.translate(c[0], c[1]);
        ctx.scale(c[2], c[3]);
        [[19, 13], [32, 17], [45, 22], [58, 17], [71, 13]].forEach(function (al) {
          drawLeaf(ctx, 9, 9, al[0], al[1], 2.8, p1);
        });
        ctx.restore();
      });
      drawDiamond(ctx, w * 0.5, inner, 3.4, p1, true);
      drawDiamond(ctx, w * 0.5, h - inner, 3.4, p1, true);
    } else if (borderId === "INK_BAMBOO_SCROLL") {
      ctx.strokeStyle = p1;
      ctx.lineWidth = 2.6;
      ctx.strokeRect(m, m, w - m * 2, h - m * 2);
      ctx.lineWidth = 1.1;
      ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
      [[inner, 1], [h - inner, -1]].forEach(function (ft) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 - 12, ft[0]);
        ctx.lineTo(w * 0.5 + 12, ft[0]);
        ctx.lineTo(w * 0.5 + 12, ft[0] + 7 * ft[1]);
        ctx.lineTo(w * 0.5, ft[0] + 3 * ft[1]);
        ctx.lineTo(w * 0.5 - 12, ft[0] + 7 * ft[1]);
        ctx.closePath();
        ctx.fillStyle = p1;
        ctx.fill();
      });
      drawLeaf(ctx, inner + 18, inner + 5, 24, 17, 2.4, p1);
      drawLeaf(ctx, w - inner - 18, h - inner - 5, 204, 17, 2.4, p1);
    } else if (borderId === "ART_DECO_ARCH") {
      ctx.strokeStyle = p2;
      ctx.lineWidth = 1.1;
      ctx.strokeRect(m, m, w - m * 2, h - m * 2);
      var st = 18;
      ctx.beginPath();
      ctx.moveTo(inner + st, inner);
      ctx.lineTo(w - inner - st, inner);
      ctx.lineTo(w - inner - st, inner + st * 0.5);
      ctx.lineTo(w - inner, inner + st * 0.5);
      ctx.lineTo(w - inner, h - inner - st * 0.5);
      ctx.lineTo(w - inner - st, h - inner - st * 0.5);
      ctx.lineTo(w - inner - st, h - inner);
      ctx.lineTo(inner + st, h - inner);
      ctx.lineTo(inner + st, h - inner - st * 0.5);
      ctx.lineTo(inner, h - inner - st * 0.5);
      ctx.lineTo(inner, inner + st * 0.5);
      ctx.lineTo(inner + st, inner + st * 0.5);
      ctx.closePath();
      ctx.strokeStyle = p1;
      ctx.lineWidth = 1.7;
      ctx.stroke();
      [[m + 7, m + 7], [w - m - 7, m + 7], [m + 7, h - m - 7], [w - m - 7, h - m - 7], [w * 0.5, inner], [w * 0.5, h - inner]].forEach(function (pt) {
        drawStar4(ctx, pt[0], pt[1], 6, p1);
      });
    } else if (borderId === "FOREST_VINE") {
      ctx.strokeStyle = p2;
      ctx.lineWidth = 1;
      ctx.strokeRect(m, m, w - m * 2, h - m * 2);
      roundRectPath(ctx, inner, inner, w - inner * 2, h - inner * 2, 22);
      ctx.strokeStyle = p1;
      ctx.lineWidth = 1.7;
      ctx.stroke();
      [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]].forEach(function (c) {
        ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(c[2], c[3]);
        drawLeaf(ctx, 12, 22, 16, 13, 2.8, p1);
        drawLeaf(ctx, 22, 12, 74, 13, 2.8, p1);
        drawLeaf(ctx, 15, 15, 45, 16, 3.2, p1);
        ctx.restore();
      });
      drawLeaf(ctx, w * 0.5, inner, -145, 13, 3, p1);
      drawLeaf(ctx, w * 0.5, inner, -35, 13, 3, p1);
    } else if (borderId === "MOONLIT_LATTICE" || borderId === "EX_LIBRIS_CROWN") {
      var bold = borderId === "EX_LIBRIS_CROWN" ? 2.2 : 1.1;
      ctx.strokeStyle = borderId === "EX_LIBRIS_CROWN" ? p1 : p2;
      ctx.lineWidth = bold;
      ctx.strokeRect(m, m, w - m * 2, h - m * 2);
      var cr = 16;
      ctx.beginPath();
      ctx.moveTo(inner + cr, inner);
      ctx.lineTo(w - inner - cr, inner);
      ctx.arc(w - inner, inner, cr, Math.PI, Math.PI * 0.5, true);
      ctx.lineTo(w - inner, h - inner - cr);
      ctx.arc(w - inner, h - inner, cr, Math.PI * 1.5, Math.PI, true);
      ctx.lineTo(inner + cr, h - inner);
      ctx.arc(inner, h - inner, cr, 0, Math.PI * 1.5, true);
      ctx.lineTo(inner, inner + cr);
      ctx.arc(inner, inner, cr, Math.PI * 0.5, 0, true);
      ctx.closePath();
      ctx.strokeStyle = p1;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      [[inner, inner], [w - inner, inner], [inner, h - inner], [w - inner, h - inner]].forEach(function (pt) {
        drawDiamond(ctx, pt[0], pt[1], 4, p1, borderId === "EX_LIBRIS_CROWN", 1.2);
      });
    } else if (borderId === "MINIMAL_DOUBLE_RULE") {
      [m, inner].forEach(function (ins, idx) {
        var ch = idx === 0 ? 11 : 8;
        ctx.beginPath();
        ctx.moveTo(ins + ch, ins); ctx.lineTo(w - ins - ch, ins); ctx.lineTo(w - ins, ins + ch);
        ctx.lineTo(w - ins, h - ins - ch); ctx.lineTo(w - ins - ch, h - ins); ctx.lineTo(ins + ch, h - ins);
        ctx.lineTo(ins, h - ins - ch); ctx.lineTo(ins, ins + ch); ctx.closePath();
        ctx.strokeStyle = idx === 0 ? p1 : p2;
        ctx.lineWidth = idx === 0 ? 1.6 : 1;
        ctx.stroke();
      });
      drawDiamond(ctx, w * 0.5, m, 3.2, p1, true);
      drawDiamond(ctx, w * 0.5, h - m, 3.2, p1, true);
    } else if (borderId === "SAKURA_WHISPER") {
      roundRectPath(ctx, m, m, w - m * 2, h - m * 2, 16);
      ctx.strokeStyle = p1; ctx.lineWidth = 1.5; ctx.stroke();
      roundRectPath(ctx, inner, inner, w - inner * 2, h - inner * 2, 12);
      ctx.strokeStyle = p2; ctx.lineWidth = 1; ctx.stroke();
      [[19, 19], [w - 19, 19], [19, h - 19], [w - 19, h - 19]].forEach(function (pt) {
        for (var p = 0; p < 5; p++) drawLeaf(ctx, pt[0], pt[1], p * 72 + 18, 9, 3.2, p1);
        ctx.beginPath(); ctx.arc(pt[0], pt[1], 2.2, 0, Math.PI * 2); ctx.fillStyle = p2; ctx.fill();
      });
    } else if (borderId === "STARLIGHT_CRESCENT") {
      roundRectPath(ctx, m, m, w - m * 2, h - m * 2, 13);
      ctx.strokeStyle = p1; ctx.lineWidth = 1.5; ctx.stroke();
      [[22, 22], [w - 22, 22], [22, h - 22], [w - 22, h - 22]].forEach(function (pt) {
        ctx.beginPath(); ctx.arc(pt[0], pt[1], 6.5, 0.3, Math.PI * 1.45);
        ctx.strokeStyle = p1; ctx.lineWidth = 2.2; ctx.stroke();
        drawStar4(ctx, pt[0] + (pt[0] < w * 0.5 ? 5 : -5), pt[1] + (pt[1] < h * 0.5 ? 4 : -4), 3.8, p1);
      });
      drawStar4(ctx, w * 0.5, (m + inner) * 0.5, 5, p1);
      drawStar4(ctx, w * 0.5, h - (m + inner) * 0.5, 5, p1);
    } else if (borderId === "COZY_CAT_PAW") {
      roundRectPath(ctx, m + 1, m + 2, w - (m + 1) * 2, h - (m + 2) * 2, 18);
      ctx.strokeStyle = p1; ctx.lineWidth = 1.6; ctx.stroke();
      [m + 34, w - m - 34].forEach(function (ex) {
        ctx.beginPath();
        ctx.moveTo(ex - 6, m + 2); ctx.lineTo(ex, m - 5); ctx.lineTo(ex + 6, m + 2);
        ctx.strokeStyle = p1; ctx.lineWidth = 1.6; ctx.stroke();
      });
      [[21, 22], [w - 21, 22], [21, h - 22], [w - 21, h - 22]].forEach(function (pt) {
        ctx.fillStyle = p1;
        ctx.beginPath(); ctx.arc(pt[0], pt[1] + 2, 3.8, 0, Math.PI * 2); ctx.fill();
        [[-4.2, -3], [0, -4.5], [4.2, -3]].forEach(function (toe) {
          ctx.beginPath(); ctx.arc(pt[0] + toe[0], pt[1] + toe[1], 1.8, 0, Math.PI * 2); ctx.fill();
        });
      });
    } else if (borderId === "AUSPICIOUS_CLOUD") {
      ctx.strokeStyle = p1; ctx.lineWidth = 1.6; ctx.strokeRect(m, m, w - m * 2, h - m * 2);
      ctx.strokeStyle = p2; ctx.lineWidth = 1; ctx.strokeRect(inner, inner, w - inner * 2, h - inner * 2);
      [[inner, inner, 1, 1], [w - inner, inner, -1, 1], [inner, h - inner, 1, -1], [w - inner, h - inner, -1, -1]].forEach(function (c) {
        ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(c[2], c[3]);
        ctx.beginPath();
        ctx.moveTo(0, 18);
        ctx.quadraticCurveTo(7, 19, 9, 13);
        ctx.quadraticCurveTo(16, 16, 13, 9);
        ctx.quadraticCurveTo(19, 7, 18, 0);
        ctx.strokeStyle = p1; ctx.lineWidth = 1.7; ctx.stroke();
        ctx.restore();
      });
    } else if (borderId === "LACE_EYELET") {
      roundRectPath(ctx, inner, inner, w - inner * 2, h - inner * 2, 8);
      ctx.strokeStyle = p1; ctx.lineWidth = 1.4; ctx.stroke();
      var countX = Math.max(8, Math.floor((w - inner * 2) / 16));
      var stepX = (w - inner * 2) / countX;
      ctx.strokeStyle = p1; ctx.lineWidth = 1.1;
      for (var i = 0; i < countX; i++) {
        var x0 = inner + i * stepX, xm = x0 + stepX * 0.5, x1 = x0 + stepX;
        ctx.beginPath(); ctx.moveTo(x0, inner); ctx.quadraticCurveTo(xm, inner - 10, x1, inner); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0, h - inner); ctx.quadraticCurveTo(xm, h - inner + 10, x1, h - inner); ctx.stroke();
        ctx.fillStyle = p2;
        ctx.beginPath(); ctx.arc(xm, inner - 3.5, 1.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(xm, h - inner + 3.5, 1.2, 0, Math.PI * 2); ctx.fill();
      }
      var countY = Math.max(6, Math.floor((h - inner * 2) / 16));
      var stepY = (h - inner * 2) / countY;
      for (var j = 0; j < countY; j++) {
        var y0 = inner + j * stepY, ym = y0 + stepY * 0.5, y1 = y0 + stepY;
        ctx.beginPath(); ctx.moveTo(inner, y0); ctx.quadraticCurveTo(inner - 10, ym, inner, y1); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(w - inner, y0); ctx.quadraticCurveTo(w - inner + 10, ym, w - inner, y1); ctx.stroke();
      }
    }
  }

  function initReadingPreviewer() {
    var root = document.getElementById("interactiveReadingPreviewer");
    if (!root) return;

    var state = {
      paperIdx: 0,
      borderIdx: 0,
      fontIdx: 0,
      vertical: true,
      einkMode: false
    };

    root.innerHTML =
      '<div class="rp-shell">' +
        '<div class="rp-controls">' +
          '<div class="rp-group">' +
            '<div class="rp-label">① 點選閱讀紙張色票（14 款實機色碼）：</div>' +
            '<div class="rp-swatches" id="rpPaperList"></div>' +
          '</div>' +
          '<div class="rp-group">' +
            '<div class="rp-label">② 點選書頁裝飾邊框 <span class="nw">（12 款向量邊框＋無邊框）：</span></div>' +
            '<div class="rp-pills" id="rpBorderList"></div>' +
          '</div>' +
          '<div class="rp-group rp-toggles">' +
            '<button type="button" class="rp-toggle-btn active" id="rpBtnVert">📜 繁體右起直書</button>' +
            '<button type="button" class="rp-toggle-btn" id="rpBtnHoriz">📖 橫排兩端對齊</button>' +
            '<button type="button" class="rp-toggle-btn" id="rpBtnFont">🔤 字體：源雲明體</button>' +
            '<button type="button" class="rp-toggle-btn eink-btn" id="rpBtnEink">🖥️ E-Ink 模式：關</button>' +
          '</div>' +
        '</div>' +
        '<div class="rp-stage-wrap">' +
          '<canvas id="rpCanvas" class="rp-canvas" aria-label="讀欣樹實機紙色邊框與直橫排互動預覽畫布"></canvas>' +
        '</div>' +
      '</div>';

    var paperListEl = root.querySelector("#rpPaperList");
    var borderListEl = root.querySelector("#rpBorderList");
    var btnVert = root.querySelector("#rpBtnVert");
    var btnHoriz = root.querySelector("#rpBtnHoriz");
    var btnFont = root.querySelector("#rpBtnFont");
    var btnEink = root.querySelector("#rpBtnEink");
    var canvas = root.querySelector("#rpCanvas");

    function renderControls() {
      paperListEl.innerHTML = "";
      PAPER_THEMES.forEach(function (pt, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rp-swatch-chip" + (state.paperIdx === idx && !state.einkMode ? " active" : "");
        btn.innerHTML =
          '<span class="rp-dot" style="background:' + pt.bg + ";border-color:" + pt.bd + ';"></span>' +
          "<span>" + pt.label + "</span>";
        btn.addEventListener("click", function () {
          state.paperIdx = idx;
          state.einkMode = pt.id === "EINK_PURE_WHITE";
          renderControls();
          drawPreview();
        });
        paperListEl.appendChild(btn);
      });

      borderListEl.innerHTML = "";
      BORDER_STYLES.forEach(function (bs, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rp-border-chip" + (state.borderIdx === idx ? " active" : "");
        btn.textContent = bs.label;
        btn.addEventListener("click", function () {
          state.borderIdx = idx;
          renderControls();
          drawPreview();
        });
        borderListEl.appendChild(btn);
      });

      btnVert.className = "rp-toggle-btn" + (state.vertical ? " active" : "");
      btnHoriz.className = "rp-toggle-btn" + (!state.vertical ? " active" : "");
      btnFont.textContent = "🔤 字體：" + FONT_STYLES[state.fontIdx].shortLabel;
      btnEink.className = "rp-toggle-btn eink-btn" + (state.einkMode ? " active" : "");
      btnEink.textContent = state.einkMode ? "🖥️ E-Ink 模式：開 ✓" : "🖥️ E-Ink 模式：關";
    }

    function drawPreview() {
      var W = 520, H = 310;
      var rect = canvas.getBoundingClientRect();
      var cssW = Math.max(260, Math.round(rect.width || 480));
      var cssH = Math.round((cssW * H) / W);
      var dpr = Math.min(window.devicePixelRatio || 1, 3);
      var tw = Math.round(cssW * dpr);
      var th = Math.round(cssH * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }

      var ctx = canvas.getContext("2d");
      ctx.save();
      ctx.scale(tw / W, th / H);

      var theme = state.einkMode ? PAPER_THEMES[13] : PAPER_THEMES[state.paperIdx];
      var border = BORDER_STYLES[state.borderIdx];
      var fontObj = FONT_STYLES[state.fontIdx];

      var bg = state.einkMode ? "#FFFFFF" : theme.bg;
      var fg = state.einkMode ? "#000000" : theme.fg;
      var sub = state.einkMode ? "#222222" : theme.sub;
      var p1 = state.einkMode ? "#000000" : theme.bd;
      var p2 = state.einkMode ? "#444444" : theme.bdSub;

      ctx.clearRect(0, 0, W, H);
      roundRectPath(ctx, 1, 1, W - 2, H - 2, 14);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = state.einkMode ? "#000000" : p2;
      ctx.lineWidth = state.einkMode ? 2 : 1.2;
      ctx.stroke();

      drawBorder(ctx, W, H, border.id, p1, p2);

      // 書眉與頁尾資訊
      ctx.fillStyle = sub;
      ctx.font = '600 10.5px -apple-system, "Noto Sans TC", sans-serif';
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      ctx.fillText("《林間讀書札記》 · 第一章 展卷儀式", 34, 27, 260);
      ctx.textAlign = "right";
      ctx.fillText((state.einkMode ? "E-Ink 純白高對比" : theme.label) + " × " + border.label, W - 34, 27, 210);

      if (state.vertical) {
        var vCols = [
          ["︵", "卷", "一", "︶", "山", "中", "展", "卷"],
          ["﹁", "山", "中", "何", "事", "？", "松", "花"],
          ["釀", "酒", "，", "春", "水", "煎", "茶", "。"],
          ["﹂", "微", "風", "拂", "過", "樹", "梢", "，"],
          ["字", "句", "化", "作", "林", "間", "年", "輪"],
          ["，", "靜", "靜", "守", "護", "每", "一", "段"],
          ["專", "注", "閱", "讀", "的", "時", "光", "。"]
        ];
        ctx.fillStyle = fg;
        ctx.font = (state.einkMode ? "700 " : "600 ") + "17px " + fontObj.stack;
        ctx.textAlign = "center";
        var startColX = W - 58;
        var colGap = 58;
        for (var c = 0; c < vCols.length; c++) {
          var cx = startColX - c * colGap;
          for (var r = 0; r < vCols[c].length; r++) {
            ctx.fillText(vCols[c][r], cx, 56 + r * 26, 28);
          }
        }
      } else {
        ctx.fillStyle = fg;
        ctx.textAlign = "left";
        ctx.font = "700 18.5px " + fontObj.stack;
        ctx.fillText("山中何事？松花釀酒，春水煎茶。", 38, 66, W - 76);

        ctx.font = (state.einkMode ? "600 " : "500 ") + "14.5px " + fontObj.stack;
        var lines = [
          "　　晨光穿過樹梢落在溫潤的書頁上，每一種紙色與古典邊框都隨日夜光線自動調和對比。",
          "　　無論在手機、平板或電子紙閱讀器展卷，皆能自由微調字級、字距、行距與兩端對齊，享受宛如實體精裝書的沉浸閱讀體驗。"
        ];
        var cursorY = 110;
        lines.forEach(function (para) {
          var maxLineW = W - 76;
          var buf = "";
          for (var i = 0; i < para.length; i++) {
            var test = buf + para[i];
            if (ctx.measureText(test).width > maxLineW && buf.length > 0) {
              ctx.fillText(buf, 38, cursorY, maxLineW);
              buf = para[i];
              cursorY += 27;
            } else {
              buf = test;
            }
          }
          if (buf) {
            ctx.fillText(buf, 38, cursorY, maxLineW);
            cursorY += 32;
          }
        });
      }

      ctx.fillStyle = sub;
      ctx.font = '500 10.2px -apple-system, "Noto Sans TC", sans-serif';
      ctx.textAlign = "left";
      ctx.fillText(state.vertical ? "右起直書 · 標點自動置中轉正" : "橫排閱讀 · 首行縮排兩字", 34, H - 38, 220);
      ctx.textAlign = "right";
      ctx.fillText("第 12 / 186 頁 · 6.5%", W - 34, H - 38, 160);

      ctx.restore();
    }

    btnVert.addEventListener("click", function () {
      state.vertical = true;
      renderControls();
      drawPreview();
    });
    btnHoriz.addEventListener("click", function () {
      state.vertical = false;
      renderControls();
      drawPreview();
    });
    btnFont.addEventListener("click", function () {
      state.fontIdx = (state.fontIdx + 1) % FONT_STYLES.length;
      renderControls();
      drawPreview();
    });
    btnEink.addEventListener("click", function () {
      state.einkMode = !state.einkMode;
      renderControls();
      drawPreview();
    });

    window.addEventListener("resize", drawPreview);
    renderControls();
    drawPreview();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReadingPreviewer);
  } else {
    initReadingPreviewer();
  }
})();
