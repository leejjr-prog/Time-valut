import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/manrope/latin-500.css'
import '@fontsource/manrope/latin-700.css'
import {createIcons,CarFront,Swords,Clapperboard,BookOpen,Gamepad2,BookMarked,Pencil,ChevronsDown,ArrowLeft,ArrowRight,X} from 'lucide'
import {gsap} from 'gsap'
import {favorites,chapters} from './data'
import {play,volume} from './sound'
const $=s=>document.querySelector(s),el=id=>document.getElementById(id)
const nav=$('nav'),dialog=$('dialog'),stage=el('stage'),cover=el('cover'),auto=el('auto'),media=el('media'),heading=$('h1')
const num=i=>'0'+(i+1), clamp=n=>Math.min(1,Math.max(n,0))
let rotation=0,drag=null
let c=0,r=0,item,target=0,progress={p:0},render3d,enabled=false,played=false,poster,layers
gsap.ticker.lagSmoothing(0)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const read=(a,b)=>JSON.parse(localStorage.getItem('timevault-personal-'+a+b))||favorites[a][b]
const base=new URL(import.meta.env.BASE_URL, document.baseURI).href
const art=(a,b,it)=>it[3]||base+(a?'art'+(a===5?8+b:(a-1)*5+b):'car'+b)+'.webp'
chapters.forEach((name,i)=>{
 let tab=document.createElement('button')
 tab.style.setProperty('--image','url('+base+'card'+i+'.webp)')
 tab.innerHTML='<i data-lucide="'+['car-front','swords','clapperboard','book-open','gamepad-2','book-marked'][i]+'"></i>'+name
 tab.onclick=()=>select(i,0)
 nav.append(tab)
 el('category').add(new Option(name,i))

})
createIcons({icons:{CarFront,Swords,Clapperboard,BookOpen,Gamepad2,BookMarked,Pencil,ChevronsDown,ArrowLeft,ArrowRight,X}})
const last=()=>favorites[c].length-1
const angles=Array.from({length:8},(_,i)=>{
 const image=new Image()
 image.src=base+'turn'+i+'.webp'
 return image
})
function select(a,b,p=0,animate=true){
 if(!favorites[a]?.[b])return
 gsap.killTweensOf(progress)
 rotation=0;drag=null;c=a;r=b;target=progress.p=p;played=false
 item=read(c,r)
 Array.from(nav.children).forEach((btn,i)=>btn.setAttribute('aria-current',i===c))
 el('chapter').textContent='Chapter '+num(c)
 $('em').textContent=c===5?'Joint #1':num(r)
 el('total').textContent=c===5?'':' / '+num(last())
 document.body.classList.toggle('novels',c===5)
 el('chapter').textContent+=c===5?' · Joint #1':''
 el('prev').disabled=r===0
 el('next').disabled=r===last()
 $('strong').textContent=item[1]
 $('p').textContent=item[2]
 stage.hidden=!!c
 media.hidden=!c
 const url='url("'+art(c,r,item)+'")'
 auto.style.backgroundImage=url
 if(c){
 media.style.setProperty('--art',url)
 media.innerHTML='<div class="poster '+['','anime','movies','manga','games','novel'][c]+'"></div>'+(c===4?'<div class="pad"></div>':'')
 poster=$('.poster')
 layers=Array.from({length:c===1?6:c===5?1:2},(_,i)=>{
 const part=document.createElement('i')
 if(c===5)part.style.transformOrigin="left"
 else if(c===1)part.style.clipPath='polygon(0 '+(i*22-12)+'%,100% '+(i*22-33)+'%,100% '+(i*22-10)+'%,0 '+(i*22+11)+'%)'
 else if(c===3){
 const edge=Array.from({length:31},(_,k)=>(50+Math.sin(k*42)*3)+'% '+k*100/30+'%').join(',')
 part.style.clipPath='polygon('+i*100+'% 0,'+edge+','+i*100+'% 100%)'
 }else part.style.clipPath='inset(0 '+(i?0:49.8)+'% 0 '+(i?49.8:0)+'%)'
 poster.append(part)
 return part
 })
 }
 draw()
 if(animate&&!reduced)gsap.fromTo('#world',{opacity:0,scale:1.035},{opacity:1,scale:1,duration:.55,overwrite:true})
}
function draw(){
 const p=progress.p,show=p>.45
 document.body.classList.toggle("open",show)
 heading.textContent=show?item[0]:chapters[c]

 heading.className=show?(item[0].length>24?'item extended':'item'):c===3?'long':''
 heading.style.opacity=clamp(Math.abs(.45-p)*8)
 el('notes').style.display=show?'block':'none'
 el('notes').style.opacity=clamp((p-.46)*4)
 el('reveal').style.display=p===1?'none':'flex'
 $('#reveal span').textContent=p>0?'Finish reveal':'Scroll to reveal'
 if(!c){
 stage.classList.toggle("covered",p===0)
 const frame=render3d?.(p)
 const turnable=!r&&!item[3]
 stage.classList.toggle('rotate',turnable&&p===1)
 if(turnable){
  const index=(Math.round(rotation*4/Math.PI+8*clamp((p-.22)/.78))%8+8)%8
  auto.style.backgroundImage='url("'+angles[index].src+'")'
 }
 auto.style.transform='perspective(900px) rotateY('+(-50*(1-p))+'deg) scale('+(0.7+p*.3)+')'
 cover.style.clipPath=frame?.ready&&p?'inset(100%)':'inset(0 0 0 '+Math.min(p*140,100)+'%)'
 }else{
 poster.style.transform='rotateY('+((1-p)*(c===3?32:-15))+'deg) rotateX('+((1-p)*5)+'deg) scale('+(c===4?1.05-.05*p:.94+.06*p)+')'
 layers.forEach((part,i)=>{
 let dir=i?1:-1,q=clamp(c===1?p*2-i*.19:p*1.15)
 part.style.opacity=1-q**3
 if(c===5)part.style.transform='rotateY('+(-148*q)+'deg)'
 else if(c===1)part.style.transform='translate('+((i%2?1:-1)*q*40)+'%,'+q*q*105+'%) rotate('+q*24+'deg)'
 else if(c===2)part.style.transform='translateX('+dir*q*50+'%) scaleX('+(1-q*.95)+')'
 else if(c===3)part.style.transform='translate('+dir*q*90+'%,'+q*q*75+'%) rotate('+dir*q*35+'deg)'
 else part.style.transform='translateY('+dir*q*102+'%)'
 })
 if(c===4){
 $('.pad').style.transform='translateY('+p*p*45+'%) rotate('+Math.sin(p*15)*5+'deg)'
 $('.pad').style.opacity=1-p**4
 }
 }
 if(p===1&&!played){if(enabled)play(c,r);played=true}
 if(p<.8)played=false
}
function go(value,duration=.44){
 target=clamp(value)
 gsap.to(progress,{p:target,duration:reduced?0:duration,ease:'power2.out',onUpdate:draw,overwrite:true})
}
let lock=0
function advance(d){
 if(dialog.open||Date.now()<lock)return
 if(d>0&&target===1){
 if(progress.p===1&&r<last()){select(c,r+1);lock=Date.now()+450}
 }else if(d<0&&target===0){
 if(!progress.p&&r){select(c,r-1,1);lock=Date.now()+450}
 }else go(target+d)
}
window.addEventListener('wheel',e=>{if(!dialog.open&&!e.ctrlKey){e.preventDefault();advance(Math.sign(e.deltaY)*Math.min(.23,Math.abs(e.deltaY)*(e.deltaMode?.047:.00165)))}},{passive:false})
stage.onpointerdown=e=>{
 if(!stage.classList.contains('rotate'))return
 drag=e.clientX
 stage.setPointerCapture(e.pointerId)
}
stage.onpointermove=e=>{
 if(drag===null)return
 rotation+=(e.clientX-drag)*.012
 drag=e.clientX
 draw()
}
stage.onlostpointercapture=()=>drag=null
let touch
$('main').ontouchstart=e=>touch=e.touches[0].clientY
$('main').ontouchmove=e=>{if(e.target.closest('p'))return;let y=e.touches[0].clientY;if(Math.abs(touch-y)>3||drag===null)advance((touch-y)/380);touch=y}
window.onkeydown=e=>{
 if(dialog.open)return
 if(e.key==='ArrowRight'&&r<last())select(c,r+1)
 if(e.key==='ArrowLeft'&&r>0)select(c,r-1)
 if(e.key==='ArrowDown')advance(.25)
 if(e.key==='ArrowUp')advance(-.25)
 if(e.key===' '&&e.target===document.body)advance(1)
}
el('prev').onclick=()=>select(c,r-1)
el('next').onclick=()=>select(c,r+1)
el('reveal').onclick=()=>go(1,1.9)
el('sound').onclick=()=>{
 enabled=!enabled;volume(enabled)
 el('state').textContent=enabled?'Sound on':'Sound off'
 el('sound').setAttribute('aria-pressed',enabled)
 if(enabled&&progress.p===1)setTimeout(()=>play(c,r),70)
}
const category=el('category'),rank=el('rank'),fields=['title','spec','why'].map(el)
let photo
function populate(it){
 fields.forEach((f,i)=>f.value=it[i])
 photo=it[3]
 el('thumb').src=art(+category.value,+rank.value,it)
 el('upload').value=''
 el('msg').textContent='Saved in this browser on this device.'
}
function listFavorites(){
 const a=+category.value
 rank.replaceChildren(...favorites[a].map((entry,i)=>new Option(a===5?'Joint #1 · '+read(a,i)[0]:'Rank '+num(i),i)))
}
rank.onchange=()=>populate(read(+category.value,+rank.value))
category.onchange=()=>{listFavorites();rank.onchange()}
el('edit').onclick=()=>{category.value=c;listFavorites();rank.value=r;populate(item);dialog.showModal()}
el('close').onclick=()=>dialog.close()
el('reset').onclick=()=>populate(favorites[category.value][rank.value])
el('upload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 $('.save').disabled=true
 try{
 const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas')
 const scale=Math.min(1,960/Math.max(bitmap.width,bitmap.height))
 canvas.width=bitmap.width*scale;canvas.height=bitmap.height*scale
 canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
 photo=el('thumb').src=canvas.toDataURL('image/webp',.82)
 }catch{el('msg').textContent='Choose a valid image file.'}
 $('.save').disabled=false
}
$('form').onsubmit=e=>{
 e.preventDefault()
 try{localStorage.setItem('timevault-personal-'+category.value+rank.value,JSON.stringify([...fields.map(f=>f.value),photo]))}
 catch{el('msg').textContent='Storage full. Try a smaller image.';return}
 dialog.close();select(+category.value,+rank.value);go(1,1.6)
}
select(0,0,0,false)
import('./showroom').then(m=>{render3d=m.showroom(stage,draw);draw()}).catch(()=>{})
const dust=el('dust'),ctx=dust.getContext('2d')
dust.width=1500;dust.height=900
const motes=Array.from({length:175},()=>[Math.random()*1500,Math.random()*800,Math.random()*1.45])
function particles(t){
 ctx.clearRect(0,0,1500,900)
 for(const [x,y,s] of motes){
 ctx.fillStyle='rgba(255,196,116,'+(.28+.25*Math.sin(t*.001+x))+')'
 ctx.beginPath();ctx.arc(x+Math.cos(y+t*.0004)*18,800-(y+t*.012*s)%800,s,0,Math.PI*2);ctx.fill()
 }
 if(!reduced)requestAnimationFrame(particles)
}
particles(0)
