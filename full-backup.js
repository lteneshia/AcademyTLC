/* full-backup.js — Complete Backup & Restore for Vision Board, Bookshelf, Goals, Sabbath, Dates, Stickers & Ink */
window.exportFullTlcJournal = function() {
  var extraKeys = {};
  for (var i = 0; i < localStorage.length; i++) {
    var k = localStorage.key(i);
    if (k && (k.indexOf('tlc_') === 0 || k.indexOf('hadarah_') === 0)) {
      extraKeys[k] = localStorage.getItem(k);
    }
  }
  var payload = {
    app: 'Academy T.L.C. Full Journal',
    exportedAt: new Date().toISOString(),
    coreState: (typeof S !== 'undefined') ? S : {},
    localModules: extraKeys
  };
  var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'Academy-TLC-Full-Backup-' + (typeof today === 'function' ? today() : 'backup') + '.json';
  a.click();
  URL.revokeObjectURL(url);
  if (typeof toast === 'function') toast('Full journal & planner backup downloaded!');
};

window.importFullTlcJournal = function(input) {
  var file = input && input.files && input.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function(e) {
    try {
      var parsed = JSON.parse(e.target.result);
      if (parsed && parsed.localModules) {
        Object.keys(parsed.localModules).forEach(function(k) {
          localStorage.setItem(k, parsed.localModules[k]);
        });
      }
      if (typeof toast === 'function') toast('Full backup restored! Reloading...');
      setTimeout(function() { location.reload(); }, 700);
    } catch (err) {
      if (typeof toast === 'function') toast('Invalid backup file.');
    }
  };
  reader.readAsText(file);
};

(function() {
  var _origVSettings = window.vSettings;
  window.vSettings = function() {
    var html = (typeof _origVSettings === 'function') ? _origVSettings() : '';
    var backupCard = '<div class="card" style="background:linear-gradient(180deg,#fffdf8 0%,#f7efe0 100%);border:1.5px solid #c69c3a;margin-bottom:16px;">' +
      '<div class="hd"><h3>Complete Journal &amp; Vision Board Backup</h3><span class="tag gold">Recommended</span></div>' +
      '<p class="mu sm" style="margin-bottom:12px;">Saves your Vision Board, Bookshelf, Monthly Focus, Sabbath Rest, Important Dates, Stickers, and Stylus Ink into one portable file.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '  <button type="button" class="btn sm pri" style="border-radius:999px;" onclick="exportFullTlcJournal()">📥 Download Full Backup</button>' +
      '  <label class="btn sm" style="border-radius:999px;cursor:pointer;margin:0;">📤 Restore Full Backup<input type="file" accept=".json" style="display:none;" onchange="importFullTlcJournal(this)"></label>' +
      '</div></div>';
    return html.replace('<div class="card"', backupCard + '<div class="card"');
  };
})();
