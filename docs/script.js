(function(){
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ============ MATRIX RAIN (canvas, no video) ============ */
  var canvas = document.getElementById("rain");
  var ctx = canvas.getContext("2d");
  var GLYPHS = {
    code: "{}</>;=+-*#$%&01abdefxλ;:[]()_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
    katakana: "アィウェオカキクケコサシスセソタチツテトナニヌネノ0123456789",
    mixed: "アィウェオカキクケコ{}<>;=+-01#$アカサタナハマヤラワ0123456789"
  };
  var mode = "code";
  var speedMul = 1, densityMul = 1, running = true;
  var FONT = 16;
  var cols = [];
  var W = 0, H = 0;

  function buildColumns(){
    var count = Math.floor((W / FONT) * densityMul);
    cols = [];
    for (var i = 0; i < count; i++){
      cols.push({
        x: i * FONT / Math.max(densityMul, 0.001) * 1, // spread across width
        y: Math.random() * (H / FONT),
        speed: 0.35 + Math.random() * 0.9,
        len: 8 + Math.floor(Math.random() * 22)
      });
    }
    // normalize x positions evenly across the width
    for (var j = 0; j < cols.length; j++){
      cols[j].x = cols.length > 1 ? (j / (cols.length - 1)) * W : 0;
    }
  }
  function resize(){
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = FONT + "px monospace";
    buildColumns();
    // paint solid once so trails start clean
    ctx.fillStyle = "#020604"; ctx.fillRect(0, 0, W, H);
  }
  function glyph(){
    var set = GLYPHS[mode];
    return set.charAt(Math.floor(Math.random() * set.length));
  }
  var last = 0;
  function frame(ts){
    if (!running) return;
    requestAnimationFrame(frame);
    if (ts - last < 33) return; // ~30fps keeps it smooth and light
    last = ts;
    ctx.fillStyle = "rgba(2,6,4,0.14)";
    ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < cols.length; i++){
      var c = cols[i];
      c.y += c.speed * speedMul;
      var headY = c.y * FONT;
      // trailing characters
      for (var t = 0; t < c.len; t++){
        var y = headY - t * FONT;
        if (y < -FONT || y > H + FONT) continue;
        if (t === 0){
          ctx.fillStyle = "#eafff1";
          ctx.shadowColor = "rgba(0,255,102,.9)"; ctx.shadowBlur = 8;
        } else {
          var fade = 1 - t / c.len;
          ctx.shadowBlur = 0;
          ctx.fillStyle = "rgba(0,255,102," + (0.12 + fade * 0.55).toFixed(3) + ")";
        }
        ctx.fillText(glyph(), c.x, y);
      }
      ctx.shadowBlur = 0;
      if (headY - c.len * FONT > H && Math.random() > 0.975){
        c.y = -Math.random() * 8;
        c.speed = 0.35 + Math.random() * 0.9;
        c.len = 8 + Math.floor(Math.random() * 22);
      }
    }
  }
  resize();
  window.addEventListener("resize", resize);
  if (reduceMotion){
    running = false;
    // draw one static frame of rain so the vibe remains without motion
    for (var s = 0; s < 40; s++){ last = 0; running = true; frame(performance.now() + s * 40); }
    running = false;
  } else {
    requestAnimationFrame(frame);
  }

  /* controls */
  var toggle = document.getElementById("rainToggle");
  function syncToggle(){
    toggle.textContent = running ? "⏸ pause rain" : "▶ resume rain";
    toggle.setAttribute("aria-pressed", running ? "true" : "false");
  }
  toggle.addEventListener("click", function(){
    running = !running;
    if (running) requestAnimationFrame(frame);
    syncToggle();
  });
  syncToggle();
  var modeBtns = document.querySelectorAll("[data-mode]");
  modeBtns.forEach(function(b){
    b.addEventListener("click", function(){
      mode = b.getAttribute("data-mode");
      modeBtns.forEach(function(x){ x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    });
  });
  document.getElementById("speed").addEventListener("input", function(e){ speedMul = parseFloat(e.target.value); });
  document.getElementById("density").addEventListener("input", function(e){ densityMul = parseFloat(e.target.value); buildColumns(); });

  /* ============ BOOT SEQUENCE ============ */
  var bootEl = document.getElementById("boot");
  var bootLines = [
    "> wake_up_arun.exe",
    "> connection established — Kamloops, BC",
    "> status: available for co-op · Jan 2027"
  ];
  if (reduceMotion){
    bootEl.textContent = bootLines.join("\n");
  } else {
    var li = 0, ci = 0, out = "";
    (function typeBoot(){
      if (li >= bootLines.length) return;
      var line = bootLines[li];
      if (ci <= line.length){
        bootEl.textContent = out + line.slice(0, ci);
        ci++;
        setTimeout(typeBoot, 14);
      } else {
        out += line + "\n"; li++; ci = 0;
        setTimeout(typeBoot, 120);
      }
    })();
  }

  /* ============ TYPED ROLES ============ */
  var roles = [
    "Software Developer",
    "AR Research Assistant @ TRU",
    "Radio Host — Journey with Arun",
    "FIDE 1587 · Chess Player",
    "Co-op Candidate — Jan 2027"
  ];
  var typedEl = document.getElementById("typed");
  if (reduceMotion){
    typedEl.textContent = roles[0];
  } else {
    var ri = 0, rci = 0, deleting = false;
    (function typeRole(){
      var word = roles[ri];
      if (!deleting){
        rci++;
        typedEl.textContent = word.slice(0, rci);
        if (rci === word.length){ deleting = true; return setTimeout(typeRole, 1700); }
        return setTimeout(typeRole, 55);
      } else {
        rci--;
        typedEl.textContent = word.slice(0, rci);
        if (rci === 0){ deleting = false; ri = (ri + 1) % roles.length; return setTimeout(typeRole, 300); }
        return setTimeout(typeRole, 26);
      }
    })();
  }
})();
