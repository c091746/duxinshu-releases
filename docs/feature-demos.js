/* 《讀欣樹 DuXinShu Reader》官網 22 大核心功能高解析向量動態示範引擎（與 Google Play 商店版介面 100% 同步 · 手機／平板／電腦自適應零截斷 Retina 60fps Canvas） */
(function () {
  "use strict";

  var DESIGN_W = 440;
  var DESIGN_H = 210;

  var PRIMARY = "#1E5E3F";
  var PRIMARY_SOFT = "rgba(30, 94, 63, 0.13)";
  var ACCENT = "#D97724";
  var ACCENT_SOFT = "rgba(217, 119, 36, 0.20)";
  var CARD_BG = "#FFFDF9";
  var STAGE_BG = "#E9F0EA";
  var TEXT_DARK = "#1F2D24";
  var TEXT_MUTED = "#5A6E61";

  var FONT_SANS = '-apple-system, BlinkMacSystemFont, "Noto Sans TC", "PingFang TC", sans-serif';
  var FONT_SERIF = '"Noto Serif TC", "Songti TC", "PingFang TC", serif';

  var TOPICS = [
    // ═══════════════ 專頁一：閱讀排版・漫畫 PDF ＆ 電子紙（7 組動圖） ═══════════════
    {
      id: "reader_vertical",
      cat: "reader",
      featured: true,
      badge: "閱讀排版核心",
      trialTag: "🌱 免費版 5 本藏書額度內開放",
      title: "📜 一鍵繁體右起直書 ＋ 上下文詞彙級簡繁轉換＆勘誤替換",
      summary: "遵循台灣正體排印規範的右起直書引擎，自動轉正直排括號引號並將句讀標點置中；內建上下文簡繁轉換，精準區分一簡對多繁詞彙且全章字數 1:1 對齊不跑位。",
      paths: [
        { label: "直橫排切換", route: "閱讀畫面輕點中央 → 頂部【直排】／【橫排】（或底部【字體】→【繁體直排】／【橫排閱讀】）" },
        { label: "對齊與縮排", route: "閱讀畫面輕點中央 → 底部【字體】→ 開關【橫排左右／直排上下兩端對齊】、【段落首行自動縮排兩字】或【一鍵切換書籍原始排版】" },
        { label: "簡繁與勘誤", route: "閱讀畫面輕點中央 → 底部【繁體·替換】→ 切換【原文顯示】／【繁體正體】／【簡體中文】或【新增強制替換字詞（勘誤淨化）】" }
      ],
      bullets: [
        "一鍵切換「橫排閱讀」與「繁體直排（右起直書）」，支援兩端對齊、首行自動縮排兩字與還原 EPUB 書籍原始排版。",
        "結合上下文詞彙辨識，精準處理「白髮／發現」、「牛肉麵／畫面」、「心裡／里程」、「關係／系統」等一簡對多繁易錯字，亦可自訂字詞強制替換規則。",
        "底部工具列隨時在「原文顯示／繁體正體／簡體中文」間即時切換，書葉書籤與四色重點劃線座標 100% 精準對位。"
      ]
    },
    {
      id: "reader_typography",
      cat: "reader",
      featured: false,
      badge: "字型庫與古典紙框",
      trialTag: "🌱 免費版 5 本藏書額度內開放",
      title: "🎨 14 款護眼紙色、12 款古典雕花邊框 ＋ 內建＆官方開源中文字型庫",
      summary: "從溫潤宣紙、晨露松青到燭光夜讀與電子紙純白，搭配 12 款零體積向量書頁邊框與台灣正體開源字型庫，打造宛如實體精裝書的展卷儀式感。",
      paths: [
        { label: "紙色與邊框", route: "閱讀畫面輕點中央 → 底部【紙張】→ 點選【閱讀紙張色票】（14 款）與【閱讀邊框樣式】（12 款＋無邊框）" },
        { label: "字型與間距", route: "閱讀畫面輕點中央 → 底部【字體】→【▼ 字型選擇】或【匯入 .ttf / .otf 字型】，並微調字級、加粗、字距、行距／欄距、段落間距與留白" },
        { label: "免費開源字型", route: "底部【設定】分頁 →【官方精選與自訂中文字型庫】→ 一鍵免費下載【芫荽 Iansui】、【jf open 粉圓體】、【一點明體 8.10】等字型並點【套用】" }
      ],
      bullets: [
        "內建源雲明體（書卷宋體）、霞鶩文楷 TC、清朗黑體、輕柔細黑體、落雁手寫體與等寬札記體共 6 款字型；設定頁另內建 6 款台灣正體開源字型免費下載，並支援批次挑選 .ttf/.otf 或匯入字型資料夾。",
        "12 款精緻書頁裝飾邊框（鎏金花葉、松竹書卷、星芒幾何、森語藤蔓、花窗雅韻、極簡雙線、落櫻花箋、星月童話、貓爪書語、古典藏書票、祥雲瑞紋、蕾絲花邊），自動隨日夜紙色調整色澤。",
        "支援螢幕左緣上下滑動獨立調光（於【紙張】開啟【螢幕左緣上下滑動調光】）及橫向自動雙欄跨頁排版。"
      ]
    },
    {
      id: "reader_quotecard",
      cat: "reader",
      featured: false,
      badge: "選字・查詞・金句卡",
      trialTag: "🌱 免費版 5 本藏書額度內開放",
      title: "🔖 水滴選字四色劃線、離線與線上查詞、繁簡通搜 ＆ ✨ 金句分享圖卡",
      summary: "長按書頁拖曳水滴雙游標即可精準框選詞句，一鍵標註四色重點劃線、查詞釋義、跨繁簡搜尋全書，或生成直橫排質感金句圖卡收藏分享。",
      paths: [
        { label: "選字工具列", route: "書頁長按文字拖曳水滴游標 → 彈出選單點選【劃線】、【自由筆記】、【查詞】、【金句卡】、【搜尋】、【替換】或【複製】" },
        { label: "全書繁簡通搜", route: "閱讀畫面輕點中央 → 頂部【🔍 搜尋圖示】（或選字點【搜尋】）→ 開啟【書內全文檢索（支援繁簡通搜）】" },
        { label: "查詞預設管道", route: "底部【設定】分頁 →【選字單點「查詞」預設管道】→ 可指定線上國語辭典、百科查詢、線上翻譯或本機詞典 App" }
      ],
      bullets: [
        "支援四色重點劃線與個人心得摘要（亦可點底部【劃線】快速擷取本頁段落，並於底部【目錄】→【本書重點】總覽跳轉）。",
        "即使書檔原文為簡體，輸入繁體關鍵字亦能「繁簡通搜」全書段落；選字點【查詞】還內建離線成語釋義與外部詞典連動。",
        "點選【金句卡】開啟「✨ 金句分享圖卡」，提供宣紙墨韻、羊皮古卷、森霧晨光、星夜鎏金 4 款主題與「橫排現代／直排古雅」切換，一鍵存入相簿或分享圖卡。"
      ]
    },
    {
      id: "reader_audiobook",
      cat: "reader",
      featured: false,
      badge: "林間聽書 · 有聲朗讀",
      trialTag: "🌱 免費版 5 本藏書額度內開放",
      title: "🎧 林間聽書・背景 TTS 有聲朗讀：語句高亮跟隨 ＋ 睡眠定時關閉",
      summary: "通勤、做家事或睡前閉目養神時，一鍵從目前書頁無縫接力語音朗讀；鎖定螢幕仍可背景續播，並針對電子紙最佳化為跨頁才自動翻頁、同頁零閃爍。",
      paths: [
        { label: "開始／控制聽書", route: "閱讀畫面輕點中央 → 底部【聽書】→ 點選【從目前書頁開始朗讀】（播放中可點底部【聽書中】或頂部迷你控制列暫停／跳上下句）" },
        { label: "語速與睡眠定時", route: "【林間聽書 · 有聲朗讀】面板 → 滑桿調整【朗讀語速】、【聲音音調】，或點選【睡眠定時關閉】（支援 15～90 分鐘及【讀完本章停】）" },
        { label: "聲線與離線語音", route: "【林間聽書 · 有聲朗讀】面板 →【中文發音聲線選擇】，或展開【瀏覽選配離線語音包】／【系統語音設定】" }
      ],
      bullets: [
        "精準定位目前畫面所在書頁開始朗讀，朗讀期間即時標示當前語句，讀完本頁最後一句自動翻入下一頁與下一章。",
        "支援 0.5x～2.5x 無段朗讀語速與音調微調，並支援系統媒體通知列與藍牙耳機播放／暫停鍵控制。",
        "貼心內建「讀完本章停」與倒數計時睡眠關閉，睡前聽書不怕整夜播到沒電。"
      ]
    },
    {
      id: "reader_manga",
      cat: "reader",
      featured: false,
      badge: "漫畫與插圖專精",
      trialTag: "🌱 免費版單本上限 400 頁／80 MB",
      title: "🖼️ 漫畫與插圖「頁面分割」智慧切單頁 ＋ 雙擊無縫縮放不誤彈選單",
      summary: "閱讀雙頁合併掃描的 CBZ / EPUB 漫畫或寬幅圖表時，自動沿中線裁切為單頁滿版畫面，完整支援日漫右翻（先右後左）、西漫左翻與韓漫垂直捲動。",
      paths: [
        { label: "雙頁切半／分割放大", route: "於漫畫或含圖頁輕點中央 → 頂部點選【頁面分割】→ 開啟【📖 單頁分割放大與跨頁切半】（可選【僅寬幅雙頁跨頁自動切半】、2 等分或【4等分放大】）" },
        { label: "翻頁方向切換", route: "閱讀畫面輕點中央 → 頂部【右翻】／【左翻】（或底部【紙張】→【翻頁操控方向（左翻／右翻）】）" },
        { label: "條漫連續捲動", route: "閱讀畫面輕點中央 → 底部【紙張】→【翻頁與垂直連續捲動模式】→【垂直連續捲動（條漫模式）】" }
      ],
      bullets: [
        "開啟「僅寬幅雙頁跨頁自動切半」後，直式單頁封面維持不切、雙頁跨頁自動切為滿版單頁；裝置橫放時還可自動暫時還原雙頁跨頁展卷。",
        "連點兩下畫面任意位置即可定點放大 2.2 倍檢視細節，再次雙擊縮小還原全程不誤彈閱讀選單，亦支援頂部原圖放大鏡雙指自由縮放。",
        "內建雙頁展開書封裁單頁工具（可選「裁右半作書封」或「裁左半作書封」），讓書閣漫畫封面整齊美觀。"
      ]
    },
    {
      id: "reader_pdf",
      cat: "reader",
      featured: false,
      badge: "PDF 論文與講義",
      trialTag: "🌱 免費版單本上限 400 頁／80 MB",
      title: "📄 PDF「切白邊」版心放大 30% ＋「畫筆」原頁手寫批註與匯出",
      summary: "針對四周留有寬大白邊的學術論文與講義，一鍵自動偵測版心裁除白邊將字體放大約 30%，並支援直接落筆螢光標記、鋼筆眉批與匯出含筆跡標準 PDF。",
      paths: [
        { label: "自動裁切白邊", route: "開啟 PDF 輕點畫面中央 → 底部工具列點選【切白邊】（亦支援【雙頁／捲動】切換單頁、橫向雙頁、連續捲動或雙視窗對照分割）" },
        { label: "原頁手寫與防誤觸", route: "開啟 PDF 輕點畫面中央 → 頂部點選【畫筆】→ 切換【螢光重點】、【鋼筆手寫】、【橡皮擦】、【直線拉直：開】與【筆寫指翻：開】" },
        { label: "批註目錄與匯出", route: "開啟 PDF 輕點畫面中央 → 點底部【筆記目錄】跳轉各批註頁與文字眉批；點【匯出PDF】→【另存 PDF 檔案】或【直接分享】" }
      ],
      bullets: [
        "「切白邊」支援奇偶頁版心自適應與全書記憶，在小螢幕電子紙閱讀器上看 A4 雙欄論文不必每頁手動縮放平移。",
        "內建墨黑、琥珀金、森翠綠、晴空藍、珊瑚紅 5 色畫筆與細／中／粗筆幅，開啟「筆寫指翻：開」即可觸控筆落筆寫字、手指滑動翻頁互不干擾。",
        "所有 PDF 手寫筆跡與文字眉批皆可跨裝置雲端雙向同步，亦可隨時點【邊讀邊寫】雙開自由筆記或【匯出PDF】供電腦列印。"
      ]
    },
    {
      id: "reader_eink",
      cat: "reader",
      featured: true,
      badge: "電子紙專屬最佳化",
      trialTag: "🌱 免費版內建開放測試",
      title: "🖥️ 電子紙（E-Ink）高對比無殘影模式 ＋ 九宮格觸控＆藍牙翻頁器",
      summary: "專為各家開放式 Android 電子紙（E-Ink）墨水屏打造的純黑白高對比無殘影模式，關閉多餘動畫閃爍並支援電磁手寫筆硬體加速。",
      paths: [
        { label: "E-Ink 無殘影模式", route: "底部【設定】→【介面美學、桌面小工具與電子紙模式】→ 開啟【E-Ink 高對比無殘影模式】（或於閱讀中底部【紙張】開啟，並設定【電子紙翻頁全刷除殘影頻率】）" },
        { label: "九宮格與自動翻頁", route: "閱讀畫面輕點中央 → 底部【紙張】→【▶ 九宮格點擊區塊自訂】→ 指派 9 格動作、套用【單手大範圍下頁】或設定【定時自動翻頁間隔】" },
        { label: "翻頁器與手把按鍵", route: "底部【設定】→【藍牙翻頁器與音量翻頁】→ 開啟【啟用藍牙翻頁器／音量鍵翻頁】，或點【藍牙翻頁器／手把自訂按鍵】綁定任意實體鍵" }
      ],
      bullets: [
        "開啟 E-Ink 模式或選用「電子紙極速高對比」色調後，全站介面自動改為純黑實線框與純白底色，翻頁過場自動切為「極速瞬切（無殘影）」。",
        "九宮格每格皆可自由指派「上一頁／下一頁／選單／定時自動翻頁／書籤／全刷／無」，左手單手握持也能把左側全部設為下一頁。",
        "完整支援音量鍵翻頁（可反轉上下鍵方向）、藍牙翻頁指環與迷你遊戲手把（L1/R1 肩鍵及任意按鍵錄製綁定），不跳出系統音量條。"
      ]
    },

    // ═══════════════ 專頁二：自由筆記工坊 ＆ 記憶閃卡（9 組動圖） ═══════════════
    {
      id: "note_split",
      cat: "notes",
      featured: true,
      badge: "自由筆記工坊 · 邊讀邊寫",
      trialTag: "🌱 免費版同時上限 3 篇自由筆記（刪即釋放）",
      title: "📖 同螢幕「邊讀邊寫」：分隔桿無段拖曳比例 ＋ 一鍵全螢幕寫",
      summary: "看電子書或 PDF 時不必跳出畫面切換 App！直接在閱讀器內上下（平板或橫向為左右）雙開目前書籍與專屬康乃爾自由筆記，邊讀邊整理知識。",
      paths: [
        { label: "開啟／關閉雙開", route: "於電子書或 PDF 閱讀畫面輕點中央 → 頂部點選【📓 邊讀邊寫】（結束雙開時點選原位置【關閉雙開】或筆記右上【✕】）" },
        { label: "比例與滿版切換", route: "按住中間分隔橫桿上下拖曳調整比例；點筆記工具列【⤢ 全螢幕寫】展開滿版畫布，寫完點左上【回雙開】秒回原書對照" }
      ],
      bullets: [
        "自動為每本書建立並綁定專屬讀書筆記，在上方書頁仍可正常翻頁、查詞與選字摘錄。",
        "直向手機切換至手寫模式時自動最佳化書寫空間，橫向平板與大尺寸電子紙則自動改為左右對開雙視窗。",
        "需要大面積繪製心智圖或推導公式時，點一下【⤢ 全螢幕寫】即可無縫切換全螢幕創作。"
      ]
    },
    {
      id: "note_citation",
      cat: "notes",
      featured: false,
      badge: "自由筆記工坊 · 原文溯源",
      trialTag: "🌱 免費版同時上限 3 篇 · 單篇 3,000 字",
      title: "📌 書中選字點「自由筆記」摘錄引用卡 ＋「跳回書頁 ↗」秒回原段落",
      summary: "看到精彩段落不必複製貼上，更不怕幾個月後忘記出處！一鍵將原文連同書名、章節與字元座標變為結構化引用卡收進自由筆記。",
      paths: [
        { label: "一鍵摘錄原文", route: "電子書長按選字 → 點彈出列【自由筆記】（PDF 閱讀則輕點中央 → 點底部【摘錄本頁】）" },
        { label: "原文精準跳轉", route: "開啟該篇自由筆記 → 點擊引用卡右上角【跳回書頁 ↗】（一般劃線亦可於底部【枝葉筆記】→【📚 書籍劃線】點【跳回書頁】）" }
      ],
      bullets: [
        "點選【自由筆記】後，所選原文與章節資訊立刻插入該書專屬自由筆記成為獨立引用區塊。",
        "每張引用卡下方皆附「💭 個人眉批與延伸思考」欄位，可緊接著打字、語音轉字或手寫選字補上讀後想法。",
        "日後複習筆記想重溫上下文時，只要點一下引用卡上的【跳回書頁 ↗】，閱讀器立即開書並精準翻回那一段話！"
      ]
    },
    {
      id: "note_wikilink",
      cat: "notes",
      featured: false,
      badge: "自由筆記工坊 · 知識圖譜",
      trialTag: "🌱 免費版同時上限 3 篇（買斷無限）",
      title: "🔗 卡片盒 [[雙向連結]] 知識網、#多層標籤、隱私上鎖與匯出",
      summary: "在筆記內輸入 [[目標筆記標題]]（或點底部「🔗 +[[連結]]」挑選），就像裝上任意門把跨書筆記串成雙向互通的個人知識庫。",
      paths: [
        { label: "插入雙向連結", route: "底部【枝葉筆記】→【📓 自由筆記】開啟筆記 →【⌨️ 打字排版】底部快捷列點【🔗 +[[連結]]】（或直接輸入 [[筆記標題]]）" },
        { label: "標籤與隱私上鎖", route: "自由筆記頂部點【📁 標題/標籤】設定筆記本資料夾與 #多層標籤；點頂部【🔒 鎖頭圖示】啟用系統指紋／臉部或 4～8 碼密碼上鎖" },
        { label: "匯出與分享筆記", route: "自由筆記頂部點選【📤 匯出】（分享圖示）→ 選擇匯出為標準 Markdown（.md）或高解析 PDF（【直接分享】／【另存檔案】）" }
      ],
      bullets: [
        "輸入如 [[京都美食]] 後，段落下方立即出現跳轉晶片，點一下直接開啟該篇筆記（若尚未建立則自動新建）。",
        "系統自動在目標筆記底部建立「🕸️ 反向連結（共有 N 份筆記引用了本篇）」，不必手動兩邊補連結即可來回穿梭。",
        "打字快捷列同步提供【+ 段落】、【☑ 待辦】、【💡 問答卡】結構化區塊，支援跨書全文搜尋手寫與內文。"
      ]
    },
    {
      id: "note_handwriting",
      cat: "notes",
      featured: false,
      badge: "自由筆記工坊 · 離線手寫",
      trialTag: "🌱 免費版單篇上限 3,000 字",
      title: "✍️ 離線手寫選字盤：停筆自動清屏上字 ＋ 長按扭動自訂工具列",
      summary: "不愛虛擬鍵盤擋住畫面、又希望筆記存成整齊可搜尋的印刷文字？切換至「✍️ 手寫選字」即可在米字格寫完一字自動清屏上字、流暢連寫下一字！",
      paths: [
        { label: "開啟手寫選字", route: "開啟自由筆記 → 頂部模式列點選【✍️ 手寫選字】（可於工具列切換【自動上字・快】／【自動上字・慢】／【手動選字】）" },
        { label: "自訂標點與語言", route: "長按米字格上方任一標點或語言鈕待輕微扭動後左右拖曳排序；點頂部【⚙️ 調整圖示】→【🧩 離線辨識語言包與 AI 轉寫設定】管理離線模型" }
      ],
      bullets: [
        "寫完完整字形停筆瞬間自動淡出筆跡並填入首選字，上方保留同音與形近候選字可一鍵替換修正。",
        "支援點選【看全文】隨時切換段落寫入位置，或點【收起全文（放大手寫區）】獲得最大書寫面積。",
        "首次動筆自動下載約 20 MB 離線辨識模型，下載一次後在無網路飛機模式下也能永久離線辨識中、英、日文。"
      ]
    },
    {
      id: "note_geometry",
      cat: "notes",
      featured: false,
      badge: "自由筆記工坊 · 原跡繪圖",
      trialTag: "🌱 免費版單篇上限 5 頁手寫畫布",
      title: "🎨 8 款模板底紙與多頁原跡畫布：停筆 0.4 秒自動拉正幾何圖形",
      summary: "內建康乃爾筆記、方格原稿紙、子彈點陣、經典橫線、細緻方格、待辦與計畫、雙欄對照與純白空白 8 款向量底紙，更可載入任意 PDF 當手寫底紙！",
      paths: [
        { label: "原跡繪圖與拉正", route: "開啟自由筆記 → 頂部切換至【🎨 原跡繪圖】→ 選【鋼筆】或【螢光】繪圖後筆尖停住 0.4 秒自動拉正幾何圖形" },
        { label: "套索與貼紙工具", route: "【🎨 原跡繪圖】工具列點選【套索】圈選筆跡搬移／縮放／換色／轉文字，或點【貼紙】蓋上陪讀夥伴印章" },
        { label: "切換模板／PDF底紙", route: "自由筆記頂部點選【📄 康乃爾筆記】（目前底紙鈕）→ 切換 8 款內建模板或點【匯入自訂 PDF 當作底紙（手帳／講義表單）】" }
      ],
      bullets: [
        "支援電子紙電磁手寫筆硬體加速與防誤觸（手指單指捲動紙張、觸控筆精準落筆），雙指放上畫布最高可放大 3.5 倍寫細字。",
        "隨手畫出直線、箭頭、圓形、三角形或矩形後「筆尖停在螢幕 0.4 秒不抬起」，歪斜線條瞬間吸附為端正幾何圖形！",
        "手寫畫布筆跡會於背景自動建立離線 OCR 索引，在【枝葉筆記】搜尋欄輸入關鍵字也能直接搜出手寫頁。"
      ]
    },
    {
      id: "note_tape",
      cat: "notes",
      featured: true,
      badge: "自由筆記工坊 · 自我抽考",
      trialTag: "🌱 免費版單篇上限 5 頁手寫畫布",
      title: "🩹 記憶遮罩膠帶：不透明蓋住關鍵答案，點讀一下半透明揭曉",
      summary: "背誦年代、法條、專有名詞或單字時最怕眼睛不小心瞄到答案！「遮罩膠帶」就像學生時代的記憶遮色片，讓任何手寫筆記或 PDF 講義一秒變抽考卷。",
      paths: [
        { label: "塗上遮罩膠帶", route: "開啟自由筆記 → 頂部切至【🎨 原跡繪圖】→ 工具列點選【遮罩膠帶】（可選細／中／粗筆幅）塗蓋重點答案" },
        { label: "點讀翻開自我抽考", route: "【🎨 原跡繪圖】工具列切換至【點讀複習】→ 輕點一下膠帶即變半透明虛線框揭曉答案，再點一下立即蓋回" }
      ],
      bullets: [
        "深色膠帶在平時 100% 不透明嚴密遮蔽底層手寫字跡與 PDF 底紙文字，看題目時絕不偷瞄。",
        "在「點讀複習」模式下手指滑動捲動講義不會誤畫出墨水，點哪一條膠帶才翻開哪一條答案。",
        "電子紙模式下亦針對黑白墨水屏對比特別調校，遮蔽紮實不透字、翻開清晰好讀。"
      ]
    },
    {
      id: "note_flashcard",
      cat: "notes",
      featured: false,
      badge: "記憶閃卡工坊",
      trialTag: "🌱 免費版上限 10 張閃卡（買斷無限）",
      title: "🃏 記憶閃卡（Spaced Repetition）：一鍵從劃線匯入 ＋ 智慧排程",
      summary: "不必重新手打單字卡！一鍵把書中重點劃線與自由筆記內的「💡 問答卡」自動匯入為正反面抽考閃卡，依科學記憶曲線智慧安排下次複習。",
      paths: [
        { label: "進入與自動匯入", route: "底部【枝葉筆記】分頁 → 右上角點選【閃卡】→ 點頂部【⚡ 從劃線與問答自動匯入】或【➕ 新增閃卡】" },
        { label: "翻面作答與排程", route: "閃卡畫面點【翻開解答】→ 依熟悉度點選【重來】（1 分鐘後再考）／【偏難】／【記得】／【熟練】；右上可匯出通用製表符閃卡檔（.tsv）" }
      ],
      bullets: [
        "附有個人心得的書籍劃線會自動轉為「心得提問 → 原文解答」，純劃線則智慧挖空產生「填空記憶卡」，並支援點【📖 跳回原書對應段落】。",
        "四級記憶回饋（重來／偏難／記得／熟練）自動計算下次到期日，今日到期卡片複習完也可點【提前自主練習全部】。",
        "所有閃卡牌組與複習排程進度皆支援四大雲端跨手機與電子紙閱讀器雙向同步，並可匯出通用製表符 `.tsv` 閃卡題庫檔。"
      ]
    },
    {
      id: "note_audio",
      cat: "notes",
      featured: false,
      badge: "自由筆記工坊 · 音筆同步",
      trialTag: "🌱 免費版單篇上限 3 段音筆錄音",
      title: "🎙️ 音筆時間軸同步錄音：點一下手寫字跡，秒跳回落筆當時原音",
      summary: "聽演講、上課或開讀書會錄音幾十分鐘最怕拉進度條大海撈針！音筆同步讓錄音期間寫下的每一筆字跡都自動記住錄音時間戳。",
      paths: [
        { label: "開始音筆同步錄音", route: "開啟自由筆記 → 點頂部【🎙️ 錄音】開始錄製 → 錄音期間於【🎨 原跡繪圖】手寫重點即自動綁定秒數" },
        { label: "點字跳播當時原音", route: "切至【🎨 原跡繪圖】→ 工具列選【點讀複習】→ 點擊畫布上任一筆手寫字跡，音軌即自動跳回落筆前 1.5 秒播放" },
        { label: "語音轉字與逐字稿", route: "【⌨️ 打字排版】底部點【🎤 語音轉字】即時聽寫；或於錄音清單轉出逐字稿點【➕ 將整段逐字稿插入筆記內文】（亦可於頂部【⚙️】選填個人雲端 API 金鑰整理重點摘要）" }
      ],
      bullets: [
        "錄音時不必盯著時間抄秒數，只要隨手在講義畫一顆星或寫下「必考結論」，字跡本身就是聲音書籤。",
        "事後複習點一下手寫字跡立即重聽講師當時推導脈絡，效率倍增。",
        "支援即時語音轉字聽寫與音檔逐字稿整理，打造完整的課堂與讀書會知識紀錄。"
      ]
    },
    {
      id: "note_scanner",
      cat: "notes",
      featured: false,
      badge: "自由筆記工坊 · 講義掃描",
      trialTag: "🌱 免費版同時上限 3 篇自由筆記（刪即釋放）",
      title: "📷 講義拍照四角梯形拉正 ＋ 白底去陰影 ＋ 本機離線 OCR",
      summary: "手邊有實體書頁、紙本講義或會議白板想收進筆記？內建免費文件掃描器可拉正斜拍照片、消除檯燈與手機陰影，並離線擷取圖中文字！",
      paths: [
        { label: "開啟講義掃描器", route: "開啟自由筆記 → 切至【⌨️ 打字排版】→ 點底部快捷列【📷 拍照掃描/OCR】→ 選【相機拍照】或【從相簿選圖】" },
        { label: "拉正、去陰影與OCR", route: "掃描視窗點【📐 梯形四角拉正】（拖曳角點後點【✓ 套用梯形拉正】）→ 點【白底去陰影】→ 點【🔍 一鍵擷取圖中文字（本機離線 OCR）】→【插入掃描圖卡】或【僅插入純文字】" }
      ],
      bullets: [
        "斜著拍紙本講義或白板也沒關係，拖曳 4 顆綠色角點對齊紙張四角即可一鍵透視投影拉正為端正矩形。",
        "點選【白底去陰影】即透過自適應光照演算法濾除昏暗紙色與手影，化為乾淨雪白底色＋銳利黑字，在電子紙螢幕上極致清晰。",
        "本機離線 OCR 免連網即可辨識繁中與英文並可現場編輯修正，插入後點擊掃描圖卡還支援雙指無段放大檢視。"
      ]
    },

    // ═══════════════ 專頁三：書閣整理・四大雲端接力 ＆ 角色養成（6 組動圖） ═══════════════
    {
      id: "library_series",
      cat: "cloud",
      featured: false,
      badge: "林間書閣整理",
      trialTag: "🌱 免費版書櫃同時上限 5 本藏書（刪即釋放）",
      title: "📚 四種書閣檢視、套書書匣自動收合 ＋ Wi-Fi 網頁／OPDS 傳書",
      summary: "支援 EPUB、TXT、PDF、MOBI、AZW3、CBZ 六大格式；多集同系列小說與漫畫自動歸納為「套書書匣」，讀完一集末頁直接點「📖 接續下一集」！",
      paths: [
        { label: "切換書閣檢視模式", route: "底部【林間書閣】分頁 → 點右上角檢視鈕切換【藏書輪盤】、【分類資料夾】、【書封宮格】或【書目清單】" },
        { label: "四種匯入與無線傳書", route: "【林間書閣】右下角點【＋ 匯入電子書】→ 選擇【挑選電子書檔案（支援多選）】、【匯入整個資料夾】、【Wi-Fi 網頁傳書】或【OPDS 線上書庫】" },
        { label: "分類、標籤與套書", route: "【林間書閣】點選篩選列【管理分類】／【管理標籤】（或右上【⋮】選單）；多選書籍點底部【套書】可手動合併或解除系列" }
      ],
      bullets: [
        "「藏書輪盤」由陪讀夥伴立繪溫柔捧護掌中好書，點掌中書籍即刻展卷；書封宮格與資料夾亦支援小／中／大／特大 4 段圖示尺寸。",
        "匯入整個資料夾時自動依子資料夾建立書櫃分類與標籤，並內建疑似重複書籍智慧偵測（可一鍵替換升級舊版並繼承進度與筆記）。",
        "免插傳輸線！開啟【Wi-Fi 網頁傳書】即可於同區網電腦瀏覽器拖曳傳書；【OPDS 線上書庫】可直接連線個人自架 OPDS 書庫伺服器或公版線上書庫下載。"
      ]
    },
    {
      id: "library_batch_rename",
      cat: "cloud",
      featured: true,
      badge: "批次整理 · 書名集數與雲端改名",
      trialTag: "🌱 免費版內建完整支援",
      title: "✏️ 批次修改書名・集數・作者 ＆ 同步修改雲端硬碟實體檔名",
      summary: "一次框選整套檔名雜亂的小說或漫畫，智慧抓出原集數、清除廣告前後綴、統一主書名與作者，還能連同四大雲端硬碟上的實體書檔一併改名！",
      paths: [
        { label: "啟動批次修改", route: "底部【林間書閣】→ 點篩選列【批次整理】（或右上選單【批次多選整理】／長按任一書封）勾選書籍 → 點底部工具列【書名·作者】" },
        { label: "四大模式與雲端改名", route: "選擇【智慧保留原集數 · 統一書名】、【依清單順序重新連續編號】、【尋找與取代 ／ 前後綴清理】或【不改書名（僅統一修改作者）】→ 勾選【☁️ 同步修改雲端硬碟實體檔名】→ 核對下方即時預覽後點【套用變更】" },
        { label: "單本修改書名作者", route: "於書封右上角點【⋮】開啟書籍管理面板 → 直接編輯【書名】、【作者】、星等書評、分類與 #標籤 → 點【儲存書籍資訊】" }
      ],
      bullets: [
        "「智慧保留原集數」能從 `[初稿備份] 林間奇譚_01_啟程(修訂版)` 自動擷取集數與副標題，一鍵統一為 `林間奇譚 第01集 啟程`（提供第01集／第01卷／第01話／Vol.01 等 9 種格式）。",
        "遇到無數字集數的「番外篇、設定集、外傳」自動保留尾端文字絕不覆蓋撞名，並醒目標示提醒，可點每列右側 `✏️` 單本獨立微調或按 `↑↓` 調整冊序。",
        "勾選【☁️ 同步修改雲端硬碟實體檔名】後，Google Drive / Dropbox / OneDrive / WebDAV 上的檔案名稱也會同步更新（離線修改時自動排入佇列，連網同步即自動補改），閱讀進度與筆記 100% 不中斷！"
      ]
    },
    {
      id: "cloud_pc_workbench",
      cat: "cloud",
      featured: true,
      badge: "電腦端大量傳書利器",
      trialTag: "🌱 免費直連個人 Google Drive",
      title: "💻 電腦端 Google Drive 批次傳書 ＆ 雲端挑書授權工作台",
      summary: "遵循 Google 官方 drive.file 最高隱私安全規範，讓您在電腦瀏覽器一次拖曳數百本電子書／整個分類資料夾直傳雲端，或將雲端現有藏書一鍵全選授權入庫！",
      paths: [
        { label: "開啟電腦傳書工作台", route: "電腦瀏覽器開啟官網頂部【💻 電腦雲端傳書】（或於 App 底部【設定】→【雲端書林跨裝置同步】點【🌐 開啟官網傳書工作台】／【📋 複製網址】）" },
        { label: "模式 A／模式 B 操作", route: "登入與 App 相同的 Google 帳號 → 電腦硬碟新書選【模式 A】拖曳檔案或整個資料夾直傳；已放在雲端的書選【模式 B】按 Ctrl+A 全選補齊授權" },
        { label: "閱讀器一鍵發現入庫", route: "回到手機或電子紙閱讀器 → 點【林間書閣】右上角【🔄 同步圖示】（或底部【設定】→【立即雙向同步】）即自動建立全套書目與分類" }
      ],
      bullets: [
        "純前端瀏覽器直連 Google 官方伺服器，您的書檔與帳號權杖絕不經過任何第三方主機，大型 PDF 與漫畫自動啟用分段續傳與重複書檔智慧略過。",
        "支援將電腦子資料夾名稱自動對應為《讀欣樹》書櫃分類（`讀欣樹/Books/<分類>`），一次整理好幾百本藏書。",
        "閱讀器同步入庫時預設採「雲端待下載」輕量書目模式，完全不預佔閱讀器容量，想看哪一本點書封即隨選下載！"
      ]
    },
    {
      id: "cloud_relay",
      cat: "cloud",
      featured: false,
      badge: "四大雲端雙向接力",
      trialTag: "🌱 免費版同步上限 5 本書／3 篇筆記",
      title: "☁️ Google Drive / Dropbox / OneDrive / WebDAV 秒級跨機接力",
      summary: "通勤用手機讀到第 48%、回家翻開電子紙閱讀器自動跳到同一行！所有檔案端對端直連您本人的雲端空間，絕不經過開發者伺服器。",
      paths: [
        { label: "選擇並連結雲端", route: "底部【設定】分頁 →【雲端書林跨裝置同步】→ 點選【☁️ Google Drive】、【📦 Dropbox】、【🟦 OneDrive】或【🗄️ WebDAV / NAS】完成授權登入" },
        { label: "立即同步與自動接力", route: "翻頁、離開書籍與休眠喚醒連上 Wi-Fi 時自動同步；手動同步可點【林間書閣】右上【🔄 同步圖示】或【設定】內【立即雙向同步】" },
        { label: "離線備援同步包", route: "底部【設定】分頁 →【雲端書林跨裝置同步】下方【離線備援同步包】→ 點【匯出書櫃與筆記】或【匯入備份包】免連網換機備份" }
      ],
      bullets: [
        "跨手機、平板與電子紙雙向同步閱讀進度、書櫃分類、自訂標籤、作品星等書評、四色劃線、PDF 手寫筆跡、自由筆記與記憶閃卡。",
        "電子紙相容貼心設計：Google Drive 同時提供「選擇系統 Google 帳號登入」與「透過網頁瀏覽器 OAuth 授權登入」雙通道，亦原生支援個人自架 NAS 與各家標準 WebDAV 雲端伺服器。",
        "已在 Android 手機 Google Play 單次買斷完整版（NT$ 90）的讀者，於電子紙閱讀器登入同一雲端帳號並點【立即雙向同步】，即可免費在線連動最多 2 台本人閱讀器，並自動免費開通電腦／平板跨平台網頁版雲端閱讀器。"
      ]
    },
    {
      id: "cloud_spacesaver",
      cat: "cloud",
      featured: false,
      badge: "空間守護與防誤刪",
      trialTag: "🌱 免費版內建完整支援",
      title: "🧹 雲端同步範圍、省空間原檔閱讀 ＆「釋放本機空間、永久保留筆記」",
      summary: "電子紙閱讀器容量有限也不怕！跨機同步預設僅建立輕量書目、點書封才按需下載；看完的大檔更能一鍵釋放空間卻 100% 永久留存所有讀書筆記。",
      paths: [
        { label: "雲端上傳範圍與省流量", route: "底部【設定】→【雲端書林跨裝置同步】→【雲端書檔同步範圍】選【全部藏書自動備份】、【僅同步正在閱讀與指定書籍】或【純同步進度與筆記（不上傳書檔）】，並可開啟【等到連上 Wi-Fi 再自動上傳雲端書檔】" },
        { label: "釋放單本／批次空間", route: "單本點書封【⋮】→【釋放 App 內副本空間（書目與筆記保留於書櫃）】；多本點【批次整理】→ 底部【釋放本機空間】（或點【雲端】精細指定單書備份／僅存本機）" },
        { label: "省空間原檔閱讀＆清快取", route: "匯入書籍時勾選【省空間模式（原檔閱讀）】不額外複製副本；底部【設定】→【儲存空間與暫存快取管理】可【一鍵清理暫存快取】" }
      ],
      bullets: [
        "「釋放本機空間」僅會清除 App 內部書檔副本（絕不刪除手機原始下載檔），該書所有重點劃線、星等書評與自由筆記 100% 永久守護於書櫃與【枝葉筆記】。",
        "日後想重溫已釋放空間的書籍時，只要點一下書封即可一鍵從雲端重載或直接讀取手機原檔續讀。",
        "【徹底刪除（含雲端）】設有嚴謹的兩步驟（1/2 → 2/2）二次確認機制，貼心杜絕誤觸遺失珍貴藏書。"
      ]
    },
    {
      id: "companion_tree",
      cat: "cloud",
      featured: false,
      badge: "欣樹年輪與角色小屋",
      trialTag: "🌱 免費版開放第 1～2 階共 4 位夥伴",
      title: "🌱 欣樹年輪成長樹、桌面續讀小工具 ＋ 角色小屋養成＆書房益智對弈",
      summary: "把每一分鐘專注閱讀與每一筆筆記化為真實成長的年輪與欣樹幣！解鎖專屬書房夥伴、更換服裝家具與隨行跟寵，讀累了還能零押注對弈小憩。",
      paths: [
        { label: "閱讀年輪與目標", route: "底部【欣樹年輪】分頁 → 查看今日閱讀、累計時光、近七日閱讀木紋年輪，並調整【每日閱讀目標設定】" },
        { label: "桌面小工具配色", route: "於系統桌面新增《讀欣樹》小工具；至 App 底部【設定】→【介面美學、桌面小工具與電子紙模式】→【桌面續讀小工具配色風格】換裝（10 款主題）" },
        { label: "夥伴養成與書房對弈", route: "底部【角色小屋】分頁 → 切換夥伴、添購【🛋️ 房間家具】／【👗 服裝造型】／【🎩 頭飾配件】／【🐾 隨行跟寵】，或點【⚫ 五子棋】、【🔢 數獨】、【🔐 密碼】、【📜 成語推字】、【🀄 麻將】" }
      ],
      bullets: [
        "所有夥伴與欣樹幣皆透過真實閱讀時數、翻頁與撰寫筆記自然累積，零抽卡課金！免費版開放前 4 位夥伴（吉賽兒、亞克、朝日奈、江子辰），買斷版解鎖第 3～5 階段全夥伴（姬軒轅、阿黛爾、凱恩斯、七瑾、阿斯摩德＋雀聖藏寶閣隱藏夥伴麻將俠）、行走小柴犬等進階跟寵與 +200 欣樹幣感謝禮。",
        "提供墨翠鎏金、胡桃木皮質、溫潤宣紙、晨露松青、櫻桃奶昔、焦糖布丁等 10 款桌面續讀小工具配色，一鍵點桌面直接展卷續讀。",
        "書房內建五子棋、數獨、4A0B 密碼推理、免打字點字磚成語推字，以及集滿 3 位以上夥伴即可湊桌的橫向全螢幕「台灣 16 張書房麻將（含雀聖劇情模式）」，純益智不倒扣欣樹幣，完局還能提升夥伴友好度！"
      ]
    }
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatRouteWithChips(routeStr) {
    return escapeHtml(routeStr).replace(/【([^】]+)】/g, '<code class="path-chip">$1</code>');
  }

  function formatTitleHtml(titleStr) {
    var safe = escapeHtml(titleStr);
    safe = safe.replace(/(「[^」]{1,12}」|（[^）]{1,20}）|\[\[[^\]]{1,12}\]\]|上下文詞彙級)/g, '<span class="nw">$1</span>');
    safe = safe.replace(/\s*([＋＆])\s*([^<＋＆：]{2,11})$/, ' <span class="nw">$1 $2</span>');
    return safe;
  }

  function formatBulletHtml(bulletStr) {
    return escapeHtml(bulletStr)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/【([^】]+)】/g, '<code class="path-chip">$1</code>');
  }

  function roundRect(ctx, x, y, w, h, r) {
    var rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function fillStrokeCard(ctx, x, y, w, h, r, fill, stroke, lineW) {
    roundRect(ctx, x, y, w, h, r);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW || 1.5;
      ctx.stroke();
    }
  }

  /* 智慧自適應單行文字：自動測量字寬並微調字級＋傳入 maxWidth，確保在任何手機系統字體下絕不超框 */
  function drawFitText(ctx, text, x, y, maxW, color, weight, fontPx, family, align, baseline) {
    var str = String(text || "");
    var fam = family || FONT_SANS;
    var wt = weight || "600";
    var px = fontPx || 11;
    var budget = Math.max(12, maxW || DESIGN_W - x - 16);

    ctx.font = wt + " " + px + "px " + fam;
    var measured = ctx.measureText(str).width;
    if (measured > budget && measured > 0) {
      var scaled = Math.max(7.4, Math.floor(((px * budget) / measured) * 10) / 10);
      ctx.font = wt + " " + scaled + "px " + fam;
    }
    ctx.fillStyle = color || TEXT_DARK;
    ctx.textAlign = align || "left";
    ctx.textBaseline = baseline || "top";
    ctx.fillText(str, x, y, budget);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
  }

  /* 智慧自適應膠囊標籤：內建邊距預算檢查，任何字長皆優雅置中／靠左且絕不穿出膠囊邊框 */
  function drawPill(ctx, text, x, y, w, h, bg, border, color, fontPx, alignLeft) {
    fillStrokeCard(ctx, x, y, w, h, 7, bg, border, border ? 1.4 : 0);
    var padX = alignLeft ? 10 : 6;
    var innerMaxW = Math.max(10, w - padX * 2);
    var px = fontPx || 10.5;
    var str = String(text || "");

    ctx.font = "700 " + px + "px " + FONT_SANS;
    var measured = ctx.measureText(str).width;
    if (measured > innerMaxW && measured > 0) {
      var scaled = Math.max(7.2, Math.floor(((px * innerMaxW) / measured) * 10) / 10);
      ctx.font = "700 " + scaled + "px " + FONT_SANS;
    }

    ctx.fillStyle = color || PRIMARY;
    ctx.textBaseline = "middle";
    if (alignLeft) {
      ctx.textAlign = "left";
      ctx.fillText(str, x + padX, y + h * 0.5 + 0.5, innerMaxW);
    } else {
      ctx.textAlign = "center";
      ctx.fillText(str, x + w * 0.5, y + h * 0.5 + 0.5, innerMaxW);
    }
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
  }

  function drawTapRipple(ctx, cx, cy, r) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(217, 119, 36, 0.30)";
    ctx.fill();
  }

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function renderScene(ctx, w, h, id, phase) {
    ctx.clearRect(0, 0, w, h);
    fillStrokeCard(ctx, 0, 0, w, h, 12, STAGE_BG, null, 0);
    ctx.textBaseline = "top";
    ctx.textAlign = "left";

    switch (id) {
      case "reader_vertical": {
        var isVert = phase >= 0.44;
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, isVert ? "#FBF6EA" : CARD_BG, isVert ? "#B8892D" : PRIMARY, isVert ? 2 : 1.5);
        if (isVert) fillStrokeCard(ctx, 13, 13, w - 26, h - 26, 7, null, "rgba(184,137,45,0.42)", 1);
        drawPill(
          ctx,
          isVert ? "✓ 直排 · 繁體·替換 · 兩端對齊" : "頂部「直排」＋ 底部「繁體·替換」",
          18, 18, 232, 26,
          isVert ? ACCENT_SOFT : PRIMARY_SOFT,
          isVert ? ACCENT : PRIMARY,
          isVert ? "#9A4E0D" : PRIMARY,
          10.4
        );
        if (phase > 0.34 && phase < 0.48) drawTapRipple(ctx, 134, 31, 14);

        if (!isVert) {
          drawFitText(ctx, "原始橫排簡體書檔（含一簡對多繁易錯字）：", 20, 60, w - 40, TEXT_MUTED, "600", 11.2);
          fillStrokeCard(ctx, 20, 84, w - 40, 44, 8, "#F4F7F5", "#D1DFD6", 1.2);
          drawFitText(ctx, "“头发白了才发现，牛肉面里的画面…”", 30, 98, w - 60, TEXT_DARK, "700", 13.8);
          drawPill(ctx, "👆 點擊「直排」與「繁體正體」一鍵精準轉換排版", 20, h - 46, w - 40, 26, PRIMARY_SOFT, PRIMARY, PRIMARY, 10.4);
        } else {
          // 左側詞彙辨識亮點區（x: 20..264, maxW: 244）
          drawFitText(ctx, "✨ 精準區分：白「髮」／「發」現", 20, 60, 244, "#8C5811", "700", 11.2);
          drawFitText(ctx, "✨ 精準區分：牛肉「麵」／畫「面」", 20, 86, 244, "#8C5811", "700", 11.2);
          drawFitText(ctx, "✨ 引號「」自動轉直排、句讀置中", 20, 112, 244, "#8C5811", "700", 11.2);
          drawFitText(ctx, "✓ 全章字數 1:1 對齊，劃線書籤不跑位", 20, 144, 244, PRIMARY, "700", 11);

          // 右側獨立古典直排書頁框（x: 276..420, w: 144，與左側完全隔離零重疊）
          var vx = 276, vy = 18, vw = 144, vh = h - 36;
          fillStrokeCard(ctx, vx, vy, vw, vh, 8, "#FFFDF6", "#C89F49", 1.6);
          fillStrokeCard(ctx, vx + 4, vy + 4, vw - 8, vh - 8, 5, null, "rgba(200,159,73,0.45)", 0.9);
          var cols = [
            ["「", "頭", "髮", "白", "了", "才"],
            ["發", "現", "，", "牛", "肉", "麵"],
            ["裡", "的", "畫", "面", "。", "」"]
          ];
          for (var c = 0; c < cols.length; c++) {
            var colX = vx + vw - 26 - c * 40;
            if (c < 2) {
              ctx.strokeStyle = "rgba(200,159,73,0.28)";
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(colX - 19, vy + 12);
              ctx.lineTo(colX - 19, vy + vh - 12);
              ctx.stroke();
            }
            for (var r = 0; r < cols[c].length; r++) {
              drawFitText(ctx, cols[c][r], colX, vy + 15 + r * 24, 24, "#2A2118", "700", 14, FONT_SERIF, "center");
            }
          }
        }
        break;
      }

      case "reader_typography": {
        var themes = [
          { name: "溫潤宣紙 · 鎏金花葉", bg: "#F7F3E8", fg: "#232B25", bd: "#B58938", font: "霞鶩文楷 TC" },
          { name: "晨露松青 · 森語藤蔓", bg: "#E6EFE8", fg: "#1C2E24", bd: "#24523B", font: "芫荽 Iansui" },
          { name: "櫻粉花箋 · 落櫻花箋", bg: "#FCF0F2", fg: "#382428", bd: "#C4627B", font: "jf open 粉圓體" },
          { name: "燭光夜讀 · 星芒幾何", bg: "#1E1813", fg: "#E6D6C1", bd: "#D99B52", font: "源雲明體" }
        ];
        var ti = Math.floor(phase * 4) % 4;
        var th = themes[ti];
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, th.bg, th.bd, 2.2);
        fillStrokeCard(ctx, 14, 14, w - 28, h - 28, 6, null, th.bd, 1);
        [[19, 19], [w - 19, 19], [19, h - 19], [w - 19, h - 19]].forEach(function (pt) {
          ctx.beginPath();
          ctx.arc(pt[0], pt[1], 3.4, 0, Math.PI * 2);
          ctx.fillStyle = th.bd;
          ctx.fill();
        });
        // 左右雙膠囊保留 12px 安全間距，絕不碰撞
        drawPill(ctx, "紙張：" + th.name, 22, 22, 212, 25, th.bg, th.bd, th.fg, 10.2);
        drawPill(ctx, "字體：" + th.font, 246, 22, 172, 25, th.bg, th.bd, th.bd, 10.2);

        drawFitText(ctx, "山中何事？松花釀酒，春水煎茶。", 24, 66, w - 48, th.fg, "700", 15, FONT_SERIF);
        drawFitText(ctx, "底部「紙張」14 款護眼色票 × 12 款古典雕花邊框，", 24, 102, w - 48, th.fg, "500", 11.2);
        drawFitText(ctx, "「設定 → 官方精選與自訂中文字型庫」一鍵下載套用。", 24, 124, w - 48, th.fg, "500", 11.2);

        // 底部迷你紙色色票預覽列
        var swatches = ["#F7F3E8", "#EFE6D5", "#E6EFE8", "#FCF0F2", "#FFFFFF", "#232528", "#1E1813"];
        for (var swi = 0; swi < swatches.length; swi++) {
          var swX = 24 + swi * 26;
          ctx.beginPath();
          ctx.arc(swX + 8, 166, 8, 0, Math.PI * 2);
          ctx.fillStyle = swatches[swi];
          ctx.fill();
          ctx.strokeStyle = th.bd;
          ctx.lineWidth = swatches[swi] === th.bg ? 2.4 : 1;
          ctx.stroke();
        }
        drawFitText(ctx, "14 色 × 12 框自由混搭", 216, 159, 198, th.bd, "700", 10.4);
        break;
      }

      case "reader_quotecard": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, PRIMARY, 1.4);
        var qStep = phase < 0.50 ? 0 : 1;
        if (qStep === 0) {
          drawFitText(ctx, "📖 長按水滴選字 → 劃線・自由筆記・查詞・金句卡・搜尋", 18, 18, w - 36, PRIMARY, "700", 11.4);
          var selW = lerp(70, w - 40, clamp01(phase / 0.30));
          fillStrokeCard(ctx, 18, 52, selW, 32, 6, "rgba(104, 189, 134, 0.36)", null, 0);
          drawFitText(ctx, "每一本翻開的書，都是落在心田裡的種子。", 24, 60, w - 48, TEXT_DARK, "700", 13);
          ctx.beginPath();
          ctx.arc(18, 86, 5.5, 0, Math.PI * 2);
          ctx.arc(18 + selW, 86, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = PRIMARY;
          ctx.fill();

          var tools = ["劃線", "自由筆記", "查詞", "金句卡", "搜尋"];
          var gapT = 6;
          var tw = (w - 36 - gapT * 4) / 5;
          for (var qi = 0; qi < 5; qi++) {
            var hi = qi === 3 && phase > 0.34;
            drawPill(ctx, tools[qi], 18 + qi * (tw + gapT), 108, tw, 28, hi ? ACCENT_SOFT : "#F2F6F3", hi ? ACCENT : "#C8D8CE", hi ? "#9A4E0D" : PRIMARY, 10.2);
            if (hi && phase > 0.36 && phase < 0.48) drawTapRipple(ctx, 18 + qi * (tw + gapT) + tw * 0.5, 122, 12);
          }
          drawFitText(ctx, "• 點選「搜尋」支援輸入繁體關鍵字跨簡體原文通搜全書", 18, 156, w - 36, TEXT_MUTED, "500", 10.6);
        } else {
          // 左側星夜鎏金圖卡 (x: 18..240, w: 222)
          fillStrokeCard(ctx, 18, 18, 222, h - 36, 10, "#151D2B", "#D4AF6A", 1.8);
          drawFitText(ctx, "✨ 金句分享圖卡 · 星夜鎏金", 28, 30, 202, "#D4AF6A", "700", 10.6);
          drawFitText(ctx, "「每一本翻開的書，", 28, 66, 202, "#F2EDE2", "700", 12.4, FONT_SERIF);
          drawFitText(ctx, "  都是落在心田裡的種子。」", 28, 90, 202, "#F2EDE2", "700", 12.4, FONT_SERIF);
          drawFitText(ctx, "—— 讀欣樹珍藏", 28, 146, 202, "#AAB4C4", "500", 10);

          // 右側樣式與分享卡 (x: 250..422, w: 172)
          var qcX = 250, qcW = 172;
          fillStrokeCard(ctx, qcX, 18, qcW, h - 36, 9, "#F4F9F6", PRIMARY, 1.3);
          drawFitText(ctx, "4 款主題 × 直橫古雅", qcX + 12, 32, qcW - 24, PRIMARY, "700", 11);
          drawFitText(ctx, "• 宣紙墨韻 ／ 羊皮古卷", qcX + 12, 62, qcW - 24, TEXT_MUTED, "500", 10);
          drawFitText(ctx, "• 森霧晨光 ／ 星夜鎏金", qcX + 12, 84, qcW - 24, TEXT_MUTED, "500", 10);
          drawFitText(ctx, "• 橫排現代 ／ 直排古雅", qcX + 12, 106, qcW - 24, TEXT_MUTED, "500", 10);
          drawPill(ctx, "分享圖卡 ／ 存入相簿", qcX + 10, h - 54, qcW - 20, 26, ACCENT_SOFT, ACCENT, "#9A4E0D", 10);
        }
        break;
      }

      case "reader_audiobook": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, PRIMARY, 1.4);
        var abLeftW = 204;
        fillStrokeCard(ctx, 16, 18, abLeftW, h - 36, 9, "#FBF7EE", "#C9B38C", 1.3);
        drawFitText(ctx, "📖 目前書頁即時高亮跟隨", 26, 28, abLeftW - 20, PRIMARY, "700", 10.8);
        var sentIdx = Math.floor(phase * 3) % 3;
        var sents = [
          "微風穿過林間的樹梢，",
          "把每頁文字讀成溫柔聲音，",
          "陪你在夜裡安靜入眠。"
        ];
        for (var si0 = 0; si0 < 3; si0++) {
          var sy0 = 60 + si0 * 32;
          if (si0 === sentIdx) {
            fillStrokeCard(ctx, 22, sy0 - 4, abLeftW - 12, 24, 5, "rgba(217, 119, 36, 0.24)", ACCENT, 1.1);
          }
          drawFitText(ctx, sents[si0], 28, sy0 + 1, abLeftW - 24, si0 === sentIdx ? "#7A3B06" : TEXT_MUTED, si0 === sentIdx ? "700" : "500", 10.6);
        }
        drawFitText(ctx, "✓ 跨頁才翻頁 · 電子紙零閃爍", 26, h - 40, abLeftW - 20, PRIMARY, "600", 9.8);

        var abX = 230, abW = 194;
        fillStrokeCard(ctx, abX, 18, abW, h - 36, 9, "#F4F9F6", PRIMARY, 1.4);
        drawFitText(ctx, "🎧 林間聽書 · 有聲朗讀", abX + 12, 28, abW - 24, PRIMARY, "700", 11);
        var barsCount = 11;
        var barSpan = (abW - 28) / barsCount;
        for (var bw = 0; bw < barsCount; bw++) {
          var bh2 = 10 + 22 * Math.abs(Math.sin(phase * 18 + bw * 0.85));
          fillStrokeCard(ctx, abX + 14 + bw * barSpan, 78 - bh2 * 0.5, Math.max(6, barSpan - 4), bh2, 3, bw % 2 === 0 ? PRIMARY : ACCENT, null, 0);
        }
        drawPill(ctx, "語速 1.20x · 鎖屏背景續播", abX + 10, 108, abW - 20, 25, "#FFFFFF", "#C6DCD0", TEXT_DARK, 9.8);
        drawPill(ctx, "🌙 睡眠定時：讀完本章停", abX + 10, 142, abW - 20, 26, ACCENT_SOFT, ACCENT, "#9A4E0D", 9.8);
        break;
      }

      case "reader_manga": {
        var step = phase < 0.34 ? 0 : phase < 0.68 ? 1 : 2;
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, "#1E2421", "#35473D", 1.5);
        if (step === 0) {
          var spX = 16, spW = 224;
          fillStrokeCard(ctx, spX, 20, spW, h - 40, 6, "#FFFFFF", "#CCCCCC", 1.2);
          ctx.strokeStyle = ACCENT;
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(spX + spW * 0.5, 16);
          ctx.lineTo(spX + spW * 0.5, h - 16);
          ctx.stroke();
          ctx.setLineDash([]);

          fillStrokeCard(ctx, spX + 8, 30, spW * 0.5 - 13, h - 60, 4, "#F2F5F3", "#444444", 1.2);
          fillStrokeCard(ctx, spX + spW * 0.5 + 5, 30, spW * 0.5 - 13, h - 60, 4, "#E6F2EC", PRIMARY, 1.6);
          drawFitText(ctx, "② 左頁後讀", spX + 14, h * 0.46, spW * 0.5 - 24, TEXT_DARK, "700", 10.6);
          drawFitText(ctx, "① 右頁先讀", spX + spW * 0.5 + 11, h * 0.46, spW * 0.5 - 24, PRIMARY, "700", 10.6);

          var mRx = 250, mRw = 172;
          drawPill(ctx, "頁面分割 → 跨頁切半", mRx, 24, mRw, 26, ACCENT_SOFT, ACCENT, "#FFE5C8", 10.2);
          drawFitText(ctx, "① 雙頁掃描自動切單頁", mRx, 66, mRw, "#FFFFFF", "700", 11.4);
          drawFitText(ctx, "• 直式單頁封面維持不誤切", mRx, 94, mRw, "#B8CEC1", "500", 10.2);
          drawFitText(ctx, "• 支援日漫右翻／條漫捲動", mRx, 116, mRw, "#B8CEC1", "500", 10.2);
          drawFitText(ctx, "• 亦提供 4 等分放大檢視", mRx, 138, mRw, "#B8CEC1", "500", 10.2);
        } else {
          var pageW = step === 2 ? 184 : 156;
          var px = 18;
          fillStrokeCard(ctx, px, 16, pageW, h - 32, 6, "#FFFFFF", ACCENT, 2);
          fillStrokeCard(ctx, px + 10, 26, pageW - 20, 62, 5, "#E9F3EE", PRIMARY, 1.4);
          drawFitText(
            ctx,
            step === 1 ? "① 右頁單頁滿版！" : "🔍 雙擊 2.2x 放大",
            px + 16, 48, pageW - 32, PRIMARY, "700", step === 2 ? 12.2 : 11.2
          );
          fillStrokeCard(ctx, px + 10, 98, pageW - 20, h - 126, 5, "#FFF6EB", ACCENT, 1.3);
          drawFitText(ctx, "對白字體清晰飽滿", px + 16, 126, pageW - 32, "#8C4A10", "700", 10.8);
          if (step === 2) drawTapRipple(ctx, px + pageW * 0.5, 58, 16);

          var rx = px + pageW + 16;
          var rw = w - rx - 16;
          drawFitText(ctx, step === 1 ? "② 單頁滿版好讀" : "③ 雙擊縮放零誤觸", rx, 36, rw, "#FFFFFF", "700", 12);
          drawFitText(ctx, step === 1 ? "• 翻頁依序：①右頁 ➔ ②左頁" : "• 雙擊縮小絕不誤彈選單", rx, 68, rw, "#C7D9CE", "500", 10.4);
          drawFitText(ctx, step === 1 ? "• 橫放可自動還原雙頁跨頁" : "• 縮小後可立即再次雙擊放大", rx, 92, rw, "#C7D9CE", "500", 10.4);
          drawPill(ctx, step === 1 ? "支援裁右／左半作書封" : "頂部亦附原圖自由縮放鏡", rx, 134, rw, 26, "rgba(255,255,255,0.12)", "#6A8675", "#E8F3EC", 9.8);
        }
        break;
      }

      case "reader_pdf": {
        var cropped = phase >= 0.34;
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, "#DDE5DF", null, 0);
        // 左側 PDF 版心裁切預覽框 (16..212, w: 196)
        fillStrokeCard(ctx, 16, 16, 196, h - 32, 8, "#CBD5CE", "#9BA9A0", 1);
        var padM = cropped ? 4 : 24;
        var px2 = 16 + padM;
        var py2 = 16 + padM;
        var realW = 196 - padM * 2;
        var realH = h - 32 - padM * 2;
        fillStrokeCard(ctx, px2, py2, realW, realH, 6, "#FFFFFF", cropped ? PRIMARY : "#999999", cropped ? 2 : 1.2);

        drawFitText(ctx, "論文摘要：認知負荷研究", px2 + 10, py2 + 14, realW - 20, TEXT_DARK, "700", cropped ? 12 : 9.2);
        if (cropped && phase >= 0.52) {
          var hlP = clamp01((phase - 0.52) / 0.18);
          fillStrokeCard(ctx, px2 + 8, py2 + 42, (realW - 16) * hlP, 20, 3, "rgba(255, 224, 102, 0.80)", null, 0);
        }
        drawFitText(ctx, "核心結論：手寫與結構化", px2 + 10, py2 + 45, realW - 20, "#333333", "500", cropped ? 10.8 : 8.4);
        drawFitText(ctx, "雙向提取能顯著強化記憶。", px2 + 10, py2 + 68, realW - 20, "#333333", "500", cropped ? 10.8 : 8.4);

        if (phase >= 0.72) {
          var inkP = clamp01((phase - 0.72) / 0.16);
          ctx.strokeStyle = "#D93824";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(px2 + 10, py2 + 94);
          ctx.lineTo(px2 + 10 + (realW - 20) * inkP, py2 + 94);
          ctx.stroke();
          drawFitText(ctx, "✍️ ★ 期末必考重點！", px2 + 10, py2 + 104, realW - 20, "#D93824", "700", 10.8);
        }

        // 右側說明欄 (x: 224..422, w: 198)
        var infoX = 224, infoW = 198;
        drawPill(ctx, cropped ? "✓ 底部「切白邊」（放大 30%）" : "① 原始 PDF 四周寬大白邊", infoX, 20, infoW, 26, cropped ? PRIMARY_SOFT : "#FFFFFF", PRIMARY, PRIMARY, 10);
        drawFitText(ctx, phase >= 0.52 ? "② 頂部「畫筆」螢光＋鋼筆批註" : "奇偶頁版心自動偵測記憶", infoX, 60, infoW, TEXT_DARK, "700", 11);
        drawFitText(ctx, "• 支援「筆寫指翻：開」防誤觸", infoX, 88, infoW, TEXT_MUTED, "500", 10.2);
        drawFitText(ctx, "• 手寫筆跡與眉批支援雲端同步", infoX, 110, infoW, TEXT_MUTED, "500", 10.2);
        if (phase >= 0.72) {
          drawPill(ctx, "📤 點「匯出PDF」另存含筆跡檔", infoX, h - 46, infoW, 26, ACCENT_SOFT, ACCENT, "#9A4E0D", 10);
        }
        break;
      }

      case "reader_eink": {
        var einkOn = phase >= 0.25;
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, einkOn ? "#FFFFFF" : CARD_BG, einkOn ? "#000000" : PRIMARY, einkOn ? 2 : 1.5);
        var gx = 16, gy = 18, gw = 184, gh = h - 36;
        fillStrokeCard(ctx, gx, gy, gw, gh, 8, "#FFFFFF", "#000000", 1.8);
        var cellW = gw / 3, cellH = gh / 3;
        var activeCell = Math.floor(phase * 9) % 9;
        var labels = ["上一頁", "選單", "下一頁", "上一頁", "選單", "下一頁", "下一頁", "書籤", "下一頁"];
        for (var i = 0; i < 9; i++) {
          var cx = gx + (i % 3) * cellW;
          var cy = gy + Math.floor(i / 3) * cellH;
          if (i === activeCell) {
            ctx.fillStyle = einkOn ? "#111111" : PRIMARY;
            ctx.fillRect(cx + 2, cy + 2, cellW - 4, cellH - 4);
          }
          ctx.strokeStyle = "#222222";
          ctx.lineWidth = 0.8;
          ctx.strokeRect(cx, cy, cellW, cellH);
          drawFitText(ctx, labels[i], cx + cellW * 0.5, cy + cellH * 0.5, cellW - 6, i === activeCell ? "#FFFFFF" : "#111111", "700", 10, FONT_SANS, "center", "middle");
        }

        var rx2 = 212, rw2 = 210;
        drawPill(ctx, "🖥️ E-Ink 高對比無殘影模式", rx2, 20, rw2, 26, "#FFFFFF", "#000000", "#000000", 10.2);
        drawFitText(ctx, "• 九宮格點擊區塊自由指派動作", rx2, 60, rw2, "#000000", "700", 10.8);
        drawFitText(ctx, "• 藍牙翻頁器／手把自訂按鍵", rx2, 86, rw2, "#000000", "700", 10.8);
        drawFitText(ctx, "• 極速瞬切翻頁＋定期全刷除殘影", rx2, 112, rw2, "#000000", "700", 10.8);
        var btnPulse = phase > 0.55 && phase < 0.85;
        drawPill(ctx, btnPulse ? "🎮 肩鍵觸發 ➔ 秒翻下一頁！" : "🎮 支援音量鍵＆手把按鍵綁定", rx2, h - 46, rw2, 26, btnPulse ? "#111111" : "#F3F3F3", "#000000", btnPulse ? "#FFFFFF" : "#111111", 9.8);
        break;
      }

      case "library_series": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, PRIMARY, 1.4);
        var grouped = clamp01((phase - 0.22) / 0.30);
        var targetX = 26;
        for (var b = 2; b >= 0; b--) {
          var startX = 16 + b * 64;
          var curX = lerp(startX, targetX + b * 8, grouped);
          var curY = lerp(34, 32 - b * 3, grouped);
          fillStrokeCard(ctx, curX, curY, 66, 94, 6, b === 0 ? "#E4F1EA" : "#F5F8F6", PRIMARY, 1.5);
          if (b === 0) {
            drawFitText(ctx, grouped > 0.8 ? "套書書匣" : "第 1 話", curX + 33, curY + 13, 56, PRIMARY, "700", 10, FONT_SANS, "center");
            drawFitText(ctx, "森之歌", curX + 33, curY + 39, 56, TEXT_DARK, "700", 11, FONT_SANS, "center");
            if (grouped > 0.8) drawPill(ctx, "共 3 冊", curX + 7, curY + 65, 52, 20, PRIMARY, null, "#FFFFFF", 9.5);
          }
        }
        drawFitText(ctx, grouped > 0.7 ? "✓ 自動收合套書（輪盤／宮格）" : "多集漫畫／小說自動歸納…", 18, 152, 194, PRIMARY, "700", 10.4);

        var wx = 222, ww = 202;
        fillStrokeCard(ctx, wx, 18, ww, h - 36, 9, "#F6FAF7", ACCENT, 1.4);
        drawFitText(ctx, "📶 Wi-Fi 網頁傳書 ＆ OPDS", wx + 12, 30, ww - 24, "#9A4E0D", "700", 10.8);
        var fly = clamp01((phase - 0.45) / 0.35);
        drawFitText(ctx, "「＋匯入電子書」4 大管道入庫", wx + 12, 56, ww - 24, TEXT_MUTED, "500", 10);
        drawFitText(ctx, "• 資料夾自動建立書櫃分類", wx + 12, 78, ww - 24, TEXT_MUTED, "500", 9.8);
        drawPill(ctx, fly >= 0.95 ? "✓ 已無線入庫！" : "📄 林間奇譚全集.epub ➔", wx + 12 + fly * 8, 118, ww - 32, 28, fly >= 0.95 ? PRIMARY_SOFT : ACCENT_SOFT, fly >= 0.95 ? PRIMARY : ACCENT, fly >= 0.95 ? PRIMARY : "#9A4E0D", 9.8);
        break;
      }

      case "library_batch_rename": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, PRIMARY, 1.4);
        var applied = phase >= 0.48;
        var lxB = 16, lwB = 196;
        fillStrokeCard(ctx, lxB, 16, lwB, h - 32, 9, "#F5F9F6", PRIMARY, 1.3);
        drawFitText(ctx, "☑️ 批次整理（已選 3 本）", lxB + 10, 26, lwB - 20, PRIMARY, "700", 10.4);
        var rawNames = [
          "[備份]林間奇譚_01(修訂).epub",
          "林間奇譚02_晨霧.epub",
          "林間奇譚_番外篇.epub"
        ];
        for (var ri = 0; ri < 3; ri++) {
          drawFitText(ctx, "• " + rawNames[ri], lxB + 10, 54 + ri * 24, lwB - 20, TEXT_MUTED, "500", 9.6);
        }
        var tapBtn = phase > 0.32 && phase < 0.50;
        drawPill(ctx, "✏️ 點底部「書名·作者」", lxB + 10, h - 48, lwB - 20, 24, tapBtn ? ACCENT_SOFT : PRIMARY_SOFT, tapBtn ? ACCENT : PRIMARY, tapBtn ? "#9A4E0D" : PRIMARY, 9.8);
        if (tapBtn) drawTapRipple(ctx, lxB + lwB * 0.5, h - 36, 12);

        var rxB = 222, rwB = 202;
        fillStrokeCard(ctx, rxB, 16, rwB, h - 32, 9, "#FFFDF8", applied ? ACCENT : "#C8D6CE", applied ? 1.8 : 1.2);
        drawFitText(ctx, applied ? "✨ 書名・作者・雲端檔名同步改" : "📋 智慧保留原集數即時預覽", rxB + 10, 26, rwB - 20, applied ? "#9A4E0D" : PRIMARY, "700", 10.4);
        var cleanNames = [
          "✓ 林間奇譚 第01集.epub",
          "✓ 林間奇譚 第02集 晨霧.epub",
          "⚠️ 林間奇譚 番外篇.epub"
        ];
        for (var ci2 = 0; ci2 < 3; ci2++) {
          drawFitText(ctx, cleanNames[ci2], rxB + 10, 54 + ci2 * 24, rwB - 20, ci2 === 2 ? "#9A4E0D" : TEXT_DARK, applied ? "700" : "500", 9.8);
        }
        drawPill(ctx, applied ? "☁️ 四大雲端實體檔名已同步 ✓" : "統一作者：林間書生", rxB + 10, h - 48, rwB - 20, 24, applied ? PRIMARY_SOFT : "#F3F5F3", PRIMARY, PRIMARY, 9.6);
        break;
      }

      case "cloud_pc_workbench": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, PRIMARY, 1.4);
        var pcX = 16, pcW = 192;
        fillStrokeCard(ctx, pcX, 18, pcW, h - 36, 9, "#F3F9F5", PRIMARY, 1.4);
        drawFitText(ctx, "💻 官網電腦端傳書工作台", pcX + 10, 28, pcW - 20, PRIMARY, "700", 10.6);
        drawFitText(ctx, "模式 A：拖曳整個資料夾直傳", pcX + 10, 56, pcW - 20, TEXT_DARK, "600", 9.8);
        drawFitText(ctx, "模式 B：雲端 Ctrl+A 全選授權", pcX + 10, 78, pcW - 20, TEXT_DARK, "600", 9.8);
        var upProg = clamp01((phase - 0.08) / 0.42);
        fillStrokeCard(ctx, pcX + 10, 108, pcW - 20, 11, 5.5, "#E0ECE4", null, 0);
        if (upProg > 0.02) {
          fillStrokeCard(ctx, pcX + 10, 108, Math.max(8, (pcW - 20) * upProg), 11, 5.5, PRIMARY, null, 0);
        }
        drawFitText(ctx, upProg >= 0.98 ? "✓ 120 本直傳 Google Drive 完成" : "上傳佇列：" + Math.round(upProg * 120) + " / 120 本…", pcX + 10, 132, pcW - 20, PRIMARY, "700", 9.8);

        var devX = 232, devW = 192;
        var syncedWb = phase >= 0.56;
        if (phase > 0.35 && phase < 0.65) {
          var flyWb = clamp01((phase - 0.35) / 0.25);
          ctx.beginPath();
          ctx.arc(lerp(pcX + pcW + 4, devX - 4, flyWb), h * 0.5, 5, 0, Math.PI * 2);
          ctx.fillStyle = ACCENT;
          ctx.fill();
        }
        fillStrokeCard(ctx, devX, 18, devW, h - 36, 9, "#FFFFFF", syncedWb ? ACCENT : "#333333", syncedWb ? 2 : 1.4);
        drawFitText(ctx, "📖 手機／電子紙閱讀器", devX + 10, 28, devW - 20, "#111111", "700", 10.6);
        drawPill(ctx, "🔄 點「立即雙向同步」", devX + 10, 56, devW - 20, 25, syncedWb ? ACCENT_SOFT : PRIMARY_SOFT, syncedWb ? ACCENT : PRIMARY, syncedWb ? "#9A4E0D" : PRIMARY, 9.8);
        drawFitText(ctx, syncedWb ? "🎉 自動入庫 +120 本書目！" : "等待雲端發現書單…", devX + 10, 98, devW - 20, syncedWb ? "#9A4E0D" : TEXT_MUTED, "700", 10.4);
        drawFitText(ctx, "按需下載 · 不預佔閱讀器容量", devX + 10, 128, devW - 20, PRIMARY, "500", 9.6);
        break;
      }

      case "cloud_spacesaver": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, PRIMARY, 1.4);
        var released = phase >= 0.46;
        var spLx = 16, spLw = 194;
        fillStrokeCard(ctx, spLx, 20, spLw, h - 40, 9, "#F6FAF7", PRIMARY, 1.4);
        drawFitText(ctx, "📦 儲存空間管理", spLx + 12, 32, spLw - 24, PRIMARY, "700", 10.8);
        drawFitText(ctx, released ? "App 佔用：0.2 MB ✨" : "長篇漫畫集.cbz：160 MB", spLx + 12, 66, spLw - 24, TEXT_DARK, "700", 11.8);
        drawFitText(ctx, released ? "手機原檔與雲端備份皆完好" : "讀完可釋放內部副本空間", spLx + 12, 92, spLw - 24, TEXT_MUTED, "500", 9.6);
        drawPill(ctx, released ? "✓ 已釋放本機空間" : "👆 點「釋放本機空間」", spLx + 10, 134, spLw - 20, 26, released ? PRIMARY_SOFT : ACCENT_SOFT, released ? PRIMARY : ACCENT, released ? PRIMARY : "#9A4E0D", 9.8);
        if (phase > 0.36 && phase < 0.50) drawTapRipple(ctx, spLx + spLw * 0.5, 147, 13);

        var rxS = 222, rwS = 202;
        fillStrokeCard(ctx, rxS, 20, rwS, h - 40, 9, "#FFFDF7", ACCENT, 1.4);
        drawFitText(ctx, "🛡️ 書目與筆記永久保留", rxS + 12, 32, rwS - 24, "#9A4E0D", "700", 10.8);
        drawFitText(ctx, "✓ 18 則書籍劃線 100% 留存", rxS + 12, 66, rwS - 24, TEXT_DARK, "600", 10.2);
        drawFitText(ctx, "✓ 自由筆記＆書評 100% 留存", rxS + 12, 94, rwS - 24, TEXT_DARK, "600", 10.2);
        drawFitText(ctx, "✓ 點書封即從雲端重載續讀", rxS + 12, 124, rwS - 24, PRIMARY, "700", 10.2);
        break;
      }

      case "note_split": {
        var ox = 10, oy = 8, ow = w - 20, oh = h - 16;
        var isMax = phase >= 0.72;
        if (!isMax) {
          var frac = 0.44 - 0.11 * Math.sin((phase / 0.72) * Math.PI * 2);
          var gap = 12;
          var bh = (oh - gap) * frac;
          var ny = oy + bh + gap;
          var nh = oh - bh - gap;
          fillStrokeCard(ctx, ox, oy, ow, bh, 9, CARD_BG, PRIMARY, 1.5);
          drawFitText(ctx, "📖 閱讀視窗（頂部點「📓 邊讀邊寫」開啟同螢幕雙開）", ox + 12, oy + 11, ow - 24, PRIMARY, "700", 11);
          if (bh > 56) {
            drawFitText(ctx, "上方可持續翻頁、查詞與選字摘錄原文段落…", ox + 12, oy + 34, ow - 24, TEXT_MUTED, "500", 10);
          }

          var barY = oy + bh + gap * 0.5;
          ctx.strokeStyle = ACCENT;
          ctx.lineWidth = 4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(w * 0.38, barY);
          ctx.lineTo(w * 0.62, barY);
          ctx.stroke();

          fillStrokeCard(ctx, ox, ny, ow, nh, 9, CARD_BG, ACCENT, 1.6);
          drawFitText(ctx, "📓 該書專屬自由筆記（按住分隔橫桿無段拖曳比例）", ox + 12, ny + 11, ow - 24, "#B85D14", "700", 11);
          if (nh > 52) {
            drawPill(ctx, "⤢ 全螢幕寫", ox + ow - 102, ny + nh - 32, 90, 24, ACCENT_SOFT, ACCENT, "#9A4E0D", 10.2);
            if (phase >= 0.62) drawTapRipple(ctx, ox + ow - 57, ny + nh - 20, 13);
          }
        } else {
          fillStrokeCard(ctx, ox, oy, ow, oh, 10, CARD_BG, ACCENT, 2);
          drawFitText(ctx, "📓 已展開滿版全螢幕！大空間暢快手寫與畫心智圖", ox + 16, oy + 20, ow - 32, "#B85D14", "700", 12.6);
          drawFitText(ctx, "• 支援康乃爾筆記／方格原稿紙等 8 款底紙與音筆同步", ox + 16, oy + 56, ow - 32, TEXT_MUTED, "500", 10.8);
          drawFitText(ctx, "• 平板或橫向握持時自動切換為左右對開雙視窗", ox + 16, oy + 82, ow - 32, TEXT_MUTED, "500", 10.8);
          drawPill(ctx, "↙ 點左上「回雙開」立即回到原書對照", ox + 16, oy + oh - 42, 246, 28, PRIMARY_SOFT, PRIMARY, PRIMARY, 10.4);
        }
        break;
      }

      case "note_citation": {
        var pw2 = 196, ph2 = h - 24, ty = 12, lx = 12, rx3 = 232;
        var glow = phase >= 0.78;
        fillStrokeCard(ctx, lx, ty, pw2, ph2, 10, CARD_BG, glow ? ACCENT : PRIMARY, glow ? 2.2 : 1.5);
        drawFitText(ctx, "📖《林間讀書札記》第 2 章", lx + 12, ty + 14, pw2 - 24, PRIMARY, "700", 11);
        fillStrokeCard(ctx, lx + 10, ty + 46, pw2 - 20, 42, 6, glow ? ACCENT_SOFT : "#FFE082", null, 0);
        drawFitText(ctx, "持續記錄微小的靈感與思考", lx + 16, ty + 60, pw2 - 32, TEXT_DARK, "700", 10.4);
        if (phase < 0.36) {
          drawPill(ctx, "👆 選字點「自由筆記」", lx + 12, ty + ph2 - 38, pw2 - 24, 26, PRIMARY, null, "#FFFFFF", 10);
        } else if (glow) {
          drawPill(ctx, "✨ 已精準跳回原書段落！", lx + 12, ty + ph2 - 38, pw2 - 24, 26, ACCENT_SOFT, ACCENT, "#9A4E0D", 10);
        }

        fillStrokeCard(ctx, rx3, ty, pw2, ph2, 10, CARD_BG, "rgba(30,94,63,0.5)", 1.5);
        drawFitText(ctx, "📓 我的讀書筆記", rx3 + 12, ty + 14, pw2 - 24, PRIMARY, "700", 11);

        if (phase >= 0.26 && phase <= 0.44) {
          var ft = clamp01((phase - 0.26) / 0.18);
          ctx.beginPath();
          ctx.arc(lerp(lx + pw2 + 2, rx3 - 2, ft), h * 0.46, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = ACCENT;
          ctx.fill();
        }
        if (phase >= 0.40) {
          var qx = rx3 + 10, qy = ty + 40, qw = pw2 - 20, qh = ph2 - 52;
          fillStrokeCard(ctx, qx, qy, qw, qh, 7, PRIMARY_SOFT, null, 0);
          ctx.strokeStyle = PRIMARY;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(qx + 6, qy + 8);
          ctx.lineTo(qx + 6, qy + qh - 8);
          ctx.stroke();
          drawFitText(ctx, "❝ 持續記錄微小的靈感…", qx + 14, qy + 14, qw - 22, TEXT_DARK, "600", 10);
          drawFitText(ctx, "💭 眉批：每日累積讀書心得", qx + 14, qy + 38, qw - 22, PRIMARY, "600", 10);
          var jt = phase >= 0.68;
          drawPill(ctx, "跳回書頁 ↗", qx + 12, qy + qh - 34, qw - 24, 24, jt ? ACCENT_SOFT : "#FFFFFF", jt ? ACCENT : PRIMARY, jt ? "#9A4E0D" : PRIMARY, 10);
          if (phase >= 0.68 && phase <= 0.82) {
            var bt = clamp01((phase - 0.68) / 0.14);
            ctx.beginPath();
            ctx.arc(lerp(rx3 - 2, lx + pw2 + 2, bt), h * 0.68, 5.5, 0, Math.PI * 2);
            ctx.fillStyle = ACCENT;
            ctx.fill();
          }
        }
        break;
      }

      case "note_wikilink": {
        var cw = 192, ch = h - 24, cy2 = 12, clx = 12, crx = 236;
        fillStrokeCard(ctx, clx, cy2, cw, ch, 10, CARD_BG, PRIMARY, 1.7);
        drawFitText(ctx, "📓 日本旅遊行程", clx + 12, cy2 + 14, cw - 24, PRIMARY, "700", 11.4);
        drawFitText(ctx, phase < 0.22 ? "午餐吃 [[京都" : "午餐吃 [[京都美食]]", clx + 12, cy2 + 48, cw - 24, TEXT_DARK, "600", 10.8);
        drawFitText(ctx, "下午散步哲學之道賞楓", clx + 12, cy2 + 74, cw - 24, TEXT_MUTED, "500", 10);
        if (phase >= 0.24) {
          var tapL = phase >= 0.36 && phase <= 0.52;
          drawPill(ctx, "🔗 點擊跳轉《京都美食》", clx + 10, cy2 + ch - 40, cw - 20, 26, tapL ? ACCENT_SOFT : PRIMARY_SOFT, tapL ? ACCENT : PRIMARY, tapL ? "#9A4E0D" : PRIMARY, 9.8);
        }

        var rAct = phase >= 0.46;
        fillStrokeCard(ctx, crx, cy2, cw, ch, 10, CARD_BG, rAct ? ACCENT : "#9AA89F", rAct ? 2.2 : 1.4);
        drawFitText(ctx, "📓 京都美食", crx + 12, cy2 + 14, cw - 24, PRIMARY, "700", 11.4);
        drawFitText(ctx, "• 宇治抹茶芭菲", crx + 12, cy2 + 48, cw - 24, TEXT_DARK, "500", 10.4);
        drawFitText(ctx, "• 鴨川湯豆腐料理", crx + 12, cy2 + 72, cw - 24, TEXT_DARK, "500", 10.4);

        if (phase >= 0.38) {
          var ap = clamp01((phase - 0.38) / 0.20);
          var sx = clx + cw + 4, ex = crx - 4;
          var ax = lerp(sx, ex, ap);
          ctx.strokeStyle = ACCENT;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(sx, h * 0.5);
          ctx.lineTo(ax, h * 0.5);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(ax, h * 0.5, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = ACCENT;
          ctx.fill();
        }
        if (phase >= 0.56) {
          drawPill(ctx, "🕸️ 反向連結：日本旅遊行程", crx + 10, cy2 + ch - 40, cw - 20, 26, ACCENT_SOFT, ACCENT, "#9A4E0D", 9.6);
        }
        break;
      }

      case "note_handwriting": {
        var topH = 34, candY = 50, candH = 34, padY = 90, padH = h - 100;
        var committed = phase > 0.74;
        drawPill(ctx, committed ? "✍️ 週末去爬阿里山神木▍" : "✍️ 週末去爬阿里山神▍", 10, 10, w - 20, topH, CARD_BG, "rgba(30,94,63,0.45)", PRIMARY, 11.8, true);
        fillStrokeCard(ctx, 10, candY, w - 20, candH, 8, "#FFFFFF", null, 0);
        if (phase >= 0.42 && phase <= 0.74) {
          var cands = ["✓ 木", "本", "未", "禾"];
          var chipW = (w - 48) / 4;
          for (var k = 0; k < 4; k++) {
            var bx = 16 + k * (chipW + 5);
            var chosen = k === 0 && phase > 0.58;
            drawPill(ctx, cands[k], bx, candY + 4, chipW, candH - 8, chosen ? ACCENT_SOFT : k === 0 ? PRIMARY_SOFT : "#F3F5F2", chosen ? ACCENT : k === 0 ? PRIMARY : "#CCCCCC", chosen ? "#9A4E0D" : PRIMARY, 11.2);
            if (chosen) drawTapRipple(ctx, bx + chipW * 0.5, candY + candH * 0.5, 11);
          }
        } else {
          drawPill(ctx, committed ? "✅ 停筆自動清屏上字！長按標點鈕可扭動拖曳排序" : "✍️ 模式列切至「手寫選字」，於下方米字格寫出「木」…", 10, candY, w - 20, candH, "#FFFFFF", null, TEXT_MUTED, 10.4, true);
        }

        fillStrokeCard(ctx, 10, padY, w - 20, padH, 10, CARD_BG, PRIMARY, 1.5);
        ctx.strokeStyle = "#DCE3D8";
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(16, padY + padH * 0.5);
        ctx.lineTo(w - 16, padY + padH * 0.5);
        ctx.moveTo(w * 0.5, padY + 6);
        ctx.lineTo(w * 0.5, padY + padH - 6);
        ctx.stroke();
        ctx.setLineDash([]);

        if (!committed) {
          var mcx = w * 0.5, mcy = padY + padH * 0.52, spX2 = 34, spY2 = padH * 0.38;
          ctx.strokeStyle = "#1A1E1B";
          ctx.lineWidth = 3.4;
          ctx.lineCap = "round";
          if (phase > 0.06) {
            var s1 = clamp01((phase - 0.06) / 0.09);
            ctx.beginPath();
            ctx.moveTo(mcx - spX2, mcy - spY2 * 0.30);
            ctx.lineTo(mcx - spX2 + spX2 * 2 * s1, mcy - spY2 * 0.30);
            ctx.stroke();
          }
          if (phase > 0.16) {
            var s2 = clamp01((phase - 0.16) / 0.09);
            ctx.beginPath();
            ctx.moveTo(mcx, mcy - spY2 * 0.92);
            ctx.lineTo(mcx, mcy - spY2 * 0.92 + spY2 * 1.85 * s2);
            ctx.stroke();
          }
          if (phase > 0.26) {
            var s3 = clamp01((phase - 0.26) / 0.08);
            ctx.beginPath();
            ctx.moveTo(mcx, mcy - spY2 * 0.25);
            ctx.lineTo(mcx - spX2 * 0.92 * s3, mcy - spY2 * 0.25 + spY2 * 1.05 * s3);
            ctx.stroke();
          }
          if (phase > 0.34) {
            var s4 = clamp01((phase - 0.34) / 0.08);
            ctx.beginPath();
            ctx.moveTo(mcx, mcy - spY2 * 0.25);
            ctx.lineTo(mcx + spX2 * 0.95 * s4, mcy - spY2 * 0.25 + spY2 * 1.05 * s4);
            ctx.stroke();
          }
        }
        break;
      }

      case "note_geometry": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, "rgba(30,94,63,0.35)", 1.3);
        ctx.fillStyle = "rgba(30,94,63,0.16)";
        for (var gx2 = 22; gx2 < w - 18; gx2 += 20) {
          for (var gy2 = 22; gy2 < h - 18; gy2 += 20) {
            ctx.fillRect(gx2, gy2, 1.6, 1.6);
          }
        }
        var gcx = 104, gcy = h * 0.52, gr = 56;
        var snapped = phase >= 0.52;
        var gTx = 196, gTw = 224;
        if (!snapped) {
          var swp = clamp01(phase / 0.40);
          var steps = Math.max(2, Math.floor(34 * swp));
          ctx.strokeStyle = PRIMARY;
          ctx.lineWidth = 3;
          ctx.beginPath();
          var lx2 = gcx + gr, ly2 = gcy;
          for (var si = 0; si <= steps; si++) {
            var ang = (Math.PI * 2 * si) / 34;
            var wr = gr * (1 + 0.12 * Math.sin(si * 1.7));
            lx2 = gcx + wr * Math.cos(ang);
            ly2 = gcy + wr * Math.sin(ang);
            if (si === 0) ctx.moveTo(lx2, ly2);
            else ctx.lineTo(lx2, ly2);
          }
          ctx.stroke();
          if (phase >= 0.40) drawTapRipple(ctx, lx2, ly2, 10);
          drawFitText(ctx, "①「🎨 原跡繪圖」畫圓／箭頭", gTx, 34, gTw, PRIMARY, "700", 12);
          drawFitText(ctx, "筆尖停住 0.4 秒不抬起…", gTx, 60, gTw, PRIMARY, "700", 11.4);
        } else {
          ctx.strokeStyle = ACCENT;
          ctx.lineWidth = 3.6;
          ctx.beginPath();
          ctx.arc(gcx, gcy, gr, 0, Math.PI * 2);
          ctx.stroke();
          drawFitText(ctx, "② ✨ 瞬間吸附成完美正圓！", gTx, 42, gTw, "#B85D14", "700", 12.4);
        }
        drawFitText(ctx, "• 支援「套索」搬移與「貼紙」印章", gTx, 106, gTw, TEXT_MUTED, "500", 10.6);
        drawFitText(ctx, "• 8 款內建模板＋匯入自訂 PDF 底紙", gTx, 132, gTw, TEXT_MUTED, "500", 10.6);
        break;
      }

      case "note_tape": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, "rgba(30,94,63,0.35)", 1.3);
        drawFitText(ctx, "📝「🎨 原跡繪圖」→「遮罩膠帶」＋「點讀複習」", 20, 20, w - 40, TEXT_MUTED, "600", 10.8);
        drawFitText(ctx, "Q：台灣最高峰「玉山」的海拔高度是多少？", 20, 52, w - 40, TEXT_DARK, "700", 13);

        var ay = 104;
        drawFitText(ctx, "A：", 20, ay, 36, TEXT_DARK, "700", 14);
        var ansX = 54;
        drawFitText(ctx, "海拔 3,952 公尺", ansX + 14, ay, 220, PRIMARY, "800", 15);

        var revealed = phase >= 0.44 && phase <= 0.88;
        if (!revealed) {
          drawPill(ctx, "遮罩膠帶（點讀複習點此翻開）", ansX, ay - 7, 226, 32, "#E07A2B", null, "#FFFFFF", 10.8);
          if (phase >= 0.34) drawTapRipple(ctx, ansX + 113, ay + 9, 14);
          drawFitText(ctx, "① 平時 100% 不透明蓋住重點，看題目不怕偷瞄到答案", 20, h - 38, w - 40, PRIMARY, "700", 10.8);
        } else {
          ctx.save();
          ctx.setLineDash([6, 4]);
          fillStrokeCard(ctx, ansX, ay - 7, 168, 32, 8, "rgba(217,119,36,0.12)", ACCENT, 1.6);
          ctx.restore();
          drawFitText(ctx, "② 👆 點一下變半透明揭曉答案！（再點一下立即蓋回）", 20, h - 38, w - 40, "#B85D14", "700", 10.8);
        }
        break;
      }

      case "note_flashcard": {
        var fcW = 392, fcH = h - 24, fcX = (w - fcW) * 0.5, fcY = 12;
        var flipping = phase >= 0.36 && phase <= 0.48;
        var showBack = phase >= 0.42;
        var scaleX = flipping ? Math.max(0.06, Math.abs(Math.cos(((phase - 0.36) / 0.12) * Math.PI))) : 1;

        ctx.save();
        ctx.translate(w * 0.5, h * 0.5);
        ctx.scale(scaleX, 1);
        ctx.translate(-w * 0.5, -h * 0.5);

        fillStrokeCard(ctx, fcX, fcY, fcW, fcH, 12, CARD_BG, showBack ? ACCENT : PRIMARY, 2);
        if (!showBack) {
          drawPill(ctx, "枝葉筆記 →「閃卡」正面", fcX + 14, fcY + 14, 168, 24, PRIMARY_SOFT, null, PRIMARY, 10.2);
          drawFitText(ctx, "❓ 題目：英文「Resilience」是什麼意思？", fcX + 16, fcY + 74, fcW - 32, TEXT_DARK, "700", 13.2);
          drawPill(ctx, "👆 點擊翻開解答", fcX + 86, fcY + fcH - 44, fcW - 172, 28, PRIMARY_SOFT, PRIMARY, PRIMARY, 10.8);
          if (phase >= 0.28) drawTapRipple(ctx, w * 0.5, fcY + fcH - 30, 13);
        } else {
          drawPill(ctx, "💡 閃卡背面（間隔記憶排程）", fcX + 14, fcY + 14, 186, 24, ACCENT_SOFT, null, "#9A4E0D", 10.2);
          drawFitText(ctx, "答案：心理韌性、恢復力 ✨", fcX + 16, fcY + 68, fcW - 32, PRIMARY, "800", 14.5);
          drawFitText(ctx, "支援從書籍重點劃線與問答卡一鍵匯入題庫", fcX + 16, fcY + 98, fcW - 32, TEXT_MUTED, "500", 10.2);

          var grades = ["重來 · 1分", "偏難", "✓ 記得", "熟練"];
          var gGap = 6;
          var gW = (fcW - 28 - gGap * 3) / 4;
          for (var gi = 0; gi < 4; gi++) {
            var gx3 = fcX + 14 + gi * (gW + gGap);
            var hit = gi === 2 && phase >= 0.68;
            drawPill(ctx, grades[gi], gx3, fcY + fcH - 44, gW, 30, hit ? ACCENT_SOFT : "#F3F5F2", hit ? ACCENT : "#CCCCCC", hit ? "#9A4E0D" : TEXT_DARK, 10);
            if (hit && phase < 0.84) drawTapRipple(ctx, gx3 + gW * 0.5, fcY + fcH - 29, 12);
          }
        }
        ctx.restore();
        break;
      }

      case "note_audio": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, "rgba(30,94,63,0.35)", 1.3);
        drawFitText(ctx, "🎙️ 音筆同步錄音（切至「點讀複習」點手寫字跡即跳播原音）", 18, 20, w - 36, PRIMARY, "700", 11.2);

        var bl = 22, br = w - 22, by = 82;
        ctx.strokeStyle = "#D0D9D3";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(bl, by);
        ctx.lineTo(br, by);
        ctx.stroke();

        var ratio = phase < 0.35 ? 0.14 : Math.min(0.94, 0.55 + (phase - 0.35) * 0.45);
        var px3 = lerp(bl, br, ratio);
        ctx.strokeStyle = ACCENT;
        ctx.beginPath();
        ctx.moveTo(bl, by);
        ctx.lineTo(px3, by);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(px3, by, 7, 0, Math.PI * 2);
        ctx.fillStyle = ACCENT;
        ctx.fill();

        var stamps = ["00:15 開場前言", "👆 01:45 必考結論", "02:30 Q&A 補充"];
        var sg = 8;
        var sw2 = (w - 36 - sg * 2) / 3;
        for (var si2 = 0; si2 < 3; si2++) {
          var sx2 = 18 + si2 * (sw2 + sg);
          var jumped = si2 === 1 && phase >= 0.35;
          drawPill(ctx, stamps[si2], sx2, 118, sw2, 34, jumped ? ACCENT_SOFT : PRIMARY_SOFT, jumped ? ACCENT : PRIMARY, jumped ? "#9A4E0D" : PRIMARY, 10.2);
          if (si2 === 1 && phase >= 0.26 && phase <= 0.42) drawTapRipple(ctx, sx2 + sw2 * 0.5, 135, 14);
        }
        drawFitText(ctx, "• 錄音期間每一筆手寫自動綁定秒數，亦支援語音轉逐字稿", 18, 168, w - 36, TEXT_MUTED, "500", 10.2);
        break;
      }

      case "note_scanner": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, "rgba(30,94,63,0.35)", 1.3);
        var tL = 26, tR = 194, tT = 24, tB = h - 24;
        var rp = clamp01(phase / 0.36);
        var pTL = { x: lerp(tL + 18, tL, rp), y: lerp(tT + 12, tT, rp) };
        var pTR = { x: lerp(tR - 10, tR, rp), y: lerp(tT + 22, tT, rp) };
        var pBR = { x: lerp(tR + 6, tR, rp), y: lerp(tB - 8, tB, rp) };
        var pBL = { x: lerp(tL - 8, tL, rp), y: lerp(tB - 16, tB, rp) };
        var white = phase >= 0.56;

        ctx.beginPath();
        ctx.moveTo(pTL.x, pTL.y);
        ctx.lineTo(pTR.x, pTR.y);
        ctx.lineTo(pBR.x, pBR.y);
        ctx.lineTo(pBL.x, pBL.y);
        ctx.closePath();
        ctx.fillStyle = white ? "#FFFFFF" : "#CFD4CF";
        ctx.fill();
        if (!white) {
          ctx.beginPath();
          ctx.moveTo((pTL.x + pBL.x) * 0.5, (pTL.y + pBL.y) * 0.5);
          ctx.lineTo(pTR.x, pTR.y);
          ctx.lineTo(pBR.x, pBR.y);
          ctx.lineTo(pBL.x, pBL.y);
          ctx.closePath();
          ctx.fillStyle = "#B3B8B3";
          ctx.fill();
        }
        ctx.strokeStyle = white ? ACCENT : PRIMARY;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        if (phase < 0.42) {
          [pTL, pTR, pBR, pBL].forEach(function (pt) {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
            ctx.fillStyle = PRIMARY;
            ctx.fill();
          });
        }
        if (phase >= 0.36) {
          drawFitText(ctx, "講義重點摘要", tL + 14, tT + 20, tR - tL - 28, white ? "#111111" : "#555555", "700", 11.2);
          drawFitText(ctx, "1. 光合作用反應", tL + 14, tT + 48, tR - tL - 28, white ? "#111111" : "#555555", "600", 10.4);
          drawFitText(ctx, "2. 能量轉換機制", tL + 14, tT + 72, tR - tL - 28, white ? "#111111" : "#555555", "600", 10.4);
        }
        if (phase >= 0.38 && phase <= 0.64) {
          var sy = lerp(tT, tB, clamp01((phase - 0.38) / 0.26));
          ctx.strokeStyle = ACCENT;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(tL - 4, sy);
          ctx.lineTo(tR + 4, sy);
          ctx.stroke();
        }

        var ix = 212, iw = 210;
        if (phase < 0.38) {
          drawFitText(ctx, "①「📐 梯形四角拉正」", ix, 54, iw, PRIMARY, "700", 12);
          drawFitText(ctx, "斜拍紙本講義自動變端正矩形", ix, 84, iw, TEXT_MUTED, "500", 10.6);
        } else if (phase < 0.66) {
          drawFitText(ctx, "② 點選「白底去陰影」", ix, 54, iw, "#B85D14", "700", 12);
          drawFitText(ctx, "濾除檯燈與手機陰影變清晰黑字", ix, 84, iw, TEXT_MUTED, "500", 10.6);
        } else {
          fillStrokeCard(ctx, ix, 24, iw, h - 48, 8, PRIMARY_SOFT, PRIMARY, 1.4);
          drawFitText(ctx, "③ 🔍 本機離線 OCR 擷取：", ix + 12, 38, iw - 24, PRIMARY, "700", 10.8);
          drawFitText(ctx, "「1. 光合作用 / 2. 能量轉換」", ix + 12, 68, iw - 24, TEXT_DARK, "600", 10.2);
          drawFitText(ctx, "免連網即可辨識並現場編輯", ix + 12, 94, iw - 24, TEXT_MUTED, "500", 9.8);
          drawPill(ctx, "插入掃描圖卡 ／ 僅插入純文字", ix + 10, h - 60, iw - 20, 25, PRIMARY, null, "#FFFFFF", 9.6);
        }
        break;
      }

      case "cloud_relay": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, PRIMARY, 1.4);
        // 左：通勤手機 (16..138, w: 122)
        var phX = 16, phW = 122;
        fillStrokeCard(ctx, phX, 24, phW, h - 48, 10, "#F4F8F5", PRIMARY, 1.6);
        drawFitText(ctx, "📱 通勤手機", phX + 10, 38, phW - 20, PRIMARY, "700", 10.8);
        drawFitText(ctx, "讀至 48%", phX + 10, 74, phW - 20, TEXT_DARK, "800", 13);
        drawFitText(ctx, "＋3 處重點筆記", phX + 10, 106, phW - 20, TEXT_MUTED, "500", 10);
        drawFitText(ctx, "＋12 張記憶閃卡", phX + 10, 128, phW - 20, TEXT_MUTED, "500", 10);

        // 中：個人雲端直連 (148..252, w: 104)
        drawPill(ctx, "☁️ 個人雲端直連", 148, h * 0.5 - 16, 104, 32, ACCENT_SOFT, ACCENT, "#9A4E0D", 9.8);
        var beam = (phase * 1.4) % 1;
        var bx2 = lerp(phX + phW + 5, 257, beam);
        ctx.beginPath();
        ctx.arc(bx2, h * 0.5 - 26, 4.8, 0, Math.PI * 2);
        ctx.fillStyle = ACCENT;
        ctx.fill();

        // 右：電子紙閱讀器 (262..424, w: 162)
        var erX = 262, erW = 162;
        var synced = phase >= 0.45;
        fillStrokeCard(ctx, erX, 20, erW, h - 40, 9, "#FFFFFF", synced ? ACCENT : "#333333", synced ? 2.2 : 1.6);
        drawFitText(ctx, "📖 家中電子紙閱讀器", erX + 10, 34, erW - 20, "#111111", "700", 10.8);
        drawFitText(ctx, synced ? "⚡ 秒跳至 48% 同段落！" : "立即雙向同步接力…", erX + 10, 70, erW - 20, synced ? "#B85D14" : TEXT_MUTED, "800", 11.2);
        drawFitText(ctx, "✓ Google / Dropbox", erX + 10, 108, erW - 20, PRIMARY, "600", 10);
        drawFitText(ctx, "✓ OneDrive / WebDAV", erX + 10, 130, erW - 20, PRIMARY, "600", 10);
        break;
      }

      case "companion_tree": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, PRIMARY, 1.4);
        var grow = 0.35 + 0.65 * clamp01(phase / 0.65);
        var tx = 90, baseY = h - 34;
        ctx.strokeStyle = "#6D4C3D";
        ctx.lineWidth = 6.5 * grow;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tx, baseY);
        ctx.lineTo(tx, baseY - 64 * grow);
        ctx.stroke();

        var radii = [27, 21, 19];
        var offsets = [[0, -72], [-20, -56], [20, -56]];
        ctx.fillStyle = "#2E7D4F";
        for (var ci = 0; ci < 3; ci++) {
          ctx.beginPath();
          ctx.arc(tx + offsets[ci][0] * grow, baseY + offsets[ci][1] * grow, radii[ci] * grow, 0, Math.PI * 2);
          ctx.fill();
        }
        if (phase > 0.45) drawPill(ctx, "🪙 +欣樹幣", tx - 42, 18, 84, 23, "#FFF4D6", ACCENT, "#9A4E0D", 9.8);
        drawFitText(ctx, "欣樹年輪成長樹", tx, h - 26, 144, PRIMARY, "700", 10.4, FONT_SANS, "center");

        var rx4 = 176, rw4 = 248;
        fillStrokeCard(ctx, rx4, 18, rw4, h - 36, 9, "#F7FAF8", "rgba(30,94,63,0.4)", 1.3);
        drawFitText(ctx, "🏡 角色小屋 · 5 階段夥伴養成", rx4 + 12, 30, rw4 - 24, PRIMARY, "700", 11.4);
        drawFitText(ctx, "💬「今天也一起安靜讀完一章吧！」", rx4 + 12, 58, rw4 - 24, TEXT_DARK, "600", 10.2);
        drawFitText(ctx, "• 房間家具／服裝造型／頭飾／跟寵", rx4 + 12, 86, rw4 - 24, TEXT_MUTED, "500", 10);
        drawFitText(ctx, "• 五子棋／數獨／密碼／成語／16 張麻將", rx4 + 12, 110, rw4 - 24, TEXT_MUTED, "500", 10);
        drawPill(ctx, phase > 0.5 ? "🀄 集滿 3 位夥伴開桌 · 純益智零押注" : "🐾 免費版開放前 4 位夥伴體驗", rx4 + 12, h - 52, rw4 - 24, 25, PRIMARY_SOFT, PRIMARY, PRIMARY, 9.8);
        break;
      }
    }
  }

  function initShowcase() {
    var root = document.getElementById("animatedFeatureShowcase");
    if (!root) return;

    var mode = root.getAttribute("data-page-cat") || "all";
    var cardsState = [];

    var filtered = TOPICS.filter(function (topic) {
      if (mode === "featured") return topic.featured;
      if (mode === "all") return true;
      return topic.cat === mode;
    });

    root.innerHTML = "";
    filtered.forEach(function (topic) {
      var card = document.createElement("article");
      card.className = "demo-card";
      card.id = topic.id;

      var headerRow = document.createElement("div");
      headerRow.className = "demo-meta-row";
      headerRow.innerHTML =
        '<span class="demo-cat-badge">' + escapeHtml(topic.badge) + "</span>" +
        '<span class="demo-trial-badge">' + escapeHtml(topic.trialTag) + "</span>";
      card.appendChild(headerRow);

      var canvasWrap = document.createElement("div");
      canvasWrap.className = "demo-canvas-wrap";
      canvasWrap.title = "點擊畫面可從頭重播示範動畫";
      var canvas = document.createElement("canvas");
      canvas.className = "demo-canvas";
      canvas.setAttribute("aria-label", topic.title);
      canvasWrap.appendChild(canvas);

      var replayHint = document.createElement("span");
      replayHint.className = "demo-replay-tag";
      replayHint.textContent = "↻ 點擊重播";
      canvasWrap.appendChild(replayHint);

      card.appendChild(canvasWrap);

      var titleEl = document.createElement("h3");
      titleEl.className = "demo-title";
      titleEl.innerHTML = formatTitleHtml(topic.title);
      card.appendChild(titleEl);

      var sumEl = document.createElement("p");
      sumEl.className = "demo-summary";
      sumEl.textContent = topic.summary;
      card.appendChild(sumEl);

      if (topic.paths && topic.paths.length > 0) {
        var pathBox = document.createElement("div");
        pathBox.className = "demo-path-box";
        var headerSvg =
          '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">' +
            '<circle cx="10" cy="10" r="8.6" fill="#E3F2EA" stroke="#1E5E3F" stroke-width="1.5"/>' +
            '<path d="M13.8 6.2L11.3 11.3 6.2 13.8 8.7 8.7Z" fill="#D97724" stroke="#1E5E3F" stroke-width="1" stroke-linejoin="round"/>' +
            '<circle cx="10" cy="10" r="1.3" fill="#FFFDF8"/>' +
          "</svg>";
        var itemSvg =
          '<svg class="demo-path-icon" viewBox="0 0 20 20" width="19" height="19" aria-hidden="true">' +
            '<rect x="1" y="1" width="18" height="18" rx="5.5" fill="#1E5E3F"/>' +
            '<rect x="1.5" y="1.5" width="17" height="17" rx="5" fill="none" stroke="#B4DEC7" stroke-width="1" opacity="0.65"/>' +
            '<circle cx="5.6" cy="10" r="1.35" fill="#F5C06B"/>' +
            '<path d="M7.6 10h6.4M10.7 6.6L14.2 10l-3.5 3.4" fill="none" stroke="#FFFFFF" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round"/>' +
          "</svg>";
        var pathHtml =
          '<div class="demo-path-header"><span class="demo-path-header-icon">' + headerSvg + '</span><span><span class="nw">App 內開關／調整路徑</span> <span class="nw">（Play 商店版實機用字）</span></span></div>' +
          '<ul class="demo-path-list">';
        topic.paths.forEach(function (p) {
          pathHtml +=
            '<li class="demo-path-item">' +
              itemSvg +
              '<div class="demo-path-content"><span class="demo-path-label">' +
              escapeHtml(p.label) +
              "：</span>" +
              formatRouteWithChips(p.route) +
              "</div>" +
            "</li>";
        });
        pathHtml += "</ul>";
        pathBox.innerHTML = pathHtml;
        card.appendChild(pathBox);
      }

      var ul = document.createElement("ul");
      ul.className = "demo-bullets";
      topic.bullets.forEach(function (b) {
        var li = document.createElement("li");
        li.innerHTML = formatBulletHtml(b);
        ul.appendChild(li);
      });
      card.appendChild(ul);

      root.appendChild(card);

      var state = {
        id: topic.id,
        canvas: canvas,
        visible: true,
        offsetMs: cardsState.length * 460
      };
      canvasWrap.addEventListener("click", function () {
        state.offsetMs = -performance.now();
      });
      cardsState.push(state);
    });

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            for (var i = 0; i < cardsState.length; i++) {
              if (cardsState[i].canvas === entry.target) {
                cardsState[i].visible = entry.isIntersecting;
                break;
              }
            }
          });
        },
        { rootMargin: "140px" }
      );
      cardsState.forEach(function (st) {
        observer.observe(st.canvas);
      });
    }

    var CYCLE_MS = 5200;
    function tick(now) {
      var dpr = Math.min(window.devicePixelRatio || 1, 3);
      for (var i = 0; i < cardsState.length; i++) {
        var st = cardsState[i];
        if (!st.visible) continue;
        var rect = st.canvas.getBoundingClientRect();
        var cssW = Math.max(240, Math.round(rect.width || 340));
        var cssH = Math.round((cssW * DESIGN_H) / DESIGN_W);
        var targetW = Math.max(1, Math.round(cssW * dpr));
        var targetH = Math.max(1, Math.round(cssH * dpr));
        if (st.canvas.width !== targetW || st.canvas.height !== targetH) {
          st.canvas.width = targetW;
          st.canvas.height = targetH;
        }
        var ctx = st.canvas.getContext("2d");
        ctx.save();
        ctx.scale(targetW / DESIGN_W, targetH / DESIGN_H);
        var phase = (((now + st.offsetMs) % CYCLE_MS) + CYCLE_MS) % CYCLE_MS / CYCLE_MS;
        renderScene(ctx, DESIGN_W, DESIGN_H, st.id, phase);
        ctx.restore();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initShowcase);
  } else {
    initShowcase();
  }
})();
