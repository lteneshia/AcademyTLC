/* =====================================================================
   Academy T.L.C. — Fellowship, Friend Invites, Shared Reading & Chat
   ===================================================================== */

function getMyDeviceId_() {
  var id = localStorage.getItem('tlc_device_uid_v1');
  if (!id) {
    id = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
    localStorage.setItem('tlc_device_uid_v1', id);
  }
  return id;
}

function getMyFriendCode_() {
  var code = localStorage.getItem('tlc_friend_code_v1');
  if (!code) {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var rand = '';
    for (var i = 0; i < 5; i++) rand += chars.charAt(Math.floor(Math.random() * chars.length));
    code = 'TLC-' + rand;
    localStorage.setItem('tlc_friend_code_v1', code);
  }
  return code;
}
/* -------------------- PROFILE AVATARS (DEFAULTS, STICKERS & PHOTO UPLOAD) -------------------- */

var TLC_DEFAULT_AVATARS = [
  { id: 'dove', label: 'Peace Dove', emoji: '🕊️', bg: '#E1ECF2', border: '#2A556F' },
  { id: 'cross', label: 'Golden Cross', emoji: '✝️', bg: '#FCF5E3', border: '#D4AF37' },
  { id: 'bible', label: 'Open Word', emoji: '📖', bg: '#D3EAE8', border: '#1B6B78' },
  { id: 'pray', label: 'Prayer Hands', emoji: '🙏', bg: '#FBF3EB', border: '#E2723B' },
  { id: 'floral', label: 'Grace Rose', emoji: '🌸', bg: '#FBE9E7', border: '#C97B7B' },
  { id: 'sunrise', label: 'New Mercies', emoji: '🌅', bg: '#FFF3E0', border: '#E2723B' },
  { id: 'olive', label: 'Olive Branch', emoji: '🌿', bg: '#E8F3EE', border: '#1B6B78' },
  { id: 'crown', label: 'Crown of Life', emoji: '👑', bg: '#FCF5E3', border: '#C89E31' }
];

function getMyAvatarValue_() {
  return localStorage.getItem('tlc_my_avatar_v1') || 'preset:dove';
}

function renderAvatarBadge_(avatarVal, nameStr, sizePx) {
  var sz = sizePx || 44;
  var valStr = String(avatarVal || '').trim();
  var wrapStyle = 'width:' + sz + 'px;height:' + sz + 'px;border-radius:50%;flex:none;display:inline-flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 2px 8px rgba(15,74,83,0.12);';

  if (valStr.indexOf('data:image/') === 0 || valStr.indexOf('./') === 0 || valStr.indexOf('http') === 0) {
    return '<div style="' + wrapStyle + 'border:2px solid var(--gold);background:#fff;">' +
      '<img src="' + esc(valStr) + '" alt="Avatar" style="width:100%;height:100%;object-fit:cover;"></div>';
  }

  var presetKey = valStr.indexOf('preset:') === 0 ? valStr.slice(7) : 'dove';
  var found = TLC_DEFAULT_AVATARS.filter(function(a) { return a.id === presetKey; })[0];
  if (found) {
    return '<div style="' + wrapStyle + 'background:' + found.bg + ';border:2px solid ' + found.border + ';font-size:' + Math.round(sz * 0.52) + 'px;">' + found.emoji + '</div>';
  }

  var initial = (String(nameStr || 'B').trim().charAt(0) || 'B').toUpperCase();
  return '<div style="' + wrapStyle + 'background:var(--gold2);border:2px solid var(--gold);color:var(--rose-d);font-weight:700;font-size:' + Math.round(sz * 0.44) + 'px;">' + esc(initial) + '</div>';
}

function openAvatarPickerModal_() {
  var cur = getMyAvatarValue_();
  var myName = (cfg().name || localStorage.getItem('tlc_user_name_v1') || 'Believer').trim();

  var body = '<div style="text-align:center;margin-bottom:14px;">' +
    renderAvatarBadge_(cur, myName, 74) +
    '<div class="mu sm" style="margin-top:6px;">Choose a default faith emblem, a sticker, or upload your own photo</div>' +
    '</div>';

  body += '<div class="ey" style="font-size:11px;color:var(--sage);margin-bottom:8px;">Default Faith Avatars</div>';
  body += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:16px;">';
  TLC_DEFAULT_AVATARS.forEach(function(a) {
    var isSel = (cur === 'preset:' + a.id);
    var st = isSel ? 'border:2px solid var(--rose);background:var(--blush);' : 'border:1px solid var(--line);background:var(--card);';
    body += '<button type="button" onclick="selectPresetAvatar_(\'' + a.id + '\')" style="padding:10px 4px;border-radius:12px;display:flex;flex-direction:column;align-items:center;gap:4px;' + st + '">' +
      '<span style="font-size:24px;">' + a.emoji + '</span>' +
      '<span style="font-size:11px;font-weight:600;color:var(--ink);">' + esc(a.label) + '</span>' +
      '</button>';
  });
  body += '</div>';

  body += '<div class="ey" style="font-size:11px;color:var(--sage);margin-bottom:8px;">Or Pick a Faith &amp; Fellowship Character</div>';
  body += '<button type="button" class="btn" style="width:100%;justify-content:center;border-color:var(--gold);background:var(--gold2);margin-bottom:16px;" onclick="openCharacterStickerAvatarModal_()">✨ Browse Character Stickers</button>';

  body += '<div class="ey" style="font-size:11px;color:var(--sage);margin-bottom:8px;">Or Upload Your Own Photo / Sticker</div>';
  body += '<label class="btn pri" style="width:100%;justify-content:center;cursor:pointer;">📷 Choose Photo From Device' +
    '<input type="file" accept="image/*" hidden onchange="handleAvatarPhotoUpload_(this.files && this.files[0])"></label>';

  openModal('Choose Profile Photo', body, '<button type="button" class="btn" onclick="closeModal()">Done</button>');
}

function openCharacterStickerAvatarModal_() {
  var list = window._tlcPeopleAvatarStickers || [];
  if (!list.length) {
    openModal(
      'Choose a Character Sticker',
      '<div style="text-align:center;padding:28px 12px;" class="mu">' + ic('today', 'spin') + ' Loading Faith &amp; Fellowship stickers...</div>',
      '<button type="button" class="btn" onclick="openAvatarPickerModal_()">‹ Back</button>'
    );
    loadPeopleStickerAvatars_(function() {
      openCharacterStickerAvatarModal_();
    });
    return;
  }

  var gridHtml = '<p class="mu sm" style="margin-top:0;margin-bottom:12px;">Tap any character sticker below to set it as your profile avatar.</p>';
  gridHtml += '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;max-height:58vh;overflow-y:auto;padding:6px;">';
  list.forEach(function(cropUrl, idx) {
    gridHtml += '<button type="button" onclick="selectStickerAvatar_(window._tlcPeopleAvatarStickers[' + idx + '])" ' +
      'style="width:100%;height:96px;min-height:96px;padding:8px;border-radius:16px;border:1.5px solid var(--gold);background:#FDFBF7;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(15,74,83,0.08);">' +
      '<img src="' + cropUrl + '" alt="Character Sticker" style="width:74px;height:74px;object-fit:contain;display:block;">' +
      '</button>';
  });
  gridHtml += '</div>';

  openModal(
    'Choose a Character Sticker',
    gridHtml,
    '<button type="button" class="btn" onclick="openAvatarPickerModal_()">‹ Back to Avatars</button>'
  );
}


function selectPresetAvatar_(presetId) {
  localStorage.setItem('tlc_my_avatar_v1', 'preset:' + presetId);
  syncMyFellowshipProfile_();
  openAvatarPickerModal_();
  render();
  toast('Profile avatar updated!');
}

