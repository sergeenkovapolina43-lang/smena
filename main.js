function fit(){
 const scale=document.documentElement.clientWidth/1920
 document.body.style.setProperty('--scale',scale)
}
fit()
addEventListener('resize',fit)
const get=id=>document.querySelector('[data-id="'+id+'"]')
const dialog=document.querySelector('dialog'), article=document.querySelector('article')
function show(title,description){
 article.replaceChildren()
 const h=document.createElement('h2')
 h.textContent=title
 article.append(h,description)
 dialog.showModal()
}
function button(label,fn,cls='action'){
 const b=document.createElement('button')
 b.textContent=label;b.onclick=fn;b.className=cls
 return b
}
function activate(id,fn){
 const p=get(id),b=button(p.textContent.trim(),fn,'')
 b.style.cssText=p.style.cssText;b.dataset.id=id;p.replaceWith(b)
 return b
}
const answers=[
 'Попробуй другую задачу. Понять, что тебе не подходит, тоже полезно.',
 'Например, на пробе по дизайну ты соберёшь первый экран сайта.',
 'Да. Начни с простой задачи, а практик поможет разобраться в деталях.',
 'Практик из выбранной сферы. Он объяснит задачу и обсудит с тобой решение.',
 'Ты решаешь сам. Проба поможет понять, чем тебе интересно заниматься.',
 'Запиши впечатления и реши, хочешь ли продолжить или сменить направление.'
]
const questions=[...document.querySelectorAll('#faq p')].filter(p=>p.textContent.trim().length>2)
questions.forEach((question,i)=>{
 const number=question.previousElementSibling
 const box=number.previousElementSibling
 const card=document.createElement('button')
 card.className='notice'
 card.style.cssText=box.style.cssText
 card.style.setProperty('--paper',box.style.background)
 card.style.background='transparent'
 const front=document.createElement('span'),back=document.createElement('span')
 front.className='face'
 back.className='face answer'
 back.textContent=answers[i]
 number.removeAttribute('style')
 question.removeAttribute('style')
 front.append(number,question)
 card.append(front,back)
 box.replaceWith(card)
 let pinned=false
 function flip(open){
  card.setAttribute('aria-expanded',open)
  back.hidden=false
  back.setAttribute('aria-hidden',!open)
 }
 flip(false)
 card.onpointerenter=e=>{if(e.pointerType==='mouse')flip(true)}
 card.onpointerleave=()=>flip(pinned)
 card.onclick=()=>{pinned=!pinned;flip(pinned)}
 card.onkeydown=e=>{if(e.key==='Escape'){pinned=false;flip(false)}}
})
let choice
const options=[1117,1119,1121].map(n=>activate('254:'+n,()=>select(n)))
function select(n){
 choice=n
 options.forEach((b,i)=>{
 const active=n===1117+2*i
 b.setAttribute('aria-pressed',active)
 get('254:'+(1116+2*i)).style.background=active?'#007aff':'#cadbf2'
 })
}
function save(k,v){
 try{localStorage.setItem(k,v);return true}catch{return false}
}
try{if(localStorage.smenaResult)select(+localStorage.smenaResult)}catch{}
activate('230:2679',()=>show('Пример первого экрана','Для сайта велопроката подойдёт заголовок «Выбери велосипед для прогулки», фотография велосипедов и кнопка «Посмотреть модели».'))
activate('230:2681',()=>{
 show('Собери первый экран','Представь, что делаешь сайт для книжного клуба. Какой заголовок, фотография и кнопка помогут новичку прийти на встречу?')
 const field=document.createElement('textarea')
 field.style='width:100%;height:130px;font:inherit;margin-top:12px'
 field.placeholder='Моя идея'
 try{field.value=localStorage.smenaTask||''}catch{}
 article.append(field,button('Сохранить идею',()=>show('Моя идея',save('smenaTask',field.value)?'Сохранено в этом браузере.':'Сохранение недоступно.')))
})
const signup=document.querySelector('#newsletter')
signup.addEventListener('submit',event=>{
 event.preventDefault()
 signup.querySelector('output').textContent='Спасибо за интерес к проекту «Смена»!'
})

