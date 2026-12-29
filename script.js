'use strict';
const $ = s => document.querySelector(s);
const eye=$('#eye'), pin=$('#pin'), message=$('#msg');
eye.onclick=()=>{
  const show=pin.type==='password';
  pin.type=show?'text':'password';
  eye.setAttribute('aria-pressed',String(show));
  eye.setAttribute('aria-label',show?'Ocultar contraseña':'Mostrar contraseña');
};
async function matches(value){
  if(!/^\d{7}$/.test(value))return false;
  const enc=new TextEncoder();
  const key=await crypto.subtle.importKey('raw',enc.encode(value),'PBKDF2',false,['deriveBits']);
  const bytes=await crypto.subtle.deriveBits({
    name:'PBKDF2',hash:'SHA-256',salt:enc.encode('recuerdos-7X2cAb9Q'),iterations:600000
  },key,256);
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')==='e2aa6866d941f56e102708ba75ac3188cb1f355f6cb870cccafaa4f0c3528da6';
}
pin.oninput=()=>message.textContent='';
$('#entry').onsubmit=async event=>{
  event.preventDefault();
  if($('#enter').disabled)return;
  $('#enter').disabled=true;
  try{
    if(!await matches(pin.value)){
      message.textContent='Inténtalo otra vez, mi amor ♡';
      pin.focus();pin.select();return;
    }
    pin.value='';
    $('#gate').hidden=true;
    $('#album').hidden=false;
    scrollTo(0,0);
    startAlbum();
  }catch(err){
    console.error(err);
    message.textContent='Abre la página por HTTPS o en un navegador actualizado.';
  }finally{$('#enter').disabled=false}
};
$('#lock').onclick=()=>location.reload();
function startAlbum(){
const main = $('main'), dialog = $('dialog');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const light = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 2;
let files=[], signature='', demo=false, width=0, current=0, busy=false;
const visible=new Set();
const near=new IntersectionObserver(entries=>{
  for(const {target:row,isIntersecting} of entries){
    if(isIntersecting) mount(row);
    else if(!row.contains(document.activeElement)) row.replaceChildren();
  }
},{rootMargin:light?'260px':'550px'});
const watch=new IntersectionObserver(entries=>{
  for(const {target:row,isIntersecting} of entries){
    row.classList.toggle('show',isIntersecting);
    if(!isIntersecting)row.querySelectorAll('.swing').forEach(el=>el.style.transform='');
    if(isIntersecting) visible.add(row);
    else visible.delete(row);
  }
});
function picture(item,full=false){
  if(demo){
    const tile=document.createElement('span');
    tile.className='photo sample';
    const n=item.id;
    tile.style.backgroundPosition=[n%4,Math.floor(n/4)].map(x=>(1.25+x*102.5)/3.1+'%').join(' ');
    return tile;
  }
  const img=new Image();
  img.alt=item.name;
  img.decoding='async';
  if(!full){img.loading='lazy';img.className='photo'}
  img.src=item.url || (full?'Fotos/':'mini/')+encodeURIComponent(item.name)+'?v='+item.version;
  return img;
}
const drawings=[
 ['#bf5446','M24 43C18 34 1 20 6 10Q14 0 24 20C37 -10 59 12 24 43L27 37'],
 ['#b88836','M17 6Q18 22 30 23Q19 25 17 41Q15 25 4 23Q16 21 17 6M37 3v12m-6-6h12m-6 21v9m-5-5h10'],
 ['#55748a','M23 4L29 18L45 16L33 27L39 44L24 34L9 43L14 26L3 16L19 18Z']
];
function mount(row){
  if(row.children.length)return;
  const {start,n,r,size,sag}=row.info;
  const y= size*.14;
  row.innerHTML=`<svg class="cord"><path d="M-1 ${y} Q${width/2} ${y+2*sag} ${width+1} ${y}"/></svg>`;
  const step=width*.954/n;
  for(let k=0;k<n && start+k<files.length;k++){
    const i=start+k,item=files[i];
    const x=width/2+step*(k-(Math.min(n,files.length-start)-1)/2+item.shift);
    const t=x/width;
    const btn=document.createElement('button');
    btn.className='print';
    btn.setAttribute('aria-label','Ampliar '+(item.name||'foto '+(i+1)));
    btn.style.cssText=`left:${x-size/2}px;top:${y+4*sag*t*(1-t)}px;--tilt:${item.angle}deg;--delay:${k*42}ms;--period:${2+item.speed}s`;
    btn.innerHTML='<span class="swing"><span class="frame"></span></span>';
    btn.firstChild.firstChild.append(picture(item));
    btn.onclick=()=>openPhoto(i);
    row.append(btn);
  }
  for(const j of (n>=5?[1,n-1]:[1])){
    const [color,path]=drawings[(r+(j===1?1:0))%3];
    const x=width*.023+step*j;
    row.insertAdjacentHTML('beforeend',`<svg class="doodle" viewBox="0 0 48 48" style="color:${color};left:${x}px;top:${size*(j===1?1.34:1.27)+sag*.75}px;transform:translateX(-50%) rotate(${r%2?12:-13}deg)"><path d="${path}"/></svg>`);
  }
}
// Balancear el último tendedero cuando sea posible.
function layout(keep=true){
  const anchor=keep?[...main.children].find(row=>row.getBoundingClientRect().bottom>0):null;
  const index=anchor?.info.start||0, offset=anchor?.getBoundingClientRect().top;
  near.disconnect();watch.disconnect();visible.clear();main.replaceChildren();
  width=main.clientWidth;
  const min=width<960?2:5, max=min+1;
  const preferred=width<540?2:width<960?3:width<1450?5:6;
  const total=files.length;
  const rows=Math.max(Math.ceil(total/max),Math.min(Math.floor(total/min),Math.ceil(total/preferred)));
  let start=0,destination;
  for(let r=0;r<rows;r++){
    const left=total-start, remaining=rows-r;
    const n=total<rows*min?min:Math.max(min,Math.min(max,Math.ceil(left/remaining)));
    const size=width*(n<=3?.715:.785)/n, sag=width*(min===2?.068:.049)*(r%2?.84:1);
    const row=document.createElement('section');
    row.info={start,n,r,size,sag};
    row.style.cssText=`--size:${size}px;--height:${size*1.52+sag}px`;
    main.append(row);near.observe(row);watch.observe(row);
    if(start<=index)destination=row;
    start+=n;
  }
  if(anchor && scrollY>100 && destination) scrollBy(0,destination.getBoundingClientRect().top-offset);
}
const manual=location.protocol==='file:'||document.body.hasAttribute('data-portable');
if(manual){
  $('#select').hidden=false;
  $('#picker').onchange=e=>{
    const chosen=Array.from(e.target.files);
    if(!chosen.length)return;
    files.forEach(f=>{if(f.url)URL.revokeObjectURL(f.url)});
    const unique=new Map(chosen.map(f=>[f.name+'-'+f.size+'-'+f.lastModified,f]));
    const sorted=[...unique.values()].sort((a,b)=>a.name.localeCompare(b.name,'es',{numeric:true}));
    populate(sorted.map(f=>[f.name,0,URL.createObjectURL(f)]));
  };
}
function populate(data){
  demo=!data.length;
  files=(demo?Array.from({length:16},()=>[]):data).map(([name,version,url],id)=>({
    id,name,version,url,shift:(Math.random()-.5)*.047,
    angle:(id%2?1:-1)*(2+Math.random()*4.5),speed:Math.random()*2
  }));
  $('#count').textContent=demo?'16 de muestra':files.length+(files.length===1?' foto':' fotos');
  layout();
}
async function refresh(){
  if(manual)return;
  if(busy||document.hidden||dialog.open)return;
  busy=true;
  try{
    const response=await fetch('fotos.json',{cache:'no-store'});
    if(!response.ok)throw Error();
    const data=await response.json();
    $('#note').textContent=data.length?'':'Muestra · Agrega F1.jpg, F2.jpg… a la carpeta Fotos.';
    if(signature===JSON.stringify(data)||dialog.open)return;
    signature=JSON.stringify(data);
    populate(data);
  }catch{
    $('#note').textContent='No se pudo cargar la lista de fotos. Revisa la publicación y vuelve a intentar.';
    if(!files.length)$('#count').textContent='Sin conexión local';
  }finally{busy=false}
}
if(manual)populate([]);else refresh();
setInterval(refresh,location.hostname==='127.0.0.1'?10000:60000);
document.addEventListener('visibilitychange',refresh);
let timer;
new ResizeObserver(()=>{
  clearTimeout(timer);
  if(width!==main.clientWidth&&files.length)timer=setTimeout(()=>layout(),100);
}).observe(main);
$('#mix').onclick=()=>{
  for(let i=files.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [files[i],files[j]]=[files[j],files[i]];
  }
  layout(false);
};
const expand=$('#expand');
expand.hidden=!document.fullscreenEnabled;
expand.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
$('#top').onclick=()=>scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
function openPhoto(i){
  current=(i+files.length)%files.length;
  $('#large').replaceChildren(picture(files[current],true));
  $('#position').textContent=(current+1)+' / '+files.length;
  if(!dialog.open)dialog.showModal();
}
$('#close').onclick=()=>dialog.close();
$('#prev').onclick=()=>openPhoto(current-1);
$('#next').onclick=()=>openPhoto(current+1);
dialog.onkeydown=e=>{
  if(e.key==='ArrowRight')openPhoto(current+1);
  if(e.key==='ArrowLeft')openPhoto(current-1);
};
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>$('#large').replaceChildren();
let finger;
dialog.ontouchstart=e=>finger=e.touches[0].clientX;
dialog.ontouchend=e=>{
  const dx=finger-e.changedTouches[0].clientX;
  if(Math.abs(dx)>50)openPhoto(current+Math.sign(dx));
};
// Oscilador amortiguado. Solo actualiza los elementos visibles durante el gesto y su retorno.
let lastY=scrollY,angle=0,v=0,raf=0,previous=0;
function tick(time){
  const dt=Math.min(2,(time-previous)/16.67);
  previous=time;
  v=(v-angle*.042*dt)*Math.pow(.86,dt);
  angle=Math.max(-2,Math.min(2,angle+v*dt));
  const done=reduced.matches||Math.abs(angle)+Math.abs(v)<.009;
  if(done)angle=v=0;
  for(const row of visible){
    row.querySelectorAll('.swing').forEach((s,i)=>s.style.transform=done?'':`rotate(${angle*(i%2?.72:1)}deg)`);
  }
  raf=done?0:requestAnimationFrame(tick);
}
addEventListener('scroll',()=>{
  const dy=scrollY-lastY;lastY=scrollY;
  if(reduced.matches)return;
  v=Math.max(-.5,Math.min(.5,v+dy*(light?.002:.004)));
  if(!raf){previous=performance.now()-16;raf=requestAnimationFrame(tick)}
},{passive:true});

}
