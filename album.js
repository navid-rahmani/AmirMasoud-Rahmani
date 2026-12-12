(() => {
  const $ = s => document.querySelector(s);
  const photos = [...document.querySelectorAll('.portrait img')];
  const dots = [...document.querySelectorAll('.slides button:not(#auto)')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const viewer = $('#viewer'), image = $('#viewer img'), auto = $('#auto');
  let current = 0, playing = !reduced.matches, timer;
  function schedule() {
    clearTimeout(timer);
    auto.setAttribute('aria-label', playing ? 'توقف نمایش خودکار' : 'شروع نمایش خودکار');
    auto.classList.toggle('paused', !playing);
    if (playing && !viewer.open && !document.hidden) timer = setTimeout(() => show((current + 1) % photos.length), 10000);
  }
  function show(index) {
    current = index;
    photos.forEach((photo,i) => {
      photo.classList.toggle('current', i === index);
      dots[i].setAttribute('aria-current', String(i === index));
    });
    schedule();
  }
  dots.forEach((dot,i) => dot.onclick = () => show(i));
  auto.onclick = () => { playing = !playing; schedule(); };
  document.addEventListener('visibilitychange', schedule);
  schedule();

  let scale = 1, x = 0, y = 0, previous;
  function draw() {
    const bound = (v,max) => Math.max(-max, Math.min(v,max));
    x = bound(x, image.width*(scale-1)/2);
    y = bound(y, image.height*(scale-1)/2);
    image.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
  }
  $('.portrait').onclick = () => {
    image.src = photos[current].src;
    image.alt = photos[current].alt;
    scale = 1; x = y = 0;
    draw(); viewer.showModal(); schedule();
  };
  viewer.onclose = schedule;
  viewer.onclick = e => {
    if (e.target === image && scale > 1) return;
    if (reduced.matches) return viewer.close();
    viewer.animate([{opacity:1},{opacity:0}],180).finished.then(() => viewer.close());
  };
  function gesture([a,b]) {
    if (!a) return null;
    return {x:a.clientX,y:a.clientY,d:b ? Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY) : 0};
  }
  image.ontouchstart = image.ontouchend = e => previous = gesture(e.touches);
  image.ontouchmove = e => {
    e.preventDefault();
    const next = gesture(e.touches);
    if (previous?.d && next.d) scale = Math.min(4,Math.max(1,scale*next.d/previous.d));
    else if (previous) { x += next.x-previous.x; y += next.y-previous.y; }
    previous = next; draw();
  };
  const links = [...document.querySelectorAll('#links a')];
  const sections = links.map(link => $(link.hash));
  function highlight() {
    $('.toolbar').classList.toggle('glass',scrollY > 12);
    let active = sections.findLastIndex(s => s.getBoundingClientRect().top <= innerHeight*.36);
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = links.length-1;
    links.forEach((link,i) => i === active ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'));
  }
  window.addEventListener('scroll',highlight,{passive:true}); window.addEventListener('resize',highlight); highlight();
})();