// Coordinates use the unscaled 1920 × 1080 desktop.
const desktop=document.querySelector('.desktop')
const folder=desktop.querySelector('.finder')
const title=folder.querySelector('h2')
const promptTitle=title.textContent
const statusText=folder.querySelector('[role=status]')
const files=[...desktop.querySelectorAll('.file')]
const home=new Map(files.map(f=>[f,[f.offsetLeft,f.offsetTop]]))
const clamp=(v,max)=>Math.max(0,Math.min(v,max))
let chosen=[],drag=null,feedback
try{
 for(const id of JSON.parse(localStorage.smenaJobs||'[]')){
  const file=files.find(f=>f.lastElementChild.textContent===id||f.dataset.name===id)
  if(file&&!chosen.includes(file)&&chosen.length<3)chosen.push(file)
 }
}catch{}
function place(el,x,y){
 el.style.left=x+'px'
 el.style.top=y+'px'
}
function arrange(){
 files.forEach(f=>{
  const i=chosen.indexOf(f)
  f.classList.toggle('saved',i>=0)
  f.setAttribute('aria-pressed',i>=0)
  if(i<0)place(f,...home.get(f))
  else place(f,folder.offsetLeft+82+i*300,folder.offsetTop+142)
 })
}
function updateTitle(saved=true){
 const complete=chosen.length===3
 const next=complete?(saved?'Твой выбор сохранён':'Три профессии выбраны'):promptTitle
 if(title.textContent===next)return
 title.textContent=next
 title.classList.toggle('complete',complete)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  title.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:350,easing:'ease-out'})
}
function change(f,inside){
 clearTimeout(feedback)
 statusText.textContent=''
 if(inside&&!chosen.includes(f)){
  if(chosen.length===3){
   statusText.textContent='Сначала убери одну карточку'
   feedback=setTimeout(()=>statusText.textContent='',1800)
  }else chosen.push(f)
 }
 if(!inside)chosen=chosen.filter(item=>item!==f)
 arrange()
 updateTitle(save('smenaJobs',JSON.stringify(chosen.map(item=>item.lastElementChild.textContent))))
}
function point(e){
 const r=desktop.getBoundingClientRect()
 return [(e.clientX-r.left)*desktop.offsetWidth/r.width,(e.clientY-r.top)*desktop.offsetHeight/r.height]
}
function insideFolder(e){
 const r=folder.getBoundingClientRect()
 return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
}
desktop.addEventListener('pointerdown',e=>{
 const target=e.target.closest('.file')
 if(!target||drag||e.button!==0)return
 const item=target
 const [x,y]=point(e)
 drag={item,id:e.pointerId,x,y,left:item.offsetLeft,top:item.offsetTop}
 target.setPointerCapture(e.pointerId)
})
desktop.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const [x,y]=point(e),{item,left,top}=drag
 const dx=x-drag.x,dy=y-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<5)return
 drag.moved=true
 item.classList.add('dragging')
 place(item,left+dx,top+dy)
 folder.classList.toggle('over',insideFolder(e))
 folder.classList.toggle('full',chosen.length===3&&!chosen.includes(item))
})
function finish(e){
 if(!drag||drag.id!==e.pointerId)return
 const {item,moved}=drag
 drag=null
 folder.classList.remove('over','full')
 item.classList.remove('dragging')
 if(e.type==="pointerup")change(item,moved?insideFolder(e):!chosen.includes(item))
 else arrange()
 responsiveLayout()
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])desktop.addEventListener(type,finish)
desktop.addEventListener('keydown',e=>{
 if(drag)return
 const f=e.target.closest('.file')
 if(f&&['Enter',' '].includes(e.key)){
  e.preventDefault()
  if(!e.repeat){change(f,!chosen.includes(f));responsiveLayout()}
 }
})
arrange()
updateTitle()

