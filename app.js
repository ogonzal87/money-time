import { jobs, line, places, levels, USUAL, SOURCE } from './pay.js';
import { painter, MOST, VIVID } from './paint.js';
import { toys } from './bots.js';

const at = (id) => document.getElementById(id), make = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const HOURS = 2080, STEP = 5, LONGEST = 120, SEATS = MOST - 8;      // HOURS: a year of work, as BLS counts it. A few places in the picture are for people on their way out
const calm = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement;
const dollars = (n) => '$' + Math.round(n).toLocaleString('en-US'), clamp = (n, low, high) => Math.min(Math.max(n, low), high), snap = (m) => clamp(Math.round(m / STEP) * STEP, STEP, LONGEST);
const spell = (m) => [m >= 60 && `${Math.floor(m / 60)} ${m < 120 ? 'hour' : 'hours'}`, m % 60 && `${m % 60} min`].filter(Boolean).join(' ');
const NUMBER = ['nobody', 'one person', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], crowd = (n) => n < 2 ? NUMBER[n] : `${NUMBER[n] ?? n} people`;
const cap = (s) => s[0].toUpperCase() + s.slice(1), pick = (list) => list[Math.floor(Math.random() * list.length)];

let place = Object.keys(places)[0], often = 52, tone = 1, minutes = 60, sweep = 60;      // sweep: what the picture shows, which follows your finger between the five minutes
const people = [], leaving = [], app = at('app');
let W = 0, H = 0, cx = 0, cy = 0, R = 100, scale = 1;      // scale: the phone gets smaller to fit a small window
const local = (e) => { const b = app.getBoundingClientRect(); return { x: (e.clientX - b.x) / scale, y: (e.clientY - b.y) / scale }; };
const spot = (el) => { const b = app.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: (r.x + r.width / 2 - b.x) / scale, y: (r.y + r.height / 2 - b.y) / scale, w: r.width / scale, h: r.height / scale }; };
const known = (p) => places[place].pay[p.job], rate = (p) => known(p)[p.level] / HOURS, seated = () => people.filter((p) => !p.out);
const costOf = (list) => list.reduce((all, p) => all + rate(p), 0) * minutes / 60;

const paint = painter(at('paint'));
// One line under the number: what a year costs. Anything the app has to say takes its place for a moment
let hush = 0;
const quiet = (after) => { clearTimeout(hush); hush = setTimeout(() => { delete at('line').dataset.said; }, after); };
const say = (text, stay) => { const el = at('quip'); el.textContent = text; el.style.fontSize = ''; const room = el.parentNode.clientWidth; if (el.scrollWidth > room) el.style.fontSize = Math.floor(160 * room / el.scrollWidth) / 10 + 'px';      // always one line, on any phone
  at('line').dataset.said = ''; stay ? clearTimeout(hush) : quiet(3200); };      // stay: until something else is said

// ---- people
const paid = (p) => `${jobs[p.job].name}, ${levels[p.level]}: $${Math.round(known(p)[p.level] / 1000)}k a year`;
const rgb = (hex) => hex.match(/\w\w/g).map((h) => parseInt(h, 16) / 255);
const css = (c) => VIVID ? `color(display-p3 ${c.map((v) => v.toFixed(3)).join(' ')})` : `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`;      // the page and the picture have to agree on a color
function call(job, from) {
  if (seated().length >= SEATS) { say('Sixteen is the limit. Try a venue.'); return; }
  const p = { job, level: USUAL, x: from?.x ?? cx, y: from?.y ?? H + 60, vx: 0, vy: from ? 0 : -9, r: from?.r ?? 8, fade: 1, out: false, held: false, ink: rgb(jobs[job].ink) };
  p.el = make('button', { type: 'button', className: 'person' }); p.el.style.setProperty('--job', css(rgb(jobs[job].ink))); p.me = actor(job, p.el); p.me.p = p;
  p.el.addEventListener('pointerdown', (e) => { if (!e.button) grab(p, e, p.el); });
  p.el.addEventListener('click', (e) => { if (!e.detail) raise(p); });      // from the keyboard. A finger's tap is handled where it lets go
  p.el.addEventListener('contextmenu', (e) => e.preventDefault());
  p.el.addEventListener('keydown', (e) => { if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); const next = people[people.indexOf(p) + 1] ?? people[people.indexOf(p) - 1]; p.vy = -14; dismiss(p); (next?.el ?? at('tray').firstChild).focus(); } });
  people.push(p); at('people').append(p.el); name(p); refresh(); wake();
  return p;
}
const name = (p) => { p.el.ariaLabel = `${jobs[p.job].name}, ${levels[p.level]} pay, ${dollars(known(p)[p.level])} a year. Press to change the pay, Delete to remove them`; };
function raise(p) { hop(p.me); p.vr = (p.vr ?? 0) - 1.6; p.level = (p.level + 1) % levels.length; name(p); say(`${paid(p)}`); refresh(); wake(); }
const away = (p) => { p.quits = true; p.el.dataset.gone = ''; p.el.tabIndex = -1; p.el.ariaHidden = 'true'; people.splice(people.indexOf(p), 1); leaving.push(p); while (leaving.length > 8) leaving.shift().el?.remove(); };      // out of the meeting, but they keep their face until they are out of sight
function dismiss(p, into) {
  if (p.quits) return;      // already on their way out
  const saved = rate(p) * minutes / 60; p.out = true; p.held = false; p.into = into; away(p);
  refresh(); wake();
  say(`${dollars(saved)} saved. ` + pick(['They’ll thank you.', 'They had real work anyway.', 'They won’t miss a thing.', 'Send them the notes.']));
}

