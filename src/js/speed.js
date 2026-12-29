// The box with the frame rate, on the test page only. `screen`: how many pictures a second the browser allows at most, measured while the car rests.
// A tap measures how long one picture really takes, graphics chip included, as it is now and with one thing left out at a time: what helps most is what slows this device
export function speed(place, viewer) {
  const b = document.createElement('button'); b.id = 'speed'; place.append(b); let last = 0, gaps = [], real = 'tap to measure', busy = false;
  const show = () => { const d = viewer(), beat = d.beat(); b.textContent = `${gaps.length ? Math.round(1000 * gaps.length / gaps.reduce((a, g) => a + g)) : 0} fps, screen ${beat ? Math.round(1 / beat) : '?'}\n${d.renderer.info.render.calls} draws, ${(d.renderer.info.render.triangles / 1e6).toFixed(1)}M\n${real}`; };
  // the median of a few pictures while the car turns, and how much of it is not the graphics chip. The first ones don't count, they get things ready
  function measure({ camera, controls, renderer, draw }) {
    const gl = renderer.getContext(), one = new Uint8Array(4), home = camera.position.clone(), all = [], own = [], start = performance.now(), mid = l => l.sort((a, c) => a - c)[l.length >> 1];
    for (let i = 0; i < 12 && (i < 5 || performance.now() - start < 800); i++) {
      const a = i % 10 < 5 ? .02 : -.02, v = camera.position.sub(controls.target), { x, z } = v; v.x = x * Math.cos(a) + z * Math.sin(a); v.z = z * Math.cos(a) - x * Math.sin(a); camera.position.add(controls.target);
      const t = performance.now(); draw(t / 1000, false); const s = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); if (i > 2) { own.push(s - t); all.push(performance.now() - t); }
    }
    camera.position.copy(home); return [mid(all), mid(own)];
  }
  b.addEventListener('click', async () => {
    if (busy) return; busy = true; b.style.top = 0; const d = viewer(), { renderer, nodes } = d, lines = []; let scene = Object.values(nodes)[0]; while (scene.parent) scene = scene.parent;
    const lights = scene.children.filter(o => o.isLight && o.castShadow), car = Object.values(nodes)[0].parent, sharp = renderer.setPixelRatio, at = r => { sharp.call(renderer, r); renderer.setPixelRatio = () => {}; }, back = () => { renderer.setPixelRatio = sharp; sharp.call(renderer, Math.min(devicePixelRatio, 2)); };
    const plain = on => { for (const m of scene.children) if (m.isBatchedMesh) { m.kept ??= m.material; m.material = on ? m.plain ??= Object.assign(m.customDepthMaterial.clone(), { onBeforeCompile: m.customDepthMaterial.onBeforeCompile, customProgramCacheKey: m.customDepthMaterial.customProgramCacheKey }) : m.kept; } };
    const tries = [['now', () => {}, () => {}], ['sharpness 1', () => at(1), back], ['almost no pixels', () => at(.1), back], ['no car', () => { car.visible = false; d.join(false); }, () => { car.visible = true; d.join(true); }], ['one plain color', () => plain(true), () => plain(false)],
      ['no shadows', () => lights.forEach(l => { l.castShadow = false; }), () => lights.forEach(l => { l.castShadow = true; })], ['not hidden', () => d.brisk(false), () => d.brisk(true)], ['all triangles', () => d.join(true, false), () => d.join(true)], ['not joined', () => d.join(false), () => d.join(true)], ['now, again', () => {}, () => {}]];
    for (const [name, on, off] of tries) {
      real = [...lines, `${name} ...`].join('\n'); show(); await new Promise(f => setTimeout(f, 60)); on(); let r; try { r = measure(d); } finally { off(); } lines.push(`${name}: ${r[0].toFixed(0)} ms (${r[1].toFixed(0)})`);
    }
    real = [...lines, `${renderer.domElement.width} x ${renderer.domElement.height}${renderer.extensions.has('WEBGL_multi_draw') ? '' : ', no multi-draw'}, ${/Safari\//.test(navigator.userAgent) ? 'browser' : 'inside an app'}`].join('\n'); busy = false; show();
  });
  setInterval(() => { if (!busy && viewer()?.beat) show(); }, 1000);
  return () => { const now = performance.now(); if (now - last < 500) gaps = [...gaps.slice(-29), now - last]; last = now; };
}