// Keep Figma's percentage coordinates relative to the whole artboard.
function layer(node,origin){
 node.style.display='block'
 node.style.inset='0'
 node.style.transformOrigin=origin
 node.classList.add('motion-layer')
 return node
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const panel=layer(get('254:1105'),'65% 60%')
const resultStage=panel.parentElement
const message=document.createElement('span')
message.className='result-feedback'
message.setAttribute('role','status')
resultStage.append(message)
function revealResult(){
 panel.animate([
  {opacity:0,transform:'translateY(105px) scale(.8)'},
  {opacity:1,transform:'translateY(-13px) scale(1.025)',offset:.7},
  {opacity:1,transform:'none'}
 ],{delay:350,duration:570,easing:'ease-out',fill:'backwards'})
}
const saveResult=activate('254:1123',async()=>{
 if(!choice){message.textContent='Сначала выбери впечатление';options[0].focus({preventScroll:true});return}
 if(!save('smenaResult',choice)){message.textContent='Браузер не разрешил сохранить результат';return}
 panel.inert=true
 if(!reduced.matches)await panel.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(60px) scale(.86)'}],{duration:300,easing:'ease-in'}).finished
 panel.hidden=true
 panel.inert=false
 message.textContent=''
})
options.forEach((b,i)=>{
 b.addEventListener('click',()=>message.textContent='')
 const dot=get('254:'+(1116+2*i))
 dot.style.pointerEvents='auto'
 dot.style.cursor='pointer'
 dot.onclick=()=>b.click()
})
get('254:1122').style.pointerEvents='auto'
get('254:1122').style.cursor='pointer'
get('254:1122').onclick=()=>saveResult.click()

// Each unique profession has one moving suspension point.
const rail=document.createElement('div')
rail.className='rail'
resultStage.insertBefore(rail,panel)
for(let i=0;i<7;i++){
 const n=1020+i*4
 const hanger=document.createElement('div')
 hanger.className='hanger'
 hanger.style.transformOrigin=get('254:' + n).style.left+' 245px'
 hanger.style.animationDelay=(-i*1.14)+'s'
 hanger.style.animationDuration=(3.6+i%3*.38)+'s'
 for(let k=0;k<4;k++)hanger.append(get('254:'+(n+k)))
 rail.append(hanger)
}
const originals=[...rail.children]
const seen=new Set(originals.map(node=>node.querySelector('img[src$=".webp"]').src))
const sources=[...files.slice(5).map(f=>f.firstElementChild),get('254:666').firstElementChild.firstElementChild]
for(const source of sources){
 const img=source.querySelector('img[src$=".webp"]')
 if(!img||seen.has(img.src))continue
 seen.add(img.src)
 const h=originals[rail.children.length%7].cloneNode(true)
 const card=h.children[2].firstElementChild.firstElementChild
 card.style.background=source.style.background
 card.querySelector('img').src=img.src
 for(const suffix of ['1:6','1:8']){
  card.querySelector('[data-id$="'+suffix+'"]').textContent=source.querySelector('[data-id$="'+suffix+'"]').textContent
 }
 h.querySelectorAll('[data-id]').forEach(n=>n.removeAttribute('data-id'))
 rail.append(h)
}
const gap=264.93
for(const [i,h] of [...rail.children].entries()){
 const carrier=document.createElement('div')
 carrier.className='carrier'
 const offset=i*gap
 carrier.style.left=offset+'px'
 h.style.left=-(i%7)*gap+'px'
 h.replaceWith(carrier)
 carrier.append(h)
}
const windows=['2660','2682','2697','2712','2717','2722'].map((id,i)=>
 layer(get('230:'+id),['42% 55%','73% 27%','69% 64%','8% 10%','19% 10%','29% 10%'][i]))
const pairs=[[664,1380,-385,-135],[665,1379,-465,164],[666,1382,464,-146],[667,1381,473,158]]
const swings=rail.getAnimations({subtree:true})
const scenes=[]
function pin(id,travel,render){
 const element=document.getElementById(id)
 const track=document.createElement('div')
 track.className='track'
 track.style.setProperty('--distance',(travel*2)+'svh')
 track.style.background=['format','result'].includes(id)?'white':'#007aff'
 element.before(track)
 track.append(element)
 const scene={element,track,render,progress:-1}
 scenes.push(scene)
 return scene
}
function sequence(id,travel,build){
 const el=document.getElementById(id)
 build()
 const animations=el.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations===1)
 const duration=Math.max(...animations.map(a=>a.effect.getComputedTiming().endTime))
 animations.forEach(a=>{a.pause();a.currentTime=0})
 pin(id,travel,p=>{
  for(const a of animations)a.currentTime=p*duration
  if(id==='result'){
   panel.inert=p<.47
   rail.style.setProperty('--drift',(-p*1520)+'px')
   for(const a of swings){
    a.pause()
    a.currentTime=p*8000
   }
  }
  if(id==='example')el.inert=p<.35
 })
}
sequence('notes',72,()=>{
 pairs.forEach(([c,h,x,y],i)=>{
  const frames=[{translate:x+'px '+y+'px'},{translate:-x*.025+'px '+(-y*.025)+'px',offset:.8},{translate:'0px 0px'}]
  for(const node of [get('254:'+c),get('215:'+h)])node.animate(frames,{duration:1120,delay:[0,170,95,255][i],fill:'backwards',easing:'cubic-bezier(.27,.05,.22,1)'})
 })
})
sequence('result',93,revealResult)
sequence('example',78,()=>{
 windows.forEach((node,i)=>{
  const x=[-135,155,100,-65,35,75][i],y=[92,-63,84,-58,-77,-52][i]
  node.animate([
   {opacity:0,transform:'translate('+x+'px,'+y+'px) scale(.85)'},
   {opacity:1,transform:'translate('+(-x*.18)+'px,'+(-y*.2)+'px) scale(1.025)',offset:.53},
   {opacity:1,transform:'translate('+x*.06+'px,5px) scale(.994)',offset:.79},
   {opacity:1,transform:'none'}
  ],{duration:760,delay:[80,225,370,0,85,155][i],fill:'backwards',easing:'ease-out'})
 })
})