// ---- what they do. They look at whoever is being moved, and when nothing happens they glance around, blink, or hop for no reason
const toy = toys(), cast = new Set(), OFF = { x: 0, y: 0 }; let alive = 0, lived = 0, nap = 0;
function actor(job, el, r) {      // r: how large they are, for the ones who never change
  const me = { job, ink: rgb(jobs[job].ink), r, px: 0, yaw: 0, pitch: 0, roll: 0, open: 1, lid: 1, wide: 1, squash: 0, rise: 0, late: Math.random() * 0.16 - 0.08, v: { yaw: 0, pitch: 0, roll: 0, open: 0, lid: 0, wide: 0, squash: 0 }, up: 0, look: OFF, until: 0, shut: 0, fresh: true };
  if (toy) { me.canvas = make('canvas', { className: 'toy' }); me.canvas.ariaHidden = 'true'; el.prepend(me.canvas); cast.add(me); rouse(); } else { el.dataset.plain = ''; el.style.setProperty('--job', css(me.ink)); }
  return me;
}
const hop = (me, high = 1) => { if (calm.matches || me.rise > 0) return; me.up = 0.030 * high; me.v.squash += 0.03; me.fresh = true; rouse(); };
const SPRING = { yaw: [0.020, 0.80], pitch: [0.020, 0.80], roll: [0.018, 0.86], open: [0.10, 0.55], lid: [0.03, 0.70], wide: [0.04, 0.76], squash: [0.045, 0.86] };      // how hard each one pulls, and how much is left of its speed
// The longer the meeting, the sleepier they get. Up to an hour they cope, then the lids come down, and toward two hours they drop off one by one
const weary = (me) => me.p && !me.p.held || me.guest ? clamp((sweep - 30) / 90 + me.late * (sweep < LONGEST - 4), 0, 1) : 0, ASLEEP = 0.9;
function live(now) {
  const n = clamp(Math.round((now - lived) / 8.33), 1, 6), held = people.find((p) => p.held), todo = []; lived = now; let busy = false, dozing = false;
  for (const me of cast) {
    if (!me.canvas.isConnected) { cast.delete(me); continue; }
    const { p } = me, tired = weary(me), asleep = tired > ASLEEP, heavy = clamp((tired - 0.38) / 0.45, 0, 1), want = { yaw: 0, pitch: 0, roll: 0, open: asleep || now < me.shut ? 0 : 1, lid: asleep ? 1 : 1 - 0.46 * heavy, wide: 1, squash: 0 }, r = p ? p.r : me.r; let look = now < me.until ? me.look : OFF;
    if (p?.held) { want.wide = 1.16; want.roll = clamp(((me.was ?? p.x) - p.x) / n * 0.09, -0.5, 0.5); want.squash = clamp(Math.abs(p.y - (me.wasY ?? p.y)) / n * 0.03, 0, 0.14); }
    else if (p && held && !asleep) { const dx = held.x - p.x, dy = held.y - p.y, far = Math.hypot(dx, dy) || 1; look = { x: dx / far, y: dy / far }; }
    if (p) { me.was = p.x; me.wasY = p.y; }
    want.yaw = -look.x * 0.62; want.pitch = look.y * 0.46 + 0.30 * heavy; if (asleep) { want.yaw = 0; want.roll = me.late * 3.2; }      // out cold: the head hangs, a little to one side
    let moving = me.fresh;
    if (calm.matches) for (const k in SPRING) { if (k === 'roll' || k === 'squash') want[k] = 0; if (Math.abs(me[k] - want[k]) > 0.01) moving = true; me[k] = want[k]; me.v[k] = 0; }
    else for (let i = 0; i < n; i++) {
      for (const k in SPRING) { const [pull, left] = SPRING[k]; me.v[k] = (me.v[k] + (want[k] - me[k]) * pull) * left; me[k] += me.v[k]; if (Math.abs(me.v[k]) > 0.0004 || Math.abs(want[k] - me[k]) > 0.004) moving = true; }
      if (me.up || me.rise > 0) { me.rise += me.up; me.up -= 0.0021; moving = true; if (me.rise <= 0) { me.rise = 0; me.v.squash -= 0.022; me.up = 0; } }
    }
    const breath = asleep && !calm.matches ? Math.sin(now / 620 + me.late * 30) * 0.022 : 0; if (breath) dozing = true;
    me.squash = clamp(me.squash - (me.breath ?? 0) + breath, -0.3, 0.3); me.breath = breath; me.fresh = false;
    const px = Math.min(448, Math.ceil(r * 3.24 * Math.min(2, devicePixelRatio || 1) / 32) * 32); if (px !== me.px) { me.px = px; moving = true; }
    if (moving || breath) todo.push(me); busy ||= moving || now < me.until || now < me.shut;
  }
  toy.draw(todo); alive = busy || held ? requestAnimationFrame(live) : 0; if (!alive && dozing) nap = setTimeout(rouse, 40);      // breathing needs no more than a few pictures a second
}
function rouse() { clearTimeout(nap); if (alive || !toy) return; lived = performance.now(); alive = requestAnimationFrame(live); }
toy?.restored(() => { for (const me of cast) me.fresh = true; rouse(); });
(function idle() {      // one at a time, so it stays quiet
  setTimeout(idle, 500 + Math.random() * 1100); if (calm.matches || document.hidden || !cast.size) return;
  const all = [...cast], seats = all.filter((me) => me.p), me = pick(seats.length && Math.random() < 0.6 ? seats : all), now = performance.now(), luck = Math.random(), tired = weary(me); if (tired > ASLEEP) return;
  if (luck < 0.35 + tired * 0.4) me.shut = now + 90 + tired * 420; else if (luck > (sweep <= 20 ? 0.72 : 0.90) && tired < 0.5 && !me.p?.held) hop(me, 0.8); else { const a = Math.random() * 7; me.look = { x: Math.cos(a), y: Math.sin(a) * 0.6 }; me.until = now + 700 + Math.random() * 900; }
  rouse();
})();

// One person in focus while the rest steps back. `bin`: hold someone, and the trash comes up. `lift`: bring someone in, and you see what they earn
const ROWS = 3, SPACE = 8, TITLE = 52, tall = () => clamp((R * 2 + 28 - SPACE * 2 - TITLE) / ROWS, 60, 80), first = () => cy - (tall() * ROWS + SPACE * 2 - TITLE) / 2;      // the list of pay: how tall a row is, and where the first one starts, under the title
const row = (y) => clamp(Math.floor((y - first() + SPACE / 2) / (tall() + SPACE)), 0, ROWS - 1), below = (y) => y > first() + tall() * ROWS + SPACE * 2 + 6;      // the row at this height, and whether that is under the list
const lit = { on: 0 };      // how much the list is there. The circle goes flat while it is
let focus = null, dim = 0, dimTo = 0, hot = false;
function enter(mode, p) {
  if (focus) delete focus.p.el.dataset.chosen; focus = { mode, p }; dimTo = 1; app.dataset.mode = mode; p.el.dataset.chosen = '';
  if (mode === 'bin') { at('binword').textContent = `Remove the ${jobs[p.job].name.toLowerCase()}`; at('bin').tabIndex = 0; }
  if (mode === 'lift') {
    const title = make('h2', { textContent: `${jobs[p.job].name} pay` }); title.style.top = first() - TITLE + 'px';
    at('range').replaceChildren(title, ...[2, 1, 0].map((l, i) => { const el = make('p', { innerHTML: `<span>${cap(levels[l])}</span><b>$${Math.round(known(p)[l] / 1000)}k</b>` }); el.style.cssText = `top:${first() + i * (tall() + SPACE)}px;height:${tall()}px`; el.dataset.level = l; return el; }));
    mark(p);
  }
  wake();
}
function leave() { if (!focus) return; const { p } = focus; focus = null; dimTo = 0; heat(false); delete app.dataset.mode; delete p.el.dataset.chosen; at('bin').tabIndex = -1; wake(); }
const mark = (p) => { for (const el of at('range').querySelectorAll('p')) el.toggleAttribute('data-on', !p.out && +el.dataset.level === p.level); };
const heat = (on) => { if (hot === on) return; hot = on; at('bin').toggleAttribute('data-hot', on); if (on) navigator.vibrate?.(8); wake(); };
function bin(p) { const to = spot(at('bin')); dismiss(p, { x: to.x, y: to.y }); setTimeout(leave, calm.matches ? 0 : 240); }
at('veil').addEventListener('pointerdown', leave);
at('bin').onclick = () => { if (focus?.mode === 'bin' && !focus.p.out) bin(focus.p); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && focus && !focus.p.held) leave(); });

