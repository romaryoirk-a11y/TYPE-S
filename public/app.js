'use strict';
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const esc = s => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const linkify = s => esc(s).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
const icon = (n, cls='') => `<i data-lucide="${n}" class="${cls}"></i>`;
const pad = n => String(n).padStart(2,'0');
const nowTime = () => { const d = new Date(); return pad(d.getHours())+':'+pad(d.getMinutes()); };
const initials = n => n.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
const hashCode = s => { let h=0; for(let i=0;i<s.length;i++){h=((h<<5)-h)+s.charCodeAt(i);h|=0;} return h; };
const EMOJI = '😀😁😂🤣😊😍🥰😘😎🤔🤨😐🙄😴😮😢😭😡🤯🥳😇🤝👍👎👏🙌🙏💪👀🔥✨⚡❤️💙💔💯✅❌🎉🎁☕🍕🚀🌙☀️🌊🎧📌📎'.match(/\p{Extended_Pictographic}\uFE0F?/gu) || [];

const FOLDERS = [
  { id:'all', label:'Все', icon:'message-circle' },
  { id:'personal', label:'Личные', icon:'user' },
  { id:'work', label:'Работа', icon:'briefcase' },
  { id:'channels', label:'Каналы', icon:'megaphone' },
  { id:'unread', label:'Новые', icon:'bell-dot' }
];

let socket=null, me=null, token=localStorage.getItem('pulse_token')||'';
let users=[], rooms=[], allMsgs=[], stories=[];
let currentRoom='public', unread={}, mutedChats=[], blockedList=[];
let settings={theme:'dark',accent:'#5C7CFF',language:'ru'};
let pendingFile=null, replyTo=null, editMsg=null, activeCtx=null, typingTimers={}, pushEnabled=false;
let chatFilter='all', searchQuery='';
let pinnedChats=JSON.parse(localStorage.getItem('pulse_pinned')||'["saved"]');
let archivedChats=JSON.parse(localStorage.getItem('pulse_archived')||'[]');
let infoOpen=false;

function refreshIcons(){ if(window.lucide) lucide.createIcons({attrs:{'aria-hidden':'true'}}); }

function applyTheme(){
  document.documentElement.dataset.theme = settings.theme;
  document.documentElement.style.setProperty('--primary', settings.accent);
  var meta=document.querySelector('meta[name="theme-color"]'); if(meta) meta.setAttribute('content', settings.theme==='dark'?'#0E1016':settings.accent);
  // Обновляем иконки темы
  ['themeBtn','mobileTheme'].forEach(function(id){
    var b=$('#'+id); if(b) b.innerHTML = icon(settings.theme==='dark'?'sun':'moon') + '<span>Тема</span>';
  });
  refreshIcons();
}
function saveSettings(){ localStorage.setItem('pulse_settings', JSON.stringify(settings)); if(socket&&me) socket.emit('update-settings',{settings:settings}); }
function savePinned(){ localStorage.setItem('pulse_pinned', JSON.stringify(pinnedChats)); }
function saveArchived(){ localStorage.setItem('pulse_archived', JSON.stringify(archivedChats)); }

function userById(id){ for(var i=0;i<users.length;i++) if(users[i].userId===id) return users[i]; return null; }
function roomById(id){ for(var i=0;i<rooms.length;i++) if(rooms[i].id===id) return rooms[i]; return null; }
function chatKey(m){ if(m.to==='public')return 'public'; if(m.to==='saved')return 'saved'; if(String(m.to).indexOf('r_')===0)return m.to; return m.from===me.userId?m.to:m.from; }
function chatMsgs(id){ return allMsgs.filter(function(m){ return chatKey(m)===id && !m.deleted; }); }
function lastMsgOf(id){ var a=chatMsgs(id); return a.length?a[a.length-1]:null; }
function userColor(u){ return (u&&u.color)||settings.accent; }
function avInner(u){ if(u&&u.avatar){ var s=safeUrl(u.avatar); if(s) return '<img src="'+s+'" alt="">'; } return esc((u&&(u.initials||u.name&&u.name.slice(0,2)))||'?').toUpperCase(); }
function safeUrl(u){ u=String(u||''); if(/^javascript:/i.test(u)||/^data:text\/html/i.test(u)) return ''; return (u.indexOf('/f/')===0||u.indexOf('data:image/')===0||u.indexOf('data:video/')===0||u.indexOf('data:audio/')===0)?u:''; }

function avatarHtml(c, size){
  size = size||'';
  if(c.id==='saved') return '<div class="avatar saved '+size+'">'+icon('bookmark')+'</div>';
  if(c.id==='public') return '<div class="avatar t0 '+size+'">'+icon('globe')+'</div>';
  if(String(c.id).indexOf('r_')===0){
    var r=roomById(c.id);
    return '<div class="avatar t'+(Math.abs(hashCode(c.id))%5)+' '+size+'">'+esc((r?r.name:'?').slice(0,2).toUpperCase())+'</div>';
  }
  var u=userById(c.id);
  if(!u) return '<div class="avatar t2 '+size+'">?</div>';
  return '<div class="avatar t'+(Math.abs(hashCode(u.userId))%5)+' '+size+'">'+avInner(u)+(u.online?'<span class="online-dot"></span>':'')+'</div>';
}

