import {frameBay,swapsShroud} from '../mps/bay-frame.js'
import {brakeColour} from '../mps/brake-view.js'
import {contactRenderer,materialDetail} from '../bl/finish.js'
import {bayPoints} from '../bl/underhood.js'
import { footprint } from '../bl/studio.js';
import { THREE, setup, get, build } from './scene.js';
import { OrbitControls } from '../lib/OrbitControls.js';
import { MeshBVH, acceleratedRaycast } from '../lib/three-mesh-bvh.module.js';
import * as F from './fade.js';
import * as places from './places.js';
import { unseen } from './unseen.js';
import { joiner, JOINED } from './join.js';
import { bodyPanels, hood, together, isWiring } from './car.js';

const V = a => new THREE.Vector3(...a);
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const span = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).get('motion') === 'off';
const LOOP = 5.4, panels = new Set(bodyPanels); // sheet metal: a tap or a look goes past it to what it carries

export async function createViewer(canvas, { paths, parts, areas, files, inside, onFrame, onMoved, onPick, onHover, onPeel, absent = () => false, resting = () => ({}) }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const sharp = () => Math.min(devicePixelRatio, 2); renderer.setPixelRatio(sharp());
  const scene = setup(renderer); scene.background = null; const ground=footprint(scene);
  const camera = new THREE.PerspectiveCamera(23, 1, .05, 650);
  camera.position.set(0, 9, 12);
  const finishFrame=contactRenderer(renderer,scene,camera);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: .09, minDistance: .25, maxDistance: 80, zoomToCursor: true }); controls.mouseButtons.MIDDLE = THREE.MOUSE.PAN;
  controls.target.set(0, -1, 0);
  let fly = null, turned = false, turnedAt = -9, pace = 0, slow = false, loading = 0, dirty = 3, moved = false, roamed = false, look = true, stale = true;
  controls.addEventListener('start', () => { fly = null; moved = true; if (sel) sel.back = null; if (pre) { pre.back = null; pre.free = true; } });
  controls.addEventListener('change', () => { dirty = 2; look = turned = true; if (moved) { roamed = true; onMoved?.(); } });
  // turning goes around the selected part, wherever it is on screen: OrbitControls turns around its target, the rest of the arc is added here
  const spin = controls.update.bind(controls), o0 = new THREE.Vector3(), o1 = new THREE.Vector3(), a0 = new THREE.Vector3(), arc = new THREE.Vector3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), eul = new THREE.Euler();
  const facing = (o, q) => q.setFromEuler(eul.set(Math.acos(Math.min(1, Math.max(-1, o.y / o.length()))) - Math.PI / 2, Math.atan2(o.x, o.z), 0, 'YXZ'));
  controls.update = dt => {
    o0.subVectors(camera.position, controls.target); a0.copy(controls.target); const out = spin(dt); if (!sel || fly) return out;
    o1.subVectors(camera.position, controls.target); facing(o0, q0); facing(o1, q1); if (q0.angleTo(q1) < 1e-5) return out;
    arc.subVectors(a0, sel.pivot); a0.copy(arc).applyQuaternion(q0.invert()).applyQuaternion(q1).sub(arc); camera.position.add(a0); controls.target.add(a0); return out;
  };

  const root = new THREE.Group(); scene.add(root); // holds what `add` brings in
  const nodes = {}, home = {}, owner = {}, inner = unseen(inside, nodes, home);
  const adopt = o => { nodes[o.name] = o; if (!o.meshes) { o.meshes = []; o.fade = { k: 0, to: 0 }; o.traverse(m => { if (m.isMesh) { materialDetail(m.material); o.meshes.push(m); m.raycast = acceleratedRaycast; m.userData.base = m.material; const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); m.userData.r = g.boundingSphere.radius * Math.abs(m.getWorldScale(new THREE.Vector3()).x); m.castShadow = m.userData.r > .06; } }); } home[o.name] = { p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }; };
  for (const id in parts) if (!parts[id].hidden) for (const n of parts[id].nodes) owner[n] = id;
  // ---- the whole car is always on show. A job works with some of the model files (`work`, null = no job is open); what belongs to others,
  // or to the other side of the car, is `others`: it goes faint as soon as it is in front of the part a step is about
  let area = null, work = null; const guests = new Set(), others = new Set(), loaded = {};
  const border = () => { others.clear(); if (work) for (const n in nodes) if (!work.includes(parts[owner[n]]?.file || 'base') && !guests.has(n) || one && nodes[pair(n)] && n.endsWith('_r') !== !!hand || one && parts[owner[n]]?.side && parts[owner[n]].side !== (hand ? 'passenger' : 'driver')) others.add(n); };
  function side(h) { if (h === hand) return; hand = h; for (const id in parts) if (parts[id].nodes.some(n => nodes[n + '_r'])) measure(id); }
  // ---- sides: the passenger's side has the driver's node names with _r. `hand` is the side that is worked on, `one` is set while only that side is on show.
  let hand = '', one = false; const pair = n => n.endsWith('_r') ? n.slice(0, -2) : n + '_r', twin = n => hand && nodes[n + '_r'] ? n + '_r' : n, list = id => (parts[id]?.nodes || []).map(twin);
  const over = id => !!hand && (!id || list(id).some((n, i) => n !== parts[id].nodes[i])), W = (a, id) => over(id) ? new THREE.Vector3(-a[0], a[1], a[2]) : V(a);
  const spare = n => { const p = parts[owner[n]]; return !!p && absent(owner[n]); };
  // ---- the hood: off the car while a job in the engine bay is open, otherwise closed or raised by hand
  const lid = new Set(hood.parts.flatMap(id => parts[id]?.nodes || [])), raise = { k: 0, to: 0 }, lidOff = () => !!work && area === 'bay';
  const lift = () => { if (!raise.k) return; const { pose } = follow(hood); hold(Object.fromEntries(hood.parts.filter(id => parts[id] && !held[id]).map(id => [id, pose])), ease(raise.k)); };
  function swing(d) { if (raise.k === raise.to) return; raise.k = still || Math.abs(raise.to - raise.k) <= d ? raise.to : raise.k + Math.sign(raise.to - raise.k) * d; for (const n of lid) if (nodes[n]) { nodes[n].position.copy(home[n].p); nodes[n].quaternion.copy(home[n].q); nodes[n].scale.copy(home[n].s); } lift(); stale = true; dirty = 2; if (raise.k === raise.to) { look = true; settle(); } }
  const of = id => list(id).map(n => nodes[n]).filter(Boolean);
  const box = id => { const b = new THREE.Box3(); for (const o of of(id)) b.expandByObject(o); return b; };
  const middle = {}, size = {};
  // `head`: middle and size of what is seen of a bolt, so arrows and labels stay on its head and not on its shaft
  const measure = id => { const h = parts[id].head; if (h) { middle[id] = V(h.at); size[id] = h.size; return; } const b = box(id); middle[id] = b.getCenter(new THREE.Vector3()); size[id] = b.getSize(new THREE.Vector3()).length(); };
  // where every part stands on the car, before a step moves it: the middle of its box on the driver's side. See places.js
  const stand = {}, follow = o => places.follow(o, stand);
  function locate(id) {
    const p = parts[id], b = new THREE.Box3(); if (stand[id]) return;
    for (const n of p.nodes) if (nodes[n]) b.expandByObject(nodes[n]); if (b.isEmpty()) return;
    stand[id] = b.getCenter(new THREE.Vector3()).toArray(); p.anchor = places.follow({ anchor: p.anchor, was: p.was }, stand, id).anchor; if (p.head) p.head = places.follow({ head: p.head, was: p.head.was }, stand, id).head;
  }
  for (const id in parts) { locate(id); measure(id); }

  // centre lines, measured from their start in model units (1 = 10 cm)
  const lines = {};
  for (const k in paths) {
    const p = paths[k].map(V), d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1] + p[i].distanceTo(p[i - 1]));
    const L = d.at(-1);
    lines[k] = { L, at(s) { s = Math.min(L - 1e-4, Math.max(0, s)); let i = 1; while (d[i] < s) i++; const t = (s - d[i - 1]) / (d[i] - d[i - 1]);
      const a = p[Math.max(0, i - 2)], b = p[Math.min(p.length - 1, i + 1)]; return { p: p[i - 1].clone().lerp(p[i], t), t: b.clone().sub(a).normalize() }; } };
  }
  const dist = (v, L) => typeof v === 'string' ? L - parseFloat(v.slice(4)) : v;

  // hand lamp: rides with the camera and lights deep corners when a step looks into them
  const lamp = new THREE.PointLight(0xfff4e0, 0, 0, 1.2); scene.add(lamp);

  const under = new THREE.DirectionalLight(0xf4f7ff, 0); scene.add(under, under.target);

  // ---- highlight
  let step = null, focus = null, sel = null, pre = null, ghosts = [], away = null, t0 = 0, lit = [], thin = [], running = true;
  // what a mesh wears: glass while it is faint, else its glow or see-through copy, else its own material
  const dress = m => { const k = m.userData.k > 0, ghosted = m.userData.thin; m.material = k ? glass : m.userData.skin || m.userData.base; m.onBeforeRender = k ? glass.tell : () => {}; m.renderOrder = k ? lone() ? m.userData.wired ? -6 : -5 : 5 : m.userData.skin?.blending === THREE.CustomBlending ? 1 : 0; m.castShadow = !k && !ghosted && m.userData.r > .06; };
  const airy = c => { c.blending = THREE.CustomBlending; c.blendSrcAlpha = THREE.OneFactor; }; // can be faded, and still hides its own far side
  const wear = (m, c, list) => { if (m.userData.skin) return; m.userData.skin = c; list.push(m); dress(m); };
  let plain = [], body = 1; // the selected part in its own look while another is previewed, and how solid it is
  const clearLight = () => { for (const m of [...lit, ...thin, ...plain]) { if (m.userData.thin) m.userData.skin.dispose(); m.userData.skin = null; m.userData.thin = false; dress(m); } lit = []; thin = []; plain = []; };
  // see-through copies of parts that stay on the car but block the view
  const ghost = id => { for (const o of of(id)) for (const m of o.meshes) { if (m.userData.skin) continue; const c = m.userData.base.clone(); c.transparent = true; c.opacity = sel ? .035 : .09; c.depthWrite = false; m.userData.thin = true; wear(m, c, thin); } };
  const light = id => { for (const o of of(id)) for (const m of o.meshes) { if (m.userData.skin) continue; const base = m.userData.base; let c = m.userData.glow; if (!c) { glow(c = m.userData.glow = base.clone(), base, size[id]); airy(c); } c.emissive.setHex(sel?.apart && id !== step.part ? 0x2f9bff : 0xffc400); c.color.copy(base.color); c.opacity = base.opacity; c.depthWrite = base.depthWrite; if (sel?.linked && size[id] > .9 && !base.userData.wide) c.color.multiplyScalar(2.2); wear(m, c, lit); } };
  const calmly = id => { for (const o of of(id)) for (const m of o.meshes) { const base = m.userData.base; let c = m.userData.plain; if (!c) { c = m.userData.plain = base.clone(); c.onBeforeCompile = base.onBeforeCompile; c.customProgramCacheKey = base.customProgramCacheKey; airy(c); } c.opacity = base.opacity * body; c.depthWrite = base.depthWrite; wear(m, c, plain); } };
  // paint-mark glow: strongest on the outline so the part keeps its own look; small parts glow all over
  function glow(c, base, s) {
    const flat = s < .5 ? .85 : .1;
    c.emissive = new THREE.Color(0xffc400); c.customProgramCacheKey = () => 'glow' + flat + (base.userData.wide ? 'wire' : '');
    c.onBeforeCompile = sh => { base.onBeforeCompile(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', `totalEmissiveRadiance *= ${flat.toFixed(2)} + 2.6 * pow(1. - saturate(dot(normalize(vViewPosition), normal)), 2.2);
#include <lights_fragment_begin>`); };
  }

  // ---- hidden, isolated and faint parts. All kept by part id.
  const glass = F.glass(), night = matchMedia('(prefers-color-scheme: dark)'); let hidden = [], iso = null, bare = false, past = [], trace = null, web = false; // `trace`: the objects of the circuit on show, or with `web` all the wiring of the car
  const lone = () => iso || trace, wiry = n => isWiring(parts[owner[n]]), weave = () => { trace = Object.keys(nodes).filter(n => wiry(n) && !n.includes('_loom_')); }; // the tape around modeled wires (`_loom_`) goes faint, so their colors show
  // with a part isolated the faint car is drawn first and its depth wiped, so nothing crosses the part
  const wipe = new THREE.Mesh(new THREE.PlaneGeometry(.001, .001), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); Object.assign(wipe, { renderOrder: -1, frustumCulled: false, visible: false, onBeforeRender: r => r.clearDepth() }); scene.add(wipe);
  const auto = new Set(), veil = new Set(), need = new Set(), gone = new Set(), stay = new Set(), shell = new Set(), moving = new Set();
  // a part and what goes with it: the clamps and bolts that hold it first, its cap and its plug
  const kit = id => [id, ...Object.keys(parts).filter(k => parts[k].holds?.[0] === id || parts[k].axis && !parts[k].holds && parts[k].on?.[0] === id)];
  const fill = (set, ids, both) => { set.clear(); for (const id of ids) for (const n of list(id)) { set.add(n); if (both && nodes[pair(n)]) set.add(pair(n)); } };
  let fresh = true; // `fresh`: the first look at a new step, which starts from a solid car
  // what hides and shows as one: a part, on one side of the car
  const lot = n => { const id = owner[n] || n; return n.endsWith('_r') && nodes[pair(n)] ? id + '_r' : id; }, lotOf = id => lot(list(id)[0]), big = k => size[k] || size[k.replace(/_r$/, '')] || 1;
  // screws, clamps and covers go faint with the part they sit on
  const sits = {}; for (const id in parts) for (const k of kit(id)) if (k !== id) sits[k] ??= id;
  const withIt = (set, n) => { const k = lot(n), r = k.endsWith('_r') ? '_r' : ''; if (set.has(k)) return true; for (let id = sits[owner[n]], i = 0; id && i < 4; id = sits[id], i++) if (set.has(id + r) || set.has(id)) return true; return false; };
  const faint = n => !mine(n) && (withIt(veil, n) || !need.has(n) && (lone() ? !stay.has(n) : withIt(auto, n)));
  // the body around the car: what the files marked `shell` hold, and whatever is held only by that. A part of such a file with `area: 'cabin'` sits inside, like the mirror switch.
  const outside = id => !!files[parts[id]?.file]?.shell && parts[id].area !== 'cabin';
  const onShell = (id, seen = []) => { const by = [sits[id], ...parts[id]?.on || []].filter(k => k && !seen.includes(k)); return outside(id) || by.length > 0 && by.every(k => onShell(k, [...seen, id])); };
  const shells = () => { const known = {}; shell.clear(); for (const n in nodes) if (owner[n] && (known[owner[n]] ??= onShell(owner[n]))) shell.add(n); }; shells();
  // a job on the body itself keeps it on
  const onBody = () => { const id = step?.part || focus?.id; return !!id && list(id).some(n => shell.has(n)); }, stripped = () => bare && !onBody();
  const mine = n => !!sel && list(sel.id).includes(n) || !!pre && list(pre.id).includes(n);
  let onlyBL=null,factoryBL=false,inspectionOption=null
  // trace and iso are null outside inspection. Three.js culls a subtree
  // only for visible === false, so a null from short-circuit logic leaks
  // hidden wiring and connectors into the stock body and engine bay.
  const shown = n => Boolean(mine(n) || need.has(n) && !away?.has(n) || (!onlyBL || onlyBL.has(n)) && (!wiry(n) || (trace && trace.includes(n)) || (iso && stay.has(n))) && !away?.has(n) && !gone.has(n) && !(lid.has(n) && lidOff()) && !(stripped() && shell.has(n) && !stay.has(n)) && (away || (factoryBL ? !["filter","downpipe"].includes(n) && (!parts[owner[n]]?.alternative || onlyBL?.size===1 || owner[n]===inspectionOption) : !spare(n)))); // a spare part is not on the car until a step fits it
  // bring every object in line with what is hidden and faint; `now` skips the fade
  function settle(now) {
    fill(need, step ? [step.part, ...(step.with || []), ...(step.fits || []), ...(step.removes || [])] : focus ? [focus.id] : []); fill(gone, hidden.flatMap(kit), true); fill(stay, iso ? kit(iso) : []); if (trace && !iso) for (const n of trace) stay.add(n);
    // lines are dark on the light stage and light over dark metal
    const theme = document.documentElement.dataset.theme, paper = lone() && !(theme ? theme === 'dark' : night.matches); glass.uniforms.ink.value.setScalar(paper ? .1 : .86); glass.uniforms.face.value = iso ? .02 : web ? .02 : trace ? .012 : .035; glass.uniforms.edge.value = iso ? .34 : web ? .26 : trace ? .2 : .42;
    for (const n in nodes) { const o = nodes[n], to = !faint(n) ? 0 : trace && !iso && wiry(n) ? .85 : 1; o.visible = shown(n); if (o.fade.to !== to || now && o.fade.k !== to) { o.fade.to = to; if (now || still || !o.visible || mine(n)) wane(o, to); else moving.add(o); } }
    if (wipe.visible !== !!lone()) { wipe.visible = !!lone(); for (const n in nodes) if (nodes[n].fade.k) nodes[n].meshes.forEach(dress); }
    for (const n in nodes) for (const m of nodes[n].meshes) { if (m.userData.base.name === 'wire_jacket') m.visible = !trace; if (m.userData.wired) m.receiveShadow = !trace; } // the wires inside a cable show their colors
    const inBay=onlyBL?.has('shroud') && onlyBL.has('upperTie')
    scene.environmentIntensity = lone() ? 1.47 : inBay ? .87 : onlyBL?.has('cover') ? .89 : .92; dirty = 3; stale = true;
  }
  function wane(o, k) { const was = o.fade.k > 0; o.fade.k = k; for (const m of o.meshes) { m.userData.k = k; if (was !== k > 0) dress(m); } }
  let clock = 0;
  function fading(now, force) { const d = Math.min(.05, now - clock) / .22; clock = now; swing(force ? 1 : d * .3);
    if (pre) { const to = veil.has(lotOf(sel.id)) ? .35 : 1; if (body !== to) { body = force || still || Math.abs(to - body) <= d ? to : body + Math.sign(to - body) * d; for (const m of plain) m.userData.skin.opacity = m.userData.base.opacity * body; dirty = 2; } }
    if (!moving.size) return; for (const o of moving) { const { k, to } = o.fade; if (force || Math.abs(to - k) <= d) { wane(o, to); moving.delete(o); } else wane(o, k + Math.sign(to - k) * Math.max(d, .02)); } stale = true; dirty = 2; }
  night.addEventListener('change', () => settle());

  // ---- what is in the way of the selected part, or right in front of the camera
  const probe = camera.clone(), haze = {}; let swept = 0;
  // taken where the part sits on the car, even if a step is moving it right now
  const still0 = o => { const h = home[o.name], p = o.position.clone(), q = o.quaternion.clone(), s = o.scale.clone(); o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.updateMatrixWorld(true); const c = o.meshes.map(F.cloud); o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); o.updateMatrixWorld(true); return c; };
  const cloudsOf = o => o.clouds ||= still0(o);
  const prepare = () => { const end = performance.now() + 6; const wait = () => performance.now() > end; clearTimeout(soon);
    for (const n in nodes) if (!nodes[n].clouds) { cloudsOf(nodes[n]); if (wait()) return soon = setTimeout(prepare, 30); }
    // a search tree per mesh, so finding the part under the pointer takes no time
    for (const n in nodes) for (const { geometry: g } of nodes[n].meshes) if (!g.boundsTree) { g.boundsTree = new MeshBVH(g, { indirect: true }); if (wait()) return soon = setTimeout(prepare, 20); } }; let soon = 0;
  const byPart = () => { for (const k in haze) haze[k].length = 0; for (const n in nodes) if (shown(n) && !(raise.to && lid.has(n)) && !(lone() && !stay.has(n) && !need.has(n) && !mine(n))) (haze[lot(n)] ||= []).push(...cloudsOf(nodes[n])); };
  function sweep(cam, now) {
    look = false; swept = now; let change = false; const put = (id, on, set = auto) => { if (on === set.has(id)) return; change = true; if (on) set.add(id); else set.delete(id); };
    if (pre) clear(cam, put); if (pre && !pre.free) { if (change) settle(); return; } // what is faint for the selected part waits as it is
    if (!sel && !roamed && !work) { for (const id of auto) put(id, false); if (change) settle(); return; }
    const own = sel && lotOf(sel.id), alone = iso && lotOf(iso), about = step?.part || focus?.id, strangers = new Set([...others].map(lot));
    // how far away the work is: what belongs to others goes faint when it covers the part, or stands well in front of it
    const deep = work && !sel ? about ? o1.copy(middle[about]).sub(cam.position).dot(cam.getWorldDirection(o0)) : last?.from ? V(last.at).distanceTo(V(last.from)) : 0 : 0;
    F.aim(cam); byPart(); const main = sel ? own : work && about && lotOf(about); if (main && haze[main]) F.keep(haze[main]);
    const found = []; for (const id in haze) { if (id === own || id === alone || !haze[id].length) continue; if (!sel && !roamed && !strangers.has(id)) { put(id, false); continue; } F.check(haze[id]); found.push([id, F.facts.near, F.facts.cover]); }
    const reach = sel ? cam.position.distanceTo(sel.pivot) * .6 : Infinity, busy = F.covered() > .5 ? .05 : .16;
    for (const [id, near, cover] of found) { const was = auto.has(id) && !fresh, lim = Math.min(1.3, Math.max(.4, big(id) * .3)) * (was ? 1.3 : 1); put(id, strangers.has(id) && near < deep * (was ? .5 : .45) || roamed && near < Math.min(lim, reach * (was ? 1.3 : 1)) || (sel || strangers.has(id)) && cover > (sel ? busy : .06) * (was ? .5 : 1)); }
    for (const g of together) if (!sel && g.some(id => strangers.has(id) && auto.has(id))) for (const id of g) if (strangers.has(id)) put(id, true);
    fresh = false; if (change) settle();
  }
  // clear the way to the previewed part, and to the selected one if the camera had to move
  function clear(cam, put) {
    F.aim(cam); byPart(); const found = new Set();
    const pass = (id, lim) => { if (!haze[id] || panels.has(id)) return; F.keep(haze[id]); for (const k in haze) if (k !== id && k !== lotOf(pre.id) && haze[k].length && !found.has(k)) { F.check(haze[k]); if (F.facts.cover > lim * (veil.has(k) ? .5 : 1)) found.add(k); } };
    const key = lotOf(pre.id); pass(key, .05); pass(key, F.covered() > .15 ? .01 : .05); if (pre.back) pass(lotOf(sel.id), .16);
    for (const k in haze) put(k, found.has(k), veil);
  }
  // zooming closes in on whatever is under the pointer, so it never slows down in front of something faint
  function aimAt(x, y, out) {
    F.aim(camera); const r = canvas.getBoundingClientRect(), X = (x - r.left) / r.width * 2 - 1, Y = 1 - (y - r.top) / r.height * 2, far = camera.position.distanceTo(controls.target); let d = Infinity;
    for (const n in nodes) if (shown(n) && !faint(n) && !(raise.to && lid.has(n))) d = F.depth(cloudsOf(nodes[n]), X, Y, d);
    if (d === Infinity) { const id = sel?.id || iso; d = id ? arc.copy(middle[id]).sub(camera.position).dot(camera.getWorldDirection(o1)) : far; }
    if (out) d = Math.max(d, far); d = Math.min(controls.maxDistance, Math.max(controls.minDistance, d));
    controls.target.copy(camera.position).addScaledVector(camera.getWorldDirection(o1), d);
  }
  canvas.addEventListener('wheel', e => { controls.zoomSpeed = 2.4; aimAt(e.clientX, e.clientY, e.deltaY > 0); }, { capture: true, passive: true });

  // the details lie over the right of the view: `cover` is that share of it, and a flight to a part ends beside them
  let cover = 0; const free = () => 1 - 2 * cover;
  const beside = (p, a) => { const cam = probe; cam.copy(camera); cam.position.copy(p); cam.lookAt(a); const v = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion).multiplyScalar(cover * p.distanceTo(a) * Math.tan(camera.fov * Math.PI / 360) * camera.aspect); return [p.clone().add(v), a.clone().add(v)]; };
  const flight = (p, a, d = 1.1) => { fly = { d, t: performance.now() / 1000, p0: camera.position.clone(), a0: controls.target.clone(), p1: p, a1: a }; };
  // look ahead: clear the way for where the camera is going
  const there = () => { probe.copy(camera); if (fly) { probe.position.copy(fly.p1); probe.lookAt(fly.a1); } probe.updateMatrixWorld(); return probe; };
  const ahead = () => sweep(fly ? there() : camera, 0);

  // ---- preview: another part takes the highlight for a moment
  let later = 0;
  const letGo = () => { const back = pre?.back; clearTimeout(later); pre = null; body = 1; veil.clear(); return back; };
  // the least the camera has to move to show a part, if it has to: never turned, only shifted and moved back, or closer to a speck
  function nudge(id) {
    const cam = there(), ky = Math.tan(cam.fov * Math.PI / 360), kx = ky * cam.aspect, low = ky * Math.max(.4, 1 - 150 / canvas.clientHeight), v = new THREE.Vector3(), local = k => of(k).flatMap(cloudsOf).flatMap(c => Array.from({ length: c.n }, (_, i) => v.fromArray(c.p, i * 3).applyMatrix4(cam.matrixWorldInverse).clone()));
    const kr = kx * free(), inside = q => q.z < -.03 && q.x > q.z * kx && q.x < -q.z * kr && Math.abs(q.y) < -q.z * ky, pts = local(id), seen = pts.filter(q => inside(q) && q.y > q.z * low), b = new THREE.Box2(); for (const q of seen) b.expandByPoint(at.set(q.x / kx, q.y / ky).divideScalar(-q.z));
    const d = seen.length ? b.getSize(new THREE.Vector2()) : at.set(0, 0), px = Math.max(d.x * canvas.clientWidth, d.y * canvas.clientHeight) / 2, on = seen.length >= pts.length * (px > canvas.clientWidth * .4 ? .08 : px > 70 ? .2 : .5); if (on && px > 14) return null;
    const mid = middle[id].clone().applyMatrix4(cam.matrixWorldInverse), own = local(sel.id), hub = sel.pivot.clone().applyMatrix4(cam.matrixWorldInverse), keep = pts.map(q => q.lerp(mid, .2)).concat(own.every(inside) ? own : inside(hub) ? [hub] : []);
    const lim = [[kr - kx * .16, kx * .84], [ky * .8, low]].map(([k, j], i) => { let lo = -Infinity, hi = Infinity; for (const q of keep) { const c = q.getComponent(i); lo = Math.max(lo, c + k * q.z); hi = Math.min(hi, c - j * q.z); } return { k, j, lo, hi }; }); // the buttons lie along the bottom
    const back = Math.max(on ? mid.z * (1 - px / 40) : 0, ...lim.map(l => (l.lo - l.hi) / (l.k + l.j)), ...keep.map(q => .5 + q.z)), [x, y] = lim.map(l => Math.min(l.hi + l.j * back, Math.max(l.lo - l.k * back, 0)));
    v.set(x, y, back).applyQuaternion(cam.quaternion); return v.length() < .02 ? null : { p: v.clone().add(cam.position), a: v.add(fly ? fly.a1 : controls.target) };
  }
  function preview(id) {
    if (!sel || id === sel.id || id && !of(id).length) id = null; if (!sel || id === (pre?.id || null)) return;
    if (!id) { const b = letGo(); if (b) flight(b.p, b.a, .7); mark(); look = true; return; }
    clearTimeout(later); pre = { id, back: pre?.back || null, free: false, at: spot(id) }; mark(); ahead();
    later = setTimeout(() => { if (!pre || pre.free) return; const to = nudge(id); if (!to) return; pre.back ||= fly ? { p: fly.p1, a: fly.a1 } : { p: camera.position.clone(), a: controls.target.clone() }; flight(to.p, to.a, .7); pre.at = spot(id); ahead(); }, 240);
  }
  // a point on the part itself for its label, near its middle and on screen
  function spot(id, m = parts[id].anchor ? W(parts[id].anchor, id) : middle[id]) { const cam = there(), v = new THREE.Vector3(), out = m.clone(); let best = Infinity; for (const c of of(id).flatMap(cloudsOf)) for (let i = 0; i < c.n; i++) { v.fromArray(c.p, i * 3); o1.copy(v).project(cam); const d = v.distanceToSquared(m) + (o1.z > 1 || o1.x < -.9 || o1.x > free() - .1 || Math.abs(o1.y) > .8 ? 1e4 : 0); if (d < best) { best = d; out.copy(v); } } return out; }
  // the same for the selected part, picked once: the nearest point that nothing solid covers. The view may turn after that, the point stays
  function seat(id, m) {
    sel.lost = false; const near = spot(id, m), cam = there(), p = new THREE.Vector3(), own = new Set(of(id).flatMap(o => o.meshes)), list = solid(), all = of(id).flatMap(cloudsOf).flatMap(c => Array.from({ length: c.n }, (_, i) => new THREE.Vector3().fromArray(c.p, i * 3))).filter(v => { p.copy(v).project(cam); return p.z < 1 && p.x > -.9 && p.x < free() - .1 && Math.abs(p.y) < .8; }).sort((a, b) => a.distanceToSquared(near) - b.distanceToSquared(near));
    for (let i = 0; i < all.length; i = Math.max(i + 1, Math.floor(i * 1.5))) { const hit = (sight.set(cam.position, p.copy(all[i]).sub(cam.position).normalize()), sight.intersectObjects(list, false)[0]); if (hit && own.has(hit.object)) return hit.point; }
    // big flat panels have their corners out of sight: look over the screen instead, from the middle out
    for (const [x, y] of Array.from({ length: 80 }, (_, i) => [(i % 10 - 4.5) / 5.5, (Math.floor(i / 10) - 3.5) / 5]).sort((a, b) => Math.hypot(...a) - Math.hypot(...b))) { sight.setFromCamera(at.set(x, y), cam); const hit = sight.intersectObjects(list, false)[0]; if (hit && own.has(hit.object)) return hit.point; }
    sel.lost = true; return near; // out of sight: no leader line
  }
  const peel = f => { past.push([hidden, iso]); f(); if (sel) sel.back = null; settle(); ahead(); onPeel?.(); };
  const undone = () => { if (sel) sel.back = null; settle(); ahead(); onPeel?.(); };
  function frameUp(id) { // same side, close enough to fill the view
    const r = Math.min(14, Math.max(.8, size[id] * 2 * Math.max(1, .9 / camera.aspect))), a = middle[id].clone(), p = camera.position.clone().sub(controls.target).normalize().multiplyScalar(r).add(a); moved = roamed = true; onMoved?.(); if (pre) pre.back = null; flight(...beside(p, a));
  }

  // ---- wires of a circuit are drawn at least a few pixels wide, however far away they are
  // The shade inside a harness would hide the colors, so it is left out meanwhile
  const wide = { value: 0 }, wired = m => { const b = m.userData.base; m.userData.wired = true; if (b.userData.wide) return;
    b.userData.wide = true; const was = b.onBeforeCompile; b.customProgramCacheKey = () => 'wire';
    b.onBeforeCompile = sh => { was(sh); sh.uniforms.wide = wide; sh.vertexShader = 'uniform float wide;\n' + sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_COLOR\nif (wide > 0.) vColor.rgb = vec3(1.);\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 far = modelViewMatrix * vec4(position, 1.); transformed += normalize(normal) * max(0., wide * -far.z - .012) / length(modelMatrix[0].xyz); }'); }; b.needsUpdate = true; };
  const wireUp = () => { for (const n in nodes) if (wiry(n)) nodes[n].meshes.forEach(wired); if (web) weave(); }; wireUp();

  // ---- turn arrow
  const arrow = new THREE.Group(), ink = new THREE.MeshBasicMaterial({ color: 0xffc800, depthTest: false, transparent: true, toneMapped: false });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .075, 10, 60, Math.PI * 1.35), ink), tip = new THREE.Mesh(new THREE.ConeGeometry(.24, .48, 20), ink);
  tip.position.set(Math.cos(Math.PI * 1.35), Math.sin(Math.PI * 1.35), 0); tip.rotation.z = Math.PI * 1.35 + .12; ring.renderOrder = tip.renderOrder = 9;
  const flip = new THREE.Group(); flip.add(ring, tip); arrow.add(flip); arrow.visible = false; scene.add(arrow);

  // ---- dimension line: lies along y, with an arrow and a tick at each end, and keeps its thickness on screen
  const dim = new THREE.Group(), rod = new THREE.CylinderGeometry(1, 1, 1, 12), bar = new THREE.Mesh(rod, ink), ends = [0, Math.PI].map(z => { const e = new THREE.Group(), cone = new THREE.Mesh(new THREE.ConeGeometry(.38, 1, 20), ink), cut = new THREE.Mesh(rod, ink); cut.rotation.z = Math.PI / 2; e.rotation.z = z; e.add(cone, cut); return e; });
  dim.add(bar, ...ends); dim.traverse(m => { m.renderOrder = 9; }); dim.visible = false; scene.add(dim);
  const taken = new THREE.Matrix4(); // where the step's motion has taken its part
  function gauge({ from, to, follow }) {
    const a = W(from, step.part), b = W(to, step.part); if (follow) b.applyMatrix4(taken);
    const y = b.clone().sub(a), L = y.length(), px = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.distanceTo(dim.position.lerpVectors(a, b, .5)) / canvas.clientHeight, tip = Math.min(13 * px, L * .36);
    if (L < 1e-4) y.set(0, 1, 0); y.normalize(); const x = y.clone().cross(o1.subVectors(dim.position, camera.position).normalize()); if (x.lengthSq() < 1e-4) x.set(1, 0, 0).applyQuaternion(camera.quaternion).addScaledVector(y, -x.dot(y)); x.normalize();
    dim.quaternion.setFromRotationMatrix(M.makeBasis(x, y, a.crossVectors(x, y))); bar.scale.set(1.5 * px, Math.max(1e-5, L - 2 * tip), 1.5 * px);
    ends.forEach((e, i) => { e.position.y = i ? -L / 2 : L / 2; e.children[0].scale.setScalar(Math.max(1e-5, tip)); e.children[0].position.y = -tip / 2; e.children[1].scale.set(1.2 * px, 18 * px, 1.2 * px); });
  }

  // ---- motion: move a part by a world transform applied on top of its home pose
  const M = new THREE.Matrix4(), T = v => new THREE.Matrix4().makeTranslation(v.x, v.y, v.z), R = q => new THREE.Matrix4().makeRotationFromQuaternion(q);
  const pose = (o, mat) => { const h = home[o.name]; M.compose(h.p, h.q, h.s).premultiply(mat); M.decompose(o.position, o.quaternion, o.scale); };
  const angle = (p, id) => (p?.deg || 0) * (over(id) ? -1 : 1) * Math.PI / 180, moved0 = (p, id) => W(p?.move || [0, 0, 0], id);
  function stance(p, id, k = 1, from) { const a = W(p.pivot || [0, 0, 0], id), q = new THREE.Quaternion().setFromAxisAngle(W(p.axis || [0, 1, 0], id).normalize(), angle(from, id) * (1 - k) + angle(p, id) * k); return T(moved0(from, id).lerp(moved0(p, id), k).add(a)).multiply(R(q)).multiply(T(a.clone().negate())); }
  // a held part moves from where it is held
  const poseHeld = (id, mat) => { const h = held[id] && stance(held[id], id); for (const o of of(id)) pose(o, h ? mat.clone().multiply(h) : mat); };
  const poseAll = mat => { for (const id of [step.part, ...(step.with || [])]) poseHeld(id, mat); };
  const swung = (p, ax, rad, by) => T(by ? p.clone().add(by) : p).multiply(R(new THREE.Quaternion().setFromAxisAngle(ax, rad))).multiply(T(p.clone().negate())), sense = id => over(id) ? -1 : 1;
  // other parts that move in step with the motion, each its own way; k is how far it has got
  const along = (m, k) => { for (const a of m.also || []) for (const id of a.parts) poseHeld(id, a.out ? T(W(a.out, id).multiplyScalar(k)) : swung(W(a.pivot, id), W(a.axis, id).normalize(), sense(id) * a.deg * k * Math.PI / 180)); };
  // `whole`: how solid the step's part is, 1 to 0. A part that comes off fades out on its second move, before it crosses anything, and fades in on the way back
  let whole = 1;
  function animate(t) {
    whole = 1;
    const m = step?.motion, shift = new THREE.Vector3(), p0 = step?.pose; taken.identity(); if (p0) hold(Object.fromEntries([p0].flat().flatMap(p => p.parts.map(id => [id, p]))), ease(span(t, .6, 2.6)), held); if (!m) return shift;
    if (m.kind === 'slide') {
      const l = lines[m.along], a = dist(m.from, l.L), b = dist(m.to, l.L), H = l.at(dist(m.home ?? m.from, l.L)), k = ease(span(t, .8, 2.2)) * (m.home == null ? 1 - ease(span(t, 4.4, 5)) : 1);
      const B = l.at(a + (b - a) * k), q = new THREE.Quaternion().setFromUnitVectors(H.t, B.t), open = 1 + .2 * ease(span(t, .3, .8)) * (1 - ease(span(t, 2.3, 2.7))); // squeezed tabs open the clamp
      poseAll(T(B.p).multiply(R(q)).multiply(new THREE.Matrix4().makeScale(open, open, open)).multiply(T(H.p.clone().negate()))); shift.copy(B.p).sub(H.p);
    } else if (m.kind === 'pull' || m.kind === 'fit') {
      const p = m.pivot ? W(m.pivot, step.part) : middle[step.part], ax = W(m.axis || [0, 0, 1], step.part).normalize();
      let k1 = 1, k2 = 0, w = 0;
      if (m.kind === 'pull') { w = m.twist && t < 1.6 ? Math.sin(span(t, .4, 1.6) * Math.PI * 4) * m.twist * Math.PI / 180 : 0; if (!still) { const back = t > 4.4; k1 = back ? 0 : ease(span(t, 1.4, 2.3)); k2 = back ? 0 : ease(span(t, 2.2, 3.7)); whole = back ? span(t, 4.4, 5) : 1 - span(k2, 0, .35); } }
      else { k2 = 1 - ease(span(t, 0, 1.5)); k1 = 1 - ease(span(t, 1.4, 2.4)); whole = still ? 1 : Math.min(1 - span(k2, 0, .35), 1 - span(t, 5, 5.3)); }
      shift.copy(W(m.out[0], step.part).multiplyScalar(k1)).add(W(m.out[1], step.part).multiplyScalar(k2));
      poseAll(T(p.clone().add(shift)).multiply(R(new THREE.Quaternion().setFromAxisAngle(ax, w))).multiply(T(p.clone().negate())));
    } else if (m.kind === 'turn') {
      const p = m.center ? W(m.center, step.part) : middle[step.part], ax = W(parts[step.part].axis, step.part).normalize(), rad = m.deg * Math.PI / 180;
      let k = ease(span(t, .4, 2.8)), up = 0;
      if (m.lift) { up = m.fit ? 1 - ease(span(t, .3, 1.4)) : ease(span(t, 2.4, 3.6)); k = m.fit ? ease(span(t, 1.4, 3)) : ease(span(t, .4, 2.3)); }
      const done = m.fit ? k - 1 : k; // `run` is the way along the thread
      shift.copy(ax).multiplyScalar((m.lift || 0) * up + (m.run || 0) * done);
      poseAll(swung(p, ax, rad * done, shift)); along(m, done);
      arrow.position.copy(p).addScaledVector(ax, m.center ? 0 : size[step.part] * .2).add(shift); arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ax);
      arrow.rotateZ(rad * k * .6); arrow.scale.setScalar((m.center ? Math.min(.5, size[step.part]) : size[step.part]) * .72); flip.scale.y = rad < 0 ? -1 : 1;
    } else if (m.kind === 'swing') {
      const k = ease(span(t, .5, 1.9)) * (m.stay ? 1 : 1 - ease(span(t, 3.4, 4.6))), id = step.part, l = step.label || parts[id].anchor, at = l ? W(l, id) : middle[id];
      poseAll(taken.copy(swung(W(m.pivot, id), W(m.axis, id).normalize(), sense(id) * m.deg * k * Math.PI / 180))); along(m, k); return shift.copy(at).applyMatrix4(taken).sub(at); // the label goes round with the part
    }
    taken.makeTranslation(shift.x, shift.y, shift.z); return shift;
  }

  const carry = (id, t) => { const p = !sel && [step?.pose || []].flat().find(p => p.parts.includes(id)); return p ? stance(p, id, ease(span(t, .6, 2.6)), held[id]) : held[id] ? stance(held[id], id) : new THREE.Matrix4(); };

  // the balls around the meshes of an object, where it stands on the car: x, y, z and radius
  const around0 = o => { o.balls = o.meshes.map(m => { const { center: c, radius: r } = m.geometry.boundingSphere.clone().applyMatrix4(m.matrixWorld); return { x: c.x, y: c.y, z: c.z, r }; }); };
  // what would be smaller than about 2 pixels is not drawn, nor what the car hides behind its own parts. For new shadows everything counts (`whole`), because light comes from elsewhere
  const ball = new THREE.Vector3(); let brisk = true;
  function tiny(whole) {
    const hiding = brisk && !whole && inner.look(camera.position);
    const k = canvas.clientHeight / Math.tan(camera.fov * Math.PI / 360) / 2;
    for (const n in nodes) if (nodes[n].visible) nodes[n].meshes.forEach((m, i) => m.layers.set(hiding && inner.hides(n, i) || !m.userData.skin && m.userData.r * k < ball.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrixWorld).distanceTo(camera.position) ? 1 : 0));
  }

  // most of the car is drawn in a few large pieces, see join.js. They are made when no more files are on their way
  const joined = joiner(renderer, scene, root, camera), alone = m => m.userData.wired && wide.value > 0; let taking = 0; joined.onBuilt = () => { dirty = 2; }; canvas.addEventListener('webglcontextrestored', () => { dirty = 3; });
  const takeIn = () => { clearTimeout(taking); taking = setTimeout(() => { taking = 0; if (!loading) joined.take(nodes); }, 400); }; takeIn();

  // ---- drawing: only when something moves
  let tick = 0; const lampOff = new THREE.Vector3();
  // how often the browser lets a page draw, in seconds: the usual gap between turns in which nothing was drawn. iPhones hold some pages at half the rate
  let turn0 = 0, gaps = [], drew = true; const beat = () => gaps.length < 5 ? 0 : [...gaps].sort((a, b) => a - b)[gaps.length >> 1] / 1000;
  function frame(now) { if (!running) return; requestAnimationFrame(frame); if (!drew) gaps = [...gaps.slice(-8), now - turn0]; turn0 = now; const n = renderer.info.render.frame; draw(now / 1000); drew = renderer.info.render.frame !== n; }
  function draw(now, force) {
    if (fly) { const k = ease(span(now, fly.t, fly.t + (still ? .001 : fly.d))); camera.position.lerpVectors(fly.p0, fly.p1, k); controls.target.lerpVectors(fly.a0, fly.a1, k); dirty = 2; if (k >= 1) { fly = null; look = true; } }
    controls.update();
    // Preserve depth precision for tiny gaps and the contact pass at long range.
    const newNear=Math.max(.035,Math.min(2,(camera.position.distanceTo(controls.target)-14)*.034));
    if(camera.near!==newNear){camera.near=newNear;camera.updateProjectionMatrix()}
    if (force) { camera.updateMatrixWorld(); fading(now, true); }
    if (look && !fly && (force || now - swept > .1 || now < swept)) { camera.updateMatrixWorld(); sweep(camera, now); } fading(now, force);
    // on a device that can't keep up, the car is a little less sharp while it turns, and sharp again once it rests. `pace`: seconds from picture to picture while someone turns it and nothing is loading
    if (turned) { if (moved && !fly && !loading && now > turnedAt) pace += (Math.min(.05, now - turnedAt) - pace) * (now - turnedAt < .5 ? .1 : 0); if (pace > .028 && beat() && pace > beat() * 1.3) slow = true; turnedAt = now; } turned = false;
    const ratio = brisk && slow && !force && now >= turnedAt && now - turnedAt < .15 ? Math.min(1.5, sharp()) : sharp();
    if (renderer.getPixelRatio() !== ratio) { renderer.setPixelRatio(ratio); dirty ||= 1; }
    const lively = lit.length > 0 && !still; tick++;
    if (!dirty && !lively && !force) return; if (dirty) dirty--;
    const t = still ? 3 : Math.max(0, now - t0) % LOOP, shift = sel ? new THREE.Vector3() : animate(t), pulse = .32 + .2 * Math.sin(now * 4.2);
    // a big part marks itself, then lets its own surface show again
    const calm = sel && !pre && !sel.apart && size[sel.id] > .9 && !lit[0]?.userData.base.userData.wide ? 1 - .82 * ease(span(now, sel.t + 1.8, sel.t + 3)) : 1;
    if (!sel && step?.motion?.out) for (const id of [step.part, ...(step.with || [])]) for (const o of of(id)) for (const m of o.meshes) if (m.userData.skin) { m.userData.skin.opacity = m.userData.base.opacity * whole; m.userData.skin.depthWrite = m.userData.base.depthWrite && whole > .02; m.castShadow = whole > .5 && m.userData.r > .06; }
    for (const m of lit) m.userData.skin.emissiveIntensity = pre ? still ? .7 : pulse + .3 : (still ? .4 : pulse) * calm * (dim.visible ? .35 : 1); // a dimension line has to stand out from the glow
    if (dim.visible) gauge(step.measure);
    renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = force || stale || (!sel && (!!step?.pose || !!step?.motion && (step.motion.kind !== 'turn' || step.motion.also)) && tick % 2 === 0 && whole > 0); stale = false;
    lamp.position.copy(camera.position).add(lampOff.set(.5, .9, 0).applyQuaternion(camera.quaternion)); lamp.intensity += ((step ? 9 : sel && (sel.linked || roamed) ? iso ? 13 : 9 : trace ? 7 : focus || sel || roamed ? 5 : 0) - lamp.intensity) * (force ? 1 : .12);
    // work light under the car: comes on as the view drops below the engine
    const low = span(controls.target.y - camera.position.y, -.6, 2.5), drop = camera.position.y - controls.target.y;
    // the same light, softer, when a step looks straight at the lower front of the engine
    const flat = step ? (1 - span(drop / camera.position.distanceTo(controls.target), .3, .6)) * span(-controls.target.y, 1.4, 2.6) : 0;
    under.intensity = Math.max(2.6 * low, 2.4 * flat); if (low || flat) { under.position.copy(camera.position); under.position.y -= 3 * low; under.target.position.copy(controls.target); }
    glass.uniforms.mid.value = sel && !lone() ? Math.max(camera.position.distanceTo(sel.pivot), pre ? camera.position.distanceTo(pre.at) : 0) : 0;
    wide.value = trace && !iso ? (web?.72:1.24) * 2 * Math.tan(camera.fov * Math.PI / 360) / canvas.clientHeight : 0;
    const tyres = onlyBL?.has('bkMPS') ? 'bk_' : onlyBL?.has('ggMPS') ? 'gg_' : ''
    ground((tyres || !onlyBL || onlyBL.has("ref2010")) && !web && !trace && !iso && !step && !focus && nodes[tyres+'tyreFL']?.visible && nodes[tyres+'tyreRR']?.visible && !sel && !stripped(),camera.position.y);
    tiny(renderer.shadowMap.needsUpdate); joined.update(renderer.shadowMap.needsUpdate, alone); finishFrame(controls.target.distanceTo(camera.position),web || trace && trace.some(n=>wiry(n)) || dim.visible);
    const id = sel?.id || step?.part || focus?.id; let out = null;
    if (pre) { const a = o1.copy(pre.at).project(camera); out = { x: (a.x + 1) / 2, y: (1 - a.y) / 2, seen: a.z < 1 }; }
    else if (id && of(id).some(o => o.visible)) { const a = (sel ? sel.spot.clone() : dim.visible && !step.label ? dim.position.clone().sub(shift) : step?.label ? W(step.label, step.part) : (parts[id].anchor ? W(parts[id].anchor, id) : middle[id].clone())).applyMatrix4(sel?.at || dim.visible && !step.label ? new THREE.Matrix4() : carry(id, t)).add(shift).project(camera); out = { x: (a.x + 1) / 2, y: (1 - a.y) / 2, seen: a.z < 1 && !sel?.lost && (sel || whole > .3) }; }
    onFrame?.(out);
  }
  function refitCamera(){
    const [p,a]=place(last)
    if(fly){fly.p1=p;fly.a1=a}
    else {camera.position.copy(p);controls.target.copy(a)}
    dirty=3
  }
  const dock=document.getElementById('familyDock'),badge=document.getElementById('familyName')
  const bayResize=new ResizeObserver(()=>{
    if(dock?.clientHeight && (last?.photo==='bk'||last?.photo==='gg') && !moved && !sel)refitCamera()
  })
  if(dock)bayResize.observe(dock)
  if(badge)bayResize.observe(badge)
  new ResizeObserver(()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
    controls.maxDistance=212*Math.max(1,1.3/camera.aspect);dirty=3
    if((last?.wide||last?.fit)&&!moved&&!sel?.linked)refitCamera()
    draw(performance.now()/1000,true)
  }).observe(canvas)
  document.addEventListener('visibilitychange', () => { const was = running; running = !document.hidden; if (running && !was) { dirty = 3; requestAnimationFrame(frame); } });
  requestAnimationFrame(frame);

  prepare(); renderer.compile(new THREE.Mesh(new THREE.PlaneGeometry(), glass), camera, scene);

  // `wide` views are pulled back on narrow screens so the whole bay stays in frame
  let last = null;
  // the nearest place, looking along `look`, from which all of `fit` is in the picture
  function around(v) {
    const z = V(v.look).normalize(), x = new THREE.Vector3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x), ky = Math.tan(camera.fov * Math.PI / 360) * (v.margin||.855), kx = ky * camera.aspect * (v.uncovered?Math.max(.22,1-cover):1), q = new THREE.Vector3(), L = [-1, -1, -1, -1].map(() => -Infinity);
    for (const n of v.fit) for (const c of nodes[n] ? cloudsOf(nodes[n]) : []) for (let i = 0; i < c.n; i++) { q.fromArray(c.p, i * 3); const a = q.dot(x), b = q.dot(y), d = q.dot(z); [d + a / kx, d - a / kx, d + b / ky, d - b / ky].forEach((w, j) => { L[j] = Math.max(L[j], w); }); }
    const d = Math.max((L[0] + L[1]) / 2, (L[2] + L[3]) / 2), a = (L[0] - L[1]) * kx / 2, b = (L[2] - L[3]) * ky / 2, p = new THREE.Vector3().addScaledVector(x, a).addScaledVector(y, b).addScaledVector(z, d); let mid = 0, k = 0;
    for (const n of v.fit) if (nodes[n]) { mid += new THREE.Box3().setFromObject(nodes[n]).getCenter(q).dot(z); k++; }
    return [p, p.clone().addScaledVector(z, mid / Math.max(1, k) - d)];
  }
  const place = v => { if(v.photo){
    const a=camera.aspect,z=V(v.look).normalize()
    if(v.photo==='bk'||v.photo==='gg'){
      const w=canvas.clientWidth||1,h=canvas.clientHeight||1
      const rect=canvas.getBoundingClientRect(),label=badge?.getBoundingClientRect()
      const covered=dock?.clientHeight?Math.max(0,rect.bottom-dock.getBoundingClientRect().top):0
      return frameBay(v.photo,z,camera.fov,w,h,covered,box,
        label?.width?{right:label.right-rect.left,bottom:label.bottom-rect.top}:null)
    }
    const aim=V([-.38,7.49,1.38])
    const visible=Math.max(9.42,(14.79+.34*Math.min(1,Math.max(0,(.94-a)*2.5)))/a)
    return [aim.clone().addScaledVector(z,visible/(2*Math.tan(camera.fov*Math.PI/360))),aim]
  }
  if (v.fit) { if (v.fit.length && v.fit.some(k=>nodes[k])) return around(v); v = areas.car.view; } const a = v.flip ? new THREE.Vector3(-v.at[0], v.at[1], v.at[2]) : V(v.at), p = v.flip ? new THREE.Vector3(-v.from[0], v.from[1], v.from[2]) : V(v.from); p.sub(a).multiplyScalar(1.394).add(a); if (v.wide) p.sub(a).multiplyScalar(Math.max(1, 1.3 / camera.aspect)).add(a); return [p, a]; };
  function go(v, now) { last = v; moved = roamed = false; look = true; const [p, a] = place(v); if (now) { camera.position.copy(p); controls.target.copy(a); dirty = 3; return; } flight(p, a); }

  function reset(off, keep, rest = resting()) { look = fresh = true; letGo(); idle = rest; held = { ...idle, ...keep }; away = off; step = focus = sel = null; ghosts = []; trace = null; web = false; if (iso) { iso = null; past = past.map(([h]) => [h, null]).filter(([h], i, all) => h !== (all[i + 1]?.[0] ?? hidden)); onPeel?.(); } }
  let crankState=[]
  function applyStroke(){for(const [id,y0,z0,y,z,t] of crankState){const o=nodes[id];if(!o)continue;o.rotation.set(t,0,0);o.position.set(0,y-y0*Math.cos(t)+z0*Math.sin(t),z-y0*Math.sin(t)-z0*Math.cos(t));o.updateMatrixWorld(true)}}
  function restPose() { for (const n in home) { nodes[n].position.copy(home[n].p); nodes[n].quaternion.copy(home[n].q); nodes[n].scale.copy(home[n].s); } holdAll(); lift();applyStroke(); }
  function holdAll() { const was = hand; hand = hand ? '' : '_r'; hold(idle); hand = was; hold(held); }
  // folded, lowered or opened parts: { id: { pivot, axis, deg, move } }, measured from home. On the passenger's side a fold turns the other way.
  // `idle`: those that a part on the car keeps there for good, the same on both sides
  let held = {}, idle = {};
  function hold(set, k = 1, from) { for (const id in set) { const mat = stance(set[id], id, k, from?.[id]); for (const o of of(id)) pose(o, mat); } }

  // light whatever the screen is about: the selected part if there is one, otherwise the step's or job's part
  // Diagram colours apply only to the dedicated inspection views. Preserve the
  // original jacket materials in the assembled vehicle and model export.
  const traceColours={
    batteryLead:0xfd7759,batteryEarth:0x99b4d7,engineFeed:0xf1bf42,coilLoom:0xf1bf42,
    injectorSpine:0x57e2ab,throttleLead:0x58bdfb,mafLead:0x58bdfb,dscLoom:0xfb8bd3,
    fanHarness:0xbb9cff,fanBridge:0xbb9cff,acLow:0x67beff,acHigh:0xff8a56,
    acLiquid:0x87e89f,heaterFeed:0xf1be47,heaterReturn:0x57d8d5
  }
  function fluidColour(id){
    if(inspectionOption==='washer'){
      if(/^washF[A-DV]$/.test(id))return 0x56dcff
      if(/^washR[A-DV]$/.test(id))return 0xc39bff
    }
    const key=parts[id]?.vehicle?parts[id].key:id
    if(key==='psPressure')return 0xff8655
    if(key==='psReturn')return 0x58dcff
    if(key==='psFeed')return 0x6fe0a8
  }
  function traceColour(id){
    const part=parts[id],fluid=fluidColour(id)
    const brake=brakeColour(id)
    if(!brake&&!fluid&&part?.vehicle!=='gg')return
    const colour=fluid||brake||(part.key.startsWith('injectorTail')?0x57e2ab:traceColours[part.key])
    if(!colour)return
    for(const m of nodes[id]?.meshes||[]){
      const base=m.userData.base
      if(!fluid&&base.metalness>.45&&part.system!=='hvac'&&base.name!=='brake_tube')continue
      if(!m.userData.routeColour){
        const c=m.userData.routeColour=base.clone()
        c.color.setHex(colour)
        c.metalness=.13
        c.emissive.setHex(colour).multiplyScalar(.27)
      }
      wear(m,m.userData.routeColour,plain)
    }
  }
  function mark() {
    clearLight(); restPose(); arrow.visible = dim.visible = false; settle(); const lead = pre?.id || sel?.id || step?.part || focus?.id;
    for (const id of ghosts) if (id !== lead && id !== sel?.id) ghost(id);
    // Keep the other pipes readable while the inspected item is highlighted.
    if(sel&&trace&&!iso&&onlyBL)for(const id of trace){
      if(id!==lead&&id!==sel.id&&fluidColour(id))traceColour(id)
    }
    if (sel) { if (sel.apart) light(step.part); if (!panels.has(lead) || pre || sel.apart) light(lead); if (pre) calmly(sel.id); return; }
    if(trace && !iso && onlyBL) trace.forEach(traceColour)
    const id = step?.part || focus?.id; if (id) light(id); if (step?.motion?.out) (step.with || []).forEach(calmly); arrow.visible = step?.motion?.kind === 'turn'; dim.visible = !!step?.measure; t0 = performance.now() / 1000 + .5;
  }

  // ---- model files. `fetch` only downloads one, `add` puts it on the car
  const bytes = {}, fetch = (key, onProgress) => loaded[key] || (bytes[key] ||= get(files[key].model, onProgress).catch(e => { delete bytes[key]; throw e; }));
  function add(key, onProgress) {
    if (!loaded[key]) loading++;
    return loaded[key] ||= fetch(key, onProgress).then(build).then(g => {
      delete bytes[key]; const fresh0 = [];
      for (const o of [...g.children]) if (o.name) { root.add(o); adopt(o); fresh0.push(o); if (o.name.endsWith('_r') && owner[pair(o.name)]) owner[o.name] ||= owner[pair(o.name)]; } root.updateMatrixWorld(true); fresh0.forEach(around0);
      for (const id in parts) if ((parts[id].file || 'base') === key) { locate(id); measure(id); } holdAll(); border(); shells(); wireUp(); settle(true); prepare();
    }).finally(() => { loading--; takeIn(); }).catch(e => { delete loaded[key]; delete bytes[key]; throw e; });
  }
  let entered = null;
  // `only`: 'driver' or 'passenger' for a job that is done on one side at a time
  // `using`: the model files the job works with, 'base' for the engine bay. Without it the whole car is on show
  function enter(name, using = null, shows = [], only) { if(using)bare=false;
    const key = [name, only, using, ...shows].join(); if (key === entered) return; entered = key; work = using;
    reset(); one = !!only; side(only === 'passenger' ? '_r' : ''); fill(guests, shows.flatMap(kit)); if (name !== area) { auto.clear(); area = name; scene.userData.aim(areas[name].light); }
    border(); mark(); settle(true);
  }

  // ---- clicking parts: a click is a press that doesn't travel. A finger is less steady and less exact than a mouse
  const ray = new THREE.Raycaster(), sight = new THREE.Raycaster(), at = new THREE.Vector2(); ray.layers.enable(JOINED); sight.layers.enable(JOINED); sight.layers.enable(1); // it looks from other places, so it meets what is not drawn from here too
  let down = null; const isTouch = e => e.pointerType === 'touch', slack = e => isTouch(e) ? 10 : 4;
  // fingers on the car. One turns it, but only once it has travelled too far for a tap. Two zoom at the place between them and move, and what is left of them doesn't turn
  const fingers = new Map(); let tap = null;
  function touch(e) { if (e.isPrimary) fingers.clear(); fingers.set(e.pointerId, e); controls.zoomSpeed = 1; controls.rotateSpeed = 0; if (fingers.size === 2) { const [a, b] = fingers.values(); aimAt((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); } }
  canvas.addEventListener('pointerdown', e => { if (isTouch(e)) touch(e); else controls.rotateSpeed = 1; down = e.button === 0 && (!isTouch(e) || fingers.size === 1) ? { x: e.clientX, y: e.clientY } : null; }, true);
  canvas.addEventListener('pointermove', e => { if (fingers.has(e.pointerId)) fingers.set(e.pointerId, e); if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) <= slack(e)) return; down = null; if (isTouch(e)) controls.rotateSpeed = Math.min(1, canvas.clientHeight / 600); });
  // a second tap at the same place zooms to the part of the first one, also when its details have opened there in the meantime
  const twice = (e, click) => { const again = tap && (click || e.target !== canvas) && e.timeStamp - tap.timeStamp < 350 && Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) < 30; tap = !again && click ? e : null; if (again && sel) frameUp(sel.id); return again; };
  addEventListener('pointerup', e => { const click = down && e.target === canvas && Math.hypot(e.clientX - down.x, e.clientY - down.y) <= slack(e); down = null; fingers.delete(e.pointerId); if (isTouch(e) && twice(e, click) || !click) return; const r = canvas.getBoundingClientRect(); pick(e.clientX - r.left, e.clientY - r.top, slack(e)); });
  addEventListener('pointercancel', e => { down = null; fingers.delete(e.pointerId); });
  const named = o => { while (o && !nodes[o.name]) o = o.parent; return o; }; // meshes with several materials sit one level down
  // nearest thing on the ray that is really there: not taken off, not see-through
  const solid = () => { const out = []; for (const n in nodes) if (nodes[n].visible && !faint(n)) for (const m of nodes[n].meshes) if (!m.userData.thin) out.push(m); return out; };
  function strike(list) { const h = ray.intersectObjects(list, false)[0]; if (!h) return null; const n = named(h.object).name; return { id: owner[n] || null, point: h.point.clone(), node: n }; }
  const hitNode = (x, y) => { at.set(x / canvas.clientWidth * 2 - 1, 1 - y / canvas.clientHeight * 2); ray.setFromCamera(at, camera); const h = ray.intersectObjects(solid(), false)[0]; return h ? named(h.object).name : null; };
  function under0(x, y, near = 4) {
    const list = solid(), cast = (dx, dy) => { at.set((x + dx) / canvas.clientWidth * 2 - 1, 1 - (y + dy) / canvas.clientHeight * 2); ray.setFromCamera(at, camera); return strike(list); };
    let hit = cast(0, 0);
    // thin hoses are hard to hit: look a little around the pointer before settling for a panel or nothing
    if (!hit?.id || panels.has(hit.id)) for (const [dx, dy] of [[near, 0], [-near, 0], [0, near], [0, -near]]) { const h = cast(dx, dy); if (h?.id && !panels.has(h.id)) { hit = h; break; } }
    // a finger beside the small part that a step is about means that part
    const id = near > 4 && !sel && step?.part; if (id && hit?.id !== id && size[id] / camera.position.distanceTo(middle[id]) / Math.tan(camera.fov * Math.PI / 360) * canvas.clientHeight / 2 < 44) for (let i = 0; i < 16; i++) { const h = cast(Math.cos(i * Math.PI / 4) * (i < 8 ? 9 : 18), Math.sin(i * Math.PI / 4) * (i < 8 ? 9 : 18)); if (h?.id === id) { hit = h; break; } }
    if (!hit?.id && trace && !iso) { let best = 15; const v = new THREE.Vector3(); for (const n of trace) if (nodes[n].visible) for (const c of cloudsOf(nodes[n])) for (let i = 0; i < c.n; i++) { v.fromArray(c.p, i * 3); const q = v.clone().project(camera), d = q.z < 1 ? Math.hypot((q.x + 1) / 2 * canvas.clientWidth - x, (1 - q.y) / 2 * canvas.clientHeight - y) : 99; if (d < best) { best = d; hit = { id: owner[n], node: n, point: v.clone() }; } } }
    return hit;
  }
  function pick(x, y, near) {
    const hit = under0(x, y, near); if (hit?.id && !one && nodes[pair(hit.node)]) { clearLight(); side(hit.node.endsWith('_r') && !parts[hit.id].nodes.includes(hit.node) ? '_r' : ''); }
    onPick?.(hit?.id || null, hit?.point);
  }

  // the part under a resting or slowly moving mouse. Looking takes a few milliseconds, so never more than a fifth of the time
  let wait = 0, cost = 10, spot0 = null; const leave = () => { clearTimeout(wait); wait = 0; spot0 = null; onHover?.(null); };
  canvas.addEventListener('pointermove', e => { if (e.buttons) return leave(); const r = canvas.getBoundingClientRect(); spot0 = [e.clientX - r.left, e.clientY - r.top]; wait ||= setTimeout(() => { wait = 0; if (!spot0 || fly) return; const t = performance.now(), hit = under0(...spot0); cost = performance.now() - t; onHover?.(hit?.id || null, ...spot0); }, Math.max(30, cost * 4)); });
  canvas.addEventListener('pointerleave', leave); canvas.addEventListener('pointerdown', leave);
  canvas.addEventListener('dblclick', () => { if (sel) frameUp(sel.id); });

  const pivot = (id, point) => point && size[id] > 1.5 ? point.clone() : middle[id];
  // points spread over a part, for checking what blocks it
  function samples(id) { const out = [], v = new THREE.Vector3(); for (const o of of(id)) o.traverse(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < 5; i++) out.push(m.localToWorld(v.fromBufferAttribute(p, Math.floor((i + .5) / 5 * p.count))).clone()); }); const gap = Math.max(1, out.length / 10); return out.filter((_, i) => i % gap < 1); }
  // the clearest side to see a part from, and what still has to go see-through
  function vantage(id) {
    const a = middle[id], r = Math.min(20, Math.max(2.6, size[id] * 1.8)), now = camera.position.clone().sub(controls.target).normalize(), pts = samples(id), list = solid(); let best = null;
    for (const d of [now, V([0, 1, .7]), V([.8, .8, .6]), V([-.8, .8, .6]), V([.4, .1, 1]), V([.3, -.8, .7]), V([-.6, -.7, .4]), V([1, .15, 0]), V([-1, .15, 0]), V([.3, .4, -1])]) {
      const dir = d.clone().normalize(), p = a.clone().addScaledVector(dir, r), block = new Map(); let seen = 0;
      for (const q of pts) {
        const to = q.clone().sub(p), L = to.length(); sight.set(p, to.normalize()); sight.far = L - .06; let clear = true;
        for (const h of sight.intersectObjects(list, false)) { const o = named(h.object), k = o && owner[o.name]; if (!o?.visible || k === id) continue; clear = false; if (k) block.set(k, (block.get(k) || 0) + 1); }
        seen += clear;
      }
      sight.far = Infinity; const score = seen / pts.length - block.size * .02 + (d === now ? .15 : 0);
      if (!best || score > best.score) best = { score, p, a, side: seen / pts.length <= .6 };
    }
    return best;
  }
  // the largest of these parts, and whether enough of it can be seen from here
  function largest(ids) { ids = ids.filter(id => of(id).length); return ids.length ? ids.reduce((a, b) => size[b] > size[a] ? b : a) : null; }
  function inSight(id) {
    const cam = there(), list = solid(), p = new THREE.Vector3(), pts = samples(id), px = size[id] / (2 * middle[id].distanceTo(cam.position) * Math.tan(cam.fov * Math.PI / 360)) * canvas.clientHeight;
    const seen = pts.filter(q => {
      p.copy(q).project(cam); if (p.z > 1 || p.x < -.95 || p.x > free() || Math.abs(p.y) > .95) return false;
      const to = q.clone().sub(cam.position), L = to.length(); sight.set(cam.position, to.normalize()); sight.far = L - .06; const hits = sight.intersectObjects(list, false); sight.far = Infinity;
      return !hits.some(h => { const o = named(h.object); return o?.visible && owner[o.name] !== id; });
    });
    return px > 20 && seen.length >= pts.length * .3;
  }

  return {
    moveCrank(data){crankState=data;applyStroke();dirty=3;stale=true},
    projectXYZ(pt){const p=V(pt).project(camera);return Math.abs(p.z)<=1?[(p.x+1)/2,(1-p.y)/2]:null},
    mapBL(lines,fit,look,margin){
     onlyBL=new Set([...Object.keys(nodes).filter(n=>!wiry(n)),...lines])
     reset();web=true;trace=lines.filter(n=>nodes[n]);mark()
     go({fit:fit.filter(n=>nodes[n]?.visible),look,margin})
    },
    modeBL(ids,fit,look,margin,highlight,stock=false,photo=false,showOption=null){
     inspectionOption=showOption;
     factoryBL=stock;
     const close=photo||ids?.includes('shroud')&&ids?.includes('upperTie')

     scene.userData.aim(areas[close?'bay':area||'car'].light)
     stale=true;
     onlyBL=ids?new Set(ids):null;reset();if(highlight)trace=highlight;mark()
     if(!look)return
     const next={photo,fit:fit.filter(n=>nodes[n]&&nodes[n].visible),look,margin}
     // Change only the layer after an orbit, pan or zoom. View still recentres.
     if(moved&&swapsShroud(last,next))last=next
     else go(next)
    },
    angleBay(photo,look,fit){go({photo,fit,look,margin:1.034})},
    projectBL(id){
      if(!nodes[id]?.visible || !middle[id])return null;
      const here={...bayPoints,strutTower:[-5.76,7.58,-.4],panRails:[5.22,1.66,-10.7],fuelTank:[-3.9,1.91,-21.5],muffler:[3.49,1.62,-30.88],spare:[-.5,2.61,-28.96],subF:[-2.98,2.12,1.45],subR:[-2.71,2.171,-25.04],shaftFL:[5.83,3.22,.01],exhaust:[0,1.61,-13.66],downpipe:[-.83,2.77,-4.11],throttle:[1.834,4.48,3.612],aprons:[6.89,7.52,1.39],frontBeam:[-.746,3.601,8.6],rack:[-3.811,2.921,-1.86]}; const p=(here[id]?V(here[id]):box(id).getCenter(new THREE.Vector3())).project(camera)
      return Math.abs(p.z)<=1?[(p.x+1)/2,(1-p.y)/2]:null
    },
    fetch, add, enter, follow, stand, hasNode: n => !!nodes[n], has: id => of(id).length > 0,
    show(s, off, fallback, keep, rest) { reset(off, keep, rest); step = s.part ? s : null; ghosts = s.part && s.seeThrough || []; mark(); go(s.view ? { ...s.view, flip: over(s.part) } : { ...fallback, flip: over() }); },
    // the whole car from the side `v` looks from, as large as fits, and again once more of it has loaded
    overview(v) { reset(); mark(); go({ margin:camera.aspect<1 ? .89 : .765, look: V(v.from).sub(V(v.at)).toArray(), get fit() { return Object.keys(nodes).filter(n => nodes[n].visible); } }); },
    refit(now) { if (!moved && !sel && last?.fit) go(last, now); },
    // all the wiring of the car, seen through the rest of it. The view stays where it is
    wiring(on) { if (web === on) return; web = on; trace = null; if (on) weave(); mark(); look = true; },
    // a circuit: these objects stay solid, the rest of the car goes faint, other wires a little less
    circuit(list, look) { reset(); trace = list.filter(n => nodes[n]); mark(); go({ fit: trace, look, margin:.66 }); },
    sideOf(n) { side(n.endsWith('_r') && nodes[pair(n)] ? '_r' : ''); },
    feature(id, v, seeThrough, off, keep, rest) { reset(off, keep, rest); focus = { id }; ghosts = seeThrough || []; mark(); go({ ...v, flip: over(id) }); },
    // details of one part. Tapped: the view stays put. Reached from a link: fly to where it can be seen.
    preview,
    // `apart`: during a step on a touch screen the step's part stays yellow, and the tapped one lights up in blue
    select(id, point, apart, inspection=false) {
      letGo();
      const back = sel ? sel.back : fly ? { p: fly.p1, a: fly.a1 } : { p: camera.position.clone(), a: controls.target.clone() };
      sel = { id, apart: apart && step && id !== step.part, at: point, pivot: pivot(id, point), back, t: performance.now() / 1000 };
      if (!point && inspection && last?.fit?.length) {
        // Keep the complete service group in the open part of the viewport.
        // A normal search result still flies directly to its selected mesh.
        auto.clear(); settle()
        flight(...beside(...around({...last,uncovered:true})))
      } else if (!point) { sel.linked = true; auto.clear(); settle(); const v = vantage(id); sel.side = v.side; flight(...beside(v.p, v.a)); }
      else { const x = o1.copy(point).project(camera).x, over = x - (free() - .12); if (cover && over > 0) { const d = o1.copy(point).sub(camera.position).dot(camera.getWorldDirection(o0)), v = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion).multiplyScalar(over * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect); flight(camera.position.clone().add(v), controls.target.clone().add(v), .5); } } // clicked where the details are now
      sel.spot = point || middle[id]; mark(); ahead(); if (!point) sel.spot = seat(id, sel.side ? middle[id] : undefined);
    },
    // `still`: without going back to where the camera was before
    deselect(still) { if (!sel) return; const b = sel.back, was = letGo(); sel = null; if (still) { fly = null; if (b) onMoved?.(); } else if (b && (fly || b.p.distanceTo(camera.position) > .05)) flight(b.p, b.a); else if (was) flight(was.p, was.a); mark(); look = true; },
    // hiding, isolating and taking the body off
    hide(id) { peel(() => { hidden = [...hidden, id]; if (iso === id) iso = null; }); },
    unhide(id) { peel(() => { hidden = hidden.filter(k => !kit(k).includes(id)); }); },
    isolate(id) { peel(() => { iso = iso === id ? null : id; }); if (iso) { frameUp(id); ahead(); } },
    refresh() { if (!step && !focus) { idle = resting(); held = { ...idle }; restPose(); stale = true; dirty = 3; } settle(); look = true; }, // other parts are on the car now
    undo() { if (past.length) [hidden, iso] = past.pop(); undone(); },
    showAll() { if (!hidden.length && !iso) return; hidden = []; iso = null; past = []; undone(); },
    stripBody(on) { bare = on; settle(); look = true; }, hasBody: () => shell.size > 0 && !onBody(), stripped, inBody: id => list(id).some(n => shell.has(n)),
    isHidden: id => parts[id].nodes.every(n => gone.has(n)), isolated: () => iso, needed: id => !sel || sel.id !== id ? false : list(id).some(n => need.has(n)), peeled: () => hidden.length > 0 || !!iso,
    zoomTo: frameUp, inset(px) { cover = canvas.clientWidth ? px / canvas.clientWidth : 0; },
    hasHood: () => [...lid].some(n => nodes[n]) && !lidOff() && !stripped(), raised: () => !!raise.to, raiseHood(on) { raise.to = on ? 1 : 0; look = true; dirty = 3; settle(); },
    hold() { moved = true; }, // no more fitting the car into the picture while the rest of it loads
    largest, inSight,
    recentre() { if (last) go(last); },
    debug: { of, draw, animate, pick, sweep, at: hitNode, cloudsOf, solid, faint, auto, veil, state: () => ({ whole, pre, sel, fly, body, lit, plain, moving: moving.size }), ray, middle, size, camera, controls, renderer, nodes, home, brisk(on) { brisk = on; dirty = 3; }, joined, whole: () => !loading && !taking && !joined.busy(), join(on, coarse = true) { joined.on = on; joined.coarse = coarse; dirty = 3; }, beat, holds: () => inner.look(camera.position), slow: () => slow, stop() { running = false; }, start() { running = true; requestAnimationFrame(frame); }, set(t) { if (fly) { camera.position.copy(fly.p1); controls.target.copy(fly.a1); fly = null; } t0 = 1000 - t; draw(1000, true); } },
  };
}