// Hold someone and they are your finger. Throw them out of the room, or hold until the trash comes up
const HOLD = 380, far = (p) => Math.hypot(p.x - cx, p.y - cy);
function grab(p, e, target, fresh) {
  if (p.held || p.quits || people.some((q) => q.held)) return;      // one at a time: a second finger doesn't get someone of its own
  const from = local(e), off = fresh ? { x: 0, y: 0 } : { x: p.x - from.x, y: p.y - from.y };
  let moved = !!fresh, trail = [], been = false;
  p.held = true; p.el.dataset.held = ''; try { target.setPointerCapture(e.pointerId); } catch {} wake();
  const wait = fresh ? 0 : setTimeout(() => { if (!moved && p.held) { navigator.vibrate?.(12); enter('bin', p); } }, HOLD);
  if (fresh) enter('lift', p);
  const move = (m) => {
    if (m.pointerId !== e.pointerId) return; const to = local(m), was = { x: p.x, y: p.y };
    if (!moved && Math.hypot(to.x - from.x, to.y - from.y) < (e.pointerType === 'touch' ? 10 : 5)) return;
    if (!moved) { moved = true; clearTimeout(wait); if (focus?.mode !== 'bin') { off.x = p.x - to.x; off.y = p.y - to.y; say(paid(p), true); } else p.want = null; }      // who is this? It says so for as long as you hold them
    p.x = to.x + off.x; p.y = to.y + off.y;
    trail.push({ t: m.timeStamp, x: p.x, y: p.y }); trail = trail.filter((s) => m.timeStamp - s.t < 90);
    if (focus?.mode === 'bin') { const b = spot(at('bin')); heat(Math.hypot(p.x - b.x, p.y - b.y) < 64 || Math.hypot(to.x - b.x, to.y - b.y) < 46); }
    if (fresh) {      // the row under the finger is the pay, nothing else decides
      const level = ROWS - 1 - row(to.y), out = below(to.y); if (level !== p.level || out !== p.out) { p.level = level; p.out = out; navigator.vibrate?.(6); mark(p); refresh(); }
      return wake();
    }
    const out = focus?.mode !== 'bin' && far(p) > R + p.r * 0.3; if (out !== p.out) { p.out = out; been ||= out; refresh(); }
    if (!focus) { p.want = { x: p.x, y: p.y }; p.x = was.x; p.y = was.y; } else p.want = null;      // it follows, a touch behind, so it has some weight
    wake();
  };
  const drop = (u) => {
    if (u.pointerId !== e.pointerId) return; clearTimeout(wait); if (fresh && u.type === 'pointerup') move(u);      // where you let go counts, even if you got there in one jump
    target.removeEventListener('pointermove', move); for (const k of ['pointerup', 'pointercancel']) target.removeEventListener(k, drop);
    p.held = false; p.want = null; delete p.el.dataset.held; if (moved && !fresh) quiet(900); const good = u.type === 'pointerup';
    if (fresh) {
      if (good && !p.out) { p.out = false; name(p); say(`${paid(p)}`); leave(); refresh(); }
      else { leave(); p.out = true; p.quiet = true; p.into = spot(target); p.into.y -= 16; away(p); refresh(); say('Changed your mind? Good.'); }
      return wake();
    }
    if (focus?.mode === 'bin') { if (hot && good) return bin(p); if (moved) { const gone = good && far(p) > R + p.r * 0.3; leave(); if (gone) dismiss(p); } return wake(); }      // held and let go: the trash stays, to be tapped
    if (!moved) { if (good) raise(p); return wake(); }
    const first = trail[0], last = trail.at(-1), span = Math.max(16, (last?.t ?? 0) - (first?.t ?? 0)), still = u.timeStamp - (last?.t ?? 0) > 80;
    if (first && !still) { p.vx = clamp((last.x - first.x) / span * 8.33, -26, 26); p.vy = clamp((last.y - first.y) / span * 8.33, -26, 26); }
    const land = Math.hypot(p.x + p.vx * 14 - cx, p.y + p.vy * 14 - cy);      // where they are heading, not only where you let go
    if (good && (p.out || !been && land > R + p.r)) dismiss(p); else {      // someone you took out and brought back is not thrown out on the other side
      if (been) p.vx *= 0.3, p.vy *= 0.3;
      p.out = false; refresh(); wake(); }
  };
  target.addEventListener('pointermove', move); target.addEventListener('pointerup', drop); target.addEventListener('pointercancel', drop);
  if (fresh) move(e);
}