function chatMeta(id){
  if(id==='public') return {id:id,name:'Общий чат',kind:'channel',tone:0,online:false,unread:unread[id]||0,muted:mutedChats.indexOf(id)>=0,pinned:pinnedChats.indexOf(id)>=0,folders:['channels']};
  if(id==='saved') return {id:id,name:'Избранное',kind:'saved',tone:0,online:false,unread:unread[id]||0,muted:false,pinned:pinnedChats.indexOf(id)>=0,folders:['personal']};
  if(String(id).indexOf('r_')===0){
    var r=roomById(id);
    if(!r) return {id:id,name:'…',kind:'group',tone:0,online:false,unread:unread[id]||0,muted:mutedChats.indexOf(id)>=0,pinned:pinnedChats.indexOf(id)>=0,folders:['work']};
    return {id:id,name:r.name,kind:r.type==='channel'?'channel':'group',tone:Math.abs(hashCode(id))%5,online:false,unread:unread[id]||0,muted:mutedChats.indexOf(id)>=0,pinned:pinnedChats.indexOf(id)>=0,folders:['work'],members:r.members};
  }
  var u=userById(id);
  if(!u) return {id:id,name:'Пользователь',kind:'user',tone:2,online:false,unread:unread[id]||0,muted:mutedChats.indexOf(id)>=0,pinned:pinnedChats.indexOf(id)>=0,folders:['personal']};
  return {id:id,name:u.name,kind:'user',tone:Math.abs(hashCode(u.userId))%5,online:u.online,unread:unread[id]||0,muted:mutedChats.indexOf(id)>=0,pinned:pinnedChats.indexOf(id)>=0,folders:['personal'],bio:u.bio,username:'@'+u.username};
}

function inFolder(c, f){
  if(f==='all') return true;
  if(f==='unread') return c.unread>0;
  return c.folders.includes(f);
}
function folderUnread(f){ return getChatList().filter(function(c){return inFolder(c,f) && c.unread>0 && !c.muted;}).length; }

function getChatList(){
  var ids=['saved','public'];
  rooms.forEach(function(r){ ids.push(r.id); });
  users.forEach(function(u){ ids.push(u.userId); });
  if(chatFilter==='personal') ids=ids.filter(function(id){ return id==='saved' || String(id).indexOf('u_')===0; });
  else if(chatFilter==='channels') ids=ids.filter(function(id){ return id==='public' || String(id).indexOf('r_')===0; });
  else if(chatFilter==='work') ids=ids.filter(function(id){ return String(id).indexOf('r_')===0; });
  else if(chatFilter==='unread') ids=ids.filter(function(id){ return unread[id]>0; });
  ids=ids.filter(function(id){ return archivedChats.indexOf(id)<0; });
  ids.sort(function(a,b){
    var pa=pinnedChats.indexOf(a)>=0?1:0, pb=pinnedChats.indexOf(b)>=0?1:0;
    if(pa!==pb) return pb-pa;
    var ma=lastMsgOf(a), mb=lastMsgOf(b);
    return ((mb&&mb.timestamp)||0)-((ma&&ma.timestamp)||0);
  });
  return ids.map(chatMeta);
}

