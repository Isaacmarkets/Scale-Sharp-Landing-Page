// Starfield background + UI niceties (ripple on buttons) + contact access handling
(() => {
  // set year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', (e)=>{
      const href = a.getAttribute('href');
      if (href.length > 1) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({behavior:'smooth', block:'start'});
        }
      }
    });
  });

  // Button ripple effect
  document.addEventListener('click', (e) => {
    const target = e.target.closest('.btn');
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const size = Math.max(rect.width, rect.height) * 1.2;
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size/2) + 'px';
    target.appendChild(ripple);
    setTimeout(()=> ripple.remove(), 700);
  });

  // STARFIELD CANVAS
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  const DPR = Math.max(1, window.devicePixelRatio || 1);
  let w = 0, h = 0;

  let stars = [];
  let mouse = { x: null, y: null };

  function rand(min, max){ return Math.random()*(max-min)+min }

  function resizeCanvas(){
    // Cover the entire scrollable page height
    const docH = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
      document.documentElement.clientHeight
    );
    w = window.innerWidth;
    h = Math.max(window.innerHeight, docH);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    canvas.width = Math.round(w * DPR);
    canvas.height = Math.round(h * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    initStars();
  }

  function initStars(){
    stars = [];
    const area = w * h;
    const count = Math.max(80, Math.floor(area / 60000));
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: rand(0.4, 2.2),
        speed: rand(0.02, 0.35),
        alpha: rand(0.14, 0.95),
        twinkle: Math.random() * 120,
        baseAlpha: rand(0.16, 0.9)
      });
    }
  }

  window.addEventListener('resize', () => {
    resizeCanvas();
  });

  // update mouse for parallax
  window.addEventListener('mousemove', (e)=> {
    mouse.x = e.clientX;
    mouse.y = e.clientY + window.scrollY;
  });
  window.addEventListener('mouseleave', ()=> { mouse.x = null; mouse.y = null; });

  function drawStars(time){
    ctx.clearRect(0,0,w,h);

    // animated background gradient
    const grad = ctx.createLinearGradient(0,0,w,h);
    grad.addColorStop(0, `rgba(6,8,14,${0.98 - 0.02*Math.sin(time/3200)})`);
    grad.addColorStop(1, `rgba(8,12,20,${0.97 - 0.01*Math.cos(time/4700)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0,0,w,h);

    // radial accent, parallax with mouse
    const mx = (mouse.x != null) ? (mouse.x / window.innerWidth - 0.5) : 0;
    const my = (mouse.y != null) ? ((mouse.y - window.scrollY) / window.innerHeight - 0.5) : 0;
    const cx = w * (0.85 + mx*0.07);
    const cy = h * (0.10 + my*0.09);
    const rad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w,h)*0.65);
    rad.addColorStop(0, `rgba(79,195,255,0.06)`);
    rad.addColorStop(1, `rgba(79,195,255,0)`);
    ctx.fillStyle = rad;
    ctx.fillRect(0,0,w,h);

    // update & draw stars
    for (let i=0;i<stars.length;i++){
      const s = stars[i];
      // slow vertical drift + slight horizontal drift
      s.y += s.speed * (0.4 + Math.sin(time/4000)*0.6);
      s.x += Math.sin((time + i*123) / 5000) * 0.06;

      // wrap
      if (s.y > h + 10) s.y = -10;
      if (s.x > w + 10) s.x = -10;
      if (s.x < -10) s.x = w + 10;

      // twinkle
      s.twinkle += 0.08;
      const tw = Math.sin(s.twinkle) * 0.31;
      const a = Math.max(0.09, Math.min(1, s.baseAlpha + tw));

      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
      ctx.fill();
    }

    // optional connecting lines near mouse for effect
    if (mouse.x != null && mouse.y != null) {
      const mX = mouse.x;
      const mY = mouse.y;
      let close = [];
      for (let s of stars) {
        const dx = s.x - mX;
        const dy = s.y - mY;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 180) close.push({s, dist});
      }
      // draw lines between those points (limited)
      for (let i=0;i<close.length;i++){
        for (let j=i+1;j<close.length;j++){
          const a = close[i].s, b = close[j].s;
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < 120){
            const alpha = (1 - dist / 120) * 0.13;
            ctx.strokeStyle = `rgba(79,195,255,${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
    }

    requestAnimationFrame(drawStars);
  }

  // initialize on load and after DOM updates for full scroll coverage
  function start(){
    resizeCanvas();
    requestAnimationFrame(drawStars);
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(start, 60);
  } else {
    window.addEventListener('DOMContentLoaded', () => setTimeout(start, 60));
  }
  // also resize if page layout changes after load (in case of images, etc)
  setTimeout(resizeCanvas, 500);

})();