for (const id of line.map(String)) {      // tap someone for middle pay, or lift them in and choose
  const j = jobs[id], b = make('button', { type: 'button', textContent: j.short }), tray = at('tray'); b.style.setProperty('--job', css(rgb(j.ink))); b.dataset.job = id; b.ariaLabel = `Add ${j.name}`; actor(id, b, 25);
  let used = false; const orb = () => { const s = spot(b); return { x: s.x, y: s.y - s.h / 2 + 38, r: 25 }; };
  b.addEventListener('click', () => {
    if (used) { used = false; return; }
    const p = call(id, orb()); if (p) { p.vx = (cx - p.x) * 0.05; p.vy = (cy - p.y) * 0.075; say(`${paid(p)}`); }
  });
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  b.addEventListener('pointerdown', (e) => {
    if (e.button || b.disabled) return; used = false; const a = local(e), was = tray.scrollLeft; let slide = false; if (e.pointerType === 'mouse') try { b.setPointerCapture(e.pointerId); } catch {}      // a fast mouse is off the button before its first move
    const stop = () => { b.removeEventListener('pointermove', lift); };
    const lift = (m) => {
      if (m.pointerId !== e.pointerId) return; const n = local(m), up = a.y - n.y, side = Math.abs(n.x - a.x);
      if (slide && up < 26) { tray.scrollLeft = was - (n.x - a.x); return; }      // sideways it slides the line, but once it goes up, it is a person after all
      if (m.pointerType === 'mouse' && !slide && side > 8 && side > up * 1.6) { slide = used = true; return; }      // a mouse has no swipe of its own
      if (up < 10 || up < side * 0.6 && up < 26) return;
      if (people.some((q) => q.held)) return;
      stop(); used = true; const p = call(id, orb()); if (p) { p.out = true; refresh(); grab(p, m, b, true); }
    };
    b.addEventListener('pointermove', lift); b.addEventListener('pointerup', stop, { once: true }); b.addEventListener('pointercancel', stop, { once: true });
  });
  tray.append(b);
}

// ---- time, on a slider under the circle. Take the handle, or press anywhere on the line
const HANDLE = 78, course = () => Math.max(1, at('time').offsetWidth - HANDLE);      // how far the handle can go
{
  const hand = at('hand'), line_ = at('time'); let held = null;
  const along = (e) => STEP + (local(e).x - line_.offsetLeft - HANDLE / 2) / course() * (LONGEST - STEP);
  line_.addEventListener('pointerdown', (e) => {
    if (e.button || held) return; try { line_.setPointerCapture(e.pointerId); } catch {}
    held = { id: e.pointerId, off: hand.contains(e.target) ? sweep - along(e) : 0 }; hand.dataset.held = ''; at('tip').dataset.on = ''; coax = 0; hand.focus({ preventScroll: true, focusVisible: false }); slide(e);
  });
  const slide = (e) => { const to = along(e) + held.off, past = (to - clamp(to, STEP, LONGEST)) / (LONGEST - STEP) * course(); sweep = clamp(to, STEP, LONGEST); tug = Math.sign(past) * 14 * (1 - Math.exp(-Math.abs(past) / 70));      // past the end it gives a little, less and less
    if (snap(sweep) !== minutes) { navigator.vibrate?.(4); setTime(snap(sweep)); } wake(); };
  line_.addEventListener('pointermove', (e) => { if (held?.id === e.pointerId) slide(e); });
  const drop = (e) => { if (held?.id === e.pointerId) { held = null; tugged = 0; delete hand.dataset.held; delete at('tip').dataset.on; wake(); } };
  line_.addEventListener('pointerup', drop); line_.addEventListener('pointercancel', drop);
  hand.addEventListener('keydown', (e) => {
    const next = { ArrowRight: minutes + STEP, ArrowUp: minutes + STEP, ArrowLeft: minutes - STEP, ArrowDown: minutes - STEP, PageUp: minutes + 15, PageDown: minutes - 15, Home: STEP, End: LONGEST }[e.key];
    if (next !== undefined) { e.preventDefault(); setTime(snap(next)); sweep = minutes; wake(); }      // from the keyboard it is there at once
  });
  hand.follows = () => !held;
}
const show = (m) => { at('hand').querySelector('b').textContent = at('tip').firstChild.textContent = m; };
function setTime(m) {
  minutes = m; show(m); at('hand').ariaValueNow = m; at('hand').ariaValueText = spell(m);
  say(m <= 10 ? 'So, a text message.' : m <= 15 ? 'Fifteen minutes. Sure.' : m <= 30 ? `${m + 10}, with the small talk.` : m < 60 ? 'Giving back five minutes doesn’t count.' : m === 60 ? 'The default. Nobody chose this.' : m <= 90 ? 'Bring water.' : m < 120 ? 'This could have been a flight.' : 'Two hours. Is everyone all right?');
  refresh();
}

// ---- the two choices at the top, in a small menu that grows out of the button
const TIMES = { 1: 'Just once', 260: 'Every weekday', 52: 'Every week', 26: 'Every two weeks', 12: 'Every month' };
const picks = {
  often: { all: () => Object.entries(TIMES).sort((a, b) => b[0] - a[0]), now: () => String(often), set: (v) => { often = +v; refresh(); } },
  place: { all: () => Object.entries(places).map(([id, p]) => [id, p.name]), now: () => place, set: (next) => {
    const gone = people.filter((p) => !places[next].pay[p.job]); gone.forEach((p) => dismiss(p)); place = next; people.forEach(name);      // they leave first, while there still is a pay to count them with
    offer(); refresh(); wake(); say(gone.length ? `No CEO data for ${places[place].name}. They had to go.` : `Same meeting, ${places[place].name} pay.`);
  } },
};
const menu = at('menu'); let from = null;
const label = () => { at('often').textContent = TIMES[often]; at('place').textContent = places[place].name; };
const fold = (back) => { if (!from) return; from.ariaExpanded = 'false'; if (back) from.focus(); from = null; delete menu.dataset.up; };
for (const id of ['often', 'place']) at(id).onclick = () => {
  const b = at(id); if (from === b) return fold(); fold(); from = b; b.ariaExpanded = 'true'; menu.ariaLabel = id === 'often' ? 'How often' : 'Where';
  menu.replaceChildren(...picks[id].all().map(([v, text]) => { const o = make('button', { type: 'button', textContent: text }); o.setAttribute('role', 'menuitemradio'); o.ariaChecked = String(v === picks[id].now()); o.onclick = () => { fold(true); picks[id].set(v); label(); measure(); }; return o; }));
  const s = spot(b), w = 200, x = clamp(s.x - w / 2, 12, W - w - 12); menu.style.cssText = `width:${w}px;left:${x}px;top:${s.y - s.h / 2}px;transform-origin:${s.x - x}px 16px`; menu.dataset.up = '';
  (menu.querySelector('[aria-checked="true"]') ?? menu.firstChild).focus({ focusVisible: false });
};
menu.addEventListener('keydown', (e) => { const all = [...menu.children], i = all.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key]; if (to !== undefined) { e.preventDefault(); all[(to + all.length) % all.length].focus(); } if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); fold(true); } });
addEventListener('pointerdown', (e) => { if (from && !menu.contains(e.target) && !from.contains(e.target)) fold(); }, true);
const offer = () => { for (const b of at('tray').children) b.disabled = !places[place].pay[b.dataset.job]; };

