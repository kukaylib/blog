(() => {
  const host = document.querySelector('.orbit-art');
  if (!host) return;
  const canvas = host.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const button = host.querySelector('button');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches, visible = true, frame, last = 0, t = 0;
  let seed = 73;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = Array.from({length: 340}, () => [random()*520-260, random()*390-195, random()*.9]);
  const particles = Array.from({length: 7200}, () => {
    const a = random()*Math.PI*2, b = random()*Math.PI*2;
    return { x: Math.cos(a), y: Math.sin(a)*.72, phase: a*3, b: b*.25,
      radius: 144+28*Math.sin(b)+15*random(), z: 36*Math.cos(b),
      alpha: .25+random()*.75, size: .18+random()*1.12 };
  });

  function dot(x,y,r,color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
  }

  function draw() {
    const w = canvas.width, h = canvas.height;
    const scale = Math.min(w/560,h/440);
    const dark = document.documentElement.dataset.theme === 'dark';
    const green = dark ? '#beff65' : '#418619';
    const blue = dark ? '#b3c8de' : '#395779';
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.setTransform(scale,0,0,scale,w/2,h/2);
    const glow = ctx.createRadialGradient(0,0,0,0,0,219);
    glow.addColorStop(0,'#94ff650f');
    glow.addColorStop(.63,'#82f77519');
    glow.addColorStop(1,'#82f77500');
    ctx.fillStyle = glow;
    ctx.fillRect(-230,-230,460,460);
    for (const star of stars) dot(...star,blue+'66');
    ctx.rotate(-.45);
    for (let i=0;i<4;i++) {
      const rx = 225-i*11, ry = 63+i*33, a = i*2+t*.21;
      ctx.save();
      ctx.rotate(.14*i);
      ctx.beginPath();
      ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);
      ctx.strokeStyle = blue+'55';
      ctx.lineWidth = .75;
      ctx.stroke();
      dot(rx*Math.cos(a),ry*Math.sin(a),4,green);
      ctx.restore();
    }
    const count = w < 850 ? 4200 : particles.length;
    for (let i=0;i<count;i++) {
      const p = particles[i], phase = p.phase+t*.38;
      const r = p.radius+35*Math.cos(phase+p.b), z = p.z+45*Math.sin(phase);
      ctx.globalAlpha = p.alpha;
      dot(r*p.x,r*p.y+z,p.size,z>8 ? green : blue);
    }
    ctx.globalAlpha = 1;
    dot(0,0,6,green);
  }

  function tick(now) {
    if (now-last >= 32) {
      t += Math.min(.08,(now-last)/1000);
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    button.textContent = paused ? '▷　播放' : 'Ⅱ　暂停';
    if (!paused && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio,2);
    canvas.width = Math.round(host.clientWidth*ratio);
    canvas.height = Math.round(host.clientHeight*ratio);
    draw();
  }).observe(host);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(host);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change', () => { paused = motion.matches; sync(); });
  button.onclick = () => { paused = !paused; sync(); };
  button.hidden = false;
  sync();
})();
