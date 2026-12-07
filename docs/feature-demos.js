/* 《讀欣樹 DuXinShu Reader》官網 19 大核心功能高解析向量動態示範引擎（支援多頁面分類載入 · Retina 60fps Canvas） */
(function () {
  "use strict";

  var PRIMARY = "#1E5E3F";
  var PRIMARY_SOFT = "rgba(30, 94, 63, 0.13)";
  var ACCENT = "#D97724";
  var ACCENT_SOFT = "rgba(217, 119, 36, 0.20)";
  var CARD_BG = "#FFFDF9";
  var STAGE_BG = "#E9F0EA";
  var TEXT_DARK = "#1F2D24";
  var TEXT_MUTED = "#5A6E61";

  var TOPICS = [
    // ═══════════════ 專頁一：閱讀排版・漫畫 PDF ＆ 電子紙（6 組動圖） ═══════════════
    {
      id: "reader_vertical",
      cat: "reader",
      featured: true,
      badge: "閱讀排版核心",
      trialTag: "🌱 免費版 5 本藏書額度內開放",
      title: "📜 一鍵繁體右起直書 ＋ 上下文詞彙級簡繁轉換",
      summary: "遵循台灣正體排印規範的右起直書引擎，自動轉正直排括號引號並將句讀標點置中；內建上下文簡繁轉換，精準區分一簡對多繁詞彙且全章字數 1:1 對齊不跑位。",
      bullets: [
        "右上角一鍵切換「橫排」與「繁體直排（右起直書）」，支援橫排左右／直排上下兩端對齊與段落首行縮排開關。",
        "結合上下文詞彙辨識，精準處理「白髮／發現」、「牛肉麵／畫面」、「心裡／里程」、「關係／系統」等易錯字。",
        "底部工具列隨時在「原文／繁體正體／簡體」間即時切換，書籤與四色重點劃線座標 100% 精準對位。"
      ]
    },
    {
      id: "reader_typography",
      cat: "reader",
      featured: false,
      badge: "字型館與古典紙框",
      trialTag: "🌱 免費版 5 本藏書額度內開放",
      title: "🎨 14 款護眼紙色、12 款古典雕花邊框 ＋ 開源繁體字型館",
      summary: "從溫潤宣紙、晨露松青到燭光夜讀與電子紙純白，搭配 12 款零體積向量書頁邊框與精選台灣正體開源字型館，打造宛如實體精裝書的展卷儀式感。",
      bullets: [
        "內建霞鶩文楷 TC、源雲明體 TW、落燕手寫體與黑體；線上開源字型館支援一鍵免費下載芫荽、jf open 粉圓體、5.6 萬字防缺字一點明體與仙人掌明體，並可批次匯入個人 .ttf / .otf 字型檔。",
        "12 款精緻書頁裝飾邊框（鎏金花葉、松竹書卷、星芒幾何、森語藤蔓、花窗雅韻、落櫻花箋、星月童話、貓爪書語、古典藏書票等），自動隨日夜紙色調整色澤。",
        "支援無段微調字級大小、字距、行距、段距與上下左右頁邊距。"
      ]
    },
    {
      id: "reader_quotecard",
      cat: "reader",
      featured: false,
      badge: "選字・金句卡・聽書",
      trialTag: "🌱 免費版 5 本藏書額度內開放",
      title: "🔖 水滴選字四色劃線、繁簡通搜、金句分享卡 ＆ 背景 TTS 聽書",
      summary: "長按書頁滑動水滴雙游標即可精準框選詞句，一鍵標註四色重點劃線、跨繁簡搜尋全書、生成質感金句圖卡，或切換背景語音朗讀。",
      bullets: [
        "支援嫩葉綠、琥珀金、山櫻粉、晴空藍四色重點劃線與讀後心得，即使書檔原為簡體，輸入繁體關鍵字亦能「繁簡通搜」全書。",
        "內建「金句分享卡產生器」，可將喜愛的段落套用星夜鎏金、宣紙古印等主題匯出為高解析美圖分享。",
        "支援系統 TTS 背景有聲聽書（可調語速、睡眠定時關閉，鎖定螢幕仍可持續朗讀並自動跟隨高亮段落）。"
      ]
    },
    {
      id: "reader_manga",
      cat: "reader",
      featured: false,
      badge: "漫畫與插圖專精",
      trialTag: "🌱 免費版單本上限 400 頁／80 MB",
      title: "🖼️ 漫畫跨頁智慧切單頁 ＋ 雙擊無縫縮放不誤彈選單",
      summary: "閱讀雙頁合併掃描的 CBZ / EPUB / PDF 漫畫時，自動沿中線裁切為單頁滿版畫面，支援日漫右翻（先右後左）與美漫左翻順序。",
      bullets: [
        "開啟「漫畫跨頁自動切單頁」後，6～7.8 吋隨身閱讀器不必縮成螞蟻字也能滿版看清每一格對白；平板橫放時可自動還原雙頁跨頁展卷。",
        "連點兩下畫面任意位置即可平滑放大檢視細節，再次雙擊縮小全程不誤彈閱讀選單，縮小後立即可連續雙擊再放大。",
        "同步支援韓漫／條漫垂直無縫連續捲動模式與自訂章節插圖全幅瀏覽。"
      ]
    },
    {
      id: "reader_pdf",
      cat: "reader",
      featured: false,
      badge: "PDF 論文與講義",
      trialTag: "🌱 免費版單本上限 400 頁／80 MB",
      title: "📄 PDF 智慧裁切白邊（放大 30%）＋ 原頁手寫批註與匯出",
      summary: "針對四周留有寬大白邊的學術論文與講義，一鍵自動偵測版心裁除白邊，將內文字體瞬間放大約 30%，並支援直接落筆螢光標記與手寫眉批。",
      bullets: [
        "自動裁白邊支援全書記憶與奇偶頁版心自適應，在小螢幕電子紙閱讀器上看 A4 論文不必每頁手動縮放平移。",
        "內建低延遲原頁手寫畫筆、半透明螢光筆與橡皮擦，支援觸控筆壓感粗細與多色切換。",
        "所有 PDF 批註筆跡皆可跨裝置雲端同步，更能一鍵「匯出含手寫批註之標準 PDF 檔案」供電腦閱讀或列印。"
      ]
    },
    {
      id: "reader_eink",
      cat: "reader",
      featured: true,
      badge: "電子紙專屬最佳化",
      trialTag: "🌱 免費版內建開放測試",
      title: "🖥️ 電子紙（E-Ink）極速無殘影模式 ＋ 九宮格觸控＆藍牙翻頁器",
      summary: "專為文石 BOOX、MooInk、HyRead、Meebook、Bigme 等開放式墨水屏打造的純黑白高對比無殘影模式，關閉多餘動畫閃爍並支援手寫筆硬體加速。",
      bullets: [
        "切換至「電子紙極速高對比」主題後，全站介面與對話框自動改為純黑實線框與純白底色，翻頁俐落零殘影。",
        "內建「九宮格觸控區域自訂」，左手單手握持閱讀器時，也能把螢幕左側全部設為「下一頁」。",
        "完整支援音量鍵翻頁、藍牙翻頁器、迷你遊戲手把（L1/R1 肩鍵及任意按鍵自訂功能綁定）與定時自動翻頁。"
      ]
    },

    // ═══════════════ 專頁二：自由筆記工坊 ＆ 記憶閃卡（9 組 App 內建同源動圖） ═══════════════
    {
      id: "note_split",
      cat: "notes",
      featured: true,
      badge: "自由筆記工坊 · 邊讀邊寫",
      trialTag: "🌱 免費版累計限建 3 篇自由筆記",
      title: "📖 同螢幕邊讀邊寫：分隔桿無段拖曳比例 ＋ 一鍵全螢幕寫",
      summary: "看電子書或 PDF 時不必跳出畫面切換 App！直接在閱讀器內上下（平板橫向為左右）雙開書籍與專屬康乃爾筆記，邊讀邊整理知識。",
      bullets: [
        "於閱讀畫面輕點中央呼出選單，按下「📓 邊讀邊寫」，立即在同螢幕並排展開目前書籍與該書專屬自由筆記。",
        "按住中間分隔握把即可自由拉動書本與筆記視窗比例；在直向手機切換至手寫模式時更會自動放大書寫空間。",
        "需要大面積繪製流程圖時，點選筆記工具列「⤢ 全螢幕寫」暫時展開滿版，寫完點「回雙開」秒回原書對照。"
      ]
    },
    {
      id: "note_citation",
      cat: "notes",
      featured: false,
      badge: "自由筆記工坊 · 原文溯源",
      trialTag: "🌱 免費版累計限 3 篇 · 單篇 3,000 字",
      title: "📌 書中選字一鍵摘錄引用卡 ＋ 點擊「跳回書頁 ↗」秒回原段落",
      summary: "看到精彩段落不必複製貼上，更不怕幾個月後忘記出處！一鍵將原文連同書名、章節與字元座標變為結構化引用卡收進筆記。",
      bullets: [
        "在電子書內反白選取文字後點選「＋ 自由筆記」，原文與章節資訊立刻插入該書專屬筆記成為獨立引用區塊。",
        "每張引用卡下方皆附專屬心得欄，可緊接著打字、語音聽寫或手寫選字補上個人眉批。",
        "日後複習筆記想重溫上下文時，只要點擊引用卡上的「跳回書頁 ↗」，閱讀器立即開書並精準翻回那一段話！"
      ]
    },
    {
      id: "note_wikilink",
      cat: "notes",
      featured: false,
      badge: "自由筆記工坊 · 知識圖譜",
      trialTag: "🌱 免費版累計限建 3 篇（買斷無限）",
      title: "🔗 Obsidian 風格 [[雙向連結]] 與自動反向連結知識網",
      summary: "在筆記內輸入 [[目標筆記標題]]（或點擊底部「🔗 +[[連結]]」按鈕挑選），就像裝上任意門把跨書筆記串成雙向互通的個人知識庫。",
      bullets: [
        "輸入如 [[京都美食]] 後，段落下方立即出現跳轉按鈕，點一下直接開啟該篇筆記（若尚未建立則自動新建）。",
        "系統自動在《京都美食》底部建立「👈 反向連結：來自哪些筆記」，完全不必手動兩邊補超連結即可來回穿梭。",
        "支援內文輸入 #多層標籤（如 #讀書/心理學）自動分類，並可匯出為標準 Markdown（.md）或高解析 PDF 文件。"
      ]
    },
    {
      id: "note_handwriting",
      cat: "notes",
      featured: false,
      badge: "自由筆記工坊 · 離線手寫",
      trialTag: "🌱 免費版單篇上限 3,000 字",
      title: "✍️ 離線手寫選字盤：停筆自動清屏上字 ＋ 長按扭動自訂工具列",
      summary: "不愛虛擬鍵盤擋住畫面、又希望筆記存成整齊可搜尋的印刷文字？切換至「手寫選字」即可在米字格寫完一字自動清屏上字、流暢連寫下一字！",
      bullets: [
        "寫完完整字形停筆約 0.8 秒即自動淡出筆跡並填入首選字（支援快／慢／手動選字切換），上方保留同音與形近候選字一鍵替換。",
        "長按上方標點符號或語言列任一顆按鈕，按鈕會輕微扭動，可直接左右拖曳排成您最順手的標點順序。",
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
      summary: "內建康乃爾筆記、方格原稿紙、子彈點陣、經典橫線、細緻方格、待辦計畫、雙欄對照與純白空白 8 款向量底紙（亦可載入自訂 PDF 當底紙）！",
      bullets: [
        "單指／觸控筆自由書寫並支援角色印章貼紙；雙指放上畫布即可放大最高 3.5 倍與平滑捲動，小螢幕也能工整寫小字。",
        "隨手畫出直線、箭頭、圓圈、三角形或方框後「筆尖停在螢幕 0.4 秒不抬起」，歪斜筆跡瞬間吸附成完美幾何圖形！",
        "支援「套索工具」圈選筆跡整塊搬移、縮放、換色或一鍵轉為印刷文字區塊，手寫內容亦支援背景 OCR 全文檢索。"
      ]
    },
    {
      id: "note_tape",
      cat: "notes",
      featured: true,
      badge: "自由筆記工坊 · 自我抽考",
      trialTag: "🌱 免費版單篇上限 5 頁手寫畫布",
      title: "🩹 記憶遮罩膠帶：不透明蓋住關鍵答案，點一下半透明揭曉",
      summary: "背誦年代、法條、醫學名詞或單字時最怕眼睛不小心瞄到答案！「遮罩膠帶」就像學生時代的遮答案貼紙，讓任何手寫講義一秒變成抽考卷。",
      bullets: [
        "在「🎨 原跡繪圖」點選「🩹 遮罩膠帶」，直接塗過手寫重點或 PDF 底紙上的關鍵答案，深色膠帶即 100% 不透明遮蔽底層文字。",
        "複習時切換至「點讀複習」模式：先在心裡作答，輕點一下膠帶即轉為半透明虛線框露出答案，再點一下立即蓋回。",
        "電子紙模式下亦針對黑白墨水屏對比特別調校，遮蔽嚴密不透字、翻開清晰好讀。"
      ]
    },
    {
      id: "note_flashcard",
      cat: "notes",
      featured: false,
      badge: "記憶閃卡工坊",
      trialTag: "🌱 免費版上限 15 張閃卡（買斷無限）",
      title: "🃏 記憶閃卡（Spaced Repetition）：一鍵從劃線匯入 ＋ 智慧排程",
      summary: "不必重新手打單字卡！一鍵把書中重點劃線與自由筆記內的「折疊問答區塊」自動匯入為正反面抽考閃卡，依記憶曲線自動安排下次複習時間。",
      bullets: [
        "於枝葉筆記館右上角點選「🃏 閃卡 → ⚡ 從劃線與問答自動匯入」，幾秒內自動建立抽考牌組（亦支援手動新增與編輯正反面）。",
        "測驗時正面顯示題目、點擊卡片 3D 翻面揭曉答案，再依熟悉度點選「忘了（1 分鐘後）／有點難／記住了（3 天後）／太簡單（7 天+）」。",
        "答錯的卡片當場加強重考、熟記的卡片自動拉長複習間隔，且複習進度可跨手機與閱讀器雙向雲端同步。"
      ]
    },
    {
      id: "note_audio",
      cat: "notes",
      featured: false,
      badge: "自由筆記工坊 · 音筆同步",
      trialTag: "🌱 免費版單篇上限 3 段音筆錄音",
      title: "🎙️ 音筆時間軸同步錄音：點一下手寫字跡，秒跳回落筆當時原音",
      summary: "聽演講、上課或開讀書會錄音幾十分鐘最怕拉進度條大海撈針！音筆同步讓錄音期間寫下的每一筆字跡與段落都自動記住錄音秒數。",
      bullets: [
        "點擊右上角「🎙️ 錄音」開始錄製，期間只需在畫布隨手寫下「必考結論」幾個字，系統即自動綁定該筆畫的精準時間戳。",
        "事後切換到「點讀複習」點一下紙上的「必考結論」，音軌立即自動跳回寫下那筆字的前 1.5 秒播放當時講師原音！",
        "支援勾選「邊錄邊轉即時字幕」、打字列「🎤 語音聽寫」，以及 Android 13+ 本機轉寫或選填個人免費 Gemini 金鑰產生逐字稿摘要。"
      ]
    },
    {
      id: "note_scanner",
      cat: "notes",
      featured: false,
      badge: "自由筆記工坊 · 講義掃描",
      trialTag: "🌱 免費版累計限建 3 篇自由筆記",
      title: "📷 講義拍照四角梯形拉正 ＋ 一鍵去陰影雪白化 ＋ 離線 OCR",
      summary: "手邊有實體書頁、紙本講義或會議白板想收進筆記？內建免費文件掃描器可拉正斜拍照片、消除檯燈與手機陰影，並離線抓出圖中文字！",
      bullets: [
        "在打字排版底部點選「📷 拍照掃描/OCR」，斜著拍也沒關係，拖曳 4 顆綠色角點對齊紙張四角即可一鍵透視拉正為端正長方形。",
        "點選「✨ 白底黑字去陰影」，昏暗紙面與手影瞬間化為乾淨雪白底色＋銳利黑字，在電子紙螢幕上閱讀超清晰。",
        "點選「🔍 擷取文字 (OCR)」，免連網即可離線辨識照片中的繁中與英文，一鍵插入筆記搜尋與編輯。"
      ]
    },

    // ═══════════════ 專頁三：書閣整理・四大雲端接力 ＆ 角色養成（4 組動圖） ═══════════════
    {
      id: "library_series",
      cat: "cloud",
      featured: false,
      badge: "林間書閣整理",
      trialTag: "🌱 免費版累計限體驗 5 本藏書",
      title: "📚 四種書閣檢視、套書書匣自動收合 ＋ Wi-Fi／OPDS 無線傳書",
      summary: "支援 EPUB、TXT、PDF、MOBI、AZW3、CBZ 六大格式；多集同系列小說與漫畫自動歸納為「套書書匣」，讀完一集底部直接一鍵續讀下一集！",
      bullets: [
        "右上角可隨時切換「藏書輪盤（陪讀夥伴捧書立繪，點掌中續讀即開書）」、「分類資料夾」、「書封宮格」與「書目清單」四種檢視。",
        "支援多層子資料夾批次掃描匯入、同系列作品自動辨識集數收合為套書匣、「最近閱讀」專區與可重複點選的「#自訂標籤庫」。",
        "免插傳輸線！開啟「Wi-Fi 區網傳書」即可從電腦或手機瀏覽器無線拖曳傳書，亦支援連接個人 Calibre / OPDS 網路書庫。"
      ]
    },
    {
      id: "cloud_relay",
      cat: "cloud",
      featured: false,
      badge: "四大雲端雙向接力",
      trialTag: "🌱 免費版同步上限 5 本書／3 篇筆記",
      title: "☁️ Google Drive / Dropbox / OneDrive / WebDAV 秒級跨機接力",
      summary: "通勤用手機讀到第 48%、回家翻開電子紙閱讀器 0.3 秒自動跳到同一行！所有檔案端對端直連您本人的雲端空間，絕不經過開發者伺服器。",
      bullets: [
        "翻頁、離開書籍與休眠喚醒時自動雙向接力閱讀進度、分類標籤、四色劃線、PDF 手寫筆跡、自由筆記與記憶閃卡。",
        "已在 Android 手機 Google Play 購買完整版（NT$ 60）的讀者，於電子紙閱讀器登入同一雲端帳號同步，即可免費連動啟用最多 2 台本人閱讀器（綁定在線雲端帳號，登出即恢復免費版）。",
        "另內建免網路「離線備援同步包」，一鍵將書櫃進度與全部筆記匯出為單一 JSON 檔案輕鬆換機備份。"
      ]
    },
    {
      id: "cloud_spacesaver",
      cat: "cloud",
      featured: false,
      badge: "空間守護與防誤刪",
      trialTag: "🌱 免費版內建完整支援",
      title: "🧹 智慧省空間按需下載 ＆「釋放本機書檔、100% 永久保留筆記」",
      summary: "電子紙閱讀器容量有限也不怕！跨機同步預設僅下載輕量書目與進度、點書封才按需下載書檔；看完的大檔更能一鍵釋放空間卻永久留存所有讀書筆記。",
      bullets: [
        "可依需求選擇「全部書籍自動上傳雲端」、「僅同步開始閱讀的書」或「純同步進度與筆記（零書檔上傳）」，並支援「僅在 Wi-Fi 下自動上傳書檔」。",
        "點選「釋放 App 內書檔空間」僅會清除 App 內部書檔副本（絕不刪除手機原始下載檔），所有重點劃線、書評與自由筆記 100% 永久留存，日後點書封即可從雲端重載。",
        "「徹底刪除書本」設有嚴謹的兩步驟二次確認機制，貼心杜絕誤觸遺失心血。"
      ]
    },
    {
      id: "companion_tree",
      cat: "cloud",
      featured: false,
      badge: "欣樹年輪與角色小屋",
      trialTag: "🌱 免費版開放第 1～2 階共 4 位夥伴",
      title: "🌱 欣樹年輪成長樹 ＋ 九位陪讀夥伴養成＆書房零押注益智對弈",
      summary: "把每一分鐘專注閱讀與每一筆筆記化為真實成長的年輪與欣樹幣！解鎖專屬書房夥伴、更換服裝家具與隨行跟寵，讀累了還能對弈小憩。",
      bullets: [
        "「欣樹年輪」記錄每日閱讀分鐘數、翻頁數與達成率，並提供多款精美桌面小工具（Home Screen Widget）隨時一鍵展卷。",
        "免費版開放第 1～2 階（吉賽兒、亞克、明日奈、江子辰）與貓頭鷹／小黑貓等基礎跟寵；買斷版解鎖第 3～5 階（姬軒轅、阿黛爾、凱恩斯、七瑾、阿斯摩德＋隱藏角色麻將俠）、地面行走小柴犬等進階跟寵與 +200 欣樹幣感謝禮！",
        "內建五子棋、數獨、4A0B 密碼推理、每日成語推字，以及集滿夥伴後可四人同桌的橫向全螢幕「台灣 16 張書房麻將（含雀聖劇情模式，純益智零押注不倒扣欣樹幣）」。"
      ]
    }
  ];

  function roundRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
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

  function drawPill(ctx, text, x, y, w, h, bg, border, color, fontPx, alignLeft) {
    fillStrokeCard(ctx, x, y, w, h, 7, bg, border, border ? 1.4 : 0);
    ctx.fillStyle = color || PRIMARY;
    ctx.font = "700 " + (fontPx || 11) + 'px -apple-system, BlinkMacSystemFont, "Noto Sans TC", sans-serif';
    ctx.textBaseline = "middle";
    if (alignLeft) {
      ctx.textAlign = "left";
      ctx.fillText(text, x + 10, y + h * 0.5 + 0.5);
    } else {
      ctx.textAlign = "center";
      ctx.fillText(text, x + w * 0.5, y + h * 0.5 + 0.5);
    }
    ctx.textAlign = "left";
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
        if (isVert) fillStrokeCard(ctx, 13, 13, w - 26, h - 26, 7, null, "rgba(184,137,45,0.45)", 1);
        drawPill(ctx, isVert ? "✓ 直排 · 台灣正體 · 兩端對齊" : "切換：直排 · 智慧正體", 16, 16, 174, 24, isVert ? ACCENT_SOFT : PRIMARY_SOFT, isVert ? ACCENT : PRIMARY, isVert ? "#9A4E0D" : PRIMARY, 10.2);
        if (phase > 0.34 && phase < 0.48) drawTapRipple(ctx, 96, 28, 14);

        if (!isVert) {
          ctx.fillStyle = TEXT_MUTED;
          ctx.font = '600 10.5px "Noto Sans TC", sans-serif';
          ctx.fillText("原始橫排簡體書檔（一簡對多繁易錯字）：", 18, 52);
          ctx.fillStyle = TEXT_DARK;
          ctx.font = '700 13px "Noto Sans TC", sans-serif';
          ctx.fillText("“头发白了才发现，牛肉面里的画面…”", 18, 76);
          ctx.fillStyle = PRIMARY;
          ctx.font = '600 11px "Noto Sans TC", sans-serif';
          ctx.fillText("👆 點擊一鍵轉為右起直書＋上下文精準正體", 18, h - 34);
        } else {
          var cols = [
            ["「", "頭", "髮", "白", "了", "才"],
            ["發", "現", "，", "牛", "肉", "麵"],
            ["裡", "的", "畫", "面", "。", "」"]
          ];
          ctx.fillStyle = "#2A2118";
          ctx.font = '700 13.5px "PingFang TC", "Noto Serif TC", serif';
          for (var c = 0; c < cols.length; c++) {
            var colX = w - 42 - c * 36;
            for (var r = 0; r < cols[c].length; r++) {
              ctx.fillText(cols[c][r], colX, 24 + r * 22);
            }
          }
          ctx.fillStyle = "#8C5811";
          ctx.font = '700 10.8px "Noto Sans TC", sans-serif';
          ctx.fillText("✨ 精準區分：白「髮」／「發」現", 18, 56);
          ctx.fillText("✨ 精準區分：牛肉「麵」／畫「面」", 18, 78);
          ctx.fillText("✨ 引號「」自動轉直排、句讀置中", 18, 100);
          ctx.fillStyle = PRIMARY;
          ctx.fillText("✓ 全章字數 1:1 對齊，劃線書籤不跑位", 18, 128);
        }
        break;
      }

      case "reader_typography": {
        var themes = [
          { name: "溫潤宣紙 · 鎏金花葉框", bg: "#F7F3E8", fg: "#232B25", bd: "#B58938", font: "霞鶩文楷 TC" },
          { name: "晨露松青 · 森語藤蔓框", bg: "#E6EFE8", fg: "#1C2E24", bd: "#24523B", font: "芫荽正體" },
          { name: "櫻粉花箋 · 落櫻花箋框", bg: "#FCF0F2", fg: "#382428", bd: "#C4627B", font: "jf open 粉圓" },
          { name: "燭光夜讀 · 星芒幾何框", bg: "#1E1813", fg: "#E6D6C1", bd: "#D99B52", font: "一點明體 8.10" }
        ];
        var ti = Math.floor(phase * 4) % 4;
        var th = themes[ti];
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, th.bg, th.bd, 2.2);
        fillStrokeCard(ctx, 14, 14, w - 28, h - 28, 6, null, th.bd, 1);
        // 四角古典菱花點綴
        [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]].forEach(function (pt) {
          ctx.beginPath();
          ctx.arc(pt[0], pt[1], 3.2, 0, Math.PI * 2);
          ctx.fillStyle = th.bd;
          ctx.fill();
        });
        drawPill(ctx, "🎨 " + th.name, 22, 22, 178, 23, th.bg, th.bd, th.fg, 10);
        drawPill(ctx, "字型：" + th.font, w - 148, 22, 126, 23, th.bg, th.bd, th.bd, 10);
        ctx.fillStyle = th.fg;
        ctx.font = '700 13.5px "Noto Serif TC", "PingFang TC", serif';
        ctx.fillText("山中何事？松花釀酒，春水煎茶。", 24, 64);
        ctx.font = '500 11px "Noto Sans TC", sans-serif';
        ctx.fillText("14 款日夜護眼紙色 × 12 款零體積雕花邊框，", 24, 94);
        ctx.fillText("支援線上開源繁體字型館與自訂 .ttf / .otf 字型匯入。", 24, 114);
        break;
      }

      case "reader_quotecard": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, PRIMARY, 1.4);
        var qStep = phase < 0.48 ? 0 : 1;
        if (qStep === 0) {
          ctx.fillStyle = PRIMARY;
          ctx.font = '700 11px "Noto Sans TC", sans-serif';
          ctx.fillText("📖 水滴雙游標自由選字 ＆ 四色重點劃線", 18, 16);
          var selW = lerp(60, w - 44, clamp01(phase / 0.32));
          fillStrokeCard(ctx, 18, 44, selW, 28, 5, "rgba(104, 189, 134, 0.38)", null, 0);
          ctx.fillStyle = TEXT_DARK;
          ctx.font = '700 12px "Noto Sans TC", sans-serif';
          ctx.fillText("每一本翻開的書，都是落在心田裡的種子。", 22, 51);
          // 水滴游標
          ctx.beginPath();
          ctx.arc(18, 74, 5, 0, Math.PI * 2);
          ctx.arc(18 + selW, 74, 5, 0, Math.PI * 2);
          ctx.fillStyle = PRIMARY;
          ctx.fill();
          var tools = ["🟢 劃線筆記", "🔍 繁簡通搜", "🖼️ 金句圖卡", "🔊 背景聽書"];
          var tw = (w - 48) / 4;
          for (var qi = 0; qi < 4; qi++) {
            var hi = qi === 2 && phase > 0.34;
            drawPill(ctx, tools[qi], 18 + qi * (tw + 4), 96, tw, 26, hi ? ACCENT_SOFT : "#F2F6F3", hi ? ACCENT : "#C8D8CE", hi ? "#9A4E0D" : PRIMARY, 9.5);
          }
          ctx.fillStyle = TEXT_MUTED;
          ctx.font = '500 10px "Noto Sans TC", sans-serif';
          ctx.fillText("• 輸入繁體即可跨簡體原文通搜全書關鍵字", 18, 134);
        } else {
          // 星夜鎏金分享圖卡 + 背景 TTS 波形
          fillStrokeCard(ctx, 18, 18, w * 0.54, h - 36, 10, "#151D2B", "#D4AF6A", 1.8);
          ctx.fillStyle = "#D4AF6A";
          ctx.font = '700 10px "Noto Sans TC", sans-serif';
          ctx.fillText("✨ 星夜鎏金 · 金句分享卡", 28, 28);
          ctx.fillStyle = "#F2EDE2";
          ctx.font = '700 11.5px "Noto Serif TC", serif';
          ctx.fillText("「每一本翻開的書，", 28, 56);
          ctx.fillText("  都是落在心田裡的種子。」", 28, 76);
          ctx.fillStyle = "#AAB4C4";
          ctx.font = '500 9.5px "Noto Sans TC", sans-serif';
          ctx.fillText("——《林間漫遊指南》", 28, 112);

          var ttsX = w * 0.58 + 10;
          fillStrokeCard(ctx, ttsX, 24, w - ttsX - 16, h - 48, 9, "#F4F9F6", PRIMARY, 1.3);
          ctx.fillStyle = PRIMARY;
          ctx.font = '700 10.5px "Noto Sans TC", sans-serif';
          ctx.fillText("🎧 背景有聲聽書", ttsX + 10, 34);
          for (var bw = 0; bw < 8; bw++) {
            var bh2 = 10 + 18 * Math.abs(Math.sin(phase * 18 + bw * 0.9));
            fillStrokeCard(ctx, ttsX + 14 + bw * 13, 86 - bh2 * 0.5, 7, bh2, 3, bw % 2 === 0 ? PRIMARY : ACCENT, null, 0);
          }
          ctx.fillStyle = TEXT_MUTED;
          ctx.font = '500 9.5px "Noto Sans TC", sans-serif';
          ctx.fillText("鎖屏續播 · 睡眠定時", ttsX + 10, 112);
        }
        break;
      }

      case "reader_manga": {
        var step = phase < 0.34 ? 0 : phase < 0.68 ? 1 : 2;
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, "#1E2421", "#35473D", 1.5);
        if (step === 0) {
          var spW = w * 0.58;
          var spX = 16;
          fillStrokeCard(ctx, spX, 20, spW, h - 40, 6, "#FFFFFF", "#CCCCCC", 1.2);
          ctx.strokeStyle = ACCENT;
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(spX + spW * 0.5, 16);
          ctx.lineTo(spX + spW * 0.5, h - 16);
          ctx.stroke();
          ctx.setLineDash([]);

          fillStrokeCard(ctx, spX + 8, 30, spW * 0.5 - 14, h - 60, 4, "#F2F5F3", "#444", 1.2);
          fillStrokeCard(ctx, spX + spW * 0.5 + 6, 30, spW * 0.5 - 14, h - 60, 4, "#E6F2EC", PRIMARY, 1.6);
          ctx.fillStyle = TEXT_DARK;
          ctx.font = '700 10.5px "Noto Sans TC", sans-serif';
          ctx.fillText("② 左頁", spX + 16, h * 0.46);
          ctx.fillStyle = PRIMARY;
          ctx.fillText("① 右頁先讀", spX + spW * 0.5 + 11, h * 0.46);

          ctx.fillStyle = "#FFFFFF";
          ctx.font = '700 11.5px "Noto Sans TC", sans-serif';
          ctx.fillText("① 雙頁掃描漫畫", spX + spW + 12, 34);
          ctx.fillStyle = "#B8CEC1";
          ctx.font = '500 10px "Noto Sans TC", sans-serif';
          ctx.fillText("中線自動智慧裁切", spX + spW + 12, 58);
          ctx.fillText("日漫右起順序單頁化", spX + spW + 12, 76);
        } else {
          var zoom = step === 2 ? 1.24 : 1.0;
          var pageW = 128 * zoom;
          var px = 22;
          fillStrokeCard(ctx, px, 14, pageW, h - 28, 6, "#FFFFFF", ACCENT, 2);
          fillStrokeCard(ctx, px + 10, 24, pageW - 20, 52, 5, "#E9F3EE", PRIMARY, 1.4);
          ctx.fillStyle = PRIMARY;
          ctx.font = "700 " + (step === 2 ? 12 : 10.8) + 'px "Noto Sans TC", sans-serif';
          ctx.fillText(step === 1 ? "① 右頁單頁滿版！" : "🔍 雙擊無縫放大", px + 14, 42);
          fillStrokeCard(ctx, px + 10, 84, pageW - 20, h - 108, 5, "#FFF6EB", ACCENT, 1.3);
          ctx.fillStyle = "#8C4A10";
          ctx.font = '700 10px "Noto Sans TC", sans-serif';
          ctx.fillText("對白字體清晰飽滿", px + 14, 104);
          if (step === 2) drawTapRipple(ctx, px + pageW * 0.5, 52, 16);

          var rx = px + pageW + 14;
          ctx.fillStyle = "#FFFFFF";
          ctx.font = '700 11.5px "Noto Sans TC", sans-serif';
          ctx.fillText(step === 1 ? "② 單頁滿版好讀" : "③ 雙擊縮放零誤觸", rx, 36);
          ctx.fillStyle = "#C7D9CE";
          ctx.font = '500 10px "Noto Sans TC", sans-serif';
          ctx.fillText(step === 1 ? "翻頁依序：①右頁 ➔ ②左頁" : "雙擊縮小不誤彈選單，", rx, 62);
          ctx.fillText(step === 1 ? "小螢幕對白依然清晰" : "縮小後可立即再次雙擊放大", rx, 80);
        }
        break;
      }

      case "reader_pdf": {
        var cropped = phase >= 0.34;
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, "#DDE5DF", null, 0);
        var m = cropped ? 12 : 30;
        var pw = w * 0.48 - m;
        var ph = h - m * 2;
        var px2 = 16 + (cropped ? 0 : 12);
        var realW = pw + (cropped ? 26 : 0);
        fillStrokeCard(ctx, px2, m, realW, ph, 6, "#FFFFFF", cropped ? PRIMARY : "#999", cropped ? 2 : 1.2);
        var fontSz = cropped ? 11.2 : 8.4;
        ctx.fillStyle = TEXT_DARK;
        ctx.font = "700 " + fontSz + 'px "Noto Sans TC", sans-serif';
        ctx.fillText("論文摘要：認知負荷研究", px2 + 10, m + 12);

        if (cropped && phase >= 0.52) {
          var hlP = clamp01((phase - 0.52) / 0.18);
          fillStrokeCard(ctx, px2 + 8, m + 34, (realW - 18) * hlP, 18, 3, "rgba(255, 224, 102, 0.78)", null, 0);
        }
        ctx.fillStyle = "#333";
        ctx.font = "500 " + (cropped ? 10.2 : 7.8) + 'px "Noto Sans TC", sans-serif';
        ctx.fillText("核心結論：手寫與結構化", px2 + 10, m + 36);
        ctx.fillText("雙向提取能顯著強化記憶。", px2 + 10, m + 55);

        if (phase >= 0.72) {
          var inkP = clamp01((phase - 0.72) / 0.16);
          ctx.strokeStyle = "#D93824";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(px2 + 10, m + 74);
          ctx.lineTo(px2 + 10 + (realW - 22) * inkP, m + 74);
          ctx.stroke();
          ctx.fillStyle = "#D93824";
          ctx.font = '700 10px "Noto Sans TC", sans-serif';
          ctx.fillText("✍️ ★ 期末必考重點！", px2 + 10, m + 82);
        }

        var infoX = w * 0.55;
        drawPill(ctx, cropped ? "✂️ 已裁白邊（放大 30%）" : "① 原始 PDF 寬白邊", infoX, 20, w - infoX - 14, 25, cropped ? PRIMARY_SOFT : "#FFFFFF", PRIMARY, PRIMARY, 10);
        ctx.fillStyle = TEXT_DARK;
        ctx.font = '700 10.8px "Noto Sans TC", sans-serif';
        ctx.fillText(phase >= 0.52 ? "② 螢光筆＋原頁手寫批註" : "自動偵測版心放大內文", infoX, 58);
        ctx.fillStyle = TEXT_MUTED;
        ctx.font = '500 9.8px "Noto Sans TC", sans-serif';
        ctx.fillText("• 奇偶頁版心智慧對齊", infoX, 80);
        ctx.fillText("• 筆跡支援雲端跨機同步", infoX, 98);
        if (phase >= 0.75) {
          drawPill(ctx, "📤 匯出含筆跡 PDF", infoX, h - 38, w - infoX - 14, 24, ACCENT_SOFT, ACCENT, "#9A4E0D", 10);
        }
        break;
      }

      case "reader_eink": {
        var einkOn = phase >= 0.25;
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, einkOn ? "#FFFFFF" : CARD_BG, einkOn ? "#000000" : PRIMARY, einkOn ? 2 : 1.5);
        var gx = 16, gy = 18, gw = w * 0.42, gh = h - 36;
        fillStrokeCard(ctx, gx, gy, gw, gh, 8, "#FFFFFF", "#000000", 1.8);
        var cellW = gw / 3, cellH = gh / 3;
        var activeCell = Math.floor(phase * 9) % 9;
        var labels = ["上頁", "選單", "下頁", "上頁", "選單", "下頁", "下頁", "書籤", "下頁"];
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
          ctx.fillStyle = i === activeCell ? "#FFFFFF" : "#111111";
          ctx.font = '700 9.5px "Noto Sans TC", sans-serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(labels[i], cx + cellW * 0.5, cy + cellH * 0.5);
        }
        ctx.textAlign = "left";
        ctx.textBaseline = "top";

        var rx2 = gx + gw + 14;
        drawPill(ctx, "🖥️ E-Ink 純黑白零殘影模式", rx2, 18, w - rx2 - 14, 24, "#FFFFFF", "#000000", "#000000", 9.8);
        ctx.fillStyle = "#000000";
        ctx.font = '700 10.6px "Noto Sans TC", sans-serif';
        ctx.fillText("• 九宮格單手觸控自由定義", rx2, 52);
        ctx.fillText("• 藍牙翻頁器＆小手把肩鍵", rx2, 74);
        ctx.fillText("• 關閉過場閃爍，極速翻頁", rx2, 96);
        var btnPulse = phase > 0.55 && phase < 0.85;
        drawPill(ctx, btnPulse ? "🎮 R1 肩鍵觸發 ➔ 秒翻下頁！" : "🎮 支援外接手把按鍵自訂", rx2, h - 40, w - rx2 - 14, 24, btnPulse ? "#111111" : "#F3F3F3", "#000000", btnPulse ? "#FFFFFF" : "#111111", 9.5);
        break;
      }

      case "library_series": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, PRIMARY, 1.4);
        var grouped = clamp01((phase - 0.22) / 0.30);
        var targetX = 22;
        for (var b = 2; b >= 0; b--) {
          var startX = 16 + b * 50;
          var curX = lerp(startX, targetX + b * 5, grouped);
          var curY = lerp(38, 36 - b * 3, grouped);
          fillStrokeCard(ctx, curX, curY, 48, 74, 6, b === 0 ? "#E4F1EA" : "#F5F8F6", PRIMARY, 1.5);
          if (b === 0) {
            ctx.fillStyle = PRIMARY;
            ctx.font = '700 9.2px "Noto Sans TC", sans-serif';
            ctx.fillText(grouped > 0.8 ? "🗂️ 套書匣" : "第 1 話", curX + 4, curY + 12);
            ctx.fillStyle = TEXT_DARK;
            ctx.font = '700 9px "Noto Sans TC", sans-serif';
            ctx.fillText("芙莉蓮", curX + 8, curY + 32);
            if (grouped > 0.8) drawPill(ctx, "共 3 冊", curX + 4, curY + 50, 40, 17, PRIMARY, null, "#FFF", 8.5);
          }
        }
        ctx.fillStyle = PRIMARY;
        ctx.font = '700 10px "Noto Sans TC", sans-serif';
        ctx.fillText(grouped > 0.7 ? "✓ 同系列自動收合套書書匣！" : "多集漫畫／小說自動歸納…", 16, 124);

        var wx = w * 0.53;
        fillStrokeCard(ctx, wx, 22, w - wx - 14, h - 44, 9, "#F6FAF7", ACCENT, 1.4);
        ctx.fillStyle = "#9A4E0D";
        ctx.font = '700 10.2px "Noto Sans TC", sans-serif';
        ctx.fillText("📡 Wi-Fi 無線傳書 ＆ OPDS", wx + 10, 32);
        var fly = clamp01((phase - 0.45) / 0.35);
        ctx.fillStyle = TEXT_MUTED;
        ctx.font = '500 9.4px "Noto Sans TC", sans-serif';
        ctx.fillText("電腦瀏覽器拖曳書檔秒入庫", wx + 10, 52);
        drawPill(ctx, fly >= 0.95 ? "✓ 已無線入庫！" : "📄 小說全集.epub ➔", wx + 10 + fly * 12, 82, w - wx - 34, 24, fly >= 0.95 ? PRIMARY_SOFT : ACCENT_SOFT, fly >= 0.95 ? PRIMARY : ACCENT, fly >= 0.95 ? PRIMARY : "#9A4E0D", 9.4);
        break;
      }

      case "cloud_spacesaver": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, PRIMARY, 1.4);
        var released = phase >= 0.46;
        fillStrokeCard(ctx, 16, 22, w * 0.42, h - 44, 9, "#F6FAF7", PRIMARY, 1.4);
        ctx.fillStyle = PRIMARY;
        ctx.font = '700 10.5px "Noto Sans TC", sans-serif';
        ctx.fillText("📦 閱讀器儲存空間管理", 26, 32);
        ctx.fillStyle = TEXT_DARK;
        ctx.font = '700 12px "Noto Sans TC", sans-serif';
        ctx.fillText(released ? "App 佔用：0.2 MB ✨" : "大部頭漫畫.cbz：160 MB", 26, 58);
        drawPill(ctx, released ? "✓ 已釋放本機書檔空間" : "👆 點「釋放書檔空間」", 24, 94, w * 0.42 - 16, 24, released ? PRIMARY_SOFT : ACCENT_SOFT, released ? PRIMARY : ACCENT, released ? PRIMARY : "#9A4E0D", 9.5);
        if (phase > 0.36 && phase < 0.50) drawTapRipple(ctx, 24 + (w * 0.42 - 16) * 0.5, 106, 13);

        var rxS = w * 0.48 + 10;
        fillStrokeCard(ctx, rxS, 22, w - rxS - 16, h - 44, 9, "#FFFDF7", ACCENT, 1.4);
        ctx.fillStyle = "#9A4E0D";
        ctx.font = '700 10.5px "Noto Sans TC", sans-serif';
        ctx.fillText("🛡️ 知識結晶獨立永久守護", rxS + 10, 32);
        ctx.fillStyle = TEXT_DARK;
        ctx.font = '600 9.8px "Noto Sans TC", sans-serif';
        ctx.fillText("✓ 18 則重點劃線 100% 留存", rxS + 10, 56);
        ctx.fillText("✓ 自由筆記＆書評 100% 留存", rxS + 10, 76);
        ctx.fillStyle = PRIMARY;
        ctx.fillText("✓ 日後點書封即從雲端重載", rxS + 10, 100);
        break;
      }

      case "note_split": {
        var ox = 10, oy = 8, ow = w - 20, oh = h - 16;
        var isMax = phase >= 0.72;
        if (!isMax) {
          var frac = 0.44 - 0.12 * Math.sin((phase / 0.72) * Math.PI * 2);
          var gap = 10;
          var bh = (oh - gap) * frac;
          var ny = oy + bh + gap;
          var nh = oh - bh - gap;
          fillStrokeCard(ctx, ox, oy, ow, bh, 9, CARD_BG, PRIMARY, 1.5);
          ctx.fillStyle = PRIMARY;
          ctx.font = '700 10.8px "Noto Sans TC", sans-serif';
          ctx.fillText("📖 電子書閱讀視窗（可正常翻頁、劃線摘錄）", ox + 10, oy + 9);

          var barY = oy + bh + gap * 0.5;
          ctx.strokeStyle = ACCENT;
          ctx.lineWidth = 4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(w * 0.38, barY);
          ctx.lineTo(w * 0.62, barY);
          ctx.stroke();

          fillStrokeCard(ctx, ox, ny, ow, nh, 9, CARD_BG, ACCENT, 1.6);
          ctx.fillStyle = "#B85D14";
          ctx.font = '700 10.8px "Noto Sans TC", sans-serif';
          ctx.fillText("📓 該書專屬自由筆記（拉動中間橫桿自由調整大小）", ox + 10, ny + 9);
          if (nh > 46) {
            drawPill(ctx, "⤢ 全螢幕寫", ox + ow - 92, ny + nh - 29, 82, 22, ACCENT_SOFT, ACCENT, "#9A4E0D", 10);
            if (phase >= 0.62) drawTapRipple(ctx, ox + ow - 51, ny + nh - 18, 13);
          }
        } else {
          fillStrokeCard(ctx, ox, oy, ow, oh, 10, CARD_BG, ACCENT, 2);
          ctx.fillStyle = "#B85D14";
          ctx.font = '700 12px "Noto Sans TC", sans-serif';
          ctx.fillText("📓 已展開滿版全螢幕！大空間暢快手寫與畫心智圖", ox + 14, oy + 16);
          ctx.fillStyle = TEXT_MUTED;
          ctx.font = '500 10.5px "Noto Sans TC", sans-serif';
          ctx.fillText("• 支援康乃爾／方格／點陣等 8 種底紙與錄音同步", ox + 14, oy + 44);
          drawPill(ctx, "↙ 點「回雙開」立即回到原書對照", ox + 14, oy + oh - 36, 206, 25, PRIMARY_SOFT, PRIMARY, PRIMARY, 10.5);
        }
        break;
      }

      case "note_citation": {
        var pw2 = w * 0.45, ph2 = h - 18, ty = 9, lx = 8, rx3 = w * 0.53;
        var glow = phase >= 0.78;
        fillStrokeCard(ctx, lx, ty, pw2, ph2, 10, CARD_BG, glow ? ACCENT : PRIMARY, glow ? 2.2 : 1.5);
        ctx.fillStyle = PRIMARY;
        ctx.font = '700 10.8px "Noto Sans TC", sans-serif';
        ctx.fillText("📖《原子習慣》第 2 章", lx + 10, ty + 10);
        fillStrokeCard(ctx, lx + 8, ty + 34, pw2 - 16, 34, 5, glow ? ACCENT_SOFT : "#FFE082", null, 0);
        ctx.fillStyle = TEXT_DARK;
        ctx.font = '700 9.8px "Noto Sans TC", sans-serif';
        ctx.fillText("焦點放在想成為怎樣的人", lx + 11, ty + 45);
        if (phase < 0.36) drawPill(ctx, "👆 點「＋自由筆記」", lx + 10, ty + ph2 - 34, pw2 - 20, 24, PRIMARY, null, "#FFFFFF", 9.8);

        fillStrokeCard(ctx, rx3, ty, pw2, ph2, 10, CARD_BG, "rgba(30,94,63,0.5)", 1.5);
        ctx.fillStyle = PRIMARY;
        ctx.font = '700 10.8px "Noto Sans TC", sans-serif';
        ctx.fillText("📓 我的讀書筆記", rx3 + 10, ty + 10);

        if (phase >= 0.26 && phase <= 0.44) {
          var ft = clamp01((phase - 0.26) / 0.18);
          ctx.beginPath();
          ctx.arc(lerp(lx + pw2, rx3, ft), h * 0.46, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = ACCENT;
          ctx.fill();
        }
        if (phase >= 0.40) {
          var qx = rx3 + 8, qy = ty + 32, qw = pw2 - 16, qh = ph2 - 42;
          fillStrokeCard(ctx, qx, qy, qw, qh, 7, PRIMARY_SOFT, null, 0);
          ctx.strokeStyle = PRIMARY;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(qx + 5, qy + 7);
          ctx.lineTo(qx + 5, qy + qh - 7);
          ctx.stroke();
          ctx.fillStyle = TEXT_DARK;
          ctx.font = '600 9.5px "Noto Sans TC", sans-serif';
          ctx.fillText("❝ 焦點放在想成為…", qx + 11, qy + 10);
          ctx.fillStyle = PRIMARY;
          ctx.fillText("✍️ 心得：從身分認同改變", qx + 11, qy + 28);
          var jt = phase >= 0.68;
          drawPill(ctx, "跳回書頁 ↗", qx + 10, qy + qh - 28, qw - 20, 21, jt ? ACCENT_SOFT : "#FFFFFF", jt ? ACCENT : PRIMARY, jt ? "#9A4E0D" : PRIMARY, 9.5);
          if (phase >= 0.68 && phase <= 0.82) {
            var bt = clamp01((phase - 0.68) / 0.14);
            ctx.beginPath();
            ctx.arc(lerp(rx3, lx + pw2, bt), h * 0.68, 5.5, 0, Math.PI * 2);
            ctx.fillStyle = ACCENT;
            ctx.fill();
          }
        }
        break;
      }

      case "note_wikilink": {
        var cw = w * 0.44, ch = h - 18, cy2 = 9, clx = 8, crx = w * 0.54;
        fillStrokeCard(ctx, clx, cy2, cw, ch, 10, CARD_BG, PRIMARY, 1.7);
        ctx.fillStyle = PRIMARY;
        ctx.font = '700 11px "Noto Sans TC", sans-serif';
        ctx.fillText("📓 日本旅遊行程", clx + 10, cy2 + 10);
        ctx.fillStyle = TEXT_DARK;
        ctx.font = '600 10.2px "Noto Sans TC", sans-serif';
        ctx.fillText(phase < 0.22 ? "午餐吃 [[京都" : "午餐吃 [[京都美食]]", clx + 10, cy2 + 38);
        if (phase >= 0.24) {
          var tapL = phase >= 0.36 && phase <= 0.52;
          drawPill(ctx, "👉 打開《京都美食》", clx + 8, cy2 + ch - 36, cw - 16, 25, tapL ? ACCENT_SOFT : PRIMARY_SOFT, tapL ? ACCENT : PRIMARY, tapL ? "#9A4E0D" : PRIMARY, 9.8);
        }

        var rAct = phase >= 0.46;
        fillStrokeCard(ctx, crx, cy2, cw, ch, 10, CARD_BG, rAct ? ACCENT : "#9AA89F", rAct ? 2.2 : 1.4);
        ctx.fillStyle = PRIMARY;
        ctx.font = '700 11px "Noto Sans TC", sans-serif';
        ctx.fillText("📓 京都美食", crx + 10, cy2 + 10);
        ctx.fillStyle = TEXT_DARK;
        ctx.font = '500 10px "Noto Sans TC", sans-serif';
        ctx.fillText("• 宇治抹茶芭菲", crx + 10, cy2 + 36);
        ctx.fillText("• 鴨川湯豆腐料理", crx + 10, cy2 + 54);

        if (phase >= 0.38) {
          var ap = clamp01((phase - 0.38) / 0.20);
          var sx = clx + cw + 3, ex = crx - 3;
          var ax = lerp(sx, ex, ap);
          ctx.strokeStyle = ACCENT;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(sx, h * 0.5);
          ctx.lineTo(ax, h * 0.5);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(ax, h * 0.5, 4, 0, Math.PI * 2);
          ctx.fillStyle = ACCENT;
          ctx.fill();
        }
        if (phase >= 0.56) {
          drawPill(ctx, "👈 來自：日本旅遊行程", crx + 8, cy2 + ch - 36, cw - 16, 25, ACCENT_SOFT, ACCENT, "#9A4E0D", 9.5);
        }
        break;
      }

      case "note_handwriting": {
        var topH = 32, candY = 44, candH = 32, padY = 82, padH = h - 90;
        var committed = phase > 0.74;
        drawPill(ctx, committed ? "週末去爬阿里山神木▍" : "週末去爬阿里山神▍", 8, 6, w - 16, topH, CARD_BG, "rgba(30,94,63,0.45)", PRIMARY, 11.8, true);
        fillStrokeCard(ctx, 8, candY, w - 16, candH, 8, "#FFFFFF", null, 0);
        if (phase >= 0.42 && phase <= 0.74) {
          var cands = ["✓ 木", "本", "未", "禾"];
          var chipW = (w - 44) / 4;
          for (var k = 0; k < 4; k++) {
            var bx = 14 + k * (chipW + 4);
            var chosen = k === 0 && phase > 0.58;
            drawPill(ctx, cands[k], bx, candY + 4, chipW, candH - 8, chosen ? ACCENT_SOFT : k === 0 ? PRIMARY_SOFT : "#F3F5F2", chosen ? ACCENT : k === 0 ? PRIMARY : "#CCC", chosen ? "#9A4E0D" : PRIMARY, 11);
            if (chosen) drawTapRipple(ctx, bx + chipW * 0.5, candY + candH * 0.5, 11);
          }
        } else {
          drawPill(ctx, committed ? "✅ 自動清屏上字！長按標點鈕還可扭動換順序" : "✍️ 在下方米字框依筆順寫出「木」…", 8, candY, w - 16, candH, "#FFFFFF", null, TEXT_MUTED, 10.2, true);
        }

        fillStrokeCard(ctx, 8, padY, w - 16, padH, 10, CARD_BG, PRIMARY, 1.5);
        ctx.strokeStyle = "#DCE3D8";
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(14, padY + padH * 0.5);
        ctx.lineTo(w - 14, padY + padH * 0.5);
        ctx.stroke();
        ctx.setLineDash([]);

        if (!committed) {
          var mcx = w * 0.5, mcy = padY + padH * 0.52, spX2 = 28, spY2 = padH * 0.38;
          ctx.strokeStyle = "#1A1E1B";
          ctx.lineWidth = 3.2;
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
        var gcx = w * 0.25, gcy = h * 0.52, gr = h * 0.28;
        var snapped = phase >= 0.52;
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
          ctx.fillStyle = PRIMARY;
          ctx.font = '700 11.5px "Noto Sans TC", sans-serif';
          ctx.fillText("① 隨手畫圓圈／箭頭", w * 0.47, 32);
          ctx.fillText("筆尖停住 0.4 秒不抬起…", w * 0.47, 52);
        } else {
          ctx.strokeStyle = ACCENT;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(gcx, gcy, gr, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "#B85D14";
          ctx.font = '700 12px "Noto Sans TC", sans-serif';
          ctx.fillText("② ✨ 瞬間吸附成完美正圓！", w * 0.47, 36);
        }
        ctx.fillStyle = TEXT_MUTED;
        ctx.font = '500 10.2px "Noto Sans TC", sans-serif';
        ctx.fillText("• 支援直線／箭頭／圓／三角／矩形", w * 0.47, 94);
        ctx.fillText("• 8 款底紙＋雙指 3.5 倍放大書寫", w * 0.47, 114);
        break;
      }

      case "note_tape": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, "rgba(30,94,63,0.35)", 1.3);
        ctx.fillStyle = TEXT_MUTED;
        ctx.font = '600 10px "Noto Sans TC", sans-serif';
        ctx.fillText("📝 地理重點筆記（點讀自我抽考模式）", 18, 16);
        ctx.fillStyle = TEXT_DARK;
        ctx.font = '700 11.8px "Noto Sans TC", sans-serif';
        ctx.fillText("Q：台灣最高峰「玉山」的海拔高度是多少？", 18, 40);

        var ay = h * 0.49;
        ctx.fillStyle = TEXT_DARK;
        ctx.font = '700 13px "Noto Sans TC", sans-serif';
        ctx.fillText("A：", 18, ay);

        var ansX = 48;
        ctx.fillStyle = PRIMARY;
        ctx.font = '800 14px "Noto Sans TC", sans-serif';
        ctx.fillText("海拔 3,952 公尺", ansX + 10, ay);

        var revealed = phase >= 0.44 && phase <= 0.88;
        if (!revealed) {
          drawPill(ctx, "🩹 遮罩膠帶（點此翻開看答案）", ansX, ay - 6, 186, 28, "#E07A2B", null, "#FFFFFF", 10.5);
          if (phase >= 0.34) drawTapRipple(ctx, ansX + 90, ay + 8, 14);
          ctx.fillStyle = PRIMARY;
          ctx.font = '700 10.2px "Noto Sans TC", sans-serif';
          ctx.fillText("① 平時 100% 不透明蓋住重點，不怕偷瞄到答案", 18, h - 30);
        } else {
          ctx.save();
          ctx.setLineDash([6, 4]);
          fillStrokeCard(ctx, ansX, ay - 6, 142, 28, 8, "rgba(217,119,36,0.12)", ACCENT, 1.6);
          ctx.restore();
          ctx.fillStyle = "#B85D14";
          ctx.font = '700 10.2px "Noto Sans TC", sans-serif';
          ctx.fillText("② 👆 點一下變半透明揭曉答案！（再點一下立即蓋回）", 18, h - 30);
        }
        break;
      }

      case "note_flashcard": {
        var fcW = w * 0.88, fcH = h - 20, fcX = (w - fcW) * 0.5, fcY = 10;
        var flipping = phase >= 0.36 && phase <= 0.48;
        var showBack = phase >= 0.42;
        var scaleX = flipping ? Math.max(0.06, Math.abs(Math.cos(((phase - 0.36) / 0.12) * Math.PI))) : 1;

        ctx.save();
        ctx.translate(w * 0.5, h * 0.5);
        ctx.scale(scaleX, 1);
        ctx.translate(-w * 0.5, -h * 0.5);

        fillStrokeCard(ctx, fcX, fcY, fcW, fcH, 12, CARD_BG, showBack ? ACCENT : PRIMARY, 2);
        if (!showBack) {
          drawPill(ctx, "🃏 閃卡正面（先回想答案）", fcX + 12, fcY + 10, 156, 22, PRIMARY_SOFT, null, PRIMARY, 10);
          ctx.fillStyle = TEXT_DARK;
          ctx.font = '700 12.5px "Noto Sans TC", sans-serif';
          ctx.fillText("❓ 題目：英文「Resilience」是什麼意思？", fcX + 14, fcY + fcH * 0.42);
          drawPill(ctx, "👆 點一下卡片 3D 翻面看答案", fcX + fcW * 0.18, fcY + fcH - 36, fcW * 0.64, 25, PRIMARY_SOFT, PRIMARY, PRIMARY, 10);
          if (phase >= 0.28) drawTapRipple(ctx, w * 0.5, fcY + fcH - 23, 13);
        } else {
          drawPill(ctx, "💡 閃卡背面（間隔重複排程）", fcX + 12, fcY + 10, 164, 22, ACCENT_SOFT, null, "#9A4E0D", 10);
          ctx.fillStyle = PRIMARY;
          ctx.font = '800 13.5px "Noto Sans TC", sans-serif';
          ctx.fillText("答案：心理韌性、恢復力 ✨", fcX + 14, fcY + fcH * 0.36);

          var grades = ["忘了 · 1分", "有點難 · 明天", "✓ 記住了 · 3天", "太簡單 · 7天"];
          var gGap = 5;
          var gW = (fcW - 24 - gGap * 3) / 4;
          for (var gi = 0; gi < 4; gi++) {
            var gx3 = fcX + 12 + gi * (gW + gGap);
            var hit = gi === 2 && phase >= 0.68;
            drawPill(ctx, grades[gi], gx3, fcY + fcH - 38, gW, 28, hit ? ACCENT_SOFT : "#F3F5F2", hit ? ACCENT : "#CCC", hit ? "#9A4E0D" : TEXT_DARK, 9);
            if (hit && phase < 0.84) drawTapRipple(ctx, gx3 + gW * 0.5, fcY + fcH - 24, 12);
          }
        }
        ctx.restore();
        break;
      }

      case "note_audio": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, "rgba(30,94,63,0.35)", 1.3);
        ctx.fillStyle = PRIMARY;
        ctx.font = '700 10.8px "Noto Sans TC", sans-serif';
        ctx.fillText("🔊 演講錄音.m4a（點下方任一筆手寫字跡即跳播當時原音）", 16, 16);

        var bl = 20, br = w - 20, by = h * 0.42;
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
        var sw2 = (w - 32 - sg * 2) / 3;
        for (var si2 = 0; si2 < 3; si2++) {
          var sx2 = 16 + si2 * (sw2 + sg);
          var jumped = si2 === 1 && phase >= 0.35;
          drawPill(ctx, stamps[si2], sx2, h * 0.60, sw2, 34, jumped ? ACCENT_SOFT : PRIMARY_SOFT, jumped ? ACCENT : PRIMARY, jumped ? "#9A4E0D" : PRIMARY, 9.8);
          if (si2 === 1 && phase >= 0.26 && phase <= 0.42) drawTapRipple(ctx, sx2 + sw2 * 0.5, h * 0.60 + 17, 14);
        }
        break;
      }

      case "note_scanner": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, "rgba(30,94,63,0.35)", 1.3);
        var tL = w * 0.07, tR = w * 0.46, tT = 22, tB = h - 22;
        var rp = clamp01(phase / 0.36);
        var pTL = { x: lerp(tL + 18, tL, rp), y: lerp(tT + 10, tT, rp) };
        var pTR = { x: lerp(tR - 10, tR, rp), y: lerp(tT + 20, tT, rp) };
        var pBR = { x: lerp(tR + 6, tR, rp), y: lerp(tB - 6, tB, rp) };
        var pBL = { x: lerp(tL - 8, tL, rp), y: lerp(tB - 14, tB, rp) };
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
          ctx.fillStyle = white ? "#111111" : "#555555";
          ctx.font = '700 10.2px "Noto Sans TC", sans-serif';
          ctx.fillText("講義重點", tL + 12, tT + 16);
          ctx.fillText("1. 光合作用", tL + 12, tT + 36);
          ctx.fillText("2. 能量轉換", tL + 12, tT + 54);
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

        var ix = w * 0.52, iw = w * 0.43;
        if (phase < 0.38) {
          ctx.fillStyle = PRIMARY;
          ctx.font = '700 11.5px "Noto Sans TC", sans-serif';
          ctx.fillText("① 四角綠點梯形拉正", ix, 46);
          ctx.fillStyle = TEXT_MUTED;
          ctx.font = '500 10px "Noto Sans TC", sans-serif';
          ctx.fillText("斜拍紙本講義自動變端正矩形", ix, 70);
        } else if (phase < 0.66) {
          ctx.fillStyle = "#B85D14";
          ctx.font = '700 11.5px "Noto Sans TC", sans-serif';
          ctx.fillText("② ✨ 一鍵去陰影雪白化", ix, 46);
          ctx.fillStyle = TEXT_MUTED;
          ctx.font = '500 10px "Noto Sans TC", sans-serif';
          ctx.fillText("濾除檯燈與手機陰影變清晰黑字", ix, 70);
        } else {
          fillStrokeCard(ctx, ix, 22, iw, h - 44, 8, PRIMARY_SOFT, PRIMARY, 1.4);
          ctx.fillStyle = PRIMARY;
          ctx.font = '700 10px "Noto Sans TC", sans-serif';
          ctx.fillText("③ 🔍 離線 OCR 抓出文字：", ix + 10, 32);
          ctx.fillStyle = TEXT_DARK;
          ctx.fillText("「1. 光合作用 / 2. 能量轉換」", ix + 10, 54);
          drawPill(ctx, "➕ 一鍵插入筆記內文", ix + 10, h - 52, iw - 20, 22, PRIMARY, null, "#FFFFFF", 9.5);
        }
        break;
      }

      case "cloud_relay": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, PRIMARY, 1.4);
        var phW = w * 0.28, phX = 16;
        fillStrokeCard(ctx, phX, 24, phW, h - 48, 10, "#F4F8F5", PRIMARY, 1.6);
        ctx.fillStyle = PRIMARY;
        ctx.font = '700 10.2px "Noto Sans TC", sans-serif';
        ctx.fillText("📱 通勤手機", phX + 10, 34);
        ctx.fillStyle = TEXT_DARK;
        ctx.font = '700 11.8px "Noto Sans TC", sans-serif';
        ctx.fillText("讀至 48%", phX + 10, 62);
        ctx.fillStyle = TEXT_MUTED;
        ctx.font = '500 9.5px "Noto Sans TC", sans-serif';
        ctx.fillText("＋3 處重點筆記", phX + 10, 84);

        var midX = w * 0.48;
        drawPill(ctx, "☁️ 個人雲端直連", midX - 52, h * 0.5 - 15, 104, 30, ACCENT_SOFT, ACCENT, "#9A4E0D", 9.8);
        var beam = (phase * 1.4) % 1;
        var bx2 = lerp(phX + phW + 4, w - 16 - w * 0.34 - 4, beam);
        ctx.beginPath();
        ctx.arc(bx2, h * 0.5, 5, 0, Math.PI * 2);
        ctx.fillStyle = ACCENT;
        ctx.fill();

        var erW = w * 0.34, erX = w - 16 - erW;
        var synced = phase >= 0.45;
        fillStrokeCard(ctx, erX, 20, erW, h - 40, 8, "#FFFFFF", synced ? ACCENT : "#333333", synced ? 2.2 : 1.6);
        ctx.fillStyle = "#111111";
        ctx.font = '700 10.2px "Noto Sans TC", sans-serif';
        ctx.fillText("📖 家中電子紙閱讀器", erX + 10, 32);
        ctx.fillStyle = synced ? "#B85D14" : TEXT_MUTED;
        ctx.font = '800 11.5px "Noto Sans TC", sans-serif';
        ctx.fillText(synced ? "⚡ 秒跳至 48% 同段落！" : "翻開自動接力進度…", erX + 10, 60);
        ctx.fillStyle = PRIMARY;
        ctx.font = '600 9.4px "Noto Sans TC", sans-serif';
        ctx.fillText("✓ Google / Dropbox /", erX + 10, 86);
        ctx.fillText("  OneDrive / WebDAV", erX + 10, 102);
        break;
      }

      case "companion_tree": {
        fillStrokeCard(ctx, 8, 8, w - 16, h - 16, 10, CARD_BG, PRIMARY, 1.4);
        var grow = 0.35 + 0.65 * clamp01(phase / 0.65);
        var tx = w * 0.21, baseY = h - 24;
        ctx.strokeStyle = "#6D4C3D";
        ctx.lineWidth = 6 * grow;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tx, baseY);
        ctx.lineTo(tx, baseY - 56 * grow);
        ctx.stroke();

        var radii = [24, 19, 17];
        var offsets = [[0, -64], [-18, -50], [18, -50]];
        ctx.fillStyle = "#2E7D4F";
        for (var ci = 0; ci < 3; ci++) {
          ctx.beginPath();
          ctx.arc(tx + offsets[ci][0] * grow, baseY + offsets[ci][1] * grow, radii[ci] * grow, 0, Math.PI * 2);
          ctx.fill();
        }
        if (phase > 0.45) drawPill(ctx, "🪙 +欣樹幣", tx - 36, 16, 74, 21, "#FFF4D6", ACCENT, "#9A4E0D", 9.5);
        ctx.fillStyle = PRIMARY;
        ctx.font = '700 9.8px "Noto Sans TC", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("每日閱讀養成古木", tx, h - 20);
        ctx.textAlign = "left";

        var rx4 = w * 0.43;
        fillStrokeCard(ctx, rx4, 18, w - rx4 - 16, h - 36, 9, "#F7FAF8", "rgba(30,94,63,0.4)", 1.3);
        ctx.fillStyle = PRIMARY;
        ctx.font = '700 11px "Noto Sans TC", sans-serif';
        ctx.fillText("🏡 角色小屋 · 5 階段 9 位夥伴", rx4 + 10, 28);
        ctx.fillStyle = TEXT_DARK;
        ctx.font = '600 9.8px "Noto Sans TC", sans-serif';
        ctx.fillText("💬「今天也一起安靜讀完一章吧！」", rx4 + 10, 50);
        ctx.fillStyle = TEXT_MUTED;
        ctx.font = '500 9.4px "Noto Sans TC", sans-serif';
        ctx.fillText("• 換裝、添購家具與行走小柴犬跟寵", rx4 + 10, 72);
        ctx.fillText("• 五子棋／數獨／4A0B／成語／16 張麻將", rx4 + 10, 90);
        drawPill(ctx, phase > 0.5 ? "🀄 純益智零押注 · 完局提升友好度" : "🐾 免費版開放前 4 位夥伴體驗", rx4 + 10, h - 48, w - rx4 - 36, 22, PRIMARY_SOFT, PRIMARY, PRIMARY, 9.2);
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
        '<span class="demo-cat-badge">' + topic.badge + "</span>" +
        '<span class="demo-trial-badge">' + topic.trialTag + "</span>";
      card.appendChild(headerRow);

      var canvasWrap = document.createElement("div");
      canvasWrap.className = "demo-canvas-wrap";
      canvasWrap.title = "點擊畫面可從頭重播示範動畫";
      var canvas = document.createElement("canvas");
      canvas.className = "demo-canvas";
      canvas.setAttribute("aria-label", topic.title);
      canvasWrap.appendChild(canvas);
      card.appendChild(canvasWrap);

      var titleEl = document.createElement("h3");
      titleEl.className = "demo-title";
      titleEl.textContent = topic.title;
      card.appendChild(titleEl);

      var sumEl = document.createElement("p");
      sumEl.className = "demo-summary";
      sumEl.textContent = topic.summary;
      card.appendChild(sumEl);

      var ul = document.createElement("ul");
      ul.className = "demo-bullets";
      topic.bullets.forEach(function (b) {
        var li = document.createElement("li");
        li.textContent = b;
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
      var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      for (var i = 0; i < cardsState.length; i++) {
        var st = cardsState[i];
        if (!st.visible) continue;
        var rect = st.canvas.getBoundingClientRect();
        var cssW = Math.max(260, Math.round(rect.width || 360));
        var cssH = 166;
        var targetW = Math.round(cssW * dpr);
        var targetH = Math.round(cssH * dpr);
        if (st.canvas.width !== targetW || st.canvas.height !== targetH) {
          st.canvas.width = targetW;
          st.canvas.height = targetH;
        }
        var ctx = st.canvas.getContext("2d");
        ctx.save();
        ctx.scale(dpr, dpr);
        var phase = (((now + st.offsetMs) % CYCLE_MS) + CYCLE_MS) % CYCLE_MS / CYCLE_MS;
        renderScene(ctx, cssW, cssH, st.id, phase);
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