const WIDE = 0.585;
// As large as the phone has room for. Every figure of the mono is as wide as the next, so counting them is enough
function fit(text) { at('cost').style.fontSize = Math.min((W - 56) / ([...text].reduce((all, c) => all + (c === ',' ? 0.4 : c === '$' ? 0.72 : WIDE), 0)), clamp(H * 0.078, 50, 68)) + 'px'; }

// ---- the number. It runs to its new value from wherever it is
// The price is a ticker. Every figure has its own reel: the new one comes up from below and pushes the old one out at the top.
// Places count from the right, so 987 turning into 1,002 grows a new place on the left. place: 0 is the ones, commas are '0,' and so on
let goal = 0; const reels = new Map();
function roll(reel, glyph) {
  if (reel.glyph === glyph) return; reel.glyph = glyph; const now = performance.now(), strip = reel.strip;
  if (now - reel.at < 70 && strip.children.length > 1) strip.lastChild.textContent = glyph;      // too fast to read anyway: the one still on its way changes its mind
  else { reel.at = now; strip.append(make('b', { textContent: glyph })); strip.style.setProperty('--up', strip.children.length - 1); }
  reel.el.toggleAttribute('data-gone', !glyph);
}
function settle(reel) {      // the ones that went by are thrown away
  if (!reel.glyph) { reel.el.remove(); reels.delete(reel.place); return; }
  const strip = reel.strip; strip.style.transition = 'none'; strip.replaceChildren(strip.lastChild); strip.style.setProperty('--up', 0); strip.offsetHeight; strip.style.transition = '';
}
function ticker(n) {
  const text = dollars(n).slice(1), box = at('figure'), want = new Map(); let digit = 0;
  for (let i = text.length - 1; i >= 0; i--) want.set(text[i] === ',' ? digit + ',' : String(digit++), text[i]);
  at('said').textContent = '$' + text;
  let right = null;
  for (const [place, glyph] of want) {
    let reel = reels.get(place);
    if (!reel) {
      const el = make('i', { className: glyph === ',' ? 'reel comma' : 'reel' }), strip = make('span'); strip.append(make('b')); el.append(strip); el.dataset.gone = ''; el.style.setProperty('--wait', Math.min(4, parseInt(place)) * 35 + 'ms');
      reel = { place, el, strip, glyph: '', at: 0 }; reels.set(place, reel); box.insertBefore(el, right); el.offsetHeight;
      strip.addEventListener('transitionend', (e) => { if (e.propertyName === 'transform' && e.target === strip) settle(reel); });
    }
    roll(reel, glyph); right = reel.el;
  }
  for (const [place, reel] of reels) if (!want.has(place)) roll(reel, '');
}
function refresh() {
  const here = seated(), cost = costOf(here); goal = cost;
  fit(dollars(cost)); ticker(cost);
  at('year').textContent = !here.length ? 'Free, for once' : often > 1 ? `${dollars(cost * often)} a year` : 'for one meeting';
  at('empty').toggleAttribute('data-on', !here.length); at('open').disabled = !here.length;
}

