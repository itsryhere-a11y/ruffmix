const $=s=>document.querySelector(s), au=new Audio(), player=$('#player');
let d={videos:[],songs:[],albums:[],plays:{},likes:[]}, cur=null, queue=[], open=null, notes=[], shuf=false, rep=0, ab=[], heard=0, last=0, counted=false, pub=false, toastT, sleepT, sleepM=0;
let sortBy='', hover=0, raf, saved=0, sel=0, tagN=0, drag=null;
const P={pip:'M3 5h18v14H3zM12 12h6v4h-6z',wide:'M2 7h20v10H2zM7 10l-2 2 2 2M17 10l2 2-2 2',full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',shrink:'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',people:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6',up:'M6 14l6-6 6 6',x:'M7 7l10 10M17 7L7 17',soon:'M5 6l10 6-10 6zM19 6v12',addq:'M4 7h12M4 12h12M4 17h7M18 14v6M15 17h6',link:'M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3A4 4 0 0011 18.700l1-1',dl:'M12 4v11M7 11l5 5 5-5M5 20h14',edit:'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',image:'M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15 8.500h.01',lock:'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3',globe:'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',album:'M4 8h16v12H4zM6 5h12M8 2.500h8',trash:'M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13',chat:'M4 5h16v11H10l-5 4v-4H4z',back:'M12 4.5a8 8 0 11-8 8M14.800 1.800 12 4.500l2.800 2.700',fwd:'M12 4.500a8 8 0 108 8M9.200 1.800 12 4.500 9.200 7.200',play:'M8 5.500c0-1.200 1.300-1.900 2.300-1.300l10 6.500c.9.600.9 2 0 2.600l-10 6.500c-1 .6-2.300-.1-2.300-1.300z',pause:'M7 4h2a1.500 1.500 0 011.500 1.500v13A1.500 1.500 0 019 20H7a1.500 1.500 0 01-1.500-1.500v-13A1.500 1.500 0 017 4zM15 4h2a1.500 1.500 0 011.500 1.500v13A1.500 1.500 0 0117 20h-2a1.500 1.500 0 01-1.500-1.500v-13A1.500 1.500 0 0115 4z',prev:'M21 6.800c0-1-1.100-1.500-1.900-1L12 10.600V6.800c0-1-1.100-1.500-1.900-1L2.700 11c-.7.500-.7 1.500 0 2l7.400 5.200c.8.500 1.900 0 1.900-1v-3.800l7.100 4.800c.8.500 1.900 0 1.900-1z',next:'M3 6.800c0-1 1.100-1.500 1.900-1l7.100 4.800V6.800c0-1 1.100-1.500 1.900-1l7.400 5.200c.7.500.7 1.500 0 2l-7.400 5.200c-.8.500-1.9 0-1.900-1v-3.800l-7.100 4.800c-.8.500-1.9 0-1.900-1z',shuf:'M3 7h3.500c5 0 6 10 11 10H21M3 17h3.500c5 0 6-10 11-10H21M18 4l3 3-3 3M18 14l3 3-3 3',rep:'M4 12v-2a4 4 0 014-4h12M17 3l3 3-3 3M20 12v2a4 4 0 01-4 4H4M7 21l-3-3 3-3',list:'M4 6h16v2H4zM4 11h16v2H4zM4 16h10v2H4z',vol:'M11 5.300c0-.9-1-1.3-1.700-.7L5.600 8H4a2 2 0 00-2 2v4a2 2 0 002 2h1.600l3.700 3.400c.7.600 1.700.2 1.700-.7zM14.300 8.700a1 1 0 011.400 0 4.700 4.700 0 010 6.600 1 1 0 01-1.400-1.400 2.700 2.700 0 000-3.8 1 1 0 010-1.4zM17.100 5.900a1 1 0 011.400 0 8.600 8.600 0 010 12.200 1 1 0 01-1.4-1.4 6.600 6.600 0 000-9.4 1 1 0 010-1.4z',mute:'M11 5.300c0-.9-1-1.3-1.700-.7L5.600 8H4a2 2 0 00-2 2v4a2 2 0 002 2h1.600l3.700 3.400c.7.600 1.700.2 1.700-.7zM15.800 8.800 18 11l2.200-2.200 1 1L19 12l2.200 2.200-1 1L18 13l-2.200 2.200-1-1L17 12l-2.200-2.200z',down:'M7 9l5 5 5-5 2 2-7 7-7-7z',heart:'M12 21C-6 9 6-2 12 6c6-8 18 3 0 15z',more:'M6 10a2 2 0 100 4 2 2 0 000-4zM12 10a2 2 0 100 4 2 2 0 000-4zM18 10a2 2 0 100 4 2 2 0 000-4z'};
const icon=k=>{const ten=k=='back'||k=='fwd',line=ten||'people up x shuf rep soon addq link dl edit image lock globe album trash chat pip wide full shrink'.split(' ').includes(k);return`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"${line?' style="fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round"':''}/>${ten?'<text x="12" y="15.300" text-anchor="middle" font-size="7.500" font-weight="700">10</text>':''}</svg>`};
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`), fmt=s=>`${s/60|0}:${String(s%60|0).padStart(2,'0')}`;
const say=t=>{const m=$('#msg');m.textContent=t;m.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>m.classList.remove('show'),3500)};
const by=o=>[o.user,...o.collabs||[]],names=o=>by(o).map(u=>`<a href="#u=${esc(u)}">${esc(u)}</a>`).join(', '),drafts={};
const unread=()=>(d.inbox?.collabs||[]).filter(c=>c.to==d.me&&c.status=='pending').length+(d.inbox?.msgs||[]).filter(m=>m.from!=d.me&&m.at>(+localStorage.seen||0)).length;
function tabs(){const v=view(),n=unread();$('#tabs').innerHTML=['discover','trending','videos','history',...d.me?['mine','liked','following','inbox']:[]].map(x=>`<a href="#${x}" class="${x==v?'on':''}">${x=='mine'?'My work':x[0].toUpperCase()+x.slice(1)}${x=='inbox'&&n?`<i>${n}</i>`:''}</a>`).join('')}
function comment(c,a=''){return`<div class="cm"><b>${esc(c.user)}</b><button ${a}data-t="${+c.t}">at ${fmt(c.t)}</button><p>${esc(c.text)}</p></div>`}
const plays=id=>+d.plays[id]||0, count=c=>`${c.toLocaleString()} stream${c==1?'':'s'}`;
const coverOf=o=>o.cover||d.albums.find(a=>a.id==o.album)?.cover||'';
const art=(o)=>{const c=coverOf(o);const h=[...o.id].reduce((h,c)=>(h*31+c.charCodeAt(0))%9973,7);return`--x:${h%100}%;--y:${h*7%100}%;${c?`background-image:url('${esc(c)}')`:''}`};
const recent=()=>{try{return JSON.parse(localStorage.recent||'[]')}catch{return[]}};
const move=fn=>fn();
async function api(a,body={}){const r=await fetch('/api/app',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a,...body})});const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'Server error. Check your Redis and Blob setup.');return j}
const view=()=>location.hash.slice(1)||'discover', album=()=>d.albums.find(a=>'album='+a.id==view());
function shown(){
  const v=view(),q=query(),sort=sortBy;let s=[...d.songs].sort((a,b)=>b.at-a.at);
  if(q)s=s.filter(x=>(x.title+' '+by(x).join(' ')+' '+(d.albums.find(a=>a.id==x.album)?.title||'')).toLowerCase().includes(q));
  else if(v=='trending')s=s.filter(x=>x.pub).sort((a,b)=>plays(b.id)-plays(a.id));
  else if(v=='mine')s=s.filter(x=>x.user==d.me);
  else if(v=='liked')s=s.filter(x=>d.likes.includes(x.id));
  else if(v=='following')s=s.filter(x=>d.follows?.includes(x.user));
  else if(v=='history')s=recent().map(i=>s.find(x=>x.id==i)).filter(Boolean);
  else if(v.startsWith('u='))s=s.filter(x=>by(x).includes(v.slice(2))).sort((a,b)=>plays(b.id)-plays(a.id));
  else if(v.startsWith('album='))s=s.filter(x=>x.album==v.slice(6)).reverse();
  else if(v.startsWith('song='))s=s.filter(x=>x.id==v.slice(5).split('@')[0]);
  else s=s.filter(x=>x.pub);
  if(sort=='plays')s.sort((a,b)=>plays(b.id)-plays(a.id));
  if(sort=='long')s.sort((a,b)=>b.dur-a.dur);
  if(sort=='title')s.sort((a,b)=>a.title.localeCompare(b.title));
  return s;
}
function panel(s){
  const b=(a,i,t,c='')=>`<button class="${c}" data-a="${a}">${icon(i)}<span>${t}</span></button>`;
  return`<div class="panel" data-id="${s.id}"><div class="group">${b('soon','soon','Play next')}${b('later','addq','Add to queue')}${b('share','link','Copy link')}${d.me&&!by(s).includes(d.me)?b('collab','people','Request collab'):''}<a href="${esc(s.url)}?download=1">${icon('dl')}<span>Download</span></a></div>${s.user==d.me?`<div class="group">${b('rename','edit','Rename')}${b('scover','image','Cover art')}${b('move','album','Album: '+esc(d.albums.find(x=>x.id==s.album)?.title||'none'))}${b('vis',s.pub?'lock':'globe',s.pub?'Make private':'Make public')}${b('drop','trash','Delete','danger')}</div>`:''}<div class="group">${notes.map(c=>comment(c,'data-a="jump" ')).join('')}</div></div>`;
}
let disco='all',expand=false;
const query=()=>$('#q').value.trim().replace(/^@/,'').toLowerCase();
const row=(s,i)=>`<div class="row ${cur?.id==s.id?'playing':''}" style="--n:${Math.min(i,14)}" data-id="${s.id}"><button class="art" style="${art(s)}" data-a="play" aria-label="Play ${esc(s.title)}">${icon('play')}</button><div><button class="title" data-a="open">${esc(s.title)}</button><small><span>${names(s)}</span><span data-n="${s.id}">${count(plays(s.id))}</span>${s.pub?'':'<span>Private</span>'}</small></div><time>${fmt(s.dur)}</time>${d.me?`<button class="ic like ${d.likes.includes(s.id)?'liked':''}" data-a="like" aria-label="Like">${icon('heart')}</button>`:'<span></span>'}<button class="ic" data-a="open" aria-label="More">${icon('more')}</button></div>${open==s.id?panel(s):''}`;
const avatar=u=>{const p=d.profiles?.[u]?.avatar;return`<div class="avatar"${p?` style="background-image:url('${esc(p)}')"`:''}>${p?'':esc((u[0]||'?').toUpperCase())}</div>`};
const card=(href,o,title,sub)=>`<a href="#${href}"><div class="cover" style="${art(o)}"></div><b>${esc(title)}</b><small>${sub}</small></a>`;
const many=(n,w)=>`${n.toLocaleString()} ${w}${n==1?'':'s'}`;
function results(q,list){
  const videos=d.videos.filter(x=>by(x).concat(x.title).join(' ').toLowerCase().includes(q));
  const people=[...new Set([...d.songs,...d.albums,...d.videos].map(x=>x.user).concat(Object.keys(d.profiles||{})))].filter(u=>u.includes(q));
  const albums=d.albums.filter(a=>(a.title+' '+a.user).toLowerCase().includes(q));
  const sec=(t,n,h)=>n?`<h2>${t}</h2>${h}`:'';
  return sec('Artists',people.length,`<div class="shelf">${people.map(u=>`<a href="#u=${esc(u)}">${avatar(u)}<b>${esc(u)}</b><small>Artist</small></a>`).join('')}</div>`)
    +sec('Albums',albums.length,`<div class="shelf">${albums.map(a=>card('album='+a.id,a,a.title,''+esc(a.user))).join('')}</div>`)
    +sec('Videos',videos.length,grid(videos))
    +sec('Songs',list.length,`<div class="list">${list.map(row).join('')}</div>`)
    ||`<div class="empty"><p>No songs, albums or artists match “${esc($('#q').value)}”.</p></div>`;
}
function artist(u,list){
  const p=d.profiles?.[u]||{},me=u==d.me,songs=d.songs.filter(s=>by(s).includes(u)),albums=d.albums.filter(a=>by(a).includes(u)),videos=d.videos.filter(x=>by(x).includes(u));
  if(!me&&!videos.length&&!songs.length&&!albums.length&&!p.bio&&!p.avatar)return'<div class="empty"><p>This artist wasn’t found or has nothing public yet.</p></div>';
  const fans=+d.followers?.[u]||0,year=t=>t?new Date(t).getFullYear()+', ':'';
  const releases=[...albums.map(a=>{const l=songs.filter(s=>s.album==a.id),at=Math.max(0,...l.map(s=>s.at));return{k:'album',at,html:card('album='+a.id,a,a.title,year(at)+'Album')}}),
    ...songs.filter(s=>!albums.some(a=>a.id==s.album)).map(s=>({k:'single',at:s.at,html:card('song='+s.id,s,s.title,year(s.at)+'Single')}))].sort((a,b)=>b.at-a.at);
  const shownReleases=releases.filter(r=>disco=='all'||r.k==disco);
  const btn=(a,t,c='')=>`<button class="${c}" data-a="${a}">${t}</button>`;
  return`<header class="banner"${p.banner?` style="background-image:linear-gradient(#0003,#000d),url('${esc(p.banner)}')"`:''}>${avatar(u)}<div><h1>${esc(u)}</h1><p class="sub">${many(fans,'follower')}</p></div></header>
  <div class="bar">${list.length?btn('all','Play','solid')+btn('mix','Shuffle'):''}${d.me&&!me&&p.dm?btn('msg','Message'):''}${d.me&&!me?btn('follow',d.follows?.includes(u)?'Following':'Follow'):''}${me?btn('bio','Edit bio')+btn('avatar','Change photo')+btn('banner','Change header')+btn('dm',p.dm?'Turn messages off':'Allow messages')+btn('uname','Change username')+btn('pass','Change password'):''}</div>
  ${list.length?`<h2>${sortBy?'Songs':'Popular'}</h2><div class="list">${(expand?list:list.slice(0,5)).map(row).join('')}</div>${list.length>5?btn('expand',expand?'Show fewer':`Show all ${list.length} songs`,'more'):''}`:''}
  ${videos.length||me?`<h2>Videos</h2>${me?`<div class="bar">${btn('upv','Upload video')}</div>`:''}${videos.length?grid(videos):''}`:''}
  ${releases.length?`<h2>Discography</h2><div class="bar chips">${[['all','All'],['album','Albums'],['single','Singles']].map(([v,t])=>`<button class="${disco==v?'on':''}" data-a="disco" data-v="${v}">${t}</button>`).join('')}</div><div class="discog">${shownReleases.map(r=>r.html).join('')||'<p>Nothing here yet.</p>'}</div>`:''}
  <h2>About</h2><div class="about"><p>${esc(p.bio)||(me?'Add a bio so listeners can get to know you.':'No bio yet.')}</p><small>${many(songs.length,'song')}, ${many(albums.length,'album')}</small></div>`;
}
function render(enter){draw_(enter);placePanel()}
function draw_(enter){
  const moved=view().startsWith('u=')&&d.aliases?.[view().slice(2)];if(moved)history.replaceState(null,'','#u='+moved);
  const prof=$('#prof');prof.hidden=!d.me;if(d.me){prof.href='#u='+d.me;prof.className=view()=='u='+d.me&&!query()?'on':'';const html=avatar(d.me)+'<span>Profile</span>';if(prof.innerHTML!=html)prof.innerHTML=html}
  const v=view(),q=query(),a=q?null:album(),own=a&&a.user==d.me,list=shown();
  const who=q?'':v=='mine'?d.me:v.startsWith('u=')?v.slice(2):'';
  const shelf=who?d.albums.filter(x=>x.user==who):v=='discover'&&!q?d.albums:[];
  const title=q?'Search':a?a.title:v.startsWith('album=')?'Album not found':v.startsWith('song=')?(list[0]?.title||'Song not found'):v.startsWith('u=')?''+v.slice(2):{mine:'My work',liked:'Liked',following:'Following',trending:'Trending',history:'History'}[v]||'Discover';
  if(v=='inbox')localStorage.seen=Date.now();tabs();
  $('#me').innerHTML=d.me?`<a href="#u=${d.me}">${d.me}</a><button data-a="logout">Log out</button>`:'<button class="solid" data-a="signin">Log in</button>';
  if(d.me)$('#signin').close();
  if(v.startsWith('song=')&&d.videos.some(x=>x.id==v.slice(5).split('@')[0])){history.replaceState(null,'','#video='+v.slice(5).split('@')[0]);return draw_(enter)}
  const watching=!q&&v.startsWith('video=');$('#watch').hidden=!watching;$('main').hidden=watching;document.body.classList.toggle('watching',watching);
  if(watching)return drawWatch(v.slice(6));closeVideo();
  const main=$('main');main.className=enter?'enter':'';
  if(!q&&v=='inbox'){main.innerHTML=inboxHTML();return}
  if(!q&&v=='videos'){main.innerHTML=videosHTML();return}
  if(q||v.startsWith('u=')){main.innerHTML=q?results(q,list):artist(v.slice(2),list);return}
  main.innerHTML=(a?`<div class="cover hero" style="${art(a)}"></div>`:'')+`<h1 aria-label="${esc(title)}"><span aria-hidden="true">${split(title)}</span></h1>${v=='mine'&&!q?`<p class="sub">${list.length} track${list.length==1?'':'s'}, ${count(list.reduce((t,s)=>t+plays(s.id),0))}</p>`:a?`<p class="sub">${names(a)}</p>`:''}
  <div class="bar">${list.length?'<button class="solid" data-a="all">Play all</button><button data-a="mix">Shuffle play</button>':''}${d.me&&!q&&v.startsWith('u=')&&who!=d.me?`<button data-a="follow">${d.follows?.includes(who)?'Following':'Follow'}</button>`:''}${d.me&&!q&&(v=='mine'||own)?`<button data-a="up">Upload songs</button>${v=='mine'?'<button data-a="upv">Upload video</button>':''}<button data-a="new">New album</button><button data-a="pubt">${pub?'Make private':'Make public'}</button>`:''}${a&&d.me&&!by(a).includes(d.me)?'<button data-a="acollab">Request collab</button>':''}${own?'<button data-a="cover">Cover art</button><button data-a="arename">Rename album</button><button data-a="adrop">Delete album</button>':''}</div>`
  +(shelf.length?`<div class="shelf">${shelf.map(x=>`<a href="#album=${x.id}"><div class="cover" style="${art(x)}"></div><b>${esc(x.title)}</b><small>${esc(x.user)}</small></a>`).join('')}</div>`:'')
  +(v=='liked'&&d.videos.some(x=>d.likes.includes(x.id))?`<h2>Videos</h2>${grid(d.videos.filter(x=>d.likes.includes(x.id)))}<h2>Songs</h2>`:'')
  +`<div class="list">${list.map(row).join('')||`<div class="empty"><p>${q?'No matches. Try another title or artist.':v=='mine'?'Upload your first song, or drop files anywhere on this page.':'Nothing here yet.'}</p>${d.me?'':'<button class="solid" data-a="signin">Log in to upload</button>'}</div>`}</div>`
  +(v=='mine'&&!q&&d.videos.some(x=>x.user==d.me)?`<h2>Videos</h2>${grid(d.videos.filter(x=>x.user==d.me))}`:'');
}
function drawQueue(){$('#queue').innerHTML=`<button data-a="queue">Close</button><h2>Up next</h2>`+(queue.map((s,i)=>`<div><button class="${s==cur?'on':''}" data-a="qplay" data-n="${i}">${esc(s.title)}</button><button data-a="qrm" data-n="${i}" aria-label="Remove">${icon('x')}</button></div>`).join('')||'<p>Your queue is empty.</p>');const nx=queue[queue.indexOf(cur)+1];$('#upnext').textContent=shuf?'Shuffle is on':nx?'Up next: '+nx.title:''}
const load=async()=>{d=await api('feed');d.videos=d.songs.filter(x=>x.video).sort((a,b)=>b.at-a.at);d.songs=d.songs.filter(x=>!x.video);for(const q of new Set([...queue,cur])){const n=q&&d.songs.find(x=>x.id==q.id);if(n)Object.assign(q,{collabs:undefined},n)}if(cur){$('#now').textContent=cur.title;$('#by').textContent=by(cur).join(', ');$('#disc').style.cssText=art(cur);drawQueue()}render()};
function draw(){
  const c=$('#wave'),x=c.getContext('2d'),len=au.duration||cur?.dur||0,now=drag??au.currentTime,f=len?now/len:0,r=devicePixelRatio;
  const W=Math.round(c.clientWidth*r),H=Math.round(40*r);
  if(c.width!=W||c.height!=H){c.width=W;c.height=H}else x.clearRect(0,0,W,H);
  const raw=cur?.peaks.length?cur.peaks:Array(100).fill(0),n=raw.length;
  const p=raw.map((v,i)=>((raw[i-1]??v)+2*v+(raw[i+1]??v))/4),top=Math.max(...p,.01);
  const y=i=>Math.max(1.5*r,p[i]/top*(H/2-4*r)),X=i=>i/(n-1)*W,wave=new Path2D();
  const side=(s,a,b,d)=>{for(let i=a;i!=b;i+=d)wave.quadraticCurveTo(X(i),H/2-s*y(i),(X(i)+X(i+d))/2,H/2-s*(y(i)+y(i+d))/2);wave.lineTo(X(b),H/2-s*y(b))};
  wave.moveTo(0,H/2-y(0));side(1,0,n-1,1);wave.lineTo(W,H/2+y(n-1));side(-1,n-1,0,-1);
  const fill=(to,color)=>{x.save();x.beginPath();x.rect(0,0,to*W,H);x.clip();x.fillStyle=color;x.fill(wave);x.restore()};
  fill(1,'#ffffff2b');if(hover>f)fill(hover,'#ffffff59');fill(f,'#f5f5f3');
  x.fillStyle='#fff';if(len)ab.forEach(t=>x.fillRect(t/len*W,0,2*r,H));
  $('#pos').value=f*1000;$('#t0').textContent=fmt(now);$('#t1').textContent=fmt(len);
}
const reset=()=>{heard=0;last=0;counted=false};
function play(s,list,at){
  if(!s)return;if(list)queue=[...list];cur=s;ab=[];$('#ab').className='';reset();au.src=s.url;if(at==null)au.play().catch(()=>say('Press play to start'));else au.currentTime=at;
  type($('#now'),s.title);$('#by').textContent=by(s).join(', ');$('#disc').style.cssText=art(s);
  try{localStorage.recent=JSON.stringify([s.id,...recent().filter(i=>i!=s.id)].slice(0,30))}catch{}
  document.querySelectorAll('.row').forEach(r=>r.classList.toggle('playing',r.dataset.id==s.id));drawQueue();
  if('mediaSession'in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:s.title,artist:s.user,artwork:coverOf(s)?[{src:coverOf(s)}]:[]});
}
function skip(k){let i=queue.indexOf(cur)+k;if(shuf&&queue.length>1)do i=Math.random()*queue.length|0;while(queue[i]==cur);play(queue[(i+queue.length)%queue.length])}
const toggle=()=>cur?au.paused?au.play():au.pause():play(shown()[0],shown());
const stop=()=>{localStorage.removeItem('last');au.pause();au.removeAttribute('src');cur=null;$('#now').textContent='Nothing playing';$('#by').textContent='';$('#live').textContent='';$('#upnext').textContent='';$('#disc').style.cssText='';player.style.setProperty('--art','none');marks=[];drawQueue();draw()};
const E='cubic-bezier(.22,1,.36,1)';
const grow=(el,on)=>{if(!el||still.matches)return;const f=[{opacity:0,scale:.95},{opacity:1,scale:1}];return el.animate(on?f:f.reverse(),{duration:on?220:140,easing:E,fill:on?'none':'forwards'}).finished};
let morphing=false;
const full=on=>{
  if(morphing||on==player.classList.contains('full'))return;
  if(popupOpen())dockOpts(false);
  const disc=$('#disc'),set=v=>{player.classList.toggle('full',v);draw()};
  if(still.matches)return set(on);
  if(!on)set(false);
  const m=player.getBoundingClientRect(),a=disc.getBoundingClientRect();
  set(true);
  const f=player.getBoundingClientRect(),b=disc.getBoundingClientRect(),o={duration:on?560:440,easing:'cubic-bezier(.32,.72,0,1)',fill:'both'};
  const run=(el,from,to,extra)=>el.animate(on?[from,to]:[to,from],{...o,...extra});
  const fade=(el,extra)=>el.animate(on?[{opacity:0},{opacity:0,offset:.15},{opacity:1}]:[{opacity:1},{opacity:0,offset:.45},{opacity:0}],{...o,...extra});
  const all=[
    run(player,{clipPath:`inset(${m.top-f.top}px ${f.right-m.right}px ${f.bottom-m.bottom}px ${m.left-f.left}px round 30px)`,backgroundColor:'#1c1c1e'},{clipPath:'inset(0px 0px 0px 0px round 0px)',backgroundColor:'#080808'}),
    run(disc,{translate:`${a.x+a.width/2-b.x-b.width/2}px ${a.y+a.height/2-b.y-b.height/2}px`,scale:a.width/b.width},{translate:'0px 0px',scale:1}),
    fade(player,{pseudoElement:'::before'}),
    ...[...player.children].filter(e=>e!=disc).map(e=>fade(e))];
  morphing=true;
  all[0].onfinish=()=>{all.forEach(x=>x.cancel());morphing=false;if(!on){set(false);[...player.children].filter(e=>e!=disc).forEach(e=>e.animate([{opacity:0},{opacity:1}],220))}};
};
const comments=async()=>{notes=[];render();grow($('.panel'),true);const id=open;if(!id)return;const got=await api('comments',{id});if(open==id&&got.length){notes=got;const t=document.createElement('template');t.innerHTML=panel(d.songs.find(x=>x.id==id));$('.panel')?.lastElementChild.replaceWith(t.content.firstChild.lastElementChild);placePanel()}};
async function analyze(f){try{const c=new AudioContext(),b=await c.decodeAudioData(await f.arrayBuffer());c.close();const x=b.getChannelData(0),k=x.length/100|0;return{dur:b.duration,peaks:Array.from({length:100},(_,i)=>{let m=0;for(let j=i*k;j<(i+1)*k;j+=40)m=Math.max(m,Math.abs(x[j]));return+m.toFixed(2)})}}catch{return{dur:0,peaks:[]}}}
async function send(f){const max=f.type.startsWith('video/')?500:50;if(f.size>max*1e6)throw Error(f.name+' is over '+max+' MB');const{upload}=await import('https://esm.sh/@vercel/blob@2.3.0/client');return(await upload(`media/${d.uid}/${f.name.replace(/[^\w.-]/g,'_')}`,f,{access:'public',handleUploadUrl:'/api/upload',multipart:f.size>2e7,onUploadProgress:p=>say(`Uploading ${f.name} ${p.percentage|0}%`)})).url}
const run=job=>job().then(()=>say('Saved')).catch(e=>say(e.message)).finally(load);
const addSongs=(files,target)=>{const audio=files.filter(f=>f.type.startsWith('audio/'));if(!audio.length)return say('Only audio files can be uploaded');return run(async()=>{for(const f of audio){const m=await analyze(f);await api('addSong',{...m,pub,album:target,title:f.name.replace(/\.\w+$/,''),url:await send(f)})}})};
function pick(accept,multiple,fn){const i=$('#file');Object.assign(i,{accept,multiple,value:'',onchange:()=>fn([...i.files])});i.click()}
const ask=(title,value)=>new Promise(done=>{const g=$('#dlg'),i=$('#di');$('#dt').textContent=title;i.hidden=value===undefined;i.value=value??'';g.returnValue='';g.onclose=()=>done(g.returnValue=='ok'&&(i.hidden||i.value.trim()));g.showModal()});
async function act(k,el){
  const id=el.closest('[data-id]')?.dataset.id,s=d.songs.find(x=>x.id==id),a=album();let t;
  const save=async(body,op='save')=>{await api(op,body);await load()};
  if(k=='toggle')toggle();if(k=='next')skip(1);if(k=='prev')au.currentTime>3?au.currentTime=0:skip(-1);
  if(k=='back')au.currentTime-=10;if(k=='fwd')au.currentTime+=10;
  if(k=='full'&&!(el.classList.contains('info')&&player.classList.contains('full')))full(!player.classList.contains('full'));
  if(k=='shuf')el.classList.toggle('on',shuf=!shuf);
  if(k=='rep'){rep=(rep+1)%3;el.classList.toggle('on',rep>0);say(['Repeat off','Repeat queue','Repeat this song'][rep])}
  if(k=='ab'){if(ab.length==2)ab=[];else if(!ab.length||au.currentTime>ab[0])ab.push(au.currentTime);el.className=ab.length?'on':'';say(['Loop off','Loop start set. Press again for the end.','Looping'][ab.length]);draw()}
  if(k=='sleep')menu(el,[0,5,15,30,60].map(m=>[m?m+' minutes':'Off',m]),m=>{clearTimeout(sleepT);el.textContent=m?m+' min':'Off';if(m)sleepT=setTimeout(()=>{au.pause();el.textContent='Off'},m*6e4)});
  if(k=='sort')menu(el,[['Default',''],['Most streamed','plays'],['A to Z','title'],['Longest','long']].map(([l,x])=>[l,[l,x],x==sortBy]),([l,x])=>{sortBy=x;el.textContent='Sort: '+l;render(true)});
  if(k=='move')menu(el,[['No album',''],...d.albums.filter(x=>x.user==d.me).map(x=>[x.title,x.id,x.id==s.album])],album=>save({target:id,album}).catch(x=>say(x.message)));
  if(k=='pubt'){pub=!pub;el.textContent=pub?'Make private':'Make public';say(pub?'New uploads will be public':'New uploads will be private')}if(k=='collab'||k=='acollab'){const kind=k=='collab'?'songs':'albums';if(t=await ask('Add a note to your collab request','Want to work on this together?')){await api('collab',{kind,target:k=='collab'?id:a.id,text:t});await load();say('Collab request sent')}}
  if(k=='msg'){const to=view().slice(2);if(t=await ask('Message '+to,'')){await api('message',{to,text:t});await load();say('Sent. Replies show up in your Inbox.')}}
  if(k=='dm')await save({dm:!d.profiles?.[d.me]?.dm},'profile');
  if(k=='accept'||k=='decline')await save({id:el.dataset.c,ok:k=='accept'},'answer');
  if(k=='disco'){disco=el.dataset.v;render()}if(k=='expand'){expand=!expand;render()}
  if(k=='bio'){const g=$('#biodlg'),i=$('#bio');i.value=d.profiles?.[d.me]?.bio||'';g.returnValue='';g.onclose=()=>{if(g.returnValue=='ok')run(()=>api('profile',{bio:i.value}))};g.showModal()}
  if(k=='avatar'||k=='banner')pick('image/jpeg,image/png,image/webp',false,([f])=>run(async()=>api('profile',{[k]:await send(f)})));if(k=='signin'){$('#aerr').textContent='';$('#signin').showModal()}if(k=='closein')$('#signin').close();
  if(k=='uname'){await load();const g=$('#namedlg'),f=g.querySelector('form'),{left,next}=d.nameChanges;f.reset();f.querySelector('.err').textContent='';
    f.querySelector('small').textContent=left?`${left} of 2 changes left. The limit is 2 every 7 days.`:`No changes left. You can change it again ${new Date(next).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})}.`;
    f.elements.name.disabled=f.querySelector('.solid').disabled=!left;g.showModal()}
  if(k=='pass'){const g=$('#passdlg'),f=g.querySelector('form');f.reset();f.querySelector('.err').textContent='';f.elements.user.value=d.me;g.showModal()}
  if(k=='follow'){const user=view().slice(2);await save({user,on:!d.follows.includes(user)},'follow')}
  if(k=='mute'){au.muted=!au.muted}
  if(k=='queue'){drawQueue();$('#queue').classList.toggle('open')}
  if(k=='qplay')play(queue[el.dataset.n]);if(k=='qrm'){queue.splice(el.dataset.n,1);drawQueue()}
  if(k=='soon'||k=='later'){if(id!=cur?.id){queue=queue.filter(x=>x.id!=id);k=='soon'?queue.splice(queue.indexOf(cur)+1,0,s):queue.push(s);drawQueue();say('Added to queue')}closePanel()}
  if(k=='share'){const link=`${location.origin}/#song=${id}`;await navigator.clipboard.writeText(link).then(()=>say(s.pub?'Link copied':'Link copied. Only you can open it while private.'),()=>ask('Copy this link',link));closePanel()}
  if(k=='all')play(shown()[0],shown());
  if(k=='mix'){const l=shown().sort(()=>Math.random()-.5);play(l[0],l)}
  if(k=='play')s.id==cur?.id?toggle():play(s,shown());
  if(k=='open'){if(open)await grow($('.panel'),false);open=open==id?null:id;await comments()}
  if(k=='logout'){await api('logout');queue=[];stop();open=null;notes=[];for(const k in drafts)delete drafts[k];$('#q').value='';location.hash='';await load()}
  if(k=='like'){const on=!d.likes.includes(id);d.likes=on?[...d.likes,id]:d.likes.filter(x=>x!=id);el.classList.toggle('liked',on);el.classList.toggle('pop',on);if(view()=='liked')render();await api('like',{id,on}).catch(x=>{load();throw x})}
  if(k=='jump'){if(cur?.id!=id)play(s,shown());au.currentTime=+el.dataset.t}
  if(k=='new'&&(t=await ask('Album name','')))await save({title:t},'addAlbum');
  if(k=='upv')pick('video/mp4,video/webm,video/quicktime,.m4v,.mov',true,addVideos);
  if(k=='up'){const target=a?.id;pick('audio/*',true,f=>addSongs(f,target))}
  if(k=='cover')pick('image/jpeg,image/png,image/webp',false,([f])=>run(async()=>api('save',{kind:'albums',target:a.id,cover:await send(f)})));
  if(k=='scover')pick('image/jpeg,image/png,image/webp',false,([f])=>run(async()=>api('save',{target:id,cover:await send(f)})));
  if(k=='arename'&&(t=await ask('Album name',a.title)))await save({kind:'albums',target:a.id,title:t});
  if(k=='adrop'&&await ask('Delete this album? Its songs are kept.')){await api('remove',{kind:'albums',target:a.id});location.hash='mine';await load()}
  if(k=='vis')await save({target:id,pub:!s.pub});
  if(k=='rename'&&(t=await ask('Song name',s.title)))await save({target:id,title:t});
  if(k=='drop'&&await ask('Delete this song?')){if(cur?.id==id)stop();queue=queue.filter(x=>x.id!=id);drawQueue();await save({target:id},'remove')}
}
document.onclick=e=>{const l=e.target.closest('main a[href^="#"]');if(l&&l.hash==location.hash&&$('#q').value){$('#q').value='';render(true)}const el=e.target.closest('[data-a]');if(open&&!e.target.closest('.panel,.menu,dialog,[data-a=open],[data-a=like]'))closePanel();if(el)act(el.dataset.a,el).catch(x=>say(x.message))};