// Stationary hit areas prevent a retreating hand from retriggering itself.
const handZones=[
 'polygon(0 4%, 19% 16%, 26% 32%, 21% 40%, 9% 29%, 0 22%)',
 'polygon(0 81%, 17% 72%, 29% 78%, 24% 95%, 0 100%)',
 'polygon(100% 4%, 81% 16%, 72% 33%, 78% 39%, 90% 29%, 100% 22%)',
 'polygon(100% 81%, 83% 72%, 70% 78%, 75% 95%, 100% 100%)'
]
pairs.forEach(([c,h,x,y],i)=>{
 const zone=document.createElement('div')
 zone.className='hand-zone'
 zone.style.clipPath=handZones[i]
 const parts=[get('254:'+c),get('215:'+h)]
 for(const part of parts){
  part.classList.add('reach')
  part.style.setProperty('--retreat', 'translate('+x*.52+'px,'+y*.52+'px)')
 }
 zone.onpointerenter=e=>{
  if(e.pointerType==='mouse')parts.forEach(p=>p.classList.add('pulled'))
 }
 zone.onpointerleave=zone.onpointercancel=()=>parts.forEach(p=>p.classList.remove('pulled'))
 parts[0].parentElement.append(zone)
})

// Type the heading in place, then extend the selection from left to right.
const words=[get('215:1548'),get('230:2211'),get('230:2212')]
const highlight=get('215:1545'), detail=get('314:971')
const startMarks=[get('215:1546'),get('215:1549')]
const endMarks=[get('215:1547'),get('215:1550')]
sequence('format',112,()=>{
 let delay=135
 for(const word of words){
  const leaves=word.children.length?[...word.children]:[word]
  for(const leaf of leaves){
   const letters=Array.from(leaf.textContent.trim())
   leaf.textContent=''
   if(leaf===leaves[1])leaf.append(' ')
   for(const letter of letters){
    const glyph=document.createElement('span')
    glyph.textContent=letter
    leaf.append(glyph)
    glyph.animate([{opacity:0},{opacity:1}],{duration:20,delay,fill:'backwards'})
    delay+=letter===' '?36:62
   }
  }
 }
 delay+=100
 const timing={delay,duration:450,easing:'cubic-bezier(.36,0,.2,1)',fill:'backwards'}
 highlight.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],timing)
 startMarks.forEach(el=>el.animate([{opacity:0},{opacity:1}],{delay,duration:90,fill:'backwards'}))
 endMarks.forEach(el=>el.animate([{translate:'-401px 0',opacity:0},{opacity:1,offset:.12},{translate:'0px 0',opacity:1}],timing))
 detail.animate([{transform:'translateY(38px)',opacity:0},{transform:'none',opacity:1}],{delay:delay+410,duration:470,easing:'ease-out',fill:'backwards'})
})

