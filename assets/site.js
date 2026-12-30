const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const menu = $('#menu')
function openNav(open) {
  $('#nav').classList.toggle('open',open)
  menu.setAttribute('aria-expanded',open)
  menu.textContent=open?'Close':'Menu'
}
document.addEventListener('click',e=>openNav(e.target===menu&&!$('#nav').classList.contains('open')))
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#nav').classList.contains('open')) {
    openNav(false)
    menu.focus()
  }
})

// Keep the first artwork in the HTML. Decode subsequent images on demand.
const sculpture=$('#sculpture')
const names=['Trefoil','Infinity','Orbit']
let index=0
async function changeForm(direction) {
  index=(index+direction+names.length)%names.length
  const selected=index
  const image=new Image(1500,1500)
  image.alt='Blue ribbed '+names[index].toLowerCase()+' sculpture'
  image.src='assets/form'+index+'.png'
  try {await image.decode()} catch {return}
  if(selected!==index)return
  sculpture.replaceChildren(image)
  $('#caption').textContent='Fig. 0'+(index+1)+' / '+names[index]
  if(!reduced.matches) image.animate([{opacity:0,transform:'scale(.78) rotate(-18deg)'},{opacity:1,transform:'none'}],{duration:580,easing:'cubic-bezier(.2,.75,.2,1)'})
}
sculpture.onclick=()=>changeForm(1)
all('.controls button').forEach((el,i)=>el.onclick=()=>changeForm(i?1:-1))
sculpture.onpointermove=e=>{
  if(reduced.matches||e.pointerType==='touch')return
  const r=sculpture.getBoundingClientRect()
  sculpture.style.setProperty('--rx',(0.5-(e.clientY-r.top)/r.height)*32+'deg')
  sculpture.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*38+'deg')
}
sculpture.onpointerleave=()=>sculpture.removeAttribute('style')
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue
    entry.target.classList.add('reveal')
    observer.unobserve(entry.target)
  }
})
all('h2,.project-card,.about-list li,.skill-tile,.sketch-card,.email').forEach(el=>observer.observe(el))
const filters=all('.filter-pill')
const projects=all('.project-card')
filters.forEach((button,i)=>{
  button.setAttribute('aria-pressed',i===0)
  button.onclick=()=>{
    filters.forEach(b=>{
      b.setAttribute('aria-pressed',b===button)
      b.classList.toggle('is-active',b===button)
    })
    projects.forEach(card=>card.hidden=i!==0 && card.dataset.category!==button.dataset.filter)
    $('#filter-status').textContent=projects.filter(c=>!c.hidden).length+' projects shown'
  }
})
projects.forEach(card=>{
  const details=card.querySelector('details')
  card.querySelector('.cover').onclick=()=>{
    details.open=!details.open
    if(details.open)details.querySelector('summary').focus()
  }
})
const options=all('.options button')
function selectOption(button) {
  options.forEach(b=>b.setAttribute('aria-pressed',b===button))
  $('#note').textContent=button.dataset.note
}
options.forEach(b=>{
  b.onclick=b.onfocus=()=>selectOption(b)
  b.onpointerenter=e=>{if(e.pointerType==='mouse')selectOption(b)}
})
selectOption(options[0])

// Sample the signature once per resize. Animate only while particles move.
const canvas=$('#dots'),ctx=canvas.getContext('2d')
let dots=[],raf=0,nameBreak=0
function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height)
  let moving=false
  for(const d of dots){
    d.vx=(d.vx+(d.x-d.p)*.055)*.85
    d.vy=(d.vy+(d.y-d.q)*.055)*.85
    d.p+=d.vx
    d.q+=d.vy
    ctx.fillStyle=d.x<nameBreak?'#141517':'#2047fa'
    ctx.fillRect(d.p,d.q,3,3)
    if(Math.abs(d.x-d.p)+Math.abs(d.y-d.q)+Math.abs(d.vx)+Math.abs(d.vy)>.2)moving=true
  }
  raf=moving?requestAnimationFrame(draw):0
}
function sample(){
  canvas.width=canvas.clientWidth*2
  canvas.height=canvas.clientHeight*2
  ctx.font='bold '+canvas.width*.144+'px Arial'
  ctx.textBaseline='middle'
  nameBreak=ctx.measureText('Dhruv ').width
  ctx.fillText('Dhruv Kumar',0,canvas.height/2)
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data
  dots=[]
  for(let y=0;y<canvas.height;y+=4)for(let x=0;x<canvas.width;x+=4){
    if(pixels[4*(x+y*canvas.width)+3])dots.push({x,y,p:x,q:y,vx:0,vy:0})
  }
  cancelAnimationFrame(raf)
  draw()
}
new ResizeObserver(sample).observe(canvas)
function scatter(x,y){
  if(reduced.matches)return
  for(const d of dots){
    if(x!==undefined && Math.hypot(d.x-x,d.y-y)>85)continue
    d.vx=(Math.random()-.5)*65
    d.vy=(Math.random()-.5)*65
  }
  if(!raf)raf=requestAnimationFrame(draw)
}
canvas.onpointermove=e=>scatter(e.offsetX*2,e.offsetY*2)
$('#scatter').onclick=()=>scatter()
projects.forEach(card=>{
  const details=card.querySelector('details')
  details.ontoggle=()=>card.querySelector('.cover').setAttribute('aria-expanded',details.open)
})
const pill=$('.pill')
pill.onpointermove=e=>{
  if(e.pointerType!=='mouse'||reduced.matches)return
  const box=pill.getBoundingClientRect()
  pill.style.translate=(e.clientX-box.left-box.width/2)*.12+'px '+(e.clientY-box.top-box.height/2)*.24+'px'
}
pill.onpointerleave=()=>pill.style.translate=''

