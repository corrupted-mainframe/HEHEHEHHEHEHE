(() => {
  'use strict';

  /* ============ Config ============ */
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TYPE = { base: 16, jitter: 14, pauseEnd: 320, pauseComma: 140, pauseLine: 220 }; // ms
  const BLOOM_MS = 8000;

  /* ============ The letter (exact text, do not edit) ============ */
  // \u200E is the invisible left-to-right mark that sits right after the ❀ in the original.
  const LETTER_TEXT = `HELOWW(≧∇≦)/!!

I know that things have been a little difficult for you lately, and I know that you're feeling sad. I might not fully understand everything you're going through, and I know that I can't magically make all those feelings disappear, but I wanted to do something, even just a little something, to hopefully make your day a bit better.

So, I made this little thingy for you. It's kind of an imperfect program, just like how I am sometimes  SHASHHAHSHAHAHA. I spent some time putting this together.

I know it's not much, and it's definitely not some kind of magical solution to everything, but I hope it reminds you that even on days when things don't feel right, there are still little things worth smiling about.

You don't always have to be happy. You don't have to pretend that everything is okay when it isn't. It's okay to have slow days, to feel tired, to take a break, and to give yourself some time. You deserve that, too.

And please don't be too hard on yourself, okehh? I hope you remember how much you've accomplished, how far you've come, and how yoh know, many more beautiful things are waiting for yoh. Give yourself some credit, even for the little things. Yoh don't have to figure everything out all at once.

And also, please don't ever say that you won't eat for an entire day or you won't eat, okay? That's bad for yoh, and I don't want you neglecting yohsilp like dat. Even ip yoh don't feel liek eating much, pliss try to eat something, even if it's just a little ❀\u200Eܓ(｡◠ ꇴ ◠｡ ).

And besides, who's going to take care of this little loaf of bread if she doesn't take care of herself? HEHEHE. So please eat properly, drink enough water, and get enough rest, okiiii? You deserve to be taken care of, too. Don't forget dat  (｡•̀ ⤙ •́ ｡ꐦ) !!!!

Anyway, I hope this makes you smile, even for just a little while. No pressure to feel better immediately. Just take things one step at a time.

TAKE CARE ALWAYS!! And please be kind to yourself, little loaf of bread.

MIHH LABB YOHHH!!

From,
The man who slaves his brain`;

  /* ============ Elements ============ */
  const slide1 = document.getElementById('slide1');
  const slide2 = document.getElementById('slide2');
  const pressBtn = document.getElementById('pressBtn');
  const letter = document.getElementById('letter');
  const letterText = document.getElementById('letterText');
  const flowerCanvas = document.getElementById('flower');
  const giftCanvas = document.getElementById('gift');

  /* ============ Small helpers ============ */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => 0.5 - Math.cos(Math.PI * t) / 2;

  /* ============ Pixel gift icon ============ */
  const GIFT_MAP = [
    '..BBB.BBB..',
    '..B.BBB.B..',
    '....BRB....',
    'LLLLLRLLLLL',
    'LLLLLRLLLLL',
    'DDDDDRDDDDD',
    '.PPPPRPPPP.',
    '.PPPPRPPPP.',
    '.PPPPRPPPP.',
    '.PPPPRPPPP.',
    '.DDDDRDDDD.'
  ];
  const GIFT_COLORS = { B: '#f06fae', L: '#ffb3d6', D: '#e58fbc', P: '#ffcfe6', R: '#c4a8ff' };

  function drawGift() {
    const ctx = giftCanvas.getContext('2d');
    GIFT_MAP.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (GIFT_COLORS[ch]) { ctx.fillStyle = GIFT_COLORS[ch]; ctx.fillRect(x, y, 1, 1); }
      });
    });
  }

  /* ============ Pixel flower ============ */
  const W = 32, H = 44;
  const CX = 16, CY = 15;
  const COL = {
    stemL: '#a8e0b8', stemD: '#7cc79a', leafL: '#b9ebc6', leafD: '#86cf9f',
    pinkL: '#ffd1e6', pinkD: '#f7a6cb', lavL: '#dccbff', lavD: '#b9a0f2',
    cenL: '#fff0b3', cenD: '#f6c977'
  };

  const LEAF = ['GG....', '.GGG..', '..GGGg', '....gg'];
  const LEAVES = [
    { x0: 9, y0: 35, start: 0.18, mirror: true },
    { x0: 9, y0: 29, start: 0.30, mirror: false }
  ];

  let flowerT = 0;
  let scale = 8;

  const fctx = flowerCanvas.getContext('2d');

  function buildFrame(t) {
    const g = Array.from({ length: H }, () => Array(W).fill(null));
    const put = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };

    const stemP = clamp(t / 0.45);
    const topY = Math.round((H - 1) - (H - 1 - CY) * stemP);
    for (let y = topY; y < H; y++) { put(15, y, COL.stemL); put(16, y, COL.stemD); }

    LEAVES.forEach(l => {
      const p = clamp((t - l.start) / 0.25);
      if (p <= 0) return;
      LEAF.forEach((row, r) => {
        [...row].forEach((ch, c) => {
          if (ch === '.') return;
          const d = (5 - c) + (3 - r);
          if (d > p * 8) return;
          const x = l.x0 + c;
          put(l.mirror ? 31 - x : x, l.y0 + r, ch === 'G' ? COL.leafL : COL.leafD);
        });
      });
    });

    if (t >= 0.45) {
      const e = easeOut(clamp((t - 0.45) / 0.55));
      const Lp = 2 + 10 * e;
      const rc = 1.4 + 2.0 * e;
      const a = 0.46 * Lp, uc = 0.54 * Lp + 0.8, b = 0.17 * Lp + 0.35;

      for (let y = CY - 14; y <= CY + 14; y++) {
        for (let x = CX - 14; x <= CX + 14; x++) {
          const dx = x + 0.5 - CX, dy = y + 0.5 - CY;
          let best = null;
          for (let k = 0; k < 8; k++) {
            const ang = k * Math.PI / 4 - Math.PI / 2;
            const ca = Math.cos(ang), sa = Math.sin(ang);
            const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
            const d = Math.pow((u - uc) / a, 2) + Math.pow(v / b, 2);
            if (d <= 1 && (!best || d < best.d)) best = { d, k };
          }
          if (best) {
            const lav = best.k % 2 === 1, edge = best.d > 0.5;
            put(x, y, lav ? (edge ? COL.lavD : COL.lavL) : (edge ? COL.pinkD : COL.pinkL));
          }
          const dist = Math.hypot(dx, dy);
          if (dist <= rc) put(x, y, dist > rc - 1.1 ? COL.cenD : COL.cenL);
        }
      }
    }
    return g;
  }

  function renderFlower(t) {
    flowerT = t;
    const g = buildFrame(t);
    fctx.clearRect(0, 0, flowerCanvas.width, flowerCanvas.height);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (g[y][x]) {
          fctx.fillStyle = g[y][x];
          fctx.fillRect(x * scale, y * scale, scale, scale);
        }
      }
    }
  }

  function sizeFlower() {
    scale = Math.max(3, Math.floor(slide2.clientHeight / H));
    flowerCanvas.width = W * scale;
    flowerCanvas.height = H * scale;
    flowerCanvas.style.width = W * scale + 'px';
    flowerCanvas.style.height = H * scale + 'px';
    renderFlower(flowerT);
  }

  function growFlower() {
    if (REDUCED) { renderFlower(1); return; }
    const start = performance.now();
    (function frame(now) {
      const p = clamp((now - start) / BLOOM_MS);
      renderFlower(easeInOut(p));
      if (p < 1) requestAnimationFrame(frame);
    })(start);
  }

  /* ============ Typewriter ============ */
  const segment = s =>
    (typeof Intl !== 'undefined' && Intl.Segmenter)
      ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s), x => x.segment)
      : Array.from(s);

  let stick = true;
  letter.addEventListener('scroll', () => {
    stick = letter.scrollHeight - letter.scrollTop - letter.clientHeight < 40;
  }, { passive: true });

  function typeLetter() {
    const chars = segment(LETTER_TEXT);
    const textNode = document.createTextNode('');
    const caret = document.createElement('span');
    caret.className = 'caret';
    letterText.append(textNode, caret);

    if (REDUCED) {
      textNode.nodeValue = LETTER_TEXT;
      caret.remove();
      return;
    }

    let i = 0;
    (function step() {
      if (i >= chars.length) return;
      const ch = chars[i++];
      textNode.nodeValue += ch;
      if (stick) letter.scrollTop = letter.scrollHeight;

      let delay = TYPE.base + Math.random() * TYPE.jitter;
      if (/[.!?]/.test(ch)) delay += TYPE.pauseEnd;
      else if (ch === ',') delay += TYPE.pauseComma;
      else if (ch === '\n') delay += TYPE.pauseLine;
      setTimeout(step, delay);
    })();
  }

  /* ============ Slide 1 -> 2 transition ============ */
  let started = false;

  pressBtn.addEventListener('click', () => {
    if (started) return;
    started = true;
    pressBtn.classList.add('is-pressed');

    const pressMs = REDUCED ? 0 : 350;
    const fadeMs = REDUCED ? 0 : 800;

    setTimeout(() => {
      slide1.classList.remove('is-active');
      slide1.setAttribute('aria-hidden', 'true');
    }, pressMs);

    setTimeout(() => {
      slide2.classList.add('is-active');
      slide2.setAttribute('aria-hidden', 'false');
      sizeFlower();
      growFlower();
      typeLetter();
      letter.focus({ preventScroll: true });
    }, pressMs + fadeMs);
  });

  /* ==========================================================
     SLIDES 3 & 4  (NEW)
     Slide 3 = menu.  Slide 4 = cinematic pixel-art player.
     ========================================================== */
  const $ = id => document.getElementById(id);
  const slide3 = $('slide3'), slide4 = $('slide4');
  const ALL_SLIDES = [slide1, slide2, slide3, slide4];

  // Generic navigation: exactly one slide is active at a time
  function goTo(target) {
    ALL_SLIDES.forEach(s => {
      const on = s === target;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
  }

  /* ---------- Cinematic engine ---------- */
  const Cine = (() => {
    /* ===== AUDIO TIMELINE =====
       Measured from the supplied 30-second MP3 (energy analysis of the actual file:
       silence, vocal phrase boundaries, kick-drum onsets). The animation is a pure
       function of audio.currentTime, so these are the only timing numbers it uses. */
    // The MP3 lives in the project folder, next to index.html. The first name is the one to use;
    // the second is the original download name, tried automatically if the first is not found.
    const AUDIO_SRCS = ['super-trouper.mp3', 'ABBA_-_Super_Trouper__1_.mp3'];
    const FALLBACK_DUR = 30.19;              // used until the browser reports the real duration
    const CUE = {
      vocal1: 2.69,                 // first vocal entrance (0 - 2.69 s is silence)
      p2: 6.76, p2End: 10.01,       // 2nd sung phrase
      p3: 10.78, p3End: 14.03,      // 3rd sung phrase (a pause sits on each side of it)
      p4: 14.70,                    // 4th phrase begins and runs into the drum entrance
      beat: 17.01,                  // kick drum enters, then every ~0.505 s
      turnEnd: 19.03,               // 4 kicks later: camera has finished turning to the courtyard
      zoomEnd: 25.10,               // 16 kicks after the entrance: zoom onto her has settled
      outStart: 28.61               // final fade to black, finishing with the clip
    };
    const KICK_PERIOD = 0.5046;     // 27 kicks measured between 17.01 s and 30.13 s
    // The four lyric lines, each shown exactly while it is sung (times measured from the MP3).
    const CAPTIONS = [
      { a: CUE.vocal1, b: 6.57,       kind: 'lyric', text: "Super Trouper beams are gonna blind me" },
      { a: CUE.p2,     b: CUE.p2End,  kind: 'lyric', text: "But I won't feel blue" },
      { a: CUE.p3,     b: CUE.p3End,  kind: 'lyric', text: "Like I always do" },
      { a: CUE.p4,     b: 16.95,      kind: 'lyric', text: "'Cause somewhere in the crowd there's you" }
    ];

    const cv = $('cine'), cx = cv.getContext('2d');
    const wc = document.createElement('canvas');           // off-screen world buffer
    wc.width = 320; wc.height = 180;
    const g = wc.getContext('2d');
    cx.imageSmoothingEnabled = false;
    g.imageSmoothingEnabled = false;
    const VW = 320, VH = 180, GY = 110;

    /* ----- helpers ----- */
    const sm = t => { t = clamp(t); return t * t * (3 - 2 * t); };
    const H2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const rgb = a => 'rgb(' + a.map(Math.round).join() + ')';
    const lerpA = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const conv = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, H2(v)]));
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    // crisp scanline ellipse (no anti-aliasing)
    const ell = (q, x, y, rx, ry, c) => {
      q.fillStyle = c;
      for (let j = -ry; j <= ry; j++) {
        const hw = Math.floor(rx * Math.sqrt(1 - (j * j) / (ry * ry)));
        if (hw > 0) q.fillRect(Math.round(x) - hw, Math.round(y) + j, hw * 2, 1);
      }
    };
    const spr = (rows, pal) => {
      const s = document.createElement('canvas');
      s.width = rows[0].length; s.height = rows.length;
      const q = s.getContext('2d');
      rows.forEach((r, y) => [...r].forEach((ch, x) => {
        if (pal[ch]) { q.fillStyle = pal[ch]; q.fillRect(x, y, 1, 1); }
      }));
      return s;
    };

    /* ----- environment palettes: BLUE night  ->  WARM golden ----- */
    const BLc = conv({ skyT: '#0a0e2a', skyB: '#24396f', hill: '#101a3a', hill2: '#16244d', wall: '#5d6a94', wallS: '#46517a',
      roof: '#1f2d55', roofD: '#162147', win: '#8fb5ff', door: '#2a3b6a', flA: '#2b3558', flB: '#26304f', grout: '#1d2644',
      tree: '#14284a', treeHi: '#1d3a66', trunk: '#1a2038', col: '#7c88b0', ceil: '#0d1330' });
    const WMc = conv({ skyT: '#6b4a7a', skyB: '#ffb26b', hill: '#7a4f5e', hill2: '#a8645a', wall: '#f2dcae', wallS: '#d9b98a',
      roof: '#b5543e', roofD: '#8f3f30', win: '#ffe6a8', door: '#8a5a3a', flA: '#d8bc92', flB: '#cfb185', grout: '#bfa57c',
      tree: '#4f7a3f', treeHi: '#7fa84e', trunk: '#6a4630', col: '#fff1d0', ceil: '#7a4b4b' });
    let warmV = 0;
    const tk = k => lerpA(BLc[k], WMc[k], warmV);
    const c = k => rgb(tk(k));

    /* ----- SPRITES (hand-written pixel maps) ----- */
    // Boy, seen from behind. H hair, h rim light, S skin, O hoodie, o hoodie shade, P trousers, K shoes
    const BOY = [
      '....HHHHHH....', '...HHHHHHHH...', '..hHHHHHHHHh..', '..hHHHHHHHHh..', '..hHHHHHHHHh..',
      '..SHHHHHHHHS..', '...HHHHHHHH...', '.....SSSS.....', '..OOOOOOOOOO..', '.hOOOOOOOOOOh.',
      'hOOOOOOOOOOOOh',
      ...Array(8).fill('oOOOOOooOOOOOo'),
      '.OOOOOOOOOOOO.', '..PPPPPPPPPP..',
      ...Array(4).fill('..PPPP..PPPP..'),
      '..KKKK..KKKK..'
    ];
    const BOY_BLUE = spr(BOY, { H: '#14172b', h: '#9fc8ff', S: '#8a7a8a', O: '#232a4a', o: '#171c36', P: '#161a2e', K: '#0c0e1a' });
    const BOY_WARM = spr(BOY, { H: '#241a24', h: '#ffc27a', S: '#e0aa86', O: '#3a2e3f', o: '#2a2030', P: '#2b2230', K: '#120d12' });

    // Students (front view). H hair, S skin, e eye, m mouth, T top, P bottoms, K shoes
    const PERSON = [
      '..HHHHHH..', '.HHHHHHHH.', '.HHSSSSHH.', '.HSSSSSSH.', '.HSeSSeSH.', '.HSSSSSSH.', '..SSmmSS..', '...SSSS...',
      '.TTTTTTTT.', 'TTTTTTTTTT', 'TTTTTTTTTT', 'TTTTTTTTTT', 'STTTTTTTTS', '.TTTTTTTT.',
      '..PPPPPP..', '..PPPPPP..', '..PP..PP..', '..PP..PP..', '..KK..KK..', '..KK..KK..'
    ];
    const WALK = ['.PP....PP.', '.PP....PP.', '.KK....KK.', '.KK....KK.'];
    const personMap = (long, walk) => {
      const r = PERSON.slice();
      if (long) { r[7] = '.HHSSSSHH.'; r[8] = '.HTTTTTTH.'; r[9] = 'HTTTTTTTTH'; r[10] = 'HTTTTTTTTH'; }
      if (walk) r.splice(16, 4, ...WALK);
      return r;
    };

    // The girl: long hair, small hair bow, blush and a gentle smile
    const GIRL = spr([
      '..HHHHHH..', '.HHHHHHbH.', '.HHSSSSHH.', '.HSSSSSSH.', '.HSeSSeSH.', '.HcmSSmcH.', '..SSmmSS..', '.HHSSSSHH.',
      '.HTTTTTTH.', 'HHTTTTTTHH', 'HTTTTTTTTH', '.TTTTTTTT.', 'STTTTTTTTS', '.TTTTTTTT.',
      '.PPPPPPPP.', '.PPPPPPPP.', '..SS..SS..', '..SS..SS..', '..KK..KK..', '..KK..KK..'
    ], { H: '#1b1216', b: '#ff8fb8', S: '#f2c6a0', e: '#2a1a20', m: '#b5524f', c: '#f4a3a0', T: '#fff0b8', P: '#3a4a7a', K: '#3a2a2a' });
    const GIRL_X = 480, GIRL_FEET = 158;

    const HAIR = ['#1a1414', '#2b1b12', '#4a2c1a', '#0f0f18'];
    const SKIN = ['#e6b48f', '#c98f6a', '#a8704f', '#f0c8a0'];
    const TOPS = ['#e9eef2', '#3a6fb0', '#d9534f', '#f2c14e', '#6bbf8a', '#9b6bd1', '#e88fb0', '#4aa3a2'];
    const BOT = ['#2a2f4a', '#23232b', '#3b3b44', '#5a3a2a'];
    // [world x, feet y, scale]  (scale 1 = far row, 2 = near row)
    const CROWD = [
      [336, 130, 1], [352, 133, 1], [372, 136, 1], [396, 133, 1], [424, 137, 1], [452, 134, 1],
      [510, 135, 1], [536, 132, 1], [558, 137, 1], [592, 134, 1], [614, 136, 1],
      [352, 152, 2], [384, 164, 2], [416, 150, 2], [444, 168, 2], [460, 148, 2], [502, 160, 2],
      [516, 150, 2], [540, 166, 2], [566, 150, 2], [596, 164, 2], [622, 152, 2]
    ];
    const students = CROWD.map(([x, y, sc], i) => {
      const pal = { H: HAIR[(i * 7) % 4], S: SKIN[(i * 5 + 1) % 4], e: '#1a1218', m: '#8a4a4a',
        T: TOPS[(i * 3 + i % 5) % 8], P: BOT[(i * 11) % 4], K: '#1a1a22' };
      const long = i % 3 === 1, walk = i % 3 === 0;
      return { x, y, sc, i, walk, A: spr(personMap(long, false), pal), B: walk ? spr(personMap(long, true), pal) : null };
    }).sort((a, b) => a.y - b.y);

    /* ----- WORLD DRAWING (layers with parallax) ----- */
    function tree(x) {
      R(x - 2, 92, 4, 24, c('trunk'));
      ell(g, x, 80, 28, 19, c('tree'));
      ell(g, x - 6, 74, 16, 10, c('treeHi'));
      for (let k = 0; k < 10; k++) {
        const px = x - 22 + ((k * 37) % 44), py = 66 + ((k * 53) % 26);
        if (Math.pow((px - x) / 26, 2) + Math.pow((py - 80) / 17, 2) < 1) R(px, py, 2, 2, c('treeHi'));
      }
    }

    function flag(x, A) {   // Philippine flag, waving frame by frame
      R(x, 28, 2, 88, '#8a8a96');
      R(x - 1, 26, 4, 3, '#e8c34a');
      for (let col = 0; col < 26; col++) {
        const dy = Math.round(Math.sin(A * 3 + col * 0.45) * 1.2 * (col / 26));
        R(x + 2 + col, 30 + dy, 1, 7, '#0038a8');
        R(x + 2 + col, 37 + dy, 1, 7, '#ce1126');
        if (col < 10) {
          const hh = Math.round(14 * (1 - col / 10));
          R(x + 2 + col, 30 + dy + 7 - Math.floor(hh / 2), 1, hh, '#ffffff');
        }
      }
      R(x + 3, 36, 2, 2, '#fcd116');
    }

    function drawStudent(s, t, camX) {
      let x = s.x, f = s.A;
      if (s.walk) {   // walking pace follows the kick drum
        x += Math.sin(t * 0.35 + s.i) * 14;
        f = ((Math.floor((t - CUE.beat) / KICK_PERIOD + s.i) % 2) + 2) % 2 ? s.B : s.A;
      }
      g.drawImage(f, Math.round(x - 5 * s.sc - camX), Math.round(s.y - 20 * s.sc), 10 * s.sc, 20 * s.sc);
    }

    function world(camX, A, t, dimP, gl) {
      const T = wx => Math.round(wx - camX);

      // sky (stepped bands)
      for (let i = 0; i < 9; i++) R(0, i * 8, VW, 8, rgb(lerpA(tk('skyT'), tk('skyB'), i / 8)));

      // distant hills (parallax 0.3)
      const o3 = Math.round(camX * 0.3);
      for (let x = 0; x < VW; x += 2) {
        const wx = x + o3;
        const h1 = Math.round((12 + 7 * Math.sin(wx * 0.035) + 4 * Math.sin(wx * 0.11 + 1)) / 2) * 2;
        const h2 = Math.round((8 + 6 * Math.sin(wx * 0.05 + 2) + 3 * Math.sin(wx * 0.15)) / 2) * 2;
        R(x, 72 - h1, 2, h1 + 2, c('hill2'));
        R(x, 72 - h2, 2, h2 + 2, c('hill'));
      }

      // classroom block (parallax 0.7): roof, wall, windows, doors
      const o7 = Math.round(camX * 0.7);
      R(0, 72, VW, 38, c('wall'));
      R(0, 104, VW, 6, c('wallS'));
      R(0, 58, VW, 2, c('roofD'));
      R(0, 60, VW, 10, c('roof'));
      R(0, 70, VW, 2, c('wallS'));
      for (let x = -(o7 % 6); x < VW; x += 6) R(x, 62, 1, 8, c('roofD'));
      for (let sx = -(o7 % 40) - 40; sx < VW; sx += 40) {
        const idx = Math.round((sx + o7) / 40);
        if (idx % 4 === 3) {                       // classroom door
          R(sx + 11, 80, 18, 30, c('wallS'));
          R(sx + 12, 81, 16, 29, c('door'));
          R(sx + 19, 81, 2, 29, c('wallS'));
        } else {                                   // window
          R(sx + 10, 78, 20, 14, c('wallS'));
          R(sx + 11, 79, 18, 12, c('win'));
          R(sx + 19, 79, 2, 12, c('wallS'));
          R(sx + 11, 84, 18, 2, c('wallS'));
          R(sx + 9, 92, 22, 2, c('wallS'));
        }
      }

      // courtyard trees + flagpole (parallax 1)
      [345, 610].forEach(wx => tree(T(wx)));
      flag(T(575), A);

      // floor tiles
      const rows = [110, 114, 119, 125, 132, 140, 149, 159, 170, 180];
      for (let i = 0; i < 9; i++) R(0, rows[i], VW, rows[i + 1] - rows[i], c(i % 2 ? 'flB' : 'flA'));
      for (let wx = 0; wx < 700; wx += 40) { const x = T(wx); if (x > -2 && x < VW) R(x, 110, 1, 70, c('grout')); }
      const ln = 'rgba(255,255,255,.28)';
      R(T(410), 140, 200, 1, ln); R(T(410), 173, 200, 1, ln); R(T(410), 140, 1, 34, ln); R(T(610), 140, 1, 34, ln);

      // covered walkway (left side): ceiling, fascia, railing, columns
      R(T(0), 0, 300, 20, c('ceil'));
      R(T(0), 18, 300, 2, c('roofD'));
      R(T(0), 20, 300, 6, c('roof'));
      R(T(0), 26, 300, 2, c('roofD'));
      [14, 114, 214].forEach(s0 => {
        R(T(s0), 96, 94, 2, c('col')); R(T(s0), 106, 94, 2, c('col'));
        for (let k = 0; k < 94; k += 6) R(T(s0 + k), 98, 1, 8, c('col'));
      });
      [8, 108, 208, 298].forEach(wx => {
        R(T(wx), 28, 6, 88, c('col'));
        R(T(wx) + 4, 28, 2, 88, c('wallS'));
        R(T(wx) - 1, 112, 8, 4, c('wallS'));
      });

      // crowd (far -> near)
      students.forEach(s => drawStudent(s, t, camX));

      // darken the crowd/world, then light the girl
      if (dimP > 0) { g.fillStyle = `rgba(6,8,22,${0.5 * dimP})`; g.fillRect(0, 0, VW, VH); }
      const gx = GIRL_X - camX;
      if (gl > 0) {
        g.globalCompositeOperation = 'lighter';
        [[40, 9, .07], [30, 7, .09], [20, 5, .12]].forEach(([rx, ry, al]) => ell(g, gx, 157, rx, ry, `rgba(255,200,120,${al * gl})`));
        [[26, 38, .04], [19, 30, .05], [13, 22, .07]].forEach(([rx, ry, al]) => ell(g, gx, 138, rx, ry, `rgba(255,214,150,${al * gl})`));
        g.globalCompositeOperation = 'source-over';
      }
      g.drawImage(GIRL, Math.round(gx - 10), GIRL_FEET - 40, 20, 40);
    }

    // stepped, pixel-banded spotlight beam from the top of the frame
    function beam(x, col, a) {
      if (a < 0.004) return;
      cx.fillStyle = `rgba(${col},${a})`;
      [1, 0.62, 0.32].forEach(f => {
        for (let y = 0; y < 176; y += 2) {
          const hw = Math.round((6 + y * 0.36) * f);
          cx.fillRect(x - hw, y, hw * 2, 2);
        }
        ell(cx, x, 174, Math.round(70 * f), Math.max(2, Math.round(9 * f)), `rgba(${col},${a})`);
      });
    }

    /* ----- RENDER one frame: a pure function of the audio time t ----- */
    function render(t, dur) {
      const A = performance.now() / 1000;                       // ambient motion only (breathing, flag)
      warmV = sm((t - CUE.p2) / (CUE.p3 - CUE.p2));             // blue -> warm through "won't feel blue" and the pause after it
      const fwd = sm((t - CUE.p2) / (CUE.p4 - CUE.p2));         // slow push-in until the crowd phrase
      const pp = sm((t - CUE.p4) / (CUE.turnEnd - CUE.p4));     // camera turns to the courtyard
      const zp = sm((t - CUE.turnEnd) / (CUE.zoomEnd - CUE.turnEnd)); // slow zoom onto her
      const dimP = pp;
      const ph = (t - CUE.beat) / KICK_PERIOD;
      const pulse = t >= CUE.beat ? Math.exp(-(ph - Math.floor(ph)) * 5) : 0;  // soft light pulse on every kick
      const gl = sm((t - (CUE.p4 + 1.5)) / 5) * (0.9 + 0.1 * pulse);
      const spot = 0.3 + 0.7 * sm((t - CUE.vocal1) / 1.5);      // spotlight comes up with the first vocal
      const camX = Math.round(pp * 320);

      world(camX, A, t, dimP, gl);

      // camera: slow push-in, then zoom onto the girl (ends at an exact 4x)
      const zb = 1 + 0.12 * fwd;
      const z = zb + (4 - zb) * zp;
      const sw = Math.round(VW / z), sh = Math.round(VH / z);
      const sx = clamp(Math.round(160 - sw / 2), 0, VW - sw);
      const sy = clamp(Math.round(90 + 45 * zp - sh / 2), 0, VH - sh);
      cx.imageSmoothingEnabled = false;
      cx.drawImage(wc, sx, sy, sw, sh, 0, 0, VW, VH);

      // colour grade
      cx.fillStyle = `rgba(18,46,130,${0.30 * (1 - warmV)})`; cx.fillRect(0, 0, VW, VH);
      cx.fillStyle = `rgba(255,165,70,${0.14 * warmV})`; cx.fillRect(0, 0, VW, VH);

      // the boy (screen space, so he stays put while the world moves)
      const bx = Math.round(139 - pp * 115 - zp * 45), by = 102;
      beam(bx + 21, '190,220,255', 0.055 * spot * (1 - warmV) * (1 - 0.85 * dimP));
      beam(bx + 21, '255,205,130', 0.045 * spot * warmV * (1 - 0.85 * dimP));
      const bob = Math.floor(A * 0.6) % 2;
      const drawBoy = (sp, al) => {
        if (al < 0.01) return;
        cx.globalAlpha = al;
        cx.drawImage(sp, 0, 0, 14, 20, bx, by - bob * 3, 42, 60);
        cx.drawImage(sp, 0, 20, 14, 6, bx, by + 60, 42, 18);
        cx.globalAlpha = 1;
      };
      drawBoy(BOY_BLUE, 1);
      drawBoy(BOY_WARM, warmV);

      // stepped vignette
      for (let i = 0; i < 5; i++) {
        cx.fillStyle = `rgba(0,0,0,${0.07 * (5 - i)})`;
        cx.fillRect(i * 3, i * 3, VW - i * 6, 3);
        cx.fillRect(i * 3, VH - i * 3 - 3, VW - i * 6, 3);
        cx.fillRect(i * 3, i * 3 + 3, 3, VH - i * 6 - 6);
        cx.fillRect(VW - i * 3 - 3, i * 3 + 3, 3, VH - i * 6 - 6);
      }

      // fade in from black during the silent lead-in, fade out with the end of the clip
      const fade = Math.max(1 - clamp(t / 2.2), clamp((t - CUE.outStart) / Math.max(0.5, dur - CUE.outStart)));
      if (fade > 0) { cx.fillStyle = `rgba(0,0,0,${fade})`; cx.fillRect(0, 0, VW, VH); }
    }

    /* ----- captions: chosen purely from t, so seeking always shows the right one ----- */
    const capEl = $('caption');
    let capKey = -2, capTimer = 0;
    function caption(t) {
      let key = -1;
      CAPTIONS.forEach((k, i) => { if (t >= k.a && t < k.b) key = i; });
      if (key === capKey) return;
      capKey = key;
      capEl.classList.remove('show');
      clearTimeout(capTimer);
      capTimer = setTimeout(() => {
        if (key < 0) { capEl.textContent = ''; return; }
        capEl.textContent = CAPTIONS[key].text;
        capEl.className = 'caption show ' + CAPTIONS[key].kind;
      }, 150);
    }

    /* ----- transport: the <audio> element is the master clock ----- */
    const audio = $('song');
    const seekEl = $('seek'), timeEl = $('timeNow');
    let src = 'none';                 // none | loading | ready | failed
    let playing = false, wantPlay = false, dur = FALLBACK_DUR;
    let clockBase = 0, clockAnchor = 0;   // fallback clock, used only when no audio is available
    let on = false, raf = 0, seeking = false;

    const useAudio = () => src === 'loading' || src === 'ready';
    const fmt = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const getT = () => useAudio()
      ? audio.currentTime
      : (playing ? Math.min(dur, clockBase + (performance.now() - clockAnchor) / 1000) : clockBase);

    function setPlaying(b) { playing = b; }

    let srcIdx = 0;
    function loadSource(url) { src = 'loading'; audio.src = url; audio.load(); }
    function tryAudio(i) { srcIdx = i; loadSource(AUDIO_SRCS[i]); }

    function failAudio() {            // no usable audio: keep going silently on a fallback clock
      if (src === 'failed') return;
      src = 'failed';
      audio.removeAttribute('src');
      clockBase = 0; clockAnchor = performance.now();
      setPlaying(wantPlay);
    }

    function seek(t) {
      t = clamp(t, 0, dur);
      if (useAudio()) { try { audio.currentTime = t; } catch (e) { /* metadata not ready yet */ } }
      else { clockBase = t; clockAnchor = performance.now(); }
      frame();
    }

    function play() {
      if (getT() >= dur - 0.05) seek(0);
      wantPlay = true;
      if (useAudio()) {
        const p = audio.play();
        if (p && p.catch) p.catch(err => {
          if (err && err.name === 'AbortError') return;
          if (err && err.name === 'NotAllowedError') finishRun();   // browser blocked audio: back to the menu; the next click will play
          // any other failure raises the audio element's 'error' event, handled below
        });
      } else {
        clockBase = getT(); clockAnchor = performance.now(); setPlaying(true);
      }
    }

    function pause() {
      wantPlay = false;
      if (useAudio()) audio.pause();
      else { clockBase = getT(); setPlaying(false); }
    }

    function ui(t) {
      if (!seeking) seekEl.value = String(Math.round(t / dur * 1000));
      timeEl.textContent = fmt(t) + ' / ' + fmt(dur);
    }
    function frame() { const t = getT(); render(t, dur); caption(t); ui(t); }

    // When the clip finishes: stop, reset audio + animation to 0:00, then hand control back (to the Slide 3 menu)
    let endCb = null;
    function finishRun() {
      if (!on) return;
      on = false; cancelAnimationFrame(raf);
      wantPlay = false; setPlaying(false);
      seek(0);
      if (endCb) endCb();
    }

    function loop() {
      if (!on) return;
      if (!useAudio() && playing && getT() >= dur - 0.001) { finishRun(); return; }
      frame();
      raf = requestAnimationFrame(loop);
    }

    audio.addEventListener('loadedmetadata', () => { if (isFinite(audio.duration) && audio.duration > 1) dur = audio.duration; });
    audio.addEventListener('canplay', () => {
      if (src === 'loading') src = 'ready';
      // if Play was requested while an alternative filename was still loading, start now
      if (on && wantPlay && audio.paused && useAudio()) { const p = audio.play(); if (p && p.catch) p.catch(() => {}); }
    });
    audio.addEventListener('error', () => {
      if (!audio.getAttribute('src') || src === 'failed') return;
      if (srcIdx + 1 < AUDIO_SRCS.length) { tryAudio(srcIdx + 1); return; }
      console.warn('Audio not found. Put the MP3 in the same folder as index.html, named: ' + AUDIO_SRCS.join('  (or)  '));
      failAudio();
    });
    audio.addEventListener('play', () => { if (useAudio()) setPlaying(true); });
    audio.addEventListener('pause', () => { if (useAudio()) setPlaying(false); });
    audio.addEventListener('ended', () => { if (useAudio()) { setPlaying(false); wantPlay = false; finishRun(); } });

    seekEl.addEventListener('pointerdown', () => { seeking = true; });
    seekEl.addEventListener('pointerup', () => { seeking = false; });
    seekEl.addEventListener('input', () => { seek(seekEl.value / 1000 * dur); });
    seekEl.addEventListener('change', () => { seeking = false; });

    // The MP3 sits in the project folder; load it once so it is ready when the button is pressed
    tryAudio(0);

    return {
      onEnd(fn) { endCb = fn; },
      open() {
        on = true; capKey = -2;
        seek(0); play();
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(loop);
      },
      close() {
        on = false; cancelAnimationFrame(raf);
        pause();
        const d = document;
        if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      }
    };
  })();

  /* ---------- Slide 2/3/4 navigation ---------- */
  $('giftBtn').addEventListener('click', () => goTo(slide3));
  $('watBtn').addEventListener('click', () => { goTo(slide4); Cine.open(); });
  $('backBtn').addEventListener('click', () => goTo(slide2));
  Cine.onEnd(() => goTo(slide3));   // clip finished -> back to the Slide 3 menu (already reset)

  /* ============ Init ============ */
  drawGift();
  sizeFlower();
  window.addEventListener('resize', sizeFlower);
})();