// ---- the movement. They are soft: they swell past their size and settle, bump each other and give way
const wobble = (p, to) => { p.vr = ((p.vr ?? 0) + (to - p.r) * 0.040) * 0.845; p.r = Math.max(1, p.r + p.vr); };
// What they sit on is soft. It dips under everyone, wobbles when someone lands or is pulled off, and sinks under a crowd
const cushion = { wobble: 0, v: 0, full: 0 }, bump = (p, by = 1) => { cushion.v += 0.0062 * by * clamp(p.r / 42, 0.5, 1.5); };
function settleIn(here) {
  for (const p of [...people, ...leaving]) {
    if (p.drop) continue; const sits = !p.quits && !p.held && !p.out && Math.hypot(p.x - cx, p.y - cy) < R - p.r * 0.5; if (sits !== !!p.sits) { p.sits = sits; bump(p, sits ? 1 : -0.7); if (sits && p.me) p.me.v.squash -= 0.02; }
    p.press ??= 0; p.vp = ((p.vp ?? 0) + ((sits ? 1 : 0) - p.press) * 0.022) * 0.87; p.press += p.vp;
  }
  cushion.v = (clamp(cushion.v, -0.0095, 0.0095) - cushion.wobble * 0.030) * 0.93; cushion.wobble = clamp(cushion.wobble + cushion.v, -0.035, 0.035); if (Math.abs(cushion.v) + Math.abs(cushion.wobble) < 0.0002) cushion.v = cushion.wobble = 0;      // ten people landing at once wobble it no more than two do
  cushion.full += (Math.min(1, here.reduce((all, p) => all + p.r * p.r, 0) / (R * R * 0.48)) - cushion.full) * 0.04;
}
function burst(p) {      // what is left of someone in the trash
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.08 + 0.84 * i / 6), fast = 2.2 + Math.random() * 2.4; leaving.push({ x: p.x, y: p.y - 26, vx: Math.cos(a) * fast, vy: Math.sin(a) * fast * 1.3, r: 3 + Math.random() * 5, fade: 1, ink: p.ink, drop: true }); }
}
function step() {
  const here = seated(), area = here.reduce((all, p) => all + rate(p), 0), k = Math.min(R * 0.0285, Math.sqrt(R * R * 0.48 / Math.max(1, area)));      // the area of a person is their pay, on one scale for everyone
  for (const p of people) {
    wobble(p, Math.max(13, Math.sqrt(rate(p)) * k) * (focus?.p === p && hot ? 0.62 : p.held ? 1.12 : 1));
    if (p.want) { p.x += (p.want.x - p.x) * 0.36; p.y += (p.want.y - p.y) * 0.36; }
    if (p.held || focus?.p === p) { p.vx = p.vy = 0; continue; }
    p.vx += (cx - p.x) * 0.0016; p.vy += (cy - p.y) * 0.0016; p.vx *= 0.95; p.vy *= 0.95; p.x += p.vx; p.y += p.vy;
  }
  for (let n = 0; n < 3; n++) {
    for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
      const a = people[i], b = people[j], dx = b.x - a.x || 0.01 * (i + 1), dy = b.y - a.y || 0.01, far = Math.hypot(dx, dy), over = (a.r + b.r) * 1.01 - far; if (over <= 0) continue;
      const push = over * 0.28, ma = a.held ? 0 : b.held ? 1 : b.r * b.r / (a.r * a.r + b.r * b.r), mb = b.held ? 0 : 1 - ma, ux = dx / far, uy = dy / far;
      a.x -= ux * push * ma; a.y -= uy * push * ma; b.x += ux * push * mb; b.y += uy * push * mb;
      a.vx -= ux * push * ma * 0.32; a.vy -= uy * push * ma * 0.32; b.vx += ux * push * mb * 0.32; b.vy += uy * push * mb * 0.32;
    }
    for (const p of people) {      // the rim holds whoever has sat down, gently
      if (p.held) continue; const dx = p.x - cx, dy = p.y - cy, far = Math.hypot(dx, dy), over = far + p.r * 1.06 + 7 - R; if (over > 0) { const by = Math.min(over, over * 0.10 + 0.05) / far; p.x -= dx * by; p.y -= dy * by; }
    }
  }
  settleIn(here);
  lit.on += ((focus?.mode === 'lift' ? 1 : 0) - lit.on) * 0.16;
  dim += (dimTo - dim) * 0.10; if (Math.abs(dimTo - dim) < 0.004) dim = dimTo;
  warm += ((hot ? 1 : 0) - warm) * 0.14;
  for (const p of leaving) {
    if (p.into) { p.x += (p.into.x - p.x) * 0.16; p.y += (p.into.y - p.y) * 0.16; p.r *= 0.92; if (p.r < 4) { p.fade = 0; if (!p.quiet) burst(p); } continue; }
    if (p.drop) { p.vy += 0.09; p.x += p.vx; p.y += p.vy; p.fade -= 0.016; p.r *= 0.985; continue; }
    const far = Math.hypot(p.x - cx, p.y - cy) || 1, fast = Math.hypot(p.vx, p.vy); if (fast < 7) { p.vx += (p.x - cx) / far * 0.5; p.vy += (p.y - cy) / far * 0.5; }
    p.x += p.vx; p.y += p.vy; p.fade -= 0.022; p.r *= 0.996;
  }
  for (let i = leaving.length; i--;) if (leaving[i].fade <= 0) { leaving[i].el?.remove(); leaving.splice(i, 1); }
  if (at('hand').follows()) { tugged = (tugged - tug * 0.05) * 0.80; tug += tugged; if (Math.abs(tug) + Math.abs(tugged) < 0.05) tug = tugged = 0; sweep += (minutes - sweep) * 0.10; if (Math.abs(minutes - sweep) < 0.2) sweep = minutes; }
}
// The color is the time: a short meeting is cool, a long one burns
const HEAT = [[5, '#35cfa0', '#c4f3c9'], [30, '#25bfd6', '#b4f2dc'], [45, '#2fa6f2', '#aeeef0'], [60, '#3d8bff', '#a9e4ff'], [90, '#8b6cff', '#f2b6ff'], [120, '#ff4d7d', '#ffb79c']].map(([m, ...c]) => [m, c.map(rgb)]);
const hue = (m) => { const i = Math.max(0, Math.min(HEAT.length - 2, HEAT.findIndex((h) => h[0] >= m) - 1)), [a, from] = HEAT[i], [b, to] = HEAT[i + 1], t = clamp((m - a) / (b - a), 0, 1); return from.map((c, n) => c.map((v, k) => v + (to[n][k] - v) * t)); };
let warm = 0, coax = 0, tug = 0, tugged = 0;      // tug: how far the handle is pulled past its end, tugged: its speed on the way back      // coax: when the handle gives a little pull by itself, once, to show that it moves
let deepest = '';
function draw() {
  const low = at('stage').offsetTop;
  for (const p of [...people, ...leaving]) { if (!p.el) continue; const d = p.r * 2, { style } = p.el; p.el.toggleAttribute('data-out', p.out || p.held && focus?.mode === 'bin'); if (p.quits) style.opacity = p.into ? clamp((p.r - 4) / 12, 0, 1) : p.fade; style.width = style.height = d + 'px'; style.transform = `translate(${p.x - p.r}px, ${p.y - p.r - low}px)`; }
  rouse();
  const t = coax ? (performance.now() - coax) / 1500 : 1, now = sweep - (t > 0 && t < 1 ? 5 * Math.sin(t * Math.PI) ** 2 : 0);
  const x = HANDLE / 2 + (now - STEP) / (LONGEST - STEP) * course() + tug, long = course() + HANDLE;
  at('hand').style.translate = x + 'px'; at('fill').style.transform = `scaleX(${x / long})`; at('tip').style.translate = clamp(x, 58, long - 58) + 'px';      // each on its own element, so a drag never restyles the page
  const tone_ = hue(sweep), deep = css(tone_[0]); if (deep !== deepest) { deepest = deep; for (const id of ['cost', 'time']) at(id).style.setProperty('--time', deep); }      // the price is written in a deep shade of the same color
  paint?.({ width: W, height: H, table: [cx, cy, R], dim, give: [cushion.wobble, cushion.full], list: lit.on < 0.01 ? 0 : lit.on, hue: tone_,
    people: [...leaving, ...people] });
}
let frame = 0, last = 0, rest = 0;
function wake() {
  rest = 0; if (frame) return;
  if (calm.matches) { frame = requestAnimationFrame(() => { frame = 0; for (let i = 0; i < 260; i++) step(); for (const p of leaving) p.el?.remove(); leaving.length = 0; draw(); }); return; }
  last = performance.now(); frame = requestAnimationFrame(tick);
}
function tick(now) {
  const n = clamp(Math.round((now - last) / 8.33), 1, 6); last = now;
  const was = people.map((p) => [p.x, p.y, p.r]); for (let i = 0; i < n; i++) step(); draw();
  const still = !(people.some((p) => p.want && Math.hypot(p.want.x - p.x, p.want.y - p.y) > 0.5)) && !(coax && now - coax < 1600) && !leaving.length && !cushion.v && people.every((p) => Math.abs(p.vp ?? 0) < 0.002) && dim === dimTo && !tug && Math.abs(lit.on - (focus?.mode === 'lift' ? 1 : 0)) < 0.01 && Math.abs(warm - (hot ? 1 : 0)) < 0.01 && Math.abs(minutes - sweep) < 0.02 && people.every((p, i) => was[i] && Math.abs(p.x - was[i][0]) + Math.abs(p.y - was[i][1]) + Math.abs(p.r - was[i][2]) < 0.05 * n);
  rest = still ? rest + 1 : 0; frame = rest > 12 ? 0 : requestAnimationFrame(tick);
}