$('#auth').onsubmit=e=>{e.preventDefault();api(e.submitter.value,Object.fromEntries(new FormData(e.target))).then(()=>{e.target.reset();return load()}).catch(x=>$('#aerr').textContent=x.message)};
$('#q').oninput=()=>render();$('#search').onsubmit=e=>e.preventDefault();
document.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function accountForm(id,job){const f=$(id+' form'),err=f.querySelector('.err'),ok=f.querySelector('.solid');f.onsubmit=async e=>{e.preventDefault();err.textContent='';ok.disabled=true;
  try{await job(Object.fromEntries(new FormData(f)));$(id).close()}catch(x){err.textContent=x.message}ok.disabled=false}}
accountForm('#namedlg',async({name})=>{const r=await api('username',{name});const mineOpen=view()=='u='+d.me;if(mineOpen)history.replaceState(null,'','#u='+r.name);await load();say('Username changed to '+r.name)});
accountForm('#passdlg',async({old,pw,again})=>{if(pw!==again)throw Error('The new passwords don’t match.');await api('password',{old,pw});say('Password changed. Other devices were signed out.')});
const split=t=>{let i=0;return t.split(' ').map(w=>`<span class="${w.length<14?'w':''}">${[...w].map(c=>`<span class="ch" style="--i:${Math.min(i++,40)}">${esc(c)}</span>`).join('')}</span>`).join(' ')};
function type(el,t){el.textContent=t;el.animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:400,easing:E})}
function menu(el,items,done){$('.menu')?.remove();const m=document.createElement('div');m.className='menu';m.append(...items.map(([label,val,on])=>{const b=document.createElement('button');b.textContent=label;if(on)b.className='on';b.onclick=()=>{m.remove();done(val)};return b}));document.body.append(m);const r=el.getBoundingClientRect(),w=m.offsetWidth,h=m.scrollHeight+2,below=floor()-r.bottom-16,above=r.top-16,up=h>below&&above>below,room=Math.max(96,up?above:below);m.style.maxHeight=room+'px';m.style.left=Math.max(8,Math.min(r.left+r.width/2>innerWidth/2?r.right-w:r.left,innerWidth-w-8))+'px';m.style.top=(up?r.top-Math.min(h,room)-8:r.bottom+8)+'px';m.style.transformOrigin=up?'bottom':'top';m.anchor=el;m.anchorTop=r.top;m.firstChild.focus({preventScroll:true})}
addEventListener('pointerdown',e=>{if(!e.target.closest('.menu'))$('.menu')?.remove()});
addEventListener('scroll',()=>{const m=$('.menu');if(m&&Math.abs(m.anchor.getBoundingClientRect().top-m.anchorTop)>24)m.remove()},true);
// lowest point a dropdown may reach: the top of the mini player
const floor=()=>player.classList.contains('full')?innerHeight:player.getBoundingClientRect().top;
// the song menu hangs off its row's "more" button
function placePanel(){
  const p=$('.panel'),row=p?.previousElementSibling;if(!row)return;
  p.style.maxHeight='';p.style.right='';p.style.left='';row.style.marginRight='';
  if(innerWidth>800){
    // to the right of the dots; if the screen edge is too close, the open row pulls in to make room
    const dots=row.querySelector('[aria-label=More]'),need=dots.getBoundingClientRect().right+8+p.offsetWidth+12-document.documentElement.clientWidth;
    if(need>0)row.style.marginRight=need+'px';
    const r=row.getBoundingClientRect(),limit=floor()-8,full=Math.min(p.scrollHeight+2,limit-8),y=Math.max(8,Math.min(r.top,limit-full));
    p.style.maxHeight=full+'px';p.style.right='auto';p.style.left=dots.getBoundingClientRect().right+8-row.parentNode.getBoundingClientRect().left+'px';p.style.top=row.offsetTop+y-r.top+'px';p.style.transformOrigin='top left';return;
  }
  const r=row.getBoundingClientRect(),h=p.scrollHeight+2,limit=floor()-8,below=limit-r.bottom,above=r.top-8;
  // below the row, else above it, else beside the button and slid up far enough to show every item
  const side=h>below&&h>above,up=!side&&h>below,full=Math.min(h,limit-8);
  const y=side?Math.max(8,Math.min(r.top,limit-full)):up?r.top-full+4:r.bottom-4;
  p.style.maxHeight=full+'px';p.style.right=side?'60px':'';p.style.top=row.offsetTop+y-r.top+'px';p.style.transformOrigin=up?'bottom right':'top right';
}
const closePanel=async()=>{if(!open)return;const id=open;await grow($('.panel'),false);if(open==id){open=null;render()}};
au.onvolumechange=()=>{const v=au.muted?0:au.volume,el=$('#vol');el.value=v;el.style.setProperty('--v',v*100+'%');$('[data-a=mute]').innerHTML=icon(v?'vol':'mute');$('[data-a=mute]').classList.toggle('on',au.muted)};
au.volume=+(localStorage.vol??1);
const setVol=v=>{au.muted=false;au.volume=localStorage.vol=Math.min(1,Math.max(0,v))};
$('#vol').oninput=e=>setVol(+e.target.value);$('#vol').onwheel=e=>{e.preventDefault();setVol(au.volume-Math.sign(e.deltaY)*.05)};
$('#pos').onpointermove=e=>{const r=e.target.getBoundingClientRect();hover=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));$('#tip').style.left=hover*100+'%';$('#tip').textContent=fmt(hover*(au.duration||cur?.dur||0));draw()};
$('#pos').onpointerleave=()=>{hover=0;draw()};
function tick(){draw();if(!au.paused)raf=requestAnimationFrame(tick)}
au.onwaiting=()=>$('#pp').classList.add('wait');au.onplaying=au.oncanplay=()=>$('#pp').classList.remove('wait');
function resume(){try{const [id,at]=JSON.parse(localStorage.last),s=d.songs.find(x=>x.id==id);if(s)play(s,shown().some(x=>x.id==id)?shown():[s],at)}catch{}}

