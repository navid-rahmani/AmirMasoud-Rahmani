(() => {
  const $ = (s) => document.querySelector(s);
  const viewer = $("#viewer");
  $(".portrait").onclick = () => {
    viewer.querySelector("img").src = $(".hero-photo").src;
    viewer.showModal();
  };
  viewer.onclick = () => viewer.close();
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
    const count = Math.floor(
      (today - Date.parse($(".life-dates div:last-child time").dateTime)) /
        86400000,
    );
    if (count > 0)
      $("#days").innerHTML =
        `<strong>${count.toLocaleString("fa-IR")} روز</strong> از رفتنت می‌گذرد`;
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
  candle.onclick = () => {
    const lit = candle.getAttribute("aria-pressed") !== "true";
    light(lit);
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
  song.volume = 0.55;
  music.onclick = async () => {
    if (!song.paused) return song.pause();
    try {
      await song.play();
    } catch {
      notify("پخش موسیقی ممکن نشد.");
    }
  };
  function playback() {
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
