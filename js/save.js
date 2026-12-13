/**
 * 六上社會第三單元 ARPG — 雲端存檔（Firebase RTDB）＋ 本機雙寫 ＋ 離線存檔碼 ＋ 教師 CSV 匯出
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

  const RTDB_STUDENTS_PATH = 'lingyi_607/social_u3_arpg/students';
  const LOCAL_PREFIX = 'social6a_u3_arpg_save_v1_';
  const LOCAL_LAST_SEAT_KEY = 'social6a_u3_arpg_last_seat_v1';
  const SCHEMA_VERSION = 1;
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

  function normalizeSeatNo(raw) {
    const digits = String(raw || '').replace(/\D+/g, '');
    if (!digits) return '';
    const num = parseInt(digits, 10);
    if (isNaN(num) || num < 1 || num > 99) return '';
    return num < 10 ? '0' + num : String(num);
  }

  function fnv1a(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function hashPin(seatNo, pin4) {
    const s = normalizeSeatNo(seatNo) + '::u3pin::' + String(pin4 || '').trim();
    return fnv1a(s) + fnv1a('r2:' + s);
  }

  function normalizeSaveRecord(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const p = raw.progress || {};
    const hb = raw.heroBuild || {};
    const st = hb.stats || {};
    return {
      schemaVersion: Number(raw.schemaVersion || SCHEMA_VERSION),
      seatNo: normalizeSeatNo(raw.seatNo || ''),
      pinHash: String(raw.pinHash || ''),
      updatedAt: Number(raw.updatedAt || 0),
      heroBuild: {
        heroId: String(hb.heroId || 'zhen'),
        stats: {
          pAtk: Number(st.pAtk || 5),
          pHp: Number(st.pHp || 5),
          pFocus: Number(st.pFocus || 5),
          pLuck: Number(st.pLuck || 5)
        },
        buildLocked: !!hb.buildLocked,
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
        equipped: {
          head: (p.equipped && p.equipped.head) || null,
          weapon: (p.equipped && p.equipped.weapon) || null,
          offhand: (p.equipped && p.equipped.offhand) || null,
          cape: (p.equipped && p.equipped.cape) || null,
          aura: (p.equipped && p.equipped.aura) || null
        },
        inventory: normalizeList(p.inventory),
        defeatedBosses: normalizeList(p.defeatedBosses),
        openedChests: normalizeList(p.openedChests),
        readLandmarks: (p.readLandmarks && typeof p.readLandmarks === 'object') ? p.readLandmarks : {},
        questionStats: (p.questionStats && typeof p.questionStats === 'object') ? p.questionStats : {},
        slowReadMode: !!p.slowReadMode,
        totalAnswered: Number(p.totalAnswered || 0),
        totalCorrect: Number(p.totalCorrect || 0)
      }
    };
  }

  function readLocalSave(seatNo) {
    const s = normalizeSeatNo(seatNo);
    if (!s) return null;
    try {
      const txt = localStorage.getItem(LOCAL_PREFIX + s);
      if (!txt) return null;
      return normalizeSaveRecord(JSON.parse(txt));
    } catch (_err) {
      return null;
    }
  }

  function writeLocalSave(record) {
    if (!record || !record.seatNo) return false;
    try {
      localStorage.setItem(LOCAL_PREFIX + record.seatNo, JSON.stringify(record));
      localStorage.setItem(LOCAL_LAST_SEAT_KEY, record.seatNo);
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

  /**
   * 啟動讀取單筆學生存檔（含 4 秒超時保護與 localStorage 較新比對）
   * 在此函式完成前，loadCompleted 保持 false，禁止任何自動覆寫雲端
   */
  function loadStudentStateOnce(seatNo) {
    loadCompleted = false;
    const s = normalizeSeatNo(seatNo);
    const localRec = readLocalSave(s);
    const db = ensureRtdb();

    if (!s) {
      loadCompleted = true;
      return Promise.resolve({ record: null, source: 'none' });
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

      db.ref(RTDB_STUDENTS_PATH + '/' + s).once('value').then(function (snap) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        const cloudRec = normalizeSaveRecord(snap.val());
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

    const db = ensureRtdb();
    if (!db) return Promise.resolve(false);

    dirty = false;
    lastCloudWriteMs = now;
    return db.ref(RTDB_STUDENTS_PATH + '/' + record.seatNo).set(record).then(function () {
      return true;
    }).catch(function () {
      dirty = true;
      return false;
    });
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

  function exportSaveCode(record) {
    const json = JSON.stringify(record);
    const b64 = btoa(unescape(encodeURIComponent(json)));
    const chk = fnv1a('u3code::' + b64);
    return 'U3SAVE1:' + chk + ':' + b64;
  }

  function importSaveCode(codeStr) {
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
    const json = decodeURIComponent(escape(atob(b64)));
    const rec = normalizeSaveRecord(JSON.parse(json));
    if (!rec || !rec.seatNo || !rec.heroBuild.buildLocked) {
      throw new Error('存檔碼內容無效');
    }
    writeLocalSave(rec);
    return rec;
  }

  function loadAllStudentsOnce() {
    const db = ensureRtdb();
    const localMap = {};
    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && k.indexOf(LOCAL_PREFIX) === 0) {
          const rec = normalizeSaveRecord(JSON.parse(localStorage.getItem(k)));
          if (rec && rec.seatNo) localMap[rec.seatNo] = rec;
        }
      }
    } catch (_err) {}

    if (!db) {
      return Promise.resolve(Object.keys(localMap).sort().map(function (k) { return localMap[k]; }));
    }

    return db.ref(RTDB_STUDENTS_PATH).once('value').then(function (snap) {
      const val = snap.val() || {};
      Object.keys(val).forEach(function (seat) {
        const rec = normalizeSaveRecord(val[seat]);
        if (rec && rec.seatNo) localMap[rec.seatNo] = rec;
      });
      return Object.keys(localMap).sort().map(function (k) { return localMap[k]; });
    }).catch(function () {
      return Object.keys(localMap).sort().map(function (k) { return localMap[k]; });
    });
  }

  function exportClassCsv(students) {
    const rows = [
      ['座號', '主角', '等級', '目前區域', '已讀地標數', '擊敗Boss數', '知識金幣', '答題正確率', '最後更新時間'].join(',')
    ];
    (students || []).forEach(function (st) {
      const p = st.progress || {};
      const readCnt = Object.keys(p.readLandmarks || {}).length;
      const bossCnt = (p.defeatedBosses || []).length;
      const totalQ = Number(p.totalAnswered || 0);
      const okQ = Number(p.totalCorrect || 0);
      const acc = totalQ > 0 ? Math.round((okQ / totalQ) * 100) + '%' : '0%';
      const dt = st.updatedAt ? new Date(st.updatedAt).toLocaleString('zh-TW', { hour12: false }) : '';
      rows.push([
        '"' + st.seatNo + '"',
        '"' + (st.heroBuild ? st.heroBuild.heroId : '') + '"',
        p.level || 1,
        '"' + (p.zone || '') + '"',
        readCnt,
        bossCnt,
        p.coins || 0,
        '"' + acc + ' (' + okQ + '/' + totalQ + ')"',
        '"' + dt + '"'
      ].join(','));
    });
    return '\uFEFF' + rows.join('\n');
  }

  function resetStudentSave(seatNo) {
    const s = normalizeSeatNo(seatNo);
    if (!s) return Promise.resolve(false);
    try { localStorage.removeItem(LOCAL_PREFIX + s); } catch (_err) {}
    const db = ensureRtdb();
    if (!db) return Promise.resolve(true);
    return db.ref(RTDB_STUDENTS_PATH + '/' + s).remove().then(function () { return true; }).catch(function () { return false; });
  }

  window.U3_SAVE = {
    normalizeSeatNo: normalizeSeatNo,
    normalizeList: normalizeList,
    hashPin: hashPin,
    loadStudentStateOnce: loadStudentStateOnce,
    markLoadReady: markLoadReady,
    saveNowLocal: saveNowLocal,
    flushCloudSave: flushCloudSave,
    startAutoSaveLoop: startAutoSaveLoop,
    stopAutoSaveLoop: stopAutoSaveLoop,
    getLastSeat: getLastSeat,
    readLocalSave: readLocalSave,
    exportSaveCode: exportSaveCode,
    importSaveCode: importSaveCode,
    loadAllStudentsOnce: loadAllStudentsOnce,
    exportClassCsv: exportClassCsv,
    resetStudentSave: resetStudentSave
  };
})();