$('#pos').oninput=e=>{if(au.duration){drag=e.target.value/1000*au.duration;ab=[];$('#ab').className='';draw()}};
const seek=()=>{if(drag!=null){au.currentTime=drag;drag=null;draw()}};
$('#pos').onchange=$('#pos').onpointerup=$('#pos').onpointercancel=$('#pos').onblur=seek;
onhashchange=()=>{open=null;disco='all';expand=false;$('#q').value='';move(()=>{render(true);scrollTo({top:0,behavior:'instant'})})};onresize=()=>{$('.menu')?.remove();placePanel();draw()};
au.ontimeupdate=()=>{const step=au.currentTime-last;last=au.currentTime;if(step>0&&step<2.5)heard+=step;if(cur&&!counted&&heard>=Math.min(30,au.duration/2)){counted=true;api('play',{id:cur.id}).catch(()=>{})}if(ab.length==2&&au.currentTime>=ab[1])au.currentTime=ab[0];if(cur&&Math.abs(au.currentTime-saved)>4){saved=au.currentTime;localStorage.last=JSON.stringify([cur.id,saved])}draw()};
au.onplay=au.onpause=()=>{document.body.classList.toggle('is-playing',!au.paused);$('#pp').innerHTML=icon(au.paused?'play':'pause');if(au.paused)$('#pp').classList.remove('wait');cancelAnimationFrame(raf);tick()};
au.onended=()=>{if(rep==2){reset();au.play()}else if(shuf||rep==1||queue.indexOf(cur)<queue.length-1)skip(1)};
au.onerror=()=>say('This song could not be played');
document.onkeydown=e=>{
  if(!$('#watch').hidden)return videoKeys(e);
  if(e.key=='Escape'){$('.menu')?.remove();closePanel();if(popupOpen())dockOpts(false);$('#queue').classList.remove('open');full(false)}
  if(e.metaKey||e.ctrlKey||e.target.closest('input,select,button,a,dialog'))return;
  if(/^\d$/.test(e.key)&&au.duration)au.currentTime=au.duration*e.key/10;
  const f={' ':toggle,ArrowLeft:()=>au.currentTime-=5,ArrowRight:()=>au.currentTime+=5,n:()=>skip(1),p:()=>skip(-1),m:()=>au.muted=!au.muted,f:()=>full(!player.classList.contains('full')),'/':()=>$('#q').focus()}[e.key];
  if(f){e.preventDefault();f()}
};
const files=e=>e.dataTransfer.types.includes('Files');
ondragover=e=>{if(files(e)){e.preventDefault();if(d.me)document.body.classList.add('drag')}};
ondragleave=e=>{if(!e.relatedTarget)document.body.classList.remove('drag')};
ondrop=e=>{if(!files(e))return;e.preventDefault();document.body.classList.remove('drag');if(!d.me)return say('Log in to upload');const all=[...e.dataTransfer.files],videos=all.filter(f=>f.type.startsWith('video/')),rest=all.filter(f=>!f.type.startsWith('video/'));
  if(videos.length)addVideos(videos);if(rest.length)addSongs(rest,album()?.user==d.me?album().id:'')};
