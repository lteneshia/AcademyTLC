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
    h += '    <div>' + nl(m.body) + '</div>';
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
