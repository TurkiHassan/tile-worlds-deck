// Runs inside the page while it is being checked; it is never part of a deck.
// It measures what a viewer would see: which words on the slabs are really visible, how large their letters are, what the window cuts off.
(() => {
  // every word drawn on a slab, with its place in the drawing
  const P = CanvasRenderingContext2D.prototype, fill = P.fillText, G = WebGL2RenderingContext.prototype, image = G.texImage2D;
  const lum = c => { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  let probe; const colour = s => { if (!probe) { const c = document.createElement('canvas'); c.width = c.height = 1; probe = c.getContext('2d', {willReadFrequently: true}); } probe.clearRect(0, 0, 1, 1); probe.fillStyle = s; probe.fillRect(0, 0, 1, 1); return [...probe.getImageData(0, 0, 1, 1).data]; };
  P.fillText = function (s, x, y, ...r) {
    if (this !== probe && String(s).trim()) { const m = this.measureText(s), T = this.getTransform(), px = parseFloat(/([\d.]+)px/.exec(this.font)?.[1] ?? 0), a = x - m.actualBoundingBoxLeft, b = x + m.actualBoundingBoxRight, t = y - m.actualBoundingBoxAscent, u = y + m.actualBoundingBoxDescent, at = (p, q) => [T.a * p + T.c * q + T.e, T.b * p + T.d * q + T.f];
      const w = {s: String(s), px: px * Math.hypot(T.a, T.b), box: [at(a, t), at(b, t), at(b, u), at(a, u)]};
      try { const X = w.box.map(p => p[0]), Y = w.box.map(p => p[1]), x0 = Math.max(0, Math.floor(Math.min(...X))), y0 = Math.max(0, Math.floor(Math.min(...Y))), c = this.canvas, W = Math.min(c.width - x0, Math.ceil(Math.max(...X)) - x0), H = Math.min(c.height - y0, Math.ceil(Math.max(...Y)) - y0);
        if (W > 0 && H > 0 && typeof this.fillStyle === 'string') { const d = this.getImageData(x0 + (W >> 1), y0, 1, H).data, i = colour(this.fillStyle); if (i[3] > 200) { const L = []; for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 200) L.push(lum([d[k], d[k + 1], d[k + 2]])); L.sort((a, b) => a - b); if (L.length) w.contrast = ratio(lum(i), L[L.length >> 1]); } } } catch {}
      (this.canvas.words ??= []).push(w); }
    return fill.call(this, s, x, y, ...r); };
  G.texImage2D = function (...a) { const src = a[a.length - 1]; if (src instanceof HTMLCanvasElement) { const b = this.getParameter(this.TEXTURE_BINDING_2D); if (b) { b.words = src.words ?? []; b.fine = !!src.fine; b.size = [src.width, src.height]; } } return image.apply(this, a); };

  // the scene once more, every thing in a flat colour of its own: 1 the floor, 2 the tiles, 3… the slabs; alpha says which face
  const VS = `#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 iP;layout(location=3)in vec4 iQ;layout(location=4)in vec3 iS;uniform mat4 uVP;out float z;vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}void main(){z=aN.z;gl_Position=uVP*vec4(rot(iQ,aP*iS)+iP,1.);}`;
  const FS = `#version 300 es
precision highp float;in float z;uniform float uI;out vec4 o;void main(){o=vec4(uI/255.,0.,0.,z>.9?1.:z<-.9?.5:.25);}`;
  let prog, buf = null;
  function ids(w, h) {
    const {W, story} = DECKPAGE, gl = W.gl, f = story.now;
    if (!prog) { prog = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(prog, o); } gl.linkProgram(prog); prog.VP = gl.getUniformLocation(prog, 'uVP'); prog.I = gl.getUniformLocation(prog, 'uI'); }
    if (!buf || buf.w !== w || buf.h !== h) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); const b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); buf = {w, h, b}; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, buf.b); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(prog); gl.uniformMatrix4fv(prog.VP, false, W.VP);
    const L = f.layers[0]; L.sets.forEach((s, i) => { gl.bindVertexArray(s.v); gl.uniform1f(prog.I, i + 1); gl.drawElementsInstanced(gl.TRIANGLES, s.n, gl.UNSIGNED_SHORT, 0, s.c); });
    L.panels.forEach((p, i) => { const s = p.scale ?? 1; if (s <= .002 || p.pos[2] < -9) return; gl.bindVertexArray(p.mesh.v); gl.uniform1f(prog.I, i + 3); gl.vertexAttrib3f(2, ...p.pos); gl.vertexAttrib4f(3, ...p.quat); Array.isArray(s) ? gl.vertexAttrib3f(4, ...s) : gl.vertexAttrib3f(4, s, s, s); gl.drawElements(gl.TRIANGLES, p.mesh.n, gl.UNSIGNED_SHORT, 0); });
    const D = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, D); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W.w, W.h); return D;
  }
  const rot = (q, v) => { const c = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], u = q, k = c(u, v), t = [k[0] + q[3] * v[0], k[1] + q[3] * v[1], k[2] + q[3] * v[2]], d = c(u, t); return [v[0] + 2 * d[0], v[1] + 2 * d[1], v[2] + 2 * d[2]]; };

  // what stands on the page over the world: lines of words, buttons
  function page() {
    const root = document.querySelector('#deck'), R = root.getBoundingClientRect(), sec = root.querySelector('section.on'), nav = root.querySelector('nav'), out = [], S = sec.getBoundingClientRect();
    const lines = (e, kind) => { const r = document.createRange(); r.selectNodeContents(e); const Q = [...r.getClientRects()].filter(q => q.width > 1 && q.height > 1), c = getComputedStyle(e); if (Q.length && +c.opacity > .1) out.push({kind, s: e.innerText?.trim().slice(0, 60) ?? '', px: parseFloat(c.fontSize), bold: +c.fontWeight >= 600, ink: colour(c.color), rects: Q.map(q => [q.left - R.left, q.top - R.top, q.right - R.left, q.bottom - R.top])}); };
    for (const h of sec.querySelectorAll('h1>span,h2>span')) lines(h, 'title'); for (const p of sec.querySelectorAll(':scope>p')) lines(p, 'text'); for (const b of sec.querySelectorAll('button,a.b')) lines(b, 'button'); for (const b of sec.querySelectorAll('.say,label:not(.sr)')) lines(b, 'say');
    const kids = [...sec.children].map(e => e.getBoundingClientRect()).filter(r => r.height), N = nav.getBoundingClientRect(), title = sec.querySelector('h1,h2').getBoundingClientRect(), one = parseFloat(getComputedStyle(sec.querySelector('h1,h2')).lineHeight);
    const press = [...sec.querySelectorAll('button,a.b,input'), ...nav.querySelectorAll('button')].filter(b => !b.classList.contains('sr')).map(b => { const r = b.getBoundingClientRect(); return {s: (b.innerText || b.getAttribute('aria-label') || b.placeholder || b.type).trim().slice(0, 30), box: [r.left - R.left, r.top - R.top, r.right - R.left, r.bottom - R.top], nav: nav.contains(b)}; });
    return {w: R.width, h: R.height, top: Math.min(...kids.map(r => r.top)) - R.top, bottom: Math.max(...kids.map(r => r.bottom)) - R.top, left: Math.min(...kids.map(r => r.left - R.left), ...out.flatMap(o => o.rects.map(r => r[0]))), right: Math.max(...kids.map(r => r.right - R.left), ...out.flatMap(o => o.rects.map(r => r[2]))), nav: N.top - R.top, lines: Math.round(title.height / one), words: out, press, scrim: sec.classList.contains('scrim')};
  }

  // the settled slide, in numbers
  function slide() {
    const {W, story, project} = DECKPAGE, pg = page(), K = Math.min(1, 1000 / Math.max(pg.w, pg.h)), w = Math.round(pg.w * K), h = Math.round(pg.h * K), D = ids(w, h), at = (x, y) => { const X = Math.floor(x * K), Y = h - 1 - Math.floor(y * K); if (X < 0 || Y < 0 || X >= w || Y >= h) return null; const i = (Y * w + X) * 4; return [D[i], D[i + 3]]; };
    const low = pg.w / pg.h < 1.15, xy = p => { const [a, b] = project(p); return [(a * .5 + .5) * pg.w, (.5 - b * .5) * pg.h]; };
    const over = (x, y) => low ? y > pg.top - 14 : pg.words.some(l => l.rects.some(r => x > r[0] - 3 && x < r[2] + 3 && y > r[1] && y < r[3])) || y > pg.nav - 2 && pg.press.some(b => b.nav && x > b.box[0] && x < b.box[2]);
    // tiles and slabs: how much is seen, how much touches the edge, how much lies under the words
    const n = {floor: 0, tiles: 0, slabs: 0, under: 0}, edge = {left: 0, right: 0, top: 0, bottom: 0}; let x0 = w, x1 = 0, y0 = h, y1 = 0;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const v = D[(y * w + x) * 4]; if (v < 2) { v && n.floor++; continue; } v === 2 ? n.tiles++ : n.slabs++; if (over(x / K, (h - 1 - y) / K)) n.under++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    for (let y = 0; y < h; y++) { if (D[(y * w) * 4] > 1) edge.left++; if (D[(y * w + w - 1) * 4] > 1) edge.right++; } for (let x = 0; x < w; x++) { if (D[((h - 1) * w + x) * 4] > 1) edge.top++; if (D[x * 4] > 1) edge.bottom++; }
    const all = Math.ceil(w / 2) * Math.ceil(h / 2), words = [];
    story.now.layers[0].panels.forEach((p, i) => { const m = p.mesh, s = Array.isArray(p.scale) ? p.scale : [p.scale ?? 1, p.scale ?? 1, p.scale ?? 1]; if (s[0] <= .002 || p.pos[2] < -9) return;
      for (const [T, back] of [[p.tex, 0], [p.texB, 1]]) { if (!T?.words?.length) continue; const [tw, th] = T.size, put = ([x, y]) => { const a = x / tw * 2 - 1, b = 1 - y / th * 2, v = rot(p.quat, [(back ? -a : a) * m.hw * s[0], b * m.hh * s[1], (back ? -1 : 1) * m.m.P[2] * s[2]]); return xy(v.map((q, k) => q + p.pos[k])); };
        const c = put([tw / 2, th / 2]), ex = put([tw / 2 + tw * .1, th / 2]), ey = put([tw / 2, th / 2 + th * .1]); if ((ex[0] - c[0]) * (ey[1] - c[1]) - (ex[1] - c[1]) * (ey[0] - c[0]) <= 0) continue; // this face looks away
        for (const q of T.words) { const B = q.box.map(put), mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], tall = Math.hypot(...['0', '1'].map(k => (B[3][k] + B[2][k] - B[0][k] - B[1][k]) / 2)), tb = Math.hypot((q.box[3][0] - q.box[0][0]), (q.box[3][1] - q.box[0][1])) || 1; let seen = 0, off = 0, under = 0, tot = 0;
          for (let a = 0; a < 9; a++) for (let b = 0; b < 3; b++) { const z = mid(mid(B[0], B[1], (a + .5) / 9), mid(B[3], B[2], (a + .5) / 9), (b + .5) / 3), v = at(...z); tot++; if (!v) off++; else if (v[0] === i + 3 && (back ? v[1] > 100 && v[1] < 160 : v[1] > 200)) { seen++; if (over(...z)) under++; } }
          words.push({slab: i, fine: T.fine, s: q.s, px: +(q.px * tall / tb).toFixed(1), seen: +(seen / tot).toFixed(2), off: +(off / tot).toFixed(2), under: +(under / tot).toFixed(2), contrast: q.contrast && +q.contrast.toFixed(1), x: Math.round((B[0][0] + B[2][0]) / 2), y: Math.round((B[0][1] + B[2][1]) / 2)}); } } });
    return {id: DECKPAGE.list[DECKPAGE.cur].id, i: DECKPAGE.cur, page: pg, share: {tiles: n.tiles / all, slabs: n.slabs / all, under: n.under / Math.max(1, n.tiles + n.slabs)}, box: [x0 / w, 1 - y1 / h, x1 / w, 1 - y0 / h], edge: {left: edge.left / h, right: edge.right / h, top: edge.top / w, bottom: edge.bottom / w}, words};
  }
  // a small picture of the world alone, to see whether a control changed anything
  function glance() { const {W, story} = DECKPAGE, gl = W.gl; W.live(story.now); const D = new Uint8Array(W.w * W.h * 4); gl.readPixels(0, 0, W.w, W.h, gl.RGBA, gl.UNSIGNED_BYTE, D); const out = [], a = 48, b = 30; for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) { let s = 0, n = 0; for (let v = 0; v < 6; v++) for (let u = 0; u < 6; u++) { const i = (Math.floor((y + v / 6) * W.h / b) * W.w + Math.floor((x + u / 6) * W.w / a)) * 4; s += D[i] * .3 + D[i + 1] * .59 + D[i + 2] * .11; n++; } out.push(Math.round(s / n)); } return out; }
  // the page without the letters, to see what lies behind them
  let veil; const hide = on => { if (!veil) { veil = document.createElement('style'); document.head.append(veil); } veil.textContent = on ? 'section.on *,nav svg{color:transparent!important;stroke:transparent!important}' : ''; };
  // mute: no words at all (for the journeys); calm: the words stand at once, without their entrance
  let plain; const style = how => { if (!plain) { plain = document.createElement('style'); document.head.append(plain); } plain.textContent = how === 'mute' ? 'section,nav{visibility:hidden!important}' : how === 'calm' ? '#deck,section,section *,nav *{transition:none!important}canvas{transition:none!important;opacity:1!important}' : ''; };
  // everything that can be pressed on this slide, in order
  const things = () => [...document.querySelectorAll('section.on .do button,section.on .do input,section.on .do a.b')].map((e, k) => { const r = e.getBoundingClientRect(); return {k, kind: e.dataset.do ?? (e.tagName === 'A' ? 'link' : e.type === 'range' ? 'slider' : e.type === 'text' ? 'input' : 'choice'), s: (e.innerText || e.placeholder || document.querySelector(`label[for=${e.id || 'none'}]`)?.innerText || e.type).trim().slice(0, 40), on: e.getAttribute('aria-pressed') === 'true', href: e.href, x: r.left + r.width / 2, y: r.top + r.height / 2}; });
  const frames = n => new Promise(r => { const f = () => n-- > 0 ? requestAnimationFrame(f) : r(); f(); });
  window.LOOK = {slide, page, glance, frames, hide, style, things, facts: () => DECKPAGE.list[DECKPAGE.cur].facts?.()};
})();
