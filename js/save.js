/**
 * 六上社會第三單元 ARPG — 雲端存檔（Firebase RTDB）＋ 本機雙寫 ＋ 多班級隔離 ＋ 3 紀錄檔管理 ＋ 離線存檔碼 ＋ 教師 CSV 匯出
 * 檔案：js/save.js
 * 匯出：window.U3_SAVE
 */
(function () {
  'use strict';

  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyA-5cxuRMNKRftvKcJ7MB2EpQa2A6K0NxU',
    authDomain: 'lingyi-607.firebaseapp.com',
    databaseURL: 'https://lingyi-607-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'lingyi-607',
    storageBucket: 'lingyi-607.firebasestorage.app',
    messagingSenderId: '834382942899',
    appId: '1:834382942899:web:5b4b2192c1875ee995d6c6',
    measurementId: 'G-00K9V4RPP0'
  };

  const DEFAULT_CLASS = '607';
  const GUEST_CLASS = 'GUEST';
  const RTDB_STUDENTS_PATH = 'lingyi_607/social_u3_arpg/students';
  const RTDB_CLASSES_PREFIX = 'lingyi_607/social_u3_arpg/classes';
  const RTDB_GUESTS_PATH = 'lingyi_607/social_u3_arpg/guests';
  const RTDB_AUDIT_PATH = 'lingyi_607/social_u3_arpg/audit';
  const RTDB_GUESTS_AUDIT_PATH = 'lingyi_607/social_u3_arpg/guests_audit';
  const LOCAL_PREFIX = 'social6a_u3_arpg_save_v1_';
  const LOCAL_CLASS_PREFIX = 'social6a_u3_arpg_save_v2_';
  const LOCAL_GUEST_PREFIX = 'social6a_u3_arpg_guest_v1_';
  const LOCAL_AUDIT_PREFIX = 'social6a_u3_arpg_audit_v1_';
  const LOCAL_SESSION_PING_KEY = 'social6a_u3_arpg_session_ping_v1';
  const LOCAL_LAST_SEAT_KEY = 'social6a_u3_arpg_last_seat_v1';
  const LOCAL_LAST_CLASS_KEY = 'social6a_u3_arpg_last_class_v1';
  const LOCAL_LAST_GUEST_KEY = 'social6a_u3_arpg_last_guest_v1';
  const SCHEMA_VERSION = 2;
  const SLOT_IDS = ['1', '2', '3'];
  const THROTTLE_MS = 45000;
  const MAX_AUDIT_LOGS = 15;
  const MAX_AUDIT_SNAPSHOTS = 5;
  const AUDIT_LOG_MERGE_MS = 5 * 60 * 1000;
  const AUDIT_SAVE_THROTTLE_MS = 2 * 60 * 1000;

  let rtdb = null;
  let dirty = false;
  let lastCloudWriteMs = 0;
  let lastAuditSaveMs = 0;
  let lastSnapScore = -1;
  let lastAuditAcctKey = '';
  let flushTimer = null;
  let activeStateGetter = null;
  let loadCompleted = false;
  const CLIENT_SESSION_ID = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  let sessionTakenOver = false;
  let sessionWatchRef = null;
  let sessionWatchHandler = null;
  let sessionDeviceWatchRef = null;
  let sessionDeviceWatchHandler = null;
  let latestCloudSessionDevice = '';
  let sessionGuardAcctKey = '';
  let sessionStorageHandler = null;
  let sessionClaimInFlight = false;
  let sessionClaimPromise = null;
  let sessionConflictCb = null;

  function ensureRtdb() {
    if (rtdb) return rtdb;
    if (typeof firebase !== 'undefined' && firebase.database) {
      try {
        if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
        rtdb = firebase.database();
      } catch (_err) {
        rtdb = null;
      }
    }
    return rtdb;
  }

  /** Firebase RTDB 空陣列省略與稀疏陣列相容轉換 */
  function normalizeList(val) {
    if (!val) return [];
    if (Array.isArray(val)) return val.filter(function (x) { return x !== null && x !== undefined; });
    if (typeof val === 'object') {
      return Object.keys(val)
        .sort(function (a, b) { return Number(a) - Number(b); })
        .map(function (k) { return val[k]; })
        .filter(function (x) { return x !== null && x !== undefined; });
    }
    return [];
  }

  function normalizeClassCode(raw) {
    const cleaned = String(raw || '')
      .trim()
      .toUpperCase()
      .replace(/[.#$\[\]\/\s]+/g, '')
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 8);
    return cleaned;
  }

  function resolveClassCode(raw) {
    return normalizeClassCode(raw) || DEFAULT_CLASS;
  }

  function isGuestClass(cc) {
    return resolveClassCode(cc) === GUEST_CLASS;
  }

  function normalizeSeatNo(raw) {
    const digits = String(raw || '').replace(/\D+/g, '');
    if (!digits) return '';
    const num = parseInt(digits, 10);
    if (isNaN(num) || num < 1 || num > 99) return '';
    return num < 10 ? '0' + num : String(num);
  }

  function normalizeGuestId(raw) {
    const cleaned = String(raw || '')
      .trim()
      .replace(/[.#$\[\]\/\s\x00-\x1f\x7f]+/g, '')
      .replace(/[A-Z]/g, function (ch) { return ch.toLowerCase(); })
      .slice(0, 12);
    return cleaned.length >= 2 ? cleaned : '';
  }

  function normalizeAccountId(raw, classCode) {
    return isGuestClass(classCode) ? normalizeGuestId(raw) : normalizeSeatNo(raw);
  }

  function normalizeSlotId(raw) {
    const s = String(raw || '1').trim();
    return SLOT_IDS.indexOf(s) !== -1 ? s : '1';
  }

  function getRtdbStudentsPath(classCode) {
    const cc = resolveClassCode(classCode);
    if (cc === GUEST_CLASS) return RTDB_GUESTS_PATH;
    return cc === DEFAULT_CLASS ? RTDB_STUDENTS_PATH : (RTDB_CLASSES_PREFIX + '/' + cc + '/students');
  }

  function getRtdbAuditPath(classCode) {
    const cc = resolveClassCode(classCode);
    if (cc === GUEST_CLASS) return RTDB_GUESTS_AUDIT_PATH;
    return cc === DEFAULT_CLASS ? RTDB_AUDIT_PATH : (RTDB_CLASSES_PREFIX + '/' + cc + '/audit');
  }

  function getLocalAuditKey(seatNo, classCode) {
    const cc = resolveClassCode(classCode);
    const s = normalizeAccountId(seatNo, cc);
    if (!s) return '';
    const testPrefix = window.U3_TEST_MODE ? 'test_' : '';
    return testPrefix + LOCAL_AUDIT_PREFIX + cc + '_' + s;
  }

  function detectDeviceLabel() {
    try {
      if (typeof navigator === 'undefined') return '瀏覽器';
      const ua = String(navigator.userAgent || '');
      if (/iPad/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'iPad';
      if (/iPhone|iPod/i.test(ua)) return 'iPhone';
      if (/CrOS/i.test(ua)) return 'Chromebook';
      if (/Android/i.test(ua)) return /Mobile/i.test(ua) ? 'Android手機' : 'Android平板';
      if (/Windows/i.test(ua)) return 'Windows電腦';
      if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac電腦';
      return '瀏覽器';
    } catch (_err) {
      return '瀏覽器';
    }
  }

  function getLocalSaveKey(seatNo, classCode) {
    const cc = resolveClassCode(classCode);
    const s = normalizeAccountId(seatNo, cc);
    if (!s) return '';
    const testPrefix = window.U3_TEST_MODE ? 'test_' : '';
    if (cc === GUEST_CLASS) return testPrefix + LOCAL_GUEST_PREFIX + s;
    return cc === DEFAULT_CLASS ? (testPrefix + LOCAL_PREFIX + s) : (testPrefix + LOCAL_CLASS_PREFIX + cc + '_' + s);
  }

  function fnv1a(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function normalizePinCode(raw) {
    const s = String(raw || '').trim();
    return /^\d{4}$/.test(s) ? s : '';
  }

  function hashPin(seatNo, pin4, classCode) {
    const cc = resolveClassCode(classCode);
    const base = normalizeAccountId(seatNo, cc) + '::u3pin::' + String(pin4 || '').trim();
    const s = cc === DEFAULT_CLASS ? base : (cc + '::' + base);
    return fnv1a(s) + fnv1a('r2:' + s);
  }

  function recoverPinFromHash(seatNo, pinHash, classCode) {
    const target = String(pinHash || '').trim();
    const cc = resolveClassCode(classCode);
    const seat = normalizeAccountId(seatNo || '', cc);
    if (!target || !seat) return '';
    for (let i = 0; i < 10000; i += 1) {
      const p4 = i < 10 ? '000' + i : (i < 100 ? '00' + i : (i < 1000 ? '0' + i : String(i)));
      if (hashPin(seat, p4, cc) === target) return p4;
    }
    return '';
  }

  function resolveAccountPin(rec, fallbackClassCode) {
    if (!rec || typeof rec !== 'object') return '';
    const direct = normalizePinCode(rec.pinCode);
    if (direct) return direct;
    if (!rec.pinHash) return '';
    return recoverPinFromHash(rec.seatNo, rec.pinHash, rec.classCode || fallbackClassCode);
  }

  const HERO_IDS = ['zhen', 'boy', 'girl'];
  const EQUIP_SLOTS = ['head', 'weapon', 'offhand', 'cape', 'aura'];

  function normalizeEquipMap(rawEq) {
    const src = (rawEq && typeof rawEq === 'object') ? rawEq : {};
    return {
      head: src.head || null,
      weapon: src.weapon || null,
      offhand: src.offhand || null,
      cape: src.cape || null,
      aura: src.aura || null
    };
  }

  function normalizeHeroEquipped(rawHeroEq, legacyEq, activeHeroId) {
    const hid = String(activeHeroId || 'zhen');
    const out = { zhen: normalizeEquipMap(null), boy: normalizeEquipMap(null), girl: normalizeEquipMap(null) };
    if (rawHeroEq && typeof rawHeroEq === 'object') {
      const seen = new Set();
      HERO_IDS.concat(Object.keys(rawHeroEq)).forEach(function (id) {
        if (!id || seen.has(id + '::done')) return;
        seen.add(id + '::done');
        const map = normalizeEquipMap(rawHeroEq[id]);
        EQUIP_SLOTS.forEach(function (slot) {
          const eqId = map[slot];
          if (eqId) {
            if (seen.has('eq::' + eqId)) map[slot] = null;
            else seen.add('eq::' + eqId);
          }
        });
        out[id] = map;
      });
    } else {
      out[hid] = normalizeEquipMap(legacyEq);
    }
    return out;
  }

  function normalizeSlotRecord(raw, slotId) {
    if (!raw || typeof raw !== 'object') return null;
    const hb = raw.heroBuild || {};
    if (!hb.buildLocked) return null;
    const p = raw.progress || {};
    const st = hb.stats || {};
    const activeHeroId = String(hb.heroId || 'zhen');
    const heroEquipped = normalizeHeroEquipped(p.heroEquipped, p.equipped, activeHeroId);
    const activeEquipped = normalizeEquipMap(heroEquipped[activeHeroId] || p.equipped);
    return {
      slotId: normalizeSlotId(raw.slotId || slotId),
      updatedAt: Number(raw.updatedAt || 0),
      heroBuild: {
        heroId: activeHeroId,
        stats: {
          pAtk: Number(st.pAtk || 5),
          pHp: Number(st.pHp || 5),
          pFocus: Number(st.pFocus || 5),
          pLuck: Number(st.pLuck || 5)
        },
        buildLocked: true,
        lockedAt: Number(hb.lockedAt || 0)
      },
      progress: {
        level: Math.max(1, Number(p.level || 1)),
        exp: Math.max(0, Number(p.exp || 0)),
        hp: Math.max(1, Number(p.hp || 95)),
        coins: Math.max(0, Number(p.coins || 0)),
        zone: String(p.zone || 'zone_1_energy'),
        pos: {
          x: Number((p.pos && p.pos.x) != null ? p.pos.x : 2),
          y: Number((p.pos && p.pos.y) != null ? p.pos.y : 4)
        },
        equipped: activeEquipped,
        heroEquipped: heroEquipped,
        inventory: normalizeList(p.inventory),
        defeatedBosses: normalizeList(p.defeatedBosses),
        finalPhantomsDefeated: normalizeList(p.finalPhantomsDefeated),
        finalCheckpointSeg: Math.max(0, Math.min(4, Number(p.finalCheckpointSeg || 0))),
        finalCorridorCleared: !!p.finalCorridorCleared,
        finalBossIntroSeen: !!p.finalBossIntroSeen,
        hellTier: Math.max(0, Number(p.hellTier || 0)),
        openedChests: normalizeList(p.openedChests),
        droppedEquip: (p.droppedEquip && typeof p.droppedEquip === 'object' && p.droppedEquip.eqId) ? {
          eqId: String(p.droppedEquip.eqId),
          name: String(p.droppedEquip.name || ''),
          slot: String(p.droppedEquip.slot || 'weapon'),
          zoneId: String(p.droppedEquip.zoneId || 'zone_1_energy'),
          x: Number(p.droppedEquip.x || 2),
          y: Number(p.droppedEquip.y || 3),
          prevHeroId: String(p.droppedEquip.prevHeroId || 'zhen'),
          droppedAtMs: Number(p.droppedEquip.droppedAtMs || 0)
        } : null,
        lostBossDrops: normalizeList(p.lostBossDrops),
        equalityGuardUsedZones: (p.equalityGuardUsedZones && typeof p.equalityGuardUsedZones === 'object') ? p.equalityGuardUsedZones : {},
        readLandmarks: (p.readLandmarks && typeof p.readLandmarks === 'object') ? p.readLandmarks : {},
        questionStats: (p.questionStats && typeof p.questionStats === 'object') ? p.questionStats : {},
        slowReadMode: !!p.slowReadMode,
        totalAnswered: Number(p.totalAnswered || 0),
        totalCorrect: Number(p.totalCorrect || 0),
        pendingTeacherGrant: (p.pendingTeacherGrant && typeof p.pendingTeacherGrant === 'object' && Number(p.pendingTeacherGrant.amount || 0) > 0) ? {
          amount: Math.max(1, Math.floor(Number(p.pendingTeacherGrant.amount || 0))),
          reason: String(p.pendingTeacherGrant.reason || '').slice(0, 60),
          grantedAt: Number(p.pendingTeacherGrant.grantedAt || 0)
        } : null
      }
    };
  }

  const MAX_DELETED_BACKUPS = 3;

  function normalizeDeletedBackups(rawList) {
    const arr = normalizeList(rawList);
    const out = [];
    arr.forEach(function (entry) {
      if (!entry || typeof entry !== 'object') return;
      const fromSid = normalizeSlotId(entry.fromSlotId || '1');
      const slotData = normalizeSlotRecord(entry.slotData, fromSid);
      if (!slotData) return;
      out.push({
        backupId: String(entry.backupId || ('bk_' + Number(entry.deletedAt || Date.now()) + '_' + fromSid)),
        deletedAt: Number(entry.deletedAt || 0),
        fromSlotId: fromSid,
        deletedBy: String(entry.deletedBy || 'student'),
        slotData: slotData
      });
    });
    out.sort(function (a, b) { return b.deletedAt - a.deletedAt; });
    return out.slice(0, MAX_DELETED_BACKUPS);
  }

  function pushDeletedBackup(acc, slotId, slotObj, deletedBy) {
    if (!acc || !slotObj || !slotObj.heroBuild || !slotObj.heroBuild.buildLocked) return;
    const fromSid = normalizeSlotId(slotId);
    const normalizedSlot = normalizeSlotRecord(slotObj, fromSid);
    if (!normalizedSlot) return;
    const list = normalizeDeletedBackups(acc.deletedBackups);
    const now = Date.now();
    list.unshift({
      backupId: 'bk_' + now + '_' + fromSid + '_' + Math.floor(Math.random() * 1000),
      deletedAt: now,
      fromSlotId: fromSid,
      deletedBy: String(deletedBy || 'student'),
      slotData: normalizedSlot
    });
    acc.deletedBackups = list.slice(0, MAX_DELETED_BACKUPS);
  }

  function createEmptyAccount(seatNo, pinHash, classCode, pinCode) {
    const cc = resolveClassCode(classCode);
    return {
      schemaVersion: SCHEMA_VERSION,
      classCode: cc,
      seatNo: normalizeAccountId(seatNo || '', cc),
      pinHash: String(pinHash || ''),
      pinCode: normalizePinCode(pinCode),
      updatedAt: Date.now(),
      activeSessionId: CLIENT_SESSION_ID,
      activeSessionAt: Date.now(),
      activeSessionDevice: detectDeviceLabel(),
      slots: { '1': null, '2': null, '3': null },
      deletedBackups: []
    };
  }

  /**
   * 統一規格化為 v2 帳號存檔；若讀入舊版 v1（根層含 heroBuild 且無 slots），自動無痛遷移至 slots['1']
   */
  function normalizeSaveRecord(raw, fallbackClassCode) {
    if (!raw || typeof raw !== 'object') return null;
    const classCode = resolveClassCode(raw.classCode || fallbackClassCode);
    const seatNo = normalizeAccountId(raw.seatNo || '', classCode);
    if (!seatNo) return null;
    const pinHash = String(raw.pinHash || '');
    const pinCode = normalizePinCode(raw.pinCode);
    const updatedAt = Number(raw.updatedAt || 0);

    if (raw.heroBuild && !raw.slots) {
      const migrated1 = normalizeSlotRecord({
        slotId: '1',
        updatedAt: updatedAt,
        heroBuild: raw.heroBuild,
        progress: raw.progress
      }, '1');
      return {
        schemaVersion: SCHEMA_VERSION,
        classCode: classCode,
        seatNo: seatNo,
        pinHash: pinHash,
        pinCode: pinCode,
        updatedAt: updatedAt,
        activeSessionId: String(raw.activeSessionId || ''),
        activeSessionAt: Number(raw.activeSessionAt || 0),
        activeSessionDevice: String(raw.activeSessionDevice || ''),
        slots: { '1': migrated1, '2': null, '3': null },
        deletedBackups: normalizeDeletedBackups(raw.deletedBackups)
      };
    }

    const rawSlots = raw.slots || {};
    return {
      schemaVersion: SCHEMA_VERSION,
      classCode: classCode,
      seatNo: seatNo,
      pinHash: pinHash,
      pinCode: pinCode,
      updatedAt: updatedAt,
      activeSessionId: String(raw.activeSessionId || ''),
      activeSessionAt: Number(raw.activeSessionAt || 0),
      activeSessionDevice: String(raw.activeSessionDevice || ''),
      slots: {
        '1': normalizeSlotRecord(rawSlots['1'], '1'),
        '2': normalizeSlotRecord(rawSlots['2'], '2'),
        '3': normalizeSlotRecord(rawSlots['3'], '3')
      },
      deletedBackups: normalizeDeletedBackups(raw.deletedBackups)
    };
  }

  function readLocalSave(seatNo, classCode) {
    const cc = resolveClassCode(classCode);
    const key = getLocalSaveKey(seatNo, cc);
    if (!key) return null;
    try {
      const txt = localStorage.getItem(key);
      if (!txt) return null;
      return normalizeSaveRecord(JSON.parse(txt), cc);
    } catch (_err) {
      return null;
    }
  }

  function writeLocalSave(record) {
    if (!record || !record.seatNo) return false;
    const cc = resolveClassCode(record.classCode);
    record.classCode = cc;
    const key = getLocalSaveKey(record.seatNo, cc);
    if (!key) return false;
    try {
      localStorage.setItem(key, JSON.stringify(record));
      if (!window.U3_TEST_MODE) {
        if (isGuestClass(cc)) {
          localStorage.setItem(LOCAL_LAST_GUEST_KEY, record.seatNo);
        } else {
          localStorage.setItem(LOCAL_LAST_SEAT_KEY, record.seatNo);
          localStorage.setItem(LOCAL_LAST_CLASS_KEY, cc);
        }
      }
      return true;
    } catch (_err) {
      return false;
    }
  }

  function getLastSeat() {
    try {
      return normalizeSeatNo(localStorage.getItem(LOCAL_LAST_SEAT_KEY) || '');
    } catch (_err) {
      return '';
    }
  }

  function getLastClass() {
    try {
      return resolveClassCode(localStorage.getItem(LOCAL_LAST_CLASS_KEY) || DEFAULT_CLASS);
    } catch (_err) {
      return DEFAULT_CLASS;
    }
  }

  function getLastGuestId() {
    try {
      return normalizeGuestId(localStorage.getItem(LOCAL_LAST_GUEST_KEY) || '');
    } catch (_err) {
      return '';
    }
  }

  /**
   * 啟動讀取單筆學生帳號存檔（含 4 秒超時保護與 localStorage 較新比對）
   * 607 班嚴格保留既有 Firebase RTDB 路徑；其他班級完全隔離至 classes/{classCode}/students/{seatNo}；訪客隔離至 guests/{guestId}
   */
  function loadStudentStateOnce(seatNo, classCode, opts) {
    loadCompleted = false;
    const preferCloud = !!(opts && opts.preferCloud);
    const cc = resolveClassCode(classCode);
    const s = normalizeAccountId(seatNo, cc);
    const localRec = readLocalSave(s, cc);
    const db = ensureRtdb();

    if (!s) {
      loadCompleted = true;
      return Promise.resolve({ record: null, source: 'none' });
    }
    if (window.U3_TEST_MODE) {
      loadCompleted = true;
      return Promise.resolve({ record: localRec, source: localRec ? 'test_local' : 'none' });
    }
    if (!db) {
      loadCompleted = true;
      return Promise.resolve({ record: localRec, source: localRec ? 'local' : 'none' });
    }

    return new Promise(function (resolve) {
      let settled = false;
      const timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        loadCompleted = true;
        resolve({ record: localRec, source: localRec ? 'local_timeout' : 'none' });
      }, 4000);

      db.ref(getRtdbStudentsPath(cc) + '/' + s).once('value').then(function (snap) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        const cloudRec = normalizeSaveRecord(snap.val(), cc);
        loadCompleted = true;

        if (cloudRec && localRec) {
          const cloudScore = computeAccountProgressScore(cloudRec);
          const localScore = computeAccountProgressScore(localRec);
          if (!preferCloud && localRec.pinHash === cloudRec.pinHash && localRec.updatedAt > cloudRec.updatedAt && localScore > cloudScore + 15) {
            resolve({ record: localRec, source: 'local_newer' });
          } else {
            writeLocalSave(cloudRec);
            resolve({ record: cloudRec, source: 'cloud' });
          }
        } else if (cloudRec) {
          writeLocalSave(cloudRec);
          resolve({ record: cloudRec, source: 'cloud' });
        } else {
          resolve({ record: localRec, source: localRec ? 'local' : 'none' });
        }
      }).catch(function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        loadCompleted = true;
        resolve({ record: localRec, source: localRec ? 'local_err' : 'none' });
      });
    });
  }

  function markLoadReady() {
    loadCompleted = true;
  }

  function computeSlotProgressScore(sl) {
    if (!sl || !sl.heroBuild || !sl.heroBuild.buildLocked) return 0;
    const p = sl.progress || {};
    const hell = Math.max(0, Number(p.hellTier || 0));
    const lv = Math.max(1, Number(p.level || 1));
    const exp = Math.max(0, Number(p.exp || 0));
    const ans = Math.max(0, Number(p.totalAnswered || 0));
    const bosses = Array.isArray(p.defeatedBosses) ? p.defeatedBosses.length : 0;
    const lms = p.readLandmarks ? Object.keys(p.readLandmarks).length : 0;
    const inv = Array.isArray(p.inventory) ? p.inventory.length : 0;
    const droppedCount = (p.droppedEquip && typeof p.droppedEquip === 'object' && p.droppedEquip.eqId) ? 1 : 0;
    const finalCleared = p.finalCorridorCleared ? 1 : 0;
    return hell * 100000 + finalCleared * 15000 + lv * 500 + bosses * 250 + (inv + droppedCount) * 120 + lms * 60 + ans * 10 + Math.floor(exp / 20);
  }

  function computeAccountProgressScore(acc) {
    if (!acc || !acc.slots) return 0;
    let total = 0;
    SLOT_IDS.forEach(function (sid) {
      total += computeSlotProgressScore(acc.slots[sid]);
    });
    return total;
  }

  function isMajorSlotRegression(curSl, nextSl) {
    if (!curSl || !curSl.heroBuild || !curSl.heroBuild.buildLocked) return false;
    if (!nextSl || !nextSl.heroBuild || !nextSl.heroBuild.buildLocked) return true;
    const cp = curSl.progress || {};
    const np = nextSl.progress || {};
    const cHell = Math.max(0, Number(cp.hellTier || 0));
    const nHell = Math.max(0, Number(np.hellTier || 0));
    if (nHell > cHell) return false; // 進入更高地獄層（Boss 重置屬正常進度）
    if (nHell < cHell) return true;
    const cLv = Math.max(1, Number(cp.level || 1));
    const nLv = Math.max(1, Number(np.level || 1));
    if (nLv < cLv) return true;
    const cAns = Math.max(0, Number(cp.totalAnswered || 0));
    const nAns = Math.max(0, Number(np.totalAnswered || 0));
    if (nAns + 5 < cAns) return true;
    const cBoss = Array.isArray(cp.defeatedBosses) ? cp.defeatedBosses.length : 0;
    const nBoss = Array.isArray(np.defeatedBosses) ? np.defeatedBosses.length : 0;
    if (nBoss < cBoss) return true;
    const cLm = cp.readLandmarks ? Object.keys(cp.readLandmarks).length : 0;
    const nLm = np.readLandmarks ? Object.keys(np.readLandmarks).length : 0;
    if (nLm < cLm) return true;
    return false;
  }

  function isMajorAccountRegression(curAcc, nextAcc) {
    if (!curAcc || !curAcc.slots) return false;
    for (let i = 0; i < SLOT_IDS.length; i += 1) {
      const sid = SLOT_IDS[i];
      if (isMajorSlotRegression(curAcc.slots[sid], nextAcc && nextAcc.slots ? nextAcc.slots[sid] : null)) {
        return true;
      }
    }
    return false;
  }

  function summarizeBestSlot(acc) {
    let best = null;
    let bestScore = -1;
    let totalScore = 0;
    if (acc && acc.slots) {
      SLOT_IDS.forEach(function (sid) {
        const sl = acc.slots[sid];
        if (!sl || !sl.heroBuild || !sl.heroBuild.buildLocked) return;
        const sc = computeSlotProgressScore(sl);
        totalScore += sc;
        if (sc > bestScore) {
          bestScore = sc;
          const p = sl.progress || {};
          best = {
            slotId: sid,
            heroId: String(sl.heroBuild.heroId || 'zhen'),
            level: Math.max(1, Number(p.level || 1)),
            hellTier: Math.max(0, Number(p.hellTier || 0)),
            totalAnswered: Math.max(0, Number(p.totalAnswered || 0)),
            bosses: Array.isArray(p.defeatedBosses) ? p.defeatedBosses.length : 0,
            equipCount: Array.isArray(p.inventory) ? p.inventory.length : 0
          };
        }
      });
    }
    const base = best || {
      slotId: '1',
      heroId: 'zhen',
      level: 1,
      hellTier: 0,
      totalAnswered: 0,
      bosses: 0,
      equipCount: 0
    };
    base.score = totalScore;
    return base;
  }

  function cloneAccountForSnapshot(acc) {
    if (!acc) return null;
    const norm = normalizeSaveRecord(acc, acc.classCode);
    if (!norm) return null;
    norm.deletedBackups = [];
    try {
      return JSON.parse(JSON.stringify(norm));
    } catch (_err) {
      return norm;
    }
  }

  function normalizeAuditRecord(raw, seatNo, classCode) {
    const cc = resolveClassCode((raw && raw.classCode) || classCode);
    const s = normalizeAccountId((raw && raw.seatNo) || seatNo || '', cc);
    const src = (raw && typeof raw === 'object') ? raw : {};
    const logs = normalizeList(src.logs).filter(function (x) { return x && typeof x === 'object'; });
    logs.sort(function (a, b) { return Number(b.ts || 0) - Number(a.ts || 0); });
    const snapshots = normalizeList(src.snapshots).filter(function (x) { return x && typeof x === 'object' && x.accountData; });
    snapshots.sort(function (a, b) { return Number(b.savedAt || 0) - Number(a.savedAt || 0); });
    return {
      seatNo: s,
      classCode: cc,
      logs: logs.slice(0, MAX_AUDIT_LOGS),
      snapshots: snapshots.slice(0, MAX_AUDIT_SNAPSHOTS)
    };
  }

  function pruneSnapshots(rawSnaps) {
    const list = normalizeList(rawSnaps).filter(function (x) { return x && typeof x === 'object' && x.accountData; });
    list.sort(function (a, b) { return Number(b.savedAt || 0) - Number(a.savedAt || 0); });
    const deduped = [];
    list.forEach(function (snap) {
      const sc = Number(snap.score || 0);
      const t = Number(snap.savedAt || 0);
      const dup = deduped.some(function (existing) {
        return Number(existing.score || 0) === sc && Math.abs(Number(existing.savedAt || 0) - t) < 60000;
      });
      if (!dup) deduped.push(snap);
    });
    if (deduped.length <= MAX_AUDIT_SNAPSHOTS) return deduped;
    let bestIdx = 0;
    let bestScore = -1;
    deduped.forEach(function (snap, idx) {
      const sc = Number(snap.score || 0);
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = idx;
      }
    });
    const bestSnap = deduped[bestIdx];
    const kept = [bestSnap];
    for (let i = 0; i < deduped.length && kept.length < MAX_AUDIT_SNAPSHOTS; i += 1) {
      if (i !== bestIdx) kept.push(deduped[i]);
    }
    kept.sort(function (a, b) { return Number(b.savedAt || 0) - Number(a.savedAt || 0); });
    return kept;
  }

  function readLocalAudit(seatNo, classCode) {
    const key = getLocalAuditKey(seatNo, classCode);
    if (!key) return normalizeAuditRecord(null, seatNo, classCode);
    try {
      const txt = localStorage.getItem(key);
      if (!txt) return normalizeAuditRecord(null, seatNo, classCode);
      return normalizeAuditRecord(JSON.parse(txt), seatNo, classCode);
    } catch (_err) {
      return normalizeAuditRecord(null, seatNo, classCode);
    }
  }

  function writeLocalAudit(auditRec) {
    if (!auditRec || !auditRec.seatNo) return false;
    const key = getLocalAuditKey(auditRec.seatNo, auditRec.classCode);
    if (!key) return false;
    try {
      localStorage.setItem(key, JSON.stringify(auditRec));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function applyAuditMutation(currentRaw, normAcc, seatNo, classCode, opts) {
    const options = opts || {};
    const now = Number(options.nowMs || Date.now());
    const evt = String(options.event || 'save');
    const sessId = String(options.sessionId || CLIENT_SESSION_ID);
    const device = String(options.device || detectDeviceLabel());
    const audit = normalizeAuditRecord(currentRaw, seatNo, classCode);
    const summary = summarizeBestSlot(normAcc);
    const score = summary.score;

    const entry = {
      ts: now,
      event: evt,
      sessionId: sessId,
      device: device,
      slotId: summary.slotId,
      heroId: summary.heroId,
      level: summary.level,
      hellTier: summary.hellTier,
      totalAnswered: summary.totalAnswered,
      bosses: summary.bosses,
      equipCount: summary.equipCount,
      score: score
    };
    if (options.grantAmount) entry.grantAmount = Math.floor(Number(options.grantAmount));
    if (options.grantReason) entry.grantReason = String(options.grantReason).slice(0, 60);

    const prevLog = audit.logs.length > 0 ? audit.logs[0] : null;
    if (evt === 'save' && prevLog && prevLog.event === 'save' && prevLog.sessionId === sessId && (now - Number(prevLog.ts || 0)) < AUDIT_LOG_MERGE_MS) {
      audit.logs[0] = entry;
    } else {
      audit.logs.unshift(entry);
      if (audit.logs.length > MAX_AUDIT_LOGS) audit.logs = audit.logs.slice(0, MAX_AUDIT_LOGS);
    }

    if (options.saveSnapshot && score > 0) {
      const snapClone = cloneAccountForSnapshot(normAcc);
      if (snapClone) {
        const snap = {
          snapId: 'sn_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          savedAt: now,
          reason: String(options.snapshotReason || evt),
          sessionId: String(options.snapshotSessionId || sessId),
          device: String(options.snapshotDevice || device),
          score: score,
          summary: summary,
          accountData: snapClone
        };
        audit.snapshots.unshift(snap);
        audit.snapshots = pruneSnapshots(audit.snapshots);
      }
    }
    return audit;
  }

  function recordStudentAudit(accountRec, opts) {
    if (!accountRec || !accountRec.seatNo) return Promise.resolve(false);
    const cc = resolveClassCode(accountRec.classCode);
    const normAcc = normalizeSaveRecord(accountRec, cc);
    if (!normAcc || !normAcc.seatNo) return Promise.resolve(false);

    if (window.U3_TEST_MODE) {
      const curLocal = readLocalAudit(normAcc.seatNo, cc);
      const nextLocal = applyAuditMutation(curLocal, normAcc, normAcc.seatNo, cc, opts);
      writeLocalAudit(nextLocal);
      return Promise.resolve(true);
    }

    const db = ensureRtdb();
    if (!db) {
      const curLocal = readLocalAudit(normAcc.seatNo, cc);
      writeLocalAudit(applyAuditMutation(curLocal, normAcc, normAcc.seatNo, cc, opts));
      return Promise.resolve(false);
    }

    return db.ref(getRtdbAuditPath(cc) + '/' + normAcc.seatNo).transaction(function (current) {
      return applyAuditMutation(current, normAcc, normAcc.seatNo, cc, opts);
    }).then(function (txRes) {
      if (txRes && txRes.snapshot) {
        const val = txRes.snapshot.val();
        if (val) writeLocalAudit(normalizeAuditRecord(val, normAcc.seatNo, cc));
      }
      return !!(txRes && txRes.committed);
    }).catch(function () {
      return false;
    });
  }

  function resetAuditTrackerForAccount(seatNo, classCode) {
    const key = resolveClassCode(classCode) + '::' + String(seatNo || '');
    if (key !== lastAuditAcctKey) {
      lastAuditAcctKey = key;
      lastAuditSaveMs = 0;
      lastSnapScore = -1;
    }
  }

  function maybeRecordAuditOnSave(record, force, myScore) {
    const cc = resolveClassCode(record.classCode);
    resetAuditTrackerForAccount(record.seatNo, cc);
    const now = Date.now();
    const shouldSaveLog = !!force || (now - lastAuditSaveMs >= AUDIT_SAVE_THROTTLE_MS) || (myScore >= lastSnapScore + 50);
    if (!shouldSaveLog) return;
    const shouldSnap = myScore > 0 && myScore > lastSnapScore;
    lastAuditSaveMs = now;
    if (shouldSnap) lastSnapScore = myScore;
    recordStudentAudit(record, {
      event: 'save',
      saveSnapshot: shouldSnap,
      snapshotReason: 'high_water'
    });
  }

  function loadStudentAuditOnce(seatNo, classCode) {
    const cc = resolveClassCode(classCode);
    const s = normalizeAccountId(seatNo, cc);
    const localAudit = readLocalAudit(s, cc);
    if (!s) return Promise.resolve(localAudit);
    if (window.U3_TEST_MODE) return Promise.resolve(localAudit);
    const db = ensureRtdb();
    if (!db) return Promise.resolve(localAudit);
    return db.ref(getRtdbAuditPath(cc) + '/' + s).once('value').then(function (snap) {
      const val = snap.val();
      if (!val) return localAudit;
      const norm = normalizeAuditRecord(val, s, cc);
      writeLocalAudit(norm);
      return norm;
    }).catch(function () {
      return localAudit;
    });
  }

  function restoreStudentSnapshot(seatNo, snapId, classCode) {
    const cc = resolveClassCode(classCode);
    const s = normalizeAccountId(seatNo, cc);
    const targetSnapId = String(snapId || '').trim();
    if (!s || !targetSnapId) return Promise.resolve({ ok: false, error: '無效的座號或快照編號' });
    return loadStudentAuditOnce(s, cc).then(function (audit) {
      const snaps = normalizeList(audit && audit.snapshots);
      const found = snaps.find(function (sn) { return sn && sn.snapId === targetSnapId; });
      if (!found || !found.accountData) {
        return { ok: false, error: '找不到該筆雲端快照（可能已被清除）' };
      }
      return loadAccountForTeacherOnce(s, cc).then(function (curAcc) {
        const preBackupPromise = (curAcc && computeAccountProgressScore(curAcc) > 0)
          ? recordStudentAudit(curAcc, {
            event: 'pre_restore',
            saveSnapshot: true,
            snapshotReason: 'pre_restore',
            sessionId: (curAcc.activeSessionId || 'teacher_pre_restore'),
            device: detectDeviceLabel()
          })
          : Promise.resolve(true);

        return preBackupPromise.then(function () {
          const restored = normalizeSaveRecord(found.accountData, cc);
          if (!restored) return { ok: false, error: '快照資料損毀，無法還原' };
          restored.classCode = cc;
          restored.seatNo = s;
          if (curAcc) {
            if (curAcc.pinHash) restored.pinHash = curAcc.pinHash;
            if (curAcc.pinCode) restored.pinCode = curAcc.pinCode;
            restored.deletedBackups = normalizeDeletedBackups(curAcc.deletedBackups);
          }
          const now = Date.now();
          restored.updatedAt = now;
          restored.activeSessionId = 'teacher_restore_' + now.toString(36);
          restored.activeSessionAt = now;
          restored.activeSessionDevice = '教師後臺';
          return persistTeacherAccountUpdate(restored).then(function (res) {
            if (!res || !res.ok) return res || { ok: false, error: '雲端還原寫入失敗' };
            return recordStudentAudit(restored, {
              event: 'restore',
              saveSnapshot: false,
              sessionId: restored.activeSessionId,
              device: '教師後臺'
            }).then(function () {
              res.summary = found.summary || summarizeBestSlot(restored);
              return res;
            });
          });
        });
      });
    });
  }

  function teacherGrantCoins(seatNo, slotId, amount, reason, classCode) {
    const cc = resolveClassCode(classCode);
    const s = normalizeAccountId(seatNo, cc);
    const sid = normalizeSlotId(slotId);
    const amt = Math.floor(Number(amount));
    if (!s) return Promise.resolve({ ok: false, error: '無效的座號' });
    if (!isFinite(amt) || amt < 1 || amt > 999999) {
      return Promise.resolve({ ok: false, error: '補償金幣須為 1 ～ 999,999 之間的整數' });
    }
    const cleanReason = String(reason || '教師補償').trim().slice(0, 60) || '教師補償';
    return loadAccountForTeacherOnce(s, cc).then(function (acc) {
      if (!acc || !acc.slots || !acc.slots[sid]) {
        return { ok: false, error: '找不到該生的紀錄檔 ' + sid };
      }
      const slot = acc.slots[sid];
      if (!slot.progress) slot.progress = {};
      const beforeCoins = Math.max(0, Number(slot.progress.coins || 0));
      const afterCoins = beforeCoins + amt;
      const now = Date.now();
      slot.progress.coins = afterCoins;
      slot.progress.pendingTeacherGrant = {
        amount: amt,
        reason: cleanReason,
        grantedAt: now
      };
      slot.updatedAt = now;
      acc.updatedAt = now;
      acc.activeSessionId = 'teacher_grant_' + now.toString(36);
      acc.activeSessionAt = now;
      acc.activeSessionDevice = '教師後臺';
      return persistTeacherAccountUpdate(acc).then(function (res) {
        if (!res || !res.ok) return res || { ok: false, error: '雲端補償寫入失敗' };
        return recordStudentAudit(acc, {
          event: 'teacher_grant',
          saveSnapshot: false,
          sessionId: acc.activeSessionId,
          device: '教師後臺',
          grantAmount: amt,
          grantReason: cleanReason
        }).then(function () {
          return {
            ok: true,
            account: acc,
            slotId: sid,
            beforeCoins: beforeCoins,
            afterCoins: afterCoins,
            amount: amt,
            reason: cleanReason
          };
        });
      });
    });
  }

  function markSessionTakenOver(_reason, _cloudSessionId, _cloudDevice) {
    if (sessionTakenOver) return;
    sessionTakenOver = true;
    dirty = false;
    stopAutoSaveLoop();
    const sid = String(_cloudSessionId || '');
    const dev = String(_cloudDevice || (sid.indexOf('teacher_') === 0 ? '教師後臺' : latestCloudSessionDevice) || '');
    if (typeof sessionConflictCb === 'function') {
      try { sessionConflictCb(_reason, _cloudSessionId, dev); } catch (_e) {}
    }
  }

  function stopSessionGuard() {
    if (sessionWatchRef && sessionWatchHandler) {
      try { sessionWatchRef.off('value', sessionWatchHandler); } catch (_e) {}
    }
    if (sessionDeviceWatchRef && sessionDeviceWatchHandler) {
      try { sessionDeviceWatchRef.off('value', sessionDeviceWatchHandler); } catch (_e) {}
    }
    if (sessionStorageHandler && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      try { window.removeEventListener('storage', sessionStorageHandler); } catch (_e) {}
    }
    sessionWatchRef = null;
    sessionWatchHandler = null;
    sessionDeviceWatchRef = null;
    sessionDeviceWatchHandler = null;
    latestCloudSessionDevice = '';
    sessionGuardAcctKey = '';
    sessionStorageHandler = null;
    sessionClaimInFlight = false;
    sessionClaimPromise = null;
    sessionConflictCb = null;
    sessionTakenOver = false;
  }

  function claimActiveSession(seatNo, classCode, onConflict) {
    stopSessionGuard();
    sessionConflictCb = typeof onConflict === 'function' ? onConflict : null;
    const cc = resolveClassCode(classCode);
    const s = normalizeAccountId(seatNo, cc);
    if (!s) return Promise.resolve(true);

    // 同瀏覽器多分頁廣播互踢（離線與測試沙盒同樣生效）
    sessionGuardAcctKey = cc + '::' + s;
    const myDev = detectDeviceLabel();
    try {
      localStorage.setItem(LOCAL_SESSION_PING_KEY, JSON.stringify({
        acctKey: sessionGuardAcctKey,
        sessionId: CLIENT_SESSION_ID,
        device: myDev,
        ts: Date.now()
      }));
    } catch (_e) {}
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      sessionStorageHandler = function (ev) {
        if (!ev || ev.key !== LOCAL_SESSION_PING_KEY || !ev.newValue) return;
        try {
          const payload = JSON.parse(ev.newValue);
          if (payload && payload.acctKey === sessionGuardAcctKey && payload.sessionId && payload.sessionId !== CLIENT_SESSION_ID) {
            markSessionTakenOver('same_browser_tab', payload.sessionId, payload.device || myDev);
          }
        } catch (_e) {}
      };
      window.addEventListener('storage', sessionStorageHandler);
    }

    if (window.U3_TEST_MODE) return Promise.resolve(true);
    const db = ensureRtdb();
    if (!db) return Promise.resolve(true);
    const nodeRef = db.ref(getRtdbStudentsPath(cc) + '/' + s);
    const watchRef = nodeRef.child('activeSessionId');
    const devWatchRef = nodeRef.child('activeSessionDevice');
    sessionWatchRef = watchRef;
    sessionDeviceWatchRef = devWatchRef;
    sessionDeviceWatchHandler = function (snap) {
      const dv = snap.val();
      if (dv) latestCloudSessionDevice = String(dv);
    };
    sessionWatchHandler = function (snap) {
      const val = snap.val();
      if (val && val !== CLIENT_SESSION_ID) {
        const sidStr = String(val);
        const devHint = sidStr.indexOf('teacher_') === 0 ? '教師後臺' : latestCloudSessionDevice;
        markSessionTakenOver('other_device_login', val, devHint);
      }
    };
    sessionClaimInFlight = true;
    sessionClaimPromise = nodeRef.once('value').then(function (snap) {
      if (!snap.exists()) {
        sessionClaimInFlight = false;
        devWatchRef.on('value', sessionDeviceWatchHandler);
        watchRef.on('value', sessionWatchHandler);
        return true;
      }
      const prevVal = snap.val();
      const prevNorm = normalizeSaveRecord(prevVal, cc);
      const prevSessionId = prevVal && prevVal.activeSessionId ? String(prevVal.activeSessionId) : '';
      const isDeviceSwitch = !!(prevSessionId && prevSessionId !== CLIENT_SESSION_ID);
      if (prevNorm) {
        resetAuditTrackerForAccount(s, cc);
        const prevSc = computeAccountProgressScore(prevNorm);
        if (prevSc > lastSnapScore) lastSnapScore = prevSc;
      }
      return nodeRef.update({
        activeSessionDevice: myDev,
        activeSessionId: CLIENT_SESSION_ID,
        activeSessionAt: Date.now()
      }).then(function () {
        sessionClaimInFlight = false;
        latestCloudSessionDevice = myDev;
        devWatchRef.on('value', sessionDeviceWatchHandler);
        watchRef.on('value', sessionWatchHandler);
        if (prevNorm) {
          recordStudentAudit(prevNorm, {
            event: isDeviceSwitch ? 'device_switch' : 'login',
            saveSnapshot: true,
            snapshotReason: isDeviceSwitch ? 'device_switch' : 'login_backup'
          });
        }
        return true;
      });
    }).catch(function () {
      sessionClaimInFlight = false;
      return true;
    });
    return sessionClaimPromise;
  }

  function verifyCloudSessionNow(seatNo, classCode) {
    if (sessionTakenOver) return Promise.resolve(false);
    if (sessionClaimInFlight) return Promise.resolve(true);
    const cc = resolveClassCode(classCode);
    const s = normalizeAccountId(seatNo, cc);
    if (window.U3_TEST_MODE || !s) return Promise.resolve(true);
    const db = ensureRtdb();
    if (!db) return Promise.resolve(true);
    return db.ref(getRtdbStudentsPath(cc) + '/' + s + '/activeSessionId').once('value').then(function (snap) {
      const val = snap.val();
      if (val && val !== CLIENT_SESSION_ID) {
        const sidStr = String(val);
        const devHint = sidStr.indexOf('teacher_') === 0 ? '教師後臺' : latestCloudSessionDevice;
        markSessionTakenOver('wakeup_conflict', val, devHint);
        return false;
      }
      return true;
    }).catch(function () {
      return true;
    });
  }

  function saveNowLocal(record) {
    if (!record || !record.seatNo) return;
    if (sessionTakenOver) return;
    record.updatedAt = Date.now();
    record.activeSessionId = CLIENT_SESSION_ID;
    record.activeSessionAt = record.updatedAt;
    record.activeSessionDevice = detectDeviceLabel();
    writeLocalSave(record);
    dirty = true;
  }

  function flushCloudSave(record, force, opts) {
    if (!record || !record.seatNo) return Promise.resolve(false);
    if (!loadCompleted || sessionTakenOver) return Promise.resolve(false);
    const now = Date.now();
    if (!force && !dirty) return Promise.resolve(false);
    if (!force && now - lastCloudWriteMs < THROTTLE_MS) return Promise.resolve(false);

    record.updatedAt = now;
    record.activeSessionId = CLIENT_SESSION_ID;
    record.activeSessionAt = now;
    record.activeSessionDevice = detectDeviceLabel();
    writeLocalSave(record);
    if (window.U3_TEST_MODE) {
      dirty = false;
      return Promise.resolve(false);
    }

    const db = ensureRtdb();
    if (!db) return Promise.resolve(false);

    const allowRegression = !!(opts && opts.allowRegression);
    const cc = resolveClassCode(record.classCode);
    const myScore = computeAccountProgressScore(record);
    dirty = false;
    lastCloudWriteMs = now;
    const waitClaim = (sessionClaimInFlight && sessionClaimPromise)
      ? sessionClaimPromise.catch(function () {})
      : Promise.resolve();
    return waitClaim.then(function () {
      if (sessionTakenOver) return false;
      return db.ref(getRtdbStudentsPath(cc) + '/' + record.seatNo).transaction(function (current) {
        if (current && typeof current === 'object') {
          if (current.activeSessionId && current.activeSessionId !== CLIENT_SESSION_ID) {
            return; // 中止寫入：已有其他裝置登入接管
          }
          const isSameSession = !!(current.activeSessionId && current.activeSessionId === CLIENT_SESSION_ID);
          if (!allowRegression) {
            const curNorm = normalizeSaveRecord(current, cc);
            if (curNorm) {
              const regressed = isSameSession
                ? isMajorAccountRegression(curNorm, record)
                : (computeAccountProgressScore(curNorm) > myScore + 15);
              if (regressed) {
                return; // 永久防倒退：同裝置僅擋核心進度（等級/地獄層/答題/Boss/地標）倒退，不誤傷陣亡掉裝或花金幣
              }
            }
          }
        }
        return record;
      }).then(function (txRes) {
        if (txRes && txRes.committed) {
          maybeRecordAuditOnSave(record, force, myScore);
          return true;
        }
        const snapVal = txRes && txRes.snapshot ? txRes.snapshot.val() : null;
        if (snapVal && snapVal.activeSessionId && snapVal.activeSessionId !== CLIENT_SESSION_ID) {
          markSessionTakenOver('tx_conflict', snapVal.activeSessionId);
        } else if (!allowRegression && snapVal) {
          const curNorm = normalizeSaveRecord(snapVal, cc);
          const sameSnap = !!(snapVal.activeSessionId && snapVal.activeSessionId === CLIENT_SESSION_ID);
          if (curNorm && (sameSnap ? isMajorAccountRegression(curNorm, record) : (computeAccountProgressScore(curNorm) > myScore + 15))) {
            markSessionTakenOver('regression_blocked', snapVal.activeSessionId || 'cloud_ahead');
          }
        }
        return false;
      }).catch(function () {
        dirty = true;
        return false;
      });
    });
  }

  function saveSlotRecord(accountRecord, slotId, slotData, forceCloud) {
    if (!accountRecord || !accountRecord.seatNo) return accountRecord;
    const sid = normalizeSlotId(slotId);
    if (!accountRecord.slots) accountRecord.slots = { '1': null, '2': null, '3': null };
    accountRecord.schemaVersion = SCHEMA_VERSION;
    accountRecord.classCode = resolveClassCode(accountRecord.classCode);
    accountRecord.slots[sid] = normalizeSlotRecord(slotData, sid);
    saveNowLocal(accountRecord);
    if (forceCloud) flushCloudSave(accountRecord, true);
    return accountRecord;
  }

  function resetSlot(seatNo, slotId, existingAccount, classCode, deletedBy) {
    const cc = resolveClassCode((existingAccount && existingAccount.classCode) || classCode);
    const s = normalizeAccountId(seatNo, cc);
    const sid = normalizeSlotId(slotId);
    const acc = existingAccount ? normalizeSaveRecord(existingAccount, cc) : readLocalSave(s, cc);
    if (!acc) return Promise.resolve(null);
    pushDeletedBackup(acc, sid, acc.slots[sid], deletedBy || 'student');
    acc.slots[sid] = null;
    loadCompleted = true;
    saveNowLocal(acc);
    return flushCloudSave(acc, true, { allowRegression: true }).then(function () { return acc; });
  }

  function resetAllSlots(seatNo, existingAccount, classCode, deletedBy) {
    const cc = resolveClassCode((existingAccount && existingAccount.classCode) || classCode);
    const s = normalizeAccountId(seatNo, cc);
    const acc = existingAccount ? normalizeSaveRecord(existingAccount, cc) : readLocalSave(s, cc);
    if (!acc) return Promise.resolve(null);
    SLOT_IDS.forEach(function (sid) {
      pushDeletedBackup(acc, sid, acc.slots[sid], deletedBy || 'teacher');
    });
    acc.slots = { '1': null, '2': null, '3': null };
    loadCompleted = true;
    saveNowLocal(acc);
    return flushCloudSave(acc, true, { allowRegression: true }).then(function () { return acc; });
  }

  function startAutoSaveLoop(getterFn) {
    activeStateGetter = getterFn;
    if (flushTimer) clearInterval(flushTimer);
    flushTimer = setInterval(function () {
      if (typeof activeStateGetter !== 'function') return;
      const rec = activeStateGetter();
      if (rec && dirty && loadCompleted) {
        flushCloudSave(rec, false);
      }
    }, 15000);
  }

  function stopAutoSaveLoop() {
    if (flushTimer) {
      clearInterval(flushTimer);
      flushTimer = null;
    }
    activeStateGetter = null;
  }

  function exportSaveCode(slotPayload) {
    const json = JSON.stringify(slotPayload);
    const b64 = btoa(unescape(encodeURIComponent(json)));
    const chk = fnv1a('u3code::' + b64);
    return 'U3SAVE1:' + chk + ':' + b64;
  }

  function importSaveCode(codeStr, targetSeatNo, targetSlotId, targetPinHash, targetClassCode) {
    const txt = String(codeStr || '').trim();
    if (!txt.startsWith('U3SAVE1:')) {
      throw new Error('存檔碼格式不正確（須以 U3SAVE1: 開頭）');
    }
    const parts = txt.split(':');
    if (parts.length < 3) throw new Error('存檔碼損毀或不完整');
    const chk = parts[1];
    const b64 = parts.slice(2).join(':');
    if (fnv1a('u3code::' + b64) !== chk) {
      throw new Error('存檔碼校驗失敗，請確認是否複製完整');
    }
    const parsed = JSON.parse(decodeURIComponent(escape(atob(b64))));
    const cc = resolveClassCode(targetClassCode || (parsed && parsed.classCode) || DEFAULT_CLASS);
    const seat = normalizeAccountId(targetSeatNo || (parsed && parsed.seatNo) || '', cc);
    const slotId = normalizeSlotId(targetSlotId || (parsed && parsed.slotId) || '1');
    const slotRec = normalizeSlotRecord(parsed, slotId);
    if (!seat || !slotRec || !slotRec.heroBuild || !slotRec.heroBuild.buildLocked) {
      throw new Error('存檔碼內容無效');
    }

    const existing = readLocalSave(seat, cc);
    const acc = existing || createEmptyAccount(seat, targetPinHash || String((parsed && parsed.pinHash) || ''), cc);
    if (targetPinHash) acc.pinHash = targetPinHash;
    else if (!acc.pinHash && parsed && parsed.pinHash) acc.pinHash = String(parsed.pinHash);
    acc.slots[slotId] = slotRec;
    acc.updatedAt = Date.now();
    writeLocalSave(acc);
    return { accountRec: acc, slotId: slotId, slotRecord: slotRec };
  }

  function flattenAccountSlots(acc, outList) {
    if (!acc || !acc.seatNo || !acc.slots) return;
    SLOT_IDS.forEach(function (sid) {
      const slot = acc.slots[sid];
      if (slot && slot.heroBuild && slot.heroBuild.buildLocked) {
        outList.push({
          classCode: resolveClassCode(acc.classCode),
          seatNo: acc.seatNo,
          slotId: sid,
          displaySeat: acc.seatNo + ' (檔' + sid + ')',
          pinHash: String(acc.pinHash || ''),
          pinCode: normalizePinCode(acc.pinCode),
          updatedAt: Number(slot.updatedAt || acc.updatedAt || 0),
          heroBuild: slot.heroBuild,
          progress: slot.progress
        });
      }
    });
  }

  function loadAllStudentsOnce(classCode) {
    const cc = resolveClassCode(classCode);
    const db = ensureRtdb();
    const localMap = {};
    const prefix = cc === DEFAULT_CLASS ? LOCAL_PREFIX : (LOCAL_CLASS_PREFIX + cc + '_');
    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && k.indexOf(prefix) === 0) {
          const rec = normalizeSaveRecord(JSON.parse(localStorage.getItem(k)), cc);
          if (rec && rec.seatNo) localMap[rec.seatNo] = rec;
        }
      }
    } catch (_err) {}

    function toSortedSlots(mapObj) {
      const rows = [];
      Object.keys(mapObj).sort().forEach(function (k) {
        flattenAccountSlots(mapObj[k], rows);
      });
      return rows;
    }

    if (!db) {
      return Promise.resolve(toSortedSlots(localMap));
    }

    return db.ref(getRtdbStudentsPath(cc)).once('value').then(function (snap) {
      const val = snap.val() || {};
      Object.keys(val).forEach(function (seat) {
        const rec = normalizeSaveRecord(val[seat], cc);
        if (rec && rec.seatNo) localMap[rec.seatNo] = rec;
      });
      return toSortedSlots(localMap);
    }).catch(function () {
      return toSortedSlots(localMap);
    });
  }

  function loadActiveClassesOnce() {
    const classSeats = {};
    function addSeat(cc, rawSeat) {
      const code = resolveClassCode(cc);
      const seat = normalizeSeatNo(rawSeat);
      if (!code || !seat) return;
      if (!classSeats[code]) classSeats[code] = new Set();
      classSeats[code].add(seat);
    }

    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (!k) continue;
        if (k.indexOf(LOCAL_PREFIX) === 0) {
          addSeat(DEFAULT_CLASS, k.slice(LOCAL_PREFIX.length));
        } else if (k.indexOf(LOCAL_CLASS_PREFIX) === 0) {
          const rest = k.slice(LOCAL_CLASS_PREFIX.length);
          const sep = rest.indexOf('_');
          if (sep > 0) addSeat(rest.slice(0, sep), rest.slice(sep + 1));
        }
      }
    } catch (_err) {}

    function toSortedClasses() {
      return Object.keys(classSeats)
        .filter(function (cc) { return classSeats[cc] && classSeats[cc].size > 0; })
        .map(function (cc) { return { classCode: cc, studentCount: classSeats[cc].size }; })
        .sort(function (a, b) {
          return a.classCode.localeCompare(b.classCode, undefined, { numeric: true });
        });
    }

    const db = ensureRtdb();
    if (!db) return Promise.resolve(toSortedClasses());

    return Promise.all([
      db.ref(RTDB_STUDENTS_PATH).once('value').catch(function () { return null; }),
      db.ref(RTDB_CLASSES_PREFIX).once('value').catch(function () { return null; })
    ]).then(function (snaps) {
      const defSnap = snaps[0];
      const clsSnap = snaps[1];
      const defVal = defSnap && typeof defSnap.val === 'function' ? defSnap.val() : null;
      if (defVal && typeof defVal === 'object') {
        Object.keys(defVal).forEach(function (k) {
          const rec = defVal[k];
          if (rec && typeof rec === 'object') addSeat(DEFAULT_CLASS, rec.seatNo || k);
        });
      }
      const clsVal = clsSnap && typeof clsSnap.val === 'function' ? clsSnap.val() : null;
      if (clsVal && typeof clsVal === 'object') {
        Object.keys(clsVal).forEach(function (rawCc) {
          const node = clsVal[rawCc];
          const students = node && node.students;
          if (students && typeof students === 'object') {
            Object.keys(students).forEach(function (k) {
              const rec = students[k];
              if (rec && typeof rec === 'object') addSeat(rawCc, rec.seatNo || k);
            });
          }
        });
      }
      return toSortedClasses();
    }).catch(function () {
      return toSortedClasses();
    });
  }

  const REPORT_HERO_NAMES = { zhen: '朕老師', boy: '阿凱', girl: '小蓮' };

  const REPORT_ZONES = [
    { id: 'zone_1_energy', label: '3-1 能源動力' },
    { id: 'zone_2_biotech', label: '3-2 生物科技' },
    { id: 'zone_3_media', label: '3-3 媒體識讀' },
    { id: 'zone_4_ai_sec', label: '3-4 AI資安' },
    { id: 'zone_5_future', label: '3-5 未來共生' },
    { id: 'zone_4_1_customs', label: '4-1 風俗信仰' },
    { id: 'zone_4_2_law', label: '4-2 道德法律' },
    { id: 'zone_4_3_constitution', label: '4-3 憲法平權' },
    { id: 'zone_4_4_tax', label: '4-4 國民義務' },
    { id: 'zone_4_5_democracy', label: '4-5 民主五院' },
    { id: 'zone_final_corridor', label: '試煉長廊' },
    { id: 'zone_final_boss', label: '最終決戰' }
  ];

  function escReportHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const CLASS_ANALYTICS_CONFIG = {
    '607': {
      excludeSeats: ['30', '90', '95'],
      teacherSeats: ['99'],
      seatAliases: { '39': '01' }
    }
  };

  function buildClassAnalytics(students, classCode, includePin) {
    const cc = resolveClassCode(classCode);
    const cfg = CLASS_ANALYTICS_CONFIG[cc] || {};
    const excludeSet = {};
    (cfg.excludeSeats || []).forEach(function (s) {
      const norm = normalizeSeatNo(s) || String(s);
      if (norm) excludeSet[norm] = true;
    });
    const teacherSet = {};
    (cfg.teacherSeats || []).forEach(function (s) {
      const norm = normalizeSeatNo(s) || String(s);
      if (norm) teacherSet[norm] = true;
    });
    const aliasMap = {};
    Object.keys(cfg.seatAliases || {}).forEach(function (k) {
      const nk = normalizeSeatNo(k) || String(k);
      const nv = normalizeSeatNo(cfg.seatAliases[k]) || String(cfg.seatAliases[k]);
      if (nk && nv) aliasMap[nk] = nv;
    });

    const qMap = {};
    const qList = (typeof window !== 'undefined' && Array.isArray(window.U3_QUESTIONS)) ? window.U3_QUESTIONS : [];
    qList.forEach(function (q) { if (q && q.id) qMap[q.id] = q; });

    const lmMap = {};
    const lmList = (typeof window !== 'undefined' && window.U3_CONTENT && Array.isArray(window.U3_CONTENT.LANDMARKS))
      ? window.U3_CONTENT.LANDMARKS
      : [];
    lmList.forEach(function (lm) { if (lm && lm.id) lmMap[lm.id] = lm.title || lm.id; });

    const zoneLabelMap = {};
    REPORT_ZONES.forEach(function (z) { zoneLabelMap[z.id] = z.label; });

    const grouped = {};
    const teacherGrouped = {};
    const aliasSourcesBySeat = {};
    (students || []).forEach(function (st) {
      if (!st) return;
      const rawSeat = normalizeSeatNo(st.seatNo || st.displaySeat) || String(st.displaySeat || st.seatNo || '');
      if (!rawSeat || excludeSet[rawSeat]) return;
      if (teacherSet[rawSeat]) {
        if (!teacherGrouped[rawSeat]) teacherGrouped[rawSeat] = [];
        teacherGrouped[rawSeat].push(st);
        return;
      }
      const seat = aliasMap[rawSeat] || rawSeat;
      if (aliasMap[rawSeat] && aliasMap[rawSeat] !== rawSeat) {
        if (!aliasSourcesBySeat[seat]) aliasSourcesBySeat[seat] = [];
        if (aliasSourcesBySeat[seat].indexOf(rawSeat) === -1) aliasSourcesBySeat[seat].push(rawSeat);
      }
      if (!grouped[seat]) grouped[seat] = [];
      grouped[seat].push(st);
    });

    const classZoneTotals = {};
    REPORT_ZONES.forEach(function (z) { classZoneTotals[z.id] = { seen: 0, correct: 0 }; });
    const classQuestionTotals = {};

    function summarizeSeatGroup(seat, list, isTeacherAccount) {
      const best = list.slice().sort(function (a, b) {
        const pa = a.progress || {};
        const pb = b.progress || {};
        const ba = (pa.defeatedBosses || []).length;
        const bb = (pb.defeatedBosses || []).length;
        if (bb !== ba) return bb - ba;
        const ra = Object.keys(pa.readLandmarks || {}).length;
        const rb = Object.keys(pb.readLandmarks || {}).length;
        if (rb !== ra) return rb - ra;
        const la = Number(pa.level || 1);
        const lb = Number(pb.level || 1);
        if (lb !== la) return lb - la;
        return Number(b.updatedAt || 0) - Number(a.updatedAt || 0);
      })[0];

      const bp = best.progress || {};
      const mergedQStats = {};
      let fallbackAnswered = 0;
      let fallbackCorrect = 0;
      let latestUpdatedAt = 0;
      let recoveredPin = '';
      let maxHellTier = 0;

      list.forEach(function (rec) {
        const p = rec.progress || {};
        if (Number(rec.updatedAt || 0) > latestUpdatedAt) latestUpdatedAt = Number(rec.updatedAt || 0);
        if (Number(p.hellTier || 0) > maxHellTier) maxHellTier = Number(p.hellTier || 0);
        if (includePin && !recoveredPin) recoveredPin = rec._recoveredPin || resolveAccountPin(rec, cc) || '';
        const qs = p.questionStats || {};
        const qKeys = Object.keys(qs);
        if (qKeys.length > 0) {
          qKeys.forEach(function (qid) {
            const st = qs[qid];
            if (!st) return;
            const seen = Math.max(0, Number(st.seen || 0));
            const wrong = Math.min(seen, Math.max(0, Number(st.wrong || 0)));
            if (!mergedQStats[qid]) mergedQStats[qid] = { seen: 0, wrong: 0 };
            mergedQStats[qid].seen += seen;
            mergedQStats[qid].wrong += wrong;
          });
        } else {
          fallbackAnswered += Math.max(0, Number(p.totalAnswered || 0));
          fallbackCorrect += Math.max(0, Number(p.totalCorrect || 0));
        }
      });

      const zoneStats = {};
      REPORT_ZONES.forEach(function (z) { zoneStats[z.id] = { seen: 0, correct: 0, pct: null }; });
      const lmStats = {};
      let totalSeen = 0;
      let totalCorrect = 0;

      Object.keys(mergedQStats).forEach(function (qid) {
        const st = mergedQStats[qid];
        const correct = Math.max(0, st.seen - st.wrong);
        totalSeen += st.seen;
        totalCorrect += correct;
        const qDef = qMap[qid];
        if (!qDef) return;
        if (zoneStats[qDef.zoneId]) {
          zoneStats[qDef.zoneId].seen += st.seen;
          zoneStats[qDef.zoneId].correct += correct;
          if (!isTeacherAccount) {
            classZoneTotals[qDef.zoneId].seen += st.seen;
            classZoneTotals[qDef.zoneId].correct += correct;
          }
        }
        if (qDef.landmarkId) {
          if (!lmStats[qDef.landmarkId]) lmStats[qDef.landmarkId] = { id: qDef.landmarkId, title: lmMap[qDef.landmarkId] || qDef.landmarkId, seen: 0, wrong: 0 };
          lmStats[qDef.landmarkId].seen += st.seen;
          lmStats[qDef.landmarkId].wrong += st.wrong;
        }
        if (!isTeacherAccount && st.seen > 0) {
          if (!classQuestionTotals[qid]) {
            classQuestionTotals[qid] = {
              id: qid,
              zoneLabel: zoneLabelMap[qDef.zoneId] || qDef.zoneId,
              stem: qDef.stem || qid,
              explanation: qDef.explanation || '',
              seen: 0,
              wrong: 0
            };
          }
          classQuestionTotals[qid].seen += st.seen;
          classQuestionTotals[qid].wrong += st.wrong;
        }
      });

      if (totalSeen === 0 && fallbackAnswered > 0) {
        totalSeen = fallbackAnswered;
        totalCorrect = Math.min(fallbackAnswered, fallbackCorrect);
      }

      REPORT_ZONES.forEach(function (z) {
        const zs = zoneStats[z.id];
        zs.pct = zs.seen > 0 ? Math.round((zs.correct / zs.seen) * 100) : null;
      });

      const weakLandmarks = Object.keys(lmStats).map(function (k) {
        const item = lmStats[k];
        const ok = Math.max(0, item.seen - item.wrong);
        const pct = item.seen > 0 ? Math.round((ok / item.seen) * 100) : 100;
        return { title: item.title, seen: item.seen, wrong: item.wrong, pct: pct };
      }).filter(function (item) {
        return item.seen > 0 && (item.wrong > 0 || item.pct < 70);
      }).sort(function (a, b) {
        if (a.pct !== b.pct) return a.pct - b.pct;
        return b.wrong - a.wrong;
      }).slice(0, 3);

      const heroEntries = list.slice().sort(function (a, b) {
        return Number(a.slotId || 1) - Number(b.slotId || 1);
      }).map(function (rec) {
        const hid = (rec.heroBuild && rec.heroBuild.heroId) || 'zhen';
        const lv = Number((rec.progress && rec.progress.level) || 1);
        return {
          slotId: String(rec.slotId || '1'),
          heroId: hid,
          name: REPORT_HERO_NAMES[hid] || hid,
          level: lv
        };
      });
      const heroSummaryText = heroEntries.map(function (h) { return h.name + ' Lv.' + h.level; }).join(' / ');

      return {
        classCode: resolveClassCode(best.classCode || cc),
        seatNo: seat,
        displaySeat: seat,
        aliasSources: aliasSourcesBySeat[seat] ? aliasSourcesBySeat[seat].slice().sort() : [],
        isTeacherAccount: !!isTeacherAccount,
        recoveredPin: recoveredPin,
        slotCount: list.length,
        heroId: (best.heroBuild && best.heroBuild.heroId) || 'zhen',
        heroEntries: heroEntries,
        heroSummaryText: heroSummaryText,
        maxHellTier: maxHellTier,
        level: Number(bp.level || 1),
        zoneId: String(bp.zone || 'zone_1_energy'),
        zoneLabel: zoneLabelMap[bp.zone] || String(bp.zone || ''),
        readCount: Object.keys(bp.readLandmarks || {}).length,
        bossCount: (bp.defeatedBosses || []).length,
        coins: Number(bp.coins || 0),
        totalSeen: totalSeen,
        totalCorrect: totalCorrect,
        overallPct: totalSeen > 0 ? Math.round((totalCorrect / totalSeen) * 100) : null,
        zoneStats: zoneStats,
        weakLandmarks: weakLandmarks,
        updatedAt: latestUpdatedAt
      };
    }

    const mergedRows = Object.keys(grouped).sort(function (a, b) { return a.localeCompare(b, 'zh-Hant'); }).map(function (seat) {
      return summarizeSeatGroup(seat, grouped[seat], false);
    });
    const teacherRows = Object.keys(teacherGrouped).sort(function (a, b) { return a.localeCompare(b, 'zh-Hant'); }).map(function (seat) {
      return summarizeSeatGroup(seat, teacherGrouped[seat], true);
    });

    const classZoneSummary = REPORT_ZONES.map(function (z) {
      const t = classZoneTotals[z.id];
      return {
        id: z.id,
        label: z.label,
        seen: t.seen,
        correct: t.correct,
        pct: t.seen > 0 ? Math.round((t.correct / t.seen) * 100) : null
      };
    });

    const topMissedQuestions = Object.keys(classQuestionTotals).map(function (qid) {
      const q = classQuestionTotals[qid];
      q.errPct = q.seen > 0 ? Math.round((q.wrong / q.seen) * 100) : 0;
      return q;
    }).filter(function (q) {
      return q.wrong > 0;
    }).sort(function (a, b) {
      if (b.wrong !== a.wrong) return b.wrong - a.wrong;
      return b.errPct - a.errPct;
    }).slice(0, 5);

    const totalClassSeen = mergedRows.reduce(function (s, r) { return s + r.totalSeen; }, 0);
    const totalClassCorrect = mergedRows.reduce(function (s, r) { return s + r.totalCorrect; }, 0);
    const avgBosses = mergedRows.length
      ? (mergedRows.reduce(function (s, r) { return s + r.bossCount; }, 0) / mergedRows.length).toFixed(1)
      : '0.0';

    return {
      classCode: cc,
      generatedAt: new Date().toLocaleString('zh-TW', { hour12: false }),
      studentCount: mergedRows.length,
      avgBosses: avgBosses,
      classOverallPct: totalClassSeen > 0 ? Math.round((totalClassCorrect / totalClassSeen) * 100) : null,
      rows: mergedRows,
      teacherRows: teacherRows,
      analyticsConfig: cfg,
      classZoneSummary: classZoneSummary,
      topMissedQuestions: topMissedQuestions
    };
  }

  function exportClassCsv(students, classCode, includePin) {
    const analytics = buildClassAnalytics(students, classCode, !!includePin);
    const headers = ['班級', '座號'];
    if (includePin) headers.push('PIN碼');
    headers.push('紀錄檔數', '角色與等級', '最高等級', '最高地獄級', '目前區域', '已讀地標數', '擊敗Boss數', '知識金幣', '總答題正確率');
    REPORT_ZONES.forEach(function (z) { headers.push(z.label + '準確率'); });
    headers.push('需加強知識點(Top3)', '最後更新時間');
    const rows = [headers.join(',')];
    analytics.rows.forEach(function (r) {
      const acc = r.overallPct !== null ? (r.overallPct + '% (' + r.totalCorrect + '/' + r.totalSeen + ')') : '未作答';
      const dt = r.updatedAt ? new Date(r.updatedAt).toLocaleString('zh-TW', { hour12: false }) : '';
      const cols = [
        '"' + r.classCode + '"',
        '"' + r.displaySeat + '"'
      ];
      if (includePin) cols.push('"' + (r.recoveredPin || '') + '"');
      cols.push(
        r.slotCount,
        '"' + r.heroSummaryText + '"',
        r.level,
        '"' + (r.maxHellTier > 0 ? ('地獄級 ' + r.maxHellTier) : '普通') + '"',
        '"' + (r.zoneLabel || r.zoneId) + '"',
        r.readCount,
        r.bossCount,
        r.coins,
        '"' + acc + '"'
      );
      REPORT_ZONES.forEach(function (z) {
        const zs = r.zoneStats[z.id];
        cols.push('"' + (zs && zs.pct !== null ? (zs.pct + '% (' + zs.correct + '/' + zs.seen + ')') : '—') + '"');
      });
      const weakStr = r.weakLandmarks.length
        ? r.weakLandmarks.map(function (w) { return w.title + '(' + w.pct + '%)'; }).join(' / ')
        : '表現穩定';
      cols.push('"' + weakStr + '"', '"' + dt + '"');
      rows.push(cols.join(','));
    });
    return '\uFEFF' + rows.join('\n');
  }

  function exportClassDiagnosticHtml(students, classCode, _includePin) {
    const a = buildClassAnalytics(students, classCode, false);
    function toneClass(pct) {
      if (pct === null) return 'tone-none';
      if (pct >= 80) return 'tone-good';
      if (pct >= 60) return 'tone-mid';
      return 'tone-low';
    }
    const zoneBarsHtml = a.classZoneSummary.map(function (z) {
      const pct = z.pct;
      const cls = toneClass(pct);
      return '<div class="bar-row">' +
        '<div class="bar-label">' + escReportHtml(z.label) + '</div>' +
        '<div class="bar-track"><div class="bar-fill ' + cls + '" style="width:' + (pct !== null ? pct : 0) + '%"></div></div>' +
        '<div class="bar-val">' + (pct !== null ? (pct + '% (' + z.correct + '/' + z.seen + ')') : '尚無作答') + '</div>' +
      '</div>';
    }).join('');

    const missedHtml = a.topMissedQuestions.length
      ? a.topMissedQuestions.map(function (q, idx) {
          return '<tr>' +
            '<td><strong>#' + (idx + 1) + '</strong></td>' +
            '<td>' + escReportHtml(q.zoneLabel) + '</td>' +
            '<td><div>' + escReportHtml(q.stem) + '</div><div class="q-exp">💡 解析：' + escReportHtml(q.explanation) + '</div></td>' +
            '<td class="tone-low"><strong>' + q.wrong + ' 次</strong>（錯誤率 ' + q.errPct + '%）</td>' +
          '</tr>';
        }).join('')
      : '<tr><td colspan="4" style="text-align:center;color:#475569;">目前全班尚無錯題紀錄。</td></tr>';

    const studentRowsHtml = a.rows.length
      ? a.rows.map(function (r) {
          const accText = r.overallPct !== null ? (r.overallPct + '%<br><small>(' + r.totalCorrect + '/' + r.totalSeen + ')</small>') : '—';
          const zoneCells = REPORT_ZONES.map(function (z) {
            const zs = r.zoneStats[z.id];
            const pct = zs ? zs.pct : null;
            return '<td class="' + toneClass(pct) + '">' + (pct !== null ? (pct + '%') : '—') + '</td>';
          }).join('');
          const weakHtml = r.weakLandmarks.length
            ? r.weakLandmarks.map(function (w) { return '<span class="weak-chip">' + escReportHtml(w.title) + ' ' + w.pct + '%</span>'; }).join(' ')
            : '<span class="ok-chip">表現穩定</span>';
          const heroListHtml = (r.heroEntries && r.heroEntries.length)
            ? r.heroEntries.map(function (h) { return escReportHtml(h.name) + ' Lv.' + h.level; }).join('<br>')
            : ('Lv.' + r.level);
          return '<tr>' +
            '<td><strong>' + escReportHtml(r.displaySeat) + '</strong></td>' +
            '<td>' + heroListHtml + '<br><small>' + escReportHtml(r.zoneLabel) + '</small></td>' +
            '<td>' + r.bossCount + ' 區<br><small>地標 ' + r.readCount + '</small>' + (r.maxHellTier > 0 ? ('<br><span class="weak-chip" style="background:#ffedd5;color:#9a3412;">🔥 地獄級 ' + r.maxHellTier + '</span>') : '') + '</td>' +
            '<td class="' + toneClass(r.overallPct) + '"><strong>' + accText + '</strong></td>' +
            zoneCells +
            '<td>' + weakHtml + '</td>' +
          '</tr>';
        }).join('')
      : '<tr><td colspan="' + (5 + REPORT_ZONES.length) + '" style="text-align:center;color:#475569;">目前尚無學生資料。</td></tr>';

    return '<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="UTF-8" />' +
      '<title>' + escReportHtml(a.classCode) + ' 班《社會勇者傳說》學習診斷報告書</title>' +
      '<style>' +
      '@page{size:A4 landscape;margin:10mm;}' +
      '*{box-sizing:border-box;}body{margin:0;padding:20px;font-family:"Noto Sans TC","Microsoft JhengHei",sans-serif;color:#1e293b;background:#f8fafc;line-height:1.45;}' +
      '.wrap{max-width:1280px;margin:0 auto;background:#fff;padding:22px 24px;border-radius:12px;box-shadow:0 6px 24px rgba(15,23,42,.08);}' +
      '.head{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:2px solid #0f766e;padding-bottom:12px;margin-bottom:16px;}' +
      '.head h1{margin:0;font-size:1.35rem;color:#0b4f4a;}.head p{margin:4px 0 0;font-size:.85rem;color:#475569;}' +
      '.print-btn{padding:8px 16px;border-radius:999px;border:none;background:#0f766e;color:#fff;font-weight:700;cursor:pointer;}' +
      '.kpi-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:18px;}' +
      '.kpi{padding:10px 14px;border-radius:10px;background:#f1f5f9;border-left:4px solid #0f766e;}' +
      '.kpi small{display:block;color:#475569;font-size:.78rem;}.kpi strong{font-size:1.25rem;color:#0f172a;}' +
      'h2{margin:18px 0 10px;font-size:1.05rem;color:#0b4f4a;border-left:4px solid #d99b26;padding-left:8px;}' +
      '.bars{display:grid;grid-template-columns:repeat(2,1fr);gap:8px 18px;margin-bottom:16px;}' +
      '.bar-row{display:grid;grid-template-columns:96px 1fr 110px;align-items:center;gap:8px;font-size:.82rem;}' +
      '.bar-track{height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden;}.bar-fill{height:100%;border-radius:999px;}' +
      '.bar-fill.tone-good{background:#10b981;}.bar-fill.tone-mid{background:#f59e0b;}.bar-fill.tone-low{background:#ef4444;}.bar-fill.tone-none{background:#cbd5e1;}' +
      'table{width:100%;border-collapse:collapse;font-size:.78rem;margin-bottom:14px;}' +
      'th,td{border:1px solid #cbd5e1;padding:6px 7px;text-align:center;vertical-align:middle;}' +
      'th{background:#f1f5f9;color:#0f172a;font-weight:700;}' +
      '.missed-tbl td:nth-child(3){text-align:left;}.q-exp{margin-top:3px;font-size:.74rem;color:#475569;}' +
      '.tone-good{background:#ecfdf5;color:#065f46;font-weight:700;}.tone-mid{background:#fffbeb;color:#92400e;font-weight:700;}.tone-low{background:#fef2f2;color:#991b1b;font-weight:700;}.tone-none{color:#94a3b8;}' +
      '.weak-chip{display:inline-block;margin:1px;padding:1px 6px;border-radius:999px;background:#fee2e2;color:#991b1b;font-size:.72rem;font-weight:700;}' +
      '.ok-chip{display:inline-block;padding:1px 6px;border-radius:999px;background:#dcfce7;color:#166534;font-size:.72rem;font-weight:700;}' +
      '@media print{body{background:#fff;padding:0;}.wrap{box-shadow:none;padding:0;}.print-btn{display:none;}}' +
      '</style></head><body><div class="wrap">' +
      '<div class="head"><div><h1>📊 ' + escReportHtml(a.classCode) + ' 班《社會勇者傳說》學習進度與知識診斷報告書</h1>' +
      '<p>統計方式：依座號合併多紀錄檔作答紀錄（進度取最高紀錄檔）｜產出時間：' + escReportHtml(a.generatedAt) + '</p></div>' +
      '<button class="print-btn" onclick="window.print()">🖨️ 列印 / 另存 A4 PDF</button></div>' +
      '<div class="kpi-grid">' +
        '<div class="kpi"><small>已登入學生人數</small><strong>' + a.studentCount + ' 人</strong></div>' +
        '<div class="kpi"><small>平均擊敗魔王數</small><strong>' + a.avgBosses + ' 區</strong></div>' +
        '<div class="kpi"><small>全班平均答題正確率</small><strong>' + (a.classOverallPct !== null ? a.classOverallPct + '%' : '—') + '</strong></div>' +
        '<div class="kpi"><small>涵蓋知識單元</small><strong>12 大關卡（350 題）</strong></div>' +
      '</div>' +
      '<h2>1. 全班 12 大知識面平均準確率</h2><div class="bars">' + zoneBarsHtml + '</div>' +
      '<h2>2. 全班高頻錯題 Top 5（考前檢討重點）</h2>' +
      '<table class="missed-tbl"><thead><tr><th style="width:48px;">名次</th><th style="width:96px;">單元</th><th>題目與解析</th><th style="width:130px;">答錯統計</th></tr></thead><tbody>' + missedHtml + '</tbody></table>' +
      '<h2>3. 學生個人進度與 12 大知識面準確率一覽</h2>' +
      '<table><thead><tr><th>座號</th><th>角色與等級／最高區域</th><th>進度</th><th>總正確率</th>' +
      REPORT_ZONES.map(function (z) { return '<th>' + escReportHtml(z.label.replace(' ', '<br>')).replace('&lt;br&gt;', '<br>') + '</th>'; }).join('') +
      '<th>需加強知識點 (Top 3)</th></tr></thead><tbody>' + studentRowsHtml + '</tbody></table>' +
      '</div></body></html>';
  }

  function resetStudentSave(seatNo, classCode) {
    const cc = resolveClassCode(classCode);
    const s = normalizeSeatNo(seatNo);
    const key = getLocalSaveKey(s, cc);
    if (!s || !key) return Promise.resolve(false);
    try { localStorage.removeItem(key); } catch (_err) {}
    if (window.U3_TEST_MODE) return Promise.resolve(true);
    const db = ensureRtdb();
    if (!db) return Promise.resolve(true);
    return db.ref(getRtdbStudentsPath(cc) + '/' + s).remove().then(function () { return true; }).catch(function () { return false; });
  }

  function updateStudentPin(seatNo, newPin4, classCode) {
    const cc = resolveClassCode(classCode);
    const s = normalizeAccountId(seatNo, cc);
    const p4 = String(newPin4 || '').trim();
    if (!s || !/^\d{4}$/.test(p4)) {
      return Promise.resolve({ ok: false, error: 'PIN 碼須為 4 位數字' });
    }
    const newHash = hashPin(s, p4, cc);
    const now = Date.now();
    const localRec = readLocalSave(s, cc);
    if (localRec) {
      localRec.pinHash = newHash;
      localRec.pinCode = p4;
      localRec.updatedAt = now;
      writeLocalSave(localRec);
    }
    if (window.U3_TEST_MODE) {
      return Promise.resolve({ ok: true, pinCode: p4, pinHash: newHash, localOnly: true });
    }
    const db = ensureRtdb();
    if (!db) {
      return Promise.resolve({ ok: true, pinCode: p4, pinHash: newHash, localOnly: true });
    }
    return db.ref(getRtdbStudentsPath(cc) + '/' + s).update({
      pinHash: newHash,
      pinCode: p4,
      updatedAt: now
    }).then(function () {
      return { ok: true, pinCode: p4, pinHash: newHash };
    }).catch(function (err) {
      return { ok: false, error: (err && err.message) ? err.message : '雲端更新失敗' };
    });
  }

  function summarizeGuestAccount(acc) {
    if (!acc || !acc.seatNo) return null;
    const activeSlots = [];
    let maxLevel = 0;
    let maxHellTier = 0;
    let maxDefeatedCount = 0;
    let totalAnswered = 0;
    let totalCorrect = 0;
    let latestMs = Number(acc.updatedAt || 0);
    SLOT_IDS.forEach(function (sid) {
      const sl = acc.slots && acc.slots[sid];
      if (!sl || !sl.heroBuild || !sl.heroBuild.buildLocked) return;
      const p = sl.progress || {};
      const lv = Number(p.level || 1);
      const ht = Number(p.hellTier || 0);
      const defCnt = Array.isArray(p.defeatedBosses) ? p.defeatedBosses.length : 0;
      const ans = Number(p.totalAnswered || 0);
      const cor = Number(p.totalCorrect || 0);
      if (lv > maxLevel) maxLevel = lv;
      if (ht > maxHellTier) maxHellTier = ht;
      if (defCnt > maxDefeatedCount) maxDefeatedCount = defCnt;
      totalAnswered += ans;
      totalCorrect += cor;
      if (Number(sl.updatedAt || 0) > latestMs) latestMs = Number(sl.updatedAt || 0);
      activeSlots.push({
        slotId: sid,
        heroId: sl.heroBuild.heroId || 'zhen',
        level: lv,
        hellTier: ht,
        defeatedCount: defCnt,
        answered: ans,
        correct: cor,
        zoneId: p.zoneId || 'zone_1_energy',
        coins: Number(p.coins || 0)
      });
    });
    return {
      guestId: acc.seatNo,
      updatedAt: latestMs,
      slots: activeSlots,
      activeSlotCount: activeSlots.length,
      maxLevel: maxLevel,
      maxHellTier: maxHellTier,
      maxDefeatedCount: maxDefeatedCount,
      totalAnswered: totalAnswered,
      totalCorrect: totalCorrect
    };
  }

  function loadAllGuestsOnce() {
    const map = {};
    const testPrefix = window.U3_TEST_MODE ? 'test_' : '';
    const localPref = testPrefix + LOCAL_GUEST_PREFIX;
    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && k.indexOf(localPref) === 0) {
          const acc = normalizeSaveRecord(JSON.parse(localStorage.getItem(k) || 'null'), GUEST_CLASS);
          if (acc && acc.seatNo) map[acc.seatNo] = acc;
        }
      }
    } catch (_err) {}

    function toSortedList() {
      return Object.keys(map)
        .map(function (gid) { return summarizeGuestAccount(map[gid]); })
        .filter(Boolean)
        .sort(function (a, b) {
          if ((b.updatedAt || 0) !== (a.updatedAt || 0)) return (b.updatedAt || 0) - (a.updatedAt || 0);
          return String(a.guestId).localeCompare(String(b.guestId));
        });
    }

    const db = ensureRtdb();
    if (!db) return Promise.resolve(toSortedList());

    return new Promise(function (resolve) {
      let settled = false;
      const timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        resolve(toSortedList());
      }, 4500);

      db.ref(RTDB_GUESTS_PATH).once('value').then(function (snap) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        const rawMap = snap.val() || {};
        Object.keys(rawMap).forEach(function (gid) {
          const raw = rawMap[gid];
          if (!raw || typeof raw !== 'object') return;
          if (!raw.seatNo) raw.seatNo = gid;
          raw.classCode = GUEST_CLASS;
          const acc = normalizeSaveRecord(raw, GUEST_CLASS);
          if (!acc) return;
          if (!map[acc.seatNo] || (acc.updatedAt || 0) >= (map[acc.seatNo].updatedAt || 0)) {
            map[acc.seatNo] = acc;
          }
        });
        resolve(toSortedList());
      }).catch(function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(toSortedList());
      });
    });
  }

  function deleteGuestSave(guestId) {
    const gid = normalizeGuestId(guestId);
    const key = getLocalSaveKey(gid, GUEST_CLASS);
    if (!gid) return Promise.resolve(false);
    if (key) {
      try { localStorage.removeItem(key); } catch (_err) {}
    }
    if (window.U3_TEST_MODE) return Promise.resolve(true);
    const db = ensureRtdb();
    if (!db) return Promise.resolve(true);
    return db.ref(RTDB_GUESTS_PATH + '/' + gid).remove().then(function () { return true; }).catch(function () { return false; });
  }

  function compareLeaderboardEntries(a, b) {
    if ((b.hellTier || 0) !== (a.hellTier || 0)) return (b.hellTier || 0) - (a.hellTier || 0);
    if ((b.defeatedCount || 0) !== (a.defeatedCount || 0)) return (b.defeatedCount || 0) - (a.defeatedCount || 0);
    if ((b.equipPct || 0) !== (a.equipPct || 0)) return (b.equipPct || 0) - (a.equipPct || 0);
    if ((b.level || 0) !== (a.level || 0)) return (b.level || 0) - (a.level || 0);
    return (b.updatedAt || 0) - (a.updatedAt || 0);
  }

  function pickBestSlotForLeaderboard(acc, totalEquipCount) {
    if (!acc || !acc.seatNo || !acc.slots) return null;
    const totEq = Math.max(1, Number(totalEquipCount || 34));
    const cc = resolveClassCode(acc.classCode || DEFAULT_CLASS);
    const isGuest = isGuestClass(cc);
    let best = null;
    SLOT_IDS.forEach(function (sid) {
      const sl = acc.slots[sid];
      if (!sl || !sl.heroBuild || !sl.heroBuild.buildLocked) return;
      const p = sl.progress || {};
      const eqSet = {};
      normalizeList(p.inventory).forEach(function (id) { if (id) eqSet[id] = true; });
      const eq = p.equipped || {};
      Object.keys(eq).forEach(function (k) { if (eq[k]) eqSet[eq[k]] = true; });
      const heroEq = p.heroEquipped || {};
      Object.keys(heroEq).forEach(function (hk) {
        const m = heroEq[hk] || {};
        Object.keys(m).forEach(function (k) { if (m[k]) eqSet[m[k]] = true; });
      });
      const ownedEquipCount = Object.keys(eqSet).length;
      const equipPct = Math.min(100, Math.round((ownedEquipCount / totEq) * 100));
      const ans = Number(p.totalAnswered || 0);
      const cor = Number(p.totalCorrect || 0);
      const cand = {
        classCode: cc,
        isGuest: isGuest,
        seatNo: acc.seatNo,
        slotId: sid,
        heroId: sl.heroBuild.heroId || 'zhen',
        level: Number(p.level || 1),
        hellTier: Number(p.hellTier || 0),
        defeatedCount: normalizeList(p.defeatedBosses).length,
        ownedEquipCount: ownedEquipCount,
        totalEquipCount: totEq,
        equipPct: equipPct,
        readLandmarksCount: Object.keys(p.readLandmarks || {}).length,
        totalAnswered: ans,
        totalCorrect: cor,
        accuracyPct: ans > 0 ? Math.round((cor / ans) * 100) : 0,
        updatedAt: Number(sl.updatedAt || acc.updatedAt || 0)
      };
      if (!best || compareLeaderboardEntries(cand, best) < 0) best = cand;
    });
    return best;
  }

  function loadLeaderboardOnce(totalEquipCount) {
    const map = {};
    const testPrefix = window.U3_TEST_MODE ? 'test_' : '';
    function mergeAccount(raw, fallbackCc) {
      if (!raw || typeof raw !== 'object') return;
      const acc = normalizeSaveRecord(raw, fallbackCc);
      if (!acc || !acc.seatNo) return;
      const key = acc.classCode + '::' + acc.seatNo;
      if (!map[key] || (acc.updatedAt || 0) >= (map[key].updatedAt || 0)) {
        map[key] = acc;
      }
    }

    try {
      const defPref = testPrefix + LOCAL_PREFIX;
      const clsPref = testPrefix + LOCAL_CLASS_PREFIX;
      const gstPref = testPrefix + LOCAL_GUEST_PREFIX;
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (!k) continue;
        if (k.indexOf(defPref) === 0) {
          mergeAccount(JSON.parse(localStorage.getItem(k) || 'null'), DEFAULT_CLASS);
        } else if (k.indexOf(clsPref) === 0) {
          const rest = k.slice(clsPref.length);
          const ccPart = rest.split('_')[0] || DEFAULT_CLASS;
          mergeAccount(JSON.parse(localStorage.getItem(k) || 'null'), ccPart);
        } else if (k.indexOf(gstPref) === 0) {
          mergeAccount(JSON.parse(localStorage.getItem(k) || 'null'), GUEST_CLASS);
        }
      }
    } catch (_err) {}

    function buildSorted() {
      return Object.keys(map)
        .map(function (k) { return pickBestSlotForLeaderboard(map[k], totalEquipCount); })
        .filter(Boolean)
        .sort(compareLeaderboardEntries);
    }

    const db = ensureRtdb();
    if (!db) return Promise.resolve(buildSorted());

    return new Promise(function (resolve) {
      let settled = false;
      const timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        resolve(buildSorted());
      }, 4500);

      Promise.all([
        db.ref(RTDB_STUDENTS_PATH).once('value').catch(function () { return null; }),
        db.ref(RTDB_CLASSES_PREFIX).once('value').catch(function () { return null; }),
        db.ref(RTDB_GUESTS_PATH).once('value').catch(function () { return null; })
      ]).then(function (snaps) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);

        const s607 = snaps[0] ? (snaps[0].val() || {}) : {};
        Object.keys(s607).forEach(function (seat) {
          const raw = s607[seat];
          if (raw && typeof raw === 'object') {
            if (!raw.seatNo) raw.seatNo = seat;
            raw.classCode = DEFAULT_CLASS;
            mergeAccount(raw, DEFAULT_CLASS);
          }
        });

        const clsRoot = snaps[1] ? (snaps[1].val() || {}) : {};
        Object.keys(clsRoot).forEach(function (rawCc) {
          const cc = resolveClassCode(rawCc);
          const node = clsRoot[rawCc] || {};
          const stuMap = node.students || {};
          Object.keys(stuMap).forEach(function (seat) {
            const raw = stuMap[seat];
            if (raw && typeof raw === 'object') {
              if (!raw.seatNo) raw.seatNo = seat;
              raw.classCode = cc;
              mergeAccount(raw, cc);
            }
          });
        });

        const gstRoot = snaps[2] ? (snaps[2].val() || {}) : {};
        Object.keys(gstRoot).forEach(function (gid) {
          const raw = gstRoot[gid];
          if (raw && typeof raw === 'object') {
            if (!raw.seatNo) raw.seatNo = gid;
            raw.classCode = GUEST_CLASS;
            mergeAccount(raw, GUEST_CLASS);
          }
        });

        resolve(buildSorted());
      }).catch(function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(buildSorted());
      });
    });
  }

  function loadAccountForTeacherOnce(seatNo, classCode) {
    const cc = resolveClassCode(classCode);
    const s = normalizeAccountId(seatNo, cc);
    const localRec = readLocalSave(s, cc);
    if (!s) return Promise.resolve(null);
    const db = ensureRtdb();
    if (!db || window.U3_TEST_MODE) return Promise.resolve(localRec);
    return db.ref(getRtdbStudentsPath(cc) + '/' + s).once('value').then(function (snap) {
      const val = snap.val();
      if (val) return normalizeSaveRecord(val, cc);
      return localRec;
    }).catch(function () {
      return localRec;
    });
  }

  function persistTeacherAccountUpdate(acc) {
    if (!acc || !acc.seatNo) return Promise.resolve({ ok: false, error: '無效的帳號紀錄' });
    acc.updatedAt = Date.now();
    writeLocalSave(acc);
    if (window.U3_TEST_MODE) return Promise.resolve({ ok: true, account: acc, localOnly: true });
    const db = ensureRtdb();
    if (!db) return Promise.resolve({ ok: true, account: acc, localOnly: true });
    return db.ref(getRtdbStudentsPath(acc.classCode) + '/' + acc.seatNo).set(acc).then(function () {
      return { ok: true, account: acc };
    }).catch(function (err) {
      return { ok: false, error: (err && err.message) ? err.message : '雲端寫入失敗' };
    });
  }

  function teacherDeleteStudentSlot(seatNo, slotId, classCode) {
    const cc = resolveClassCode(classCode);
    const sid = normalizeSlotId(slotId);
    return loadAccountForTeacherOnce(seatNo, cc).then(function (acc) {
      if (!acc) return { ok: false, error: '找不到該生帳號資料' };
      const target = acc.slots && acc.slots[sid];
      if (!target) return { ok: false, error: '該紀錄檔已是空的' };
      pushDeletedBackup(acc, sid, target, 'teacher');
      acc.slots[sid] = null;
      return persistTeacherAccountUpdate(acc).then(function (res) {
        if (res && res.ok) res.deletedSlotId = sid;
        return res;
      });
    });
  }

  function loadDeletedBackupsOnce(classCode) {
    const cc = resolveClassCode(classCode);
    const localMap = {};
    const prefix = cc === DEFAULT_CLASS ? LOCAL_PREFIX : (LOCAL_CLASS_PREFIX + cc + '_');
    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && k.indexOf(prefix) === 0) {
          const rec = normalizeSaveRecord(JSON.parse(localStorage.getItem(k)), cc);
          if (rec && rec.seatNo) localMap[rec.seatNo] = rec;
        }
      }
    } catch (_err) {}

    function collectBackups(mapObj) {
      const items = [];
      Object.keys(mapObj).sort().forEach(function (seat) {
        const acc = mapObj[seat];
        if (!acc || !Array.isArray(acc.deletedBackups)) return;
        acc.deletedBackups.forEach(function (bk) {
          if (!bk || !bk.slotData) return;
          items.push({
            classCode: resolveClassCode(acc.classCode || cc),
            seatNo: acc.seatNo,
            backupId: bk.backupId,
            deletedAt: Number(bk.deletedAt || 0),
            fromSlotId: bk.fromSlotId || '1',
            deletedBy: bk.deletedBy || 'student',
            slotData: bk.slotData
          });
        });
      });
      items.sort(function (a, b) { return b.deletedAt - a.deletedAt; });
      return items;
    }

    const db = ensureRtdb();
    if (!db) return Promise.resolve(collectBackups(localMap));
    return db.ref(getRtdbStudentsPath(cc)).once('value').then(function (snap) {
      const val = snap.val() || {};
      Object.keys(val).forEach(function (seat) {
        const rec = normalizeSaveRecord(val[seat], cc);
        if (rec && rec.seatNo) localMap[rec.seatNo] = rec;
      });
      return collectBackups(localMap);
    }).catch(function () {
      return collectBackups(localMap);
    });
  }

  function restoreDeletedBackup(seatNo, backupId, classCode) {
    const cc = resolveClassCode(classCode);
    return loadAccountForTeacherOnce(seatNo, cc).then(function (acc) {
      if (!acc) return { ok: false, error: '找不到該生帳號資料' };
      const list = normalizeDeletedBackups(acc.deletedBackups);
      const idx = list.findIndex(function (b) { return b.backupId === backupId; });
      if (idx === -1) return { ok: false, error: '找不到該筆刪除備份（可能已被還原或清除）' };
      const bk = list[idx];
      let targetSlotId = (!acc.slots[bk.fromSlotId]) ? bk.fromSlotId : '';
      if (!targetSlotId) {
        for (let i = 0; i < SLOT_IDS.length; i += 1) {
          if (!acc.slots[SLOT_IDS[i]]) {
            targetSlotId = SLOT_IDS[i];
            break;
          }
        }
      }
      if (!targetSlotId) {
        return { ok: false, error: '該生 3 個紀錄檔皆已滿，請先刪除其中一檔再還原' };
      }
      const restored = normalizeSlotRecord(bk.slotData, targetSlotId);
      if (!restored) return { ok: false, error: '備份資料損毀，無法還原' };
      restored.slotId = targetSlotId;
      restored.updatedAt = Date.now();
      acc.slots[targetSlotId] = restored;
      list.splice(idx, 1);
      acc.deletedBackups = list;
      return persistTeacherAccountUpdate(acc).then(function (res) {
        if (res && res.ok) res.slotId = targetSlotId;
        return res;
      });
    });
  }

  window.U3_SAVE = {
    DEFAULT_CLASS: DEFAULT_CLASS,
    CLASS_ANALYTICS_CONFIG: CLASS_ANALYTICS_CONFIG,
    GUEST_CLASS: GUEST_CLASS,
    SCHEMA_VERSION: SCHEMA_VERSION,
    SLOT_IDS: SLOT_IDS,
    normalizeClassCode: normalizeClassCode,
    resolveClassCode: resolveClassCode,
    isGuestClass: isGuestClass,
    normalizeSeatNo: normalizeSeatNo,
    normalizeGuestId: normalizeGuestId,
    normalizeAccountId: normalizeAccountId,
    normalizeSlotId: normalizeSlotId,
    normalizeList: normalizeList,
    hashPin: hashPin,
    recoverPinFromHash: recoverPinFromHash,
    resolveAccountPin: resolveAccountPin,
    createEmptyAccount: createEmptyAccount,
    normalizeSaveRecord: normalizeSaveRecord,
    normalizeSlotRecord: normalizeSlotRecord,
    loadStudentStateOnce: loadStudentStateOnce,
    markLoadReady: markLoadReady,
    saveNowLocal: saveNowLocal,
    flushCloudSave: flushCloudSave,
    saveSlotRecord: saveSlotRecord,
    resetSlot: resetSlot,
    resetAllSlots: resetAllSlots,
    startAutoSaveLoop: startAutoSaveLoop,
    stopAutoSaveLoop: stopAutoSaveLoop,
    getLastSeat: getLastSeat,
    getLastClass: getLastClass,
    getLastGuestId: getLastGuestId,
    readLocalSave: readLocalSave,
    exportSaveCode: exportSaveCode,
    importSaveCode: importSaveCode,
    loadAllStudentsOnce: loadAllStudentsOnce,
    loadActiveClassesOnce: loadActiveClassesOnce,
    loadAllGuestsOnce: loadAllGuestsOnce,
    deleteGuestSave: deleteGuestSave,
    loadLeaderboardOnce: loadLeaderboardOnce,
    exportClassCsv: exportClassCsv,
    exportClassDiagnosticHtml: exportClassDiagnosticHtml,
    REPORT_ZONES: REPORT_ZONES,
    buildClassAnalytics: buildClassAnalytics,
    resetStudentSave: resetStudentSave,
    updateStudentPin: updateStudentPin,
    teacherDeleteStudentSlot: teacherDeleteStudentSlot,
    loadDeletedBackupsOnce: loadDeletedBackupsOnce,
    restoreDeletedBackup: restoreDeletedBackup,
    getClientSessionId: function () { return CLIENT_SESSION_ID; },
    isSessionTakenOver: function () { return sessionTakenOver; },
    claimActiveSession: claimActiveSession,
    stopSessionGuard: stopSessionGuard,
    verifyCloudSessionNow: verifyCloudSessionNow,
    computeSlotProgressScore: computeSlotProgressScore,
    computeAccountProgressScore: computeAccountProgressScore,
    loadStudentAuditOnce: loadStudentAuditOnce,
    restoreStudentSnapshot: restoreStudentSnapshot,
    teacherGrantCoins: teacherGrantCoins,
    recordStudentAudit: recordStudentAudit,
    detectDeviceLabel: detectDeviceLabel,
    _markSessionTakenOverForTest: markSessionTakenOver
  };
})();