if('mediaSession'in navigator)for(const[k,f]of[['play',toggle],['pause',toggle],['nexttrack',()=>skip(1)],['previoustrack',()=>skip(-1)],['seekbackward',()=>au.currentTime-=10],['seekforward',()=>au.currentTime+=10],['seekto',x=>au.currentTime=x.seekTime]])navigator.mediaSession.setActionHandler(k,f);
setInterval(async()=>{if(document.hidden&&au.paused)return;try{const r=await api('pulse',{id:au.paused?null:cur?.id});d.plays=r.plays;document.querySelectorAll('span[data-n]').forEach(e=>e.textContent=count(plays(e.dataset.n)));document.querySelectorAll('[data-views]').forEach(e=>e.textContent=views(plays(e.dataset.views)));$('#live').textContent=r.live?`${r.live} listening now`:''}catch{}},5000);
load().then(()=>{render(true);resume();moment();draw()}).catch(e=>$('main').textContent=e.message);

// --- Studio: now-playing deck, moments, radio, scrubbing ---
let tab='q',marks=[],radio=localStorage.radio=='1';
const make=(tag,id,html,into)=>{const e=document.createElement(tag);e.id=id;e.innerHTML=html;into.append(e);return e};
const deck=make('div','deck','<div class="bar"><button data-tab="q" class="on">Up next</button><button data-tab="c">Comments</button></div><div id="dbody"></div>',player);
const note=make('form','note','<input maxlength="300" placeholder="Comment on this moment" aria-label="Comment" required><button class="solid">Post</button>',deck);
const radioBtn=make('button','radio','Radio',$('#opts')), momentBtn=make('button','moment','Share this moment',$('#opts'));
function paint(){
  note.hidden=tab!='c'||!cur;
  if(deck.contains($('#opts')))$('#opts').hidden=tab!='p';$('#dbody').hidden=tab=='p';if(tab=='p')return;
  $('#dbody').innerHTML=tab=='q'
    ?queue.map((s,i)=>`<div class="q ${s.id==cur?.id?'on':''}" draggable="true" data-at="${i}"><button data-go="${i}">${esc(s.title)}<small>${esc(s.user)}</small></button><button class="ic" data-up="${i}" aria-label="Move up">${icon('up')}</button><button class="ic" data-x="${i}" aria-label="Remove">${icon('x')}</button></div>`).join('')||'<p>Play a song to start a queue.</p>'
    :marks.map(m=>comment(m)).join('')||'<p>No comments on this song yet.</p>';
}
const loadMarks=async id=>{const got=await api('comments',{id}).catch(()=>[]);if(cur?.id==id){marks=got.sort((a,b)=>a.t-b.t);paint();draw()}};
const basePlay=play;play=(s,list,at)=>{if(!s)return;marks=[];basePlay(s,list,at);player.style.setProperty('--art',$('#disc').style.backgroundImage||'none');loadMarks(s.id)};
const baseQueue=drawQueue;drawQueue=()=>{baseQueue();paint()};
const move1=(a,b)=>{if(b<0)return;queue.splice(b,0,...queue.splice(a,1));drawQueue()};
deck.onclick=e=>{const b=e.target.closest('button');if(!b||b.form)return;const k=b.dataset;
  if(k.tab){tab=k.tab;deck.querySelectorAll('[data-tab]').forEach(t=>t.classList.toggle('on',t==b));paint()}
  if(k.go)play(queue[k.go]);if(k.up)move1(+k.up,k.up-1);if(k.x){queue.splice(k.x,1);drawQueue()}if(k.t)au.currentTime=+k.t};
