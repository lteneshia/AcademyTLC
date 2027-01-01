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
  if (typeof toast === 'function') toast('Complete journal & planner backup downloaded!');
};

window.importFullTlcJournal = function(input) {
  var file = input && input.files && input.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function(e) {
    try {
      var parsed = JSON.parse(e.target.result);
      if (parsed && parsed.coreState && typeof put === 'function' && typeof TABLES !== 'undefined') {
        TABLES.forEach(function(t) {
          var bucket = parsed.coreState[t] || {};
          Object.values(bucket).forEach(function(rec) { put(t, rec, true); });
        });
      }
      if (parsed && parsed.localModules) {
        Object.keys(parsed.localModules).forEach(function(k) {
          localStorage.setItem(k, parsed.localModules[k]);
        });
      }
      if (typeof toast === 'function') toast('Complete backup restored! Reloading...');
      setTimeout(function() { location.reload(); }, 700);
    } catch (err) {
      if (typeof toast === 'function') toast('Invalid backup file.');
    }
  };
  reader.readAsText(file);
};
