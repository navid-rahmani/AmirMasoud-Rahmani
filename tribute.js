(() => {
  const $ = (s) => document.querySelector(s);
  const fa = n => n.toLocaleString('fa-IR');
  const jalali = new Intl.DateTimeFormat('en-US-u-ca-persian', {timeZone:'Asia/Tehran', year:'numeric',month:'numeric',day:'numeric'});
  function solar(date) {
    return Object.fromEntries(jalali.formatToParts(date).map(p => [p.type,Number(p.value)]));
  }
  const start = Date.parse($('.life-dates div:last-child time').dateTime);
  const first = solar(start);
  $('#days').onclick = () => {
    const panel = $('#duration');
    panel.hidden = !panel.hidden;
    $('#days').setAttribute('aria-expanded',String(!panel.hidden));
  };
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  function updateDays() {
    const parts = Object.fromEntries(
      day.formatToParts(new Date()).map((p) => [p.type, p.value]),
    );
    const today = Date.UTC(+parts.year, Number(parts.month) - 1, +parts.day);
    const count = Math.max(0,(today-start)/86400000);
    $('#days').innerHTML = `<strong>${fa(count)} روز</strong> از آسمانی شدنت گذشته`;
    const now = solar(Math.max(today,start));
    let months = (now.year-first.year)*12 + now.month-first.month;
    let days = now.day-first.day;
    if (days < 0) {
      months--;
      days += solar(today-now.day*86400000).day;
    }
    $('#duration').textContent = `${fa(Math.floor(months/12))} سال و ${fa(months%12)} ماه و ${fa(days)} روز`;
  }
  updateDays();
  setInterval(updateDays, 60000);
  const candle = $("#candle");
  const key = "amirMasoud:lit";
  function light(lit) {
    candle.setAttribute("aria-pressed", String(lit));
    candle.title = lit ? "خاموش کردن شمع" : "روشن کردن شمع";
  }
  try {
    light(localStorage.getItem(key) === "true");
  } catch {}
  // Only the public project URL and publishable key belong here.
  const db = {url:'', publishableKey:''};
  const total = $('#total');
  let localCount = 0, visitor, request = 0;
  try {
    localCount = Number(localStorage.getItem(key+':count')) || 0;
    visitor = localStorage.getItem(key+':visitor');
    if (db.url && !visitor) {
      visitor = crypto.randomUUID();
      localStorage.setItem(key+':visitor',visitor);
    }
  } catch {}
  async function candles(add) {
    if (!db.url) {
      if (add) {
        localCount++;
        try { localStorage.setItem(key+':count',String(localCount)); } catch {}
      }
      total.textContent = `شمع‌های روشن‌شده در این مرورگر: ${fa(localCount)}`;
      return;
    }
    const id = ++request;
    try {
      if (add && !visitor) throw Error();
      const response = await fetch(db.url+'/rest/v1/rpc/memorial_candles', {
        method:'POST', headers:{apikey:db.publishableKey,'Content-Type':'application/json'},
        body:JSON.stringify({visitor_id:add ? visitor : null})
      });
      if (!response.ok) throw Error();
      const n = await response.json();
      if (id === request) total.textContent = `شمع‌های یادبود: ${fa(n)}`;
    } catch {
      if (id === request) total.textContent = add ? 'ثبت شمع تأیید نشد' : 'شمارنده در دسترس نیست';
    }
  }
  candles(false);
  candle.onclick = () => {
    const lit = candle.getAttribute("aria-pressed") !== "true";
    light(lit);
    candle.classList.toggle('smoke',!lit);
    if (lit) {
      notify('تو هم شمعی به یاد امیرمسعود روشن کردی.');
      candles(true);
    } else {
      clearTimeout(timer); $('#notice').textContent = '';
    }
    try {
      localStorage.setItem(key, String(lit));
    } catch {}
  };
  let timer;
  function notify(text) {
    clearTimeout(timer);
    $("#notice").textContent = text;
    timer = setTimeout(() => ($("#notice").textContent = ""), 3000);
  }
  const song = $("#song"),
    music = $("#music");
  const volume = $('#volume'), bars = [...music.querySelectorAll('i')];
  let ctx, gain, analyser, frame, stop, fading = false;
  const bins = new Uint8Array(256);
  function meter() {
    analyser.getByteFrequencyData(bins);
    const edges = [1,4,12,36,100];
    bars.forEach((bar,i) => {
      const peak = Math.max(...bins.subarray(edges[i],edges[i+1]));
      bar.style.height = `${3 + peak/14}px`;
    });
    frame = requestAnimationFrame(meter);
  }
  function ramp(value,seconds) {
    if (!gain) {song.volume = value; return;}
    const at = ctx.currentTime, g = gain.gain;
    g.cancelScheduledValues(at);
    g.setValueAtTime(g.value,at);
    g.linearRampToValueAtTime(value,at+seconds);
  }
  volume.oninput = () => { if (!fading) ramp(volume.value/100,.06); };
  music.onclick = async () => {
    if (!song.paused && !fading) {
      fading = true; ramp(0,.8);
      stop = setTimeout(() => song.pause(),820); return;
    }
    clearTimeout(stop); fading = false;
    try {
      if (!ctx && window.AudioContext) {
        ctx = new AudioContext();
        analyser = ctx.createAnalyser(); analyser.fftSize = 512;
        gain = ctx.createGain(); gain.gain.value = 0;
        ctx.createMediaElementSource(song).connect(analyser).connect(gain).connect(ctx.destination);
      }
      if (ctx) await ctx.resume();
      await song.play();
      if (!fading) ramp(volume.value/100,1.35);
    } catch {
      notify('پخش موسیقی ممکن نشد.');
    }
  };
  function playback() {
    $('#level').hidden = song.paused;
    cancelAnimationFrame(frame);
    if (song.paused) {
      clearTimeout(stop); fading = false; ramp(0,.01);
      bars.forEach(bar => bar.style.height='');
    } else if (analyser && !matchMedia('(prefers-reduced-motion: reduce)').matches) meter();
    music.setAttribute("aria-pressed", String(!song.paused));
    music.lastElementChild.textContent = song.paused
      ? "پخش موسیقی"
      : "توقف موسیقی";
  }
  song.onplay = song.onpause = playback;
  document.addEventListener(
    "play",
    (e) => {
      if (e.target === song) {
        document
          .querySelectorAll("main audio,main video")
          .forEach((m) => m.pause());
      } else song.pause();
    },
    true,
  );
  $("#share").onclick = async () => {
    const url = "https://navid-rahmani.github.io/AmirMasoud-Rahmani/";
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      notify("پیوند صفحهٔ یادبود کپی شد");
    } catch {
      window.prompt("پیوند صفحهٔ یادبود را کپی کنید:", url);
    }
  };
  for (let i = 0; i < 55; i++) {
    const star = document.createElement("i");
    const size = 1 + Math.random() * 2;
    star.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${size}px;height:${size}px;animation-delay:-${Math.random() * 16}s;animation-duration:${6 + Math.random() * 6}s`;
    $(".stars").append(star);
  }
})();