// The red card has a separate portrait layer in Figma.
const redCard=document.createElement('div')
redCard.style.cssText='position:absolute;inset:0;transform-origin:746px 281px'
get('254:632').before(redCard)
redCard.append(get('254:632'),get('311:886'))
const flying=[get('254:652'),get('254:642'),redCard,get('254:622')]
get('215:1107').style.zIndex=2
const launchPoints=[[1646,188],[1218,399],[746,281],[324,580]]
sequence('time',83,()=>{
 flying.forEach((card,i)=>{
  const [x,y]=launchPoints[i]
  const dx=380-x,dy=887-y
  const pose=(a,b,r,s)=>'translate('+a+'px,'+b+'px) rotate('+r+'deg) scale('+s+')'
  card.animate([
   {transform:pose(dx,dy,-15,.39),opacity:0},
   {transform:pose(dx*.95,dy-155,-10,.54),opacity:1,offset:.18},
   {transform:pose(dx*.55,dy*.28-105,8,.93),opacity:1,offset:.48},
   {transform:pose(-dx*.015,-16,-2,1.02),opacity:1,offset:.8},
   {transform:'none',opacity:1}
  ],{delay:120+i*145,duration:1170-i*65,easing:'cubic-bezier(.29,.11,.21,1)',fill:'backwards'})
 })
})

