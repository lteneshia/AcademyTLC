/* =====================================================================
   Academy T.L.C. — Voice Memo Recorder & Native Talk-to-Text Dictation
   ===================================================================== */

(function () {
  var DB_NAME = 'tlc_voice_memos_db';
  var STORE_NAME = 'memos';
  var _activeRecog = null;
  var _activeTargetId = null;
  var _mediaRecorder = null;
  var _audioChunks = [];
  var _recStartTime = 0;
  var _recTimer = null;

  /* -------------------- 1. BUILT-IN TALK-TO-TEXT DICTATION -------------------- */
  window.toggleVoiceDictation = function (targetInputId, btnEl) {
    var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      toast('Tip: Tap inside the text box and use the microphone key on your device keyboard to dictate!');
      var fallbackEl = document.getElementById(targetInputId);
      if (fallbackEl) fallbackEl.focus();
      return;
    }

    if (_activeRecog) {
      try { _activeRecog.stop(); } catch (e) {}
      _activeRecog = null;
      _activeTargetId = null;
      document.querySelectorAll('.tlc-dictate-btn').forEach(function (b) {
        b.textContent = '🎙️ Dictate';
        b.classList.remove('pri');
      });
      return;
    }

    var target = document.getElementById(targetInputId);
    if (!target) {
      toast('Tap a text box first to dictate into it.');
      return;
    }

    var recog = new SpeechRec();
    recog.lang = navigator.language || 'en-US';
    recog.continuous = true;
    recog.interimResults = false;

    _activeRecog = recog;
    _activeTargetId = targetInputId;

    if (btnEl) {
      btnEl.textContent = '⏹ Listening...';
      btnEl.classList.add('pri');
    }
    toast('Listening... Speak clearly into your microphone.');

    recog.onresult = function (event) {
      var el = document.getElementById(_activeTargetId);
      if (!el) return;
      var transcript = '';
      for (var i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          transcript += event.results[i][0].transcript;
        }
      }
      transcript = transcript.trim();
      if (!transcript) return;

      var cur = el.value || '';
      var spacer = cur && !/[\s\n]$/.test(cur) ? ' ' : '';
      el.value = cur + spacer + transcript;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };

    recog.onerror = function (ev) {
      var err = (ev && ev.error) || '';
      if (err === 'not-allowed' || err === 'service-not-allowed') {
        toast('Microphone access blocked. Enable microphone permission in your browser settings or use your keyboard mic.');
      } else if (err === 'no-speech') {
        toast('No speech detected—tap Dictate again when ready.');
      } else {
        toast('Voice dictation stopped (' + (err || 'device limit') + '). You can also use your keyboard mic.');
      }
      _activeRecog = null;
      if (btnEl) {
        btnEl.textContent = '🎙️ Dictate';
        btnEl.classList.remove('pri');
      }
    };

    recog.onend = function () {
      _activeRecog = null;
      if (btnEl) {
        btnEl.textContent = '🎙️ Dictate';
        btnEl.classList.remove('pri');
      }
    };

    try {
      recog.start();
    } catch (e) {
      _activeRecog = null;
      toast('Could not start microphone: ' + (e.message || e));
    }
  };
  /* -------------------- 2. INDEXEDDB STORAGE FOR VOICE MEMOS -------------------- */
  function openVoiceDb_() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) {
        reject(new Error('Audio storage not supported on this browser.'));
        return;
      }
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = function (e) { resolve(e.target.result); };
      req.onerror = function (e) { reject(e.target.error); };
    });
  }

  async function saveVoiceMemoRecord_(rec) {
    var db = await openVoiceDb_();
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(rec);
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function (e) { reject(e.target.error); };
    });
  }

  async function getAllVoiceMemos_() {
    var db = await openVoiceDb_();
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(STORE_NAME, 'readonly');
      var req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = function () {
        var rows = req.result || [];
        rows.sort(function (a, b) { return (b.created || 0) - (a.created || 0); });
        resolve(rows);
      };
      req.onerror = function (e) { reject(e.target.error); };
    });
  }

  async function deleteVoiceMemoRecord_(id) {
    var db = await openVoiceDb_();
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function (e) { reject(e.target.error); };
    });
  }

  /* -------------------- 3. VOICE RECORDER MODAL UI -------------------- */
  window.openVoiceRecorderModal = async function (defaultTitle) {
    var titlePrefill = String(defaultTitle || '').trim();
    var body =
      '<div style="text-align:center; padding:10px 6px 14px;">' +
      '  <p class="mu sm" style="margin-top:0;">Record a spoken prayer, reflection, or sermon thought privately on your device.</p>' +
      '  <div class="f" style="text-align:left; margin-bottom:12px;">' +
      '    <span>Memo Title (optional)</span>' +
      '    <input type="text" id="vm_title_in" value="' + esc(titlePrefill) + '" placeholder="e.g., Morning Prayer · ' + esc(fmtD(today())) + '">' +
      '  </div>' +
      '  <div id="vm_timer_lbl" style="font-family:var(--serif); font-size:28px; font-weight:700; color:var(--rose-d); margin:8px 0 12px;">00:00</div>' +
      '  <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">' +
      '    <button type="button" id="vm_start_btn" class="btn pri" onclick="startVoiceMemoRecording_()">🔴 Start Recording</button>' +
      '    <button type="button" id="vm_stop_btn" class="btn" style="display:none; border-color:var(--rose); color:var(--rose-d); font-weight:700;" onclick="stopVoiceMemoRecording_()">⏹ Stop &amp; Save</button>' +
      '  </div>' +
      '</div>' +
      '<hr style="border:0; border-top:1px solid var(--line); margin:12px 0;">' +
      '<div class="ey" style="font-size:11px; color:var(--sage); margin-bottom:8px;">Saved Voice Memos</div>' +
      '<div id="vm_list_box" class="stack" style="gap:10px; max-height:38vh; overflow-y:auto;">' +
      '  <div class="mu sm" style="text-align:center; padding:12px;">Loading saved recordings...</div>' +
      '</div>';

    openModal('🎙️ Voice Memos & Spoken Prayers', body,
      '<button type="button" class="btn" onclick="stopVoiceMemoRecording_(true);closeModal()">Close</button>'
    );
    refreshVoiceMemosList_();
  };
  window.startVoiceMemoRecording_ = async function () {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast('Audio recording is not supported on this browser.');
      return;
    }
    try {
      var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      _audioChunks = [];
      var mime = '';
      if (window.MediaRecorder && MediaRecorder.isTypeSupported) {
        if (MediaRecorder.isTypeSupported('audio/mp4')) mime = 'audio/mp4';
        else if (MediaRecorder.isTypeSupported('audio/webm')) mime = 'audio/webm';
      }
      _mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);

      _mediaRecorder.ondataavailable = function (e) {
        if (e.data && e.data.size > 0) _audioChunks.push(e.data);
      };

      _mediaRecorder.onstop = async function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        clearInterval(_recTimer);
        if (!_audioChunks.length) return;

        var blob = new Blob(_audioChunks, { type: _mediaRecorder.mimeType || 'audio/webm' });
        var titleInp = document.getElementById('vm_title_in');
        var memoTitle = (titleInp && titleInp.value.trim()) || ('Voice Reflection · ' + fmtD(today()));
        var durSec = Math.max(1, Math.round((Date.now() - _recStartTime) / 1000));

        await saveVoiceMemoRecord_({
          id: 'vm_' + Date.now().toString(36),
          title: memoTitle,
          date: today(),
          duration: durSec,
          created: Date.now(),
          blob: blob
        });

        if (titleInp) titleInp.value = '';
        toast('Voice memo saved!');
        refreshVoiceMemosList_();
      };

      _mediaRecorder.start();
      _recStartTime = Date.now();

      var startBtn = document.getElementById('vm_start_btn');
      var stopBtn = document.getElementById('vm_stop_btn');
      var timerLbl = document.getElementById('vm_timer_lbl');
      if (startBtn) startBtn.style.display = 'none';
      if (stopBtn) stopBtn.style.display = 'inline-flex';

      clearInterval(_recTimer);
      _recTimer = setInterval(function () {
        var sec = Math.floor((Date.now() - _recStartTime) / 1000);
        var mm = ('0' + Math.floor(sec / 60)).slice(-2);
        var ss = ('0' + (sec % 60)).slice(-2);
        if (timerLbl) timerLbl.textContent = mm + ':' + ss;
      }, 400);
    } catch (err) {
      toast('Microphone permission needed to record audio.');
    }
  };

  window.stopVoiceMemoRecording_ = function (discard) {
    clearInterval(_recTimer);
    if (discard) _audioChunks = [];
    if (_mediaRecorder && _mediaRecorder.state !== 'inactive') {
      try { _mediaRecorder.stop(); } catch (e) {}
    }
    var startBtn = document.getElementById('vm_start_btn');
    var stopBtn = document.getElementById('vm_stop_btn');
    var timerLbl = document.getElementById('vm_timer_lbl');
    if (startBtn) startBtn.style.display = 'inline-flex';
    if (stopBtn) stopBtn.style.display = 'none';
    if (timerLbl) timerLbl.textContent = '00:00';
  };

  window.refreshVoiceMemosList_ = async function () {
    var box = document.getElementById('vm_list_box');
    if (!box) return;
    try {
      var list = await getAllVoiceMemos_();
      if (!list.length) {
        box.innerHTML = '<p class="mu sm" style="text-align:center; padding:12px;">No voice memos saved yet. Tap <b>Start Recording</b> above to record a prayer or thought.</p>';
        return;
      }
      box.innerHTML = list.map(function (m) {
        var url = URL.createObjectURL(m.blob);
        var mins = Math.floor((m.duration || 0) / 60);
        var secs = ('0' + ((m.duration || 0) % 60)).slice(-2);
        return '<div class="card" style="padding:10px 12px; border-left:3.5px solid var(--gold);">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">' +
          '  <div><b style="color:var(--rose-d); font-size:14px;">' + esc(m.title) + '</b><div class="mu sm" style="font-size:11.5px;">' + esc(fmtD(m.date) || m.date) + ' · ' + mins + ':' + secs + '</div></div>' +
          '  <button type="button" class="btn sm ghost" style="color:var(--rose); font-size:12px;" onclick="deleteVoiceMemoItem_(\'' + esc(m.id) + '\')">Delete</button>' +
          '</div>' +
          '<audio controls src="' + url + '" style="width:100%; height:34px;"></audio>' +
          '</div>';
      }).join('');
    } catch (e) {
      box.innerHTML = '<p class="mu sm" style="text-align:center;">Could not load recordings.</p>';
    }
  };

  window.deleteVoiceMemoItem_ = async function (id) {
    await deleteVoiceMemoRecord_(id);
    toast('Voice memo deleted.');
    refreshVoiceMemosList_();
  };
})();