deck.ondragstart=e=>e.dataTransfer.setData('text/plain',e.target.dataset.at);
deck.addEventListener('dragover',e=>e.preventDefault());
deck.addEventListener('drop',e=>{const r=e.target.closest('[data-at]'),from=e.dataTransfer.getData('text/plain');if(r&&from)move1(+from,+r.dataset.at)});
note.onsubmit=async e=>{e.preventDefault();const i=note.querySelector('input'),id=cur?.id;if(!id||!i.value.trim())return;
  try{await api('comment',{id,t:au.currentTime,text:i.value});i.value='';await loadMarks(id)}catch(x){say(x.message)}};
radioBtn.className=radio?'on':'';
radioBtn.onclick=()=>{radio=!radio;localStorage.radio=+radio;radioBtn.className=radio?'on':'';say(radio?'Radio on: more songs play when the queue ends':'Radio off')};
const baseEnd=au.onended;au.onended=()=>{
  if(radio&&!rep&&!shuf&&queue.indexOf(cur)==queue.length-1){
    const fresh=d.songs.filter(s=>!queue.some(q=>q.id==s.id)).sort((a,b)=>(b.user==cur.user)-(a.user==cur.user)||plays(b.id)-plays(a.id));
    if(fresh[0])queue.push(fresh[0]);
  }
  baseEnd();
};
momentBtn.onclick=async()=>{if(!cur)return say('Pick a song first');const link=`${location.origin}/#song=${cur.id}@${au.currentTime|0}`;
  await navigator.clipboard.writeText(link).then(()=>say('Link to '+fmt(au.currentTime)+' copied'),()=>ask('Copy this link',link))};
