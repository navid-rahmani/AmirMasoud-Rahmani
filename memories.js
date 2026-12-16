(() => {
 const grid=document.querySelector('#frames'), viewer=document.querySelector('#memory');
 const image=viewer.querySelector('img'), [close,prev,next]=viewer.querySelectorAll('button');
 const labels=['نوزادی','کودکی با لباس زرد','کنار سفرهٔ هفت‌سین','ورزش در شب','نوجوانی با لباس ورزشی','مقابل آینه','لبخند در فضای سبز','کت قهوه‌ای','کت کرم', 'لبخند در خانه','کودکی در شب یلدا',null,'کت‌وشلوار در باغ','باشگاه','کودکی روی مبل آبی','کودکی با لباس قرمز و دف','کودکی با عینک آفتابی روی سر','کنار سفرهٔ یلدا'];
 const mobile=matchMedia('(max-width:767px)');
 const pause=document.createElement('button');grid.append(pause);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let stopped=reduced;
 function label(){pause.textContent=stopped?'شروع حرکت':'توقف حرکت'}
 pause.onclick=()=>{stopped=!stopped;label()}; label();
 const rows=[0,1].map(n=>{
   const row=document.createElement('section');grid.append(row);
   row.innerHTML='<button aria-label="به راست">›</button><div class="strip"></div><button aria-label="به چپ">‹</button>';
   const [right,strip,left]=row.children;
   let dir=n?1:-1,x=0,until=0,held=false,hover=false;
   const wait=()=>until=performance.now()+3500;
   row.onpointerenter=e=>hover=e.pointerType==='mouse'; row.onpointerleave=()=>hover=false;
   row.onpointerdown=()=>{held=true;wait()};
   for(const event of ['pointerup','pointercancel'])window.addEventListener(event,()=>{if(held)wait();held=false});
   row.onwheel=wait;
   function step(sign){
     wait();
     const stride=mobile.matches? Math.abs(strip.children[1].offsetLeft-strip.children[0].offsetLeft):strip.clientWidth*.72;
     strip.scrollBy({left:sign*stride,behavior:reduced?'instant':'smooth'});
   }
   right.onclick=()=>step(1);left.onclick=()=>step(-1);
   window.addEventListener('load',()=>{
     if(n)strip.scrollLeft=-strip.scrollWidth;
     if(mobile.matches)wait();
     let last=performance.now();
     function move(t){
       const dt=Math.min(50,t-last);last=t;
       const max=strip.scrollWidth-strip.clientWidth;
       if(!stopped&&!viewer.open&&!held&&!hover&&t>until&&!strip.matches(':focus-within')&&max>0){
         if(mobile.matches){
           if(strip.scrollLeft<=-max+1)dir=1;
           if(strip.scrollLeft>=-1)dir=-1;
           step(dir);
           requestAnimationFrame(move);
           return;
         }
         if(Math.abs(x-strip.scrollLeft)>1)x=strip.scrollLeft;
         x+=dir*dt*.016;
         if(x<=-max||x>=0){dir=x>=0?-1:1;x=Math.max(-max,Math.min(0,x))}
         strip.scrollLeft=x;
       }else x=strip.scrollLeft;
       requestAnimationFrame(move)
     }requestAnimationFrame(move)
   });return strip;
 });
 const order=[1,15,16,2,17,11,3,18,5,4,6,13,14,8,9,7,10];
 const photos=order.map((id,i)=>{
   const button=document.createElement('button'), img=new Image();
   img.alt='امیرمسعود، '+labels[id-1]; img.src='assets/gallery/'+(id===13?'Garden.png':id===14?'Gym.png':id+'.webp');
   button.append(img); rows[Math.floor(i/Math.ceil(order.length/rows.length))].append(button);
   button.onclick=()=>{show(i); viewer.showModal()};
   return img;
 });
 let index=0,start;
 function show(i){
   index=(i+photos.length)%photos.length;
   image.src=photos[index].src; image.alt=photos[index].alt;
   viewer.querySelector('span').textContent=`${(index+1).toLocaleString('fa-IR')} از ${photos.length.toLocaleString('fa-IR')}`;
 }
 close.onclick=()=>viewer.close(); prev.onclick=()=>show(index-1); next.onclick=()=>show(index+1);
 viewer.onkeydown=e=>{if(e.key==='ArrowLeft') next.click(); if(e.key==='ArrowRight') prev.click()};
 image.ontouchstart=e=>start=e.touches.length===1?e.touches[0]:null;
 image.ontouchend=e=>{
   if(!start)return;
   const end=e.changedTouches[0], dx=end.clientX-start.clientX;
   if(Math.abs(dx)>Math.max(50,Math.abs(end.clientY-start.clientY)))show(index+Math.sign(dx));
   start=null;
 };
})();
