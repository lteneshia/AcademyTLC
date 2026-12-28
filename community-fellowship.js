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