function measure() {
  const phone = at('phone'), framed = getComputedStyle(phone).position === 'absolute'; scale = framed ? Math.min(1, (innerHeight - 40) / 898, (innerWidth - 24) / 426) : 1; phone.style.scale = framed ? scale : '';
  W = app.clientWidth; H = app.clientHeight; app.style.setProperty('--u', H / 100 + 'px'); fit(dollars(goal)); const stage = at('stage'), ox = cx, oy = cy, oR = R;
  cx = W / 2; cy = stage.offsetTop + stage.offsetHeight / 2; R = Math.max(70, Math.min(W - 52, stage.offsetHeight - 36) / 2);
  for (const p of people) if (!p.held) { p.x = cx + (p.x - ox) * R / oR; p.y = cy + (p.y - oy) * R / oR; }
  at('people').style.cssText = `width:0;height:0`; at('people').style.left = -stage.offsetLeft + 'px'; draw(); wake();
}

// ---- the invite
const notes = [
  (c) => `Looking forward to this one!\n\nFor reference, it costs ${c.cost} in pay${c.year ? `, or ${c.year} a year` : ''}. An agenda would be lovely.`,
  (c) => `${cap(c.who)}, ${c.time}, ${c.cost}.\n\n${c.year ? `That’s ${c.year} a year. ` : ''}I hear emails are still free.`,
  (c) => `Thank you for spending ${c.cost} of the company’s money without asking anyone.\n\n${c.year ? `At ${c.year} a year, I expect snacks.` : 'I expect snacks.'}`,
];
const words = (n = tone) => { const here = seated(), cost = costOf(here); return notes[n]({ cost: dollars(cost), year: often > 1 && dollars(cost * often), who: crowd(here.length), time: minutes === 60 ? 'one hour' : minutes === 120 ? 'two hours' : `${minutes} minutes` }); };
const voice = () => {      // which of the three notes shows, and where the switch is
  [...at('note').children].forEach((el, n) => { el.toggleAttribute('data-on', n === tone); el.ariaHidden = String(n !== tone); });
  const on = at('tone').querySelectorAll('label')[tone]; at('thumb').style.width = on.offsetWidth + 'px'; at('thumb').style.translate = on.offsetLeft + 'px';
};
const guests = () => {
  const here = seated(), few = here.slice(0, here.length > 7 ? 6 : 7), color = css(hue(minutes)[0]); for (const id of ['sheet', 'scrim']) at(id).style.setProperty('--time', color);
  at('guests').replaceChildren(...few.map((p) => { const el = make('span', { className: 'guest', }); actor(p.job, el, 20).guest = true; return el; }), ...(here.length > few.length ? [make('span', { className: 'more', textContent: `+${here.length - few.length}` })] : []));
};
const phone_ = !!navigator.share && matchMedia('(pointer: coarse)').matches, COPY = phone_ ? 'Share the note' : 'Copy the note';      // the button says what it does
const sheet = at('sheet'), write = () => {
  at('note').replaceChildren(...notes.map((_, n) => { const el = make('div'); el.append(...words(n).split('\n\n').map((text) => make('p', { textContent: text.replace(' I ', ' I\u00a0') }))); return el; })); voice(); at('done').textContent = 'I’m sure they’ll love it.'; at('attach').textContent = COPY; };
