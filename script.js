/* رسانه‌ها فقط در صورت وجود فایل محلی فعال می‌شوند؛ در غیر این صورت جای‌نگهدار باقی می‌ماند. */
(async function () {
  const images = document.querySelectorAll('.photo-card img[src]');
  await Promise.all(Array.from(images, image => new Promise(resolve => {
    const show = () => { image.hidden = false; image.closest('.media-placeholder')?.classList.add('has-media'); resolve(); };
    const missing = () => { image.hidden = true; resolve(); };
    image.addEventListener('load', show, { once: true });
    image.addEventListener('error', missing, { once: true });
    if (image.complete) image.naturalWidth ? show() : missing();
  })));
  document.querySelectorAll('video[data-src], audio[data-src]').forEach(async media => {
    const source = media.dataset.src;
    try {
      const response = await fetch(source, { method: 'HEAD' });
      if (!response.ok) return;
      media.src = source;
      media.hidden = false;
      media.closest('.media-placeholder')?.classList.add('has-media');
      const placeholder = media.parentElement.querySelector('.video-placeholder');
      if (placeholder) placeholder.hidden = true;
      const note = media.parentElement.querySelector('.audio-info p');
      if (note) note.textContent = 'برای پخش، دکمهٔ پخش را انتخاب کنید';
    } catch (_) { /* بازکردن مستقیم فایل نیز امن است؛ جای‌نگهدار حفظ می‌شود. */ }
  });
})();