// Hero rig. Coordinates are in the illustration's 544 × 680 reference space.
const hero=get('313:916')
const portrait=hero.querySelector('img')
const deck=['314:962','313:937','313:928','313:918'].map(get)
const beats=[600,1000,1400,1800]
const canvas=document.createElement('canvas')
canvas.width=innerWidth<700?640:1024
canvas.height=Math.round(canvas.width*360/544)
const ctx=canvas.getContext('2d')
const smooth=t=>{t=clamp(t,1);return t*t*(3-2*t)}
function poseAt(x,y,shake,lean){
 const arm=smooth((x-202)/65)*smooth((265-y)/42)*smooth((x+y-323)/25)
 const body=smooth((347-y)/160)
 const angle=.057*shake*arm+.015*lean*body
 const cos=Math.cos(angle),sin=Math.sin(angle)
 const dx=x-308,dy=y-144
 return [308+dx*cos-dy*sin+shake*arm*3+lean*body*2,
         144+dx*sin+dy*cos+shake*arm*6+lean*body*1.6]
}
// Map each triangle to the posed joints. All points on the laptop
// share one rigid rotation, with the bend confined to the sleeves.
const xs=[0,125,179,201,211,219,228,237,246,257,269,430]
const ys=[0,63,94,106,118,129,140,151,166,184,204,222,235,247,261,283,310,345,360]
function drawPose(shake,lean){
 const scale=canvas.width/544
 ctx.resetTransform()
 ctx.clearRect(0,0,canvas.width,canvas.height)
 const points=ys.map(y=>xs.map(x=>poseAt(x,y,shake,lean)))
 function triangle(a,b,c,x,y,w,h){
  const u=(b[0]-a[0])/w,v=(b[1]-a[1])/w
  const p=(c[0]-a[0])/h,q=(c[1]-a[1])/h
  ctx.save()
  ctx.setTransform(scale*u,scale*v,scale*p,scale*q,scale*(a[0]-x*u-y*p),scale*(a[1]-x*v-y*q))
  const sx=Math.sign(w)*.65,sy=Math.sign(h)*.65
  ctx.beginPath()
  ctx.moveTo(x-sx,y-sy)
  ctx.lineTo(x+w+sx*2,y-sy)
  ctx.lineTo(x-sx,y+h+sy*2)
  ctx.closePath()
  ctx.clip()
  const x0=Math.max(0,Math.min(x,x+w)-3),y0=Math.max(0,Math.min(y,y+h)-3)
  const sw=Math.abs(w)+6,sh=Math.abs(h)+6,k=portrait.naturalWidth/544
  ctx.drawImage(portrait,x0*k,y0*k,sw*k,sh*k,x0,y0,sw,sh)
  ctx.restore()
 }
 for(let j=1;j<ys.length;j++)for(let i=1;i<xs.length;i++){
  const w=xs[i]-xs[i-1],h=ys[j]-ys[j-1]
  const a=points[j-1][i-1],b=points[j-1][i],c=points[j][i-1],d=points[j][i]
  triangle(a,b,c,xs[i-1],ys[j-1],w,h)
  triangle(d,c,b,xs[i],ys[j],-w,-h)
 }
}
const heroPanel=get('313:908')
let playing=false
async function toss(){
 if(playing||reduced.matches)return
 playing=true
 try{
  await portrait.decode()
  if(!heroPanel.getBoundingClientRect().bottom||reduced.matches)return
  let started,previous=-100
  const flights=deck.map((card,i)=>{
   const dx=1004-card.offsetLeft-card.offsetWidth/2
   const dy=522-card.offsetTop-card.offsetHeight/2
   const turn=[-95,64,-68,60][i]
   const frame=(x,y,r,s)=>'translate('+x+'px,'+y+'px) rotate('+r+'deg) scale('+s+')'
   return card.animate([
    {transform:frame(dx,dy,turn,.28),opacity:0},
    {transform:frame(dx*.82,dy*.92-30,turn*.85,.6),opacity:1,offset:.15},
    {transform:frame(dx*.35,dy*.66-74,turn*.42,.97),opacity:1,offset:.43},
    {transform:frame(-8,9,-4,1.04),opacity:1,offset:.83},
    {transform:'none',opacity:1}
   ],{delay:(beats[i]-65)*1.32,duration:(1060-i*65)*1.32,easing:'cubic-bezier(.27,.18,.22,1)',fill:'backwards'})
  })
  deck.forEach(c=>c.style.visibility='')
  if(ctx){
   portrait.after(canvas)
   portrait.style.clipPath='inset(52.9% 0 0)'
  }
  await new Promise(resolve=>{
   function tick(now){
    if(started===undefined)started=now
    const t=(now-started)/1.32
    if(t>2680||reduced.matches||heroPanel.getBoundingClientRect().bottom<0){
     flights.forEach(f=>f.finish())
     resolve();return
    }
    const envelope=smooth(t/450)*smooth((2240-t)/450)
    const shake=Math.cos((t-600)*Math.PI/200)*envelope
    const lean=-Math.sin(t*Math.PI/1280)*smooth((2620-t)/650)
    if(ctx){if(now-previous>=30){drawPose(shake,lean);previous=now}}
    else hero.style.rotate=(shake*.55+lean*.7)+'deg'
    requestAnimationFrame(tick)
   }
   requestAnimationFrame(tick)
  })
 }finally{
  canvas.remove()
  portrait.style.clipPath=''
  hero.style.rotate=''
  deck.forEach(c=>c.style.visibility='')
  playing=false
 }
}
if(!reduced.matches){
 deck.forEach(c=>c.style.visibility='hidden')
 const coverObserver=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting)toss()
 },{threshold:.12})
 coverObserver.observe(heroPanel)
}