function moment(){const m=/^#song=(\w+)@(\d+)/.exec(location.hash),s=m&&d.songs.find(x=>x.id==m[1]);if(s)play(s,[s],+m[2])}
addEventListener('hashchange',moment);
const disc=$('#disc');
disc.addEventListener('click',e=>{if(player.classList.contains('full')){e.stopPropagation()}});
paint();

const opts=$('#opts');deck.append(opts);
deck.querySelector('.bar').insertAdjacentHTML('beforeend','<button data-tab="p">Playback</button>');
function dockOpts(popup){const b=$('#optbtn');(popup?$('.extra'):deck).append(opts);opts.hidden=popup?false:tab!='p';b.setAttribute('aria-expanded',popup);b.classList.toggle('on',popup)}
const popupOpen=()=>opts.parentNode!=deck;
$('#optbtn').onclick=()=>dockOpts(!popupOpen());
addEventListener('pointerdown',e=>{if(popupOpen()&&!e.target.closest('#opts,#optbtn,dialog'))dockOpts(false)});
opts.onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;
  b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x==b));
  clearTimeout(sleepT);const m=+b.dataset.m;if(m)sleepT=setTimeout(()=>{au.pause();opts.querySelector('[data-m="0"]').click()},m*6e4)};

// 3D tilt on cover art
const still=matchMedia('(prefers-reduced-motion:reduce)');
addEventListener('pointermove',e=>{const el=e.target.closest?.('#disc,.cover');if(!el||e.pointerType!='mouse'||still.matches||(el.id=='disc'&&!el.style.backgroundImage))return;
  const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  el.style.transform=`perspective(700px) rotateX(${(.5-y)*18}deg) rotateY(${(x-.5)*18}deg) scale(1.04)`;
  el.style.setProperty('--mx',x*100+'%');el.style.setProperty('--my',y*100+'%');el.classList.add('tilt')});
addEventListener('pointerout',e=>{const el=e.target.closest?.('#disc,.cover');if(el&&el!=e.relatedTarget){el.style.transform='';el.classList.remove('tilt')}});

