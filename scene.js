// Keep the illustration static. Render only the wind-blown petals on this layer.
(() => {
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const motion = document.querySelector('#motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!ctx) { motion.hidden = true; return; }

  // Pre-render curved petals at three focal distances to avoid blurring every frame.
  function petal(blur, tint) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 96;
    const pen = sprite.getContext('2d');
    const light = pen.createLinearGradient(42, 31, 52, 63);
    light.addColorStop(0, '#ffffff');
    light.addColorStop(.4, tint);
    light.addColorStop(1, '#a788f7');
    pen.fillStyle = light;
    pen.shadowColor = '#cdaaff';
    pen.shadowBlur = 7;
    if (blur) pen.filter = 'blur(' + blur + 'px)';
    pen.beginPath();
    pen.moveTo(14, 55);
    pen.bezierCurveTo(35, 47, 49, 19, 80, 38);
    pen.quadraticCurveTo(78, 41, 74, 43);
    pen.quadraticCurveTo(78, 43, 81, 45);
    pen.bezierCurveTo(64, 69, 36, 63, 14, 55);
    pen.fill();
    return sprite;
  }
  const sprites = [petal(1.2, '#e3dcff'), petal(0, '#ffdaff'), petal(5, '#ebd7ff')];
  const tau = Math.PI * 2;
  const wrap = (value, limit) => ((value % limit) + limit) % limit;
  let w, h, petals, frame, last, time = 0;
  function resize() {
    w = innerWidth;
    h = innerHeight;
    const ratio = Math.min(devicePixelRatio, 1.6);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(300, Math.max(66, Math.round(w * h / 6100)));
    petals = Array.from({length: count}, (_, i) => {
      const layer = i < count * .06 ? 2 : i < count * .45 ? 1 : 0;
      const size = [6, 19, 43][layer] * (.6 + Math.random() * .85) * (w < 650 ? .78 : 1);
      return {
        x: Math.random() * (w + 120), y: Math.random() * (h + 120),
        phase: Math.random() * tau, spin: .7 + Math.random() * 1.6,
        speed: [13, 25, 48][layer] * (.65 + Math.random() * .8),
        alpha: [.56, .83, .66][layer], sprite: sprites[layer], size
      };
    });
  }
  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (now - last < 1000 / 32) return;
    time += Math.min((now - last) / 1000, .08);
    last = now;
    ctx.clearRect(0, 0, w, h);
    for (const p of petals) {
      const angle = time * p.spin + p.phase;
      const wind = time * .54 + p.phase;
      const x = wrap(p.x - time * p.speed * 1.35 + 34 * Math.sin(wind), w + 120) - 60;
      const y = wrap(p.y + time * p.speed + 15 * Math.cos(wind * 1.6), h + 120) - 60;
      const tilt = Math.cos(angle);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-.6 + .75 * Math.sin(wind) + .28 * Math.sin(angle));
      ctx.scale(.88 + .12 * Math.sin(angle * .74), tilt);
      ctx.globalAlpha = p.alpha * (.62 + .38 * Math.abs(tilt));
      ctx.drawImage(p.sprite, -p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }
  }
  function sync() {
    cancelAnimationFrame(frame);
    canvas.hidden = motion.getAttribute('aria-pressed') !== 'true';
    if (!canvas.hidden && !document.hidden) {
      last = performance.now() - 34;
      draw(performance.now());
    }
  }
  function setMotion(enabled) {
    motion.setAttribute('aria-pressed', String(enabled));
    sync();
  }
  motion.onclick = () => setMotion(canvas.hidden);
  reduced.addEventListener('change', () => setMotion(!reduced.matches));
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', sync);
  resize();
  setMotion(!reduced.matches);
})();
