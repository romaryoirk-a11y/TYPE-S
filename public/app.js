'use strict';
var ICONS = {
  menu:'<svg class="icon" viewBox="0 0 24 24"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  search:'<svg class="icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
  pencil:'<svg class="icon" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  back:'<svg class="icon" viewBox="0 0 24 24"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
  attach:'<svg class="icon" viewBox="0 0 24 24"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>',
  send:'<svg class="icon" viewBox="0 0 24 24"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>',
  close:'<svg class="icon" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  more:'<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="19" r="1.6" fill="currentColor"/></svg>',
  globe:'<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  bookmark:'<svg class="icon" viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
  group:'<svg class="icon" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  channel:'<svg class="icon" viewBox="0 0 24 24"><path d="m22 8-6 4 6 4V8Z"/><path d="M2 6h12v12H2z"/><path d="M14 6h2a4 4 0 0 1 0 8h-2"/></svg>',
  reply:'<svg class="icon" viewBox="0 0 24 24"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>',
  copy:'<svg class="icon" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  pin:'<svg class="icon" viewBox="0 0 24 24"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>',
  edit:'<svg class="icon" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  trash:'<svg class="icon" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  bell:'<svg class="icon" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  bellOff:'<svg class="icon" viewBox="0 0 24 24"><path d="M8.7 3A6 6 0 0 1 18 8c0 2 .3 3.7.9 5"/><path d="M17 17H3s3-2 3-9a4.7 4.7 0 0 1 .3-1.7"/><path d="m2 2 20 20"/></svg>',
  user:'<svg class="icon" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  link:'<svg class="icon" viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  logout:'<svg class="icon" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  ban:'<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>',
  star:'<svg class="icon" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  file:'<svg class="icon" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
  eye:'<svg class="icon" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  plus:'<svg class="icon" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  archive:'<svg class="icon" viewBox="0 0 24 24"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>',
  mic:'<svg class="icon" viewBox="0 0 24 24"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>',
  pulse:'<svg class="icon" viewBox="0 0 100 100"><path d="M20 52h12l6-18 10 34 8-24 6 8h18" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

var T = {
  ru:{public:'Общий чат',saved:'Saved Messages',online:'в сети',offline:'не в сети',typing:'печатает…',members:'участник(ов)',you:'Вы',message:'Сообщение',no_conn:'Нет соединения',edit:'Редактировать',del:'Удалить',reply:'Ответить',copy:'Скопировано',pin:'Закрепить',unpin:'Открепить',mute:'Отключить уведомления',unmute:'Включить уведомления',leave:'Покинуть',block:'Заблокировать',unblock:'Разблокировать',blocked:'Пользователь заблокирован',found_nothing:'Ничего не найдено',delete_chat:'Удалить чат',file:'Файл',saved_msg:'Ваши сохранённые сообщения',only_admins:'Только админы могут писать',del_confirm:'Удалить сообщение?',leave_confirm:'Покинуть группу?',del_chat_confirm:'Удалить чат у себя?',voice:'Голосовое сообщение',sticker:'Стикер',photo:'Фото',video:'Видео',archive:'Archived Chats',all:'All',personal:'Личные',new_chats:'Новые',messages_count:'сообщений'},
  en:{public:'Public chat',saved:'Saved Messages',online:'online',offline:'offline',typing:'typing…',members:'members',you:'You',message:'Message',no_conn:'No connection',edit:'Edit',del:'Delete',reply:'Reply',copy:'Copied',pin:'Pin',unpin:'Unpin',mute:'Mute',unmute:'Unmute',leave:'Leave',block:'Block',unblock:'Unblock',blocked:'User blocked',found_nothing:'Nothing found',delete_chat:'Delete chat',file:'File',saved_msg:'Your saved messages',only_admins:'Only admins can write',del_confirm:'Delete message?',leave_confirm:'Leave group?',del_chat_confirm:'Delete chat for yourself?',voice:'Voice message',sticker:'Sticker',photo:'Photo',video:'Video',archive:'Archived Chats',all:'All',personal:'Personal',new_chats:'New',messages_count:'messages'}
};
function t(k){ return (T[LANG] && T[LANG][k]) || T.ru[k] || k; }

var LANG='ru';
var socket=null, me=null, token=localStorage.getItem('pulse_token')||'';
var users=[], rooms=[], allMsgs=[], stories=[];
var currentRoom='public', unread={}, mutedChats=[], blockedList=[];
var settings={theme:'dark',accent:'#8774e1',language:'ru'};
var pendingFile=null, replyTo=null, activeCtx=null, typingTimers={}, pushEnabled=false;
var storyGroups=[], svIdx=0, svTimer=null;
var ACCENTS=['#3390ec','#8774e1','#f5a623','#4fae4e','#e53935','#00bcd4'];
var EMOJIS=['😀','😂','😍','🥳','😎','🤔','👍','🙏','🔥','❤️','💯','🎉','😅','😉','🤝','👏','💪','🙌','✨','😢','😡','🤯','😴','🤗'];

// ══════ НОВОЕ: архив, закреплённые, фильтр ══════
var archivedChats = JSON.parse(localStorage.getItem('pulse_archived') || '[]');
var pinnedChats = JSON.parse(localStorage.getItem('pulse_pinned') || '["saved"]');
var chatFilter = 'all';

function $(id){ return document.getElementById(id); }
function esc(s){
  return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/`/g,'&#96;');
}
function safeUrl(u){
  u=String(u||'');
  if(/^javascript:/i.test(u)||/^data:text\/html/i.test(u)) return '';
  return (u.indexOf('/f/')===0||u.indexOf('data:image/')===0||u.indexOf('data:video/')===0||u.indexOf('data:audio/')===0)?u:'';
}
function fmtTime(ts){ var d=new Date(ts); return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2); }
function fmtSz(b){ if(b<1024)return b+' B'; if(b<1048576)return (b/1024).toFixed(1)+' KB'; return (b/1048576).toFixed(1)+' MB'; }
function userById(id){ for(var i=0;i<users.length;i++) if(users[i].userId===id) return users[i]; return null; }
function roomById(id){ for(var i=0;i<rooms.length;i++) if(rooms[i].id===id) return rooms[i]; return null; }
function chatKey(m){ if(m.to==='public')return 'public'; if(m.to==='saved')return 'saved'; if(String(m.to).indexOf('r_')===0)return m.to; return m.from===me.userId?m.to:m.from; }
function chatMsgs(id){ return allMsgs.filter(function(m){ return chatKey(m)===id && !m.deleted; }); }
function lastMsgOf(id){ var a=chatMsgs(id); return a.length?a[a.length-1]:null; }
function toast(txt){ var el=$('toast'); el.textContent=txt; el.classList.add('show'); clearTimeout(el._tm); el._tm=setTimeout(function(){el.classList.remove('show');},2600); }
function userColor(u){ return (u&&u.color)||'#3390ec'; }
function avInner(u){ if(u&&u.avatar){ var s=safeUrl(u.avatar); if(s) return '<img src="'+s+'" alt="">'; } return esc((u&&(u.initials||u.name&&u.name.slice(0,2)))||'?').toUpperCase(); }
function avatarHtml(u,cls){ return '<div class="'+(cls||'avatar')+'" style="background:'+userColor(u)+'">'+avInner(u)+'</div>'; }

function applyTheme(){
  document.documentElement.setAttribute('data-theme', settings.theme);
  document.documentElement.style.setProperty('--accent', settings.accent);
  var meta=document.querySelector('meta[name="theme-color"]'); if(meta) meta.setAttribute('content', settings.theme==='dark'?'#17212b':settings.accent);
}
function saveSettings(){ localStorage.setItem('pulse_settings', JSON.stringify(settings)); if(socket&&me) socket.emit('update-settings',{settings:settings}); }
function toggleTheme(th){ settings.theme=th; applyTheme(); saveSettings(); $('thLight').classList.toggle('on',th==='light'); $('thDark').classList.toggle('on',th==='dark'); }
function saveArchived(){ localStorage.setItem('pulse_archived', JSON.stringify(archivedChats)); }
function savePinned(){ localStorage.setItem('pulse_pinned', JSON.stringify(pinnedChats)); }

$('bootLogo').innerHTML=ICONS.pulse; $('authLogo').innerHTML=ICONS.pulse;
$('menuBtn').innerHTML=ICONS.menu; $('searchIcon').innerHTML=ICONS.search; $('fabBtn').innerHTML=ICONS.pencil;
$('backBtn').innerHTML=ICONS.back; $('searchMsgBtn').innerHTML=ICONS.search; $('moreBtn').innerHTML=ICONS.more;
$('attachBtn').innerHTML=ICONS.attach; $('sendBtn').innerHTML=ICONS.send; $('pinClose').innerHTML=ICONS.close;
$('emojiBtn').innerHTML='<span style="font-size:22px">🙂</span>'; $('svClose').innerHTML=ICONS.close; $('svDel').innerHTML=ICONS.trash;
(function(){ var p=$('emojiPanel'); EMOJIS.forEach(function(e){ var b=document.createElement('button'); b.textContent=e; b.onclick=function(){ var ta=$('messageInput'); ta.value+=e; ta.focus(); autoGrow(); p.classList.remove('show'); }; p.appendChild(b); }); })();
try{ var s=JSON.parse(localStorage.getItem('pulse_settings')||'{}'); if(s.theme)settings.theme=s.theme; if(s.accent)settings.accent=s.accent; if(s.language)settings.language=s.language; LANG=settings.language; }catch(e){}
applyTheme();

function loadSocketIO(){
  return new Promise(function(resolve){
    var s=document.createElement('script');
    s.src='/socket.io/socket.io.js';
    s.onload=function(){resolve();};
    s.onerror=function(){
      var c=document.createElement('script');
      c.src='https://cdn.socket.io/4.7.2/socket.io.min.js';
      c.onload=function(){resolve();}; c.onerror=function(){resolve();};
      document.head.appendChild(c);
    };
    document.head.appendChild(s);
    setTimeout(resolve,8000);
  });
}

loadSocketIO().then(function(){
  if (typeof io==='undefined'){ $('bootHint').textContent='Не удалось загрузить socket.io'; return; }
  socket=io();
  bindSocket();
  $('bootScreen').style.display='none';
  if(token) socket.emit('auto-login',{token:token});
  else showAuth();
});

function showAuth(){ $('authScreen').style.display='flex'; $('app').style.display='none'; }
function showApp(){ $('authScreen').style.display='none'; $('app').style.display='flex'; renderAll(); }

var authMode='login';
$('tabLogin').onclick=function(){ authMode='login'; $('tabLogin').classList.add('active'); $('tabRegister').classList.remove('active'); $('regNameWrap').style.display='none'; $('authBtn').textContent='Войти'; };
$('tabRegister').onclick=function(){ authMode='register'; $('tabRegister').classList.add('active'); $('tabLogin').classList.remove('active'); $('regNameWrap').style.display='block'; $('authBtn').textContent='Создать аккаунт'; };
$('authBtn').onclick=function(){
  var u=$('authUser').value.trim().toLowerCase().replace(/^@/,''), p=$('authPass').value;
  $('authErr').textContent='';
  if(authMode==='login') socket.emit('login',{username:u,password:p});
  else socket.emit('register',{name:$('regName').value.trim(),username:u,password:p});
};
$('authPass').addEventListener('keydown',function(e){ if(e.key==='Enter') $('authBtn').click(); });

// ══════ ВКЛАДКИ ФИЛЬТРОВ ══════
document.querySelectorAll('.filter-btn').forEach(function(btn){
  btn.onclick=function(){
    chatFilter=btn.getAttribute('data-filter');
    document.querySelectorAll('.filter-btn').forEach(function(b){b.classList.remove('active');});
    btn.classList.add('active');
    renderChats();
  };
});

function bindSocket(){
  socket.on('connect_error',function(){ $('bootHint').textContent='Сервер недоступен'; });
  socket.on('joined',function(d){
    me=d.user; token=d.token; localStorage.setItem('pulse_token',token);
    mutedChats=me.mutedChats||[]; blockedList=me.blocked||[];
    if(me.settings){ if(me.settings.theme)settings.theme=me.settings.theme; if(me.settings.accent)settings.accent=me.settings.accent; if(me.settings.language){settings.language=me.settings.language;LANG=settings.language;} }
    applyTheme(); showApp(); loadVapid();
    var inv=new URLSearchParams(location.search).get('invite');
    if(inv){ socket.emit('redeem-invite',{code:inv}); history.replaceState({},'', '/'); }
  });
  socket.on('auth-error',function(d){ $('authErr').textContent=d.text||'Ошибка'; if(!me) showAuth(); });
  socket.on('history',function(list){ allMsgs=list||[]; renderAll(); });
  socket.on('users',function(list){ users=list||[]; renderChats(); });
  socket.on('rooms',function(list){ rooms=list||[]; renderChats(); if(currentRoom&&String(currentRoom).indexOf('r_')===0)updateHeader(); });
  socket.on('user-updated',function(d){
    var found=false;
    for(var i=0;i<users.length;i++) if(users[i].userId===d.userId){ users[i]=d.user; found=true; }
    if(!found && d.user && d.user.userId!==me.userId) users.push(d.user);
    renderChats(); if(currentRoom===d.userId)updateHeader();
  });
  socket.on('message',function(m){
    if(m.from===me.userId){
      for(var i=allMsgs.length-1;i>=0;i--){
        var x=allMsgs[i];
        if(x._tmp && x.to===m.to && Math.abs(x.timestamp - m.timestamp) < 10000){
          allMsgs.splice(i,1);
          break;
        }
      }
      var tmpEl=document.querySelector('.msg-wrap[data-mid^="tmp_"]');
      if(tmpEl) tmpEl.remove();
    }
    var exists = allMsgs.some(function(x){ return x.id === m.id; });
    if(!exists) allMsgs.push(m);
    var key=chatKey(m);
    if(m.from!==me.userId){
      if(key!==currentRoom||document.hidden){ unread[key]=(unread[key]||0)+1; notifyBrowser(m); }
      if(key===currentRoom&&!document.hidden){ socket.emit('read',{messageIds:[m.id]}); }
      else socket.emit('delivered',{messageIds:[m.id]});
    }
    renderChats();
    if(key===currentRoom){ appendMessage(m); scrollBottom(true); }
  });
  socket.on('message-update',function(m){
    for(var i=0;i<allMsgs.length;i++) if(allMsgs[i].id===m.id){ allMsgs[i]=m; break; }
    if(chatKey(m)===currentRoom) renderMessages();
    renderChats();
  });
  socket.on('typing',function(d){
    var key=chatKey({to:d.to,from:d.from});
    if(key!==currentRoom) return;
    $('chatStatus').textContent=d.fromName+' '+t('typing');
    $('chatStatus').classList.add('typing');
    clearTimeout(typingTimers[d.from]);
    typingTimers[d.from]=setTimeout(function(){ updateHeader(); },3000);
  });
  socket.on('error-msg',function(d){ toast(d.text); });
  socket.on('toast-msg',function(d){ toast(d.text); });
  socket.on('room-created',function(r){ if(rooms.indexOf(r)<0)rooms.push(r); renderChats(); openChat(r.id); });
  socket.on('invited',function(d){ toast('Вас пригласили: '+(d.names||[]).join(', ')); });
  socket.on('contact-removed',function(d){ users=users.filter(function(u){return u.userId!==d.userId;}); renderChats(); });
  socket.on('search-result',function(d){ renderSearchDrop(d.results||[]); });
  socket.on('search-messages-result',function(d){ renderMsgSearch(d.query,d.results||[]); });
  socket.on('invite-created',function(d){ var link=location.origin+d.link; copyText(link); toast('Ссылка скопирована: '+link); });
  socket.on('invite-error',function(d){ toast(d.text); });
  socket.on('invite-redeemed',function(d){ toast(d.alreadyMember?'Вы уже участник':'Вы присоединились!'); if(!d.alreadyMember) openChat(d.roomId); });
  socket.on('mutes-updated',function(d){ mutedChats=d.mutedChats||[]; renderChats(); });
  socket.on('blocked-updated',function(d){ blockedList=d.blocked||[]; });
  socket.on('chat-deleted',function(d){ if(currentRoom===d.chatId) openChat('public'); });
  socket.on('password-changed',function(){ toast('Пароль изменён'); });
  socket.on('profile-error',function(d){ toast(d.text); });
  socket.on('stories',function(list){ stories=list||[]; renderStories(); });
  socket.on('story-new',function(s){ stories.push(s); renderStories(); });
  socket.on('story-liked',function(d){ for(var i=0;i<stories.length;i++) if(stories[i].id===d.storyId) stories[i].liked=d.liked; renderStories(); if($('storyViewer').classList.contains('open'))renderStory(); });
  socket.on('story-deleted',function(d){ stories=stories.filter(function(s){return s.id!==d.storyId;}); renderStories(); if($('storyViewer').classList.contains('open')) closeStory(); });
}

function renderAll(){ renderChats(); renderStories(); renderMessages(); updateHeader(); }

// ══════ ТИП ПРЕВЬЮ ══════
function msgTypeLabel(m){
  if(!m) return '';
  if(m.file){
    if(/^image\//.test(m.file.type||'')) return t('photo');
    if(/^video\//.test(m.file.type||'')) return t('video');
    if(/^audio\//.test(m.file.type||'')) return t('voice');
    return t('file');
  }
  if(m.text && /^[\p{Emoji}\s]+$/u.test(m.text) && m.text.length <= 4) return t('sticker');
  return '';
}

function chatMeta(id){
  if(id==='public') return {name:t('public'),icon:ICONS.globe,color:'#3390ec'};
  if(id==='saved') return {name:t('saved'),icon:ICONS.bookmark,color:'#8774e1'};
  if(String(id).indexOf('r_')===0){ var r=roomById(id); return r?{name:r.name,icon:r.type==='channel'?ICONS.channel:ICONS.group,color:'#3390ec'}:{name:'…',icon:ICONS.group,color:'#888'}; }
  var u=userById(id); return u?{name:u.name,user:u}:{name:'Пользователь',icon:ICONS.user,color:'#888'};
}

function previewOf(m){
  if(!m) return {text:'',type:''};
  var pre=(m.from===me.userId?t('you')+': ':'');
  var typeLabel=msgTypeLabel(m);
  var text='';
  if(typeLabel) text=typeLabel;
  else if(m.file) text=m.file.name||t('file');
  else text=m.text||'';
  return {text:pre+text, type:typeLabel};
}

// ══════ РЕНДЕР СПИСКА ЧАТОВ (Telegram Desktop style) ══════
function renderChats(){
  var list=$('chatsList'); list.innerHTML='';

  // Архив
  if(archivedChats.length>0){
    var arch=document.createElement('div'); arch.className='chat-archive';
    arch.innerHTML='<div class="chat-archive-icon">'+ICONS.archive+'</div><div class="chat-archive-info"><div class="chat-archive-name">'+t('archive')+'</div><div class="chat-archive-preview">'+archivedChats.length+' '+(LANG==='ru'?'чатов':'chats')+'</div></div>';
    list.appendChild(arch);
  }

  // Собираем все чаты
  var ids=['saved','public'];
  rooms.forEach(function(r){ ids.push(r.id); });
  users.forEach(function(u){ ids.push(u.userId); });

  // Фильтрация
  if(chatFilter==='personal'){
    ids=ids.filter(function(id){ return id==='saved' || String(id).indexOf('u_')===0; });
  } else if(chatFilter==='new'){
    ids=ids.filter(function(id){ return unread[id]>0; });
  }

  // Сортировка: закреплённые сверху, потом по времени
  ids.sort(function(a,b){
    var pa=pinnedChats.indexOf(a)>=0?1:0;
    var pb=pinnedChats.indexOf(b)>=0?1:0;
    if(pa!==pb) return pb-pa;
    var ma=lastMsgOf(a),mb=lastMsgOf(b);
    return ((mb&&mb.timestamp)||0)-((ma&&ma.timestamp)||0);
  });

  // Исключаем архивные
  ids=ids.filter(function(id){ return archivedChats.indexOf(id)<0; });

  ids.forEach(function(id){
    var meta=chatMeta(id), last=lastMsgOf(id);
    var preview=previewOf(last);
    var isPinned=pinnedChats.indexOf(id)>=0;
    var el=document.createElement('div'); el.className='chat-item'+(id===currentRoom?' active':'');
    var av;
    if(meta.user) av=avatarHtml(meta.user)+(meta.user.online?'<span class="status"></span>':'');
    else av='<div class="avatar" style="background:'+meta.color+'">'+meta.icon+'</div>';
    var badge=unread[id]?'<div class="chat-badge'+(mutedChats.indexOf(id)>=0?' muted':'')+'">'+unread[id]+'</div>':'';
    var pinIcon=isPinned?'<span class="pin-icon">★</span>':'';
    var typeHtml=preview.type?'<span class="type-label">'+preview.type+'</span> ':'';
    var ticksHtml='';
    if(last && last.from===me.userId){
      var others=(last.readBy||[]).filter(function(x){return x!==me.userId;}).length;
      var del=(last.deliveredTo||[]).filter(function(x){return x!==me.userId;}).length;
      ticksHtml='<span class="ticks">'+(others||del?'✓✓':'✓')+'</span> ';
    }
    el.innerHTML=av+'<div class="chat-info"><div class="chat-top"><span class="chat-name">'+pinIcon+esc(meta.name)+'</span><span class="chat-time">'+ticksHtml+(last?fmtTime(last.timestamp):'')+'</span></div><div class="chat-bottom"><span class="chat-preview">'+typeHtml+'<span class="from">'+esc(preview.text)+'</span></span>'+badge+'</div></div>';
    el.onclick=function(){ openChat(id); };
    list.appendChild(el);
  });
}

function renderStories(){
  var row=$('storiesRow');
  if(!row) return;
  var groups={};
  stories.forEach(function(s){ (groups[s.userId]=groups[s.userId]||[]).push(s); });
  var uids=Object.keys(groups).filter(function(u){ return u!==me.userId; });
  uids.sort();
  if(!uids.length && !(groups[me.userId]||[]).length){ row.classList.add('hidden'); return; }
  row.classList.remove('hidden');
  row.innerHTML='';
  var myChip=document.createElement('button'); myChip.className='story-chip';
  var myHas=(groups[me.userId]||[]).length>0;
  myChip.innerHTML='<div class="story-ring'+(myHas?'':' seen')+'"><div class="story-inner" style="background:'+(me.color||'#8774e1')+'">'+avInner(me)+(myHas?'':'<span style="position:absolute;right:-2px;bottom:-2px;background:var(--accent);border:2px solid var(--panel);border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center;font-size:13px">+</span>')+'</div></div><div class="story-name">'+(myHas?t('you'):'Добавить')+'</div>';
  myChip.onclick=function(){ if(myHas) openStory(me.userId); else $('storyInput').click(); };
  row.appendChild(myChip);
  uids.forEach(function(uid){
    var u=userById(uid); if(!u) return;
    var seen=groups[uid].every(function(s){ return (s.seenBy||[]).indexOf(me.userId)>=0; });
    var chip=document.createElement('button'); chip.className='story-chip';
    chip.innerHTML='<div class="story-ring'+(seen?' seen':'')+'"><div class="story-inner" style="background:'+userColor(u)+'">'+avInner(u)+'</div></div><div class="story-name">'+esc(u.name)+'</div>';
    chip.onclick=function(){ openStory(uid); };
    row.appendChild(chip);
  });
}
$('storyInput').addEventListener('change',function(){
  var f=this.files&&this.files[0]; this.value='';
  if(!f) return;
  if(f.size>10*1024*1024) return toast('Файл слишком большой');
  uploadFile(f).then(function(up){ socket.emit('story-add',{src:up.url,caption:''}); });
});

function openStory(uid){
  storyGroups=stories.filter(function(s){ return s.userId===uid; });
  if(!storyGroups.length) return;
  svIdx=0; $('storyViewer').classList.add('open');
  $('svDel').style.display=(uid===me.userId)?'flex':'none';
  renderStory();
}
function renderStory(){
  var s=storyGroups[svIdx]; if(!s){ closeStory(); return; }
  socket.emit('story-seen',{storyId:s.id});
  var u=userById(s.userId)||me;
  $('svAuthor').textContent=u.name; $('svTime').textContent=fmtTime(s.createdAt);
  $('svAvatar').innerHTML=avInner(u); $('svAvatar').style.background=userColor(u);
  var box=$('svMediaBox'); box.innerHTML='';
  var el;
  if(s.type==='video'){ el=document.createElement('video'); el.src=safeUrl(s.src)||s.src; el.autoplay=true; el.style.maxWidth='100%'; el.style.maxHeight='70vh'; el.style.borderRadius='8px'; }
  else { el=document.createElement('img'); el.src=safeUrl(s.src)||s.src; el.className='sv-media'; }
  box.appendChild(el);
  var prog=$('svProgress'); prog.innerHTML='';
  storyGroups.forEach(function(_,i){ var b=document.createElement('div'); b.className='sv-bar'+(i<svIdx?' done':(i===svIdx?' active':'')); b.innerHTML='<i></i>'; prog.appendChild(b); });
  $('svCaption').textContent=s.caption||'';
  $('svViewers').innerHTML=ICONS.eye+' '+(s.seenBy?s.seenBy.length:0);
  $('svLike').classList.toggle('on',!!s.liked);
  $('svLikeCount').textContent=(s.likes&&s.likes.length)||'';
  clearTimeout(svTimer);
  var dur=5000;
  if(s.type==='video'){ el.onended=function(){ svNext(); }; dur=15000; }
  svTimer=setTimeout(svNext,dur);
}
function svNext(){ if(svIdx<storyGroups.length-1){ svIdx++; renderStory(); } else closeStory(); }
function svPrev(){ if(svIdx>0){ svIdx--; renderStory(); } }
function closeStory(){ clearTimeout(svTimer); $('storyViewer').classList.remove('open'); renderStories(); }
$('svNext').onclick=svNext; $('svPrev').onclick=svPrev; $('svClose').onclick=closeStory;
$('svLike').onclick=function(){ var s=storyGroups[svIdx]; if(s) socket.emit('story-like',{storyId:s.id}); };
$('svDel').onclick=function(){ var s=storyGroups[svIdx]; if(s){ socket.emit('story-delete',{storyId:s.id}); closeStory(); } };

function openChat(id){
  currentRoom=id; delete unread[id]; replyClear(); pendingClear();
  document.body.classList.add('chat-open');
  renderChats(); renderMessages(); updateHeader(); markRead();
  $('messageInput').focus();
}
$('backBtn').onclick=function(){ document.body.classList.remove('chat-open'); };

function dayLabel(ts){
  var d=new Date(ts), n=new Date();
  if(d.toDateString()===n.toDateString()) return LANG==='ru'?'Сегодня':'Today';
  var y=new Date(n.getTime()-86400000);
  if(d.toDateString()===y.toDateString()) return LANG==='ru'?'Вчера':'Yesterday';
  return d.toLocaleDateString(LANG==='ru'?'ru-RU':'en-US',{day:'numeric',month:'long'});
}
function ticksHtml(m){
  if(m.from!==me.userId) return '';
  if(m.to==='saved') return '';
  var others=(m.readBy||[]).filter(function(x){return x!==me.userId;}).length;
  var del=(m.deliveredTo||[]).filter(function(x){return x!==me.userId;}).length;
  if(others||del) return '<span class="ticks">✓✓</span>';
  return '<span class="ticks">✓</span>';
}
function fileHtml(m){
  var f=m.file; if(!f) return '';
  var url=safeUrl(f.url)||f.url;
  if(/^image\//.test(f.type||'')) return '<img class="msg-img" src="'+esc(url)+'" alt="" loading="lazy">';
  if(/^video\//.test(f.type||'')) return '<video class="msg-video" src="'+esc(url)+'" controls preload="metadata"></video>';
  if(/^audio\//.test(f.type||'')){
    return '<div class="voice-msg"><button class="voice-play">▶</button><div class="voice-wave">'+Array(20).fill(0).map(function(){return '<i style="height:'+(8+Math.random()*20)+'px"></i>';}).join('')+'</div><span class="voice-duration">0:00</span></div>';
  }
  return '<a class="doc-card" href="'+esc(url)+'" download="'+esc(f.name||'file')+'">'+ICONS.file+'<div><div class="dn">'+esc(f.name||t('file'))+'</div><div class="ds">'+fmtSz(f.size||0)+'</div></div></a>';
}
function bubbleHtml(m,prev,next){
  var isOut=m.from===me.userId;
  var inRoom=String(m.to).indexOf('r_')===0||m.to==='public';
  var showName=inRoom&&!isOut&&(!prev||prev.from!==m.from);
  var groupEnd=!next||next.from!==m.from;
  var wrap=document.createElement('div');
  wrap.className='msg-wrap'+(isOut?' out':' in')+(groupEnd?' group-end':'')+(showName||!prev||prev.from!==m.from?' group-start':'');
  wrap.setAttribute('data-mid',m.id);
  var html='';
  if(showName){ var su=userById(m.from); html+='<div class="sender-name" style="color:'+(su?userColor(su):'#3390ec')+'">'+esc(m.fromName||'…')+'</div>'; }
  html+='<div class="bubble'+(m.deleted?' del':'')+'">';
  if(m.replyTo){ var rm=allMsgs.find(function(x){return x.id===m.replyTo;}); if(rm) html+='<div class="reply-quote"><div class="author">'+esc(rm.fromName||'…')+'</div><div class="rtext">'+esc(rm.text||(rm.file?(rm.file.name||t('file')):'…'))+'</div></div>'; }
  if(m.deleted) html+='<span class="txt">'+(LANG==='ru'?'Сообщение удалено':'Message deleted')+'</span>';
  else { html+=fileHtml(m); if(m.text) html+='<span class="txt">'+esc(m.text)+'</span>'; }
  html+='<span class="msg-meta">'+(m.edited?'<span class="edited">'+(LANG==='ru'?'изм.':'edited')+'</span>':'')+'<span>'+esc(fmtTime(m.timestamp))+'</span>'+ticksHtml(m)+'</span>';
  html+='</div>';
  var rx=m.reactions||{}; var keys=Object.keys(rx);
  if(keys.length){ html+='<div class="reactions">'; keys.forEach(function(em){ var arr=rx[em]||[]; if(!arr.length)return; var mine=arr.indexOf(me.userId)>=0; html+='<span class="rx-chip'+(mine?' mine':'')+'" data-em="'+esc(em)+'">'+em+'<b>'+arr.length+'</b></span>'; }); html+='</div>'; }
  wrap.innerHTML=html;
  wrap.querySelector('.bubble').onclick=function(e){ if(e.target.closest('a,video,audio,button'))return; openMsgMenu(m,e.clientX,e.clientY); };
  wrap.querySelectorAll('.rx-chip').forEach(function(ch){ ch.onclick=function(e){ e.stopPropagation(); socket.emit('react-message',{messageId:m.id,emoji:ch.getAttribute('data-em')}); }; });
  return wrap;
}
function appendMessage(m){
  var existing=document.querySelector('.msg-wrap[data-mid="'+m.id.replace(/"/g,'')+'"]');
  if(existing) return;
  var box=$('messages');
  var msgs=chatMsgs(currentRoom);
  var idx=msgs.indexOf(m);
  var prev=idx>0?msgs[idx-1]:null, next=idx<msgs.length-1?msgs[idx+1]:null;
  var el=bubbleHtml(m,prev,next);
  if(!prev||dayKey(prev.timestamp)!==dayKey(m.timestamp)){ var sep=document.createElement('div'); sep.className='day-sep'; sep.textContent=dayLabel(m.timestamp); box.appendChild(sep); }
  box.appendChild(el);
}
function dayKey(ts){ var d=new Date(ts); return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate(); }
function renderMessages(){
  var box=$('messages'); box.innerHTML='';
  var msgs=chatMsgs(currentRoom);
  var prev=null;
  msgs.forEach(function(m,i){
    if(!prev||dayKey(prev.timestamp)!==dayKey(m.timestamp)){ var sep=document.createElement('div'); sep.className='day-sep'; sep.textContent=dayLabel(m.timestamp); box.appendChild(sep); }
    var next=msgs[i+1];
    box.appendChild(bubbleHtml(m,prev,next));
    prev=m;
  });
  scrollBottom(true);
  updatePinnedBar();
}
function scrollBottom(force){
  var box=$('messages');
  var near=box.scrollHeight-box.scrollTop-box.clientHeight<160;
  if(force||near) box.scrollTop=box.scrollHeight;
}
function updatePinnedBar(){
  var msgs=chatMsgs(currentRoom), pinned=null;
  for(var i=msgs.length-1;i>=0;i--) if(msgs[i].pinned){ pinned=msgs[i]; break; }
  if(!pinned){ $('pinnedBar').classList.remove('show'); return; }
  $('pinAuthor').textContent=pinned.fromName||'';
  $('pinText').textContent=pinned.text||(pinned.file?(pinned.file.name||t('file')):'');
  $('pinnedBar').classList.add('show');
  $('pinnedBar').onclick=function(){ var w=document.querySelector('.msg-wrap[data-mid="'+pinned.id+'"]'); if(w)w.scrollIntoView({block:'center'}); };
}

function updateHeader(){
  var av=$('chatAvatar'), nm=$('chatName'), st=$('chatStatus');
  av.innerHTML=''; av.style.background='var(--accent)';
  if(currentRoom==='public'){ nm.textContent=t('public'); st.textContent=users.filter(function(u){return u.online;}).length+1+' '+t('online'); av.innerHTML=ICONS.globe; }
  else if(currentRoom==='saved'){ nm.innerHTML=ICONS.bookmark+' '+t('saved'); st.textContent=allMsgs.filter(function(m){return m.to==='saved';}).length+' '+t('messages_count'); av.style.background='#8774e1'; av.innerHTML=ICONS.bookmark; }
  else if(String(currentRoom).indexOf('r_')===0){ var r=roomById(currentRoom); if(!r){nm.textContent='—';st.textContent='';return;} nm.textContent=r.name; st.textContent=r.members.length+' '+t('members'); av.innerHTML=r.type==='channel'?ICONS.channel:ICONS.group; }
  else { var u=userById(currentRoom);
    if(u){ nm.textContent=u.name; st.textContent=u.online?t('online'):t('offline'); st.className=u.online?'online':''; av.style.background=userColor(u); av.innerHTML=avInner(u); }
    else { nm.textContent='…'; st.textContent=''; }
  }
  // Закреплённый чат — звёздочка в шапке
  if(pinnedChats.indexOf(currentRoom)>=0){
    nm.innerHTML+=' <span class="pin-icon">★</span>';
  }
  updatePinnedBar(); updateInputState();
}
function updateInputState(){
  var ta=$('messageInput');
  var blocked=false, ph='Message';
  if(String(currentRoom).indexOf('r_')===0){ var r=roomById(currentRoom); if(r&&r.type==='channel'){ var role=r.roles[me.userId]||(r.createdBy===me.userId?'owner':'member'); if(role!=='owner'&&role!=='admin'){blocked=true;ph=t('only_admins');} } }
  else if(currentRoom!=='public'&&currentRoom!=='saved'&&blockedList.indexOf(currentRoom)>=0){ blocked=true; ph=t('blocked'); }
  ta.disabled=blocked; ta.placeholder=ph;
  $('attachBtn').disabled=blocked; $('sendBtn').disabled=blocked;
}

var ta=$('messageInput');
function autoGrow(){ ta.style.height='auto'; ta.style.height=Math.min(140,ta.scrollHeight)+'px'; }
var lastTypingSent=0;
ta.addEventListener('input',function(){
  autoGrow();
  var now=Date.now();
  if(now-lastTypingSent>2000){ lastTypingSent=now; if(socket&&socket.connected)socket.emit('typing',{to:currentRoom}); }
});
ta.addEventListener('keydown',function(e){ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); sendMessage(); } });
$('sendBtn').onclick=sendMessage;
$('emojiBtn').onclick=function(e){ e.stopPropagation(); $('emojiPanel').classList.toggle('show'); };
document.addEventListener('click',function(){ $('emojiPanel').classList.remove('show'); if(activeCtx){activeCtx.remove();activeCtx=null;} var rb=document.querySelector('.rx-bar'); if(rb)rb.remove(); });

function uploadFile(f){
  var fd=new FormData(); fd.append('file',f);
  return fetch('/upload?token='+encodeURIComponent(token),{method:'POST',body:fd}).then(function(r){ return r.json(); }).then(function(d){ if(d.error) throw new Error(d.error); return d; });
}
$('attachBtn').onclick=function(){ $('fileInput').click(); };
$('fileInput').addEventListener('change',function(){ pickFile(this.files&&this.files[0]); this.value=''; });
function pickFile(f){
  if(!f) return;
  if(f.size>10*1024*1024) return toast('Максимум 10 МБ');
  pendingFile=f;
  var pf=$('pendingFile'); pf.innerHTML=''; pf.classList.add('show');
  if(/^image\//.test(f.type)){ var im=document.createElement('img'); im.src=URL.createObjectURL(f); pf.appendChild(im); }
  else { var ic=document.createElement('div'); ic.style.color='var(--accent)'; ic.innerHTML=ICONS.file; pf.appendChild(ic); }
  var info=document.createElement('div'); info.className='rp-info';
  info.innerHTML='<div class="rp-author" style="color:var(--text)">'+esc(f.name)+'</div><div class="rp-text">'+fmtSz(f.size)+'</div>';
  pf.appendChild(info);
  var cl=document.createElement('button'); cl.className='rp-close'; cl.innerHTML=ICONS.close; cl.onclick=pendingClear; pf.appendChild(cl);
}
function pendingClear(){ pendingFile=null; var pf=$('pendingFile'); pf.classList.remove('show'); pf.innerHTML=''; }
function replyClear(){ replyTo=null; var rp=$('replyPreview'); rp.classList.remove('show'); rp.innerHTML=''; }
function setReply(m){
  replyTo=m.id;
  var rp=$('replyPreview'); rp.innerHTML='';
  rp.classList.add('show');
  var bar=document.createElement('div'); bar.className='rp-bar';
  var info=document.createElement('div'); info.className='rp-info';
  info.innerHTML='<div class="rp-author">'+esc(m.fromName||'…')+'</div><div class="rp-text">'+esc(m.text||(m.file?(m.file.name||t('file')):''))+'</div>';
  var cl=document.createElement('button'); cl.className='rp-close'; cl.innerHTML=ICONS.close; cl.onclick=replyClear;
  rp.appendChild(bar); rp.appendChild(info); rp.appendChild(cl);
  ta.focus();
}
async function sendMessage(){
  if(!me||!socket||!socket.connected) return toast(t('no_conn'));
  var text=ta.value.trim();
  if(!text&&!pendingFile) return;
  var filePayload=null;
  if(pendingFile){
    $('sendBtn').disabled=true;
    try{ var up=await uploadFile(pendingFile); filePayload={url:up.url,name:up.name,size:up.size,type:up.type}; }
    catch(e){ $('sendBtn').disabled=false; return toast(t('no_conn')+': '+e.message); }
    $('sendBtn').disabled=false;
  }
  socket.emit('message',{to:currentRoom,text:text,file:filePayload,replyTo:replyTo});
  var local={id:'tmp_'+Date.now()+Math.random(),from:me.userId,fromName:me.name,to:currentRoom,text:text,file:filePayload,replyTo:replyTo,timestamp:Date.now(),deliveredTo:[me.userId],readBy:[me.userId],reactions:{},edited:false,deleted:false,pinned:false,_tmp:true};
  allMsgs.push(local); appendMessage(local); scrollBottom(true); renderChats();
  ta.value=''; autoGrow(); pendingClear(); replyClear();
}
function markRead(){
  if(!me||!socket||!socket.connected) return;
  var ids=chatMsgs(currentRoom).filter(function(m){ return m.from!==me.userId&&!(m.readBy||[]).includes(me.userId); }).map(function(m){ return m.id; });
  if(ids.length) socket.emit('read',{messageIds:ids});
}
function copyText(txt){ try{ navigator.clipboard.writeText(txt); }catch(e){} }

function openMsgMenu(m,x,y){
  if(activeCtx){activeCtx.remove();activeCtx=null;}
  var rb=document.createElement('div'); rb.className='rx-bar';
  ['👍','❤️','🔥','😂','😮','😢'].forEach(function(em){ var b=document.createElement('button'); b.textContent=em; b.onclick=function(e){ e.stopPropagation(); socket.emit('react-message',{messageId:m.id,emoji:em}); rb.remove(); }; rb.appendChild(b); });
  rb.style.left=Math.max(8,Math.min(x-140,window.innerWidth-300))+'px';
  rb.style.top=Math.max(8,y-56)+'px';
  document.body.appendChild(rb);
  var menu=document.createElement('div'); menu.className='ctx-menu';
  function item(icon,label,fn,danger){ var it=document.createElement('div'); it.className='ctx-item'+(danger?' danger':''); it.innerHTML=icon+'<span>'+esc(label)+'</span>'; it.onclick=function(e){ e.stopPropagation(); menu.remove(); rb.remove(); activeCtx=null; fn(); }; menu.appendChild(it); }
  item(ICONS.reply,t('reply'),function(){ setReply(m); });
  item(ICONS.copy,'Копировать',function(){ copyText(m.text||''); toast(t('copy')); });
  item(ICONS.pin,m.pinned?t('unpin'):t('pin'),function(){ socket.emit('pin-message',{messageId:m.id}); });
  if(m.from===me.userId&&m.text&&!m.file) item(ICONS.edit,t('edit'),function(){ openEdit(m); });
  if(m.from===me.userId) item(ICONS.trash,t('del'),function(){ if(confirm(t('del_confirm'))) socket.emit('delete-message',{messageId:m.id}); },true);
  document.body.appendChild(menu);
  menu.style.left=Math.max(8,Math.min(x,window.innerWidth-210))+'px';
  menu.style.top=Math.min(y+8,window.innerHeight-menu.offsetHeight-16)+'px';
  activeCtx=menu;
  setTimeout(function(){ document.addEventListener('click',function h(){ menu.remove(); rb.remove(); document.removeEventListener('click',h); if(activeCtx===menu)activeCtx=null; }); },0);
}
function openEdit(m){
  var ov=document.createElement('div'); ov.className='overlay show';
  ov.innerHTML='<div class="modal"><h2>'+esc(t('edit'))+'</h2><textarea id="editArea" style="width:100%;min-height:80px;padding:10px;border:1.5px solid var(--border);border-radius:10px;background:var(--panel);color:var(--text)">'+esc(m.text||'')+'</textarea><button class="mbtn" id="editSave">Сохранить</button><button class="mcancel" id="editCancel">Отмена</button></div>';
  document.body.appendChild(ov);
  var area=ov.querySelector('#editArea'); area.focus();
  ov.querySelector('#editCancel').onclick=function(){ ov.remove(); };
  ov.querySelector('#editSave').onclick=function(){ var v=area.value.trim(); if(v&&v!==m.text) socket.emit('edit-message',{messageId:m.id,newText:v}); ov.remove(); };
  ov.addEventListener('click',function(e){ if(e.target===ov) ov.remove(); });
}

var searchTimer=null;
$('searchInput').addEventListener('input',function(){
  var q=this.value.trim();
  clearTimeout(searchTimer);
  if(!q){ $('searchDrop').classList.remove('show'); return; }
  searchTimer=setTimeout(function(){ socket.emit('search-user',{query:q}); },250);
});
function renderSearchDrop(results){
  var d=$('searchDrop'); d.innerHTML=''; d.classList.add('show');
  if(!results.length){ d.innerHTML='<div style="padding:20px;text-align:center;color:var(--text2);font-size:14px">'+t('found_nothing')+'</div>'; return; }
  results.forEach(function(u){
    var it=document.createElement('div'); it.className='result-item';
    it.innerHTML='<div class="result-avatar" style="background:'+userColor(u)+'">'+avInner(u)+'</div><div class="result-info"><div class="result-name">'+esc(u.name)+'</div><div class="result-username">@'+esc(u.username)+(u.online?' · '+t('online'):'')+'</div></div>';
    var btn=document.createElement('button'); btn.className='result-action'; btn.textContent='Открыть';
    btn.onclick=function(e){ e.stopPropagation(); d.classList.remove('show'); $('searchInput').value=''; openChat(u.userId); };
    it.appendChild(btn);
    it.onclick=function(){ d.classList.remove('show'); openUserProfile(u.userId); };
    d.appendChild(it);
  });
}
$('searchMsgBtn').onclick=function(){ $('msgSearchModal').classList.add('show'); setTimeout(function(){ $('msInput').focus(); },80); };
var msTimer=null;
$('msInput').addEventListener('input',function(){ clearTimeout(msTimer); var q=this.value.trim(); if(q.length<2){ $('msResults').innerHTML=''; return; } msTimer=setTimeout(function(){ socket.emit('search-messages',{query:q}); },300); });
function renderMsgSearch(q,results){
  var el=$('msResults'); el.innerHTML='';
  if(!results.length){ el.innerHTML='<div style="padding:14px;text-align:center;color:var(--text2)">'+t('found_nothing')+'</div>'; return; }
  results.slice().reverse().forEach(function(m){
    var it=document.createElement('div'); it.className='result-item';
    var idx=(m.text||'').toLowerCase().indexOf(q.toLowerCase());
    var snip=esc(m.text||'');
    if(idx>=0) snip=esc((m.text||'').slice(Math.max(0,idx-25),idx))+'<b style="color:var(--accent)">'+esc((m.text||'').slice(idx,idx+q.length))+'</b>'+esc((m.text||'').slice(idx+q.length,idx+q.length+50));
    it.innerHTML='<div class="result-avatar" style="background:'+userColor(userById(m.from))+'">'+esc((m.fromName||'?').slice(0,2).toUpperCase())+'</div><div class="result-info"><div class="result-name">'+esc(m.fromName||'')+'</div><div class="result-username">'+snip+'</div></div>';
    it.onclick=function(){ $('msgSearchModal').classList.remove('show'); openChat(chatKey(m)); setTimeout(function(){ var w=document.querySelector('.msg-wrap[data-mid="'+m.id+'"]'); if(w){w.scrollIntoView({block:'center'});w.style.outline='2px solid var(--accent)';setTimeout(function(){w.style.outline='';},1500);} },250); };
    el.appendChild(it);
  });
}

$('moreBtn').onclick=function(e){
  e.stopPropagation();
  if(activeCtx){activeCtx.remove();activeCtx=null;}
  var menu=document.createElement('div'); menu.className='ctx-menu';
  var rect=this.getBoundingClientRect();
  function item(icon,label,fn,danger){ var it=document.createElement('div'); it.className='ctx-item'+(danger?' danger':''); it.innerHTML=icon+'<span>'+esc(label)+'</span>'; it.onclick=function(){ menu.remove(); activeCtx=null; fn(); }; menu.appendChild(it); }
  var isRoom=String(currentRoom).indexOf('r_')===0;
  var isUser=currentRoom!=='public'&&currentRoom!=='saved'&&!isRoom;
  // Закрепить/открепить чат
  var isPinned=pinnedChats.indexOf(currentRoom)>=0;
  item(ICONS.pin,isPinned?'Открепить':'Закрепить',function(){
    if(isPinned) pinnedChats=pinnedChats.filter(function(x){return x!==currentRoom;});
    else pinnedChats.unshift(currentRoom);
    savePinned(); renderChats(); updateHeader();
  });
  // Архивировать
  var isArchived=archivedChats.indexOf(currentRoom)>=0;
  item(ICONS.archive,isArchived?'Разархивировать':'В архив',function(){
    if(isArchived) archivedChats=archivedChats.filter(function(x){return x!==currentRoom;});
    else { archivedChats.push(currentRoom); if(currentRoom===currentRoom) openChat('public'); }
    saveArchived(); renderChats();
  });
  if(isRoom){
    var r=roomById(currentRoom);
    if(r){
      var role=r.roles[me.userId]||(r.createdBy===me.userId?'owner':'member');
      item(ICONS.group,t('members'),function(){ openMembers(currentRoom); });
      if(role==='owner'||role==='admin'){
        item(ICONS.link,'Ссылка-приглашение',function(){ socket.emit('create-invite',{roomId:currentRoom}); });
        item(ICONS.plus,'Пригласить',function(){ $('invRoomName').textContent=r.name; $('invInput').value=''; $('inviteModal').classList.add('show'); });
      }
      if(role!=='owner') item(ICONS.logout,t('leave'),function(){ if(confirm(t('leave_confirm'))){ socket.emit('leave-room',{roomId:currentRoom}); openChat('public'); } });
    }
  }
  if(isUser){
    item(ICONS.user,'Профиль',function(){ openUserProfile(currentRoom); });
    if(blockedList.indexOf(currentRoom)>=0) item(ICONS.ban,t('unblock'),function(){ socket.emit('unblock-user',{targetUserId:currentRoom}); });
    else item(ICONS.ban,t('block'),function(){ socket.emit('block-user',{targetUserId:currentRoom}); },true);
  }
  if(currentRoom!=='saved') item(mutedChats.indexOf(currentRoom)>=0?ICONS.bell:ICONS.bellOff,mutedChats.indexOf(currentRoom)>=0?t('unmute'):t('mute'),function(){ socket.emit('mute-chat',{chatId:currentRoom,muted:mutedChats.indexOf(currentRoom)<0}); });
  item(ICONS.trash,t('delete_chat'),function(){ if(confirm(t('del_chat_confirm'))) socket.emit('delete-chat',{chatId:currentRoom}); },true);
  document.body.appendChild(menu);
  menu.style.right=(window.innerWidth-rect.right)+'px'; menu.style.left='auto'; menu.style.top=(rect.bottom+4)+'px';
  activeCtx=menu;
};
$('pinClose').onclick=function(e){ e.stopPropagation(); var msgs=chatMsgs(currentRoom); for(var i=msgs.length-1;i>=0;i--) if(msgs[i].pinned){ socket.emit('pin-message',{messageId:msgs[i].id}); break; } };

$('fabBtn').onclick=function(){ $('crName').value=''; $('crDesc').value=''; $('crInvite').value=''; $('createModal').classList.add('show'); };
var crType='group';
$('crGroup').onclick=function(){ crType='group'; $('crGroup').classList.add('on'); $('crChannel').classList.remove('on'); };
$('crChannel').onclick=function(){ crType='channel'; $('crChannel').classList.add('on'); $('crGroup').classList.remove('on'); };
$('crCreate').onclick=function(){
  var name=$('crName').value.trim(); if(!name) return;
  var invites=$('crInvite').value.split(',').map(function(s){return s.trim().replace(/^@/,'');}).filter(Boolean);
  socket.emit('create-room',{name:name,type:crType,description:$('crDesc').value.trim(),inviteUsernames:invites});
  $('createModal').classList.remove('show');
};
$('invGo').onclick=function(){
  var names=$('invInput').value.split(',').map(function(s){return s.trim().replace(/^@/,'');}).filter(Boolean);
  socket.emit('invite-to-room',{roomId:currentRoom,usernames:names});
  $('inviteModal').classList.remove('show');
};
function openMembers(roomId){
  var r=roomById(roomId); if(!r) return;
  $('memTitle').textContent=r.name+' — '+r.members.length+' '+t('members');
  var list=$('membersList'); list.innerHTML='';
  var myRole=r.roles[me.userId]||(r.createdBy===me.userId?'owner':'member');
  r.members.forEach(function(mid){
    var isOwner=(r.roles[mid]==='owner')||mid===r.createdBy;
    var roleTxt=isOwner?'Владелец':(r.roles[mid]==='admin'?'Админ':'Участник');
    var u=userById(mid);
    var row=document.createElement('div'); row.className='member-row';
    row.innerHTML=(u?'<div class="member-avatar" style="background:'+userColor(u)+'">'+avInner(u)+'</div>':'<div class="member-avatar" style="background:#888">?</div>')+
      '<div class="member-info"><div class="member-name">'+esc(u?u.name:(mid===me.userId?me.name:'…'))+'</div><div class="member-role">'+roleTxt+'</div></div><div class="member-actions"></div>';
    var canMod=(myRole==='owner'||myRole==='admin')&&mid!==me.userId&&!isOwner;
    if(canMod){
      var acts=row.querySelector('.member-actions');
      if(myRole==='owner'){ var ab=document.createElement('button'); ab.title='admin'; ab.innerHTML=ICONS.star; ab.onclick=function(){ socket.emit('set-role',{roomId:r.id,targetUserId:mid,role:r.roles[mid]==='admin'?'member':'admin'}); }; acts.appendChild(ab); }
      var kb=document.createElement('button'); kb.className='dngr'; kb.innerHTML=ICONS.ban; kb.onclick=function(){ if(confirm('Исключить?')) socket.emit('kick-user',{roomId:r.id,targetUserId:mid}); }; acts.appendChild(kb);
    }
    list.appendChild(row);
  });
  $('membersModal').classList.add('show');
}

$('menuBtn').onclick=function(){
  if(!me) return;
  updateAccMenu();
  $('settingsModal').classList.add('show');
};
function updateAccMenu(){
  $('thLight').classList.toggle('on',settings.theme==='light');
  $('thDark').classList.toggle('on',settings.theme==='dark');
  $('lgRu').classList.toggle('on',LANG==='ru');
  $('lgEn').classList.toggle('on',LANG==='en');
  var p=$('accentPicker'); p.innerHTML='';
  ACCENTS.forEach(function(c){ var s=document.createElement('div'); s.className='swatch'+(c===settings.accent?' on':''); s.style.background=c; s.onclick=function(){ settings.accent=c; applyTheme(); saveSettings(); updateAccMenu(); }; p.appendChild(s); });
  $('pushBtn').textContent='Push: '+(pushEnabled?'вкл':'выкл');
}
$('lgRu').onclick=function(){ LANG='ru'; settings.language='ru'; saveSettings(); updateAccMenu(); renderAll(); };
$('lgEn').onclick=function(){ LANG='en'; settings.language='en'; saveSettings(); updateAccMenu(); renderAll(); };
$('thLight').onclick=function(){ toggleTheme('light'); };
$('thDark').onclick=function(){ toggleTheme('dark'); };
$('pwdBtn').onclick=function(){ $('settingsModal').classList.remove('show'); $('pwdModal').classList.add('show'); };
$('pwdGo').onclick=function(){ socket.emit('change-password',{oldPassword:$('pwdOld').value,newPassword:$('pwdNew').value}); $('pwdOld').value=''; $('pwdNew').value=''; $('pwdModal').classList.remove('show'); };
$('statsBtn').onclick=function(){
  fetch('/stats').then(function(r){return r.json();}).then(function(s){
    $('statsBody').innerHTML='Пользователей: <b>'+s.totalUsers+'</b><br>Онлайн: <b>'+s.online+'</b><br>Сообщений: <b>'+s.totalMessages+'</b><br>Комнат: <b>'+s.totalRooms+'</b>';
    $('settingsModal').classList.remove('show'); $('statsModal').classList.add('show');
  }).catch(function(){ toast(t('no_conn')); });
};
$('logoutBtn').onclick=function(){ localStorage.removeItem('pulse_token'); location.reload(); };
document.querySelectorAll('[data-close]').forEach(function(b){ b.onclick=function(){ b.closest('.overlay').classList.remove('show'); }; });
document.querySelectorAll('.overlay').forEach(function(ov){ ov.addEventListener('click',function(e){ if(e.target===ov) ov.classList.remove('show'); }); });

$('avatarPreview').onclick=function(){ $('avatarInput').click(); };
$('avatarUploadBtn').onclick=function(){ $('avatarInput').click(); };
$('avatarInput').addEventListener('change',function(){
  var f=this.files&&this.files[0]; this.value=''; if(!f) return;
  uploadFile(f).then(function(up){
    profileAvatar=up.fileId;
    $('avatarPreview').innerHTML='<img src="'+esc(up.url)+'">';
    $('avatarRemoveBtn').style.display='inline-block';
  }).catch(function(){ toast(t('no_conn')); });
});
var profileAvatar=null;
$('avatarRemoveBtn').onclick=function(){ profileAvatar=null; $('avatarPreview').innerHTML=avInner(me); $('avatarPreview').style.background=me.color; $('avatarRemoveBtn').style.display='none'; };
$('pfSave').onclick=function(){
  var data={name:$('pfName').value.trim(),username:$('pfUsername').value.replace(/^@/,''),bio:$('pfBio').value};
  if(profileAvatar) data.avatar=profileAvatar;
  socket.emit('update-profile',data);
  $('profileModal').classList.remove('show');
};
$('chatInfo').onclick=function(){ if(currentRoom!==me.userId&&String(currentRoom).indexOf('r_')!==0&&currentRoom!=='public'&&currentRoom!=='saved') openUserProfile(currentRoom); };
var umTarget=null;
function openUserProfile(uid){
  var u=userById(uid); if(!u) return;
  umTarget=uid;
  $('umAvatar').style.background=userColor(u); $('umAvatar').innerHTML=avInner(u);
  $('umName').textContent=u.name; $('umUser').textContent='@'+u.username+(u.online?' · '+t('online'):' · '+t('offline'));
  $('umBio').textContent=u.bio||'';
  var isBlocked=blockedList.indexOf(uid)>=0;
  $('umBlock').textContent=isBlocked?t('unblock'):t('block');
  $('umRemove').style.display='none';
  $('userModal').classList.add('show');
}
$('umMsg').onclick=function(){ $('userModal').classList.remove('show'); openChat(umTarget); };
$('umBlock').onclick=function(){ if(blockedList.indexOf(umTarget)>=0) socket.emit('unblock-user',{targetUserId:umTarget}); else socket.emit('block-user',{targetUserId:umTarget}); $('userModal').classList.remove('show'); };

function loadVapid(){
  fetch('/vapid-public-key').then(function(r){return r.json();}).then(function(d){ window.__VAPID_KEY=d.key||''; }).catch(function(){});
  pushEnabled=localStorage.getItem('pulse_push')==='on';
}
$('pushBtn').onclick=function(){
  if(!('Notification' in window)||!('serviceWorker' in navigator)) return toast('Не поддерживается');
  if(pushEnabled){ pushEnabled=false; localStorage.setItem('pulse_push','off'); fetch('/unsubscribe',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token}}).catch(function(){}); updateAccMenu(); return; }
  Notification.requestPermission().then(function(perm){
    if(perm!=='granted') return toast('Разрешение не выдано');
    navigator.serviceWorker.register('/sw.js').then(function(reg){
      return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlB64(window.__VAPID_KEY||'')});
    }).then(function(sub){
      pushEnabled=true; localStorage.setItem('pulse_push','on');
      fetch('/subscribe',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({subscription:sub.toJSON()})}).catch(function(){});
      updateAccMenu(); toast('Push включены');
    }).catch(function(e){ toast('Ошибка: '+(e.message||'')); });
  });
};
function urlB64(b64){ var pad='='.repeat((4-b64.length%4)%4); var s=(b64+pad).replace(/-/g,'+').replace(/_/g,'/'); var raw=atob(s); var out=new Uint8Array(raw.length); for(var i=0;i<raw.length;i++) out[i]=raw.charCodeAt(i); return out; }
function notifyBrowser(m){ if(!('Notification' in window)||Notification.permission!=='granted'||mutedChats.indexOf(chatKey(m))>=0) return; try{ new Notification(m.fromName||'Pulse',{body:m.text||(m.file?t('file'):''),icon:'/icon-192.png'}); }catch(e){} }

var mc=$('messages');
['dragenter','dragover'].forEach(function(ev){ mc.addEventListener(ev,function(e){ e.preventDefault(); }); });
mc.addEventListener('drop',function(e){ e.preventDefault(); if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0]) pickFile(e.dataTransfer.files[0]); });
/* === КОНЕЦ app.js === */