// Dithered glows: a little per-pixel noise stops dark gradients banding into lines
function glow(c,cx,cy,rx,ry,hi,lo){
  const w=c.width=innerWidth,h=c.height=innerHeight,g=c.getContext('2d'),img=g.createImageData(w,h),p=img.data;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const t=Math.min(1,((x-cx*w)/rx)**2+((y-cy*h)/ry)**2);p[i]=p[i+1]=p[i+2]=lo+(hi-lo)*(1-t)**2+Math.random()+Math.random()-1;p[i+3]=255}
  g.putImageData(img,0,0);
}
const pageGlow=document.body.appendChild(document.createElement('canvas')),fullGlow=player.appendChild(document.createElement('canvas'));
pageGlow.className=fullGlow.className='glow';
const paintGlow=()=>{const r=.75*Math.hypot(innerWidth/2,innerHeight*.7);glow(pageGlow,.8,-.1,1200,700,42,11);glow(fullGlow,.5,.3,r,r,43,8)};
let glowT;paintGlow();addEventListener('resize',()=>{clearTimeout(glowT);glowT=setTimeout(paintGlow,150)});
const noise=document.createElement('canvas');noise.width=noise.height=128;
const nx=noise.getContext('2d'),grain=nx.createImageData(128,128);
for(let k=0;k<grain.data.length;k+=4){grain.data.fill(Math.random()<.5?0:255,k,k+3);grain.data[k+3]=Math.random()*5}
nx.putImageData(grain,0,0);document.documentElement.style.setProperty('--dither',`url(${noise.toDataURL()})`);

function inboxHTML(){
  if(!d.me)return'<div class="empty"><p>Log in to see your inbox.</p></div>';
  const {msgs=[],collabs=[]}=d.inbox||{},dm=d.profiles?.[d.me]?.dm,who=u=>`<a href="#u=${esc(u)}"><b>${esc(u)}</b></a>`;
  const reqs=[...collabs].sort((a,b)=>b.at-a.at).map(c=>{const inc=c.to==d.me;return`<div class="cm"><p>${inc?who(c.from)+' wants to collab on':'You asked '+who(c.to)+' to collab on'} <a href="#${c.kind=='albums'?'album':'song'}=${esc(c.target)}"><b>${esc(c.title)}</b></a></p><p class="mute">${esc(c.text)}</p>${inc&&c.status=='pending'?`<div class="bar"><button class="solid" data-a="accept" data-c="${esc(c.id)}">Accept</button><button data-a="decline" data-c="${esc(c.id)}">Decline</button></div>`:`<small>${{pending:'Waiting for a reply',accepted:'Accepted',declined:'Declined'}[c.status]}</small>`}</div>`}).join('');
  const threads={};msgs.forEach(m=>(threads[m.from==d.me?m.to:m.from]??=[]).push(m));
  const chats=Object.entries(threads).sort((a,b)=>b[1].at(-1).at-a[1].at(-1).at).map(([u,l])=>{const p=d.profiles?.[u],can=p?.dm||(p?.dm===undefined&&l.some(m=>m.from==u));return`<div class="cm thread">${who(u)}${l.slice(-30).map(m=>`<p class="dm${m.from==d.me?' own':''}">${esc(m.text)}</p>`).join('')}${can?`<form class="composer"><input data-to="${esc(u)}" maxlength="500" placeholder="Write a reply" aria-label="Reply" value="${esc(drafts[u]||'')}"><button class="solid">Send</button></form>`:'<small>Not accepting messages.</small>'}</div>`}).join('');
  return`<h1>Inbox</h1><div class="bar"><button data-a="dm">${dm?'Turn messages off':'Allow messages'}</button></div><h2>Collab requests</h2>${reqs||'<div class="empty"><p>No requests yet. Open another artist’s song or album to send one.</p></div>'}<h2>Messages</h2>${chats||`<div class="empty"><p>${dm?'No messages yet.':'Messages are off. Allow them so artists can write to you.'}</p></div>`}`;
}
document.oninput=e=>{const to=e.target.dataset?.to;if(to)drafts[to]=e.target.value};
const refocus=to=>{const i=to&&$(`input[data-to="${to}"]`);if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}};
document.onsubmit=async e=>{if(!e.target.matches('.composer'))return;e.preventDefault();const i=e.target.querySelector('input'),to=i.dataset.to,text=i.value.trim();if(!text)return;
  try{await api('message',{to,text});drafts[to]='';d.inbox=await api('inbox');render();refocus(to)}catch(x){say(x.message)}};
setInterval(async()=>{if(!d.me||document.hidden)return;try{const r=await api('inbox');if(JSON.stringify(r)==JSON.stringify(d.inbox))return;d.inbox=r;if(view()=='inbox'){const to=document.activeElement?.dataset?.to;render();refocus(to)}else tabs()}catch{}},8000);

// --- Music videos ---
const vid=$('#vid'),stage=$('#stage');
let vcur=null,vheard=0,vlast=0,vcounted=false,vnotes=[],idle;
const views=n=>many(n,'view');
const tile=v=>`<a class="vtile" href="#video=${esc(v.id)}"><div class="cover" style="${art(v)}"><time>${fmt(v.dur)}</time></div><b>${esc(v.title)}</b><small>${esc(by(v).join(', '))}</small><small>${views(plays(v.id))}${v.pub?'':', private'}</small></a>`;
const grid=list=>`<div class="vgrid">${list.map(tile).join('')}</div>`;
function videosHTML(){
  return`<h1>Videos</h1>${d.me?'':'<div class="bar"><button class="solid" data-a="signin">Log in to upload</button></div>'}${d.videos.length?grid(d.videos):'<div class="empty"><p>No music videos yet.</p></div>'}`;
}
// Reads the length and grabs a frame for the thumbnail. Fails for files this browser can't play.
const probe=f=>new Promise((done,fail)=>{
  const v=document.createElement('video'),url=URL.createObjectURL(f),end=()=>{clearTimeout(t);URL.revokeObjectURL(url)};
  const bad=()=>{end();fail(Error(f.name+' can’t be played here. Export it as an MP4 (H.264) and try again.'))},t=setTimeout(bad,20000);
  v.muted=true;v.playsInline=true;v.preload='auto';v.onerror=bad;
  v.onloadeddata=()=>v.currentTime=Math.min(1,v.duration/2||0)+.01;
  v.onseeked=()=>{if(!v.videoWidth)return bad();const c=document.createElement('canvas');c.width=640;c.height=360;const g=c.getContext('2d'),k=Math.min(640/v.videoWidth,360/v.videoHeight),w=v.videoWidth*k,h=v.videoHeight*k;
    g.fillRect(0,0,640,360);g.drawImage(v,(640-w)/2,(360-h)/2,w,h);c.toBlob(b=>{const dur=v.duration;end();done({dur,thumb:b&&new File([b],'thumb.jpg',{type:'image/jpeg'})})},'image/jpeg',.82)};
  v.src=url;
});
const addVideos=files=>{const list=files.filter(f=>f.type.startsWith('video/'));if(!list.length)return say('Pick an MP4, WebM or MOV video');
  return run(async()=>{for(const f of list){const{dur,thumb}=await probe(f);const url=await send(f),cover=thumb?await send(thumb):'';await api('addSong',{video:true,dur,pub,url,cover,title:f.name.replace(/\.\w+$/,'')})}})};

