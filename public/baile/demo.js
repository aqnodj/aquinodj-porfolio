"use strict";
// Fictional session. Nothing is submitted to a server or stored on the device.
const $ = q => document.querySelector(q);
const icon = name => `<svg aria-hidden="true" class="ic" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><use href="icons.svg#${name}"/></svg>`;
const brand = $('#logo').innerHTML;
const plans = [
  ['Day pass', 1, 200, 'One day of gym access and group training.'],
  ['Monthly', 30, 1500, 'Full gym access and every group class for 30 days.'],
  ['Quarterly', 90, 3900, '90 days of consistent training at a lower daily rate.']
];
const members = ['Alex Reyes','Sam Cruz','Mia Santos','Kai Tan','Jules Ramos','Rae Diaz'].map((name,i)=>({
  name, plan: [1,2,1,0,2,1][i], days:[19,70,5,0,32,3][i], inside:i===1||i===4
}));
const classes = ['Strength Foundations','Boxing Circuit','Mobility Flow','Barbell Club','Conditioning','Full Body Strength'].map((name,i)=>({
  name, coach:['Pat','Riya','Mika'][i%3], time:['7:00 AM','12:00 PM','6:00 PM'][i%3],
  spots:[6,2,4,3,5,8][i], day:Math.floor(i/3)+1, booked:false
}));
const peso = value => '₱'+value.toLocaleString('en-US');
const date = offset => new Date(Date.now()+offset*86400000).toLocaleDateString('en-US',{timeZone:'Asia/Manila',weekday:'short',month:'short',day:'numeric'});
const payments = [1,4].map(i=>({i,plan:members[i].plan}));
const visits = [1,4];
let role='Member', selected=1, slide=0, timer;
const me=members[0];
const link=(hash,text,style='')=>`<a href="#${hash}" class="btn ${style}">${text}</a>`;
const button=(action,index,label,style='')=>`<button class="btn ${style}" data-action="${action}" data-index="${index}">${label}</button>`;
const line=(name,desc,action='')=>`<div class="demo-line"><div><b>${name}</b><small>${desc}</small></div>${action}</div>`;
const panel=(title,content)=>`<section class="box"><h2>${title}</h2>${content}</section>`;
const plansHTML=plans.map(([name,days,fee,desc],i)=>`<article><h3>${name}</h3><strong>${peso(fee)}</strong><small>${days} day${days===1?'':'s'}</small><p>${desc}</p>${button('choose',i,'Choose pass '+icon('arrow-right'),'lime')}</article>`).join('');
function notify(message){
  clearTimeout(timer);
  $('#notice').textContent=message;
  timer=setTimeout(()=>$('#notice').textContent='',2600);
}
function schedule(staff=false,onlyBooked=false){
  return classes.map((c,i)=>{
    if(onlyBooked&&!c.booked)return '';
    const details=`${date(c.day)} · ${c.time} · Coach ${c.coach} · ${c.spots} spots left`;
    const action=staff ? (c.booked?'Reserved · '+me.name:'Open') : button('book',i,c.booked?'Cancel booking':'Book class',c.booked?'':'lime');
    return line(c.name,details,action);
  }).join('') || '<p>No classes booked yet.</p>';
}
function join(){
  return `<section class="gateway"><div class="box auth stack"><h1>Join BAILE</h1>
  <p>Try a membership as Alex Reyes. No personal details or real payment required.</p>
  <label>Membership<select id="plan">${plans.map(([name,,price],i)=>`<option value="${i}" ${i===selected?'selected':''}>${name} · ${peso(price)}</option>`).join('')}</select></label>
  ${button('activate',0,'Activate demo pass '+icon('arrow-right'),'lime')}
  ${link('plans','Compare passes')}</div></section>`;
}
function login(){
  return `<section class="gateway"><div class="box auth stack"><h1>Welcome back</h1><p>Choose a demo account. All activity resets on refresh.</p>
  ${button('role',0,icon('id-card')+' Member','lime')}${button('role',1,icon('scan-line')+' Front desk')}${button('role',2,icon('layout-dashboard')+' Admin','dark')}</div></section>`;
}
function portal(){
  return `<div class="stack"><div class="demo-card">BAILE TRAINING CLUB · B-1001<h2>${me.name}</h2><p>${plans[me.plan][0]} · ${me.days} days remaining · ${me.inside?'Checked in':'Active'}</p>${link('schedule','Book a class','lime')}</div>
  ${panel('My bookings',schedule(false,true))}</div>`;
}
const pages = {dashboard:['Overview','layout-dashboard'], members:['Members','users'],attendance:['Check-ins','scan-line'],classes:['Classes','calendar-days'],payments:['Payments','wallet'],rates:['Plans','ticket']};
function checkButton(m,i){
  return m.days ? button('visit',i,m.inside?'Check out':'Check in',m.inside?'':'lime') : button('renew',i,'Renew');
}
function directory(){
  return `<input id="search" type="search" placeholder="Find a member…" aria-label="Find a member">
  <div id="directory">${members.map((m,i)=>line(m.name,`B-100${i+1} · ${plans[m.plan][0]} · ${m.days?m.days+' days left':'Expired'}`,checkButton(m,i))).join('')}</div><p id="empty" hidden>No matching members.</p>`;
}
function dashboard(){
  const active=members.filter(m=>m.days);
  const counts=[active.length,visits.length,members.filter(m=>m.inside).length,active.filter(m=>m.days<=7).length];
  const stats=['Active members','Check-ins today','Inside now','Expiring soon'].map((label,i)=>
    `<a class="box stat" href="#${['members','attendance','attendance','members'][i]}"><div class="row"><span class="tile">${icon(['users','scan-line','door-open','clock'][i])}</span>${icon('arrow-up-right')}</div><div>${label}</div><strong>${counts[i]}</strong><small>${['Current passes','Since midnight','Open visits','Within 7 days'][i]}</small></a>`).join('');
  const series=[3,5,2,4,6,4,visits.length], max=Math.max(...series);
  const bars=series.map((n,i)=>`<a href="#attendance" class="${i===6?'today':''}"><span style="height:${90*n/max}%"><i>${n}</i></span><small>${date(i-6).slice(0,3)}</small></a>`).join('');
  return `<section class="stats">${stats}</section><div class="columns">
  <section class="box graph"><div class="row"><h2>Gym attendance</h2>Last 7 days</div><div class="total">${series.reduce((a,b)=>a+b)} <span>check-ins</span></div><div class="plotwrap"><div class="plot" style="--count:7">${bars}</div></div></section>
  ${panel('Upcoming classes',classes.slice(0,3).map(c=>line(c.name,c.time+' · '+c.spots+' spots left')).join('')+link('classes','All classes'))}</div>
  ${panel('Inside now',inside())}`;
}
function inside(){
  return members.map((m,i)=>m.inside?line(m.name,'B-100'+(i+1),checkButton(m,i)):'').join('')||'<p>No open visits.</p>';
}
function staffPage(route){
  switch(route){
    case 'dashboard':return dashboard();
    case 'attendance':return panel('Inside now',inside()+link('members','Find a member','lime'))+panel('Today’s visits',visits.map(i=>line(members[i].name,'B-100'+(i+1))).join(''));
    case 'members':return panel('Member directory',directory());
    case 'classes':return panel('Upcoming sessions',schedule(true));
    case 'rates':return panel('Membership plans',plans.map(([name,,fee,desc])=>line(name,desc,peso(fee))).join(''));
    case 'payments':return panel('Record a renewal',`<div class="stack"><p>Simulated cash payment. No money will be charged.</p>
      <label>Member<select id="customer">${members.map((m,i)=>`<option value="${i}">${m.name}</option>`).join('')}</select></label>
      <label>Pass<select id="renew">${plans.map(([name,,price],i)=>`<option value="${i}">${name} · ${peso(price)}</option>`).join('')}</select></label>
      ${button('pay',0,'Record demo payment','lime')}</div>`)+panel('Today’s payments',payments.map(({i,plan})=>line(members[i].name,plans[plan][0],peso(plans[plan][2]))).join(''));
  }
}
function render(){
  const hash=location.hash.slice(1);
  const staff=Object.hasOwn(pages,hash);
  const route=staff||['schedule','portal','login','join'].includes(hash)?hash:'home';
  const title=staff?pages[route][0]:({schedule:'Class schedule',portal:'My membership',login:'Sign in',join:'Join BAILE',home:'Training Club'})[route];
  document.title=title+' · BAILE Demo';
  document.body.className=staff?'staff':['schedule','portal'].includes(route)?'club':'front';
  const strip=`<div class="demo-strip"><a href="/#portfolio">← Portfolio</a><span>Interactive demo</span><a href="#login">Try a role ↗</a></div>`;
  const toggle=`<button class="bare mobile" data-menu aria-label="Toggle menu" aria-expanded="false">${icon('menu')}</button>`;
  const heading=`<div class="heading"><div><h1>${title}</h1><p>${date(0)} · Manila time · Sample data</p></div></div>`;
  if(staff){
    const nav=Object.entries(pages).map(([key,[label,symbol]])=>`<a href="#${key}" ${route===key?'aria-current="page"':''}>${icon(symbol)}${label}</a>`).join('');
    $('#app').innerHTML=`<aside id="rail"><div class="row">${brand}${toggle}</div><div class="rail-title">Workspace</div><nav>${nav}</nav>
      <nav class="bottom"><a href="#home">${icon('globe')}View website</a><a href="#login">${icon('log-out')}Switch role</a></nav>
      <div class="person"><span class="avatar">BC</span><a href="#login">BAILE Club<small>${role==='Front desk'?role:'Admin'} demo</small></a></div></aside>
      <div class="veil" hidden data-close></div><div class="workspace">${strip}<header class="bar">${toggle}<div class="crumb">${icon('dumbbell')} BAILE Gym ${icon('chevron-right')} <b>${title}</b></div>${link('members',icon('scan-line')+' Check in','dark')}</header>
      <main class="main">${heading}${staffPage(route)}</main></div>`;
  }else{
    const views={home:()=>$('#landing').innerHTML,login,join,portal,schedule:()=>panel('Upcoming classes',schedule())};
    const club=document.body.className==='club';
    $('#app').innerHTML=strip+`<header class="publicbar">${brand}<nav id="links" aria-label="Main"><a href="#training">Training</a><a href="#plans">Memberships</a><a href="#schedule">Schedule</a></nav>
    <div class="actions"><a href="#login" class="signin">Sign in</a>${club?link('portal','My pass','lime'):link('join','Join BAILE '+icon('arrow-up-right'),'lime')}${toggle}</div></header>
    <main class="${club?'main':''}">${club?heading:''}${views[route]()}</main>
    <footer>${brand}<span>© BAILE Gym</span><a href="#schedule">Class schedule</a><a href="#login">Staff login</a></footer>`;
    if(route==='home'){
      $('#passes').innerHTML=plansHTML;
      $('.slidebar').hidden=false;
      slide=0;
    }
  }
  if(hash==='training'||hash==='plans')document.getElementById(hash).scrollIntoView();
  else window.scrollTo({top:0,behavior:'instant'});
}
function menu(open){
  document.body.classList.toggle('open',open);
  document.querySelectorAll('[data-menu]').forEach(b=>b.setAttribute('aria-expanded',String(open)));
  if($('.workspace')){
    $('.workspace').inert=open;
    $(open?'#rail [data-menu]':'.bar [data-menu]').focus();
  }
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
matchMedia('(max-width:950px)').addEventListener('change',()=>menu(false));
document.addEventListener('input',e=>{
  if(e.target.id!=='search')return;
  const rows=[...document.querySelectorAll('#directory .demo-line')];
  rows.forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(e.target.value.toLowerCase().trim()));
  $('#empty').hidden=rows.some(r=>!r.hidden);
});
document.addEventListener('click',e=>{
  if(e.target.closest('[data-menu],[data-close]'))return menu(!document.body.classList.contains('open'));
  if(e.target.closest('a')&&document.body.classList.contains('open'))menu(false);
  const b=e.target.closest('button');
  if(!b)return;
  const i=Number(b.dataset.index);
  if(b.dataset.slide){
    slide=(slide+Number(b.dataset.slide)+3)%3;
    $('#hero-photo').src=[15,22,2][slide]+'.webp';
    $('#pos').textContent='0'+(slide+1);
    return;
  }
  switch(b.dataset.action){
    case 'role':
      role=['Member','Front desk','Admin'][i];
      location.hash=i?'dashboard':'portal';
      break;
    case 'choose':selected=i;location.hash='join';break;
    case 'activate':
      selected=Number($('#plan').value);
      me.plan=selected;
      me.days=plans[selected][1];
      location.hash='portal';
      notify('Demo pass activated');
      break;
    case 'book':{
      const c=classes[i];
      if(!c.booked&&!c.spots)return notify('Class full');
      c.booked=!c.booked;
      c.spots+=c.booked?-1:1;
      notify(c.booked?'Class booked for Alex Reyes':'Booking cancelled');
      if(location.hash==='#portal')render();
      else b.closest('.demo-line').outerHTML=line(c.name,`${date(c.day)} · ${c.time} · Coach ${c.coach} · ${c.spots} spots left`,button('book',i,c.booked?'Cancel booking':'Book class',c.booked?'':'lime'));
      break;
    }
    case 'visit':{
      const m=members[i];
      m.inside=!m.inside;
      if(m.inside)visits.unshift(i);
      notify(m.name+(m.inside?' checked in':' checked out'));
      if($('#directory'))b.outerHTML=checkButton(m,i);
      else render();
      break;
    }
    case 'renew':
      location.hash='payments';
      window.addEventListener('hashchange',()=>{ $('#customer').value=i; },{once:true});
      break;
    case 'pay':{
      const i=Number($('#customer').value),plan=Number($('#renew').value);
      members[i].plan=plan;
      members[i].days+=plans[plan][1];
      payments.unshift({i,plan});
      render();
      notify('Demo payment recorded for '+members[i].name);
      break;
    }
  }
});
window.addEventListener('hashchange',render);
render();
