/**
 * 國小六上社會第三單元《迎向科技發展新挑戰》題庫（共 100 題，5 區各 20 題）
 * 包含「翰林六上探索群島」萃取題目與「AI 素養情境」補編題目
 * 共用介面：window.u3HashAnswer(id, optionText)、window.U3_QUESTIONS
 */
(function (root) {
  "use strict";

  function fnv1a32(str, seed) {
    let h = (seed === undefined ? 0x811c9dc5 : seed) >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  /**
   * 雙輪 FNV-1a 32-bit 雜湊，回傳 16 位十六進位字串（支援瀏覽器 file:// 與 Node 雙邊驗證）
   */
  function u3HashAnswer(id, optionText) {
    const payload = String(id) + "::" + String(optionText);
    const h1 = fnv1a32(payload, 0x811c9dc5);
    const h2 = fnv1a32(payload + "#" + h1.toString(16), 0x811c9dc5 ^ h1);
    return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
  }

  const U3_QUESTIONS = [
  {
    "id": "u3_z1_01",
    "zoneId": "zone_1_energy",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "下列哪一種發電方式屬於低污染、源源不絕的「再生能源（綠能）」？",
    "options": [
      "燃煤火力發電",
      "柴油引擎發電",
      "離岸風力發電與太陽光電",
      "重油燃燒發電"
    ],
    "answerHash": "75cf0a6b5640c139",
    "explanation": "風力與太陽能屬於大自然中可持續再生的清潔能源。",
    "landmarkId": "lm_green_energy"
  },
  {
    "id": "u3_z1_02",
    "zoneId": "zone_1_energy",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "臺灣海峽因為得天獨厚的地理環境，在冬季特別適合發展哪一種綠能發電？",
    "options": [
      "離岸風力發電",
      "核能分裂發電",
      "燃煤火力發電",
      "冰川融水發電"
    ],
    "answerHash": "1ecac8900b9dd78d",
    "explanation": "臺灣海峽在東北季風盛行時具備世界級的優良風場。",
    "landmarkId": "lm_green_energy"
  },
  {
    "id": "u3_z1_03",
    "zoneId": "zone_1_energy",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "是非題：再生能源發電雖然環保，但風力和太陽能的發電量容易受到天氣與日夜變化的影響。",
    "options": [
      "✕ 錯誤",
      "○ 正確"
    ],
    "answerHash": "d8470c272f02e7c6",
    "explanation": "綠能具間歇性特性，因此需要搭配儲能設備與智慧電網。",
    "landmarkId": "lm_green_energy"
  },
  {
    "id": "u3_z1_04",
    "zoneId": "zone_1_energy",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "下列哪一組能源全部屬於可再生、低排碳的「綠色能源（再生能源）」？",
    "options": [
      "太陽光電、風力發電、地熱發電",
      "燃煤發電、石油發電、天然氣",
      "核能發電、柴油發電、燃煤發電",
      "木炭燃燒、汽油引擎、重油發電"
    ],
    "answerHash": "f26ef5657aa92f4c",
    "explanation": "太陽能、風力、水力、地熱皆屬大自然可循環補充的再生能源。",
    "landmarkId": "lm_green_energy"
  },
  {
    "id": "u3_z1_05",
    "zoneId": "zone_1_energy",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "臺灣南部縣市日照充足，最適合大力推廣哪一種綠色能源？",
    "options": [
      "極地冰川地熱",
      "北極風力發電",
      "太陽光電",
      "雪地聚熱發電"
    ],
    "answerHash": "0699daeecf448d9a",
    "explanation": "中南部日照時間長、光線充足，非常利於太陽光電板發電。",
    "landmarkId": "lm_green_energy"
  },
  {
    "id": "u3_z1_06",
    "zoneId": "zone_1_energy",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "在臺灣西部海面上吹風轉動、將風能轉化為電力的發電機組稱為什麼？",
    "options": [
      "地心煤炭機組",
      "太空太陽機組",
      "離岸風電機組",
      "水底核能機組"
    ],
    "answerHash": "fb4bb952d0359fcd",
    "explanation": "設於近海海面上的大型風機稱為離岸風電機組。",
    "landmarkId": "lm_green_energy"
  },
  {
    "id": "u3_z1_07",
    "zoneId": "zone_1_energy",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "探險船若想長途航行並減少傳統燃油消耗，最理想的綠色動力改裝方案是？",
    "options": [
      "拆掉方向舵任由風浪漂流",
      "改燒高汙染重油取代柴油",
      "全天候加速燃燒大量煤炭",
      "加裝風力帆與甲板太陽能發電板輔助"
    ],
    "answerHash": "fbfb975adcb31c23",
    "explanation": "整合風力與太陽能等再生動力，能實質減少化石燃料耗用。",
    "landmarkId": "lm_green_energy"
  },
  {
    "id": "u3_z1_08",
    "zoneId": "zone_1_energy",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "與傳統燃煤火力發電相比，發展太陽光電、風力與地熱等再生能源最大的環境優勢是什麼？",
    "options": [
      "能源取自大自然可再生，且發電過程幾乎不排放二氧化碳與空氣汙染物",
      "發電過程會產生更多黑煙與酸雨",
      "完全不需要任何發電設備就能憑空生電",
      "只能在半夜沒有風也沒有太陽時發電"
    ],
    "answerHash": "55d9fdaf05e4ae0f",
    "explanation": "再生能源潔淨低碳，是減緩全球暖化與降低空汙的關鍵。",
    "landmarkId": "lm_thermal"
  },
  {
    "id": "u3_z1_09",
    "zoneId": "zone_1_energy",
    "source": "翰林六上探索群島",
    "difficulty": 3,
    "stem": "太陽光電與風力發電容易受天氣、日夜與季節影響，因此需要搭配什麼設施以維持供電穩定？",
    "options": [
      "多蓋十座燃煤工廠隨時燒煤",
      "把多餘的電力直接排進大海",
      "大型儲能系統與智慧電網調度",
      "要求民眾每天只能開燈一小時"
    ],
    "answerHash": "acc5f18e42cb221f",
    "explanation": "結合儲能電池與智慧電網，能在發電尖峰存電並於離峰調度。",
    "landmarkId": "lm_green_energy"
  },
  {
    "id": "u3_z1_10",
    "zoneId": "zone_1_energy",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "臺灣大甲溪、濁水溪流域設有許多水力發電廠，水力發電主要是利用什麼原理產生電力？",
    "options": [
      "利用高溫燃燒河水產生黑煙發電",
      "靠魚群游動帶動發電機發電",
      "在水中投入煤炭加熱發電",
      "利用河川或水庫高低落差的水流推動渦輪機發電"
    ],
    "answerHash": "ab85b9d6cf4ed45e",
    "explanation": "水力發電透過水位高低落差衝擊水輪機轉動發電。",
    "landmarkId": "lm_hydro"
  },
  {
    "id": "u3_z1_11",
    "zoneId": "zone_1_energy",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "水力發電屬於乾淨的再生能源，但在臺灣卻常面臨發電量不穩的挑戰，最主要原因是什麼？",
    "options": [
      "容易受枯水期與季節降雨量變化影響",
      "水力發電會排放大量二氧化碳",
      "臺灣完全沒有高山與溪流",
      "河川的水永遠都在結冰狀態"
    ],
    "answerHash": "b27dc9b16208d333",
    "explanation": "水力發電看天吃飯，遇到乾旱枯水期時蓄水不足便會影響發電。",
    "landmarkId": "lm_hydro"
  },
  {
    "id": "u3_z1_12",
    "zoneId": "zone_1_energy",
    "source": "AI素養情境",
    "difficulty": 3,
    "stem": "政府在評估是否於溪流興建大型水壩與水力發電廠時，除了供電量外還必須審慎考量什麼問題？",
    "options": [
      "水壩的顏色是否符合流行趨勢",
      "會不會讓太陽能板失去光線",
      "水庫淹沒範圍對上游生態棲地與魚類洄游的影響",
      "發電出來的水會不會變成汽水"
    ],
    "answerHash": "cf4cd6b86cd08cbd",
    "explanation": "興建水壩雖能發電蓄水，卻可能改變河川自然生態與居民生活空間。",
    "landmarkId": "lm_hydro"
  },
  {
    "id": "u3_z1_13",
    "zoneId": "zone_1_energy",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "火力發電廠（燃煤、燃氣）目前仍是臺灣電力重要來源，其主要優點與環境代價分別為何？",
    "options": [
      "供電穩定不受天氣影響，但排放二氧化碳加劇暖化與空汙",
      "完全零排碳，但只能在晴天發電",
      "不會產生廢氣，但會製造核廢料",
      "不用任何燃料，但需要極大落差的水流"
    ],
    "answerHash": "f3104848ae9ffcf3",
    "explanation": "火力發電穩定度高，卻是溫室氣體與空氣汙染的主要來源之一。",
    "landmarkId": "lm_thermal"
  },
  {
    "id": "u3_z1_14",
    "zoneId": "zone_1_energy",
    "source": "AI素養情境",
    "difficulty": 1,
    "stem": "燃煤火力發電燃燒化石燃料時會大量排放哪一種氣體，進而加劇全球暖化？",
    "options": [
      "氮氣",
      "水蒸氣",
      "氧氣",
      "二氧化碳"
    ],
    "answerHash": "92449a7b688d9661",
    "explanation": "燃燒煤炭與石油排放大量二氧化碳，使地球溫室效應加劇。",
    "landmarkId": "lm_thermal"
  },
  {
    "id": "u3_z1_15",
    "zoneId": "zone_1_energy",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "核能發電廠發電效率極高且幾乎不排碳，但社會對核能仍存在重大爭議的核心原因是？",
    "options": [
      "具放射性的核廢料難以處置，且須嚴防核安事故風險",
      "核燃料體積過大，每天需要數萬台卡車運送",
      "核能發電只能在颱風天才能運轉",
      "核能發電會排放比燃煤更多的黑煙"
    ],
    "answerHash": "8afc40a7c6073d9b",
    "explanation": "高放射性核廢料長久保存與核電廠安全風險，是核能最大難題。",
    "landmarkId": "lm_nuclear"
  },
  {
    "id": "u3_z1_16",
    "zoneId": "zone_1_energy",
    "source": "AI素養情境",
    "difficulty": 3,
    "stem": "小軒整理了「火力發電」與「核能發電」的比較表，下列哪一項敘述最正確？",
    "options": [
      "火力與核能發電都屬於可自然再生的綠色能源",
      "兩種發電方式都只能靠海風強弱來決定電量",
      "火力發電碳排較高；核能發電碳排極低，但需面對核廢料難題",
      "核能發電會製造大量霧霾，火力發電則完全零汙染"
    ],
    "answerHash": "a1d2d5c0b68986d1",
    "explanation": "火力的難題是碳排與空汙，核能則是核廢料處理與輻射安全。",
    "landmarkId": "lm_nuclear"
  },
  {
    "id": "u3_z1_17",
    "zoneId": "zone_1_energy",
    "source": "AI素養情境",
    "difficulty": 1,
    "stem": "是非題：核能發電因為是利用核分裂產生熱能，所以發電過程會排放比燃煤火力發電更多的二氧化碳。",
    "options": [
      "✕ 錯誤",
      "○ 正確"
    ],
    "answerHash": "156ab45a64483aa6",
    "explanation": "核能發電過程幾乎不排放二氧化碳，主要風險在於核廢料與安全。",
    "landmarkId": "lm_nuclear"
  },
  {
    "id": "u3_z1_18",
    "zoneId": "zone_1_energy",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "臺灣積極推動「能源轉型」，計畫逐步提高太陽能與離岸風電比例、降低燃煤依賴，主要目的是？",
    "options": [
      "讓電器用品不需要插電就能使用",
      "徹底淘汰所有水力發電廠",
      "把臺灣西部海面全部填平變成陸地",
      "減少溫室氣體與空氣汙染，兼顧能源自主與環境永續"
    ],
    "answerHash": "f1693bf4bb9411e2",
    "explanation": "能源轉型是為了減碳抗暖化並提升潔淨自主的發電比例。",
    "landmarkId": "lm_green_energy"
  },
  {
    "id": "u3_z1_19",
    "zoneId": "zone_1_energy",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "如果一個國家的電力過度依賴進口煤炭與天然氣，最可能面臨哪一種國家安全與生活風險？",
    "options": [
      "國際燃料價格大漲或運輸受阻時，國內電價與供電穩定會受衝擊",
      "國內所有河川都會乾涸",
      "電腦密碼會自動失效",
      "太陽照不到本國領土"
    ],
    "answerHash": "30e0c78c5731e298",
    "explanation": "發展本土再生能源能降低對進口化石燃料的依賴，強化能源韌性。",
    "landmarkId": "lm_green_energy"
  },
  {
    "id": "u3_z1_20",
    "zoneId": "zone_1_energy",
    "source": "AI素養情境",
    "difficulty": 3,
    "stem": "目前全球發電仍沒有「十全十美、完全零缺點」的單一發電方式，因此臺灣電力規劃應採取何種策略？",
    "options": [
      "只依賴單一發電廠供應全臺灣電力",
      "不計環境汙染，盡量多燒廉價重油",
      "多元能源互補搭配，並結合節能減碳與智慧電網調度",
      "全面停止所有發電廠，回到無電時代"
    ],
    "answerHash": "549eb2a3a706acdc",
    "explanation": "各種發電各有優缺點，唯有多元配置、加速綠能與全民節電才能平衡永續。",
    "landmarkId": "lm_thermal"
  },
  {
    "id": "u3_z2_01",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "在超市選購豆漿時，包裝上清楚標示「非基因改造黃豆製造」，這是依據政府哪項制度保障消費者權益？",
    "options": [
      "基改食品原料強制標示規定",
      "專利權保障條例",
      "商標註冊法規",
      "道路交通安全條例"
    ],
    "answerHash": "9a07596ea2801a29",
    "explanation": "政府規定基改與非基改食品皆須誠實標示，保障民眾知情權。",
    "landmarkId": "lm_biotech_lab"
  },
  {
    "id": "u3_z2_02",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "為什麼科學家進行「人類基因改造」或「複製人」研究時，會受到全球法律與倫理的嚴格禁止或審查？",
    "options": [
      "防止科學家太快獲得諾貝爾獎",
      "因為法律規定動物不能進實驗室",
      "因為研究設備費用過於昂貴",
      "涉及生命尊嚴、倫理秩序與不可預知的遺傳風險"
    ],
    "answerHash": "a326deb1411503c1",
    "explanation": "生命倫理與人權尊嚴是科學研究不可跨越的紅線。",
    "landmarkId": "lm_dolly"
  },
  {
    "id": "u3_z2_03",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "在醫療科技中，利用「基因檢測」技術最主要能達到什麼預防效果？",
    "options": [
      "可以完全不用運動與睡眠",
      "能將人類改造成不死機器人",
      "及早評估潛在遺傳疾病風險並提早醫療因應",
      "可以直接預知個人的段考成績"
    ],
    "answerHash": "94e3d14822bba66b",
    "explanation": "基因檢測有助於評估遺傳疾病風險，實現個人化預防醫療。",
    "landmarkId": "lm_biotech_lab"
  },
  {
    "id": "u3_z2_04",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "國際上常在食品包裝看見的「基因改造生物」英文縮寫通常為何？",
    "options": [
      "VIP",
      "CPU",
      "GMO",
      "GPS"
    ],
    "answerHash": "4c4b2998967fada6",
    "explanation": "GMO 為 Genetically Modified Organism（基因改造生物）縮寫。",
    "landmarkId": "lm_biotech_lab"
  },
  {
    "id": "u3_z2_05",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "複製羊「桃莉」的誕生震撼世界，也引發各界對於什麼問題的嚴肅討論？",
    "options": [
      "生命倫理道德與自然秩序",
      "全球羊毛價格崩盤",
      "牧草生產過剩危機",
      "牧場觀光門票定價"
    ],
    "answerHash": "bf48c04c97b151a3",
    "explanation": "複製動物成功後，各國開始針對複製技術訂定嚴格生命倫理規範。",
    "landmarkId": "lm_dolly"
  },
  {
    "id": "u3_z2_06",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "科學家培養特殊微生物來分解海洋漏油汙染，這是屬於哪一領域的生物科技應用？",
    "options": [
      "人體器官複製",
      "太陽能板製造",
      "基改玉米種植",
      "環境保護生技"
    ],
    "answerHash": "181c12db29057d91",
    "explanation": "環保生技運用微生物分解有毒汙染物，協助生態復育。",
    "landmarkId": "lm_biotech_lab"
  },
  {
    "id": "u3_z2_07",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "是非題：只要能賺錢或讓科技快速進步，科學家可以隨意進行任何沒有倫理限制的生物實驗。",
    "options": [
      "✕ 錯誤",
      "○ 正確"
    ],
    "answerHash": "c4d491a01c3c16f5",
    "explanation": "科技發展必須受到法律、倫理委員會與社會大眾監督。",
    "landmarkId": "lm_dolly"
  },
  {
    "id": "u3_z2_08",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "是非題：我國法令嚴格規定基因改造食品必須在包裝上明確標示，讓消費者有知情與選擇的權利。",
    "options": [
      "✕ 錯誤",
      "○ 正確"
    ],
    "answerHash": "b1523771d512ec55",
    "explanation": "透明且誠實的成分標示保障民眾自主選擇的權益。",
    "landmarkId": "lm_biotech_lab"
  },
  {
    "id": "u3_z2_09",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "食品若使用基因改造黃豆或玉米為原料，依法標示「基因改造」字樣，主要是為了保障消費者的什麼權利？",
    "options": [
      "知的權利與自由選擇的權利",
      "隨意退換過期食品的權利",
      "免費索取商品的權利",
      "免繳所得稅的權利"
    ],
    "answerHash": "b20a06869c60e9c2",
    "explanation": "清楚標示成分能讓消費者充分了解並依自身意願選購。",
    "landmarkId": "lm_biotech_lab"
  },
  {
    "id": "u3_z2_10",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "科學家成功培育出「桃莉羊」等複製動物後，全球社會最關注並立法規範的核心原則是什麼？",
    "options": [
      "複製羊每天吃草的份量",
      "實驗室必須蓋在離島",
      "生命倫理（嚴禁生殖性複製人，避免侵害人性尊嚴）",
      "牧場羊隻的羊毛顏色規範"
    ],
    "answerHash": "6a36a48eccfe0a1b",
    "explanation": "各國立法禁止複製人，以維護人類個體尊嚴與家庭倫理秩序。",
    "landmarkId": "lm_dolly"
  },
  {
    "id": "u3_z2_11",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "現代醫學結合基因檢測與大數據分析，針對不同病患體質給予最適合的治療，這項技術稱為什麼？",
    "options": [
      "隨機投藥法",
      "無差別手術",
      "傳統民俗療法",
      "精準醫療"
    ],
    "answerHash": "ebff3d88ac765501",
    "explanation": "精準醫療依個人基因差異設計療程，可提高療效並減少副作用。",
    "landmarkId": "lm_biotech_lab"
  },
  {
    "id": "u3_z2_12",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 3,
    "stem": "生物科技能幫助改良作物、研發疫苗，但也伴隨生態與倫理風險，我們應該抱持什麼態度？",
    "options": [
      "以法律與倫理規範引導科技向善，兼顧創新、生態安全與人權尊嚴",
      "只要能獲利，任何人體實驗都能直接進行",
      "完全禁止所有科學與醫學研究",
      "科技只跟科學家有關，公民不必關心"
    ],
    "answerHash": "b7c15b348c7411b6",
    "explanation": "科技發展須搭配完善的法律監督與倫理審查，才能真正造福人類。",
    "landmarkId": "lm_biotech_lab"
  },
  {
    "id": "u3_z2_13",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "研究團隊在森林發現能提煉抗癌新藥的稀有植物，應如何兼顧醫藥研究與環境保育？",
    "options": [
      "把整座森林植物全部砍光帶回實驗室",
      "在法令規範下適量取樣培育，並嚴格維護原棲地生態平衡",
      "放火燒掉周圍森林以防他人發現",
      "暗中私下採集販售給黑市商人"
    ],
    "answerHash": "e47d6333f2d5dac0",
    "explanation": "生技開發必須在法律規範與生態永續的框架下進行。",
    "landmarkId": "lm_biotech_lab"
  },
  {
    "id": "u3_z2_14",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "臺灣農民運用「植物組織培養」技術培育品質整齊、抗病力強的蝴蝶蘭健康種苗，帶來什麼好處？",
    "options": [
      "讓所有花卉都變成塑膠製品",
      "使土地完全失去養分",
      "提高農作物品質與產量，減少農藥使用並強化外銷競爭力",
      "讓植物從此不再需要陽光與水"
    ],
    "answerHash": "fe0af292354975c8",
    "explanation": "植物組織培養能快速繁殖無病毒優良種苗，提升農業競爭力。",
    "landmarkId": "lm_biotech_lab"
  },
  {
    "id": "u3_z2_15",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 3,
    "stem": "如果抗蟲基因改造作物在野外大量繁殖，生態學家最擔心可能對自然環境造成什麼影響？",
    "options": [
      "會讓地球重力突然消失",
      "會讓海洋的水全部變成淡水",
      "會使四季氣候停止運轉",
      "可能排擠原生種植物生存、改變昆蟲生態或降低生物多樣性"
    ],
    "answerHash": "b617b7f1312875d7",
    "explanation": "基改作物須經過嚴格生物安全評估，避免衝擊自然生態多樣性。",
    "landmarkId": "lm_biotech_lab"
  },
  {
    "id": "u3_z2_16",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 3,
    "stem": "醫院或藥廠在進行人體臨床試驗或基因檢測前，最核心的醫療倫理原則是什麼？",
    "options": [
      "充分告知風險、經倫理審查並取得受試者「知情同意」，嚴格保護隱私",
      "把病人的基因檢測報告公開賣給廣告商",
      "趁病人不知情時偷偷抽血做實驗",
      "只要支付酬勞就能強迫他人接受危險試驗"
    ],
    "answerHash": "3e1a82609de73e87",
    "explanation": "尊重自主權（知情同意）、不傷害原則與保護隱私是醫療倫理鐵律。",
    "landmarkId": "lm_biotech_lab"
  },
  {
    "id": "u3_z2_17",
    "zoneId": "zone_2_biotech",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "為什麼世界各國（包含臺灣）都立法明文禁止「複製人」實驗？",
    "options": [
      "因為製作複製人的電費過於高昂",
      "嚴重衝擊人性尊嚴、個體獨特性與家庭人倫，並伴隨高生命缺陷風險",
      "因為複製人會無法使用網路",
      "因為世界上人口已經找不到工作"
    ],
    "answerHash": "552653086a89ad67",
    "explanation": "每個人都是獨特且有尊嚴的生命個體，不能被當成複製訂做的工具。",
    "landmarkId": "lm_dolly"
  },
  {
    "id": "u3_z2_18",
    "zoneId": "zone_2_biotech",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "科學家運用冷凍保存多年的細胞成功複製出瀕危動物「黑足雪貂」（伊莉莎白・安），這項技術的主要正向意義是？",
    "options": [
      "取代所有動物園與國家公園",
      "證明人類也可以隨意複製自己",
      "挽救極度瀕危物種並維持遺傳多樣性，協助生態保育",
      "讓動物變成不用吃東西的寵物"
    ],
    "answerHash": "d086465314c8cc0f",
    "explanation": "複製技術應用於瀕危物種保育時，能為復育族群提供關鍵助力。",
    "landmarkId": "lm_ferret"
  },
  {
    "id": "u3_z2_19",
    "zoneId": "zone_2_biotech",
    "source": "AI素養情境",
    "difficulty": 1,
    "stem": "1996 年誕生於英國，成為世界上第一隻由成年動物體細胞複製成功的哺乳動物是？",
    "options": [
      "複製乳牛「花花」",
      "複製貓「米奇」",
      "複製雪貂「安安」",
      "複製羊「桃莉」"
    ],
    "answerHash": "c02eb36e636bcce9",
    "explanation": "複製羊「桃莉」是生物複製史上的重要里程碑，也開啟全球倫理討論。",
    "landmarkId": "lm_dolly"
  },
  {
    "id": "u3_z2_20",
    "zoneId": "zone_2_biotech",
    "source": "AI素養情境",
    "difficulty": 3,
    "stem": "比較「複製瀕危黑足雪貂」與「禁止複製人」，我們可以歸納出科技應用應把握什麼原則？",
    "options": [
      "只要技術做得到，對動物和人類都該完全開放複製",
      "只有大型企業才需要遵守生命倫理",
      "複製任何動物都跟複製人一樣完全沒有用途",
      "科技應在守護生態與生命倫理的前提下造福世界，不可侵犯人性尊嚴"
    ],
    "answerHash": "c7710d104c951f5a",
    "explanation": "科技本身是雙面刃，必須透過法治與倫理界線導向正向用途。",
    "landmarkId": "lm_ferret"
  },
  {
    "id": "u3_z3_01",
    "zoneId": "zone_3_media",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "在通訊軟體上收到親友轉發「喝熱水能殺死病毒」的未證實醫療訊息時，正確應對做法是？",
    "options": [
      "立刻轉傳給班上所有同學提醒大家",
      "照做並要求全家人每天喝滾燙熱水",
      "只要標榜是名醫說的就直接相信",
      "先向衛生福利部或事實查核網站查證，不隨意轉傳"
    ],
    "answerHash": "139a511b16ed30b2",
    "explanation": "具備媒體識讀與查證素養，才能阻斷未經證實的醫療謠言擴散。",
    "landmarkId": "lm_factcheck"
  },
  {
    "id": "u3_z3_02",
    "zoneId": "zone_3_media",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "在社群平台上如果針對同學的外貌進行侮辱性言詞攻擊，可能涉及什麼違法行為？",
    "options": [
      "七天猶豫期消費糾紛",
      "著作權侵害",
      "網路霸凌與妨害名譽罪",
      "環境汙染防治法"
    ],
    "answerHash": "6309bb2b6e46a361",
    "explanation": "網路並非法外之地，惡意謾罵攻擊他人會觸犯公然侮辱或誹謗罪。",
    "landmarkId": "lm_echo_tower"
  },
  {
    "id": "u3_z3_03",
    "zoneId": "zone_3_media",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "在網路上轉貼未經求證的聳動不實謠言並造成社會恐慌，可能會違反我國哪一部法律？",
    "options": [
      "家庭教育法",
      "文化資產保存法",
      "社會秩序維護法",
      "道路交通安全規則"
    ],
    "answerHash": "d2409d83b60f80c9",
    "explanation": "散布足以影響公共安寧的不實謠言，依社會秩序維護法可處罰鍰。",
    "landmarkId": "lm_factcheck"
  },
  {
    "id": "u3_z3_04",
    "zoneId": "zone_3_media",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "是非題：在網路論壇上用匿名帳號發文，即使惡意散布謠言或攻擊他人，警察也絕對查不到現實身分。",
    "options": [
      "✕ 錯誤",
      "○ 正確"
    ],
    "answerHash": "bd77769cb4fea968",
    "explanation": "網路連線皆留有 IP 等數位軌跡，司法機關依法可循線追查。",
    "landmarkId": "lm_echo_tower"
  },
  {
    "id": "u3_z3_05",
    "zoneId": "zone_3_media",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "在通訊軟體看到「驚！吃這種水果會立刻中毒！」的聳動訊息時，符合數位素養的第一步是什麼？",
    "options": [
      "立刻轉傳給所有親朋好友群組",
      "在留言區用髒話謾罵發文者",
      "加上自己編造的故事再轉發",
      "先別急著轉傳，透過事實查核平台或官方機構查證真偽"
    ],
    "answerHash": "437776d522045df4",
    "explanation": "遇到情緒化標題要先落實「停、看、聽」查證原則。",
    "landmarkId": "lm_factcheck"
  },
  {
    "id": "u3_z3_06",
    "zoneId": "zone_3_media",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "在網路上因為意見不合，就號召網友公布對方真實姓名、電話並持續留言羞辱，這種行為稱為什麼？",
    "options": [
      "網路霸凌（且可能觸犯妨害名譽與個資法）",
      "正當的言論自由表現",
      "熱心的班級公民參與",
      "合法的新聞媒體監督"
    ],
    "answerHash": "d5f412caba435f9f",
    "explanation": "肉搜個資與集體辱罵屬於網路霸凌，嚴重侵害他人權益與法律。",
    "landmarkId": "lm_echo_tower"
  },
  {
    "id": "u3_z3_07",
    "zoneId": "zone_3_media",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "面對來源不明的網路謠言與聳動消息時，應該落實哪三個字的查證口訣？",
    "options": [
      "轉、貼、發",
      "罵、戰、吵",
      "停、看、聽",
      "買、搶、衝"
    ],
    "answerHash": "2a4cec1362363f5b",
    "explanation": "先「停」下來不轉傳、「看」清楚來源細節、「聽」多方查證結果。",
    "landmarkId": "lm_factcheck"
  },
  {
    "id": "u3_z3_08",
    "zoneId": "zone_3_media",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "航海時雷達探測到未知來源的「緊急求救信號」，船員最理性的資訊判讀處置是？",
    "options": [
      "透過多方頻道與官方航管中心交叉查證真偽，謹慎應對",
      "直接關掉所有通訊設備置之不理",
      "把未確認的訊號轉發給所有觀光船製造恐慌",
      "不加思索立刻全速衝入危險暗礁區"
    ],
    "answerHash": "21b61c7321df6116",
    "explanation": "面對未知訊息應保持冷靜，透過多方可靠來源交叉查證。",
    "landmarkId": "lm_factcheck"
  },
  {
    "id": "u3_z3_09",
    "zoneId": "zone_3_media",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "小芸看到群組轉傳「某大橋被水沖斷」的照片，發現路牌是外國文字並用「以圖搜圖」查出是三年前舊照，這展現了什麼能力？",
    "options": [
      "圖片修圖與造假能力",
      "電腦程式駭客能力",
      "快速轉傳搶頭香能力",
      "媒體識讀與事實查核能力"
    ],
    "answerHash": "c8dc67007f1291a8",
    "explanation": "觀察圖片細節並善用查核工具核實，是優秀數位公民的媒體識讀力。",
    "landmarkId": "lm_factcheck"
  },
  {
    "id": "u3_z3_10",
    "zoneId": "zone_3_media",
    "source": "翰林六上探索群島",
    "difficulty": 3,
    "stem": "如果有人故意製造並散布「某水庫有毒、某地區斷橋」等災害假訊息造成公眾恐慌，會有什麼後果？",
    "options": [
      "只會讓手機電量變少而已",
      "危害社會安全，並可能違反《災害防救法》或《社會秩序維護法》受罰",
      "完全沒有法律責任，因為網路上可自由開玩笑",
      "會被表揚為最熱心的防災大使"
    ],
    "answerHash": "cb81c14c6c567fe6",
    "explanation": "散布災害不實訊息干擾救災與社會安寧，依法須負嚴格責任。",
    "landmarkId": "lm_factcheck"
  },
  {
    "id": "u3_z3_11",
    "zoneId": "zone_3_media",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "當我們發現家人或長輩在群組裡誤傳了假訊息，最恰當且有禮貌的處理方式是什麼？",
    "options": [
      "附上官方澄清連結或事實查核結果，溫和私訊或提醒正確資訊",
      "順手把假訊息再轉傳給同學看笑話",
      "在群組裡公開嘲笑長輩沒知識",
      "立刻把對方的手機沒收摔壞"
    ],
    "answerHash": "6191250deb245b61",
    "explanation": "用尊重友善的態度附上查核證據，更能幫助親友一起阻斷謠言。",
    "landmarkId": "lm_factcheck"
  },
  {
    "id": "u3_z3_12",
    "zoneId": "zone_3_media",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "有些同學以為「在網路用匿名帳號罵人、肉搜公布別人個資，沒寫真名就不犯法」，這個觀念正確嗎？",
    "options": [
      "正確，只要不寫出自己的真名就完全無罪",
      "正確，未滿二十歲在網路上做任何事都合法",
      "正確，只要按讚人數夠多就不會被罰",
      "不正確，網路言論同樣受法律規範，霸凌與洩漏個資須負民刑事責任"
    ],
    "answerHash": "de1d6156d9436551",
    "explanation": "凡走過必留下數位足跡，匿名並不能免除法律責任。",
    "landmarkId": "lm_echo_tower"
  },
  {
    "id": "u3_z3_13",
    "zoneId": "zone_3_media",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "社群網站的演算法常根據點擊紀錄不斷推播相似立場的影片，讓人誤以為大家都跟自己想法一樣，這種現象稱為？",
    "options": [
      "同溫層效應",
      "光合作用",
      "水循環效應",
      "溫室效應"
    ],
    "answerHash": "f2fb191237d3a100",
    "explanation": "演算法只推薦使用者愛看的內容，容易形成單一觀點的「同溫層」。",
    "landmarkId": "lm_echo_tower"
  },
  {
    "id": "u3_z3_14",
    "zoneId": "zone_3_media",
    "source": "AI素養情境",
    "difficulty": 3,
    "stem": "為了避免長期困在社群演算法的「同溫層」中造成偏見，我們應該養成什麼閱讀習慣？",
    "options": [
      "每天關掉網路完全不接觸任何現代資訊",
      "主動追蹤不同角度與具公信力的多元媒體，練習獨立判斷",
      "只看朋友轉傳的短影音，完全不看新聞",
      "在留言區只按讚支持自己原本的想法，封鎖不同意見"
    ],
    "answerHash": "f1becfc6006cf18d",
    "explanation": "主動接觸多元觀點與查證事實，能幫助我們跳脫資訊偏食。",
    "landmarkId": "lm_echo_tower"
  },
  {
    "id": "u3_z3_15",
    "zoneId": "zone_3_media",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "偏鄉地區因基地台與網路設備不足，或部分長輩較不熟悉線上預約與數位工具，這種科技使用落差稱為什麼？",
    "options": [
      "數位落差",
      "城鄉溫差",
      "貧富差距而已",
      "網路速度故障"
    ],
    "answerHash": "56eed4b01815cc3e",
    "explanation": "因地區、經濟或年齡導致接觸與運用資訊科技的差異稱為「數位落差」。",
    "landmarkId": "lm_echo_tower"
  },
  {
    "id": "u3_z3_16",
    "zoneId": "zone_3_media",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "政府與民間志工推動偏鄉學校網路建設、提供學習平板並舉辦銀髮族手機課程，主要目標為何？",
    "options": [
      "強迫每個人每天上網十小時以上",
      "讓傳統紙本書籍完全從校園消失",
      "把所有實體商店全部關閉",
      "縮短數位落差，讓不同地區與年齡的人都能平等享有數位便利"
    ],
    "answerHash": "2e94c93926e95f9f",
    "explanation": "透過設備補助與數位教育培力，能讓科技便利更公平地普及全民。",
    "landmarkId": "lm_echo_tower"
  },
  {
    "id": "u3_z3_17",
    "zoneId": "zone_3_media",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "看到網路流傳一張「今日臺灣某地發生重大災難」的照片，想確認是否為外國舊照移花接木，最實用的查證方式是？",
    "options": [
      "使用瀏覽器「以圖搜圖」功能並對照官方發布資訊",
      "把照片放大看看畫質清不清楚就好",
      "直接拿去問隔壁同學覺得像不像",
      "只看照片下方網友按讚數多不多"
    ],
    "answerHash": "21ff23e0bcd9689e",
    "explanation": "「以圖搜圖」能快速找出照片最早出現的時間、地點與原始新聞。",
    "landmarkId": "lm_factcheck"
  },
  {
    "id": "u3_z3_18",
    "zoneId": "zone_3_media",
    "source": "AI素養情境",
    "difficulty": 3,
    "stem": "當你在班級線上聊天室看到有人正在嘲笑同學外貌或貼出醜照時，最負責任的「數位公民」做法是？",
    "options": [
      "為了合群也跟著貼出嘲笑貼圖",
      "不跟著起鬨轉傳，保留證據並關心受害同學、向師長求助",
      "用更難聽的髒話去罵原本發文的人",
      "假裝沒看到並把同學的醜照存下來當桌布"
    ],
    "answerHash": "e53c13c07a78c152",
    "explanation": "拒絕成為網路霸凌旁觀者或幫兇，適時保護受害者並求助師長是關鍵。",
    "landmarkId": "lm_echo_tower"
  },
  {
    "id": "u3_z3_19",
    "zoneId": "zone_3_media",
    "source": "AI素養情境",
    "difficulty": 1,
    "stem": "網路假新聞最常使用什麼手法誘騙讀者點閱並立刻轉發？",
    "options": [
      "聳動製造恐慌的標題，並加上「再不轉傳就來不及了！」等字眼",
      "用平實客觀的語氣列出多方數據比較",
      "附上詳細的政府公文編號與查核機構連結",
      "要求讀者先去圖書館查書再看文章"
    ],
    "answerHash": "30164c5073fac6fd",
    "explanation": "假訊息常利用恐懼、貪小便宜或憤怒情緒，讓人失去冷靜查證的警覺。",
    "landmarkId": "lm_factcheck"
  },
  {
    "id": "u3_z3_20",
    "zoneId": "zone_3_media",
    "source": "AI素養情境",
    "difficulty": 1,
    "stem": "是非題：只要是平時很信任的好朋友轉傳過來的網路文章，就不需要查證可以直接幫忙轉發。",
    "options": [
      "✕ 錯誤",
      "○ 正確"
    ],
    "answerHash": "3df7c912d64d0e9e",
    "explanation": "親友也可能是誤信謠言而轉發，任何未經證實的訊息都應先查證。",
    "landmarkId": "lm_factcheck"
  },
  {
    "id": "u3_z4_01",
    "zoneId": "zone_4_ai_sec",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "未經原創作者同意與授權，就擅自將網路插畫家的作品印成貼紙販售，違反了哪一部法律？",
    "options": [
      "道路交通安全條例",
      "廢棄物清理法",
      "著作權法",
      "消費者保護法"
    ],
    "answerHash": "ec0676dc242a6837",
    "explanation": "未經授權重製他人創作並營利，嚴重侵害原創者著作權。",
    "landmarkId": "lm_cc_museum"
  },
  {
    "id": "u3_z4_02",
    "zoneId": "zone_4_ai_sec",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "設定網路帳號密碼時，哪一種做法最能保護個人資訊安全？",
    "options": [
      "使用「123456」或生日方便記憶",
      "混合大小寫英文字母、數字與特殊符號，並定期更換",
      "所有網站都共用同一組簡單密碼",
      "把帳號密碼寫在鉛筆盒外面隨時看"
    ],
    "answerHash": "ffcb8f3c37a6f8c4",
    "explanation": "高強度且各站獨立的密碼能有效降低帳號遭暴力破解或連環被盜的風險。",
    "landmarkId": "lm_vault"
  },
  {
    "id": "u3_z4_03",
    "zoneId": "zone_4_ai_sec",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "玩線上遊戲時遇到陌生網友索取住家地址、學校名稱或個人照片，應該怎麼做？",
    "options": [
      "堅決拒絕，並立即告訴家長或老師處理",
      "要求對方也交換電話號碼即可",
      "覺得對方很友善就把全家照片寄出",
      "先傳學校地址但不給家裡門牌"
    ],
    "answerHash": "54ba6dc46479dcd0",
    "explanation": "嚴守個人隱私安全底線，切勿向陌生網友透露生活位置與私密影像。",
    "landmarkId": "lm_vault"
  },
  {
    "id": "u3_z4_04",
    "zoneId": "zone_4_ai_sec",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "使用學校電腦撰寫專題報告時，針對從網路查到的文章與數據應該怎麼處理？",
    "options": [
      "全篇複製貼上不加任何說明",
      "把圖片浮水印裁切掉再放進簡報",
      "把原作者名字刪掉改成自己的名字",
      "在合理範圍內整理並清楚註明原作者與資料出處"
    ],
    "answerHash": "368059d5ca4f458b",
    "explanation": "註明資料來源與原作者是基本的學術倫理與尊重智慧財產表現。",
    "landmarkId": "lm_cc_museum"
  },
  {
    "id": "u3_z4_05",
    "zoneId": "zone_4_ai_sec",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "是非題：在教育或研究目的下合理使用網路資源時，若引用他人文章，應清楚註明出處與作者名稱。",
    "options": [
      "○ 正確",
      "✕ 錯誤"
    ],
    "answerHash": "6d0990989909bce8",
    "explanation": "合理使用仍須尊重原創者姓名權與出處標示義務。",
    "landmarkId": "lm_cc_museum"
  },
  {
    "id": "u3_z4_06",
    "zoneId": "zone_4_ai_sec",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "小杰做社會科簡報想放入網路上的攝影作品，下列哪一種做法最尊重「智慧財產權」？",
    "options": [
      "直接把別人照片的浮水印裁切掉當作自己拍的",
      "選用「創用 CC（Creative Commons）」授權圖片，並依規定標註作者與出處",
      "盜用同學付費圖庫帳號下載素材",
      "將整本付費電子書掃描上傳免費分享"
    ],
    "answerHash": "f810d863e5d70dff",
    "explanation": "選用創用 CC 合法授權素材並正確標註來源，能兼顧分享與尊重著作權。",
    "landmarkId": "lm_cc_museum"
  },
  {
    "id": "u3_z4_07",
    "zoneId": "zone_4_ai_sec",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "為保護個人資料與帳號安全，使用圖書館公用電腦或手機上網時，下列哪種習慣最安全？",
    "options": [
      "使用完公用電腦務必登出帳號，且不點擊不明釣魚連結",
      "連上來路不明的免費 Wi-Fi 輸入家長信用卡號",
      "把所有帳號密碼設成 1234 並記在瀏覽器自動登入",
      "把身分證字號拍照存在公用電腦桌面"
    ],
    "answerHash": "5ff58c210aced85f",
    "explanation": "公用電腦務必確實登出、不留存密碼，並遠離釣魚連結與高風險公用網路。",
    "landmarkId": "lm_vault"
  },
  {
    "id": "u3_z4_08",
    "zoneId": "zone_4_ai_sec",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "未經同意擅自拷貝他人的電腦程式、遊戲或院線電影上傳販賣，會觸犯哪一項法律？",
    "options": [
      "國籍法",
      "食品衛生管理法",
      "道路交通管理處罰條例",
      "著作權法"
    ],
    "answerHash": "131cdf7f76d4ea2e",
    "explanation": "擅自重製與公開傳輸他人受保護著作，已觸犯著作權法。",
    "landmarkId": "lm_cc_museum"
  },
  {
    "id": "u3_z4_09",
    "zoneId": "zone_4_ai_sec",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "在撰寫學校專題報告時，若想引用學者的研究數據或圖表，應該怎麼做才符合著作權規範？",
    "options": [
      "整本專書一字不漏掃描複製當作報告",
      "花錢請人把原始網站內容刪除",
      "在合理範圍內引用，並清楚標註原作者姓名與資料出處",
      "把學者名字塗掉宣稱是自己調查的"
    ],
    "answerHash": "09241476a28ee162",
    "explanation": "教學或報告在合理範圍內引用並標明來源，屬於著作權法允許的合理使用。",
    "landmarkId": "lm_cc_museum"
  },
  {
    "id": "u3_z4_10",
    "zoneId": "zone_4_ai_sec",
    "source": "翰林六上探索群島",
    "difficulty": 3,
    "stem": "面對日新月異的人工智慧（AI）與數位科技，人類社會最應採取哪一種治理態度？",
    "options": [
      "制定完善的法律規範與倫理準則，讓科技在尊重人權與安全前提下造福人類",
      "全面關閉網際網路並銷毀所有電腦",
      "科技越快越好，完全不需要任何法律與道德限制",
      "將所有法律判決完全交給機器人決定"
    ],
    "answerHash": "8d43cb3c47303aef",
    "explanation": "科技須以人文關懷、法治規範與倫理安全為指南，才能真正造福社會。",
    "landmarkId": "lm_ai_terminal"
  },
  {
    "id": "u3_z4_11",
    "zoneId": "zone_4_ai_sec",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "為了讓重要帳號更安全，除了設定強密碼外，還建議開啟「輸入密碼後再用手機收驗證碼」的功能，這稱為什麼？",
    "options": [
      "自動登入捷徑",
      "雙重驗證（2FA）",
      "密碼備忘錄",
      "公開分享權限"
    ],
    "answerHash": "b155e0c9e595482d",
    "explanation": "雙重驗證（2FA）能大幅降低即使密碼外洩仍被盜帳號的風險。",
    "landmarkId": "lm_vault"
  },
  {
    "id": "u3_z4_12",
    "zoneId": "zone_4_ai_sec",
    "source": "AI素養情境",
    "difficulty": 1,
    "stem": "手機收到簡訊寫著「恭喜抽中最新手機！請立刻點選連結並輸入銀行帳號領獎」，這種手法最可能是什麼？",
    "options": [
      "網路釣魚詐騙簡訊，應立即刪除切勿點擊",
      "系統強制要求更新的官方程式",
      "學校老師發出的課堂通知",
      "電信公司送給全體學生的免費禮物"
    ],
    "answerHash": "bddf9b31ce6779be",
    "explanation": "來路不明的中獎、包裹通知或催繳簡訊連結，往往是竊取個資的釣魚陷阱。",
    "landmarkId": "lm_vault"
  },
  {
    "id": "u3_z4_13",
    "zoneId": "zone_4_ai_sec",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "在外面餐廳連上不用密碼的「免費公共 Wi-Fi」時，最不應該做哪一件事？",
    "options": [
      "查詢公車到站時刻表",
      "瀏覽公開的天氣預報網頁",
      "查看景點開放時間公告",
      "登入重要帳號、輸入網銀密碼或線上刷卡結帳"
    ],
    "answerHash": "2e93d55a82f0cc2d",
    "explanation": "無加密的公共 Wi-Fi 較易被中途攔截資料，不應進行密碼登入與金融交易。",
    "landmarkId": "lm_vault"
  },
  {
    "id": "u3_z4_14",
    "zoneId": "zone_4_ai_sec",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "關於「創用 CC（Creative Commons）」授權標誌，下列說明哪一項最正確？",
    "options": [
      "創作者可預先設定姓名標示、非商業性等條件，讓他人依規定合法分享使用",
      "只適用於音樂作品，圖片與文字不能使用",
      "代表作品完全放棄任何權利，可以改寫作者名字拿去賣錢",
      "只要有 CC 標誌就能任意裁切移除作者署名"
    ],
    "answerHash": "b6490932fb04acd4",
    "explanation": "創用 CC 協助創作者清楚宣告授權範圍，使用時仍須遵守標示署名等條款。",
    "landmarkId": "lm_cc_museum"
  },
  {
    "id": "u3_z4_15",
    "zoneId": "zone_4_ai_sec",
    "source": "AI素養情境",
    "difficulty": 3,
    "stem": "小安想用生成式 AI 幫忙寫一份「家鄉產業報告」，下列哪一種運用方式最符合學習倫理？",
    "options": [
      "直接把 AI 生成的文章一字不改印出來當作自己完成的作品",
      "請 AI 協助整理資料大綱與激發靈感，再親自查證內容並用自己的話撰寫",
      "只用 AI 寫作業，自己完全不閱讀報告內容",
      "要求 AI 幫自己編造假的受訪者姓名與訪談對話"
    ],
    "answerHash": "c57922618fbe1b2c",
    "explanation": "AI 應定位為輔助工具，學生仍須進行事實查證、獨立思考與誠實標註。",
    "landmarkId": "lm_ai_terminal"
  },
  {
    "id": "u3_z4_16",
    "zoneId": "zone_4_ai_sec",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "近年詐騙集團利用 AI 技術「仿冒親友的臉孔與聲音」打視訊電話急著借錢，這種變臉變聲技術常稱為什麼？",
    "options": [
      "深偽技術（Deepfake）",
      "離岸風電技術",
      "循環經濟模式",
      "植物組織培養"
    ],
    "answerHash": "cc7f9e47caf5e965",
    "explanation": "深偽（Deepfake）能合成逼真的影像與聲音，已成為新型態詐騙工具。",
    "landmarkId": "lm_ai_terminal"
  },
  {
    "id": "u3_z4_17",
    "zoneId": "zone_4_ai_sec",
    "source": "AI素養情境",
    "difficulty": 3,
    "stem": "如果突然接到「長得很像好朋友」的視訊電話，對方焦急要你立刻購買遊戲點數或匯款，最安全的防範做法是？",
    "options": [
      "看到長相聲音一模一樣就直接相信匯款",
      "把提款卡密碼直接傳給對方應急",
      "先匯一半金額再慢慢確認",
      "先掛斷視訊，改撥原本儲存的電話或向對方家人求證確認"
    ],
    "answerHash": "ae8e052f28229109",
    "explanation": "面對 AI 深偽視訊詐騙，務必透過既有聯絡管道二次查證或約定通關密語。",
    "landmarkId": "lm_ai_terminal"
  },
  {
    "id": "u3_z4_18",
    "zoneId": "zone_4_ai_sec",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "老師提醒使用 AI 聊天機器人查詢歷史或科學資料時不可完全照單全收，最主要的原因是？",
    "options": [
      "AI 可能產生看似流暢但事實錯誤的「幻覺」內容，或複製資料偏見",
      "AI 只能回答英文，中文全部是亂碼",
      "AI 每天晚上八點以後就會說反話",
      "問太多問題會讓螢幕立刻壞掉"
    ],
    "answerHash": "ab413e25e03cf552",
    "explanation": "生成式 AI 依機率預測文字，可能捏造不存在的來源或帶有偏見，必須查證。",
    "landmarkId": "lm_ai_terminal"
  },
  {
    "id": "u3_z4_19",
    "zoneId": "zone_4_ai_sec",
    "source": "AI素養情境",
    "difficulty": 1,
    "stem": "是非題：只要網路上的插畫沒有特別寫「禁止下載」，就可以裁掉作者簽名當成自己的作品參加比賽。",
    "options": [
      "○ 正確",
      "✕ 錯誤"
    ],
    "answerHash": "86b2c3050ced2972",
    "explanation": "創作完成當下即受著作權保護，不可擅自盜用或冒名參賽。",
    "landmarkId": "lm_cc_museum"
  },
  {
    "id": "u3_z4_20",
    "zoneId": "zone_4_ai_sec",
    "source": "AI素養情境",
    "difficulty": 1,
    "stem": "為了保護自己與家人的隱私安全，下列哪一類資訊絕對不可隨意公開在網路動態上？",
    "options": [
      "閱讀課外書的推薦感想",
      "身分證字號、住家門牌、就讀班級與家長手機號碼",
      "自己喜歡的球類運動",
      "對今天營養午餐菜色的心得"
    ],
    "answerHash": "141150b7f8a2bcb8",
    "explanation": "公開個人識別資訊與作息位置，可能讓有心人士掌握行蹤或冒用身分。",
    "landmarkId": "lm_vault"
  },
  {
    "id": "u3_z5_01",
    "zoneId": "zone_5_future",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "在選購冷氣機或電冰箱時，認明哪一種標籤能挑選到最省電的機種？",
    "options": [
      "顏色最鮮豔的促銷折價標籤",
      "體積最大的包裝貼紙",
      "中華民國能源效率等級 1 級標章",
      "價格最昂貴的進口標籤"
    ],
    "answerHash": "5d1ee92066afe936",
    "explanation": "能源效率分 1 至 5 級，數字愈小（1 級）代表耗電愈少、愈省電。",
    "landmarkId": "lm_ewaste"
  },
  {
    "id": "u3_z5_02",
    "zoneId": "zone_5_future",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "全球各國積極推動「2050 淨零排放」，其主要目的是為了解決哪一個全球性環境危機？",
    "options": [
      "全球暖化與極端氣候災難",
      "太陽日照時間永久縮短",
      "地球地軸停止公轉",
      "海洋潮汐停止流動"
    ],
    "answerHash": "906d95f44ae64dc6",
    "explanation": "減少溫室氣體淨排放是減緩全球暖化與極端氣候的共同目標。",
    "landmarkId": "lm_ewaste"
  },
  {
    "id": "u3_z5_03",
    "zoneId": "zone_5_future",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "我國「能源效率分級標章」分為 1 到 5 級，哪一個等級的電器最耗電？",
    "options": [
      "第 2 級",
      "第 3 級",
      "第 1 級",
      "第 5 級"
    ],
    "answerHash": "3c1824dea46b45ab",
    "explanation": "1 級最省電，數字越大代表能源效率越低、越耗電（5 級最耗電）。",
    "landmarkId": "lm_ewaste"
  },
  {
    "id": "u3_z5_04",
    "zoneId": "zone_5_future",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "夏天開冷氣時，冷氣溫度設定在幾度並搭配電風扇使用，最能兼顧舒適與節能減碳？",
    "options": [
      "26 至 28 度",
      "16 度以下",
      "32 至 35 度",
      "18 度配電暖器"
    ],
    "answerHash": "b619c86786137bf1",
    "explanation": "冷氣設定 26～28 度搭配電風扇循環空氣，省電又涼爽。",
    "landmarkId": "lm_ewaste"
  },
  {
    "id": "u3_z5_05",
    "zoneId": "zone_5_future",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "是非題：隨手關閉不使用的電器電源與拔除待機插頭，對節約能源和減少碳排放沒有任何實質幫助。",
    "options": [
      "○ 正確",
      "✕ 錯誤"
    ],
    "answerHash": "9c6ae119d4dde1c8",
    "explanation": "日常生活積少成多，隨手節電能實質降低發電廠負擔與碳排放。",
    "landmarkId": "lm_ewaste"
  },
  {
    "id": "u3_z5_06",
    "zoneId": "zone_5_future",
    "source": "翰林六上探索群島",
    "difficulty": 3,
    "stem": "為了減緩全球暖化，各國宣示的「2050 淨零排放（Net Zero）」是什麼意思？",
    "options": [
      "人為排放的溫室氣體量，與透過森林碳匯或減碳技術移除的量達成平衡",
      "把所有塑膠垃圾倒進海洋深處",
      "禁止種植任何農作物與森林",
      "全世界停止所有工廠與醫院用電"
    ],
    "answerHash": "da477929138b5968",
    "explanation": "淨零排放是指極力減碳後，剩餘排放量與自然吸收或捕捉量相抵為零。",
    "landmarkId": "lm_ewaste"
  },
  {
    "id": "u3_z5_07",
    "zoneId": "zone_5_future",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "臺灣廠商將回收的廢棄寶特瓶抽絲製成環保球衣，讓資源不斷再生利用、減少廢棄物，這種模式稱為什麼？",
    "options": [
      "一次性消耗經濟",
      "地下經濟",
      "泡沫經濟",
      "循環經濟"
    ],
    "answerHash": "6a34b75153b8024e",
    "explanation": "循環經濟強調資源回收再生與永續利用，取代傳統「用完就丟」模式。",
    "landmarkId": "lm_ewaste"
  },
  {
    "id": "u3_z5_08",
    "zoneId": "zone_5_future",
    "source": "翰林六上探索群島",
    "difficulty": 1,
    "stem": "家電產品的「能源效率分級標章」中，省電表現最優良的是哪一級？",
    "options": [
      "1 級",
      "5 級",
      "10 級",
      "0 級"
    ],
    "answerHash": "ae93f95d7e8d1c91",
    "explanation": "數字愈小愈省電，1 級代表最高能源效率。",
    "landmarkId": "lm_ewaste"
  },
  {
    "id": "u3_z5_09",
    "zoneId": "zone_5_future",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "為了避免沉迷網路並保護個人資安，下列哪一項是最健康安全的數位生活習慣？",
    "options": [
      "每天熬夜打電動到天亮不去上學",
      "只要收到中獎連結就立刻輸入所有密碼",
      "設定合理上網時間、多參與戶外活動，且不向網友透露住址與密碼",
      "把家裡地址與信用卡號拍給剛認識的網友"
    ],
    "answerHash": "e1ee5a5696d4eb14",
    "explanation": "自律控管上網時間並嚴守隱私底線，才能享受科技便利又安全。",
    "landmarkId": "lm_digital_detox"
  },
  {
    "id": "u3_z5_10",
    "zoneId": "zone_5_future",
    "source": "翰林六上探索群島",
    "difficulty": 3,
    "stem": "商品包裝上若印有「碳足跡標籤（腳印圖案＋克數）」，那個數字代表什麼意義？",
    "options": [
      "製造這個產品時工人走過的步數",
      "產品本身拿起來的重量公克數",
      "產品在工廠裡生產的分鐘數",
      "產品從原料、製造、運輸、使用到廢棄整個生命週期產生的溫室氣體總排放量"
    ],
    "answerHash": "a7af2218db5c6c0b",
    "explanation": "碳足跡標示產品全生命週期的二氧化碳當量，引導綠色消費與減碳。",
    "landmarkId": "lm_ewaste"
  },
  {
    "id": "u3_z5_11",
    "zoneId": "zone_5_future",
    "source": "翰林六上探索群島",
    "difficulty": 2,
    "stem": "身為國小六年級學生，下列哪一項日常習慣最能直接減少碳足跡、實踐淨零綠生活？",
    "options": [
      "每天買十瓶瓶裝水喝一口就丟掉",
      "所有垃圾都不分類直接集中焚燒",
      "自備環保杯袋、隨手關燈拔插頭、多搭大眾運輸或騎自行車",
      "夏天把冷氣開到 16 度再蓋厚棉被睡覺"
    ],
    "answerHash": "fb8358c527acb5e1",
    "explanation": "節能減廢、自備環保餐具與綠色運輸，是人人都能實踐的淨零行動。",
    "landmarkId": "lm_ewaste"
  },
  {
    "id": "u3_z5_12",
    "zoneId": "zone_5_future",
    "source": "AI素養情境",
    "difficulty": 1,
    "stem": "淘汰損壞的舊手機、電腦主機板與廢乾電池，在環保分類上統稱為什麼，不可隨意當一般垃圾丟棄？",
    "options": [
      "廚餘堆肥垃圾",
      "電子廢棄物（E-waste）",
      "無害天然木材",
      "一般廢紙類"
    ],
    "answerHash": "7d4dad5015f786ea",
    "explanation": "廢棄 3C 電器與電池屬於電子廢棄物，須交由專門回收管道處理。",
    "landmarkId": "lm_ewaste"
  },
  {
    "id": "u3_z5_13",
    "zoneId": "zone_5_future",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "如果把廢棄手機與廢電池隨意丟棄在山溝或一般垃圾掩埋場，最可能帶來什麼嚴重的環境危害？",
    "options": [
      "內含鉛、汞等有毒重金屬滲出，汙染土壤與地下水源",
      "會自動分解成乾淨的礦泉水",
      "會讓農作物長得更快更甜",
      "會讓森林裡出現更多稀有鳥類"
    ],
    "answerHash": "fa1fbb2b7fb8926d",
    "explanation": "電子廢棄物含多種重金屬與化學物質，未妥善回收會長期毒害環境。",
    "landmarkId": "lm_ewaste"
  },
  {
    "id": "u3_z5_14",
    "zoneId": "zone_5_future",
    "source": "AI素養情境",
    "difficulty": 3,
    "stem": "妥善回收廢舊電腦與手機交給合法再生處理廠，除了避免汙染外，還有什麼「循環經濟」價值？",
    "options": [
      "能讓電力公司不用再維修電線",
      "可以讓網路速度瞬間變快十倍",
      "可以把舊手機直接埋起來當建築磚塊",
      "可提煉裡面的金、銀、銅等稀有貴金屬再利用，減少開礦對生態的破壞"
    ],
    "answerHash": "d0ff2c01fddd6733",
    "explanation": "電子零件富含多種可再生貴金屬，回收再製正是都市採礦與循環經濟。",
    "landmarkId": "lm_ewaste"
  },
  {
    "id": "u3_z5_15",
    "zoneId": "zone_5_future",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "為了從源頭減少「電子垃圾」產生，我們在使用 3C 產品時最負責任的消費態度是？",
    "options": [
      "把壞掉的電池藏在抽屜裡永遠不回收",
      "每次出門都購買一次性電子玩具",
      "愛惜保養延長使用年限、優先維修或捐贈回收，不盲目年年換新機",
      "只要螢幕有一點灰塵就立刻丟掉買新的"
    ],
    "answerHash": "1b79ac472ff89295",
    "explanation": "延長產品壽命與維修再利用，比丟棄後回收更能減少資源耗費。",
    "landmarkId": "lm_ewaste"
  },
  {
    "id": "u3_z5_16",
    "zoneId": "zone_5_future",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "適度與手機、平板「斷聯」一陣子，多走出戶外或和家人聊天，對國小六年級學生最大的好處是？",
    "options": [
      "會讓大腦從此忘記怎麼打字",
      "保護視力與睡眠品質，並增進真實人際互動與自我專注力",
      "會讓手錶停止轉動",
      "會讓同學都不想跟自己說話"
    ],
    "answerHash": "d0d5e13f1daceb27",
    "explanation": "適時數位排毒能維持身心平衡，讓科技服務生活而不是綁架生活。",
    "landmarkId": "lm_digital_detox"
  },
  {
    "id": "u3_z5_17",
    "zoneId": "zone_5_future",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "睡前長時間躺在床上盯著手機看短影音或玩遊戲，最容易對身體健康造成哪種負面影響？",
    "options": [
      "螢幕藍光與過度亢奮影響睡眠品質，導致隔天精神不濟、視力退化",
      "能讓眼睛在黑暗中變得像貓頭鷹一樣亮",
      "會讓身高突然長太快",
      "有助於大腦徹底放鬆立刻熟睡"
    ],
    "answerHash": "85a2d653bff4c345",
    "explanation": "睡前使用 3C 產品容易抑制褪黑激素分泌，造成失眠與近視加深。",
    "landmarkId": "lm_digital_detox"
  },
  {
    "id": "u3_z5_18",
    "zoneId": "zone_5_future",
    "source": "AI素養情境",
    "difficulty": 2,
    "stem": "小華發現自己只要沒拿到平板就心浮氣躁、甚至常常忘記寫功課，這時最健康的調整方法是？",
    "options": [
      "把平板藏在棉被裡偷偷玩整晚",
      "為了多玩兩小時乾脆不吃晚餐",
      "對提醒自己的家人發脾氣鎖門",
      "與家人約定每日合理使用時段、把平板放客廳充電，培養運動或閱讀興趣"
    ],
    "answerHash": "db8684b93aff4c1c",
    "explanation": "建立清楚的使用時間界線並以線下多元活動替代，有助克服螢幕依賴。",
    "landmarkId": "lm_digital_detox"
  },
  {
    "id": "u3_z5_19",
    "zoneId": "zone_5_future",
    "source": "AI素養情境",
    "difficulty": 3,
    "stem": "面對人工智慧與自動化科技蓬勃發展的未來社會，人類最不易被取代、也最值得培養的核心素養是什麼？",
    "options": [
      "同理心關懷、獨立批判思考、創意發想與真實人際合作",
      "複製貼上別人文章的速度",
      "完全不經思考地照單全收網路指令",
      "比計算機還要快的純數字背誦能力"
    ],
    "answerHash": "0f4f83baa8de0e77",
    "explanation": "AI 擅長高速運算，但溫暖的同理心、價值判斷與創造力是人類獨有的力量。",
    "landmarkId": "lm_digital_detox"
  },
  {
    "id": "u3_z5_20",
    "zoneId": "zone_5_future",
    "source": "AI素養情境",
    "difficulty": 1,
    "stem": "是非題：科技進步的目標是讓人類與地球更美好永續，因此我們要學會當「科技的主人」，懂得節制與善用科技。",
    "options": [
      "○ 正確",
      "✕ 錯誤"
    ],
    "answerHash": "4d0e33209abf649a",
    "explanation": "具備倫理素養、環保意識與自律能力，才能迎向科技發展的新挑戰。",
    "landmarkId": "lm_digital_detox"
  }
];

  root.u3HashAnswer = u3HashAnswer;
  root.U3_QUESTIONS = U3_QUESTIONS;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { u3HashAnswer: u3HashAnswer, U3_QUESTIONS: U3_QUESTIONS };
  }
})(typeof window !== "undefined" ? window : globalThis);
