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
  const RTDB_STUDENTS_PATH = 'lingyi_607/social_u3_arpg/students';
  const RTDB_CLASSES_PREFIX = 'lingyi_607/social_u3_arpg/classes';
  const LOCAL_PREFIX = 'social6a_u3_arpg_save_v1_';
  const LOCAL_CLASS_PREFIX = 'social6a_u3_arpg_save_v2_';
  const LOCAL_LAST_SEAT_KEY = 'social6a_u3_arpg_last_seat_v1';
  const LOCAL_LAST_CLASS_KEY = 'social6a_u3_arpg_last_class_v1';
  const SCHEMA_VERSION = 2;
  const SLOT_IDS = ['1', '2', '3'];
  const THROTTLE_MS = 45000;

  let rtdb = null;
  let dirty = false;
  let lastCloudWriteMs = 0;
  let flushTimer = null;
  let activeStateGetter = null;
  let loadCompleted = false;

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

  function normalizeSeatNo(raw) {
    const digits = String(raw || '').replace(/\D+/g, '');
    if (!digits) return '';
    const num = parseInt(digits, 10);
    if (isNaN(num) || num < 1 || num > 99) return '';
    return num < 10 ? '0' + num : String(num);
  }

  function normalizeSlotId(raw) {
    const s = String(raw || '1').trim();
    return SLOT_IDS.indexOf(s) !== -1 ? s : '1';
  }

  function getRtdbStudentsPath(classCode) {
    const cc = resolveClassCode(classCode);
    return cc === DEFAULT_CLASS ? RTDB_STUDENTS_PATH : (RTDB_CLASSES_PREFIX + '/' + cc + '/students');
  }

  function getLocalSaveKey(seatNo, classCode) {
    const cc = resolveClassCode(classCode);
    const s = normalizeSeatNo(seatNo);
    if (!s) return '';
    const testPrefix = window.U3_TEST_MODE ? 'test_' : '';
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
    const base = normalizeSeatNo(seatNo) + '::u3pin::' + String(pin4 || '').trim();
    const s = cc === DEFAULT_CLASS ? base : (cc + '::' + base);
    return fnv1a(s) + fnv1a('r2:' + s);
  }

  function recoverPinFromHash(seatNo, pinHash, classCode) {
    const target = String(pinHash || '').trim();
    const seat = normalizeSeatNo(seatNo || '');
    if (!target || !seat) return '';
    const cc = resolveClassCode(classCode);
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
        totalCorrect: Number(p.totalCorrect || 0)
      }
    };
  }

  function createEmptyAccount(seatNo, pinHash, classCode, pinCode) {
    return {
      schemaVersion: SCHEMA_VERSION,
      classCode: resolveClassCode(classCode),
      seatNo: normalizeSeatNo(seatNo || ''),
      pinHash: String(pinHash || ''),
      pinCode: normalizePinCode(pinCode),
      updatedAt: Date.now(),
      slots: { '1': null, '2': null, '3': null }
    };
  }

  /**
   * 統一規格化為 v2 帳號存檔；若讀入舊版 v1（根層含 heroBuild 且無 slots），自動無痛遷移至 slots['1']
   */
  function normalizeSaveRecord(raw, fallbackClassCode) {
    if (!raw || typeof raw !== 'object') return null;
    const seatNo = normalizeSeatNo(raw.seatNo || '');
    if (!seatNo) return null;
    const classCode = resolveClassCode(raw.classCode || fallbackClassCode);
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
        slots: { '1': migrated1, '2': null, '3': null }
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
      slots: {
        '1': normalizeSlotRecord(rawSlots['1'], '1'),
        '2': normalizeSlotRecord(rawSlots['2'], '2'),
        '3': normalizeSlotRecord(rawSlots['3'], '3')
      }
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
        localStorage.setItem(LOCAL_LAST_SEAT_KEY, record.seatNo);
        localStorage.setItem(LOCAL_LAST_CLASS_KEY, cc);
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

  /**
   * 啟動讀取單筆學生帳號存檔（含 4 秒超時保護與 localStorage 較新比對）
   * 607 班嚴格保留既有 Firebase RTDB 路徑；其他班級完全隔離至 classes/{classCode}/students/{seatNo}
   */
  function loadStudentStateOnce(seatNo, classCode) {
    loadCompleted = false;
    const cc = resolveClassCode(classCode);
    const s = normalizeSeatNo(seatNo);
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
          if (localRec.updatedAt > cloudRec.updatedAt && localRec.pinHash === cloudRec.pinHash) {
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

  function saveNowLocal(record) {
    if (!record || !record.seatNo) return;
    record.updatedAt = Date.now();
    writeLocalSave(record);
    dirty = true;
  }

  function flushCloudSave(record, force) {
    if (!record || !record.seatNo) return Promise.resolve(false);
    if (!loadCompleted) return Promise.resolve(false);
    const now = Date.now();
    if (!force && !dirty) return Promise.resolve(false);
    if (!force && now - lastCloudWriteMs < THROTTLE_MS) return Promise.resolve(false);

    record.updatedAt = now;
    writeLocalSave(record);
    if (window.U3_TEST_MODE) {
      dirty = false;
      return Promise.resolve(false);
    }

    const db = ensureRtdb();
    if (!db) return Promise.resolve(false);

    dirty = false;
    lastCloudWriteMs = now;
    return db.ref(getRtdbStudentsPath(record.classCode) + '/' + record.seatNo).set(record).then(function () {
      return true;
    }).catch(function () {
      dirty = true;
      return false;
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

  function resetSlot(seatNo, slotId, existingAccount, classCode) {
    const cc = resolveClassCode((existingAccount && existingAccount.classCode) || classCode);
    const s = normalizeSeatNo(seatNo);
    const sid = normalizeSlotId(slotId);
    const acc = existingAccount ? normalizeSaveRecord(existingAccount, cc) : readLocalSave(s, cc);
    if (!acc) return Promise.resolve(null);
    acc.slots[sid] = null;
    loadCompleted = true;
    saveNowLocal(acc);
    return flushCloudSave(acc, true).then(function () { return acc; });
  }

  function resetAllSlots(seatNo, existingAccount, classCode) {
    const cc = resolveClassCode((existingAccount && existingAccount.classCode) || classCode);
    const s = normalizeSeatNo(seatNo);
    const acc = existingAccount ? normalizeSaveRecord(existingAccount, cc) : readLocalSave(s, cc);
    if (!acc) return Promise.resolve(null);
    acc.slots = { '1': null, '2': null, '3': null };
    loadCompleted = true;
    saveNowLocal(acc);
    return flushCloudSave(acc, true).then(function () { return acc; });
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
    const seat = normalizeSeatNo(targetSeatNo || (parsed && parsed.seatNo) || '');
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

  function exportClassCsv(students, classCode, includePin) {
    const cc = resolveClassCode(classCode);
    const headers = ['班級', '座號'];
    if (includePin) headers.push('PIN碼');
    headers.push('主角', '等級', '目前區域', '已讀地標數', '擊敗Boss數', '知識金幣', '答題正確率', '最後更新時間');
    const rows = [headers.join(',')];
    (students || []).forEach(function (st) {
      const p = st.progress || {};
      const readCnt = Object.keys(p.readLandmarks || {}).length;
      const bossCnt = (p.defeatedBosses || []).length;
      const totalQ = Number(p.totalAnswered || 0);
      const okQ = Number(p.totalCorrect || 0);
      const acc = totalQ > 0 ? Math.round((okQ / totalQ) * 100) + '%' : '0%';
      const dt = st.updatedAt ? new Date(st.updatedAt).toLocaleString('zh-TW', { hour12: false }) : '';
      const cols = [
        '"' + resolveClassCode(st.classCode || cc) + '"',
        '"' + (st.displaySeat || st.seatNo) + '"'
      ];
      if (includePin) {
        const pinVal = st._recoveredPin || resolveAccountPin(st, cc) || '';
        cols.push('"' + pinVal + '"');
      }
      cols.push(
        '"' + (st.heroBuild ? st.heroBuild.heroId : '') + '"',
        p.level || 1,
        '"' + (p.zone || '') + '"',
        readCnt,
        bossCnt,
        p.coins || 0,
        '"' + acc + ' (' + okQ + '/' + totalQ + ')"',
        '"' + dt + '"'
      );
      rows.push(cols.join(','));
    });
    return '\uFEFF' + rows.join('\n');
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

  window.U3_SAVE = {
    DEFAULT_CLASS: DEFAULT_CLASS,
    SCHEMA_VERSION: SCHEMA_VERSION,
    SLOT_IDS: SLOT_IDS,
    normalizeClassCode: normalizeClassCode,
    resolveClassCode: resolveClassCode,
    normalizeSeatNo: normalizeSeatNo,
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
    readLocalSave: readLocalSave,
    exportSaveCode: exportSaveCode,
    importSaveCode: importSaveCode,
    loadAllStudentsOnce: loadAllStudentsOnce,
    loadActiveClassesOnce: loadActiveClassesOnce,
    exportClassCsv: exportClassCsv,
    resetStudentSave: resetStudentSave
  };
})();
