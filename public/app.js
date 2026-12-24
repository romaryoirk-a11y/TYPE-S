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
  ru:{public:'Общий чат',saved:'Избранное',online:'в сети',offline:'не в сети',typing:'печатает…',members:'участников',you:'Вы',message:'Сообщение',no_conn:'Нет соединения',edit:'Редактировать',del:'Удалить',reply:'Ответить',copy:'Скопировано',pin:'Закрепить',unpin:'Открепить',mute:'Отключить',unmute:'Включить',leave:'Покинуть',block:'Заблокировать',unblock:'Разблокировать',blocked:'Пользователь заблокирован',found_nothing:'Ничего не найдено',delete_chat:'Удалить чат',file:'Файл',saved_msg:'Сохранённые сообщения',only_admins:'Только админы могут писать',del_confirm:'Удалить сообщение?',leave_confirm:'Покинуть группу?',del_chat_confirm:'Удалить чат?',voice:'Голосовое сообщение',sticker:'Стикер',photo:'Фото',video:'Видео',archive:'Архив',all:'All',personal:'Личные',groups:'Группы',unread:'Непрочитанные',messages_count:'сообщений',forward:'Переслать',select:'Выбрать'},
  en:{public:'Public chat',saved:'Saved',online:'online',offline:'offline',typing:'typing…',members:'members',you:'You',message:'Message',no_conn:'No connection',edit:'Edit',del:'Delete',reply:'Reply',copy:'Copied',pin:'Pin',unpin:'Unpin',mute:'Mute',unmute:'Unmute',leave:'Leave',block:'Block',unblock:'Unblock',blocked:'User blocked',found_nothing:'Nothing found',delete_chat:'Delete chat',file:'File',saved_msg:'Saved messages',only_admins:'Only admins can write',del_confirm:'Delete message?',leave_confirm:'Leave group?',del_chat_confirm:'Delete chat?',voice:'Voice message',sticker:'Sticker',photo:'Photo',video:'Video',archive:'Archive',all:'All',personal:'Personal',groups:'Groups',unread:'Unread',messages_count:'messages',forward:'Forward',select:'Select'}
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
var EMOJIS=['😀','😂','😍','🥳','😎','🤔','👍','🙏','🔥','❤️','💯','🎉','😅','😉','🤝','👏','💪','🙌','✨','😢','😡','🤯','😴','🤗','👋','🤞','✌️','🤟','🤘','👌','🤌','👈','👉','👆','👇','☝️','✋','🤚','🖐️','🖖','👋'];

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
function userColor(u){ return (u&&u.color)||'#8774e1'; }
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

$('bootLogo').innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#8774e1"/><path d="M20 52h12l6-18 10 34 8-24 6 8h18" stroke="white" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
$('authLogo').innerHTML=$('bootLogo').innerHTML;
$('menuBtn').innerHTML=ICONS.menu; $('searchIcon').innerHTML=ICONS.search; $('fabBtn').innerHTML=ICONS.pencil;
$('backBtn').innerHTML=ICONS.back; $('searchMsgBtn').innerHTML=ICONS.search; $('moreBtn').innerHTML=ICONS.more;
$('attachBtn').innerHTML=ICONS.attach; $('sendBtn').innerHTML=ICONS.send;
$('emojiBtn').innerHTML='<span style="font-size:24px">🙂</span>';
$('svClose').innerHTML=ICONS.close; $('svDel').innerHTML=ICONS.trash;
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

document.querySelectorAll('.filter-btn').forEach(function(btn){
  btn.onclick=function(){
    chatFilter=btn.getAttribute('data-filter');
    document.querySelectorAll('.filter-btn').forEach(function(b){b.classList.remove('active');});
    btn.classList.add('active');
    renderChats();
  };
});
