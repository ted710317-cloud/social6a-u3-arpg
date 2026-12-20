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
      "燃煤與天然氣火力發電",
      "柴油與重油引擎發電",
      "離岸風電與太陽光電",
      "傳統火力與燃油發電"
    ],
    "answerHash": "0026b904245b5a38",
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
      "木炭燃燒、汽油引擎、重油發電組"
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
      "拆除船舵並改以人力划槳推進船隻",
      "改燒低價重油並加大引擎馬力",
      "全面改用燃煤鍋爐維持高速航行",
      "加裝風力帆與太陽能板輔助動力"
    ],
    "answerHash": "bc269bae16014933",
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
      "可持續再生且發電過程碳排極低",
      "建置成本極低且完全不佔用土地空間",
      "發電量全年固定，完全不受天候變化影響",
      "只需少許燃料燃燒即可長時間穩定供電"
    ],
    "answerHash": "68b40d748bfe25ce",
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
      "多蓋十座燃煤工廠隨時燒煤支援",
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
      "透過燃燒河川藻類產生高壓蒸氣推動",
      "利用水中礦物質化學反應釋放電力",
      "引導海水漲退潮直接加熱鍋爐發電",
      "利用水位高低落差推動渦輪機發電"
    ],
    "answerHash": "ba6afb9b7cf8f0e0",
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
      "易受枯水期與降雨變化影響",
      "發電過程會排放大量二氧化碳",
      "臺灣缺乏高山與坡度較陡的溪流",
      "渦輪機在夏季高溫時無法運轉"
    ],
    "answerHash": "98f5f448f704114b",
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
      "水壩外牆顏色是否符合地方景觀",
      "水庫水面反光是否影響太陽能發電",
      "水庫淹沒區對生態棲地與魚類的影響",
      "下游農田灌溉水溫是否會過於冰涼"
    ],
    "answerHash": "e4a43d793c7bf98a",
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
      "供電穩定，但會排放二氧化碳與空汙",
      "過程零碳排，但只能在晴天穩定發電",
      "不產生廢氣，但會留下放射性核廢料",
      "免用進口燃料，但極度依賴降雨量多寡"
    ],
    "answerHash": "31af756e775beef3",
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
      "臭氧氣體",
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
      "核廢料難處置，且須防核安風險",
      "燃料消耗極快，須每日大量卡車補煤",
      "發電碳排過高，比燃煤更易造成酸雨",
      "僅能在強風或日照充足時才能夠運轉"
    ],
    "answerHash": "dd6b6ce453e9d1d7",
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
      "火力與核能發電都屬於可自然再生的綠能",
      "兩種發電方式都須看季風與日照決定電量",
      "火力碳排較高；核能碳排低但有核廢料難題",
      "核能會製造大量黑煙霧霾，火力則完全零汙染"
    ],
    "answerHash": "503f54199afe4150",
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
      "大幅降低電價並全面淘汰所有水力電廠",
      "在西部沿海全面填海造陸興建大型工廠",
      "讓家庭電器不需插電即可長時間自動運作",
      "減少溫室氣體與空汙，提升能源永續發展"
    ],
    "answerHash": "6c6ea906cbb8fe57",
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
      "國際燃料漲價或斷供時衝擊電價",
      "國內水庫與河川水量會因此迅速乾涸",
      "太陽能與風力發電設備會同時停止運作",
      "各地家庭電表與網路連線將全面自動失效"
    ],
    "answerHash": "8c768494f49a5140",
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
      "只保留單一大型燃煤電廠供應全臺用電",
      "全面改用低價重油發電以壓低電費成本",
      "多元能源互補，並結合節能與智慧電網",
      "立刻關閉所有電廠以徹底達到零碳排放"
    ],
    "answerHash": "790b2d0200496ab7",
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
      "基改原料標示規定",
      "專利權保護條例",
      "商標註冊管理法規",
      "道路交通安全條例"
    ],
    "answerHash": "9e218633dc9fd64e",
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
      "避免實驗室研究經費過度集中於單一領域",
      "因為各國法律禁止任何動物進入實驗室研究",
      "防止生技公司太快申請過多醫藥相關專利",
      "涉及生命尊嚴、倫理秩序與未知遺傳風險"
    ],
    "answerHash": "40b529b349d70de2",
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
      "透過基因修改讓人類完全不必睡眠與運動",
      "取代所有傳統疫苗與日常均衡飲食習慣",
      "及早評估遺傳疾病風險並提前醫療因應",
      "直接預測學生未來的學習表現與性格發展"
    ],
    "answerHash": "6c81aa71c5e11689",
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
      "生命倫理與自然秩序",
      "全球羊毛市場價格波動",
      "高緯度牧草產量過剩問題",
      "觀光牧場的門票收費標準"
    ],
    "answerHash": "356f6d46acf6d6c9",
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
      "知的權利與自由選擇權",
      "無條件退換已拆封食品的權利",
      "向政府申請免費營養補助的權利",
      "減免個人綜合所得稅的優惠權利"
    ],
    "answerHash": "eb96a22d51a2da94",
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
      "複製動物每日飼料配比與健康檢查標準",
      "生物實驗室必須設於遠離市區的離島地區",
      "生命倫理規範，嚴禁進行生殖性複製人",
      "牧場羊隻繁殖數量與羊毛品質檢驗規定"
    ],
    "answerHash": "df86784dfcd3773c",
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
      "以法律與倫理規範引導科技向善",
      "只要能創造商機，人體實驗皆可直接進行",
      "全面禁止所有生物科技與醫學實驗研究",
      "科技發展全交由企業決定，公民不必關心"
    ],
    "answerHash": "fc7068690d71e532",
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
      "將整片森林植物全數移植回實驗室保存",
      "依法適量取樣培育並維護原棲地生態平衡",
      "封鎖山區並清除周圍植被以防外人盜採",
      "私下大量採集販售給藥廠以換取研究經費"
    ],
    "answerHash": "9e8c7f8608fc833d",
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
      "讓花卉不再需要水分與日照即可永久開花",
      "使農田土壤完全失去微生物與天然養分",
      "提升種苗品質與產量，減少農藥並利外銷",
      "讓傳統農業全面停止耕作並改為室內工廠"
    ],
    "answerHash": "b4c3d8a632a1db4a",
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
      "使農田周圍溪水瞬間變成高鹽度海水",
      "導致當地的氣溫與四季循環完全停止",
      "讓所有昆蟲在幾天內同時進化成新品種",
      "排擠原生植物生存並降低生物多樣性"
    ],
    "answerHash": "5c2666335bdb0a57",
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
      "告知風險、倫理審查與受試者同意",
      "將受試者基因資料公開販售給保險業者",
      "在病人不知情的情況下私下抽血進行研究",
      "只要支付高額酬勞即可強迫民眾參與試驗"
    ],
    "answerHash": "025f59538edbbfae",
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
      "因為複製人類所需的實驗室電力費用過高",
      "衝擊人性尊嚴、個體獨特性且缺陷風險高",
      "因為複製人出生後無法辨識數位身分證件",
      "擔心全球勞動人口過多導致失業問題惡化"
    ],
    "answerHash": "9f28d37e830cdca1",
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
      "未來可全面取代自然保護區與國家公園",
      "證明人類也能全面開放生殖性複製技術",
      "挽救瀕危物種並維持物種遺傳多樣性",
      "改良出完全不需進食與活動的新型寵物"
    ],
    "answerHash": "57e9b235547b500f",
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
      "只要技術成熟，對動物與人類都該開放複製",
      "只有大型生技企業才需要遵守生命倫理規定",
      "複製動物跟複製人一樣都沒有任何研究價值",
      "科技應守護生態與生命倫理，不侵犯人性尊嚴"
    ],
    "answerHash": "28adb892e0da4caf",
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
      "立刻轉傳到班級與家族群組提醒大家",
      "馬上照做並要求全家人每日飲用滾燙熱水",
      "只要貼文寫著醫師推薦就直接完全相信",
      "先向衛福部或查核網站求證，不隨意轉傳"
    ],
    "answerHash": "7b98fad1a16f655b",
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
      "消費者七天猶豫期糾紛",
      "侵害數位著作權行為",
      "網路霸凌與妨害名譽",
      "違反廢棄物清理法規"
    ],
    "answerHash": "81cfc0637d3ca7fd",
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
      "立刻轉傳給所有親朋好友以免大家錯過",
      "在貼文下方留言辱罵發文者造謠生事",
      "加上自己聽說的傳聞後再轉發出去",
      "先不轉傳，透過事實查核平台求證真偽"
    ],
    "answerHash": "1a52c6b13c62817a",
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
      "網路霸凌與肉搜侵權",
      "正當的言論自由表現",
      "熱心的社區公民參與",
      "合法的新聞媒體監督"
    ],
    "answerHash": "0cbf272af9eb44a8",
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
      "透過官方頻道交叉查證真偽再應對",
      "直接關閉所有無線電通訊設備置之不理",
      "將未確認的訊號轉發給所有船隻製造恐慌",
      "不加查證立刻加速駛入未知暗礁海域救援"
    ],
    "answerHash": "17d723a08c898382",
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
      "圖片修圖與電腦合成能力",
      "程式設計與系統駭客能力",
      "搶先轉發熱門話題的能力",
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
      "只會消耗手機電量，不會有任何影響",
      "危害社會安全，可能觸法並受到罰則處分",
      "網路發言受言論自由保障，完全沒有責任",
      "只要註明是轉貼他人貼文就能免除法律責任"
    ],
    "answerHash": "c7f93f1378336c63",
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
      "附上查核澄清連結並溫和私訊提醒",
      "把假訊息轉發給同學一起討論取笑長輩",
      "直接在大家庭群組裡公開指責長輩無知",
      "立刻刪除長輩通訊帳號並沒收他的手機"
    ],
    "answerHash": "29304051313f620b",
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
      "正確，只要沒使用真實姓名就完全無罪",
      "正確，未成年人在網路發言皆不負法律責任",
      "正確，只要貼文按讚數多就代表多數人認同",
      "不正確，網路言論受法律規範，違法仍須負責"
    ],
    "answerHash": "10fdeb2bba0fefb9",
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
      "徹底斷開網路，完全不閱讀任何新聞資訊",
      "主動追蹤多元觀點與具公信力媒體並獨立判斷",
      "只看朋友轉傳的短影音，不再查詢任何資料",
      "封鎖所有不同意見的網友，只看同立場貼文"
    ],
    "answerHash": "996cb9cd368cc55a",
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
      "要求全體國民每日至少上網十小時以上",
      "徹底取消紙本教科書並改為全面線上考試",
      "將所有實體公家機關窗口全部改為無人化",
      "縮短城鄉與世代的數位落差，落實資訊平權"
    ],
    "answerHash": "5a3d54f21f330de9",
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
      "利用以圖搜圖並比對官方新聞發布",
      "將圖片不斷放大確認畫質是否清晰即可",
      "詢問同學對照片的個人感受是否覺得真實",
      "觀察該貼文的按讚數與留言數量多不多"
    ],
    "answerHash": "87ad4fb3575eb7d2",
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
      "為了融入團體而跟著張貼嘲笑貼圖",
      "不轉傳起鬨，保留證據並關心同學、向師長求助",
      "用更激烈的人身攻擊語言回嗆原本的發文者",
      "假裝沒看見並將同學醜照另存下來私下分享"
    ],
    "answerHash": "da39ee4019f476e8",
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
      "使用誇張恐慌標題催促立刻轉傳",
      "客觀列出正反雙方研究數據進行比較",
      "附上詳細政府公文編號與查核機構連結",
      "建議讀者先去圖書館借閱百科全書求證"
    ],
    "answerHash": "ef9935091a7a3153",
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
      "使用出生年月日或 123456 以便快速記憶",
      "混用大小寫英數與符號並定期更換",
      "所有網站與遊戲都共用同一組簡易密碼",
      "將帳號密碼直接寫在鉛筆盒外側方便查看"
    ],
    "answerHash": "035a683c9608ebcc",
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
      "堅決拒絕並立刻告訴師長",
      "要求對方先交換手機號碼再提供",
      "覺得對方很友善就直接傳送生活照",
      "只告知學校名稱但不告訴家裡門牌號碼"
    ],
    "answerHash": "680bd496fd736fa2",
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
      "整篇直接複製貼上，不需任何改寫與說明",
      "將網頁圖片浮水印裁切後再放進簡報頁面",
      "刪除原作者姓名並改標註為自己的作品名稱",
      "在合理範圍內整理並註明原作者與出處"
    ],
    "answerHash": "d363acda30de2798",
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
      "裁切掉原作者浮水印後直接放進簡報使用",
      "選用創用 CC 授權圖片並標註作者與出處",
      "借用同學付費圖庫帳號下載素材供自己使用",
      "將付費電子書內容掃描截圖後公開分享給大家"
    ],
    "answerHash": "f70b7f9675398eae",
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
      "用完登出帳號且不點不明連結",
      "連上免密碼公共網路並輸入家長信用卡號",
      "設定簡易密碼並勾選瀏覽器自動記住登入狀態",
      "將身分證與健保卡照片存放在公用電腦桌面"
    ],
    "answerHash": "4337bbbe60cddb9f",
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
      "將整本專書一字不漏掃描複製當作報告",
      "付費請人將原始參考網站內容下架刪除",
      "合理範圍引用並註明作者姓名與資料出處",
      "把原作者姓名塗銷並宣稱是自己調查的成果"
    ],
    "answerHash": "991dfdc2a5c4ea61",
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
      "訂定法律與倫理準則，兼顧安全與人權",
      "全面關閉網際網路並銷毀所有數位科技設備",
      "讓科技自由發展，不需任何法律或道德限制",
      "將所有司法判決與學校評量全權交給 AI 決定"
    ],
    "answerHash": "16384cde1fc1f80f",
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
      "自動登入捷徑功能",
      "雙重驗證機制",
      "瀏覽器密碼備忘錄",
      "雲端公開分享權限"
    ],
    "answerHash": "d5c346aca74db2ce",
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
      "網路釣魚詐騙，應刪除勿點",
      "手機系統強制要求更新的官方程式",
      "學校行政處室統一發出的課堂通知",
      "電信公司回饋全體學生的免費抽獎禮"
    ],
    "answerHash": "38250e5b26885bff",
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
      "查詢附近公車的即時到站時刻表",
      "瀏覽中央氣象署的公開天氣預報資訊",
      "查看博物館或旅遊景點的開放時間公告",
      "登入網銀帳號或輸入信用卡號線上結帳"
    ],
    "answerHash": "311956ae2821a2ba",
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
      "依作者設定條件合法分享並標示來源",
      "僅適用於音樂檔案，圖片與文字皆不可使用",
      "代表作者放棄一切權利，他人可改名拿去販售",
      "只要標有授權圖示即可任意移除原作者姓名"
    ],
    "answerHash": "67e70b43d61906dd",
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
      "直接將 AI 生成的文章一字不改列印當作自己的作業",
      "請 AI 整理大綱靈感，親自查證再用自己的話寫",
      "完全交給 AI 撰寫報告，自己連題目都不必閱讀",
      "要求 AI 幫自己編造虛構的受訪者姓名與訪談內容"
    ],
    "answerHash": "487e280f11fc62bf",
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
      "離岸風力發電技術（Wind）",
      "循環經濟回收模式（Recycle）",
      "植物組織培養技術（Tissue）"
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
      "看到長相聲音相像就直接相信並立刻轉帳",
      "將提款卡帳號密碼拍照傳給對方以解決急難",
      "先匯出一半金額應急，等見面後再慢慢確認",
      "先掛斷視訊，改撥原存電話或向其家人求證"
    ],
    "answerHash": "0f2724a23a39a5f3",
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
      "AI 可能產生錯誤幻覺或複製偏見",
      "AI 只能閱讀英文資料，中文回覆全是編造的",
      "AI 資料庫僅限課本內容，無法解答生活問題",
      "只要連續提問超過三次就會自動更改歷史年份"
    ],
    "answerHash": "13aa92ad3ce67289",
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
      "近期閱讀課外書籍的心得感想",
      "身分證字號、住家門牌與手機號碼",
      "自己平時最喜歡的球類運動項目",
      "對學校今天營養午餐菜色的評價"
    ],
    "answerHash": "cc12ef013673d9da",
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
      "顏色最鮮豔的限時促銷折價標籤",
      "標榜最新進口的高價位品牌貼紙",
      "中華民國能源效率等級 1 級標章",
      "外箱體積與重量規格的出廠證明貼紙"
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
      "全球暖化與極端氣候",
      "太陽日照時間逐年縮短",
      "大氣層氧氣濃度過度升高",
      "全球海洋潮汐漲退幅度減小"
    ],
    "answerHash": "bc9ec9f87e45efb6",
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
      "溫室氣體排放量與移除量達成平衡",
      "透過法令禁止所有工廠與交通工具運作",
      "將所有工業廢氣壓縮並封存在深海海溝中",
      "全面停止種植經濟作物並強制改建為公園"
    ],
    "answerHash": "2c9f70c008730ced",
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
      "每天熬夜玩遊戲到天亮，隔天再補眠不去上學",
      "收到來路不明的中獎簡訊就立刻點擊填寫個資",
      "約定合理上網時間、多運動且不洩漏住址密碼",
      "將住家門牌與家長手機號碼公開分享給新網友"
    ],
    "answerHash": "80cd726528196e42",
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
      "該產品外包裝與本體合計的總重量公克數",
      "製造該產品時工廠機器連續運轉的總分鐘數",
      "產品從產地運送到零售超商的公路里程公里數",
      "產品全生命週期產生的溫室氣體總排放量"
    ],
    "answerHash": "6d1e26e1ca938a23",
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
      "每天購買瓶裝飲料並將空瓶當一般垃圾丟棄",
      "將所有家用垃圾混合裝袋後直接送去焚化爐",
      "自備環保袋、隨手關燈並多搭乘大眾運輸",
      "夏天將冷氣調到最低溫後再蓋厚棉被睡覺"
    ],
    "answerHash": "854feb6216058ff3",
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
      "可堆肥有機廚餘",
      "電子廢棄物",
      "一般可燃家庭垃圾",
      "天然無害建築木材"
    ],
    "answerHash": "6c82429da7cf781d",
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
      "含鉛汞重金屬滲出汙染土壤水源",
      "會在短時間內自然分解成無害的有機肥料",
      "能幫助山坡地林木快速吸收礦物質成長",
      "只會佔用掩埋場空間，不會產生任何毒性"
    ],
    "answerHash": "3c787a114fad7352",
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
      "能讓舊手機電池自動恢復原本的蓄電容量",
      "可以讓家用寬頻網路的下載速度提升十倍",
      "能將塑膠外殼直接熔化用來鋪設高速公路",
      "可提煉稀有貴金屬再利用，減少開礦破壞"
    ],
    "answerHash": "7f3f60a6f0e2baec",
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
      "將損壞的電池鎖在抽屜深處永遠不拿去回收",
      "每次出遊都大量購買便宜的一次性電子產品",
      "愛惜保養、優先維修或回收，不盲目換新機",
      "只要手機出現輕微刮痕就立刻丟棄購買新款"
    ],
    "answerHash": "304adb5ff59a84ee",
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
      "容易與同學失去所有共通話題並產生疏離",
      "保護視力與睡眠品質，增進真實人際互動",
      "會因為太久沒操作手機而忘記如何輸入文字",
      "將無法接收學校老師公布的線上作業通知"
    ],
    "answerHash": "6d0bbd320736ee92",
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
      "藍光與亢奮影響睡眠並損害視力",
      "能幫助大腦快速消除壓力並立刻進入深層睡眠",
      "可訓練雙眼在黑暗環境中的夜間視力敏銳度",
      "只會消耗手機電池電量，對人體健康無明顯影響"
    ],
    "answerHash": "355cc4f36adc7361",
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
      "把平板藏在棉被裡趁家人睡著後偷偷玩整晚",
      "為了爭取更多遊戲時間而拒絕吃晚餐與寫作業",
      "對前來提醒自己的家人發脾氣並反鎖房門",
      "約定每日合理使用時段並培養運動閱讀習慣"
    ],
    "answerHash": "a550d93255e1252c",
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
      "同理心、批判思考與創意合作",
      "比電腦更快背誦大量純數字資料的能力",
      "完全不加思考地照單全收網路生成指令",
      "快速複製貼上他人文章並重新排版的速度"
    ],
    "answerHash": "03658ffe673f2b5c",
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
  },
  {
    "id": "u4_z6_01",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 1,
    "stem": "生活規範的主要意義是什麼？",
    "options": [
      "維持秩序並保障大眾權益",
      "讓每個人都能完全隨心所欲行事",
      "專門用來懲罰已經犯罪的人們",
      "僅限在傳統廟會或節慶活動中使用"
    ],
    "answerHash": "0286643b4a0a1b8e",
    "explanation": "規範讓社會生活有秩序，也守護每個人的權益。",
    "landmarkId": "lm_god_wall"
  },
  {
    "id": "u4_z6_02",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 1,
    "stem": "「舉頭三尺有神明」這句話提醒人們什麼？",
    "options": [
      "只要虔誠拜拜就不必遵守校規",
      "心存敬畏、自我約束不做壞事",
      "神明只會在白天出現監督人們的言行",
      "遇到困難時只需祈禱即可不必自己努力"
    ],
    "answerHash": "cadd5965cc8319fc",
    "explanation": "這句話提醒人敬畏神明、遵循良知，自我約束。",
    "landmarkId": "lm_god_wall"
  },
  {
    "id": "u4_z6_03",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 1,
    "stem": "牆上寫「亂丟垃圾，神明在看」，主要希望發揮什麼功能？",
    "options": [
      "裝飾社區巷弄的紅磚牆面",
      "推廣廟宇舉辦的環境清潔比賽",
      "勸導民眾自我約束、守規矩",
      "提醒清潔隊員定時前來清運垃圾"
    ],
    "answerHash": "98b64ec7b080cc49",
    "explanation": "告示牌借信仰提醒人們守規範、愛護環境。",
    "landmarkId": "lm_god_wall"
  },
  {
    "id": "u4_z6_04",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 1,
    "stem": "下列哪一項屬於「風俗習慣」？",
    "options": [
      "紅燈停車的交通規則",
      "清明節掃墓祭祖",
      "繳稅的規定",
      "學校的校規"
    ],
    "answerHash": "0a98f1da8fd49593",
    "explanation": "掃墓祭祖是代代相傳的風俗習慣。",
    "landmarkId": "lm_online_tomb"
  },
  {
    "id": "u4_z6_05",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 1,
    "stem": "清明節返鄉掃墓，家人一起爬山除草，主要還能增進什麼？",
    "options": [
      "社區土地的市場價格",
      "親人之間的情感聯繫",
      "家族成員的網路使用速度",
      "學生在學校的段考成績"
    ],
    "answerHash": "44b2dd1fb0d4055c",
    "explanation": "返鄉掃墓能讓親人相聚、聯絡感情。",
    "landmarkId": "lm_online_tomb"
  },
  {
    "id": "u4_z6_06",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 1,
    "stem": "「線上祭祖」最大的優點是什麼？",
    "options": [
      "完全不需要準備供品與表達敬意",
      "從此不必再教導晚輩認識家族祖先",
      "便利且不受距離限制",
      "能夠替代所有傳統節慶與假期"
    ],
    "answerHash": "89521d5121d268b8",
    "explanation": "線上祭祖讓住遠或忙碌的人也能表達心意。",
    "landmarkId": "lm_online_tomb"
  },
  {
    "id": "u4_z6_07",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 1,
    "stem": "線上祭祖比較不足的地方是什麼？",
    "options": [
      "花費的金錢成本過高",
      "少了親人實體相聚互動",
      "無法在網路上看到祖先照片",
      "必須先通過法律考試才能申請"
    ],
    "answerHash": "6603194da61e1716",
    "explanation": "線上方式少了面對面相聚聯絡感情的機會。",
    "landmarkId": "lm_online_tomb"
  },
  {
    "id": "u4_z6_08",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 1,
    "stem": "過年圍爐、中秋吃月餅，這些節慶活動屬於哪一類規範？",
    "options": [
      "法律",
      "風俗習慣",
      "校規",
      "交通規則"
    ],
    "answerHash": "6b2942486f4015d2",
    "explanation": "節慶習俗是風俗習慣的一部分。",
    "landmarkId": "lm_online_tomb"
  },
  {
    "id": "u4_z6_09",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 1,
    "stem": "婚禮改用電子喜帖，下列哪一項是它的優點？",
    "options": [
      "印製與郵寄費用比紙本更昂貴",
      "省時環保、可隨時更新補傳",
      "能強迫所有賓客都必須親自出席",
      "較容易讓年輕世代完全忘記婚禮日期"
    ],
    "answerHash": "353f43b6f678a60d",
    "explanation": "電子喜帖省時省紙，還能更新與補傳。",
    "landmarkId": "lm_e_invite"
  },
  {
    "id": "u4_z6_10",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 1,
    "stem": "紙本喜帖逐漸被電子喜帖取代，這顯示什麼？",
    "options": [
      "科技改變了傳統禮俗的做法",
      "現代人結婚已經不再通知親友",
      "傳統紙本喜帖已被法律全面禁止",
      "電子通訊軟體完全取代了面對面祝福"
    ],
    "answerHash": "9990827755b260f2",
    "explanation": "科技讓傳統禮俗出現新的做法。",
    "landmarkId": "lm_e_invite"
  },
  {
    "id": "u4_z6_11",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "電子喜帖可能讓年長者遇到什麼困難？",
    "options": [
      "喜帖上的文字全部改用外文書寫",
      "不習慣用手機操作查看",
      "必須親自前往郵局領取紙本回條",
      "電子喜帖的檔案體積過於龐大"
    ],
    "answerHash": "1a907a5f7ec574f1",
    "explanation": "年長者可能不熟悉手機操作，需要家人協助。",
    "landmarkId": "lm_e_invite"
  },
  {
    "id": "u4_z6_12",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "透過直播參與線上宗教法會，對環境有什麼好處？",
    "options": [
      "增加廟宇周邊的交通碳排放",
      "減少往返交通的碳排放",
      "完全取代所有社區的資源回收",
      "讓各地寺廟不再需要維護建築"
    ],
    "answerHash": "bc1a7b720f3782e4",
    "explanation": "線上參與減少交通往返，有助減碳。",
    "landmarkId": "lm_online_ritual"
  },
  {
    "id": "u4_z6_13",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "參加線上法會時，應該保持什麼態度？",
    "options": [
      "邊玩手機遊戲邊開著直播畫面",
      "保持虔誠心意並遵守宗教禮儀",
      "在直播留言區大聲喧嘩或開玩笑",
      "隨意截圖轉傳法會現場的信眾隱私"
    ],
    "answerHash": "cdc552638a91e980",
    "explanation": "即使線上參與，也要保持虔誠並遵守禮儀。",
    "landmarkId": "lm_online_ritual"
  },
  {
    "id": "u4_z6_14",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "法會寄送「結緣品」給信眾，主要有什麼意義？",
    "options": [
      "作為商業販售以賺取高額利潤",
      "象徵保平安並傳遞祝福",
      "用來比較不同寺廟誰送得最貴重",
      "替代法律成為維持治安的工具"
    ],
    "answerHash": "90e8451761cc0e8e",
    "explanation": "結緣品象徵祝福與保平安。",
    "landmarkId": "lm_online_ritual"
  },
  {
    "id": "u4_z6_15",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "下列哪一種行為最符合「自我約束」？",
    "options": [
      "趁四周無人看見時隨手丟棄飲料瓶",
      "無人看見也將垃圾帶走分類",
      "等到被警察或師長抓到才願意道歉",
      "看見大家違規時就跟著一起做壞事"
    ],
    "answerHash": "b7dcb3f038f9ef66",
    "explanation": "自我約束是在無人看見時也守規矩。",
    "landmarkId": "lm_god_wall"
  },
  {
    "id": "u4_z6_16",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "宗教信仰對社會有什麼正面的影響？",
    "options": [
      "讓人們從此不必遵守國家法律",
      "勸人行善、守規範並安定人心",
      "規定全體國民只能信仰同一種宗教",
      "取代學校教育成為唯一學習管道"
    ],
    "answerHash": "2a77463919380fe2",
    "explanation": "信仰能安定人心，提醒人行善守規範。",
    "landmarkId": "lm_god_wall"
  },
  {
    "id": "u4_z6_17",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "成年禮、婚禮、喪禮這些人生重要儀式，屬於什麼？",
    "options": [
      "政府強制執行的法律條文",
      "人生禮俗與風俗習慣",
      "社區管理的交通規則",
      "各級學校的段考規定"
    ],
    "answerHash": "0adeee754846dbd3",
    "explanation": "人生各階段的儀式是重要的風俗禮俗。",
    "landmarkId": "lm_e_invite"
  },
  {
    "id": "u4_z6_18",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "科技讓祭祖、喜帖、法會出現新做法，下列敘述何者正確？",
    "options": [
      "科技發明已經完全取代了人類心意",
      "做法改變，但表達心意不變",
      "所有傳統風俗習慣都已徹底消失",
      "改用數位方式後就不再需要任何禮儀"
    ],
    "answerHash": "37bad606bfa7ffae",
    "explanation": "科技改變做法，慎終追遠與祝福的心意不變。",
    "landmarkId": "lm_online_ritual"
  },
  {
    "id": "u4_z6_19",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "小明清明節無法返鄉，他可以怎麼做來表達對祖先的心意？",
    "options": [
      "完全忘記祖先與節日由來",
      "使用線上祭祖追思",
      "請同學代替自己去廟裡拜拜",
      "在網路上張貼無關的搞笑圖片"
    ],
    "answerHash": "1e0859ce29e15ad1",
    "explanation": "線上祭祖能讓無法返鄉的人表達心意。",
    "landmarkId": "lm_online_tomb"
  },
  {
    "id": "u4_z6_20",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "下列哪一項最能說明「規範守護權益」？",
    "options": [
      "大家守規矩，環境乾淨又安全",
      "每個人都能毫無限制地隨心所欲",
      "規定越多越能限制所有人的自由",
      "只有特定身分的人才會受到規範保護"
    ],
    "answerHash": "502f3593801421a6",
    "explanation": "人人守規範，公共環境與每個人的權益都受保障。",
    "landmarkId": "lm_god_wall"
  },
  {
    "id": "u4_z6_21",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "生活中的規範大致可分為哪幾類？",
    "options": [
      "風俗習慣、宗教信仰、道德與法律",
      "自然環境、歷史文化、地理與經濟",
      "國語、數學、社會與自然科學領域",
      "食、衣、住、行與育樂五種生活項目"
    ],
    "answerHash": "885d28c7dd378152",
    "explanation": "本課介紹風俗、信仰、道德與法律四類規範。",
    "landmarkId": "lm_god_wall"
  },
  {
    "id": "u4_z6_22",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "為什麼社會需要生活規範？",
    "options": [
      "限制人們一切行動與想法",
      "維持秩序、減少衝突並保障權益",
      "讓日常生活變得單調又缺乏變化",
      "純粹為了增加學校段考的命題內容"
    ],
    "answerHash": "63b69f64f581b2d7",
    "explanation": "規範能維持秩序並保障每個人的權益。",
    "landmarkId": "lm_god_wall"
  },
  {
    "id": "u4_z6_23",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "土地公廟常見於臺灣鄉里，主要象徵什麼？",
    "options": [
      "守護地方並保佑平安",
      "社區舉辦運動競賽的場地",
      "地方政府徵收稅金的辦公處",
      "提供全村免費上網的圖書館"
    ],
    "answerHash": "e4ac35418bf5e971",
    "explanation": "土地公是守護鄉里的神明，象徵保佑平安。",
    "landmarkId": "lm_god_wall"
  },
  {
    "id": "u4_z6_24",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "下列哪一種態度最符合宗教信仰的精神？",
    "options": [
      "只求神明保佑卻不願幫助他人",
      "心存善念並樂於行善助人",
      "嘲笑與自己不同信仰的同學",
      "利用宗教名義欺負弱勢的鄰居"
    ],
    "answerHash": "dc89d233ba733045",
    "explanation": "信仰的核心是善念與行善，也要尊重他人信仰。",
    "landmarkId": "lm_online_ritual"
  },
  {
    "id": "u4_z6_25",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "面對不同宗教信仰的人，我們應該怎麼做？",
    "options": [
      "強迫別人跟自己一樣",
      "尊重彼此的信仰自由",
      "嘲笑對方",
      "禁止對方拜拜"
    ],
    "answerHash": "5b5016364c01c555",
    "explanation": "每個人都有信仰自由，應互相尊重。",
    "landmarkId": "lm_online_ritual"
  },
  {
    "id": "u4_z6_26",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "下列哪一個節日與「慎終追遠」最有關？",
    "options": [
      "中秋節",
      "清明節",
      "端午節",
      "兒童節"
    ],
    "answerHash": "31177bb3fede1c91",
    "explanation": "清明掃墓祭祖，表達慎終追遠的心意。",
    "landmarkId": "lm_online_tomb"
  },
  {
    "id": "u4_z6_27",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "端午節划龍舟、吃粽子的由來與下列何者有關？",
    "options": [
      "紀念屈原",
      "慶祝豐收",
      "迎接新年",
      "祭拜土地公"
    ],
    "answerHash": "f841e1831e596f83",
    "explanation": "端午習俗與紀念屈原有關。",
    "landmarkId": "lm_online_tomb"
  },
  {
    "id": "u4_z6_28",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "風俗習慣的形成，通常來自於什麼？",
    "options": [
      "政府短期發布的緊急行政命令",
      "人們長期共同生活累積的習慣",
      "立法院每年定期表決的法條",
      "外國旅遊手冊強制的觀光規定"
    ],
    "answerHash": "19ba8b5ba7d0d921",
    "explanation": "風俗是人們長期生活累積、代代相傳的習慣。",
    "landmarkId": "lm_online_tomb"
  },
  {
    "id": "u4_z6_29",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "下列哪一項是科技改變禮俗的例子？",
    "options": [
      "用手機傳電子喜帖",
      "用毛筆書寫傳統對聯",
      "步行前往社區廟宇祈福",
      "用現金向攤販購買供品"
    ],
    "answerHash": "ddcdd56580410830",
    "explanation": "電子喜帖是科技改變傳統禮俗的例子。",
    "landmarkId": "lm_e_invite"
  },
  {
    "id": "u4_z6_30",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上第四單元第一課",
    "difficulty": 2,
    "stem": "面對科技帶來的新做法，我們應該抱持什麼態度？",
    "options": [
      "完全拒絕所有新科技進入傳統文化",
      "善用便利並保留傳統心意禮儀",
      "只追求數位便利而放棄一切傳統禮儀",
      "盲目跟隨網路流行而不思考背後意義"
    ],
    "answerHash": "636e969b97d83a65",
    "explanation": "善用科技的便利，也要保留傳統的心意。",
    "landmarkId": "lm_online_ritual"
  },
  {
    "id": "u4_z1_06",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上題庫",
    "difficulty": 2,
    "stem": "爸爸收到同事傳來的「電子喜帖」，小美好奇問：「為什麼不用紙本喜帖呢？」請問爸爸怎麼回答最恰當？",
    "options": [
      "使用電子喜帖更環保又方便",
      "因為這是自古流傳的傳統習俗",
      "因為要遵守法律的強制規定",
      "因為國家政策禁止印製紙本"
    ],
    "answerHash": "e670a0d8f4808fc4",
    "explanation": "科技發展改變了傳統活動形式，電子喜帖讓寄送與統計更便利，也減少紙張浪費。",
    "landmarkId": "lm_e_invite"
  },
  {
    "id": "u4_z1_10",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上題庫",
    "difficulty": 2,
    "stem": "社會規範在日常生活中發揮了許多作用，下列有關社會規範的敘述，哪一個「錯誤」？",
    "options": [
      "宗教信仰無法約束人們的行為",
      "風俗習慣會受到科技發展而改變形式",
      "道德能指引人們表現誠實、助人與公德心",
      "法律透過強制力維持社會秩序"
    ],
    "answerHash": "9b6498ff42f811d3",
    "explanation": "宗教信仰同樣能藉由教義與敬畏之心約束人們的行為，並非無法約束。",
    "landmarkId": "lm_god_wall"
  },
  {
    "id": "u4_z1_11",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上題庫",
    "difficulty": 2,
    "stem": "有關科技發展對社會規範帶來的影響，下列哪一項敘述「錯誤」？",
    "options": [
      "會影響風俗習慣和宗教信仰的活動形式",
      "讓傳統活動變得更方便與省時",
      "可能減少了人們之間的實體互動",
      "使道德成為唯一具有強制力的社會規範"
    ],
    "answerHash": "f787584d05da364c",
    "explanation": "目前唯一具有強制力的社會規範仍然是「法律」，而非道德。",
    "landmarkId": "lm_e_invite"
  },
  {
    "id": "u4_z1_12",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上題庫",
    "difficulty": 2,
    "stem": "關於各種社會規範的敘述，下列哪一項「錯誤」？",
    "options": [
      "風俗習慣會受到自然環境與文化的影響",
      "參與宗教活動時，要遵守相關規定和禮儀",
      "道德是唯一具有強制力的社會規範",
      "立法機關可透過修訂法律來守護用路人權益"
    ],
    "answerHash": "43c1084c2ceece69",
    "explanation": "唯一具有強制力的社會規範是「法律」；道德主要是依靠良心與社會輿論約束。",
    "landmarkId": "lm_online_ritual"
  },
  {
    "id": "u4_z1_13",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上題庫",
    "difficulty": 2,
    "stem": "關於現代社會中各種社會規範的運作，下列哪一項敘述「正確」？",
    "options": [
      "社會規範會因為科技發展而完全失去約束力",
      "社會規範能幫助大家減少衝突、維持社會秩序",
      "只要不違法就一定合乎道德，不會受譴責",
      "參加宗教活動時，不需要遵守任何禮儀"
    ],
    "answerHash": "9d9f39034c0b6f66",
    "explanation": "科技只會改變活動形式，並不會讓社會規範失去約束力；社會規範共同維持著秩序與和諧。",
    "landmarkId": "lm_online_ritual"
  },
  {
    "id": "u4_z1_14",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上題庫",
    "difficulty": 2,
    "stem": "班上同學來自不同縣市與族群，過年祭祀儀式與圍爐菜餚各有差異。當生活習慣不同時，社會規範能發揮什麼作用？",
    "options": [
      "提供相處依據，減少衝突並維持秩序",
      "規定所有家庭只能採用同一種過年儀式",
      "要求少數族群完全放棄原有的傳統習俗",
      "單靠國家法律處罰生活習慣不同的人們"
    ],
    "answerHash": "c187129ffda0a828",
    "explanation": "尊重多元風俗習慣的同時，社會規範能提供共同相處的依據，減少衝突並維持社會秩序。",
    "landmarkId": "lm_online_ritual"
  },
  {
    "id": "u4_z1_17",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上課本 P.80",
    "difficulty": 2,
    "stem": "現代廟宇推動「減香、減金」與環保金爐，兼顧傳統敬神心意與空氣品質，這展現了傳統風俗信仰的哪種態度？",
    "options": [
      "隨時代與環境需求適度調整做法",
      "打算逐步廢除所有的傳統宗教信仰",
      "規定民眾今後不得再走進實體廟宇",
      "用電子遊戲完全取代傳統的祭祀禮儀"
    ],
    "answerHash": "230569cb3ddd512d",
    "explanation": "在保留敬意與文化核心的前提下，配合環保減碳調整儀式，能讓傳統信仰永續流傳。",
    "landmarkId": "lm_god_wall"
  },
  {
    "id": "u4_z1_18",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上課本 P.81",
    "difficulty": 2,
    "stem": "面對親友傳來的數位電子喜帖與線上婚禮直播連結，下列哪一種態度最符合現代社會的禮儀與規範？",
    "options": [
      "誠心回覆出席並送上祝福",
      "因為不是紙本就當作沒收到而忽略",
      "未經同意將私密婚禮連結轉發網友",
      "要求新人一定要補寄昂貴的紙本喜帖"
    ],
    "answerHash": "1157251d3f55dce9",
    "explanation": "形式雖然數位化，但親友邀請的誠意與祝福的心意不變，仍應遵守禮貌與隱私尊重。",
    "landmarkId": "lm_e_invite"
  },
  {
    "id": "u4_z1_19",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上課本 P.80-81",
    "difficulty": 3,
    "stem": "為什麼在現代法律已經很完善的情況下，社會依然需要「風俗習慣」與「宗教信仰」？",
    "options": [
      "凝聚認同、安定人心並彌補法律不足",
      "因為國家法律完全無法規範任何犯罪行為",
      "因為宗教信仰比國家法律更具強制處罰力",
      "因為風俗習慣每天都能對違規者強制罰款"
    ],
    "answerHash": "1cb0487678bc19ae",
    "explanation": "法律是最低限度的強制規範，而風俗與信仰能凝聚情感、撫慰人心與自律，兩者相輔相成。",
    "landmarkId": "lm_god_wall"
  },
  {
    "id": "u4_z1_20",
    "zoneId": "zone_4_1_customs",
    "source": "翰林六上課本 P.80-81",
    "difficulty": 1,
    "stem": "是非題：科技發展雖然讓「線上祭祖」、「電子喜帖」等新方式出現，但人們對祖先與親友的敬意與祝福本質並沒有改變。",
    "options": [
      "○ 正確",
      "✕ 錯誤"
    ],
    "answerHash": "15df30cd7b37f025",
    "explanation": "科技改變的是「進行方式」，背後感恩追思與傳遞祝福的文化精神依然延續。",
    "landmarkId": "lm_online_tomb"
  },
  {
    "id": "u4_z7_01",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "道德主要靠什麼力量維持？",
    "options": [
      "警察巡邏開罰單",
      "良知與自我約束",
      "神明降下懲罰",
      "他人強制要求"
    ],
    "answerHash": "218378455271df4f",
    "explanation": "道德靠內心的良知與自律，不需要外力強迫。",
    "landmarkId": "lm_white_line"
  },
  {
    "id": "u4_z7_02",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "停車時不壓白線、不擋住出入口，主要展現什麼？",
    "options": [
      "公德心",
      "運氣好",
      "車技高超",
      "怕被拍照"
    ],
    "answerHash": "ce4eb25df0ccbff9",
    "explanation": "不壓白線、不擋通道是體貼他人的公德心表現。",
    "landmarkId": "lm_white_line"
  },
  {
    "id": "u4_z7_03",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "沒有人看見時，仍把垃圾丟進垃圾桶，這是怎樣的行為？",
    "options": [
      "自律的道德行為",
      "純粹浪費時間",
      "怕被罰才不得不做",
      "和生活規範無關"
    ],
    "answerHash": "1ee5b1234c6fb4c1",
    "explanation": "沒人看見也守規矩，就是自律的道德行為。",
    "landmarkId": "lm_white_line"
  },
  {
    "id": "u4_z7_04",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 2,
    "stem": "違反道德規範時，通常會有什麼結果？",
    "options": [
      "立刻被警察拘留關押",
      "受輿論批評或良心不安",
      "收到法院強制罰鍰通知",
      "完全不會有任何心理壓力"
    ],
    "answerHash": "a5bb19ef80f544b6",
    "explanation": "道德沒有法律罰則，但會受到輿論批評，也會良心不安。",
    "landmarkId": "lm_white_line"
  },
  {
    "id": "u4_z7_05",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "排隊買東西時不插隊，屬於哪一種規範表現？",
    "options": [
      "道德與生活規範",
      "國家法律強制罰則",
      "傳統宗教祭祀儀式",
      "個人隨興生活喜好"
    ],
    "answerHash": "99fa91366a2fbbb5",
    "explanation": "不插隊是守秩序、尊重他人的道德與生活規範。",
    "landmarkId": "lm_white_line"
  },
  {
    "id": "u4_z7_06",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "是非題：道德完全不需要自律，只要怕被處罰就夠了。",
    "options": [
      "○ 正確",
      "✕ 錯誤"
    ],
    "answerHash": "23ca63cf37e1c084",
    "explanation": "道德的核心正是自律與良知，只怕處罰不算守道德。",
    "landmarkId": "lm_white_line"
  },
  {
    "id": "u4_z7_07",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "在公車上主動讓座給行動不便的長輩，主要屬於什麼？",
    "options": [
      "道德行為",
      "法律義務罰則",
      "商業行為",
      "運氣問題"
    ],
    "answerHash": "a079dabe01047f86",
    "explanation": "讓座是體貼他人的道德行為，展現公德心。",
    "landmarkId": "lm_white_line"
  },
  {
    "id": "u4_z7_08",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 2,
    "stem": "下列哪一種做法最能展現公德心？",
    "options": [
      "離開座位隨手帶走垃圾",
      "把機車停在人行道通道中央",
      "在安靜圖書館內高聲談笑",
      "排隊結帳時趁機偷偷插隊"
    ],
    "answerHash": "f75c7732ffa0c595",
    "explanation": "帶走垃圾、不影響他人，就是公德心的表現。",
    "landmarkId": "lm_white_line"
  },
  {
    "id": "u4_z7_09",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "法律是由誰依法制定並公布的？",
    "options": [
      "社區鄰居私下口頭約定",
      "政府與立法機關",
      "網路論壇投票表決結果",
      "民間團體自行公告實施"
    ],
    "answerHash": "18f6f2bb35daf36a",
    "explanation": "法律由政府依法制定，具有正式效力。",
    "landmarkId": "lm_crosswalk"
  },
  {
    "id": "u4_z7_10",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "法律和道德最大的不同是什麼？",
    "options": [
      "法律的歷史起源比道德更早",
      "法律具強制力，違者受罰",
      "道德的處罰金額比法律更高",
      "兩者違反後的處罰方式相同"
    ],
    "answerHash": "a3011688ce878281",
    "explanation": "法律具有強制力，違反會受到處罰；道德靠自律。",
    "landmarkId": "lm_crosswalk"
  },
  {
    "id": "u4_z7_11",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "駕駛行經斑馬線沒有禮讓行人，可能會怎樣？",
    "options": [
      "依法受罰",
      "得到獎勵",
      "完全沒事",
      "被稱讚"
    ],
    "answerHash": "33d4ed7480291535",
    "explanation": "未禮讓行人違反交通法規，會依法受罰。",
    "landmarkId": "lm_crosswalk"
  },
  {
    "id": "u4_z7_12",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "闖紅燈被警察開罰單，說明法律具有什麼特性？",
    "options": [
      "強制力",
      "娛樂性",
      "隨意性",
      "保密性"
    ],
    "answerHash": "673cefe27b34d10c",
    "explanation": "開罰單是法律強制力的展現，違反就要受處罰。",
    "landmarkId": "lm_crosswalk"
  },
  {
    "id": "u4_z7_13",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "是非題：只要沒被警察看到，違反法律也沒有關係。",
    "options": [
      "○ 正確",
      "✕ 錯誤"
    ],
    "answerHash": "d554a775a338aef7",
    "explanation": "法律不分有沒有被看到都要遵守，守法是公民責任。",
    "landmarkId": "lm_crosswalk"
  },
  {
    "id": "u4_z7_14",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "法律的主要目的之一是什麼？",
    "options": [
      "限制人民一切日常行動自由",
      "維持秩序與保障權益",
      "只用來保護特定身分的群體",
      "完全取代家庭倫理與道德"
    ],
    "answerHash": "3790d5bc377343f2",
    "explanation": "法律維持社會秩序，也保障每個人的權益。",
    "landmarkId": "lm_crosswalk"
  },
  {
    "id": "u4_z7_15",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 2,
    "stem": "下列哪一項屬於法律規範？",
    "options": [
      "禁止闖紅燈，違者受罰",
      "搭公車主動讓座給長輩",
      "遇見師長鄰居主動問好",
      "排隊領餐時禮讓身旁同學"
    ],
    "answerHash": "1a1d0f16ddf8fcb3",
    "explanation": "闖紅燈受罰是法律規定，具有強制力。",
    "landmarkId": "lm_crosswalk"
  },
  {
    "id": "u4_z7_16",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 2,
    "stem": "酒後駕車依法受到處罰，主要展現法律的什麼作用？",
    "options": [
      "以強制力守護用路人安全",
      "純粹為了增加政府罰款收入",
      "減少路上行人並加快車流速度",
      "用來完全取代校園品德教育"
    ],
    "answerHash": "12acadfa10673f4a",
    "explanation": "處罰酒駕是為了保護所有用路人的安全與權益。",
    "landmarkId": "lm_crosswalk"
  },
  {
    "id": "u4_z7_17",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "《兒童及少年福利與權益保障法》的主要目的是什麼？",
    "options": [
      "專門處罰犯錯的兒童與少年",
      "保障兒少權益與身心健康",
      "讓兒童及少年可以免去受教育",
      "規定兒少每日只能在家中活動"
    ],
    "answerHash": "3c28089a90a1feef",
    "explanation": "兒少權法保障兒少的權益，幫助他們健康成長。",
    "landmarkId": "lm_child_guard"
  },
  {
    "id": "u4_z7_18",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "下列哪一項是兒少權法對兒少的保護？",
    "options": [
      "可以被任意虐待",
      "免受虐待與剝削",
      "必須深夜外出",
      "不用受教育"
    ],
    "answerHash": "f5ec819151d38af7",
    "explanation": "兒少受法律保護，免受虐待、剝削與傷害。",
    "landmarkId": "lm_child_guard"
  },
  {
    "id": "u4_z7_19",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "兒少權法除了保護兒少，還有什麼內容？",
    "options": [
      "對兒少行為的保護限制",
      "完全不設任何行為規範限制",
      "鼓勵少年深夜外出增加見聞",
      "取消未成年人應享有的權益"
    ],
    "answerHash": "c1c15b0ffff95c68",
    "explanation": "兒少權法保護與限制並存，目的都是守護兒少。",
    "landmarkId": "lm_child_guard"
  },
  {
    "id": "u4_z7_20",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 2,
    "stem": "法律限制少年深夜出入特定場所，主要是為了什麼？",
    "options": [
      "故意限制青少年的交友自由",
      "維護兒少身心安全健康",
      "幫營業場所減少冷氣電費支出",
      "讓未成年人提早學習法律條文"
    ],
    "answerHash": "60b61adf98c3abcf",
    "explanation": "限制是為了保護兒少遠離危險環境，健康成長。",
    "landmarkId": "lm_child_guard"
  },
  {
    "id": "u4_z7_21",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "是非題：兒少權法只有優待和保護，完全沒有任何限制。",
    "options": [
      "○ 正確",
      "✕ 錯誤"
    ],
    "answerHash": "7374329803c3ff70",
    "explanation": "兒少權法同時有保護與行為限制，兩者都是為了兒少好。",
    "landmarkId": "lm_child_guard"
  },
  {
    "id": "u4_z7_22",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 2,
    "stem": "發現兒童受到虐待時，應該怎麼做？",
    "options": [
      "當作沒看見以免惹上麻煩",
      "通報相關單位協助保護",
      "直接衝上前用暴力教訓對方",
      "把影片傳到網路上讓大家公審"
    ],
    "answerHash": "ab420910960341ae",
    "explanation": "發現兒少受虐應通報相關單位，讓兒少得到保護。",
    "landmarkId": "lm_child_guard"
  },
  {
    "id": "u4_z7_23",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 2,
    "stem": "下列哪一項最符合兒少權法的精神？",
    "options": [
      "保護權益並引導正向行為",
      "讓兒童及少年完全不受任何規範",
      "剝奪兒少接受學校教育的權利",
      "讓未成年人提早承擔成人勞務"
    ],
    "answerHash": "d96f644f6b2f467c",
    "explanation": "保護權益加上正向引導，就是兒少權法的精神。",
    "landmarkId": "lm_child_guard"
  },
  {
    "id": "u4_z7_24",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "道德與法律有什麼相同點？",
    "options": [
      "皆有助維持秩序與保障權益",
      "兩者都必須靠警察開罰單來維持",
      "兩者都由個人私下隨意自行制定",
      "兩者皆只適用在學校校園範圍內"
    ],
    "answerHash": "ac18f523678448c6",
    "explanation": "道德與法律都能維持秩序、保障大家的權益。",
    "landmarkId": "lm_venn_plaza"
  },
  {
    "id": "u4_z7_25",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "道德與法律有什麼不同點？",
    "options": [
      "道德靠自律，法律具強制力",
      "道德具強制力，法律只靠自律",
      "兩者處罰方式與效果完全相同",
      "遵守道德後就可以不必遵守法律"
    ],
    "answerHash": "adb0cc10c5caabfd",
    "explanation": "道德靠良知自律，法律靠政府的強制力。",
    "landmarkId": "lm_venn_plaza"
  },
  {
    "id": "u4_z7_26",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 2,
    "stem": "「主動讓座」和「闖紅燈受罰」分別屬於什麼？",
    "options": [
      "道德、法律",
      "法律、道德",
      "都是法律",
      "都是道德"
    ],
    "answerHash": "e40ca0703051d057",
    "explanation": "讓座是道德行為，闖紅燈受罰是法律強制力。",
    "landmarkId": "lm_venn_plaza"
  },
  {
    "id": "u4_z7_27",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 2,
    "stem": "只怕罰單才守規矩，沒警察就亂停車，這個人缺少什麼？",
    "options": [
      "公德心與自我約束",
      "行車駕駛的停車技術",
      "對交通號誌的記憶力",
      "與警察溝通的表達能力"
    ],
    "answerHash": "f068f14f43907146",
    "explanation": "守規範不能只靠怕處罰，還需要公德心與自律。",
    "landmarkId": "lm_venn_plaza"
  },
  {
    "id": "u4_z7_28",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "最理想的公民行為是什麼？",
    "options": [
      "自律守道德也遵守法律",
      "只要不被開罰單即可隨意行事",
      "只守道德而不必理會法律規定",
      "只看心情決定是否要遵守規範"
    ],
    "answerHash": "1c5d1774452831cf",
    "explanation": "道德與法律互相配合，才是最理想的公民行為。",
    "landmarkId": "lm_venn_plaza"
  },
  {
    "id": "u4_z7_29",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 1,
    "stem": "是非題：有了法律之後，就完全不需要道德了。",
    "options": [
      "○ 正確",
      "✕ 錯誤"
    ],
    "answerHash": "d0f9c460fcb9cea9",
    "explanation": "法律與道德互相配合，道德的自律能補足法律管不到的地方。",
    "landmarkId": "lm_venn_plaza"
  },
  {
    "id": "u4_z7_30",
    "zoneId": "zone_4_2_law",
    "source": "翰林六上課本 P.82-85",
    "difficulty": 2,
    "stem": "小明停車壓到白線擋住通道，被提醒後立刻移車並道歉，這主要展現什麼？",
    "options": [
      "反省自律與公德心",
      "擔心車牌被路人拍照檢舉",
      "害怕鄰居立刻報警拖吊車輛",
      "為了展現高超的倒車技術"
    ],
    "answerHash": "45e1238c514b3cf2",
    "explanation": "知錯能改、體貼他人，就是自律與公德心的展現。",
    "landmarkId": "lm_venn_plaza"
  },
  {
      "id": "u4_z8_01",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 1,
      "stem": "憲法在我國法律體系中的地位是什麼？",
      "options": [
          "只是學校訂定的校規",
          "國家的根本大法",
          "地方政府發布的命令",
          "民間社團的章程"
      ],
      "answerHash": "b2d9bffb1adfc9bc",
      "explanation": "憲法是國家的根本大法，位階最高，其他法律都不能牴觸憲法。",
      "landmarkId": "lm_constitution_monument"
  },
  {
      "id": "u4_z8_02",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 1,
      "stem": "下列哪一項是憲法規定的內容？",
      "options": [
          "規定人民的權利與義務",
          "規定每家商店的售價",
          "規定學生的考試日期",
          "規定公車的班次時間"
      ],
      "answerHash": "34c1ff76f8d37c27",
      "explanation": "憲法主要規範人民的權利義務，以及政府的組織與權力運作。",
      "landmarkId": "lm_constitution_monument"
  },
  {
      "id": "u4_z8_03",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 2,
      "stem": "如果某條法律和憲法的規定互相衝突，應該如何處理？",
      "options": [
          "法律照樣有效",
          "看哪一個先公布",
          "該法律無效",
          "由人民投票決定"
      ],
      "answerHash": "89328090aba31b76",
      "explanation": "法律牴觸憲法者無效，這是憲法作為根本大法的最高性。",
      "landmarkId": "lm_constitution_monument"
  },
  {
      "id": "u4_z8_04",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 1,
      "stem": "憲法除了保障人民權利，還規範了什麼？",
      "options": [
          "每天天氣預報的發布方式",
          "商店商品廣告的播出內容",
          "學校營養午餐的菜單安排",
          "政府組織與權力如何運作"
      ],
      "answerHash": "896e5ef1abd7a73a",
      "explanation": "憲法同時規範政府的組織、權力分配與運作方式。",
      "landmarkId": "lm_constitution_monument"
  },
  {
      "id": "u4_z8_05",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 1,
      "stem": "是非題：憲法是所有法律的基礎，任何法律都不能違反憲法。",
      "options": [
          "○ 正確",
          "✕ 錯誤"
      ],
      "answerHash": "234f6db920a48ce3",
      "explanation": "憲法是根本大法，法律牴觸憲法者無效。",
      "landmarkId": "lm_constitution_monument"
  },
  {
      "id": "u4_z8_06",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 2,
      "stem": "人民的權利受到政府不當侵害時，憲法扮演什麼角色？",
      "options": [
          "憲法完全幫不上任何忙",
          "保障人民的基本權利",
          "只保護政府官員的權利",
          "規定人民必須無條件服從"
      ],
      "answerHash": "410e58f5649f632b",
      "explanation": "憲法保障人民的基本權利，是人民對抗不當侵害的依據。",
      "landmarkId": "lm_constitution_monument"
  },
  {
      "id": "u4_z8_07",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 2,
      "stem": "下列哪一種情況最能展現憲法保障人權的功能？",
      "options": [
          "法院依法保障被告的權利",
          "商店自由決定商品價格",
          "學校安排運動會的賽程",
          "里長規劃社區的活動"
      ],
      "answerHash": "b1d29dadd5ba5458",
      "explanation": "司法審判依法保障人民權利，是憲法人權保障的展現。",
      "landmarkId": "lm_constitution_monument"
  },
  {
      "id": "u4_z8_08",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 3,
      "stem": "憲法規定政府的組織，主要是為了什麼？",
      "options": [
          "讓官員可以隨意決定事情",
          "讓政府完全不用遵守法律",
          "讓政府權力有依據並受限制",
          "讓人民不能監督政府施政"
      ],
      "answerHash": "3b03c9f6629c2691",
      "explanation": "憲法讓政府權力有法源依據，也限制權力避免濫用。",
      "landmarkId": "lm_constitution_monument"
  },
  {
      "id": "u4_z8_09",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 1,
      "stem": "憲法所說的「法律之前人人平等」是什麼意思？",
      "options": [
          "每個人的外表都要一模一樣",
          "有錢的人可以享有優先權",
          "政府官員可以不必遵守法律",
          "不分身分都受法律平等保護"
      ],
      "answerHash": "2df6c1ad65b2a052",
      "explanation": "平等權指不分性別、宗教、族群等身分，都受法律平等保護。",
      "landmarkId": "lm_accessible_campus"
  },
  {
      "id": "u4_z8_10",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 1,
      "stem": "學校設置無障礙坡道和電梯，主要是為了落實哪一種權利？",
      "options": [
          "參政權",
          "平等權",
          "財產權",
          "信仰自由"
      ],
      "answerHash": "9ecb3b7935e6e795",
      "explanation": "無障礙設施讓身心障礙者也能平等使用校園，落實平等權。",
      "landmarkId": "lm_accessible_campus"
  },
  {
      "id": "u4_z8_11",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 2,
      "stem": "政府為新住民學生提供華語補救教學，這屬於哪一種做法？",
      "options": [
          "提供機會讓每個人都能學習",
          "只幫助特定族群並不公平",
          "浪費教育資源的錯誤做法",
          "強迫新住民放棄自己文化"
      ],
      "answerHash": "a07b36c606fecec1",
      "explanation": "依需求給予協助，讓每個人都有平等的學習機會，正是平等權的精神。",
      "landmarkId": "lm_accessible_campus"
  },
  {
      "id": "u4_z8_12",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 2,
      "stem": "下列哪一種做法最符合平等權的精神？",
      "options": [
          "依成績高低決定誰能用圖書館",
          "只讓男生參加學校體育比賽",
          "校園設施考量不同學生的需求",
          "依家庭收入高低分配座位"
      ],
      "answerHash": "7787eb165df30696",
      "explanation": "考量不同學生的需求設計設施，讓人人都能參與，符合平等權。",
      "landmarkId": "lm_accessible_campus"
  },
  {
      "id": "u4_z8_13",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 2,
      "stem": "是非題：平等權的意思是每個人得到的東西都要完全一樣多。",
      "options": [
          "○ 正確",
          "✕ 錯誤"
      ],
      "answerHash": "e79081563123f1cc",
      "explanation": "平等是權利與機會的平等，會依需求給予協助，不是齊頭式一樣多。",
      "landmarkId": "lm_accessible_campus"
  },
  {
      "id": "u4_z8_14",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 2,
      "stem": "為什麼法律要特別保障身心障礙者的權益？",
      "options": [
          "因為他們的人數比較眾多",
          "為了讓他們享有特別權利",
          "只是因為法律這樣規定而已",
          "讓他們也能平等參與社會"
      ],
      "answerHash": "3e7dd40609c889ac",
      "explanation": "特別保障是為了消除障礙，讓身心障礙者也能平等參與社會生活。",
      "landmarkId": "lm_accessible_campus"
  },
  {
      "id": "u4_z8_15",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 3,
      "stem": "下列哪一個例子不符合平等權？",
      "options": [
          "公車設置低地板方便乘客上下車",
          "依性別決定能不能參加社團",
          "考試提供大字體試卷給弱視學生",
          "圖書館設置無障礙專用座位"
      ],
      "answerHash": "80699a47834e8773",
      "explanation": "以性別限制參加社團的資格，是不合理的差別待遇，違反平等權。",
      "landmarkId": "lm_accessible_campus"
  },
  {
      "id": "u4_z8_16",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 1,
      "stem": "憲法保障人民有言論自由，下列哪一種行為符合言論自由？",
      "options": [
          "在網路上散布未查證的謠言",
          "辱罵同學並公布他的個人資料",
          "公開表達對公共政策的看法",
          "造謠中傷競選的候選人"
      ],
      "answerHash": "dbbeccad05ca2e29",
      "explanation": "對公共事務表達意見受言論自由保障；造謠與辱罵則超出界線。",
      "landmarkId": "lm_freedom_plaza"
  },
  {
      "id": "u4_z8_17",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 1,
      "stem": "言論自由的界線是什麼？",
      "options": [
          "不能侵犯他人權利與公益",
          "想說什麼都可以完全沒限制",
          "只能說好聽的話不能批評",
          "完全不能批評政府的政策"
      ],
      "answerHash": "2001ae3a963d04ee",
      "explanation": "行使言論自由不得侵害他人權利，也不得違背公共利益。",
      "landmarkId": "lm_freedom_plaza"
  },
  {
      "id": "u4_z8_18",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 2,
      "stem": "小華在社群網站轉傳未經查證的消息，造成同學被誤會，這違反了什麼原則？",
      "options": [
          "言論自由不受任何限制的原則",
          "在網路上發言完全不用負責",
          "轉傳消息就是幫助大家了解",
          "行使自由不得侵害他人權利"
      ],
      "answerHash": "9ea86c88ab97dab1",
      "explanation": "轉傳未查證消息侵害他人名譽，超出了言論自由的界線。",
      "landmarkId": "lm_freedom_plaza"
  },
  {
      "id": "u4_z8_19",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 2,
      "stem": "憲法保障宗教信仰自由，下列哪一種說法正確？",
      "options": [
          "政府可以規定大家信同一種宗教",
          "人民可自由選擇信仰或不信仰",
          "信仰宗教的人可以不遵守法律",
          "學校必須舉辦宗教儀式活動"
      ],
      "answerHash": "7885b9519c60abb4",
      "explanation": "人民有選擇宗教信仰或不信仰的自由，政府不得強迫。",
      "landmarkId": "lm_freedom_plaza"
  },
  {
      "id": "u4_z8_20",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 1,
      "stem": "是非題：有了言論自由，就可以隨意造謠中傷別人。",
      "options": [
          "○ 正確",
          "✕ 錯誤"
      ],
      "answerHash": "c5381ec45798c833",
      "explanation": "造謠中傷侵害他人名譽，超出了言論自由的保障範圍。",
      "landmarkId": "lm_freedom_plaza"
  },
  {
      "id": "u4_z8_21",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 2,
      "stem": "下列哪一種行為超出了自由權的保障範圍？",
      "options": [
          "參加和平遊行表達自己的訴求",
          "在圖書館裡安靜地閱讀書籍",
          "散布假消息製造社會恐慌",
          "選擇自己喜歡的宗教來信仰"
      ],
      "answerHash": "4f8d8bbfb7181b4b",
      "explanation": "散布假消息製造恐慌侵害公益，不受自由權保障。",
      "landmarkId": "lm_freedom_plaza"
  },
  {
      "id": "u4_z8_22",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 3,
      "stem": "為什麼自由權需要有界線？",
      "options": [
          "避免侵害他人權利與公共利益",
          "為了限制人民的思想與想法",
          "讓政府管理人民更加方便",
          "因為自由一定會造成混亂"
      ],
      "answerHash": "5e141d928a8fc1d4",
      "explanation": "自由以不侵害他人權利與公共利益為界線，才能讓大家都享有自由。",
      "landmarkId": "lm_freedom_plaza"
  },
  {
      "id": "u4_z8_23",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 2,
      "stem": "人民集會遊行表達訴求時，應該注意什麼？",
      "options": [
          "可以任意阻擋救護車的通行",
          "不需要申請就可以封鎖道路",
          "可以破壞公物來表達不滿",
          "遵守法律並維護公共秩序"
      ],
      "answerHash": "8a7f8f1fa44a22d4",
      "explanation": "集會遊行受憲法保障，但須遵守法律並維護公共秩序。",
      "landmarkId": "lm_freedom_plaza"
  },
  {
      "id": "u4_z8_24",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 1,
      "stem": "下列哪一項屬於憲法保障的參政權？",
      "options": [
          "自由選擇自己職業",
          "投票選舉民意代表",
          "自由信仰宗教的權利",
          "自由表達言論的權利"
      ],
      "answerHash": "b8a701df3a6c9a06",
      "explanation": "投票選舉民意代表是參政權；其餘屬於自由權。",
      "landmarkId": "lm_voting_plaza"
  },
  {
      "id": "u4_z8_25",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 1,
      "stem": "人民對不適任的民意代表，可以行使哪一種權利？",
      "options": [
          "創制權",
          "複決權",
          "罷免權",
          "應考試權"
      ],
      "answerHash": "90f101a1a10d6e66",
      "explanation": "罷免權是人民投票免除不適任民意代表職務的參政權。",
      "landmarkId": "lm_voting_plaza"
  },
  {
      "id": "u4_z8_26",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 2,
      "stem": "人民提出法律案或政策，交由全民投票決定，屬於哪一種權利？",
      "options": [
          "創制權",
          "選舉權",
          "罷免權",
          "服公職權"
      ],
      "answerHash": "bf8f3c2b4c4cd12f",
      "explanation": "創制權是人民主動提出法案或政策並投票決定的參政權。",
      "landmarkId": "lm_voting_plaza"
  },
  {
      "id": "u4_z8_27",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 2,
      "stem": "對於立法院通過的法律，人民可以透過投票決定是否接受，這是？",
      "options": [
          "選舉權",
          "罷免權",
          "創制權",
          "複決權"
      ],
      "answerHash": "a3f4c53434c4f3a8",
      "explanation": "複決權是人民對已通過的法案投票表示接受與否的參政權。",
      "landmarkId": "lm_voting_plaza"
  },
  {
      "id": "u4_z8_28",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 1,
      "stem": "是非題：參加國家考試、擔任公職，也是參政權的一種。",
      "options": [
          "○ 正確",
          "✕ 錯誤"
      ],
      "answerHash": "a1252fa4806a973f",
      "explanation": "應考試、服公職與選舉、罷免、創制、複決同屬參政權。",
      "landmarkId": "lm_voting_plaza"
  },
  {
      "id": "u4_z8_29",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 2,
      "stem": "選舉時，下列哪一種行為是違法的？",
      "options": [
          "仔細比較候選人的政見內容",
          "收受金錢把票投給特定人",
          "準時前往投票所進行投票",
          "圈選自己支持的候選人姓名"
      ],
      "answerHash": "e611ce0391ab5f27",
      "explanation": "收受金錢投票是賄選，破壞選舉公平，依法受罰。",
      "landmarkId": "lm_voting_plaza"
  },
  {
      "id": "u4_z8_30",
      "zoneId": "zone_4_3_constitution",
      "source": "翰林六上課本 P.86-89",
      "difficulty": 3,
      "stem": "為什麼賄選會破壞民主政治？",
      "options": [
          "因為競選需要花很多的錢",
          "因為候選人跑行程太累了",
          "讓選舉結果不公平、扭曲民意",
          "因為投票的時間拖得太長"
      ],
      "answerHash": "d4a4a57deebc85a3",
      "explanation": "賄選讓選舉結果取決於金錢而非民意，破壞民主的公平性。",
      "landmarkId": "lm_voting_plaza"
  },
  {
    "id": "u4_z9_01",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 1,
    "stem": "國民的三大義務包括哪三項？",
    "options": [
      "受國民教育、服兵役、納稅",
      "投票選舉、繳交稅金、當志工",
      "上學讀書、買保險、捐款行善",
      "服兵役、投票選舉、購買房屋"
    ],
    "answerHash": "19658555dcf31caf",
    "explanation": "國民三大義務是受國民教育、服兵役與納稅。",
    "landmarkId": "lm_national_education"
  },
  {
    "id": "u4_z9_02",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 1,
    "stem": "受國民教育在憲法中的性質是什麼？",
    "options": [
      "只是權利可以放棄",
      "既是權利也是義務",
      "只是義務沒有權利",
      "只是學校的校規"
    ],
    "answerHash": "fc42d3fdd2b0905b",
    "explanation": "受國民教育既是人民的權利，也是應盡的義務。",
    "landmarkId": "lm_national_education"
  },
  {
    "id": "u4_z9_03",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 1,
    "stem": "我國實施幾年的國民基本教育？",
    "options": [
      "六年",
      "九年",
      "十二年",
      "十六年"
    ],
    "answerHash": "b63590435fa290a7",
    "explanation": "我國實施十二年國民基本教育。",
    "landmarkId": "lm_national_education"
  },
  {
    "id": "u4_z9_04",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 2,
    "stem": "幾歲到幾歲的孩子應入學接受國民教育？",
    "options": [
      "3～6歲",
      "7～12歲",
      "16～18歲",
      "6～15歲"
    ],
    "answerHash": "57d44a1f9fff88ab",
    "explanation": "6～15 歲的孩子應入學接受國民教育。",
    "landmarkId": "lm_national_education"
  },
  {
    "id": "u4_z9_05",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 1,
    "stem": "是非題：受國民教育只是權利，學生可以完全不去上學也不用負責。",
    "options": [
      "○ 正確",
      "✕ 錯誤"
    ],
    "answerHash": "6556292405393c20",
    "explanation": "受教也是義務，無故缺課經勸導未改善，家長可能被罰款。",
    "landmarkId": "lm_national_education"
  },
  {
    "id": "u4_z9_06",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 2,
    "stem": "孩子無故缺課，經勸導仍未改善，家長可能面臨什麼結果？",
    "options": [
      "可能被罰款",
      "一定會被關進監獄",
      "孩子立刻被退學處分",
      "家長要去學校當志工"
    ],
    "answerHash": "64205c9a7b07a53b",
    "explanation": "無故缺課經勸導未改善，家長可能被罰款。",
    "landmarkId": "lm_national_education"
  },
  {
    "id": "u4_z9_07",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 2,
    "stem": "小安覺得上學很累，想長期請假在家打電動。下列哪個想法正確？",
    "options": [
      "不想上學就可以永遠不去",
      "受教也是義務，應按時上學",
      "只要家長同意就可長期不上學",
      "上學只是權利，想去才去"
    ],
    "answerHash": "08307cc659f092b7",
    "explanation": "受國民教育是義務，應該按時上學學習。",
    "landmarkId": "lm_national_education"
  },
  {
    "id": "u4_z9_08",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 3,
    "stem": "為什麼受國民教育被規定為「義務」，而不只是權利？",
    "options": [
      "讓學校每天都有學生可以管理",
      "讓家長可以安心去上班賺錢",
      "讓孩子學到基本知識與能力",
      "讓政府可以收取更多學費收入"
    ],
    "answerHash": "86412e39b8995351",
    "explanation": "規定為義務，是為了讓每個孩子都學到基本知識與能力。",
    "landmarkId": "lm_national_education"
  },
  {
    "id": "u4_z9_09",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 1,
    "stem": "服兵役的主要目的是什麼？",
    "options": [
      "讓年輕人有工作可以賺錢",
      "學習開車與修理機器技術",
      "參加比賽爭取運動獎牌榮譽",
      "保家衛國、守護國家安全"
    ],
    "answerHash": "9c7fb3e797d9aa75",
    "explanation": "服兵役是為了保家衛國、守護國家安全。",
    "landmarkId": "lm_military_guard"
  },
  {
    "id": "u4_z9_10",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 1,
    "stem": "我國男性滿幾歲依法要服兵役？",
    "options": [
      "15歲",
      "18歲",
      "16歲",
      "20歲"
    ],
    "answerHash": "a8eb11c1d2a80163",
    "explanation": "男性滿 18 歲依法服兵役。",
    "landmarkId": "lm_military_guard"
  },
  {
    "id": "u4_z9_11",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 2,
    "stem": "關於女性服兵役，下列敘述何者正確？",
    "options": [
      "可依意願報名志願役",
      "完全不能參加任何軍隊",
      "滿18歲一律依法服役",
      "只能擔任文書行政工作"
    ],
    "answerHash": "2714837ca21da36c",
    "explanation": "女性可以依自己的意願報名志願役。",
    "landmarkId": "lm_military_guard"
  },
  {
    "id": "u4_z9_12",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 2,
    "stem": "是非題：服兵役是國民保家衛國的義務，男性滿18歲依法服役。",
    "options": [
      "○ 正確",
      "✕ 錯誤"
    ],
    "answerHash": "9659def8e26e49c9",
    "explanation": "服兵役是國民義務，男性滿 18 歲依法服役。",
    "landmarkId": "lm_military_guard"
  },
  {
    "id": "u4_z9_13",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 2,
    "stem": "阿哲滿18歲收到兵役通知，他應該怎麼做？",
    "options": [
      "躲起來不要讓任何人找到",
      "請朋友代替自己去報到",
      "依法報到接受兵役訓練",
      "直接把通知單丟進垃圾桶"
    ],
    "answerHash": "8d2d5b1b3b71fc2f",
    "explanation": "收到兵役通知應依法報到，接受兵役訓練。",
    "landmarkId": "lm_military_guard"
  },
  {
    "id": "u4_z9_14",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 1,
    "stem": "下列哪一項屬於國軍守護國家的工作？",
    "options": [
      "制定學校的考試題目",
      "守護領土與人民安全",
      "決定商店商品的售價",
      "安排公車的行駛班次"
    ],
    "answerHash": "e2e78099be02adaa",
    "explanation": "國軍的工作是守護領土與人民安全。",
    "landmarkId": "lm_military_guard"
  },
  {
    "id": "u4_z9_15",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 3,
    "stem": "如果國民都不願服兵役，國家可能面臨什麼問題？",
    "options": [
      "學校的學生人數會變得太少",
      "商店的商品價格會一直上漲",
      "公園的遊樂設施會沒人維修",
      "國防不足，國家安全受威脅"
    ],
    "answerHash": "c7d5c03df612f6cc",
    "explanation": "沒人服役會使國防力量不足，國家安全受到威脅。",
    "landmarkId": "lm_military_guard"
  },
  {
    "id": "u4_z9_16",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 1,
    "stem": "統一發票的主要功能是什麼？",
    "options": [
      "消費與繳稅的憑證",
      "商店打折的優惠券",
      "抽獎活動的參加卡",
      "停車場的停車票根"
    ],
    "answerHash": "f636930e1fa47387",
    "explanation": "統一發票是消費與繳稅的憑證。",
    "landmarkId": "lm_invoice_station"
  },
  {
    "id": "u4_z9_17",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 1,
    "stem": "買東西結帳時，消費者應該怎麼做？",
    "options": [
      "只拿商品不用任何憑證",
      "要求商家不要開立發票",
      "向商家索取統一發票",
      "把發票留在櫃檯不帶走"
    ],
    "answerHash": "eb1d62b95ae67df0",
    "explanation": "消費時應向商家索取統一發票。",
    "landmarkId": "lm_invoice_station"
  },
  {
    "id": "u4_z9_18",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 2,
    "stem": "哪些人需要依法納稅？",
    "options": [
      "只有開店的商家要納稅",
      "國民與商家都要納稅",
      "只有上班族才需要納稅",
      "只有有錢人才需要納稅"
    ],
    "answerHash": "16beaf9d02ae65bb",
    "explanation": "納稅是國民與商家共同的義務。",
    "landmarkId": "lm_invoice_station"
  },
  {
    "id": "u4_z9_19",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 1,
    "stem": "是非題：商家賣東西不開發票、逃漏稅，是合法的省錢方法。",
    "options": [
      "○ 正確",
      "✕ 錯誤"
    ],
    "answerHash": "05b21ac921b16dbe",
    "explanation": "漏開發票、逃漏稅是違法行為，不是合法省錢方法。",
    "landmarkId": "lm_invoice_station"
  },
  {
    "id": "u4_z9_20",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 2,
    "stem": "媽媽買晚餐時，店員說「不開發票可以便宜一點」，媽媽應該怎麼做？",
    "options": [
      "答應不開發票省一點錢",
      "以後都只來這家店消費",
      "堅持索取統一發票",
      "把這件事當作沒發生過"
    ],
    "answerHash": "5cdf5a1c984a4cfd",
    "explanation": "不開發票可能幫助商家逃漏稅，應堅持索取發票。",
    "landmarkId": "lm_invoice_station"
  },
  {
    "id": "u4_z9_21",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 2,
    "stem": "商家誠實開立發票，對社會有什麼幫助？",
    "options": [
      "幫助政府依法收稅",
      "商店的生意會立刻變得更好",
      "商品價格會自動變得更便宜",
      "顧客會因此買更多的東西"
    ],
    "answerHash": "89955ff44e5cb839",
    "explanation": "誠實開立發票能幫助政府掌握交易、依法收稅。",
    "landmarkId": "lm_invoice_station"
  },
  {
    "id": "u4_z9_22",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 3,
    "stem": "如果許多商家都逃漏稅，最可能造成什麼影響？",
    "options": [
      "學校的考試題目變簡單",
      "道路上的車輛會變少",
      "天氣會變得比較涼爽",
      "公共建設經費不足"
    ],
    "answerHash": "9eda5afdbf3289d4",
    "explanation": "逃漏稅會讓公共建設經費不足，影響大家的生活。",
    "landmarkId": "lm_invoice_station"
  },
  {
    "id": "u4_z9_23",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 2,
    "stem": "下列哪一種行為屬於「納稅」義務的實踐？",
    "options": [
      "每天準時到學校上課學習",
      "滿18歲依法報到服兵役",
      "投票選出心目中的候選人",
      "商家依法申報繳交稅金"
    ],
    "answerHash": "a4f89ebd711a2f32",
    "explanation": "依法申報並繳交稅金，就是實踐納稅義務。",
    "landmarkId": "lm_invoice_station"
  },
  {
    "id": "u4_z9_24",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 1,
    "stem": "政府收到的稅金主要用在哪裡？",
    "options": [
      "分給官員當個人獎金",
      "公共建設與公共服務",
      "存在銀行永遠不使用",
      "拿去買禮物送給商家"
    ],
    "answerHash": "0aa8be8313642f3b",
    "explanation": "稅金主要用於公共建設與公共服務。",
    "landmarkId": "lm_public_works"
  },
  {
    "id": "u4_z9_25",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 1,
    "stem": "下列哪一項是稅金建設的公共設施？",
    "options": [
      "私人的豪華別墅",
      "商店裡的商品貨架",
      "學校、公園與路燈",
      "個人家中的電視機"
    ],
    "answerHash": "45ea0e520ba8f3e4",
    "explanation": "學校、公園、路燈都是稅金建設的公共設施。",
    "landmarkId": "lm_public_works"
  },
  {
    "id": "u4_z9_26",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 2,
    "stem": "是非題：我們每天走的馬路、用的路燈和搭的公車，許多都是稅金建設的成果。",
    "options": [
      "○ 正確",
      "✕ 錯誤"
    ],
    "answerHash": "9573c8e3d40eeaee",
    "explanation": "馬路、路燈、大眾運輸多是稅金建設的成果。",
    "landmarkId": "lm_public_works"
  },
  {
    "id": "u4_z9_27",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 2,
    "stem": "「取之於民、用之於民」是什麼意思？",
    "options": [
      "稅金來自人民、用於人民",
      "向人民借錢之後不用歸還",
      "人民的東西都可以隨便拿取",
      "政府的錢只能用在官員身上"
    ],
    "answerHash": "f0f784115357c750",
    "explanation": "稅金取之於民，也用在人民的公共建設上。",
    "landmarkId": "lm_public_works"
  },
  {
    "id": "u4_z9_28",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 2,
    "stem": "小華抱怨「為什麼要繳稅？」下列哪個回答最恰當？",
    "options": [
      "繳稅只是為了讓政府有錢花",
      "不繳稅也不會有任何影響",
      "只有大人需要煩惱這件事",
      "稅金會變成公共建設"
    ],
    "answerHash": "ab5294969801c93f",
    "explanation": "稅金會轉化為學校、公園、醫療等公共建設。",
    "landmarkId": "lm_public_works"
  },
  {
    "id": "u4_z9_29",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 2,
    "stem": "權利與義務的關係，下列敘述何者正確？",
    "options": [
      "只有權利，完全不需要盡義務",
      "享受建設也要盡義務",
      "盡了義務，就不能再享有權利",
      "義務是別人的事，與我無關"
    ],
    "answerHash": "1b8bd324f0088dbb",
    "explanation": "享受公共建設的權利，也要盡國民的義務。",
    "landmarkId": "lm_public_works"
  },
  {
    "id": "u4_z9_30",
    "zoneId": "zone_4_4_tax",
    "source": "翰林六上課本 P.90-91",
    "difficulty": 3,
    "stem": "阿明享受免費的公園與圖書館，卻說「納稅是別人的事」。他的想法有什麼問題？",
    "options": [
      "公園和圖書館本來就不該免費",
      "納稅應該只由商家來負責",
      "只享受權利卻不願盡義務",
      "義務只要盡一次就足夠了"
    ],
    "answerHash": "a0854cead18888d4",
    "explanation": "權利與義務相對，只享受建設卻不盡義務是不對的。",
    "landmarkId": "lm_public_works"
  },
  {
      "id": "u4_z10_01",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 1,
      "stem": "我國中央政府的五院是哪五院？",
      "options": [
          "行政、立法、監察、國防、教育",
          "行政、立法、司法、考試、監察",
          "立法、司法、考試、財政、交通",
          "行政、司法、監察、衛生、勞工"
      ],
      "answerHash": "1c53b011a1b8ce63",
      "explanation": "五院是行政、立法、司法、考試、監察，分工合作治理國家。",
      "landmarkId": "lm_five_branches"
  },
  {
      "id": "u4_z10_02",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 1,
      "stem": "行政院的主要工作是什麼？",
      "options": [
          "審判人民之間的各種案件",
          "制定國家的法律與法規",
          "執行法律、推動政務",
          "監察全國公務人員"
      ],
      "answerHash": "993e4078d1ad3c24",
      "explanation": "行政院負責執行法律、推動各項政務。",
      "landmarkId": "lm_five_branches"
  },
  {
      "id": "u4_z10_03",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 1,
      "stem": "立法院的主要工作是什麼？",
      "options": [
          "制定法律、審查預算",
          "指揮軍隊進行作戰訓練",
          "舉辦國家考試與檢定",
          "審理刑事與民事案件"
      ],
      "answerHash": "e261aa88ca71ba51",
      "explanation": "立法院負責制定法律、審查政府預算。",
      "landmarkId": "lm_five_branches"
  },
  {
      "id": "u4_z10_04",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 2,
      "stem": "司法院的主要工作是什麼？",
      "options": [
          "編列政府的年度預算",
          "辦理公務人員的考試",
          "監督地方議會的運作",
          "審判案件、解釋憲法"
      ],
      "answerHash": "77e5916a7e54a912",
      "explanation": "司法院負責審判案件，並解釋憲法與法令。",
      "landmarkId": "lm_five_branches"
  },
  {
      "id": "u4_z10_05",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 1,
      "stem": "是非題：行人穿越馬路時，汽機車應該禮讓行人先通過。",
      "options": [
          "○ 正確",
          "✕ 錯誤"
      ],
      "answerHash": "e00f2944a487252f",
      "explanation": "汽機車行經行人穿越道應禮讓行人，維護行人路權。",
      "landmarkId": "lm_pedestrian_street"
  },
  {
      "id": "u4_z10_06",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 2,
      "stem": "考試院負責哪一項工作？",
      "options": [
          "管理全國警察與治安維護",
          "國家考試與公務人員銓敘",
          "制定全國交通法規與規則",
          "審查政府的年度總預算案"
      ],
      "answerHash": "f66f7699b5e174da",
      "explanation": "考試院辦理國家考試，並負責公務人員的銓敘。",
      "landmarkId": "lm_five_branches"
  },
  {
      "id": "u4_z10_07",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 2,
      "stem": "監察院的主要工作是什麼？",
      "options": [
          "推動外交與國際事務交流",
          "管理全國的國家公園事務",
          "監察公務人員、彈劾糾正",
          "舉辦全國選舉與投票活動"
      ],
      "answerHash": "b190b7e20a34ce39",
      "explanation": "監察院監察公務人員，依法彈劾、糾正不法失職。",
      "landmarkId": "lm_five_branches"
  },
  {
      "id": "u4_z10_08",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 1,
      "stem": "設置行人優先區的主要用意是什麼？",
      "options": [
          "讓行人安心走、車輛減速禮讓",
          "讓汽車在市區道路開得更快",
          "增加路邊停車格與機車格數量",
          "讓商家在路邊擺攤做生意賺錢"
      ],
      "answerHash": "649b4095b73ced3a",
      "explanation": "行人優先區讓行人安心行走，車輛必須減速禮讓。",
      "landmarkId": "lm_pedestrian_street"
  },
  {
      "id": "u4_z10_09",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 2,
      "stem": "人民選出總統與民意代表，展現了哪一種權利？",
      "options": [
          "財產權",
          "自由權",
          "平等權",
          "參政權"
      ],
      "answerHash": "25ca6e3e332cb8ad",
      "explanation": "選舉總統與民意代表，是人民行使參政權的表現。",
      "landmarkId": "lm_civic_proposal_plaza"
  },
  {
      "id": "u4_z10_10",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 2,
      "stem": "駕駛不禮讓行人，可能會有什麼結果？",
      "options": [
          "得到政府的獎勵與公開表揚",
          "依法受罰，法院也可審判",
          "完全不會受到任何處罰影響",
          "獲得免費停車證與加油優惠"
      ],
      "answerHash": "3e669b5710a00b46",
      "explanation": "不禮讓行人依法受罰，肇事時法院會依法審判。",
      "landmarkId": "lm_pedestrian_street"
  },
  {
      "id": "u4_z10_11",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 1,
      "stem": "下列哪一項是公民表達意見的方式？",
      "options": [
          "隨意破壞公共設施與公物",
          "散布不實謠言攻擊他人",
          "集會遊行、向民代反映",
          "拒絕繳納稅金與規費"
      ],
      "answerHash": "a8f9c8797042ef44",
      "explanation": "公民可透過集會遊行、向民意代表反映來表達意見。",
      "landmarkId": "lm_civic_proposal_plaza"
  },
  {
      "id": "u4_z10_12",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 1,
      "stem": "是非題：騎腳踏車酒駕不算違法，因為腳踏車不是汽車。",
      "options": [
          "○ 正確",
          "✕ 錯誤"
      ],
      "answerHash": "248159f0aa09cb20",
      "explanation": "腳踏車屬於慢車，酒駕同樣違法受罰。",
      "landmarkId": "lm_drunk_driving_plaza"
  },
  {
      "id": "u4_z10_13",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 2,
      "stem": "汽車酒駕的最高罰鍰是多少？",
      "options": [
          "新臺幣 15 萬元",
          "新臺幣 10 萬元",
          "新臺幣 12 萬元",
          "新臺幣 18 萬元"
      ],
      "answerHash": "acd14bd30d73d7a5",
      "explanation": "汽車酒駕最高可罰新臺幣 15 萬元。",
      "landmarkId": "lm_drunk_driving_plaza"
  },
  {
      "id": "u4_z10_14",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 2,
      "stem": "拒絕接受酒測，罰鍰是多少？",
      "options": [
          "新臺幣 6 萬元",
          "新臺幣 9 萬元",
          "新臺幣 12 萬元",
          "新臺幣 18 萬元"
      ],
      "answerHash": "d822fd05c6fc3108",
      "explanation": "拒絕酒測直接罰新臺幣 18 萬元，並吊銷駕照。",
      "landmarkId": "lm_drunk_driving_plaza"
  },
  {
      "id": "u4_z10_15",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 3,
      "stem": "中央與地方在維護行人安全上的分工，下列何者正確？",
      "options": [
          "地方自己訂全國法律，中央只負責鋪人行道",
          "中央訂法編預算，地方設人行道與優先區",
          "中央與地方都不需要負責行人安全",
          "法院負責鋪設人行道與行人優先區"
      ],
      "answerHash": "877481a2094ea867",
      "explanation": "中央訂法律、編預算，地方設置人行道與行人優先區，法院依法審判。",
      "landmarkId": "lm_pedestrian_street"
  },
  {
      "id": "u4_z10_16",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 2,
      "stem": "公共政策網路參與平臺的主要用途是什麼？",
      "options": [
          "購買演唱會門票、球賽票與周邊商品",
          "查詢天氣預報與即時交通路況資訊",
          "讓民眾上網提案、參與政策討論",
          "繳納水電費用與申辦各種證件"
      ],
      "answerHash": "7e5e5f60befaacc6",
      "explanation": "公共政策網路參與平臺讓民眾上網提出政策建議、參與討論。",
      "landmarkId": "lm_civic_proposal_plaza"
  },
  {
      "id": "u4_z10_17",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 2,
      "stem": "地方議會的主要工作是什麼？",
      "options": [
          "審查地方預算、監督政府",
          "審判刑事與民事的各種案件",
          "舉辦國家考試與檢定",
          "指揮國軍進行作戰訓練"
      ],
      "answerHash": "a12416bdb8931ecc",
      "explanation": "地方議會審查地方預算，並監督地方政府施政。",
      "landmarkId": "lm_five_branches"
  },
  {
      "id": "u4_z10_18",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 3,
      "stem": "駕駛酒測超標時，同車乘客連坐罰的規定是什麼？",
      "options": [
          "同車乘客只要沒開車就完全不用負任何法律責任",
          "同車乘客無論年齡大小一律罰款新臺幣十八萬元整",
          "同車乘客必須代替駕駛去服社會勞動並吊銷駕照",
          "滿 18 歲乘客罰 6,000～15,000 元"
      ],
      "answerHash": "1ed42f1df593af94",
      "explanation": "駕駛酒測超標時，年滿 18 歲的同車乘客可處 6,000～15,000 元罰鍰。",
      "landmarkId": "lm_drunk_driving_plaza"
  },
  {
      "id": "u4_z10_19",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 1,
      "stem": "是非題：集會遊行是公民表達意見的方式之一，但應依法申請並和平進行。",
      "options": [
          "○ 正確",
          "✕ 錯誤"
      ],
      "answerHash": "0a079f2d0addbf8a",
      "explanation": "集會遊行是公民表達意見的方式，應依法申請、和平進行。",
      "landmarkId": "lm_civic_proposal_plaza"
  },
  {
      "id": "u4_z10_20",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 1,
      "stem": "汽機車行經斑馬線前，駕駛應該怎麼做？",
      "options": [
          "加速通過斑馬線的路口",
          "減速停車禮讓行人通過",
          "按喇叭催促行人快走",
          "繞道行駛人行道通過"
      ],
      "answerHash": "ef7ea86a0631b68a",
      "explanation": "行經斑馬線應減速停車，禮讓行人先通過。",
      "landmarkId": "lm_pedestrian_street"
  },
  {
      "id": "u4_z10_21",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 2,
      "stem": "政府加重酒駕罰則的主要目的是什麼？",
      "options": [
          "增加政府的稅收與收入",
          "讓警察的工作更忙碌",
          "嚇阻酒駕、保護用路人",
          "鼓勵大家購買新汽車"
      ],
      "answerHash": "0d5ae10fe30e575f",
      "explanation": "加重罰則是為了嚇阻酒駕，保護用路人安全。",
      "landmarkId": "lm_drunk_driving_plaza"
  },
  {
      "id": "u4_z10_22",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 1,
      "stem": "民意代表在民主政治中的角色是什麼？",
      "options": [
          "代表人民反映民意、監督",
          "代替法院審判各種大小案件",
          "管理全國各級學校事務",
          "負責指揮軍隊進行作戰"
      ],
      "answerHash": "785408afc0ae3d8c",
      "explanation": "民意代表代表人民反映民意，並監督政府施政。",
      "landmarkId": "lm_civic_proposal_plaza"
  },
  {
      "id": "u4_z10_23",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 3,
      "stem": "五院分工合作又互相制衡，主要的好處是什麼？",
      "options": [
          "讓政府的做事速度變慢",
          "增加公務員的人數與經費",
          "讓總統的權力變得更大",
          "避免權力集中、互相監督"
      ],
      "answerHash": "5123fddf70ebae34",
      "explanation": "五院分工又互相監督制衡，避免權力集中。",
      "landmarkId": "lm_five_branches"
  },
  {
      "id": "u4_z10_24",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 2,
      "stem": "發現朋友喝酒後想開車，應該怎麼做？",
      "options": [
          "陪他一起開車回家休息睡覺",
          "勸阻他，改叫計程車或代駕",
          "假裝沒看見，趕快離開現場",
          "幫他把車開快一點趕回家"
      ],
      "answerHash": "ad516fe94baad612",
      "explanation": "酒後不開車，應勸阻朋友並協助叫計程車或代駕。",
      "landmarkId": "lm_drunk_driving_plaza"
  },
  {
      "id": "u4_z10_25",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 1,
      "stem": "酒後駕車為什麼危險？",
      "options": [
          "汽油的消耗速度會比較快",
          "車子比較容易發生故障問題",
          "反應變慢、容易肇事傷人",
          "會被朋友取笑酒量不好"
      ],
      "answerHash": "4fc16c4a290b9f93",
      "explanation": "酒精會讓反應變慢、判斷力下降，容易肇事傷害他人。",
      "landmarkId": "lm_drunk_driving_plaza"
  },
  {
      "id": "u4_z10_26",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 2,
      "stem": "是非題：地方政府可以自己訂定全國性的交通法律，不需要中央立法。",
      "options": [
          "○ 正確",
          "✕ 錯誤"
      ],
      "answerHash": "e310e91705cd61f4",
      "explanation": "全國性法律由中央制定，地方政府負責執行與地方建設。",
      "landmarkId": "lm_pedestrian_street"
  },
  {
      "id": "u4_z10_27",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 3,
      "stem": "公民參與公共事務時，應該抱持什麼態度？",
      "options": [
          "理性表達並尊重不同意見",
          "只聽自己的想法，不理別人意見",
          "用暴力或辱罵的方式表達訴求",
          "完全不要關心任何公共事務"
      ],
      "answerHash": "1148c57785009619",
      "explanation": "公民參與應關心議題、理性表達，並尊重不同意見。",
      "landmarkId": "lm_civic_proposal_plaza"
  },
  {
      "id": "u4_z10_28",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 2,
      "stem": "關於慢車酒駕的規定，下列何者正確？",
      "options": [
          "慢車酒駕完全不會受罰",
          "只有汽車酒駕才會受罰",
          "慢車酒駕只罰新臺幣 100 元",
          "腳踏車等慢車酒駕也會被罰"
      ],
      "answerHash": "64dbaeace5fdc9ef",
      "explanation": "腳踏車等慢車酒駕同樣違法，也會被處罰。",
      "landmarkId": "lm_drunk_driving_plaza"
  },
  {
      "id": "u4_z10_29",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 1,
      "stem": "人行道的主要功能是什麼？",
      "options": [
          "停放機車與腳踏車的專用地方",
          "讓行人與車輛分開、更安全",
          "讓商家擺放招牌與廣告看板",
          "讓汽車迴轉與臨時停車使用"
      ],
      "answerHash": "16ebee7c80a3a7b1",
      "explanation": "人行道讓行人與車輛分開，行走更安全。",
      "landmarkId": "lm_pedestrian_street"
  },
  {
      "id": "u4_z10_30",
      "zoneId": "zone_4_5_democracy",
      "source": "翰林六上課本 P.92-95",
      "difficulty": 2,
      "stem": "發現社區交通有問題時，公民可以怎麼做？",
      "options": [
          "自己動手更改道路標誌與號誌",
          "忍耐不說，等別人先去處理",
          "向民代或政府反映、參與討論",
          "把問題全部怪給鄰居與商家"
      ],
      "answerHash": "5dc567f402bdf5e9",
      "explanation": "公民可向民意代表或政府反映問題，並參與討論。",
      "landmarkId": "lm_civic_proposal_plaza"
  }
  ,
  {
      "id": "final_s1_01",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "小安家的屋頂裝了太陽能板，白天發電量很不錯，但到了晚上幾乎沒有電。這最能說明太陽能發電的哪一種特性？",
      "options": [
          "發電時會排放大量廢氣",
          "設備必須燃燒煤炭才能運轉，所以夜晚也能穩定供電給全家使用",
          "發電量受日照影響，有間歇性",
          "發電量完全不受天氣影響"
      ],
      "answerHash": "a1c88dc1c9c874f4",
      "explanation": "太陽能靠陽光發電，夜晚與陰雨天發電量會減少，屬於間歇性再生能源。",
      "landmarkId": "lm_final_s1",
      "segment": 1,
      "phase": 0
  }
  ,
  {
      "id": "final_s1_02",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "社區大樓想用太陽能供電，又希望晚上也有電可用，下列哪一種配套做法最合理？",
      "options": [
          "把太陽能板全部改成燃煤發電",
          "晚上把太陽能板拆下來休息",
          "搭配儲能電池儲存白天的電",
          "只在晴天才讓住戶用電"
      ],
      "answerHash": "d4668e22bc40d496",
      "explanation": "綠能具間歇性，搭配儲能系統能在夜晚或陰雨時供電，維持穩定。",
      "landmarkId": "lm_final_s1",
      "segment": 1,
      "phase": 0
  }
  ,
  {
      "id": "final_s1_03",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "新聞討論「核電廠是否延役」時，居民最常提出的主要疑慮是什麼？",
      "options": [
          "核廢料存放與輻射外洩風險",
          "發電時排放大量黑煙與二氧化碳",
          "發電效率太低、燃料消耗太多",
          "供電完全依賴天氣、很不穩定"
      ],
      "answerHash": "1f6cf7ecefe453fa",
      "explanation": "核能發電幾乎不排碳，爭議主因是核廢料處置與核安（輻射外洩）風險。",
      "landmarkId": "lm_final_s1",
      "segment": 1,
      "phase": 0
  }
  ,
  {
      "id": "final_s1_04",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "臺灣在民國 69 年前後用電量大幅成長，與下列哪一項發展最有關？",
      "options": [
          "科學園區設立，高科技產業用電大增",
          "政府禁止家家戶戶使用冷氣，讓全臺用電量在一夕之間暴增",
          "農業全面改成溫室水耕栽培",
          "大眾運輸全面改用電力行駛"
      ],
      "answerHash": "830313ee0635a067",
      "explanation": "新竹科學園區成立後高科技產業快速發展，需要大量穩定電力。",
      "landmarkId": "lm_final_s1",
      "segment": 1,
      "phase": 0
  }
  ,
  {
      "id": "final_s1_05",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "工業區突然跳電，自動化生產線停擺、產品報廢。這件事最能說明什麼？",
      "options": [
          "跳電能維護生態環境的平衡",
          "穩定供電對產業經濟發展很重要",
          "供電穩定只影響休閒娛樂品質，跳電反而能幫助工廠節省成本",
          "工廠停工有助於文化藝術保存"
      ],
      "answerHash": "7ed33b00cc58fab1",
      "explanation": "穩定供電是產業生產與經濟發展的基礎，跳電會造成重大損失。",
      "landmarkId": "lm_final_s1",
      "segment": 1,
      "phase": 0
  }
  ,
  {
      "id": "final_s1_06",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "某生技公司推出「複製寵物」服務，下列關於生物複製技術的敘述，哪一項錯誤？",
      "options": [
          "曾協助瀕臨絕種的野生動物增加族群",
          "可能滿足飼主需求，但伴隨生命倫理爭議",
          "技術已百分之百完美，不會出現健康缺陷",
          "社會應思考生命是否會變成可挑選的商品"
      ],
      "answerHash": "fe74c602c4a05dd8",
      "explanation": "複製技術仍可能出現動物健康缺陷或失敗，並非百分之百完美。",
      "landmarkId": "lm_final_s1",
      "segment": 1,
      "phase": 0
  }
  ,
  {
      "id": "final_s1_07",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "超市的豆腐包裝上印著「基因改造」字樣，政府規定必須標示的主要目的是什麼？",
      "options": [
          "警告這種食品吃了必定會中毒",
          "表示這種食品完全不含任何營養",
          "讓消費者能辨識並自主選擇",
          "方便商家把價格訂得比較高"
      ],
      "answerHash": "76b465faa35fc022",
      "explanation": "基改食品強制標示是為了保障消費者的知情權與自主選擇權。",
      "landmarkId": "lm_final_s1",
      "segment": 1,
      "phase": 0
  }
  ,
  {
      "id": "final_s1_08",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "關於基因改造作物，下列哪一項敘述正確？",
      "options": [
          "標示基改就代表食品一定有毒",
          "培育抗蟲玉米有助於減少農藥使用",
          "基改作物完全不需要任何管理規範",
          "市售食品使用基改原料不必標示"
      ],
      "answerHash": "e3a6981d931e87ae",
      "explanation": "基改技術可培育抗病蟲害的玉米與黃豆，減少農藥殘留；使用基改原料須清楚標示。",
      "landmarkId": "lm_final_s1",
      "segment": 1,
      "phase": 0
  }
  ,
  {
      "id": "final_s1_09",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "面對生物複製等新技術帶來的社會衝擊，政府最應該採取什麼態度？",
      "options": [
          "即時更新法令規範並審慎管理",
          "完全放任，不需要任何規範",
          "立刻禁止所有科學研究活動",
          "只看商業利益，不考慮倫理問題"
      ],
      "answerHash": "863d6ea9397ef7f7",
      "explanation": "新科技造福人類也帶來衝擊，政府須即時更新法令加以規範。",
      "landmarkId": "lm_final_s1",
      "segment": 1,
      "phase": 0
  }
  ,
  {
      "id": "final_s1_10",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "小琪想在生活中實踐節能減碳，下列哪一種做法正確？",
      "options": [
          "夏天出門也全天開著冷氣保持涼爽",
          "白天拉上窗簾只是為了睡午覺",
          "汰換冰箱時優先選購節能標章產品",
          "離開教室不用關燈，反正電很便宜"
      ],
      "answerHash": "a665777d09d4781a",
      "explanation": "選購節能標章產品、隨手關燈、減少冷氣耗電都是節能減碳的實踐。",
      "landmarkId": "lm_final_s1",
      "segment": 1,
      "phase": 0
  }
  ,
  {
      "id": "final_s1_11",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "是非題：風力與太陽能發電雖然低碳環保，但發電量容易受到天氣與日夜變化的影響。",
      "options": [
          "✕ 錯誤",
          "○ 正確"
      ],
      "answerHash": "2fe5ed5d32a0eb71",
      "explanation": "綠能具間歇性，需要搭配儲能與智慧電網調度。",
      "landmarkId": "lm_final_s1",
      "segment": 1,
      "phase": 0
  }
  ,
  {
      "id": "final_s1_12",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "是非題：政府在沿海興建大型風力發電機，因為綠能不產生廢氣，所以施工前不需要評估對生態與居民生活的影響。",
      "options": [
          "✕ 錯誤",
          "○ 正確"
      ],
      "answerHash": "b2d417d8ad2e34d9",
      "explanation": "綠能建設仍須評估生態與居民生活影響，兼顧環境與在地需求。",
      "landmarkId": "lm_final_s1",
      "segment": 1,
      "phase": 0
  }
  ,
  {
      "id": "final_s2_01",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "阿哲在家族群組看到一支「喝鹽水治百病」的影片，片中人物的嘴型和聲音對不起來。他應該怎麼做最符合查證精神？",
      "options": [
          "立刻下載影片，轉傳到班級群組",
          "先暫停轉傳，向公信力單位查證真偽",
          "只要影片有趣，不必檢查畫面破綻",
          "自己也用 AI 做一支假影片上傳"
      ],
      "answerHash": "52441046e8a56bed",
      "explanation": "面對可疑訊息要「停、看、查」：暫停轉傳並向公信力單位查證。",
      "landmarkId": "lm_final_s2",
      "segment": 2,
      "phase": 0
  }
  ,
  {
      "id": "final_s2_02",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "小宇經營影音頻道剪輯影片，下列哪一種使用網路素材的做法符合著作權觀念？",
      "options": [
          "網路搜尋到的圖片都可隨意下載販售",
          "法律追不上科技，所以創作者不受保護，甚至公開販售也不需要獲得授權",
          "只要註明來源就能把別人的作品拿去賣",
          "有些影音可下載欣賞，但未經允許不可公開圖利"
      ],
      "answerHash": "dcf2983fc9555c68",
      "explanation": "著作權保護創作者；個人下載欣賞與未經允許公開使用、圖利是不同的。",
      "landmarkId": "lm_final_s2",
      "segment": 2,
      "phase": 0
  }
  ,
  {
      "id": "final_s2_03",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "下列哪一種行為已經違反網路相關法規？",
      "options": [
          "把自己拍的校園風景照上傳社群分享，再把同學的照片上傳社群分享",
          "購買正版電子書後自己閱讀欣賞",
          "用破解程式偷偷登入同學的雲端硬碟看資料",
          "在討論區理性留言表達不同意見"
      ],
      "answerHash": "e8bde5efe94039eb",
      "explanation": "未經同意入侵他人帳號或雲端空間違反資安相關法規。",
      "landmarkId": "lm_final_s2",
      "segment": 2,
      "phase": 0
  }
  ,
  {
      "id": "final_s2_04",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "小琪因為遊戲輸了，在公開討論區發文辱罵隊友。這種行為可能面臨什麼後果？",
      "options": [
          "屬於言論自由，完全不用負責",
          "只要用假帳號就查不到、沒關係",
          "刪掉貼文就保證不會有任何責任",
          "可能觸犯法律，須負起法律責任"
      ],
      "answerHash": "63a25533f75a6e0b",
      "explanation": "在網路上辱罵他人可能觸犯法律，使用假帳號也不能免除責任。",
      "landmarkId": "lm_final_s2",
      "segment": 2,
      "phase": 0
  }
  ,
  {
      "id": "final_s2_05",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "智慧型手機拉近了親友距離，但若人們過度沉迷網路，最可能衍生哪一種社會問題？",
      "options": [
          "傳統圖書館的紙本書自動消失",
          "實體商店全部被迫停止營業",
          "人們再也無法上網購買生活用品，導致商店的生意全部被網路取代",
          "減少真實人際互動，產生孤獨與溝通困難"
      ],
      "answerHash": "78b19038bc30486d",
      "explanation": "過度沉迷網路會減少面對面互動，造成孤獨感與溝通困難。",
      "landmarkId": "lm_final_s2",
      "segment": 2,
      "phase": 0
  }
  ,
  {
      "id": "final_s2_06",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "奶奶接到「孫子」打來的電話，聲音一模一樣，急著要她匯錢。奶奶最應該先做什麼？",
      "options": [
          "立刻照指示把錢匯過去",
          "掛斷電話，改撥孫子原本的號碼確認",
          "把通話內容錄下來傳給朋友聽，讓朋友幫忙判斷是不是詐騙電話",
          "先匯一半，另一半等確認再說"
      ],
      "answerHash": "3e10d0ea55b21fe6",
      "explanation": "AI 語音合成可模仿親友聲音詐騙，應透過其他方式向本人查證。",
      "landmarkId": "lm_final_s2",
      "segment": 2,
      "phase": 0
  }
  ,
  {
      "id": "final_s2_07",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "有學生用 AI 變造同學的不實影像並上傳網路公開取笑，下列敘述哪一項正確？",
      "options": [
          "屬於網路開玩笑，政府無權干涉",
          "法律具強制力，違規者將依法受到處罰",
          "只要事後刪影片就能完全免責",
          "最多被老師口頭勸導，沒有法律責任，家長與學校都不可以提出抗議"
      ],
      "answerHash": "62bd69fa5adbbfa7",
      "explanation": "變造他人影像散布可能觸犯法律，刪除影片也不能完全免除責任。",
      "landmarkId": "lm_final_s2",
      "segment": 2,
      "phase": 0
  }
  ,
  {
      "id": "final_s2_08",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "政府修法加重 AI 深偽詐騙與散布不實影像的刑責，這最能說明法律的哪一項特性？",
      "options": [
          "法律從古至今永遠保持一成不變",
          "法律只能靠良心自我約束來維持",
          "法律是由風俗習慣自然演變而成的，不會因為新科技出現而有所調整",
          "法律會隨科技發展與新問題增修調整"
      ],
      "answerHash": "05a3f67052bb366f",
      "explanation": "法律會因應科技發展與社會新問題而增修調整。",
      "landmarkId": "lm_final_s2",
      "segment": 2,
      "phase": 0
  }
  ,
  {
      "id": "final_s2_09",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "面對網路上標題聳動、來源不明的圖文，下列哪一種態度最恰當？",
      "options": [
          "標題越聳動越可信，趕快分享，朋友傳的訊息通常都經過查證",
          "先查證真偽，避免受騙或轉傳假訊息",
          "只要朋友傳的就一定是真的",
          "先轉傳再說，錯了再刪掉就好"
      ],
      "answerHash": "005e838ff2a02102",
      "explanation": "面對網路資訊應先查證真偽，避免受騙或轉傳假訊息。",
      "landmarkId": "lm_final_s2",
      "segment": 2,
      "phase": 0
  }
  ,
  {
      "id": "final_s2_10",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "下列關於「尊重他人肖像與隱私」的敘述，哪一項正確？",
      "options": [
          "把同學聲音拿去變造搞笑完全沒關係，反正只是同學之間的玩笑而已",
          "不應隨意把同學照片丟進 AI 軟體惡搞",
          "只要不寫出名字就可以公開取笑",
          "用假帳號上傳惡搞影片就不算違法"
      ],
      "answerHash": "50a73c539c40e6fa",
      "explanation": "尊重他人肖像權與隱私，不隨意用 AI 惡搞他人影像或聲音。",
      "landmarkId": "lm_final_s2",
      "segment": 2,
      "phase": 0
  }
  ,
  {
      "id": "final_s2_11",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "是非題：使用假帳號在網路上散布謠言辱罵玩家，屬於憲法言論自由的保障範圍，不需要負法律責任。",
      "options": [
          "✕ 錯誤",
          "○ 正確"
      ],
      "answerHash": "747b50a207c45b3d",
      "explanation": "言論自由有界線，散布謠言與辱罵他人可能觸犯法律，假帳號也不能免責。",
      "landmarkId": "lm_final_s2",
      "segment": 2,
      "phase": 0
  }
  ,
  {
      "id": "final_s2_12",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "是非題：接到親友來電急著借錢時，應該先透過其他方式向本人查證，確認真偽再決定。",
      "options": [
          "✕ 錯誤",
          "○ 正確"
      ],
      "answerHash": "a84531e31a84b55d",
      "explanation": "AI 變聲詐騙盛行，接到借錢電話應先向本人查證。",
      "landmarkId": "lm_final_s2",
      "segment": 2,
      "phase": 0
  }
  ,
  {
      "id": "final_s3_01",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "社區管委會討論在頂樓裝太陽能板，住戶擔心颱風吹落設備、報廢後變成垃圾。管委會哪一種回應最符合綠能發展觀念？",
      "options": [
          "保證太陽能板絕對不會損壞，不用擔心",
          "為了避免風險，全臺灣都應立刻拆除太陽能設備",
          "請專業廠商依法加固防風，並說明報廢回收方式",
          "把報廢的板子偷偷埋在社區花圃底下"
      ],
      "answerHash": "1a7e7d2bce4d2dc0",
      "explanation": "推動綠能須兼顧設備安全與廢棄物妥善處理，依法加固並說明回收方式。",
      "landmarkId": "lm_final_s3",
      "segment": 3,
      "phase": 0
  }
  ,
  {
      "id": "final_s3_02",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "下表是臺灣再生能源發電量：2021 年太陽光電 79.7、風力 22.6（億度）；2025 年太陽光電 168.5、風力 105.4。下列推論哪一項最合理？",
      "options": [
          "太陽光電與風力的發電量都呈現成長趨勢",
          "風力發電量在每一年都高於太陽光電",
          "臺灣在 2025 年已經停止使用火力發電",
          "再生能源發電量逐年減少，即將被淘汰"
      ],
      "answerHash": "372f4a24e2c864ee",
      "explanation": "兩種再生能源發電量都逐年增加，顯示綠能持續成長。",
      "landmarkId": "lm_final_s3",
      "segment": 3,
      "phase": 0
  }
  ,
  {
      "id": "final_s3_03",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "許多家庭清明節改採線上祭祖取代返鄉祭祖，面對這種轉變，下列哪一種態度最恰當？",
      "options": [
          "科技進步後，所有傳統習俗都應廢除",
          "尊重傳統心意，同時兼顧現代生活便利",
          "必須死守傳統，絕對不能使用科技",
          "線上祭祖已是法律強制，人人必須遵守"
      ],
      "answerHash": "0a69cb35e1cc1958",
      "explanation": "風俗變遷應在尊重傳統文化心意的前提下，兼顧現代生活便利。",
      "landmarkId": "lm_final_s3",
      "segment": 3,
      "phase": 0
  }
  ,
  {
      "id": "final_s3_04",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "某宗教集會場所每晚深夜大聲敲打法器、焚燒大量紙錢，信徒主張宗教信仰自由而拒絕環保局開罰。下列敘述哪一項正確？",
      "options": [
          "只要是宗教活動，任何法規都不能管，信徒有權拒絕一切政府的行政處分",
          "環保局無權處理宗教場所的汙染問題",
          "信仰自由仍須遵守法規，噪音與空汙仍可依法處理",
          "信徒人數越多，越可以不受法律約束"
      ],
      "answerHash": "66fab9bfa31e0bab",
      "explanation": "宗教信仰自由受憲法保障，但行使權利不得妨礙他人與公共利益，仍須守法。",
      "landmarkId": "lm_final_s3",
      "segment": 3,
      "phase": 0
  }
  ,
  {
      "id": "final_s3_05",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "下列哪一個生活行為，主要是受到「法律規範」的約束？",
      "options": [
          "過年全家人圍爐吃年夜飯領紅包",
          "騎乘微型電動二輪車時戴安全帽並掛牌",
          "看到同學提重物，主動上前幫忙",
          "許多信徒在初一、十五吃素祈求平安，因為大家都習慣在節慶時吃素"
      ],
      "answerHash": "da1f882cd66f53a2",
      "explanation": "戴安全帽與掛牌是法律規定；圍爐是風俗、幫忙是道德、吃素祈福是宗教信仰。",
      "landmarkId": "lm_final_s3",
      "segment": 3,
      "phase": 0
  }
  ,
  {
      "id": "final_s3_06",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "學校發下公費疫苗接種通知單，下列哪一種做法最恰當？",
      "options": [
          "不管資訊內容，全班都必須施打",
          "只要別人打了，自己就一定要跟著打，才能確保全班同學都受到保護",
          "參考適用對象與副作用資訊自行決定，並尊重他人選擇",
          "把通知單丟掉，完全不用理會"
      ],
      "answerHash": "80d0924f169064b2",
      "explanation": "疫苗接種可參考資訊自行決定，同時尊重他人的不同選擇。",
      "landmarkId": "lm_final_s3",
      "segment": 3,
      "phase": 0
  }
  ,
  {
      "id": "final_s3_07",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "小宇搭公車看到行動不便的長者上車，法律沒有規定一般座位必須讓座，但他主動讓位。這是實踐哪一種規範的表現？",
      "options": [
          "法律規範",
          "道德規範",
          "宗教信仰",
          "風俗習慣"
      ],
      "answerHash": "9f203d73bbc5d757",
      "explanation": "主動讓座出於良心與公德心，屬於道德規範的實踐。",
      "landmarkId": "lm_final_s3",
      "segment": 3,
      "phase": 0
  }
  ,
  {
      "id": "final_s3_08",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "為了推動太陽能與風力發電，中央政府的正確分工方式是什麼？",
      "options": [
          "行政院召集各部會提出能源政策，立法院審議相關法規",
          "立法院召集各部會提出政策，行政院負責審議法規，並負責監督全國的能源建設進度",
          "司法院負責提出能源政策與編列預算",
          "縣市政府負責制定全國性的能源法律"
      ],
      "answerHash": "0f0c2652544dbbeb",
      "explanation": "行政院負責政策規劃與執行，立法院負責審議法規，兩者分工合作。",
      "landmarkId": "lm_final_s3",
      "segment": 3,
      "phase": 0
  }
  ,
  {
      "id": "final_s3_09",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "夏天為了讓房間隨時保持涼爽，即使無人在家也全天開著冷氣。這種做法有什麼問題？",
      "options": [
          "能讓太陽能板發電量變得更高",
          "浪費電力，不符合節能減碳",
          "是政府規定的節能標準做法",
          "可以減少家裡的電費支出"
      ],
      "answerHash": "ae2c473da14c901c",
      "explanation": "無人在家全天開冷氣浪費能源，不符合節能減碳。",
      "landmarkId": "lm_final_s3",
      "segment": 3,
      "phase": 0
  }
  ,
  {
      "id": "final_s3_10",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "廟埕牆上寫著「舉頭三尺有神明」，這句話主要是透過什麼方式約束人們的行為？",
      "options": [
          "宗教信仰讓人自律，減少亂丟垃圾等行為",
          "法律明文規定，違者立刻罰款",
          "政府派員全天監視廟埕活動",
          "風俗規定每個人都必須到廟裡拜拜，每個人到廟裡都必須遵守這項規定"
      ],
      "answerHash": "518b4bce962c282b",
      "explanation": "宗教信仰透過內心自律約束行為，屬於生活規範的一種。",
      "landmarkId": "lm_final_s3",
      "segment": 3,
      "phase": 0
  }
  ,
  {
      "id": "final_s3_11",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "是非題：《道路交通管理處罰條例》不只規範汽機車，連慢車（如腳踏車）與行人也都在法律規範的範圍內。",
      "options": [
          "✕ 錯誤",
          "○ 正確"
      ],
      "answerHash": "f4a400ef706b4abf",
      "explanation": "交通法規規範所有用路人，包括慢車與行人。",
      "landmarkId": "lm_final_s3",
      "segment": 3,
      "phase": 0
  }
  ,
  {
      "id": "final_s3_12",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "是非題：只要是為了推動綠能，太陽能板報廢後可以隨意掩埋在空地，不需要妥善處理。",
      "options": [
          "✕ 錯誤",
          "○ 正確"
      ],
      "answerHash": "34b53916e0be22f0",
      "explanation": "太陽能板報廢後須妥善回收處理，隨意掩埋會造成環境汙染。",
      "landmarkId": "lm_final_s3",
      "segment": 3,
      "phase": 0
  }
  ,
  {
      "id": "final_s4_01",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "班會討論「班規、道德與法律」的差異，下列哪一位同學的觀念錯誤？",
      "options": [
          "小凱：法律能解決所有問題，現代社會不需要道德",
          "小美：道德主要透過良心與社會輿論指引行為",
          "阿哲：法律是唯一具有國家公權力強制性的規範，只要有法律就不需要任何道德教育",
          "小玲：許多法律條文也包含了基本的道德觀念"
      ],
      "answerHash": "194a5cad61c06797",
      "explanation": "法律無法解決所有問題，道德仍是維持社會秩序的重要規範。",
      "landmarkId": "lm_final_s4",
      "segment": 4,
      "phase": 0
  }
  ,
  {
      "id": "final_s4_02",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "某經紀公司要求 14 歲國中生每天深夜排練到凌晨兩點，還要求休學全心工作。下列分析哪一項最正確？",
      "options": [
          "只要父母簽字同意，任何工作都完全合法，政府與學校都無權加以干涉",
          "只要薪水夠高，就不算違反法律規定",
          "嚴重影響兒少身心健康與受教權，可能觸法",
          "這是追求夢想的自由，政府無權干涉"
      ],
      "answerHash": "0d7a8c7a4e8d1bbe",
      "explanation": "兒少權益受法律保護，過度工作影響身心健康與受教權可能觸法。",
      "landmarkId": "lm_final_s4",
      "segment": 4,
      "phase": 0
  }
  ,
  {
      "id": "final_s4_03",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "圖書館閱覽室裡，阿凱大聲朗讀英文課文，被勸阻後說「我有言論自由，憑什麼管我」。這種想法為什麼不適當？",
      "options": [
          "行使自由仍須遵守公共場所規範，不能妨礙他人安寧",
          "只有成年人才享有憲法保障的言論自由",
          "圖書館規定學生必須考試才能進入",
          "朗讀英文課文已經觸犯重罪會被關進監獄，朗讀課文在圖書館裡是被嚴格禁止的行為"
      ],
      "answerHash": "74c635b6e2e03f0b",
      "explanation": "憲法保障自由權，但行使時不得妨礙他人權益與公共利益。",
      "landmarkId": "lm_final_s4",
      "segment": 4,
      "phase": 0
  }
  ,
  {
      "id": "final_s4_04",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "圖書館設置無障礙坡道讓輪椅使用者順利進出，這主要體現憲法保障的哪一項基本權利？",
      "options": [
          "平等權",
          "秘密通訊自由",
          "居住遷徙自由",
          "應考試服公職權"
      ],
      "answerHash": "60ac3496bea37b7b",
      "explanation": "無障礙設施讓身心障礙者能平等參與公共生活，體現平等權。",
      "landmarkId": "lm_final_s4",
      "segment": 4,
      "phase": 0
  }
  ,
  {
      "id": "final_s4_05",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "縣市政府舉辦藝文展覽時，為視障朋友提供點字導覽手冊、為聽障觀眾安排手語翻譯員。這主要體現哪一項權利？",
      "options": [
          "居住遷徙自由",
          "秘密通訊自由",
          "應考試服公職權",
          "平等權"
      ],
      "answerHash": "9e966087f8eff2c3",
      "explanation": "提供點字與手語服務讓不同需求的人都能參與，體現平等權精神。",
      "landmarkId": "lm_final_s4",
      "segment": 4,
      "phase": 0
  }
  ,
  {
      "id": "final_s4_06",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "關於人民行使參政權，下列哪一項敘述錯誤？",
      "options": [
          "透過選舉投票，可選出理想的政治人物並影響政策",
          "透過罷免制度，可結束不適任地方首長與民代的職務，政府制定政策時不需要聽取人民意見",
          "人民參與政治事務，有助政府制定更貼近民意的政策",
          "只要具備我國國籍，不需經過國家考試就能直接擔任公務人員"
      ],
      "answerHash": "5b1cc083ac9c0448",
      "explanation": "擔任公務人員須經國家考試；參政權包括選舉、罷免、創制、複決、應考試、服公職。",
      "landmarkId": "lm_final_s4",
      "segment": 4,
      "phase": 0
  }
  ,
  {
      "id": "final_s4_07",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "輪椅使用者想進入圖書館視聽室，卻發現無障礙坡道被嬰兒車與腳踏車擋住。下列哪一種做法最恰當？",
      "options": [
          "假裝沒看到，反正不關自己的事，改天再來就能順利進入視聽室了",
          "叫輪椅使用者改天再來就好",
          "主動移開障礙物或通知館方協助處理",
          "把坡道封起來，禁止所有人使用"
      ],
      "answerHash": "06cf1e8df8bf6fe8",
      "explanation": "尊重身心障礙者的通行需求、禮讓無障礙設施，是落實平等精神與公德心。",
      "landmarkId": "lm_final_s4",
      "segment": 4,
      "phase": 0
  }
  ,
  {
      "id": "final_s4_08",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "下列關於「基本權利與生活規範」的認識，哪一項正確？",
      "options": [
          "為了維護秩序，館方可以直接沒收手機並罰款十萬元，政府與學校都不能訂定任何使用規範",
          "沒有法律明文處罰，在圖書館大聲喧嘩也沒關係",
          "自由權利是絕對的，任何情況下都不能受到限制",
          "憲法保障各項自由權利，但須在不妨礙他人與公共利益下行使"
      ],
      "answerHash": "d8d04a6c99979bcd",
      "explanation": "自由權利的行使有界線，須兼顧他人權益與公共利益；即使無罰則，保持安靜也是公德心。",
      "landmarkId": "lm_final_s4",
      "segment": 4,
      "phase": 0
  }
  ,
  {
      "id": "final_s4_09",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "憲法被稱為「根本大法」，下列哪一項敘述最能說明它的地位？",
      "options": [
          "憲法只是參考用，法律可以任意牴觸，可以由地方政府自行決定修改內容",
          "法律牴觸憲法者無效，憲法規範人民權利義務與政府組織",
          "憲法只規範政府，不保障人民的權利",
          "憲法可以由縣市政府隨意修改內容"
      ],
      "answerHash": "8647d9ae3b58b21f",
      "explanation": "憲法是國家根本大法，法律牴觸憲法者無效。",
      "landmarkId": "lm_final_s4",
      "segment": 4,
      "phase": 0
  }
  ,
  {
      "id": "final_s4_10",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "小華在網路遊戲中使用假帳號散布謠言、辱罵玩家，他認為這是言論自由。下列分析哪一項最正確？",
      "options": [
          "只要是網路發言，憲法都完全保障不用負責，所以在遊戲裡辱罵玩家不會有責任",
          "使用假帳號就查不到身分，不會被處罰",
          "言論自由有界線，散布謠言與辱罵可能觸犯法律",
          "遊戲裡的發言不算公開言論，法律管不到"
      ],
      "answerHash": "b9ce9397a96bfa88",
      "explanation": "言論自由不得侵害他人權利，網路散布謠言與辱罵可能負法律責任。",
      "landmarkId": "lm_final_s4",
      "segment": 4,
      "phase": 0
  }
  ,
  {
      "id": "final_s4_11",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "是非題：法律是唯一具有國家公權力強制性的社會規範，違反法律會受到處罰。",
      "options": [
          "✕ 錯誤",
          "○ 正確"
      ],
      "answerHash": "c800c83c74e66147",
      "explanation": "法律由國家制定並具強制力，道德則靠良心與輿論約束。",
      "landmarkId": "lm_final_s4",
      "segment": 4,
      "phase": 0
  }
  ,
  {
      "id": "final_s4_12",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "是非題：只要主張宗教信仰自由，就可以拒絕環保局對噪音與空氣汙染的開罰。",
      "options": [
          "✕ 錯誤",
          "○ 正確"
      ],
      "answerHash": "8e9f59ed9f877970",
      "explanation": "信仰自由仍須守法，不得妨礙他人與公共利益，噪音與空汙仍可依法處理。",
      "landmarkId": "lm_final_s4",
      "segment": 4,
      "phase": 0
  }
  ,
  {
      "id": "final_s5_01",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "關於憲法規定的國民基本義務，下列哪一位同學的認識最正確？",
      "options": [
          "花輪：我國年滿 18 歲的男性國民，依法有服兵役的義務",
          "小丸子：只有領薪水才要繳稅，擁有房屋不必繳稅",
          "永澤：女性國民完全不能報名志願役當兵",
          "野口：6 到 15 歲接受義務教育只是權利，不是義務，有房屋的人不需要繳任何房屋稅"
      ],
      "answerHash": "b829ac6704c5e3c9",
      "explanation": "納稅包括房屋稅等；女性可報名志願役；受國民教育既是權利也是義務。",
      "landmarkId": "lm_final_s5",
      "segment": 5,
      "phase": 0
  }
  ,
  {
      "id": "final_s5_02",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "為了改善行人路權，中央與地方政府分工合作。下列機關職權配對哪一項正確？",
      "options": [
          "立法院：針對撞傷行人的駕駛進行審判判刑",
          "行政院：召集各部會研究並提出行人優先政策",
          "司法院：通過加重未禮讓行人罰則的法律條文",
          "縣市政府：處理全國性的外交與國防事務"
      ],
      "answerHash": "fcecd4bc6683e711",
      "explanation": "行政院負責政策規劃執行、立法院立法、司法院審判；外交國防屬中央。",
      "landmarkId": "lm_final_s5",
      "segment": 5,
      "phase": 0
  }
  ,
  {
      "id": "final_s5_03",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "市議員在市議會質詢時，要求市長針對通學步道照明不足提出改善計畫。這顯示市議會具有哪一項功能？",
      "options": [
          "監督地方行政機關施政並反映民眾需求",
          "負責審判違反交通規則的駕駛人",
          "負責舉辦全國性的公務人員考試",
          "制定全國適用的道路交通管理處罰條例"
      ],
      "answerHash": "f3392667a0f6d129",
      "explanation": "縣市議會由民意代表組成，負責監督縣市政府施政並反映民意。",
      "landmarkId": "lm_final_s5",
      "segment": 5,
      "phase": 0
  }
  ,
  {
      "id": "final_s5_04",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "關於交通法規與人民參與公共事務，下列哪一項敘述錯誤？",
      "options": [
          "依據交通法規，酒後騎腳踏車（慢車）同樣違法",
          "民眾認為交通標線設計有瑕疵，可透過民代或陳情反映，這是表達意見最直接有效的方式",
          "為了抗議交通罰則太重，民眾可直接包圍警察局並砸毀警車",
          "政府修法加重未禮讓行人罰則後，違規駕駛將面臨罰鍰"
      ],
      "answerHash": "8882c5084b096ed7",
      "explanation": "公民參與須透過合法管道，暴力抗議違法；酒後騎慢車同樣違法。",
      "landmarkId": "lm_final_s5",
      "segment": 5,
      "phase": 0
  }
  ,
  {
      "id": "final_s5_05",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "推動「校園周邊通學步道」改善計畫，下列關於中央與地方分工的敘述，哪一項正確？",
      "options": [
          "中央必須完全聽從地方命令，負責修補各縣市人行道，這樣才算真正落實中央與地方分工",
          "地方政府負責制定全國性的交通法規",
          "中央與地方分工互不相干，不需要合作",
          "中央統籌規劃並編列補助預算，地方依學校需求設置安全設施"
      ],
      "answerHash": "7ed7b1a40d36b78c",
      "explanation": "中央統籌政策方向與補助預算，地方依在地需求設置行人優先區等設施。",
      "landmarkId": "lm_final_s5",
      "segment": 5,
      "phase": 0
  }
  ,
  {
      "id": "final_s5_06",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "下列關於我國中央與地方立法機關的說法，哪一項正確？",
      "options": [
          "中央的立法院負責制定與修改全國適用的法律",
          "地方的縣市議會負責開庭審判酒駕撞傷行人的案件",
          "立法院負責監督縣市政府的施政",
          "縣市議會負責舉辦全國公務人員考試"
      ],
      "answerHash": "01622d9ad7fee8a8",
      "explanation": "立法院制定全國法律；縣市議會監督地方施政；審判由法院負責。",
      "landmarkId": "lm_final_s5",
      "segment": 5,
      "phase": 0
  }
  ,
  {
      "id": "final_s5_07",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "酒後騎腳踏車（慢車）上路，下列敘述哪一項正確？",
      "options": [
          "同樣違反交通法規，會受到處罰",
          "腳踏車不是汽機車，酒後騎乘完全合法",
          "只要騎得慢，就不算酒駕違法",
          "只有酒後開汽車才會被處罰"
      ],
      "answerHash": "cc3d0bd66fc5dcb4",
      "explanation": "道路交通管理處罰條例規範慢車，酒後騎腳踏車同樣違法受罰。",
      "landmarkId": "lm_final_s5",
      "segment": 5,
      "phase": 0
  }
  ,
  {
      "id": "final_s5_08",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "社區居民發現住家附近的交通標線設計有瑕疵，下列哪一種做法最符合公民參與的精神？",
      "options": [
          "自己拿油漆把標線塗掉重畫，讓政府知道居民對標線的不滿",
          "包圍交通局抗議並破壞公物",
          "忍耐不說，等發生事故再說",
          "透過民意代表或向政府陳情反映問題"
      ],
      "answerHash": "a673cecfe1baf043",
      "explanation": "公民可透過民代反映、向政府陳情等合法管道參與公共事務。",
      "landmarkId": "lm_final_s5",
      "segment": 5,
      "phase": 0
  }
  ,
  {
      "id": "final_s5_09",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "受國民教育為什麼既是權利也是義務？下列敘述哪一項最恰當？",
      "options": [
          "只有想讀書的人才需要接受教育",
          "義務教育只是權利，不想讀就可以不讀，不想讀書的孩子可以完全不入學",
          "國家保障每個孩子受教育的機會，家長也須讓孩子入學",
          "受教育是政府的恩惠，隨時可以取消"
      ],
      "answerHash": "368417c43c00f67f",
      "explanation": "6～15 歲應接受國民教育，既是受教育權利也是應盡義務。",
      "landmarkId": "lm_final_s5",
      "segment": 5,
      "phase": 0
  }
  ,
  {
      "id": "final_s5_10",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "關於五院分工，下列配對哪一項正確？",
      "options": [
          "監察院：負責審判犯罪案件並判刑",
          "行政院：負責修改憲法條文內容",
          "考試院：舉辦國家考試，選拔公務人員",
          "立法院：負責執行各項公共建設工程，並負責執行各項公共建設工程"
      ],
      "answerHash": "aad5854878f1a13b",
      "explanation": "五院分工：行政執行、立法訂法、司法審判、考試選才、監察監督。",
      "landmarkId": "lm_final_s5",
      "segment": 5,
      "phase": 0
  }
  ,
  {
      "id": "final_s5_11",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "是非題：酒後騎腳踏車屬於慢車酒駕，同樣違反交通法規，會受到處罰。",
      "options": [
          "✕ 錯誤",
          "○ 正確"
      ],
      "answerHash": "a633c559b5403e10",
      "explanation": "交通法規規範汽機車、慢車與行人，酒後騎腳踏車同樣違法。",
      "landmarkId": "lm_final_s5",
      "segment": 5,
      "phase": 0
  }
  ,
  {
      "id": "final_s5_12",
      "zoneId": "zone_final_corridor",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "是非題：地方政府必須完全聽從中央政府的命令，不能依在地居民需求調整任何措施。",
      "options": [
          "✕ 錯誤",
          "○ 正確"
      ],
      "answerHash": "0def699ca537c531",
      "explanation": "中央統籌政策與預算，地方可依在地需求調整措施，讓政策更貼近民意。",
      "landmarkId": "lm_final_s5",
      "segment": 5,
      "phase": 0
  }
  ,
  {
      "id": "final_boss_01",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "下列哪一種發電方式屬於低碳、可持續再生的綠色能源？",
      "options": [
          "燃煤與天然氣火力發電",
          "柴油與重油引擎發電",
          "燃燒石油的火力發電",
          "離岸風電與太陽光電"
      ],
      "answerHash": "fba86ac2a4a6dce8",
      "explanation": "風力與太陽能屬於再生能源，發電過程低碳排。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 1
  }
  ,
  {
      "id": "final_boss_02",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "食品包裝上標示「基因改造」，最主要的目的為何？",
      "options": [
          "證明這種食品一定有毒，讓消費者覺得這種食品比較高級",
          "表示食品的營養比較高",
          "讓商家可以賣得比較貴",
          "讓消費者辨識並自主選擇"
      ],
      "answerHash": "4308615d96979e34",
      "explanation": "基改標示保障消費者的知情權與自主選擇權。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 1
  }
  ,
  {
      "id": "final_boss_03",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "道德與法律最大的不同是什麼？",
      "options": [
          "法律具有國家強制力，道德靠良心與輿論",
          "道德可以罰款，法律只能勸導，道德只管小孩的行為表現而已",
          "法律只管大人，道德只管小孩",
          "兩者完全相同，沒有任何差別"
      ],
      "answerHash": "ae65d4ecf2807a02",
      "explanation": "法律由國家制定並具強制力；道德透過良心與社會輿論約束行為。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 1
  }
  ,
  {
      "id": "final_boss_04",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "下列哪一組全部屬於憲法保障的參政權？",
      "options": [
          "選舉、納稅、服兵役、受教育",
          "罷免、創制、繳稅、當志工",
          "應考試、服公職、納稅、服兵役，這四項就是憲法保障的參政權",
          "選舉、罷免、創制、複決、應考試、服公職"
      ],
      "answerHash": "a4c2cac6eb1eda50",
      "explanation": "參政權包括選舉、罷免、創制、複決、應考試、服公職。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 1
  }
  ,
  {
      "id": "final_boss_05",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "負責「審判」犯罪案件、依法判刑的機關是哪一個？",
      "options": [
          "立法院，並負責監督行政機關的施政",
          "行政院",
          "司法院所屬的法院",
          "監察院"
      ],
      "answerHash": "6c69c3876c535c5a",
      "explanation": "司法機關負責審判；立法院立法、行政院執行政策。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 1
  }
  ,
  {
      "id": "final_boss_06",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "酒後騎腳踏車上路，下列敘述哪一項正確？",
      "options": [
          "腳踏車速度慢，酒後騎乘不違法",
          "只要沒撞到人就不算違法",
          "屬於慢車酒駕，同樣違法受罰",
          "只有酒後開車才會被處罰"
      ],
      "answerHash": "ea32a5cb7ecc0b61",
      "explanation": "交通法規規範慢車，酒後騎腳踏車同樣違法。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 1
  }
  ,
  {
      "id": "final_boss_07",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "小宇把網路上找到的圖片下載後拿去販售獲利，這種行為主要違反什麼觀念？",
      "options": [
          "著作權，未經允許不可公開圖利",
          "只要下載得到就能自由販售",
          "圖片放在網路上就沒有著作權，因為網路上的圖片本來就是免費的",
          "註明出處後販售就完全合法"
      ],
      "answerHash": "05759d0f733f33a1",
      "explanation": "著作權保護創作者，未經允許不可公開使用或圖利。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 1
  }
  ,
  {
      "id": "final_boss_08",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "學校設置無障礙坡道與電梯，讓行動不便的同學也能到各樓層上課，這體現了哪一項權利？",
      "options": [
          "秘密通訊自由",
          "居住遷徙自由",
          "平等權",
          "集會遊行自由"
      ],
      "answerHash": "4dd33e50ff05dfc5",
      "explanation": "無障礙設施讓每個人能平等參與學校生活，體現平等權。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 1
  }
  ,
  {
      "id": "final_boss_09",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 1,
      "stem": "是非題：受國民教育既是人民的權利，也是應盡的義務。",
      "options": [
          "✕ 錯誤",
          "○ 正確"
      ],
      "answerHash": "1a931b4ffeeffdf0",
      "explanation": "6～15 歲應接受國民教育，既是權利也是義務。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 1
  }
  ,
  {
      "id": "final_boss_10",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "是非題：核能發電在臺灣引發爭議，主要是因為它發電時排放大量黑煙與二氧化碳。",
      "options": [
          "✕ 錯誤",
          "○ 正確"
      ],
      "answerHash": "11bbf89525e2ef11",
      "explanation": "核能發電幾乎不排碳，爭議主因是核廢料處置與輻射外洩風險。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 1
  }
  ,
  {
      "id": "final_boss_11",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "社區想在屋頂裝太陽能板，有人贊成減碳賺售電回饋，有人擔心颱風與報廢問題。下列哪一種處理方式最恰當？",
      "options": [
          "直接表決通過，完全不用理會擔心的住戶，等裝好之後再向住戶說明即可",
          "因為有爭議，全臺灣都應禁止太陽能發電",
          "先偷偷裝好，等出問題再想辦法",
          "依法加固設備並說明報廢回收，兼顧安全與環保"
      ],
      "answerHash": "0f6615b5ddfa4f6a",
      "explanation": "推動綠能須兼顧設備安全、生態與廢棄物處理，並與居民溝通。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 2
  }
  ,
  {
      "id": "final_boss_12",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "阿嬤接到電話，對方用孫子的聲音急著借錢，還說不要告訴別人。阿嬤應該怎麼做？",
      "options": [
          "立刻去銀行把錢匯過去",
          "先匯一半，確認沒事再匯另一半，讓鄰居幫忙判斷是不是詐騙電話",
          "把電話錄音傳給鄰居一起猜真假",
          "先掛斷，改撥孫子原本的號碼向本人查證"
      ],
      "answerHash": "87ab7907942a047c",
      "explanation": "AI 變聲詐騙常以急迫情境施壓，應先向本人查證。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 2
  }
  ,
  {
      "id": "final_boss_13",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "圖書館閱覽室裡，小凱大聲朗讀課文，被提醒後說「這是我的言論自由」。下列哪一種回應最恰當？",
      "options": [
          "只要是學生，在圖書館大聲說話完全沒關係，所以在圖書館大聲朗讀完全沒關係",
          "言論自由只保障成年人，小孩沒有",
          "圖書館可以立刻沒收他的手機並罰款十萬元",
          "自由的行使不能妨礙他人安寧，應遵守閱覽室規範"
      ],
      "answerHash": "bb655afc4969d4dd",
      "explanation": "自由權利的行使不得妨礙他人與公共利益，須遵守公共場所規範。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 2
  }
  ,
  {
      "id": "final_boss_14",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "改善校園周邊通學步道，中央與地方如何分工最恰當？",
      "options": [
          "地方負責制定全國交通法規，中央負責修補人行道，地方政府只要負責配合執行即可",
          "中央統籌政策與補助預算，地方依學校需求設置行人優先區",
          "中央完全聽從地方命令，地方說什麼就做什麼",
          "只要中央出錢，地方不需要做任何規劃"
      ],
      "answerHash": "f54eb64da709aa09",
      "explanation": "中央統籌規劃與預算，地方依在地需求設置設施，分工合作。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 2
  }
  ,
  {
      "id": "final_boss_15",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "經紀公司要求 14 歲練習生每天練到凌晨兩點、休學工作。下列哪一種判斷最正確？",
      "options": [
          "影響身心健康與受教權，可能觸犯兒少保護法規",
          "只要本人願意，再累都完全合法，法律不應該干涉個人的夢想追求",
          "薪水給得夠高就不算違法",
          "追求夢想是自由，法律不能管"
      ],
      "answerHash": "aef4231d5abba7d3",
      "explanation": "兒少身心健康與受教權受法律保護，過度工作可能觸法。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 2
  }
  ,
  {
      "id": "final_boss_16",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "清明節時，住在國外的家人透過線上祭祖參與家族追思。下列哪一種看法最恰當？",
      "options": [
          "線上祭祖不算祭祖，應該全面禁止",
          "傳統習俗必須原封不動，科技不能介入，科技介入祭祖會破壞傳統文化的意義",
          "方式改變了，但感恩追思的心意不變，兼顧便利",
          "線上祭祖是法律規定，人人都必須照做"
      ],
      "answerHash": "130a2f1e5eee1398",
      "explanation": "風俗變遷應尊重傳統心意，同時兼顧現代便利。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 2
  }
  ,
  {
      "id": "final_boss_17",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "某廟會深夜燃放大量鞭炮，居民抗議噪音，廟方主張宗教自由。下列哪一種處理最符合法治精神？",
      "options": [
          "宗教活動完全不受任何法律約束",
          "居民抗議就應該立刻拆除廟宇",
          "只要信徒人數夠多，就可以整夜放鞭炮，整夜燃放鞭炮也屬於信仰自由的一部分",
          "信仰自由受保障，但仍須遵守噪音等法規，兼顧居民安寧"
      ],
      "answerHash": "aaea3b25018b8579",
      "explanation": "宗教自由受憲法保障，但行使權利不得妨礙他人與公共利益。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 2
  }
  ,
  {
      "id": "final_boss_18",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "小芬經營影音頻道，想用網路上找到的音樂當背景音樂並開啟營利。下列哪一種做法正確？",
      "options": [
          "網路上的音樂都能自由下載營利，只要不收費就不會侵害任何人的權利",
          "只要影片不收費就不用管著作權",
          "把音樂速度改快一點就不算侵權",
          "先確認授權，未經允許不可公開圖利使用"
      ],
      "answerHash": "c849106c3a7c46c3",
      "explanation": "未經授權公開使用他人作品圖利，可能侵害著作權。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 2
  }
  ,
  {
      "id": "final_boss_19",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "居民發現社區路口的交通標線設計不良，常發生擦撞。下列哪一種做法最符合公民參與？",
      "options": [
          "向民意代表反映或向政府陳情，請求改善",
          "自己買油漆把標線重畫一次",
          "在路口放障礙物抗議，禁止車輛通行，這樣政府才會立刻注意到路口的問題",
          "忍耐不說，等政府自己發現"
      ],
      "answerHash": "cba790c5926aa517",
      "explanation": "公民可透過民代與陳情等合法管道反映問題、參與公共事務。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 2
  }
  ,
  {
      "id": "final_boss_20",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "是非題：為了維護圖書館秩序，館方可以直接沒收讀者的手機並罰款十萬元。",
      "options": [
          "✕ 錯誤",
          "○ 正確"
      ],
      "answerHash": "21fb03fab607066c",
      "explanation": "維護秩序須依法有據，館方不能任意沒收財物或罰款；保持安靜是公德心與場所規範。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 2
  }
  ,
  {
      "id": "final_boss_21",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "AI 技術快速發展，政府修法加重深偽詐騙刑責、學校教學生查證訊息。這最能說明什麼？",
      "options": [
          "科技越進步，法律就越不需要存在",
          "科技發展須兼顧倫理與法律，法律會隨新問題增修",
          "只要科技方便，倫理問題可以先不管，所以不需要再教學生查證網路訊息",
          "法律永遠不變，無法因應新科技"
      ],
      "answerHash": "ce44184249005886",
      "explanation": "科技發展應兼顧倫理與法律規範，法律會隨社會新問題增修調整。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 3
  }
  ,
  {
      "id": "final_boss_22",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "下列哪一組配對全部正確？",
      "options": [
          "立法院審判、司法院立法、行政院考試",
          "行政院提案、立法院立法、司法院審判",
          "監察院立法、考試院審判、行政院監督",
          "縣市議會立法全國法規、立法院監督地方施政"
      ],
      "answerHash": "a40505b3120258df",
      "explanation": "五院分工：行政執行提案、立法訂法、司法審判、考試選才、監察監督。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 3
  }
  ,
  {
      "id": "final_boss_23",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "推動行人優先政策時，下列哪一組做法最能展現中央、地方與公民的分工合作？",
      "options": [
          "中央訂法編預算、地方設行人優先區、公民透過民代反映需求",
          "中央包辦所有工程、地方與公民都不必參與，政府完全不需要訂定任何交通法規",
          "公民自己畫標線、政府完全不用負責",
          "地方制定全國法律、中央負責審判違規者"
      ],
      "answerHash": "0db23115630e4a9d",
      "explanation": "行人路權靠中央訂法編預算、地方設置設施、法院審判與公民參與共同守護。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 3
  }
  ,
  {
      "id": "final_boss_24",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "臺灣推動能源轉型，下列哪一種說法最能兼顧經濟、生態與供電穩定？",
      "options": [
          "全面改用燃煤發電，完全不考慮排碳問題，完全不需要考慮廢棄物處理的問題",
          "發展綠能並搭配儲能，建設前評估生態與居民影響",
          "立刻拆除所有發電設備，只靠節電生活",
          "綠能施工不必評估，蓋越多越好"
      ],
      "answerHash": "0b921b399b9c4f07",
      "explanation": "能源轉型須兼顧供電穩定、經濟發展與生態環境，綠能建設前應評估影響。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 3
  }
  ,
  {
      "id": "final_boss_25",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "生物複製技術能保育瀕危物種，卻也引發倫理爭議。下列哪一種態度最恰當？",
      "options": [
          "只要能賺錢，倫理問題完全不用考慮，所有生物科技研究都應該立即停止",
          "所有生物科技都應該全面禁止研究",
          "技術完美無缺，不需要任何規範",
          "在倫理審查與法規規範下審慎運用科技"
      ],
      "answerHash": "1fc51f9cdc081e9d",
      "explanation": "新科技的運用須兼顧倫理與法規，政府應即時更新規範。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 3
  }
  ,
  {
      "id": "final_boss_26",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "下列哪一組行為全部違反網路相關法規或規範？",
      "options": [
          "分享自己拍的照片、理性留言討論、購買正版電子書閱讀",
          "破解登入他人雲端、販售複製的正版電子書、用 AI 變造同學影像取笑",
          "向公信力單位查證訊息、尊重他人肖像、註明素材出處",
          "接到借錢電話先查證、不隨意轉傳不明訊息、保護個人密碼，並把惡搞影片傳給全班同學觀看"
      ],
      "answerHash": "4063f65c2b7d0afa",
      "explanation": "入侵他人帳號、盜版販售、深偽取笑他人都違反法規或規範。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 3
  }
  ,
  {
      "id": "final_boss_27",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "「享受權利也要盡義務」這句話，最能用下列哪一組例子說明？",
      "options": [
          "只享受公共建設，完全不用繳任何稅",
          "使用學校與公園等公共建設，同時依法納稅",
          "繳稅是少數人的事，與公共建設無關",
          "公共建設由政府免費提供，不需要稅金，公共建設的經費完全不需要稅金支持"
      ],
      "answerHash": "411812b569592a21",
      "explanation": "稅金用於學校、公園、醫療等公共建設，權利與義務彼此循環。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 3
  }
  ,
  {
      "id": "final_boss_28",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "下列哪一條「民主監督鏈」最正確？",
      "options": [
          "人民選出民代、民代監督政府、政府依法施政並受法院與監察監督",
          "政府監督人民、人民不能表達任何意見",
          "民代負責審判、法院負責立法、政府負責選舉，人民不需要透過選舉表達意見",
          "人民直接審判案件、政府負責制定所有法律"
      ],
      "answerHash": "225edce4141abe1b",
      "explanation": "民主政治透過選舉、民代監督、依法行政與司法監察制衡運作。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 3
  }
  ,
  {
      "id": "final_boss_29",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 2,
      "stem": "下列哪一組生活實踐最符合「永續發展」？",
      "options": [
          "選節能標章家電、隨手關燈、支持在地綠能與回收",
          "全天開冷氣、隨意掩埋廢棄太陽能板、浪費食物，讓廢棄物自然分解就好",
          "只買最便宜的產品，完全不考慮環境",
          "把垃圾丟進河裡，讓水沖走就好"
      ],
      "answerHash": "fa789b6ba1ec7eb2",
      "explanation": "節能減碳、妥善處理廢棄物與支持綠能，都是永續生活的實踐。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 3
  }
  ,
  {
      "id": "final_boss_30",
      "zoneId": "zone_final_boss",
      "source": "115學年度六上社會期末評量概念改寫（期末總複習）",
      "difficulty": 3,
      "stem": "打敗暗黑知識的關鍵，下列哪一種態度最正確？",
      "options": [
          "把所有答案背下來，不需要理解為什麼，考試時能寫出答案就已經足夠",
          "只相信聳動標題，查證太浪費時間",
          "知識只是考試用的，生活上完全用不到",
          "把知識用來思考、查證與解決問題，而不只是背誦答案"
      ],
      "answerHash": "03895d7862224e0f",
      "explanation": "知識的真諦在於理解、查證與運用；只背誦而不思考，正是暗黑知識的力量來源。",
      "landmarkId": "lm_return_gate",
      "segment": 0,
      "phase": 3
  }
];

  root.u3HashAnswer = u3HashAnswer;
  root.U3_QUESTIONS = U3_QUESTIONS;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { u3HashAnswer: u3HashAnswer, U3_QUESTIONS: U3_QUESTIONS };
  }
})(typeof window !== "undefined" ? window : globalThis);