function drawWatch(id){
  const v=d.videos.find(x=>x.id==id);
  $('.screen').classList.toggle('missing',!v);
  if(!v){closeVideo();$('#vinfo').innerHTML='<div class="empty"><p>Video not found.</p><a href="#videos">Browse videos</a></div>';$('#vmore').innerHTML='';return}
  if(vcur?.id!=id){vheard=vlast=0;vcounted=false;vnotes=[];au.pause();$('#vform').reset();vid.src=v.url;vid.poster=v.cover||'';vcur=v;drawNotes();loadNotes(id);vid.play().catch(()=>{})}
  vcur=v;
  stage.style.setProperty('--poster',v.cover?`url('${v.cover}')`:'none');
  const mine=v.user==d.me,liked=d.likes.includes(id),b=(a,t,c='')=>`<button class="${c}" data-w="${a}">${t}</button>`;
  $('#vform').hidden=!d.me;
  $('#vinfo').innerHTML=`<h1>${esc(v.title)}</h1><div class="vby"><a href="#u=${esc(v.user)}">${avatar(v.user)}</a><div><b>${names(v)}</b><small>${many(+d.followers?.[v.user]||0,'follower')}</small></div>${d.me&&!mine?b('follow',d.follows?.includes(v.user)?'Following':'Follow','solid'):''}</div>
  <p class="sub"><span data-views="${esc(id)}">${views(plays(id))}</span>, ${new Date(v.at).toLocaleDateString([],{dateStyle:'medium'})}${v.pub?'':', private'}</p>
  <div class="bar">${d.me?b('like',liked?'Liked':'Like',liked?'on':''):''}${b('share','Share')}<a class="btn" href="${esc(v.url)}?download=1">Download</a>${mine?b('rename','Rename')+b('thumb','Thumbnail')+b('vis',v.pub?'Make private':'Make public')+b('drop','Delete'):''}</div>`;
  const more=d.videos.filter(x=>x.id!=id).sort((a,b)=>(b.user==v.user)-(a.user==v.user)||plays(b.id)-plays(a.id)).slice(0,12);
  $('#vmore').innerHTML=`<div class="vhead"><h2>More videos</h2><button data-w="auto" class="${localStorage.autoplay=='0'?'':'on'}">Autoplay ${localStorage.autoplay=='0'?'off':'on'}</button></div>`+(more.map(tile).join('')||'<p class="mute">Nothing else yet.</p>');
}
function closeVideo(){if(!vcur)return;vcur=null;vid.pause();vid.removeAttribute('src');vid.removeAttribute('poster');vid.load();if(document.fullscreenElement)document.exitFullscreen()}
function drawNotes(){
  $('#vcomments').innerHTML=vnotes.map(m=>comment(m,'data-w="jump" ')).join('')||`<p class="mute">${d.me?'No comments yet.':'No comments yet. Log in to add one.'}</p>`;
  const len=vid.duration||vcur?.dur||0;$('#vmarks').innerHTML=len?vnotes.map(m=>`<i style="left:${Math.min(100,m.t/len*100)}%"></i>`).join(''):'';
}
const loadNotes=async id=>{const got=await api('comments',{id}).catch(()=>[]);if(vcur?.id==id){vnotes=got.sort((a,b)=>a.t-b.t);drawNotes()}};
$('#vform').onsubmit=async e=>{e.preventDefault();e.stopPropagation();const i=$('#vform input'),id=vcur?.id;if(!id||!i.value.trim())return;
  try{await api('comment',{id,t:vid.currentTime,text:i.value});i.value='';await loadNotes(id)}catch(x){say(x.message)}};
$('#watch').addEventListener('click',async e=>{
  const el=e.target.closest('[data-w]'),v=vcur;if(!el||!v)return;const k=el.dataset.w,save=async body=>{await api('save',{target:v.id,...body});await load()};let t;
  try{
    if(k=='jump'){vid.currentTime=+el.dataset.t;stage.scrollIntoView({block:'nearest'})}
    if(k=='auto'){localStorage.autoplay=localStorage.autoplay=='0'?'1':'0';drawWatch(v.id)}
    if(k=='like'){await api('like',{id:v.id,on:!d.likes.includes(v.id)});await load()}
    if(k=='follow'){await api('follow',{user:v.user,on:!d.follows.includes(v.user)});await load()}
    if(k=='share'){const link=`${location.origin}/#video=${v.id}`;await navigator.clipboard.writeText(link).then(()=>say(v.pub?'Link copied':'Link copied. Only you can open it while private.'),()=>ask('Copy this link',link))}
    if(k=='rename'&&(t=await ask('Video name',v.title)))await save({title:t});
    if(k=='vis')await save({pub:!v.pub});
    if(k=='thumb')pick('image/jpeg,image/png,image/webp',false,([f])=>run(async()=>api('save',{target:v.id,cover:await send(f)})));
    if(k=='drop'&&await ask('Delete this video?')){await api('remove',{target:v.id});closeVideo();location.hash='videos';await load()}
  }catch(x){say(x.message)}
});

// --- the video player's own controls ---
const vtoggle=()=>vid.paused?vid.play().catch(()=>say('This video could not be played')):vid.pause();
const wake=()=>{stage.classList.remove('idle');clearTimeout(idle);if(!vid.paused)idle=setTimeout(()=>stage.classList.add('idle'),2500)};
const vdraw=()=>{const len=vid.duration||vcur?.dur||0,f=len?vid.currentTime/len:0,buf=len&&vid.buffered.length?vid.buffered.end(vid.buffered.length-1)/len:0,p=$('#vpos');
  p.value=f*1000;p.style.setProperty('--v',f*100+'%');p.style.setProperty('--b',buf*100+'%');$('#vt0').textContent=fmt(vid.currentTime);$('#vt1').textContent=fmt(len)};
const VC={
  toggle:vtoggle,back:()=>vid.currentTime-=10,fwd:()=>vid.currentTime+=10,mute:()=>vid.muted=!vid.muted,
  loop:()=>{vid.loop=!vid.loop;$('#vloop').classList.toggle('on',vid.loop);$('#vloop').setAttribute('aria-pressed',vid.loop)},
  pip:()=>document.pictureInPictureElement?document.exitPictureInPicture():vid.requestPictureInPicture().catch(()=>say('Mini player isn’t available for this video')),
  wide:()=>{const on=$('#watch').classList.toggle('wide');$('#vwide').classList.toggle('on',on);$('#vwide').setAttribute('aria-pressed',on)},
  full:()=>document.fullscreenElement?document.exitFullscreen():stage.requestFullscreen?stage.requestFullscreen():vid.webkitEnterFullscreen?.()
};
$('#vpip').hidden=!document.pictureInPictureEnabled;
document.addEventListener('fullscreenchange',()=>$('#vfull').innerHTML=icon(document.fullscreenElement?'shrink':'full'));
stage.addEventListener('click',e=>{const b=e.target.closest('[data-vc]');if(b){VC[b.dataset.vc]();wake()}});
// mouse: click plays, double click goes full screen. touch: first tap shows the controls, double tap on a side skips
let tapped=0,hidden=false;
vid.onpointerdown=()=>hidden=stage.classList.contains('idle');
vid.onpointerup=e=>{if(e.pointerType=='mouse'){vtoggle();return wake()}
  const now=Date.now(),x=(e.clientX-vid.getBoundingClientRect().left)/vid.clientWidth;
  if(now-tapped<300){if(x<.35)VC.back();else if(x>.65)VC.fwd();else vtoggle()}else if(!hidden&&!vid.paused){stage.classList.add('idle');tapped=now;return}
  tapped=now;wake()};
vid.ondblclick=e=>{if(matchMedia('(pointer:fine)').matches)VC.full()};
stage.onpointermove=stage.onfocusin=wake;
vid.onplay=()=>{au.pause();stage.classList.add('playing');$('#vplay').innerHTML=icon('pause');wake()};
vid.onpause=()=>{stage.classList.remove('playing');$('#vplay').innerHTML=icon('play');wake()};
au.addEventListener('play',()=>vid.pause());
vid.ontimeupdate=()=>{const step=vid.currentTime-vlast;vlast=vid.currentTime;if(step>0&&step<2.5)vheard+=step;if(vcur&&!vcounted&&vheard>=Math.min(30,(vid.duration||vcur.dur)/2)){vcounted=true;api('play',{id:vcur.id}).catch(()=>{})}vdraw()};
vid.onloadedmetadata=()=>{vdraw();drawNotes()};vid.onprogress=vdraw;
vid.onerror=()=>{if(vcur)say('This video could not be played')};
vid.onended=()=>{const next=$('#vmore .vtile');if(localStorage.autoplay!='0'&&next&&!vid.loop)location.hash=next.hash};
$('#vpos').oninput=e=>{if(vid.duration){vid.currentTime=e.target.value/1000*vid.duration;vdraw()}};
vid.onvolumechange=()=>{const v=vid.muted?0:vid.volume;$('#vvol').value=v;$('#vvol').style.setProperty('--v',v*100+'%');$('#vmute').innerHTML=icon(v?'vol':'mute')};
$('#vvol').oninput=e=>{vid.muted=false;vid.volume=+e.target.value};
function videoKeys(e){
  if(e.key=='Escape')$('.menu')?.remove();
  // shortcuts still work after clicking a player button (Space keeps pressing the button itself)
  const onControl=e.target.closest('#stage button')&&e.key!=' '&&e.key!='Enter';
  if(!vcur||e.metaKey||e.ctrlKey||e.altKey||(!onControl&&e.target.closest('input,select,button,a,dialog')))return;
  const f={' ':vtoggle,k:vtoggle,ArrowLeft:()=>vid.currentTime-=5,ArrowRight:()=>vid.currentTime+=5,j:VC.back,l:VC.fwd,m:VC.mute,f:VC.full,t:VC.wide,ArrowUp:()=>vid.volume=Math.min(1,vid.volume+.05),ArrowDown:()=>vid.volume=Math.max(0,vid.volume-.05)}[e.key];
  if(/^\d$/.test(e.key)&&vid.duration)vid.currentTime=vid.duration*e.key/10;
  if(f){e.preventDefault();f();wake()}
}