// Scrub the actual curve with scroll, including the two loops.
const curve=document.getElementById('profession-curve')
const ribbon=document.getElementById('cards')
const lengthPx=curve.getTotalLength()
const stops=[[205,.08],[213,.14],[197,.16],[230,.26],[218,.40],[193,.64],[242,.73]]
 .map(([id,at])=>({card:get('246:'+id),at}))
curve.style.strokeDasharray=lengthPx+' '+(lengthPx+90)
pin('cards',125,progress=>{
 curve.style.strokeDashoffset=lengthPx*(1-progress)
 curve.style.visibility=progress===0?'hidden':'visible'
 for(const {card,at} of stops){
  const t=smooth((progress-at)/.085)
  card.style.opacity=t
  card.style.transform=t===1?'none':'translateY('+((1-t)*28)+'px) scale('+(0.87+t*.13)+')'
 }
})

// Native scrolling drives every timeline. The sticky frame releases at the end.
let pending=0
function sizeScenes(){
 for(const {track,element} of scenes){
  const height=Number(element.style.getPropertyValue('--h'))
  const scale=Math.min(document.documentElement.clientWidth/1920,reduced.matches?Infinity:innerHeight/height)
  element.style.width=1920*scale+'px'
  element.style.setProperty('--scale',scale)
  const gap=Math.max(0,(innerHeight-scale*height)/2)
  track.style.setProperty('--rest',gap+'px')
 }
 updateScenes()
}
function updateScenes(){
 pending=0
 const values=scenes.map(({track,element})=>{
  if(reduced.matches)return 1
  const r=track.getBoundingClientRect()
  return clamp(-r.top/Math.max(1,r.height-innerHeight),1)
 })
 scenes.forEach((s,i)=>{
  if(s.progress===values[i])return
  s.progress=values[i]
  s.render(s.progress)
 })
}
function queueScenes(){
 if(!pending)pending=requestAnimationFrame(updateScenes)
}
addEventListener('scroll',queueScenes,{passive:true})
addEventListener('resize',sizeScenes)
addEventListener('pageshow',responsiveLayout)
reduced.addEventListener('change',sizeScenes)
sizeScenes()