function handleAvatarPhotoUpload_(fileObj) {
  if (!fileObj) return;
  var reader = new FileReader();
  reader.onload = function() {
    var img = new Image();
    img.onload = function() {
      var size = 140;
      var cv = document.createElement('canvas');
      cv.width = size;
      cv.height = size;
      var ctx = cv.getContext('2d');
      var minSide = Math.min(img.width, img.height);
      var sx = (img.width - minSide) / 2;
      var sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      var dataUrl = cv.toDataURL('image/jpeg', 0.8);
      localStorage.setItem('tlc_my_avatar_v1', dataUrl);
      syncMyFellowshipProfile_();
      closeModal();
      render();
      toast('Profile photo updated!');
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(fileObj);
}
/* -------------------- INDIVIDUAL STICKER CROPS FOR AVATARS -------------------- */
window._tlcPeopleAvatarStickers = window._tlcPeopleAvatarStickers || [];

function loadPeopleStickerAvatars_(cb) {
  if (window._tlcPeopleAvatarStickers && window._tlcPeopleAvatarStickers.length) {
    if (cb) cb(window._tlcPeopleAvatarStickers);
    return;
  }
  if (typeof getCategoryStickers === 'function') {
    getCategoryStickers({ id: 'faith-and-fellowship', prefix: 'people-', count: 16 }).then(function(crops) {
      window._tlcPeopleAvatarStickers = crops || [];
      if (cb) cb(window._tlcPeopleAvatarStickers);
    });
  }
}

function selectStickerAvatar_(croppedDataUrl) {
  var img = new Image();
  img.onload = function() {
    var size = 140;
    var cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#FDFBF7';
    ctx.fillRect(0, 0, size, size);
    var scale = Math.min((size * 0.84) / img.width, (size * 0.84) / img.height);
    var w = img.width * scale;
    var h = img.height * scale;
    ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    var finalUrl = cv.toDataURL('image/jpeg', 0.85);
    localStorage.setItem('tlc_my_avatar_v1', finalUrl);
    syncMyFellowshipProfile_();
    closeModal();
    render();
    toast('Profile sticker saved!');
  };
  img.src = croppedDataUrl;
}


window._tlcUnreadByFriend = window._tlcUnreadByFriend || {};
window._tlcTotalUnread = 0;

function getReadTimestampsMap_() {
  try { return JSON.parse(localStorage.getItem('tlc_chat_read_ts_v1') || '{}'); } catch (e) { return {}; }
}

function markFriendChatRead_(friendId) {
  if (!friendId) return;
  var map = getReadTimestampsMap_();
  map[friendId] = new Date().toISOString();
  localStorage.setItem('tlc_chat_read_ts_v1', JSON.stringify(map));
  if (window._tlcUnreadByFriend) delete window._tlcUnreadByFriend[friendId];
  recalcTotalUnread_();
}

function recalcTotalUnread_() {
  var sum = 0;
  Object.keys(window._tlcUnreadByFriend || {}).forEach(function(k) {
    sum += (window._tlcUnreadByFriend[k] || 0);
  });
  window._tlcTotalUnread = sum;
}

async function pollUnreadMessages_() {
  var myId = getMyDeviceId_();
  try {
    var rows = await sbFetch_(
      '/rest/v1/tlc_messages?select=id,sender_id,created_at&recipient_id=eq.' + myId + '&order=created_at.desc&limit=100'
    );
    var readMap = getReadTimestampsMap_();
    var counts = {};
    (rows || []).forEach(function(m) {
      var lastSeen = readMap[m.sender_id] || '';
      if (!lastSeen || m.created_at > lastSeen) {
        if (UI.view === 'prayerWall' && UI.commSubTab === 'chat' && UI.activeChatFriendId === m.sender_id) {
          markFriendChatRead_(m.sender_id);
        } else {
          counts[m.sender_id] = (counts[m.sender_id] || 0) + 1;
        }
      }
    });
    var prevTotal = window._tlcTotalUnread || 0;
    window._tlcUnreadByFriend = counts;
    recalcTotalUnread_();
    if (window._tlcTotalUnread !== prevTotal) render();
  } catch (e) {}
}

if (!window._tlcUnreadPollerStarted) {
  window._tlcUnreadPollerStarted = true;
  setTimeout(pollUnreadMessages_, 1800);
  setInterval(pollUnreadMessages_, 18000);
}

function syncMyFellowshipProfile_() {
  var myId = getMyDeviceId_();
  var myCode = getMyFriendCode_();
  var myName = (cfg().name || localStorage.getItem('tlc_user_name_v1') || 'Believer').trim();
  var meta = (typeof getActivePlanMeta_ === 'function') ? getActivePlanMeta_() : { id: 'group_live', title: 'Academy T.L.C. Group Plan' };
  var rows = (typeof getPlanRowsByMeta_ === 'function') ? getPlanRowsByMeta_(meta) : (window._rawAdminPlan || []);
  var doneMap = (S.adminPlanProgressById && S.adminPlanProgressById[meta.id]) || S.adminPlanDone || {};
  var prog = (typeof getPlanProgressFor_ === 'function') ? getPlanProgressFor_(rows, doneMap) : { pct: 0 };

  return sbFetch_('/rest/v1/tlc_profiles', {
    method: 'POST',
    headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify([{
      device_id: myId,
      friend_code: myCode,
      display_name: myName,
      avatar_url: getMyAvatarValue_(),
      active_plan_title: meta.title || 'Academy T.L.C. Group Plan',
      active_plan_pct: prog.pct || 0,
      updated_at: new Date().toISOString()
    }])
  }).catch(function() {});
}

window._tlcFriends = window._tlcFriends || [];
window._tlcFriendMessages = window._tlcFriendMessages || [];

async function loadFellowshipData_() {
  var myId = getMyDeviceId_();
  await syncMyFellowshipProfile_();
  try {
    var links = await sbFetch_('/rest/v1/tlc_friendships?or=(requester_id.eq.' + myId + ',addressee_id.eq.' + myId + ')');
    var friendIds = [];
    (links || []).forEach(function(l) {
      var other = l.requester_id === myId ? l.addressee_id : l.requester_id;
      if (other && friendIds.indexOf(other) < 0) friendIds.push(other);
    });
    if (friendIds.length) {
      var profs = await sbFetch_('/rest/v1/tlc_profiles?device_id=in.(' + friendIds.join(',') + ')');
      window._tlcFriends = profs || [];
    } else {
      window._tlcFriends = [];
    }
  } catch (e) {}
  render();
}


function shareFriendInviteLink_() {
  var myCode = getMyFriendCode_();
  var myName = (cfg().name || 'A friend').trim();
  var baseUrl = window.location.href.split('#')[0].split('?')[0];
  var inviteUrl = baseUrl + '?invite=' + encodeURIComponent(myCode);
  var msg = myName + ' invited you to read Scripture & pray together on Academy T.L.C.! Join here or enter Friend Code ' + myCode + ': ' + inviteUrl;

  if (navigator.share) {
    navigator.share({ title: 'Join Me on Academy T.L.C.', text: msg, url: inviteUrl }).catch(function() {});
  } else {
    copyText(msg, 'Invite message & link copied to share!');
  }
}

async function connectByFriendCode_(rawCode) {
  var code = String(rawCode || val('tlc_add_code_in') || '').toUpperCase().trim();
  if (!code) { toast('Enter a friend code like TLC-8X4K2.'); return; }
  if (!code.startsWith('TLC-')) code = 'TLC-' + code;
  if (code === getMyFriendCode_()) { toast('That is your own friend code!'); return; }

  try {
    await syncMyFellowshipProfile_();
    var found = await sbFetch_('/rest/v1/tlc_profiles?friend_code=eq.' + encodeURIComponent(code));
    if (!found || !found.length) {
      toast('No member found with code ' + code + '. Ask them to open their Community tab once first.');
      return;
    }
    var friend = found[0];
    var myId = getMyDeviceId_();
    await sbFetch_('/rest/v1/tlc_friendships', {
      method: 'POST',
      headers: { 'Prefer': 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify([{ requester_id: myId, addressee_id: friend.device_id, status: 'accepted' }])
    });
    toast('Connected with ' + friend.display_name + '!');
    await loadFellowshipData_();
  } catch (err) {
    toast('Could not add friend: ' + (err.message || err));
  }
}

function checkIncomingInviteParam_() {
  try {
    var params = new URLSearchParams(window.location.search);
    var inv = params.get('invite');
    if (inv) {
      window.history.replaceState({}, document.title, window.location.pathname);
      setTimeout(function() {
        connectByFriendCode_(inv);
        UI.commSubTab = 'friends';
        go('prayerWall');
      }, 900);
    }
  } catch (e) {}
}
/* -------------------- FELLOWSHIP CHAT & READING ENCOURAGEMENT -------------------- */

async function openFriendChat_(friendId, presetContext) {
  UI.activeChatFriendId = friendId;
  UI.chatPresetContext = presetContext || '';
  UI.commSubTab = 'chat';
  render();
  await fetchFriendMessages_(friendId);
}

async function fetchFriendMessages_(friendId) {
  if (!friendId) return;
  var myId = getMyDeviceId_();
  try {
    var rows = await sbFetch_(
      '/rest/v1/tlc_messages?or=(and(sender_id.eq.' + myId + ',recipient_id.eq.' + friendId + '),and(sender_id.eq.' + friendId + ',recipient_id.eq.' + myId + '))&order=created_at.asc&limit=80'
    );
    window._tlcFriendMessages = rows || [];
         markFriendChatRead_(friendId);

    render();
    setTimeout(function() {
      var box = document.getElementById('tlc_chat_scroll');
      if (box) box.scrollTop = box.scrollHeight;
    }, 60);
  } catch (e) {}
}

async function sendFriendMessage_() {
  var friendId = UI.activeChatFriendId;
  var inp = document.getElementById('tlc_chat_input');
  var text = inp ? inp.value.trim() : '';
  if (!friendId || !text) return;

  var myId = getMyDeviceId_();
  var myName = (cfg().name || localStorage.getItem('tlc_user_name_v1') || 'Friend').trim();
  var ctx = UI.chatPresetContext || '';

  inp.value = '';
  UI.chatPresetContext = '';

  try {
    await sbFetch_('/rest/v1/tlc_messages', {
      method: 'POST',
      headers: { 'Prefer': 'return=minimal' },
      body: JSON.stringify([{
        sender_id: myId,
        sender_name: myName,
        recipient_id: friendId,
        plan_context: ctx,
        body: text
      }])
    });
    await fetchFriendMessages_(friendId);
  } catch (err) {
    toast('Could not send message: ' + (err.message || err));
  }
}

function removeFriendConnection_(friendId, friendName) {
  confirmBox('Remove ' + (friendName || 'this friend') + ' from your Friends Circle?', 'Remove Friend', async function() {
    var myId = getMyDeviceId_();
    try {
      await sbFetch_('/rest/v1/tlc_friendships?or=(and(requester_id.eq.' + myId + ',addressee_id.eq.' + friendId + '),and(requester_id.eq.' + friendId + ',addressee_id.eq.' + myId + '))', {
        method: 'DELETE'
      });
      if (UI.activeChatFriendId === friendId) UI.activeChatFriendId = '';
      toast('Friend removed.');
      await loadFellowshipData_();
    } catch (e) {
      toast('Could not remove friend.');
    }
  });
}
function renderFriendsCircleTab_() {
  var myCode = getMyFriendCode_();
  var myName = (cfg().name || localStorage.getItem('tlc_user_name_v1') || 'Believer').trim();
  var friends = window._tlcFriends || [];
  var blocked = JSON.parse(localStorage.getItem('tlc_blocked_friends_v1') || '[]');
  var visibleFriends = friends.filter(function(f) { return blocked.indexOf(f.device_id) < 0; });

  var h = '<div class="card" style="padding:18px 20px; margin-bottom:16px; border-top:4px solid var(--gold); background:var(--gold2);">';
  h += '  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">';
  h += '    <div style="display:flex; align-items:center; gap:12px;">';
  h += '      <div onclick="openAvatarPickerModal_()" style="cursor:pointer;" title="Change Profile Photo">' + renderAvatarBadge_(getMyAvatarValue_(), myName, 54) + '</div>';
  h += '      <div>';
  h += '        <div class="ey" style="font-size:11px; color:var(--rose-d);">Your Fellowship Invite Code</div>';
  h += '        <div style="font-size:21px; font-weight:700; letter-spacing:0.08em; color:var(--ink); margin-top:2px;">' + esc(myCode) + '</div>';
  h += '      </div>';
  h += '    </div>';
  h += '    <div style="display:flex; gap:8px; flex-wrap:wrap;">';
  h += '      <button type="button" class="btn sm" onclick="openAvatarPickerModal_()">🖼️ Edit Photo</button>';
  h += '      <button type="button" class="btn sm" onclick="copyText(\'' + esc(myCode) + '\', \'Friend code copied!\')">' + ic('copy') + ' Copy Code</button>';
  h += '      <button type="button" class="btn sm pri" onclick="shareFriendInviteLink_()">💌 Invite Friend</button>';
  h += '    </div>';
  h += '  </div>';
  h += '  <div style="display:flex; gap:8px; margin-top:14px; flex-wrap:wrap;">';
  h += '    <input type="text" id="tlc_add_code_in" placeholder="Enter a friend\'s code (e.g. TLC-8X4K2)" style="flex:1; min-width:180px; background:var(--card);">';
  h += '    <button type="button" class="btn sm pri" onclick="connectByFriendCode_()">+ Add Friend</button>';
  h += '  </div>';
  h += '</div>';

  if (!visibleFriends.length) {
    h += '<div class="card empty">' + emptyArt() + '<h3>Walk Together in the Word</h3><p>Share your Friend Code or tap <b>Invite Friend</b> above to connect with friends, see what reading plans they are following, and encourage one another in Christ.</p></div>';
    return h;
  }

  h += '<div class="stack" style="gap:12px;">';
  visibleFriends.forEach(function(fr) {
    var pct = parseInt(fr.active_plan_pct, 10) || 0;
    var planTitle = fr.active_plan_title || 'Academy T.L.C. Group Plan';
    h += '<div class="card" style="padding:16px 18px; border-left:4px solid var(--rose);">';
    h += '  <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">';
    h += '    <div style="display:flex; align-items:center; gap:12px; flex:1; min-width:190px;">';
    h +=        renderAvatarBadge_(fr.avatar_url, fr.display_name, 46);
    h += '      <div>';
    h += '        <b style="font-size:17px; color:var(--ink);">' + esc(fr.display_name || 'Friend') + '</b>';
    h += '        <span class="mu sm" style="margin-left:6px;">(' + esc(fr.friend_code) + ')</span>';
    h += '        <div class="mu sm" style="margin-top:4px;">📖 Reading: <b style="color:var(--rose-d);">' + esc(planTitle) + '</b> · ' + pct + '%</div>';
    h += '      </div>';
    h += '    </div>';
    h += '    <div style="display:flex; gap:6px; flex-wrap:wrap;">';
    h += '      <button type="button" class="btn sm pri" onclick="openFriendChat_(\'' + esc(fr.device_id) + '\')">💬 Message</button>';
    h += '      <button type="button" class="btn sm" style="border-color:var(--gold); background:var(--gold2);" onclick="openFriendChat_(\'' + esc(fr.device_id) + '\', \'📖 ' + esc(planTitle) + ' (' + pct + '%)\')">🙌 Encourage</button>';
    h += '      <button type="button" class="btn sm ghost" style="color:var(--mu);" onclick="removeFriendConnection_(\'' + esc(fr.device_id) + '\',\'' + esc(fr.display_name) + '\')" title="Remove Friend">✕</button>';
    h += '    </div>';
    h += '  </div>';
    h += '  <div class="prog" style="height:7px; border-radius:7px; background:var(--paper2); overflow:hidden; margin-top:10px;"><i style="display:block; height:100%; width:' + pct + '%; background:linear-gradient(90deg, var(--rose), var(--gold));"></i></div>';
    h += '</div>';
  });
  h += '</div>';
  return h;
}

function renderFellowshipChatTab_() {
  var friends = window._tlcFriends || [];
  if (!friends.length) {
    return '<div class="card empty">' + emptyArt() + '<h3>No Friends Connected Yet</h3><p>Add a friend using their Friend Code in the <b>Friends</b> tab to start chatting and sharing scripture.</p><button type="button" class="btn pri" onclick="UI.commSubTab=\'friends\';render()">Go to Friends Circle</button></div>';
  }

  var activeId = UI.activeChatFriendId || friends[0].device_id;
  if (UI.activeChatFriendId !== activeId) {
    UI.activeChatFriendId = activeId;
    setTimeout(function() { fetchFriendMessages_(activeId); }, 40);
  }
  var activeFriend = friends.filter(function(f) { return f.device_id === activeId; })[0] || friends[0];
  var myId = getMyDeviceId_();
  var msgs = window._tlcFriendMessages || [];
  var unreadMap = window._tlcUnreadByFriend || {};

  var h = '<div class="chips" style="margin-bottom:12px;">' + friends.map(function(fr) {
    var on = (fr.device_id === activeId);
    var uCnt = unreadMap[fr.device_id] || 0;
    var badge = uCnt ? ' <span style="background:var(--gold);color:var(--ink);border-radius:99px;padding:1px 6px;font-size:11px;font-weight:700;margin-left:4px;">' + uCnt + '</span>' : '';
    return '<button type="button" class="chip' + (on ? ' on' : '') + '" onclick="openFriendChat_(\'' + esc(fr.device_id) + '\')">💬 ' + esc(fr.display_name) + badge + '</button>';
  }).join('') + '</div>';

  h += '<div class="card" style="padding:16px; display:flex; flex-direction:column;">';
  h += '  <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding-bottom:10px; border-bottom:1px solid var(--line); margin-bottom:10px;">';
  h += '    <div style="display:flex; align-items:center; gap:10px;">';
  h +=        renderAvatarBadge_(activeFriend.avatar_url, activeFriend.display_name, 38);
  h += '      <div><b style="color:var(--rose-d); font-size:16px;">Chat with ' + esc(activeFriend.display_name) + '</b><div class="mu sm" style="font-size:11.5px;">📖 ' + esc(activeFriend.active_plan_title || 'Reading Plan') + ' (' + (activeFriend.active_plan_pct || 0) + '%)</div></div>';
  h += '    </div>';
  h += '    <button type="button" class="btn sm ghost" onclick="fetchFriendMessages_(\'' + esc(activeId) + '\')">↻ Refresh</button>';
  h += '  </div>';

  h += '  <div id="tlc_chat_scroll" style="height:290px; overflow-y:auto; display:flex; flex-direction:column; gap:8px; padding:6px 4px; margin-bottom:10px;">';
  if (!msgs.length) {
    h += '  <p class="mu sm" style="text-align:center; margin:auto;">No messages yet. Say hello or share a verse that blessed you today!</p>';
  }
  msgs.forEach(function(m) {
    var isMe = (m.sender_id === myId);
    var bubbleStyle = isMe
      ? 'align-self:flex-end; background:var(--rose); color:#fff; border-radius:16px 16px 4px 16px;'
      : 'align-self:flex-start; background:var(--paper2); color:var(--ink); border:1px solid var(--line); border-radius:16px 16px 16px 4px;';
    h += '  <div style="max-width:80%; padding:10px 14px; font-size:14.5px; line-height:1.4; ' + bubbleStyle + '">';
    if (m.plan_context) {
      h += '  <div style="font-size:11px; font-weight:700; opacity:0.88; margin-bottom:4px; border-bottom:1px solid rgba(255,255,255,0.25); padding-bottom:2px;">' + esc(m.plan_context) + '</div>';
    }
    h += '    <div>' + renderTipInOrText_(m.body, isMe) + '</div>';

    h += '  </div>';
  });
  h += '  </div>';

  if (UI.chatPresetContext) {
    h += '  <div style="display:flex; justify-content:space-between; align-items:center; background:var(--gold2); border:1px solid var(--gold); padding:6px 10px; border-radius:8px; font-size:12px; margin-bottom:8px;">';
    h += '    <span>Encouraging on: <b>' + esc(UI.chatPresetContext) + '</b></span>';
    h += '    <button type="button" class="link" onclick="UI.chatPresetContext=\'\';render()">✕</button>';
    h += '  </div>';
  }

  h += '  <form onsubmit="event.preventDefault();sendFriendMessage_();" style="display:flex; gap:8px;">';
  h += '    <input type="text" id="tlc_chat_input" placeholder="Write an encouraging message or verse..." style="flex:1; min-width:0;" required>';
  h += '    <button type="submit" class="btn sm pri">Send</button>';
  h += '  </form>';
  h += '</div>';
  return h;
}


/* -------------------- FELLOWSHIP LOUNGE (OPEN COMMUNITY FEED & TABLE TALK) -------------------- */

var TLC_TABLE_TALK_PROMPTS = [
  'What verse or passage from your reading this week spoke directly to your heart?',
  'How have you seen God\'s faithfulness or provision in a small way over the last few days?',
  'What is one spiritual habit or prayer focus you are leaning into this month?',
  'Share a favorite promise from Scripture that helps you stand firm when life feels busy.',
  'How can your Academy T.L.C. family pray for or encourage you as you walk with Jesus this week?'
];

function getWeeklyTableTalkPrompt_() {
  var weekNum = Math.floor(Date.now() / (7 * 86400000));
  return TLC_TABLE_TALK_PROMPTS[weekNum % TLC_TABLE_TALK_PROMPTS.length];
}

window._tlcLoungePosts = window._tlcLoungePosts || [];
window._tlcLoungeReplies = window._tlcLoungeReplies || {};
window._tlcLoungeLimit = window._tlcLoungeLimit || 25;
var _loungeCatFilter = 'All';

/* -------------------- PRIVATE STUDY CIRCLES & LOUNGE SCOPING -------------------- */
function getMyStudyCircles_() {
  try { return JSON.parse(localStorage.getItem('tlc_study_circles_v1') || '[]'); } catch (e) { return []; }
}

function saveMyStudyCircles_(list) {
  localStorage.setItem('tlc_study_circles_v1', JSON.stringify(list || []));
}

function getActiveCircleCode_() {
  return localStorage.getItem('tlc_active_circle_v1') || 'OPEN';
}

function setActiveCircleCode_(code) {
  localStorage.setItem('tlc_active_circle_v1', code || 'OPEN');
  window._tlcLoungePosts = [];
  loadFellowshipLounge_();
}

function openStudyCirclesModal_() {
  var circles = getMyStudyCircles_();
  var listHtml = circles.length
    ? circles.map(function(c) {
        return '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:10px 12px; background:var(--paper2); border-radius:10px; border:1px solid var(--line);">' +
          '<div><b>' + esc(c.name) + '</b><div class="mu sm">Invite Code: <b>' + esc(c.code) + '</b></div></div>' +
          '<div style="display:flex; gap:6px;">' +
          '  <button type="button" class="btn sm" onclick="copyText(\'' + esc(c.code) + '\', \'Circle code copied!\')">Copy</button>' +
          '  <button type="button" class="btn sm pri" onclick="closeModal();setActiveCircleCode_(\'' + esc(c.code) + '\')">Open</button>' +
          '</div>' +
        '</div>';
      }).join('')
    : '<p class="mu sm" style="margin:0;">You haven\'t joined or created a private Study Circle yet.</p>';

  openModal('🌿 Small Study Circles',
    '<p class="mu sm" style="margin-top:0;">Create a private invite-code room for your church small group, family, or Bible study buddies—or join one with a code.</p>' +
    '<div class="ey" style="font-size:11px; margin-bottom:6px;">Your Circles</div>' +
    '<div class="stack" style="gap:8px; margin-bottom:16px;">' + listHtml + '</div>' +
    '<hr style="border:0; border-top:1px solid var(--line); margin:14px 0;">' +
    '<div class="ey" style="font-size:11px; margin-bottom:6px;">Create a New Private Circle</div>' +
    '<div style="display:flex; gap:8px; margin-bottom:14px;">' +
    '  <input type="text" id="new_circle_name" placeholder="e.g., Women\'s Tuesday Study" style="flex:1;">' +
    '  <button type="button" class="btn sm pri" onclick="createNewStudyCircle_()">Create</button>' +
    '</div>' +
    '<div class="ey" style="font-size:11px; margin-bottom:6px;">Join With an Invite Code</div>' +
    '<div style="display:flex; gap:8px;">' +
    '  <input type="text" id="join_circle_code" placeholder="e.g., CIR-8X4K2" style="flex:1;">' +
    '  <input type="text" id="join_circle_label" placeholder="Circle name" style="flex:1;">' +
    '  <button type="button" class="btn sm" style="border-color:var(--gold); background:var(--gold2);" onclick="joinExistingStudyCircle_()">Join</button>' +
    '</div>',
    '<button type="button" class="btn" onclick="closeModal()">Done</button>'
  );
}

function createNewStudyCircle_() {
  var name = val('new_circle_name');
  if (!name) { toast('Enter a name for your Study Circle.'); return; }
  var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var rand = '';
  for (var i = 0; i < 6; i++) rand += chars.charAt(Math.floor(Math.random() * chars.length));
  var code = 'CIR-' + rand;
  var list = getMyStudyCircles_();
  list.push({ code: code, name: name });
  saveMyStudyCircles_(list);
  closeModal();
  setActiveCircleCode_(code);
  toast('Created "' + name + '"! Share code ' + code + ' with your group.');
}

function joinExistingStudyCircle_() {
  var code = String(val('join_circle_code') || '').toUpperCase().trim();
  var label = val('join_circle_label') || code;
  if (!code) { toast('Enter a Study Circle code first.'); return; }
  if (!code.startsWith('CIR-')) code = 'CIR-' + code;
  var list = getMyStudyCircles_();
  if (!list.some(function(c) { return c.code === code; })) {
    list.push({ code: code, name: label });
    saveMyStudyCircles_(list);
  }
  closeModal();
  setActiveCircleCode_(code);
  toast('Joined Study Circle ' + code + '!');
}

window._tlcCircleMetaMap = window._tlcCircleMetaMap || {};

async function loadFellowshipLounge_() {
  var activeCircle = getActiveCircleCode_();
  var filterParam = (activeCircle === 'OPEN')
    ? 'or=(circle_code.eq.OPEN,circle_code.is.null)'
    : 'circle_code=eq.' + encodeURIComponent(activeCircle);

  try {
    var posts = await sbFetch_(
      '/rest/v1/tlc_fellowship_posts?select=*&' + filterParam + '&order=created_at.desc&limit=' + (window._tlcLoungeLimit || 25)
    );
    var allRows = posts || [];

    // Extract latest CIRCLE_META config post if inside a private Study Circle
    if (activeCircle !== 'OPEN') {
      var metaRow = allRows.filter(function(p) { return p.category === 'CIRCLE_META'; })[0];
      if (metaRow && metaRow.body) {
        try {
          window._tlcCircleMetaMap[activeCircle] = JSON.parse(metaRow.body);
        } catch (e) {}
      }
      allRows = allRows.filter(function(p) { return p.category !== 'CIRCLE_META'; });
    } else {
      allRows = allRows.filter(function(p) { return p.category !== 'CIRCLE_META'; });
    }

    window._tlcLoungePosts = allRows;
    if (window._tlcLoungePosts.length) {
      var ids = window._tlcLoungePosts.map(function(p) { return p.id; }).join(',');
      var reps = await sbFetch_(
        '/rest/v1/tlc_fellowship_replies?select=*&post_id=in.(' + ids + ')&order=created_at.asc'
      );
      var grouped = {};
      (reps || []).forEach(function(r) {
        grouped[r.post_id] = grouped[r.post_id] || [];
        grouped[r.post_id].push(r);
      });
      window._tlcLoungeReplies = grouped;
    } else {
      window._tlcLoungeReplies = {};
    }
  } catch (e) {}
  render();
}

function openCustomizeCircleModal_() {
  var code = getActiveCircleCode_();
  if (code === 'OPEN') return;
  var localCircle = getMyStudyCircles_().filter(function(c) { return c.code === code; })[0] || { code: code, name: 'Study Circle' };
  var meta = window._tlcCircleMetaMap[code] || {};

  openModal('✏️ Customize Study Circle',
    '<p class="mu sm" style="margin-top:0;">Set your group\'s current study passage and pinned discussion question—everyone in <b>' + esc(meta.name || localCircle.name) + '</b> will see it at the top of your room.</p>' +
    '<div class="f"><span>Circle Name</span><input type="text" id="cc_name" value="' + esc(meta.name || localCircle.name) + '"></div>' +
    '<div class="f"><span>Current Study Focus / Passage (optional)</span><input type="text" id="cc_focus" value="' + esc(meta.focus || '') + '" placeholder="e.g., Book of James · Chapter 1"></div>' +
    '<div class="f"><span>Pinned Group Discussion Question</span><textarea id="cc_question" rows="3" placeholder="Ask a question for your circle to discuss this week...">' + esc(meta.question || '') + '</textarea></div>',
    '<button type="button" class="btn" onclick="closeModal()">Cancel</button>' +
    '<button type="button" class="btn pri" onclick="saveCustomizeCircleModal_()">Save Group Settings</button>'
  );
}

async function saveCustomizeCircleModal_() {
  var code = getActiveCircleCode_();
  var newName = val('cc_name') || 'Study Circle';
  var newFocus = val('cc_focus');
  var newQuestion = val('cc_question');

  // Update local name list
  var list = getMyStudyCircles_();
  list.forEach(function(c) { if (c.code === code) c.name = newName; });
  saveMyStudyCircles_(list);

  var metaObj = { name: newName, focus: newFocus, question: newQuestion, updatedBy: (cfg().name || 'Member').trim() };
  window._tlcCircleMetaMap[code] = metaObj;
  closeModal();
  render();

  try {
    await sbFetch_('/rest/v1/tlc_fellowship_posts', {
      method: 'POST',
      headers: { 'Prefer': 'return=minimal' },
      body: JSON.stringify([{
        author_id: getMyDeviceId_(),
        author_name: metaObj.updatedBy,
        author_avatar: getMyAvatarValue_(),
        category: 'CIRCLE_META',
        verse_ref: newFocus,
        circle_code: code,
        body: JSON.stringify(metaObj)
      }])
    });
    toast('Study Circle updated for everyone in your group!');
  } catch (err) {
    toast('Saved locally, could not sync to group: ' + (err.message || err));
  }
}

function shareStudyCircleInvite_(code, name) {
  var baseUrl = window.location.href.split('#')[0].split('?')[0];
  var msg = 'Join our private Study Circle "' + name + '" on Academy T.L.C.! Open Community → Lounge → + Study Circles and enter code: ' + code + ' (' + baseUrl + ')';
  if (navigator.share) {
    navigator.share({ title: name + ' · Study Circle', text: msg, url: baseUrl }).catch(function() {});
  } else {
    copyText(msg, 'Study Circle invite copied to share!');
  }
}


async function submitFellowshipPost_() {
  var bodyEl = document.getElementById('lounge_post_body');
  var catEl = document.getElementById('lounge_post_cat');
  var refEl = document.getElementById('lounge_post_ref');
  var txt = bodyEl ? bodyEl.value.trim() : '';
  if (!txt) { toast('Write a brief encouragement or reflection first.'); return; }

  var myId = getMyDeviceId_();
  var myName = (cfg().name || localStorage.getItem('tlc_user_name_v1') || 'Believer').trim();
  var myAvatar = getMyAvatarValue_();
  var cat = catEl ? catEl.value : 'Reflection';
  var vRef = refEl ? refEl.value.trim() : '';
  var activeCircle = getActiveCircleCode_();

  bodyEl.value = '';
  if (refEl) refEl.value = '';

  try {
    await sbFetch_('/rest/v1/tlc_fellowship_posts', {
      method: 'POST',
      headers: { 'Prefer': 'return=minimal' },
      body: JSON.stringify([{
        author_id: myId,
        author_name: myName,
        author_avatar: myAvatar,
        category: cat,
        verse_ref: vRef,
        circle_code: activeCircle,
        body: txt
      }])
    });
    toast(activeCircle === 'OPEN' ? 'Shared with the Fellowship Lounge!' : 'Shared with your Study Circle!');
    await loadFellowshipLounge_();
  } catch (err) {
    toast('Could not share post: ' + (err.message || err));
  }
}

async function reactFellowshipPost_(postId, type) {
  var reactedKey = 'tlc_reacted_' + postId + '_' + type;
  if (localStorage.getItem(reactedKey) === '1') {
    toast('You already responded to this post!');
    return;
  }
  var post = (window._tlcLoungePosts || []).filter(function(p) { return p.id === postId; })[0];
  if (!post) return;

  var col = type === 'pray' ? 'pray_count' : type === 'bless' ? 'bless_count' : 'amen_count';
  var nextVal = (parseInt(post[col], 10) || 0) + 1;
  post[col] = nextVal;
  localStorage.setItem(reactedKey, '1');
  render();

  var patch = {};
  patch[col] = nextVal;
  sbFetch_('/rest/v1/tlc_fellowship_posts?id=eq.' + postId, {
    method: 'PATCH',
    headers: { 'Prefer': 'return=minimal' },
    body: JSON.stringify(patch)
  }).catch(function() {});
}

async function submitFellowshipReply_(postId) {
  var inp = document.getElementById('lounge_rep_' + postId);
  var txt = inp ? inp.value.trim() : '';
  if (!txt) return;
  inp.value = '';

  try {
    await sbFetch_('/rest/v1/tlc_fellowship_replies', {
      method: 'POST',
      headers: { 'Prefer': 'return=minimal' },
      body: JSON.stringify([{
        post_id: postId,
        author_id: getMyDeviceId_(),
        author_name: (cfg().name || localStorage.getItem('tlc_user_name_v1') || 'Believer').trim(),
        author_avatar: getMyAvatarValue_(),
        body: txt
      }])
    });
    await loadFellowshipLounge_();
  } catch (err) {
    toast('Could not post reply: ' + (err.message || err));
  }
}

async function connectWithLoungeAuthor_(authorId, authorName) {
  if (!authorId || authorId === getMyDeviceId_()) return;
  try {
    await syncMyFellowshipProfile_();
    await sbFetch_('/rest/v1/tlc_friendships', {
      method: 'POST',
      headers: { 'Prefer': 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify([{ requester_id: getMyDeviceId_(), addressee_id: authorId, status: 'accepted' }])
    });
    toast('Connected with ' + (authorName || 'friend') + '!');
    await loadFellowshipData_();
  } catch (e) {
    toast('Could not connect right now.');
  }
}

function blockOrReportLoungeUser_(authorId, authorName, postId) {
  openModal('Safety & Moderation',
    '<p class="mu sm" style="margin-top:0;">Keep Academy T.L.C. a safe, Christ-honoring space. Choose an action below:</p>' +
    '<div class="stack" style="gap:10px;">' +
    '  <button type="button" class="btn" onclick="hideLoungePostOnly_(\'' + esc(postId) + '\')">⚑ Report &amp; Hide This Post</button>' +
    '  <button type="button" class="btn" style="color:var(--rose);" onclick="blockLoungeUserAll_(\'' + esc(authorId) + '\',\'' + esc(authorName) + '\')">🚫 Block ' + esc(authorName || 'User') + ' (Hide All Posts)</button>' +
    '</div>',
    '<button type="button" class="btn" onclick="closeModal()">Cancel</button>'
  );
}

function hideLoungePostOnly_(postId) {
  var hidden = JSON.parse(localStorage.getItem('tlc_hidden_lounge_posts_v1') || '[]');
  if (hidden.indexOf(postId) < 0) hidden.push(postId);
  localStorage.setItem('tlc_hidden_lounge_posts_v1', JSON.stringify(hidden));
  closeModal();
  toast('Post reported and hidden from your feed.');
  render();
}

function blockLoungeUserAll_(authorId, authorName) {
  var blocked = JSON.parse(localStorage.getItem('tlc_blocked_friends_v1') || '[]');
  if (blocked.indexOf(authorId) < 0) blocked.push(authorId);
  localStorage.setItem('tlc_blocked_friends_v1', JSON.stringify(blocked));
  closeModal();
  toast((authorName || 'User') + ' has been blocked.');
  render();
}

async function deleteLoungePost_(postId) {
  confirmBox('Delete this post from the Fellowship Lounge?', 'Delete Post', async function() {
    try {
      await sbFetch_('/rest/v1/tlc_fellowship_posts?id=eq.' + postId, { method: 'DELETE' });
      window._tlcLoungePosts = (window._tlcLoungePosts || []).filter(function(p) { return p.id !== postId; });
      toast('Post deleted.');
      render();
    } catch (e) {
      toast('Could not delete post.');
    }
  });
}


function getLoungeCategoryBadgeStyle_(cat) {
  var c = String(cat || '').trim();
  var map = {
    'Group Question': 'background:#D3EAE8; color:#0F4A53; border:1px solid #8EC4C0;',
    'Prayer Need': 'background:#FBE9E7; color:#9E3B2B; border:1px solid #E5A99F;',
    'Praise Report': 'background:#FCF5E3; color:#8C6623; border:1px solid #D4AF37;',
    'Reflection': 'background:#E1ECF2; color:#2A556F; border:1px solid #9EB9CC;',
    'Table Talk': 'background:#FFF3E0; color:#A6511F; border:1px solid #E6B88A;',
    'Encouragement': 'background:#E8F3EE; color:#1B6B78; border:1px solid #96C9B3;'
  };
  return map[c] || 'background:var(--gold2); color:var(--rose-d); border:1px solid var(--gold);';
}


function renderFellowshipLoungeTab_() {
  if (!window._tlcLoungeBooted) {
    window._tlcLoungeBooted = true;
    setTimeout(loadFellowshipLounge_, 40);
  }

  var myId = getMyDeviceId_();
  var isAdm = (typeof isPrayerAdminUnlocked_ === 'function') && isPrayerAdminUnlocked_();
  var friendIds = (window._tlcFriends || []).map(function(f) { return f.device_id; });
  var blocked = JSON.parse(localStorage.getItem('tlc_blocked_friends_v1') || '[]');
  var hiddenPosts = JSON.parse(localStorage.getItem('tlc_hidden_lounge_posts_v1') || '[]');
  var promptTxt = getWeeklyTableTalkPrompt_();

  // 0. Study Circle Room Switcher
  var activeCircle = getActiveCircleCode_();
  var myCircles = getMyStudyCircles_();
  var h = '<div class="card" style="padding:12px 14px; margin-bottom:12px; display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; background:var(--paper2);">';
  h += '  <div style="display:flex; align-items:center; gap:8px; flex:1; min-width:190px;">';
  h += '    <span style="font-size:13px; font-weight:700; color:var(--rose-d); white-space:nowrap;">🌿 Room:</span>';
  h += '    <select onchange="setActiveCircleCode_(this.value)" style="flex:1; font-weight:600; padding:6px 10px;">';
  h += '      <option value="OPEN"' + (activeCircle === 'OPEN' ? ' selected' : '') + '>🌍 Open Fellowship Lounge</option>';
  myCircles.forEach(function(c) {
    h += '    <option value="' + esc(c.code) + '"' + (activeCircle === c.code ? ' selected' : '') + '>🔒 ' + esc(c.name) + ' (' + esc(c.code) + ')</option>';
  });
  h += '    </select>';
  h += '  </div>';
  h += '  <button type="button" class="btn sm" style="border-color:var(--gold); background:var(--gold2); font-weight:600;" onclick="openStudyCirclesModal_()">+ Study Circles</button>';
  h += '</div>';

   var isPrivateCircle = (activeCircle !== 'OPEN');

  if (isPrivateCircle) {
    var localCirc = myCircles.filter(function(c) { return c.code === activeCircle; })[0] || { code: activeCircle, name: 'Private Study Circle' };
    var cMeta = window._tlcCircleMetaMap[activeCircle] || {};
    var cTitle = cMeta.name || localCirc.name;
    var cFocus = cMeta.focus || '';
    var cQuest = cMeta.question || 'Welcome to our private Study Circle! Tap "Set Topic / Question" to post a discussion prompt for our group.';

    // Custom Private Study Circle Header
    h += '<div class="card" style="padding:16px 18px; margin-bottom:14px; border-top:4px solid var(--rose); background:linear-gradient(180deg, #fffdf8 0%, #f8f1e4 100%);">';
    h += '  <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap; margin-bottom:8px;">';
    h += '    <div>';
    h += '      <div class="ey" style="font-size:10.5px; color:var(--sage);">🔒 Private Study Circle · Code: <b>' + esc(activeCircle) + '</b></div>';
    h += '      <h3 style="margin:2px 0 0; color:var(--rose-d); font-size:20px;">' + esc(cTitle) + '</h3>';
    if (cFocus) {
      h += '    <div class="mu sm" style="margin-top:3px;">📖 Studying: <b style="color:var(--ink);">' + esc(cFocus) + '</b></div>';
    }
    h += '    </div>';
    h += '    <div style="display:flex; gap:6px; flex-wrap:wrap;">';
    h += '      <button type="button" class="btn sm" style="border-color:var(--gold); background:var(--gold2);" onclick="shareStudyCircleInvite_(\'' + esc(activeCircle) + '\',\'' + esc(cTitle) + '\')">💌 Invite</button>';
    h += '      <button type="button" class="btn sm pri" onclick="openCustomizeCircleModal_()">✏️ Set Topic / Question</button>';
    h += '    </div>';
    h += '  </div>';
    h += '  <div style="background:var(--gold2); border-left:3px solid var(--gold); border-radius:10px; padding:10px 12px; font-family:var(--serif); font-style:italic; font-size:16px; color:var(--ink);">';
    h += '    “' + esc(cQuest) + '”';
    h += '  </div>';
    h += '</div>';
  } else {
    // 1. Global Weekly Table Talk Banner
    h += '<div class="card" style="padding:16px 18px; margin-bottom:14px; border-top:4px solid var(--gold); background:var(--gold2);">';
    h += '  <div class="ey" style="font-size:11px; color:var(--rose-d); margin-bottom:4px;">☕ Weekly Table Talk</div>';
    h += '  <div style="font-family:var(--serif); font-style:italic; font-size:17.5px; line-height:1.45; color:var(--ink);">“' + esc(promptTxt) + '”</div>';
    h += '</div>';
  }

  // 2. Post Composer (Includes "Group Question" inside Private Study Circles)
  h += '<div class="card" style="padding:16px 18px; margin-bottom:16px;">';
  h += '  <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:8px;">';
  h += '    <select id="lounge_post_cat" style="flex:1; min-width:150px; font-weight:600;">';
  if (isPrivateCircle) {
    h += '    <option value="Group Question">❓ Group Discussion Question</option>';
    h += '    <option value="Reflection">📖 Study Reflection</option>';
    h += '    <option value="Prayer Need">🙏 Circle Prayer Need</option>';
    h += '    <option value="Praise Report">✨ Praise Report</option>';
  } else {
    h += '    <option value="Reflection">📖 Daily Reflection</option>';
    h += '    <option value="Table Talk">☕ Table Talk Reply</option>';
    h += '    <option value="Praise Report">✨ Praise Report</option>';
    h += '    <option value="Encouragement">🕊️ Encouragement</option>';
  }
  h += '    </select>';
  h += '    <input type="text" id="lounge_post_ref" placeholder="Verse ref (optional, e.g. James 1:5)" style="flex:1; min-width:150px;">';
  h += '  </div>';
  h += '  <textarea id="lounge_post_body" rows="3" placeholder="' + (isPrivateCircle ? 'Ask your Study Circle a question, share a takeaway, or post a prayer need...' : 'Share what God is teaching you, a verse that blessed you, or an encouraging word...') + '" style="width:100%; margin-bottom:8px;"></textarea>';
  h += '  <div style="display:flex; justify-content:flex-end;">';
  h += '    <button type="button" class="btn sm pri" onclick="submitFellowshipPost_()">' + (isPrivateCircle ? 'Post to Circle' : 'Share to Lounge') + '</button>';
  h += '  </div>';
  h += '</div>';

  // 3. Topic Filter Pills
  var cats = isPrivateCircle
    ? ['All', 'Group Question', 'Reflection', 'Prayer Need', 'Praise Report']
    : ['All', 'Reflection', 'Table Talk', 'Praise Report', 'Encouragement'];
  if (cats.indexOf(_loungeCatFilter) < 0) _loungeCatFilter = 'All';
  h += '<div class="chips" style="margin-bottom:12px;">' + cats.map(function(c) {
    return '<button type="button" class="chip' + (_loungeCatFilter === c ? ' on' : '') + '" onclick="_loungeCatFilter=\'' + c + '\';render()">' + esc(c) + '</button>';
  }).join('') + '</div>';


  // 4. Feed List
  var posts = (window._tlcLoungePosts || []).filter(function(p) {
    if (!isAdm && (blocked.indexOf(p.author_id) >= 0 || hiddenPosts.indexOf(p.id) >= 0)) return false;
    return _loungeCatFilter === 'All' || p.category === _loungeCatFilter;
  });

  if (!posts.length) {
    return h + '<div class="card empty">' + emptyArt() + '<h3>The Fellowship Table Is Open</h3><p>Be the first to share a verse, praise report, or reflection above to encourage fellow believers!</p></div>';
  }

  h += '<div class="stack" style="gap:14px;">';
  posts.forEach(function(p) {
    var isMine = (p.author_id === myId);
    var isFriend = (friendIds.indexOf(p.author_id) >= 0);
    var replies = (window._tlcLoungeReplies && window._tlcLoungeReplies[p.id]) || [];

    h += '<div class="card" style="padding:16px 18px; border-left:4px solid var(--rose);">';
    h += '  <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:8px;">';
    h += '    <div style="display:flex; align-items:center; gap:10px;">';
    h +=        renderAvatarBadge_(p.author_avatar, p.author_name, 40);
    h += '      <div>';
    h += '        <b style="font-size:15.5px; color:var(--ink);">' + esc(p.author_name || 'Believer') + '</b>';
    h += '        <span class="tag" style="margin-left:6px; font-size:10.5px; font-weight:700; ' + getLoungeCategoryBadgeStyle_(p.category) + '">' + esc(p.category) + '</span>';

    if (p.verse_ref) {
      h += '      <div class="mu sm" style="margin-top:2px;"><span style="color:var(--rose); text-decoration:underline; cursor:pointer; font-weight:600;" onclick="routeToBiblePassage(\'' + esc(p.verse_ref) + '\')">📖 ' + esc(p.verse_ref) + '</span></div>';
    }
    h += '      </div>';
    h += '    </div>';
    h += '    <div style="display:flex; gap:6px; align-items:center;">';
    if (!isMine && !isFriend) {
      h += '    <button type="button" class="btn sm" style="border-color:var(--gold); background:var(--gold2);" onclick="connectWithLoungeAuthor_(\'' + esc(p.author_id) + '\',\'' + esc(p.author_name) + '\')">+ Connect</button>';
    } else if (isFriend) {
      h += '    <span class="tag sage" style="font-size:11px;">✓ Friend</span>';
    }
    if (isMine || isAdm) {
      h += '    <button type="button" class="btn sm ghost" style="color:var(--rose);" onclick="deleteLoungePost_(\'' + esc(p.id) + '\')" title="Delete">✕</button>';
    } else {
      h += '    <button type="button" class="btn sm ghost" style="color:var(--mu); font-size:12px;" onclick="blockOrReportLoungeUser_(\'' + esc(p.author_id) + '\',\'' + esc(p.author_name) + '\',\'' + esc(p.id) + '\')" title="Report or Block">⚑</button>';
    }
    h += '    </div>';
    h += '  </div>';

    h += '  <div style="font-family:var(--serif); font-size:16.5px; line-height:1.5; color:var(--ink); margin:6px 0 12px;">' + renderTipInOrText_(p.body, false) + '</div>';


    // Scripture-Based Reactions
    h += '  <div style="display:flex; gap:8px; flex-wrap:wrap; padding-bottom:10px; border-bottom:1px solid var(--line);">';
    h += '    <button type="button" class="btn sm" onclick="reactFellowshipPost_(\'' + esc(p.id) + '\',\'amen\')">✨ Amen (' + (p.amen_count || 0) + ')</button>';
    h += '    <button type="button" class="btn sm" onclick="reactFellowshipPost_(\'' + esc(p.id) + '\',\'pray\')">🙏 Praying (' + (p.pray_count || 0) + ')</button>';
    h += '    <button type="button" class="btn sm" onclick="reactFellowshipPost_(\'' + esc(p.id) + '\',\'bless\')">❤️ Blessed (' + (p.bless_count || 0) + ')</button>';
    h += '  </div>';

    // Encouraging Replies
    if (replies.length) {
      h += '<div style="margin-top:10px; display:flex; flex-direction:column; gap:6px; padding-left:10px; border-left:2px solid var(--gold);">';
      replies.forEach(function(r) {
        if (!isAdm && blocked.indexOf(r.author_id) >= 0) return;
        h += '<div style="background:var(--paper2); padding:8px 10px; border-radius:10px; font-size:13.5px;">';
        h += '  <b style="color:var(--rose-d);">' + esc(r.author_name) + ':</b> ' + nl(r.body);
        h += '</div>';
      });
      h += '</div>';
    }

    h += '  <form onsubmit="event.preventDefault();submitFellowshipReply_(\'' + esc(p.id) + '\');" style="display:flex; gap:6px; margin-top:10px;">';
    h += '    <input type="text" id="lounge_rep_' + esc(p.id) + '" placeholder="Write an encouraging reply..." style="flex:1; min-width:0; font-size:13.5px; padding:6px 10px;" required>';
    h += '    <button type="submit" class="btn sm">Reply</button>';
    h += '  </form>';
    h += '</div>';
  });
  h += '</div>';

  if ((window._tlcLoungePosts || []).length >= (window._tlcLoungeLimit || 25)) {
    h += '<div style="text-align:center; margin-top:14px;"><button type="button" class="btn sm" onclick="window._tlcLoungeLimit+=25;loadFellowshipLounge_()">Load Older Posts</button></div>';
  }
  return h;
}
/* -------------------- SHARED TIP-IN CARD RENDERER & ONE-TAP PASTE -------------------- */
window._sharedTipInRegistry = window._sharedTipInRegistry || {};

window._sharedTipInRegistry = window._sharedTipInRegistry || {};

window._sharedTipInRegistry = window._sharedTipInRegistry || {};

window._sharedMemChallengeRegistry = window._sharedMemChallengeRegistry || {};

function renderTipInOrText_(rawBody) {
  var str = String(rawBody || '').trim();

  // 1. Scripture Memory Challenge Card
  if (str.indexOf('[[TLC_MEM_CHALLENGE:') !== -1) {
    try {
      var cStart = str.indexOf('[[TLC_MEM_CHALLENGE:') + 20;
      var cEnd = str.indexOf(']]', cStart);
      var cEnc = cEnd > cStart ? str.slice(cStart, cEnd) : str.slice(cStart);
      var cData = JSON.parse(decodeURIComponent(cEnc));
      var cKey = 'mc_' + Math.abs(hash(str));
      window._sharedMemChallengeRegistry[cKey] = cData;

      var mcCard = '<div style="background:linear-gradient(180deg, #fffdf8 0%, #f8f1e4 100%); color:#142b44; border:1.5px solid #d4af37; border-radius:16px; padding:14px 16px; margin:6px 0; text-align:left; box-shadow:0 4px 14px rgba(15,74,83,0.12);">';
      mcCard += '  <div style="font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:#0f4a53; margin-bottom:4px;">🏆 Scripture Memory Challenge</div>';
      mcCard += '  <div style="font-family:var(--serif); font-weight:700; font-size:17px; color:#8b3a2b; margin-bottom:6px;">' + esc(cData.ref) + (cData.tr ? ' · ' + esc(cData.tr) : '') + '</div>';
      mcCard += '  <div style="font-family:var(--serif); font-style:italic; font-size:15px; line-height:1.48; color:#142b44; margin-bottom:12px;">“' + esc(cData.text) + '”</div>';
      mcCard += '  <button type="button" class="btn sm pri" style="width:100%; justify-content:center;" onclick="acceptMemoryChallengeCard_(\'' + cKey + '\')">🎯 Practice This Verse Now</button>';
      mcCard += '</div>';
      return mcCard;
    } catch (e) {
      return nl(str);
    }
  }

  // 2. Shared Bible Tip-In Card
  if (str.indexOf('[[TLC_TIPIN:') === -1) return nl(str);

  try {
    var start = str.indexOf('[[TLC_TIPIN:') + 12;
    var end = str.indexOf(']]', start);
    var encoded = end > start ? str.slice(start, end) : str.slice(start);
    var data = JSON.parse(decodeURIComponent(encoded));
    var regKey = 'ti_' + Math.abs(hash(str));
    window._sharedTipInRegistry[regKey] = data;

    var bk = data.book || 'Genesis';
    var ch = String(data.chapter || '1');
    var icon = data.icon || '✉️';
    var title = data.title || 'Bible Study Tip-In';

    var card = '<div style="background:#fffdf8; color:#142b44; border:1.5px solid #d4af37; border-radius:16px; padding:14px 16px; margin:6px 0; text-align:left; box-shadow:0 4px 14px rgba(15,74,83,0.12), 2px 3px 0 #ebe1cd;">';
    card += '  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px; padding-bottom:6px; border-bottom:1px dashed rgba(198,156,58,0.55);">';
    card += '    <span style="font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:#0f4a53;">📌 Shared Bible Tip-In · ' + esc(bk + ' ' + ch) + '</span>';
    card += '    <span class="tlc-wax-seal" style="width:26px; height:26px; font-size:8px;">TLC</span>';
    card += '  </div>';
    card += '  <div style="font-family:var(--serif); font-weight:700; font-size:17px; color:#8b3a2b; margin-bottom:4px;">' + esc(icon + ' ' + title) + '</div>';
    if (data.strongsRef) {
      card += '  <div style="font-size:12px; font-weight:700; color:#1b6b78; margin-bottom:4px;">' + esc(data.strongsRef) + '</div>';
    }
    card += '  <div style="font-family:var(--serif); font-size:15px; line-height:1.5; color:#142b44; white-space:pre-wrap; margin-bottom:12px;">' + nl(data.body || '') + '</div>';
    card += '  <button type="button" class="btn sm pri" style="width:100%; justify-content:center;" onclick="pasteSharedTipInToBible_(\'' + regKey + '\')">📌 Paste into My ' + esc(bk + ' ' + ch) + '</button>';
    card += '</div>';
    return card;
  } catch (e) {
    return nl(str);
  }
}

function acceptMemoryChallengeCard_(cKey) {
  var cData = (window._sharedMemChallengeRegistry || {})[cKey];
  if (!cData) return;
  var existing = all('verses').filter(function (v) {
    return String(v.ref || '').toLowerCase() === String(cData.ref || '').toLowerCase();
  })[0];

  if (!existing) {
    put('verses', {
      ref: cData.ref,
      tr: cData.tr || 'KJV',
      text: cData.text,
      memory: true,
      created: Date.now(),
      date: today()
    }, true);
  } else if (!existing.memory) {
    existing.memory = true;
    put('verses', existing, true);
  }

  UI.vtab = 'practice';
  PR.i = 0;
  PR.mode = 'fade';
  PR.fadeStep = 0;
  PR.peekIdx = {};
  toast('Added ' + cData.ref + ' to your Memory Studio!');
  go('scripture');
}

function pasteSharedTipInToBible_(regKey) {
  var data = (window._sharedTipInRegistry || {})[regKey];
  if (!data) return;
  var bk = data.book || 'Genesis';
  var ch = String(data.chapter || '1');
  var list = (typeof getChapterTipIns_ === 'function') ? getChapterTipIns_(bk, ch) : [];
  list.push({
    cardStyle: data.cardStyle || 'envelope',
    icon: data.icon || '✉️',
    title: data.title || 'Shared Tip-In',
    strongsRef: data.strongsRef || '',
    body: data.body || ''
  });
  if (typeof saveChapterTipIns_ === 'function') saveChapterTipIns_(bk, ch, list);
  UI.bibleBook = bk;
  UI.bibleChapter = ch;
  UI.bibleVerse = 'All';
  toast('Pasted "' + data.title + '" into ' + bk + ' ' + ch + '!');
  go('bible');
}