// The drawer is on a spring. It can be caught at any moment, on its way in or out, and it leaves your finger at the speed it had
const drawer = { y: 0, v: 0, to: 0, frame: 0, last: 0 }, tallest = () => sheet.offsetHeight + 20;      // y: how far down it is. 0 is open
const place_ = () => { const { y } = drawer; sheet.style.translate = `0 ${y.toFixed(2)}px`; at('scrim').style.opacity = clamp(1 - y / tallest(), 0, 1); };
function settle_(to, v = drawer.v) {
  drawer.to = to; drawer.v = v; cancelAnimationFrame(drawer.frame);
  if (calm.matches) { drawer.v = 0; if (!to) { drawer.y = 0; place_(); } setTimeout(rested, to ? 170 : 0); return; }
  drawer.last = performance.now(); drawer.frame = requestAnimationFrame(glide);
}
function glide(now) {
  const w = 2 * Math.PI / (drawer.to ? 0.30 : 0.38); let left = Math.min(0.1, (now - drawer.last) / 1000); drawer.last = now;      // no bounce: there is nothing below it to bounce on
  for (; left > 0; left -= 0.004) { const dt = Math.min(left, 0.004); drawer.v += (-w * w * (drawer.y - drawer.to) - 2 * w * drawer.v) * dt; drawer.y += drawer.v * dt; }
  if (drawer.to && drawer.y >= drawer.to - 1 || Math.abs(drawer.y - drawer.to) < 0.3 && Math.abs(drawer.v) < 8) { drawer.y = drawer.to; drawer.v = 0; place_(); rested(); return; }
  place_(); drawer.frame = requestAnimationFrame(glide);
}
function rested() { if (drawer.to) { delete sheet.dataset.shown; sheet.inert = true; } }
const lift_ = () => { sheet.inert = false; at('page').inert = true; sheet.dataset.up = sheet.dataset.shown = at('scrim').dataset.up = ''; };
at('open').onclick = () => { const fresh = !('shown' in sheet.dataset); guests(); lift_(); write(); sheet.scrollTop = 0; if (fresh) { drawer.y = tallest(); drawer.v = 0; place_(); } settle_(0); at('ask').focus({ preventScroll: true }); };
const shut = (v) => { if (!('up' in sheet.dataset)) return; delete sheet.dataset.up; delete at('scrim').dataset.up; at('page').inert = false; at('open').focus({ preventScroll: true, focusVisible: false }); settle_(tallest(), typeof v === 'number' ? v : drawer.v); };
at('scrim').onclick = () => shut(); addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
{      // Pull it down from anywhere to put it away. Upward it resists. Buttons still work: it only becomes a pull once you've moved
  let g = null, pulledAt = -1e4;
  sheet.addEventListener('pointerdown', (e) => {
    if (g || e.button) return; const moving = Math.abs(drawer.y - drawer.to) > 1; if (moving) cancelAnimationFrame(drawer.frame);
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, from: drawer.y, on: false, no: false, moving, most: 0, trail: [] };
  });
  sheet.addEventListener('pointermove', (e) => {
    if (g?.id !== e.pointerId || g.no) return; const dy = (e.clientY - g.y) / scale, dx = (e.clientX - g.x) / scale;
    if (!g.on) {
      if (Math.hypot(dx, dy) < (e.pointerType === 'mouse' ? 4 : 8)) return;
      if (!g.moving && (Math.abs(dx) > Math.abs(dy) || sheet.scrollTop > 0 || dy < 0 && sheet.scrollHeight > sheet.clientHeight + 1)) { g.no = true; return; }      // sideways, or reading further down: not a pull
      g.on = true; g.y = e.clientY; g.from = g.most = drawer.y; sheet.dataset.pulled = ''; getSelection().removeAllRanges(); try { sheet.setPointerCapture(e.pointerId); } catch {} return;
    }
    const y = g.from + dy; drawer.y = y > 0 ? y : y / (1.5 - y / 20); g.most = Math.max(g.most, y); g.trail = [...g.trail.filter((s) => e.timeStamp - s.t < 90), { t: e.timeStamp, y }]; place_();
  });
  const end = (e) => {
    if (g?.id !== e.pointerId) return; const { on, moving, most, trail } = g; g = null; delete sheet.dataset.pulled; if (!on) { if (moving) settle_(drawer.to); return; }
    pulledAt = performance.now(); const a = trail[0], b = trail.at(-1), v = b && b.t > a.t && e.timeStamp - b.t < 90 ? (b.y - a.y) / (b.t - a.t) : 0, { y } = drawer;      // v: in points a millisecond. A finger that stopped before it let go has none
    const away = e.type === 'pointerup' && y > 0 && v > -0.1 && most - y < 10 && (v > 0.4 || y + v * 99 > sheet.offsetHeight * 0.2);      // where it is heading counts, not where it was let go
    if (away) { if ('up' in sheet.dataset) shut(v * 1000); else settle_(tallest(), v * 1000); } else { lift_(); settle_(0, v * 1000); }
  };
  sheet.addEventListener('pointerup', end); sheet.addEventListener('pointercancel', end);
  sheet.addEventListener('click', (e) => { if (e.detail && performance.now() - pulledAt < 300) { e.preventDefault(); e.stopPropagation(); } }, true);
  sheet.addEventListener('selectstart', (e) => { if (g) e.preventDefault(); }); sheet.addEventListener('dragstart', (e) => e.preventDefault());
  sheet.addEventListener('touchmove', (e) => { if (g && !g.no && e.cancelable && (g.on || sheet.scrollTop <= 0 && (e.touches[0].clientY > g.y || sheet.scrollHeight <= sheet.clientHeight + 1))) e.preventDefault(); }, { passive: false });      // or the phone takes the pull for a scroll
}
document.querySelector('details').addEventListener('toggle', (e) => { if (e.target.open) sheet.scrollTo({ top: sheet.scrollHeight, behavior: calm.matches ? 'auto' : 'smooth' }); });
at('tone').onchange = (e) => { tone = +e.target.value; voice(); at('done').textContent = 'I’m sure they’ll love it.'; at('attach').textContent = COPY; };
at('attach').onclick = async () => {
  const text = words();
  if (phone_) {
    try { await navigator.share({ text }); at('done').textContent = 'Shared. No taking it back.'; return; } catch (e) { if (e.name === 'AbortError') { at('done').textContent = 'Lost your nerve? Understandable.'; return; } }
  }
  try { await navigator.clipboard.writeText(text); at('done').textContent = 'Copied. Paste it in the invite, if you dare.'; at('attach').textContent = 'Copy again'; }
  catch { getSelection().selectAllChildren(at('note').children[tone]); at('done').textContent = 'Your browser said no. It’s selected, so copy it yourself.'; }
};
at('nope').onclick = () => { shut(); say('Wise. See you all there, then.'); };
// A calendar file, made here on the device: tomorrow at ten, with the note in it
at('ics').onclick = () => {
  const two = (n) => String(n).padStart(2, '0'), stamp = (d) => `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}T${two(d.getHours())}${two(d.getMinutes())}00`, start = new Date(); start.setDate(start.getDate() + 1); start.setHours(10, 0, 0, 0);
  if (often === 260) while (start.getDay() % 6 === 0) start.setDate(start.getDate() + 1);      // not on a Saturday
  const every = { 260: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', 52: 'FREQ=WEEKLY', 26: 'FREQ=WEEKLY;INTERVAL=2', 12: 'FREQ=MONTHLY' }[often], safe = (s) => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), bytes = new TextEncoder();
  const fold = (line) => { const out = []; let part = ''; for (const c of line) { if (bytes.encode(part + c).length > 73) { out.push(part); part = ' '; } part += c; } return [...out, part].join('\r\n'); };
  const file = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Oscar Gonzalez//Meeting cost//EN', 'BEGIN:VEVENT', `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@meeting-cost`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(+start + minutes * 6e4))}`, every && `RRULE:${every}`, `SUMMARY:${safe(`The ${dollars(costOf(seated()))} meeting`)}`, `DESCRIPTION:${safe(words())}`, 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).map(fold).join('\r\n') + '\r\n';
  const url = URL.createObjectURL(new Blob([file], { type: 'text/calendar' })), a = make('a', { href: url, download: 'meeting.ics' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1e4);
  at('done').textContent = `Set for ${often === 260 ? 'the next weekday' : 'tomorrow'} at 10. Move it, but keep the note.`;
};
at('source').innerHTML = [
  `Pay is from the <a href="https://www.bls.gov/oes/" target="_blank" rel="noopener noreferrer">U.S. Bureau of Labor Statistics</a>, ${SOURCE.period}, over 2,080 working hours a year. Low, medium and high are the 25th, 50th and 75th percentile. Benefits, bonuses and stock are left out, so the real cost is higher.`,
  'Whatever you do here stays on your device, unless you share it.',
  `Retrieved ${SOURCE.retrieved}. BLS.gov cannot vouch for the data or analyses derived from these data after the data have been retrieved from BLS.gov.`,
].map((text) => `<p>${text}</p>`).join('');

// The ring around a control is for the keyboard only
addEventListener('keydown', (e) => { if (e.key === 'Tab' || e.key.startsWith('Arrow')) root.dataset.keys = ''; }, true); addEventListener('pointerdown', () => { delete root.dataset.keys; }, true);

offer(); label(); show(minutes); at('hand').ariaValueNow = minutes; at('hand').ariaValueText = spell(minutes);
say('Hold someone to remove them.'); measure(); { const watch = new ResizeObserver(measure); watch.observe(document.documentElement); watch.observe(at('stage')); } document.fonts.ready.then(measure);
['151252', '151255', '113021', '151252', '131082'].forEach((job, i) => { const come = () => { const p = call(job, { x: cx + (i - 2) * 46, y: H + 40 }); p.vx = 0; p.vy = -(H - cy) * 0.09; }; calm.matches ? come() : setTimeout(come, 220 + i * 110 - i * i * 6); });
if (!calm.matches) setTimeout(() => { if (!('held' in at('hand').dataset) && minutes === 60) { coax = performance.now(); wake(); } }, 2400);