function group(nodes,name=''){
 const wrap=document.createElement('div')
 wrap.className='scene-group '+name
 nodes[0].before(wrap)
 wrap.append(...nodes)
 return wrap
}
const coverArt=group([hero,...deck],'hero-picture')
const laptop=group([...get('271:854').children].filter(n=>n!==signup),'laptop-picture')
const note=group([get('215:1356')])
const limbs=pairs.map(([c,h],i)=>group([get('254:'+c),get('215:'+h),document.querySelectorAll('.hand-zone')[i]]))
const popupGroup=group([panel])
const exampleGroups=windows.map(w=>group([w]))
const wordGroup=group([get('230:2213')])
const phone=get('215:1299')
const notices=[...document.querySelectorAll('.notice')]
const basePositions=notices.map(b=>b.style.cssText)
function transformGroup(el,x,y,s=1){
 el.style.transform='translate('+x+'px,'+y+'px) scale('+s+')'
}
function responsiveLayout(){
 const width=document.documentElement.clientWidth
 const narrow=width<=1100,small=width<=680
 
 const dimensions={
  home:small?[1370,2090]:[1920,1080],format:[1300,1240],time:[1920,1850],
  cards:[1920,1080],notes:[1250,1360],result:[1000,1270],
  example:[900,1890],faq:[1180,small?1970:1720],
  jobs:small?[1010,2350]:[1520,1630]
 }
 for(const [id,[w,h]] of Object.entries(dimensions)){
  const section=document.getElementById(id)
  const art=section.querySelector('.art')
  const pinScene=section.parentElement.classList.contains('track')
  const base=narrow? w:1920
  const height=narrow?h:+section.style.getPropertyValue('--h')
  const z=Math.min(width/base,pinScene&&!reduced.matches?innerHeight/height:Infinity)
  section.style.width=base*z+'px'
  section.style.height=height*z+'px'
  section.style.setProperty('--scale',z)
  art.style.top='0'
  if(pinScene)section.parentElement.style.setProperty('--rest',Math.max(0,(innerHeight-z*height)/2)+'px')
 }
 for(const node of [coverArt,note,...limbs,popupGroup,...exampleGroups,wordGroup,laptop])node.style.transform=''
 const footer=document.getElementById('end')
 if(narrow){if(signup.parentElement!==footer)footer.prepend(signup)}
 else if(signup.parentElement===footer)get('271:854').append(signup)
 notices.forEach((b,i)=>b.style.cssText=basePositions[i])
 phone.style.transform=''
 get('314:971').style.marginLeft=''
 for(const node of [rail,get('254:1019')])node.style.marginTop=''
 desktop.style.background='white'
 desktop.style.height=narrow?dimensions.jobs[1]+'px':'1080px'
 desktop.style.width=narrow?dimensions.jobs[0]+'px':'1920px'
 folder.style.left=folder.style.top=''
 files.forEach(f=>f.style.transform='')
 if(narrow){
  if(small)transformGroup(coverArt,-680,902,1.09)
  transformGroup(wordGroup,-310,-107)
  detail.style.marginLeft='-310px'
  transformGroup(note,-452,-22,1.16)
  note.style.zIndex=1
  const coords=[[-67,-76],[-116,407],[-380,-76],[-398,407]]
  limbs.forEach((el,i)=>transformGroup(el,...coords[i],.88))
  transformGroup(popupGroup,-774,65,.99)
  rail.style.marginTop=get('254:1019').style.marginTop='-198px'
  const layouts=[[-370,59,1.07],[-1150,1080,1.17],[-1270,851,1.3],[45,3,1.15],[82,3,1.15],[120,3,1.15]]
  exampleGroups.forEach((el,i)=>transformGroup(el,...layouts[i]))
  phone.style.transform='translate(-395px,'+(dimensions.faq[1]-1110)+'px)'
  notices.forEach((b,i)=>{
   const row=Math.floor(i/2)
   Object.assign(b.style,{left:(i%2?666:34)+'px',width:'480px',height:(small?435:373)+'px',top:(72+row*(small?598:513)+(i%2?105:0))+'px'})
  })
  const cell=small?166:167
  const cols=small?6:9
  const rows=36/cols
  folder.style.left=(dimensions.jobs[0]-922)/2+'px'
  folder.style.top=(small?923:578)+'px'
  files.forEach((f,i)=>{
   const row=Math.floor(i/cols)
   const scale=small?1.54:1.55
   const x=(dimensions.jobs[0]-cols*cell)/2+(i%cols+.5)*cell-37*scale
   const y=65+row*(small?292:248)+(row>=rows/2?(small?515:505):0)
   if(!chosen.includes(f)){place(f,x,y);f.style.transform='scale('+scale+')'}
  })
  const ratio=Math.min(width,660)/1150
  transformGroup(laptop,(width-2680*ratio)/2,0,ratio)
  const wrapper=footer.querySelector('.art')
  wrapper.style.height=(1080*ratio)+'px'

 }else{
  note.style.zIndex=''
  footer.querySelector('.art').style.height=''
  files.forEach(f=>{if(!chosen.includes(f))place(f,...home.get(f))})
 }
 chosen.forEach((f,i)=>{f.style.transform='';place(f,folder.offsetLeft+82+i*300,folder.offsetTop+142)})
 updateScenes()
}
addEventListener('resize',responsiveLayout)
reduced.addEventListener('change',responsiveLayout)
responsiveLayout()