function previewText(m){
  if(!m) return '';
  if(m.file){
    if(/^image\//.test(m.file.type||'')) return '📷 Фото';
    if(/^video\//.test(m.file.type||'')) return '🎬 Видео';
    if(/^audio\//.test(m.file.type||'')) return '🎤 Голосовое';
    return '📎 '+(m.file.name||'Файл');
  }
  return m.text||'';
}

function renderFolders(){
  $('#railFolders').innerHTML = FOLDERS.map(function(f){
    var n = folderUnread(f.id);
    return '<button class="rail-btn '+(chatFilter===f.id?'active':'')+'" data-folder="'+f.id+'">'+icon(f.icon)+'<span>'+f.label+'</span>'+(n?'<span class="count">'+n+'</span>':'')+'</button>';
  }).join('');
  $('#tabs').innerHTML = FOLDERS.map(function(f){
    var n = folderUnread(f.id);
    return '<button class="tab '+(chatFilter===f.id?'active':'')+'" data-folder="'+f.id+'">'+f.label+(n?'<span class="count">'+n+'</span>':'')+'</button>';
  }).join('');
}

function renderList(){
  var el = $('#chatList');
  var q = searchQuery.trim().toLowerCase();
  var list = getChatList();
  if(q){
    var byName = list.filter(function(c){ return c.name.toLowerCase().includes(q); });
    el.innerHTML = byName.length ? byName.map(chatItemHtml).join('') : '<div class="empty">Ничего не найдено</div>';
  } else {
    el.innerHTML = list.length ? list.map(chatItemHtml).join('') : '<div class="empty">В этой папке пока пусто</div>';
  }
  renderFolders();
  refreshIcons();
}

function chatItemHtml(c){
  var m = lastMsgOf(c.id);
  var sender = m && m.from===me.userId ? 'Вы: ' : '';
  var preview = sender + esc(previewText(m));
  var time = m ? fmtTimeAgo(m.timestamp) : '';
  var ticks = m && m.from===me.userId && c.id!=='saved' ? '<span class="ticks">'+((m.readBy||[]).filter(function(x){return x!==me.userId;}).length>0?'✓✓':'✓')+'</span>' : '';
  var right = c.unread ? '<span class="badge '+(c.muted?'muted':'')+'">'+c.unread+'</span>' : (c.pinned ? '<span class="pin-ic">'+icon('pin')+'</span>' : '');
  return '<button class="chat-item '+(c.id===currentRoom?'active':'')+'" data-chat="'+c.id+'">'+avatarHtml(c)+'<div class="meta"><div class="row"><span class="name">'+esc(c.name)+(c.muted?icon('volume-x'):'')+'</span><span class="time mono">'+ticks+time+'</span></div><div class="row"><span class="preview">'+preview+'</span>'+right+'</div></div></button>';
}

function fmtTimeAgo(ts){
  var d=new Date(ts), n=new Date();
  if(d.toDateString()===n.toDateString()) return nowTime();
  var days=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
  return days[d.getDay()]+', '+d.getDate()+' '+['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'][d.getMonth()];
}
function fmtDate(ts){
  var d=new Date(ts), n=new Date();
  if(d.toDateString()===n.toDateString()) return 'Сегодня';
  var y=new Date(n.getTime()-86400000);
  if(d.toDateString()===y.toDateString()) return 'Вчера';
  return d.toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
}

function renderChat(){
  var el = $('#chat');
  var c = chatMeta(currentRoom);
  if(!c){
    el.innerHTML = '<div class="placeholder"><div class="mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="2 12 7 12 9.5 6 13 18 15.5 12 22 12"/></svg></div><h2>Добро пожаловать в Pulse</h2><p>Выберите чат слева</p></div>';
    return;
  }
  var statusLine = c.kind==='saved' ? 'заметки для себя' :
    c.kind==='channel' ? (c.id==='public' ? (users.filter(function(u){return u.online;}).length+1)+' в сети' : 'канал') :
    c.kind==='group' ? ((c.members||[]).length)+' участников' :
    c.online ? 'в сети' : 'был недавно';
  var pinnedMsg = chatMsgs(currentRoom).filter(function(m){return m.pinned;}).pop();

  el.innerHTML = '<header class="chat-head"><button class="icon-btn back" id="backBtn">'+icon('arrow-left')+'</button><button class="head-info" id="headInfo">'+avatarHtml(c,'sm')+'<div style="min-width:0"><div class="name">'+esc(c.name)+'</div><div class="status" id="statusLine">'+statusLine+'</div></div></button><button class="icon-btn" id="searchMsgBtn">'+icon('search')+'</button><button class="icon-btn '+(infoOpen?'on':'')+'" id="infoToggle">'+icon('panel-right')+'</button><button class="icon-btn" id="chatMore">'+icon('more-vertical')+'</button></header>'+(pinnedMsg?'<button class="pinned-bar" data-jump="'+pinnedMsg.id+'"><span class="bar"></span><div><div class="pt">Закреплённое сообщение</div><div class="pv">'+esc(previewText(pinnedMsg))+'</div></div><button class="icon-btn" data-unpin>'+icon('x')+'</button></button>':'')+'<div class="messages" id="messages"><div class="msgs-inner" id="msgsInner"></div></div><div class="typing-row" id="typingRow"></div><button class="to-bottom" id="toBottom">'+icon('chevron-down')+'</button><div class="composer-wrap" id="composerWrap">'+composerHtml(c)+'</div>';
  renderMessages(true);
  wireChat(c);
  refreshIcons();
}

function composerHtml(c){
  var ctx = '';
  if(replyTo){
    var m = chatMsgs(currentRoom).find(function(x){return x.id===replyTo;});
    if(m) ctx = '<div class="ctx-bar">'+icon('reply','lead')+'<div><b>Ответ '+esc(m.fromName||'')+'</b><span>'+esc(previewText(m))+'</span></div><button class="icon-btn" id="cancelCtx">'+icon('x')+'</button></div>';
  }
  if(editMsg){
    var m2 = chatMsgs(currentRoom).find(function(x){return x.id===editMsg;});
    if(m2) ctx = '<div class="ctx-bar">'+icon('pencil','lead')+'<div><b>Редактирование</b><span>'+esc(m2.text||'')+'</span></div><button class="icon-btn" id="cancelCtx">'+icon('x')+'</button></div>';
  }
  return '<div class="composer-box">'+ctx+'<div class="composer"><div class="field"><button class="icon-btn" id="emojiBtn">'+icon('smile')+'</button><textarea id="input" rows="1" placeholder="Сообщение"></textarea><button class="icon-btn" id="attachBtn">'+icon('paperclip')+'</button></div><button class="send" id="sendBtn">'+icon('send-horizontal')+'</button></div></div>';
}

function renderMessages(toBottom){
  var box = $('#messages'); var inner = $('#msgsInner');
  if(!box || !inner) return;
  var msgs = chatMsgs(currentRoom);
  var html = '';
  var prevDay = null;
  msgs.forEach(function(m,i){
    var day = fmtDate(m.timestamp);
    if(day !== prevDay){ html += '<div class="day">'+esc(day)+'</div>'; prevDay = day; }
    html += msgHtml(m, msgs[i-1], msgs[i+1]);
  });
  inner.innerHTML = html;
  refreshIcons();
  if(toBottom) box.scrollTop = box.scrollHeight;
}

function msgHtml(m, prev, next){
  var isMe = m.from === me.userId;
  var inRoom = currentRoom==='public' || String(currentRoom).indexOf('r_')===0;
  var showAuthor = inRoom && !isMe && (!prev || prev.from !== m.from);
  var sameAsNext = next && !next.deleted && next.from === m.from;
  var body = '';
  if(m.replyTo){
    var rm = chatMsgs(currentRoom).find(function(x){return x.id===m.replyTo;});
    if(rm) body += '<button class="reply-q" data-jump="'+rm.id+'"><b>'+esc(rm.fromName||'')+'</b><span>'+esc(previewText(rm))+'</span></button>';
  }
  if(m.file){
    var url = safeUrl(m.file.url)||m.file.url;
    if(/^image\//.test(m.file.type||'')) body += '<span class="photo" data-photo="'+esc(url)+'"><img src="'+esc(url)+'" alt=""></span>';
    else if(/^video\//.test(m.file.type||'')) body += '<video class="photo" src="'+esc(url)+'" controls style="width:100%;max-width:360px;border-radius:14px"></video>';
    else if(/^audio\//.test(m.file.type||'')) body += '<div class="voice"><button class="play" data-play="'+m.id+'">'+icon('play')+'</button><div style="flex:1"><div class="wave">'+Array(24).fill(0).map(function(){return '<i style="height:'+(6+Math.random()*22)+'px"></i>';}).join('')+'</div><div class="vdur mono">0:00</div></div></div>';
    else body += '<a class="photo" href="'+esc(url)+'" download="'+esc(m.file.name||'file')+'" style="display:flex;align-items:center;gap:10px;padding:8px;background:var(--primary-soft);border-radius:12px;text-decoration:none;color:var(--primary)">'+icon('file')+'<div><div style="font-weight:600">'+esc(m.file.name||'Файл')+'</div><div style="font-size:12px;opacity:.7">'+(m.file.size?Math.round(m.file.size/1024)+' KB':'')+'</div></div></a>';
  }
  if(m.text) body += '<span class="text">'+linkify(m.text)+'</span>';
  var ticks = isMe && currentRoom!=='saved' ? '<span>'+(m.readBy&&m.readBy.filter(function(x){return x!==me.userId;}).length>0?'✓✓':'✓')+'</span>' : '';
  body += '<span class="foot mono">'+(m.edited?'<span class="edited">изм.</span>':'')+esc(fmtTime(m.timestamp))+ticks+'</span>';
  var rx = m.reactions || {};
  var rxKeys = Object.keys(rx);
  if(rxKeys.length){
    body += '<div class="reactions">';
    rxKeys.forEach(function(em){
      var arr = rx[em]||[];
      if(!arr.length) return;
      var mine = arr.indexOf(me.userId)>=0;
      body += '<button class="react '+(mine?'mine':'')+'" data-react="'+m.id+'" data-emoji="'+esc(em)+'">'+em+' <span class="mono">'+arr.length+'</span></button>';
    });
    body += '</div>';
  }
  return '<div class="mrow '+(isMe?'me':'them')+' '+(sameAsNext?'':'gap')+'" data-msg="'+m.id+'"><div class="bubble '+(sameAsNext?'':'last')+'">'+(showAuthor?'<div class="author">'+esc(m.fromName||'')+'</div>':'')+body+'</div></div>';
}

function wireChat(c){
  var box = $('#messages');
  if(box){
    box.addEventListener('scroll', function(){
      var far = box.scrollHeight - box.scrollTop - box.clientHeight > 240;
      var tb = $('#toBottom'); if(tb) tb.classList.toggle('show', far);
    });
  }
  var tb = $('#toBottom'); if(tb) tb.onclick = function(){ box.scrollTo({top:box.scrollHeight, behavior:'smooth'}); };
  var bb = $('#backBtn'); if(bb) bb.onclick = function(){ document.body.classList.remove('show-chat'); };
  var hi = $('#headInfo'); if(hi) hi.onclick = function(){ infoOpen=!infoOpen; renderInfo(); var it=$('#infoToggle'); if(it) it.classList.toggle('on',infoOpen); };
  var it = $('#infoToggle'); if(it) it.onclick = function(){ infoOpen=!infoOpen; renderInfo(); it.classList.toggle('on',infoOpen); };
  var cm = $('#chatMore'); if(cm) cm.onclick = function(e){ e.stopPropagation(); openMenu(cm, chatMenuItems(c)); };
  var up = $('[data-unpin]'); if(up) up.onclick = function(e){ e.stopPropagation(); var pm=chatMsgs(currentRoom).filter(function(m){return m.pinned;}).pop(); if(pm) socket.emit('pin-message',{messageId:pm.id}); };
  var cc = $('#cancelCtx'); if(cc) cc.onclick = function(){ replyTo=null; editMsg=null; rerenderComposer(); };
  var input = $('#input');
  if(input){
    autosize(input);
    input.addEventListener('input', function(){ autosize(input); updateSendIcon(); });
    input.addEventListener('keydown', function(e){
      if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); sendMessage(); }
    });
    setTimeout(function(){input.focus();},50);
  }
  var eb = $('#emojiBtn'); if(eb) eb.onclick = function(e){ e.stopPropagation(); openEmoji(eb); };
  var ab = $('#attachBtn'); if(ab) ab.onclick = function(){ $('#fileInput').click(); };
  var sb = $('#sendBtn'); if(sb) sb.onclick = function(){ sendMessage(); };
}

function autosize(t){ t.style.height='auto'; t.style.height=Math.min(t.scrollHeight,180)+'px'; }
function updateSendIcon(){
  var b = $('#sendBtn'); var v = $('#input'); if(!b||!v) return;
  b.innerHTML = icon((v.value.trim()||editMsg)?'send-horizontal':'mic');
}

async function sendMessage(){
  if(!me||!socket||!socket.connected) return toast('Нет соединения');
  var input = $('#input'); if(!input) return;
  var text = input.value.trim();
  if(!text && !pendingFile) return;
  if(editMsg){
    socket.emit('edit-message',{messageId:editMsg,newText:text});
    editMsg=null; input.value=''; rerenderComposer(); return;
  }
  var filePayload=null;
  if(pendingFile){
    $('#sendBtn').disabled=true;
    try{
      var fd=new FormData(); fd.append('file',pendingFile);
      var up=await fetch('/upload?token='+encodeURIComponent(token),{method:'POST',body:fd}).then(function(r){return r.json();});
      if(up.error) throw new Error(up.error);
      filePayload={url:up.url,name:up.name,size:up.size,type:up.type};
    }catch(e){ $('#sendBtn').disabled=false; return toast('Ошибка: '+e.message); }
    $('#sendBtn').disabled=false;
  }
  socket.emit('message',{to:currentRoom,text:text,file:filePayload,replyTo:replyTo});
  var local={id:'tmp_'+Date.now()+Math.random(),from:me.userId,fromName:me.name,to:currentRoom,text:text,file:filePayload,replyTo:replyTo,timestamp:Date.now(),deliveredTo:[me.userId],readBy:[me.userId],reactions:{},edited:false,deleted:false,pinned:false,_tmp:true};
  allMsgs.push(local);
  appendMessage(local);
  scrollBottom(true);
  renderList();
  input.value=''; autosize(input);
  pendingFile=null; replyTo=null; editMsg=null;
  rerenderComposer();
}

function appendMessage(m){
  var existing=document.querySelector('.mrow[data-msg="'+m.id+'"]');
  if(existing) return;
  var inner = $('#msgsInner'); if(!inner) return;
  var msgs=chatMsgs(currentRoom);
  var idx=msgs.indexOf(m);
  var prev=idx>0?msgs[idx-1]:null, next=idx<msgs.length-1?msgs[idx+1]:null;
  var wrap=document.createElement('div');
  wrap.innerHTML = msgHtml(m,prev,next);
  var day = fmtDate(m.timestamp);
  var lastDay = inner.querySelector('.day:last-child');
  if(!lastDay || lastDay.textContent !== day){
    var sep=document.createElement('div'); sep.className='day'; sep.textContent=day;
    inner.appendChild(sep);
  }
  inner.appendChild(wrap.firstElementChild);
}
function scrollBottom(force){
  var box=$('#messages'); if(!box) return;
  var near=box.scrollHeight-box.scrollTop-box.clientHeight<160;
  if(force||near) box.scrollTop=box.scrollHeight;
}
function rerenderComposer(){
  var c = chatMeta(currentRoom);
  $('#composerWrap').innerHTML = composerHtml(c);
  wireChat(c); refreshIcons();
  var i=$('#input'); if(i){ i.focus(); i.setSelectionRange(i.value.length,i.value.length); }
}

function openChat(id){
  currentRoom=id; delete unread[id]; replyTo=null; editMsg=null; pendingFile=null;
  document.body.classList.add('show-chat');
  renderList(); renderChat(); renderInfo();
  markRead();
}
function markRead(){
  if(!me||!socket||!socket.connected) return;
  var ids=chatMsgs(currentRoom).filter(function(m){ return m.from!==me.userId&&!(m.readBy||[]).includes(me.userId); }).map(function(m){ return m.id; });
  if(ids.length) socket.emit('read',{messageIds:ids});
}

function toast(t){
  var old = document.querySelector('.toast'); if(old) old.remove();
  var d = document.createElement('div'); d.className='toast'; d.textContent=t; document.body.appendChild(d);
  setTimeout(function(){d.remove();},2200);
}

function closeMenu(){ var ov=$('#overlay'); if(ov) ov.innerHTML=''; activeCtx=null; }
function openMenu(anchor, items, dir){
  closeMenu();
  var menu = document.createElement('div'); menu.className='menu';
  menu.innerHTML = items.map(function(it,i){
    return '<button class="menu-item '+(it.danger?'danger':'')+'" data-i="'+i+'">'+icon(it.icon)+esc(it.label)+'</button>';
  }).join('');
  $('#overlay').appendChild(menu); refreshIcons();
  var r = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : {left:anchor.x||0,top:anchor.y||0,right:anchor.x||0,bottom:anchor.y||0};
  var x = r.left||anchor.x||0, y = dir==='up' ? (r.top||anchor.y||0) : (r.bottom||anchor.y||0)+6;
  menu.style.left = Math.min(x, innerWidth-220)+'px';
  menu.style.top = Math.min(y, innerHeight-menu.offsetHeight-10)+'px';
  menu.onclick = function(e){
    var b = e.target.closest('[data-i]');
    if(b){ var it = items[+b.dataset.i]; closeMenu(); if(it && it.action) it.action(); }
  };
  activeCtx={menu:menu};
  setTimeout(function(){
    var handler = function(ev){ if(!menu.contains(ev.target)){ menu.remove(); document.removeEventListener('click',handler); activeCtx=null; } };
    document.addEventListener('click',handler);
  },0);
}
function openEmoji(anchor){
  closeMenu();
  var menu = document.createElement('div'); menu.className='menu emoji-panel';
  menu.innerHTML = '<div class="emoji-title">Эмодзи</div><div class="emoji-grid">'+EMOJI.map(function(e){return '<button data-e="'+e+'">'+e+'</button>';}).join('')+'</div>';
  $('#overlay').appendChild(menu);
  var r = anchor.getBoundingClientRect();
  menu.style.left = Math.max(8,Math.min(r.left, innerWidth-330))+'px';
  menu.style.top = Math.max(8,r.top - 240)+'px';
  menu.onclick = function(e){
    var b=e.target.closest('[data-e]'); if(!b) return;
    var i=$('#input'); if(i){ i.value+=b.dataset.e; i.dispatchEvent(new Event('input')); i.focus(); }
    closeMenu();
  };
  activeCtx={menu:menu};
}

function chatMenuItems(c){
  return [
    {icon:'pin', label:c.pinned?'Открепить чат':'Закрепить чат', action:function(){
      if(c.pinned) pinnedChats=pinnedChats.filter(function(x){return x!==c.id;});
      else pinnedChats.unshift(c.id);
      savePinned(); renderList();
    }},
    {icon:c.muted?'bell':'bell-off', label:c.muted?'Включить уведомления':'Без звука', action:function(){
      socket.emit('mute-chat',{chatId:c.id,muted:!c.muted});
    }},
    {icon:'archive', label:archivedChats.indexOf(c.id)>=0?'Разархивировать':'В архив', action:function(){
      if(archivedChats.indexOf(c.id)>=0) archivedChats=archivedChats.filter(function(x){return x!==c.id;});
      else { archivedChats.push(c.id); if(c.id===currentRoom) openChat('public'); }
      saveArchived(); renderList();
    }},
    {icon:'trash-2', label:'Удалить чат', danger:true, action:function(){
      if(confirm('Удалить чат?')) socket.emit('delete-chat',{chatId:c.id});
    }}
  ];
}

function renderInfo(){
  var el = $('#info');
  var c = chatMeta(currentRoom);
  el.classList.toggle('open', infoOpen && !!c);
  if(!c){ el.innerHTML=''; return; }
  el.innerHTML = '<div class="info-inner"><div class="info-head"><button class="icon-btn" id="infoClose">'+icon('x')+'</button>Информация</div><div class="info-hero">'+avatarHtml(c,'lg')+'<h3>'+esc(c.name)+'</h3><p>'+esc(c.kind==='saved'?'заметки':c.kind==='public'?'все пользователи':c.online?'в сети':'был недавно')+'</p></div><div class="info-actions"><button id="infoMute">'+icon(c.muted?'bell':'bell-off')+(c.muted?'Включить':'Без звука')+'</button></div>'+(c.bio?'<div class="info-sec"><div class="info-row">'+icon('info')+'<div>'+esc(c.bio)+'<small>О себе</small></div></div></div>':'')+(c.username?'<div class="info-sec"><div class="info-row">'+icon('at-sign')+'<div>'+esc(c.username)+'<small>Username</small></div></div></div>':'')+'</div>';
  refreshIcons();
  var ic = $('#infoClose'); if(ic) ic.onclick = function(){ infoOpen=false; renderInfo(); var it=$('#infoToggle'); if(it) it.classList.remove('on'); };
  var im = $('#infoMute'); if(im) im.onclick = function(){ socket.emit('mute-chat',{chatId:currentRoom,muted:!c.muted}); };
}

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
  if(typeof io==='undefined'){ $('#bootHint').textContent='Не удалось загрузить socket.io'; return; }
  socket=io();
  bindSocket();
  $('#bootScreen').style.display='none';
  if(token) socket.emit('auto-login',{token:token});
  else showAuth();
});

function showAuth(){ $('#authScreen').style.display='flex'; $('#app').style.display='none'; }
function showApp(){ $('#authScreen').style.display='none'; $('#app').style.display='flex'; renderAll(); }
function renderAll(){ renderList(); renderChat(); renderInfo(); }

var authMode='login';
$('#tabLogin').onclick=function(){ authMode='login'; $('#tabLogin').classList.add('active'); $('#tabRegister').classList.remove('active'); $('#regNameWrap').style.display='none'; $('#authBtn').textContent='Войти'; };
$('#tabRegister').onclick=function(){ authMode='register'; $('#tabRegister').classList.add('active'); $('#tabLogin').classList.remove('active'); $('#regNameWrap').style.display='block'; $('#authBtn').textContent='Создать аккаунт'; };
$('#authBtn').onclick=function(){
  var u=$('#authUser').value.trim().toLowerCase().replace(/^@/,''), p=$('#authPass').value;
  $('#authErr').textContent='';
  if(authMode==='login') socket.emit('login',{username:u,password:p});
  else socket.emit('register',{name:$('#regName').value.trim(),username:u,password:p});
};
$('#authPass').addEventListener('keydown',function(e){ if(e.key==='Enter') $('#authBtn').click(); });
function bindSocket(){
  socket.on('connect_error',function(){ $('#bootHint').textContent='Сервер недоступен'; });
  socket.on('joined',function(d){
    me=d.user; token=d.token; localStorage.setItem('pulse_token',token);
    mutedChats=me.mutedChats||[]; blockedList=me.blocked||[];
    if(me.settings){ if(me.settings.theme)settings.theme=me.settings.theme; if(me.settings.accent)settings.accent=me.settings.accent; if(me.settings.language){settings.language=me.settings.language;} }
    applyTheme(); showApp();
  });
  socket.on('auth-error',function(d){ $('#authErr').textContent=d.text||'Ошибка'; if(!me) showAuth(); });
  socket.on('history',function(list){ allMsgs=list||[]; renderAll(); });
  socket.on('users',function(list){ users=list||[]; renderList(); });
  socket.on('rooms',function(list){ rooms=list||[]; renderList(); if(currentRoom&&String(currentRoom).indexOf('r_')===0) renderChat(); });
  socket.on('user-updated',function(d){
    var found=false;
    for(var i=0;i<users.length;i++) if(users[i].userId===d.userId){ users[i]=d.user; found=true; }
    if(!found && d.user && d.user.userId!==me.userId) users.push(d.user);
    renderList(); if(currentRoom===d.userId) renderChat();
  });
  socket.on('message',function(m){
    if(m.from===me.userId){
      for(var i=allMsgs.length-1;i>=0;i--){
        var x=allMsgs[i];
        if(x._tmp && x.to===m.to && Math.abs(x.timestamp - m.timestamp) < 10000){ allMsgs.splice(i,1); break; }
      }
      var tmpEl=document.querySelector('.mrow[data-msg^="tmp_"]');
      if(tmpEl) tmpEl.remove();
    }
    var exists = allMsgs.some(function(x){ return x.id === m.id; });
    if(!exists) allMsgs.push(m);
    var key=chatKey(m);
    if(m.from!==me.userId){
      if(key!==currentRoom) unread[key]=(unread[key]||0)+1;
      if(key===currentRoom) socket.emit('read',{messageIds:[m.id]});
      else socket.emit('delivered',{messageIds:[m.id]});
    }
    renderList();
    if(key===currentRoom){ appendMessage(m); scrollBottom(true); }
  });
  socket.on('message-update',function(m){
    for(var i=0;i<allMsgs.length;i++) if(allMsgs[i].id===m.id){ allMsgs[i]=m; break; }
    if(chatKey(m)===currentRoom) renderMessages();
    renderList();
  });
  socket.on('typing',function(d){
    var key=chatKey({to:d.to,from:d.from});
    if(key!==currentRoom) return;
    var tr = $('#typingRow');
    if(tr) tr.innerHTML = '<div class="typing-row" style="color:var(--primary)">'+esc(d.fromName)+' печатает…</div>';
    clearTimeout(typingTimers[d.from]);
    typingTimers[d.from]=setTimeout(function(){ var tr2=$('#typingRow'); if(tr2) tr2.innerHTML=''; },3000);
  });
  socket.on('error-msg',function(d){ toast(d.text); });
  socket.on('toast-msg',function(d){ toast(d.text); });
  socket.on('room-created',function(r){ if(!rooms.find(function(x){return x.id===r.id;})) rooms.push(r); renderList(); openChat(r.id); });
  socket.on('invited',function(d){ toast('Вас пригласили: '+(d.names||[]).join(', ')); });
  socket.on('contact-removed',function(d){ users=users.filter(function(u){return u.userId!==d.userId;}); renderList(); });
  socket.on('invite-created',function(d){ var link=location.origin+d.link; navigator.clipboard?.writeText(link); toast('Ссылка скопирована'); });
  socket.on('invite-error',function(d){ toast(d.text); });
  socket.on('invite-redeemed',function(d){ toast(d.alreadyMember?'Вы уже участник':'Вы присоединились!'); });
  socket.on('mutes-updated',function(d){ mutedChats=d.mutedChats||[]; renderList(); });
  socket.on('blocked-updated',function(d){ blockedList=d.blocked||[]; });
  socket.on('chat-deleted',function(d){ if(currentRoom===d.chatId) openChat('public'); });
  socket.on('password-changed',function(){ toast('Пароль изменён'); $('#pwdModal').classList.remove('show'); });
  socket.on('profile-error',function(d){ toast(d.text); });
  socket.on('stories',function(list){ stories=list||[]; });
  socket.on('story-new',function(s){ stories.push(s); });
}

// ══════ ДЕЛЕГИРОВАНИЕ СОБЫТИЙ (исправляет кнопки папок) ══════
document.addEventListener('click', function(e){
  // Папки (rail и tabs) — делегирование
  var f = e.target.closest('[data-folder]');
  if(f){ chatFilter=f.dataset.folder; renderList(); return; }
  // Клик по чату
  var ch = e.target.closest('[data-chat]');
  if(ch && !e.target.closest('.menu')){ openChat(ch.dataset.chat); return; }
  // Переход к сообщению
  var j = e.target.closest('[data-jump]');
  if(j){
    var row = document.querySelector('[data-msg="'+j.dataset.jump+'"]');
    if(row){ row.scrollIntoView({block:'center',behavior:'smooth'}); row.classList.add('flash'); setTimeout(function(){row.classList.remove('flash');},1000); }
    return;
  }
  // Реакции
  var r = e.target.closest('[data-react]');
  if(r){ socket.emit('react-message',{messageId:r.dataset.react,emoji:r.dataset.emoji}); return; }
  // Воспроизведение голосового
  var p = e.target.closest('[data-play]');
  if(p){ toast('Голосовые в разработке'); return; }
  // Просмотр фото
  var ph = e.target.closest('[data-photo]');
  if(ph && ph.tagName==='IMG'){
    var lb = document.createElement('div'); lb.className='lightbox';
    lb.innerHTML = '<img src="'+ph.src+'"><button class="icon-btn" style="position:absolute;top:16px;right:16px;color:#fff" onclick="this.parentElement.remove()">'+icon('x')+'</button>';
    document.body.appendChild(lb); lb.onclick=function(ev){ if(ev.target===lb) lb.remove(); };
    refreshIcons(); return;
  }
  // Открепить сообщение
  if(e.target.closest('[data-unpin]')){ e.stopPropagation(); var pm=chatMsgs(currentRoom).filter(function(m){return m.pinned;}).pop(); if(pm) socket.emit('pin-message',{messageId:pm.id}); return; }
  // Закрытие модалок
  if(e.target.closest('[data-close]')){ e.target.closest('.overlay-modal').classList.remove('show'); return; }
  // Закрытие меню при клике вне
  if(activeCtx && !e.target.closest('.menu') && !e.target.closest('.emoji-panel')){ closeMenu(); }
});

// Контекстное меню (ПКМ)
document.addEventListener('contextmenu', function(e){
  var row = e.target.closest('[data-msg]');
  if(row){
    e.preventDefault();
    var m = allMsgs.find(function(x){return x.id===row.dataset.msg;});
    if(!m) return;
    openMenu({x:e.clientX,y:e.clientY}, [
      {icon:'reply',label:'Ответить',action:function(){ replyTo=m.id; editMsg=null; rerenderComposer(); }},
      {icon:'copy',label:'Копировать',action:function(){ navigator.clipboard?.writeText(m.text||''); toast('Скопировано'); }},
      {icon:'pin',label:m.pinned?'Открепить':'Закрепить',action:function(){ socket.emit('pin-message',{messageId:m.id}); }},
      m.from===me.userId?{icon:'pencil',label:'Редактировать',action:function(){ editMsg=m.id; replyTo=null; var i=$('#input'); if(i){i.value=m.text||'';autosize(i);rerenderComposer();}}}:null,
      m.from===me.userId?{icon:'trash-2',label:'Удалить',danger:true,action:function(){ if(confirm('Удалить?')) socket.emit('delete-message',{messageId:m.id}); }}:null
    ].filter(Boolean));
  }
});

// Горячие клавиши
document.addEventListener('keydown', function(e){
  if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k'){ e.preventDefault(); $('#search').focus(); }
  if(e.key==='Escape'){
    if(activeCtx) return closeMenu();
    if(replyTo||editMsg){ replyTo=null; editMsg=null; rerenderComposer(); return; }
    if(infoOpen){ infoOpen=false; renderInfo(); var it=$('#infoToggle'); if(it) it.classList.remove('on'); return; }
    var modals = $$('.overlay-modal.show');
    for(var i=0;i<modals.length;i++) modals[i].classList.remove('show');
  }
});

// Поиск
$('#search').addEventListener('input', function(e){ searchQuery=e.target.value; renderList(); });

// ══════ КНОПКА FAB — открывает модалку создания группы ══════
$('#fab').onclick = function(){
  $('#crName').value=''; $('#crDesc').value=''; $('#crInvite').value='';
  $('#createModal').classList.add('show');
};
var crType='group';
$('#crGroup').onclick=function(){ crType='group'; $('#crGroup').classList.add('on'); $('#crChannel').classList.remove('on'); };
$('#crChannel').onclick=function(){ crType='channel'; $('#crChannel').classList.add('on'); $('#crGroup').classList.remove('on'); };
$('#crCreate').onclick=function(){
  var name=$('#crName').value.trim(); if(!name) return toast('Введите название');
  var invites=$('#crInvite').value.split(',').map(function(s){return s.trim().replace(/^@/,'');}).filter(Boolean);
  socket.emit('create-room',{name:name,type:crType,description:$('#crDesc').value.trim(),inviteUsernames:invites});
  $('#createModal').classList.remove('show');
};

// ══════ КНОПКА НАСТРОЕК — открывает модалку ══════
$('#settingsRailBtn').onclick = function(){
  // Обновляем состояние сегментов
  $('#setLight').classList.toggle('on',settings.theme==='light');
  $('#setDark').classList.toggle('on',settings.theme==='dark');
  $('#setRu').classList.toggle('on',settings.language==='ru');
  $('#setEn').classList.toggle('on',settings.language==='en');
  // Рисуем свотчи акцентов
  var ACCENTS=['#5C7CFF','#8774E1','#FF5B4A','#4ADE80','#FFB86B','#06B6D4'];
  var p=$('#accentPicker'); p.innerHTML='';
  ACCENTS.forEach(function(c){
    var s=document.createElement('div'); s.className='swatch'+(c===settings.accent?' on':''); s.style.background=c;
    s.onclick=function(){ settings.accent=c; applyTheme(); saveSettings(); updateSwatches(); };
    p.appendChild(s);
  });
  $('#settingsModal').classList.add('show');
};
function updateSwatches(){
  var ACCENTS=['#5C7CFF','#8774E1','#FF5B4A','#4ADE80','#FFB86B','#06B6D4'];
  $$('#accentPicker .swatch').forEach(function(s,i){ s.classList.toggle('on',ACCENTS[i]===settings.accent); });
}
$('#setLight').onclick=function(){ settings.theme='light'; applyTheme(); saveSettings(); $('#setLight').classList.add('on'); $('#setDark').classList.remove('on'); };
$('#setDark').onclick=function(){ settings.theme='dark'; applyTheme(); saveSettings(); $('#setDark').classList.add('on'); $('#setLight').classList.remove('on'); };
$('#setRu').onclick=function(){ settings.language='ru'; saveSettings(); $('#setRu').classList.add('on'); $('#setEn').classList.remove('on'); };
$('#setEn').onclick=function(){ settings.language='en'; saveSettings(); $('#setEn').classList.add('on'); $('#setRu').classList.remove('on'); };
$('#pwdBtn').onclick=function(){ $('#settingsModal').classList.remove('show'); $('#pwdModal').classList.add('show'); };
$('#pwdGo').onclick=function(){ socket.emit('change-password',{oldPassword:$('#pwdOld').value,newPassword:$('#pwdNew').value}); $('#pwdOld').value=''; $('#pwdNew').value=''; };
$('#pushBtn').onclick=function(){ toast('Push-уведомления: '+(pushEnabled?'вкл':'выкл')); };
$('#statsBtn').onclick=function(){
  fetch('/stats').then(function(r){return r.json();}).then(function(s){
    $('#statsBody').innerHTML='Пользователей: <b>'+s.totalUsers+'</b><br>Онлайн: <b>'+s.online+'</b><br>Сообщений: <b>'+s.totalMessages+'</b><br>Комнат: <b>'+s.totalRooms+'</b>';
    $('#settingsModal').classList.remove('show'); $('#statsModal').classList.add('show');
  }).catch(function(){ toast('Ошибка загрузки'); });
};
$('#logoutBtn').onclick=function(){ if(confirm('Выйти из аккаунта?')){ localStorage.removeItem('pulse_token'); location.reload(); } };

// Тема в rail
$('#themeBtn').onclick = function(){ settings.theme=settings.theme==='dark'?'light':'dark'; applyTheme(); saveSettings(); };
$('#mobileTheme').onclick = function(){ settings.theme=settings.theme==='dark'?'light':'dark'; applyTheme(); saveSettings(); };

// Загрузка файла
$('#fileInput').addEventListener('change',function(){
  var f=this.files&&this.files[0]; this.value='';
  if(!f) return;
  if(f.size>10*1024*1024) return toast('Максимум 10 МБ');
  pendingFile=f;
  toast('Файл прикреплён: '+f.name);
  updateSendIcon();
  var input=$('#input'); if(input) input.focus();
});

// Поиск сообщений
$('#searchMsgBtn')?.addEventListener('click', function(){
  var q = prompt('Поиск сообщений:');
  if(q && q.trim().length>=2) socket.emit('search-messages',{query:q.trim()});
});

// Мобильная кнопка темы
var mq = matchMedia('(max-width:860px)');
var syncMobile = function(){ var b=$('#mobileTheme'); if(b) b.style.display = mq.matches?'flex':'none'; };
mq.addEventListener('change', syncMobile); syncMobile();

// Инициализация
try{ var s=JSON.parse(localStorage.getItem('pulse_settings')||'{}'); if(s.theme)settings.theme=s.theme; if(s.accent)settings.accent=s.accent; if(s.language)settings.language=s.language; }catch(e){}
applyTheme();
refreshIcons();
