const BIG = @BIG@;
const SMALL = @SMALL@;
const PHOTOS = @PH@.map(([id, title, date]) => ({ id, title, date }));
const DARK_BAR = ['moon', 'b2', 'b5', 'b7', 'b8', 'b9'];
const WALLS = [['live', 'Your mood'], ['moon', 'The Moon'], ...PHOTOS.map((p) => [p.id, p.title]), ['b9', 'Black satin']];
const NAMES = { neura: 'Neura', files: 'Files', browser: 'Browser', news: 'News', mail: 'Mail', calendar: 'Calendar', photos: 'Photos', music: 'Music', notes: 'Notes', messages: 'Messages', terminal: 'Terminal', settings: 'Settings' };
const IDS = Object.keys(NAMES);
const GEO = { news: [190, 58, 1060, 708], neura: [170, 60, 1100, 706], photos: [84, 74, 900, 664], calendar: [1024, 74, 332, 368], music: [250, 96, 920, 640], files: [92, 96, 720, 480], browser: [180, 84, 980, 640], mail: [150, 96, 960, 600], notes: [76, 78, 660, 480], messages: [250, 72, 940, 700], terminal: [300, 440, 640, 330], settings: [610, 110, 740, 630] };
const LEAST = { news: [520, 400], neura: [560, 460], photos: [600, 420], calendar: [300, 368], music: [290, 250], files: [540, 300], browser: [520, 360], mail: [640, 360], notes: [480, 280], messages: [600, 420], terminal: [380, 220], settings: [500, 360] };
const GRIPS = { n: 'left: 14px; right: 14px; top: -6px; height: 10px; cursor: ns-resize', s: 'left: 14px; right: 14px; bottom: -6px; height: 11px; cursor: ns-resize', w: 'top: 14px; bottom: 14px; left: -6px; width: 11px; cursor: ew-resize', e: 'top: 14px; bottom: 14px; right: -6px; width: 11px; cursor: ew-resize', nw: 'left: -6px; top: -6px; width: 20px; height: 20px; cursor: nwse-resize', ne: 'right: -6px; top: -6px; width: 18px; height: 18px; cursor: nesw-resize', sw: 'left: -6px; bottom: -6px; width: 24px; height: 24px; cursor: nesw-resize', se: 'right: -6px; bottom: -6px; width: 24px; height: 24px; cursor: nwse-resize' };
const ALBUMS = { Library: PHOTOS.map((p) => p.id), Mountains: ['b4', 'b1', 'b6'], 'Dusk and night': ['b2', 'b5'], Valleys: ['b3', 'b2'], Textures: ['b7', 'b8'] };
const EVENTS = {
  '-19': [[10, 11, 'Garden plans', '#0f7a56']], '-15': [[9, 10, 'Plan the week', '#1f6fd0'], [18, 20, 'Concert with Leila', '#c23f28']], '-12': [[13, 14, 'Lunch with Marta', '#0f7a56']], '-8': [[9, 10, 'Plan the week', '#1f6fd0']], '-5': [[16, 17, 'Call to Arcadia', '#c23f28'], [19, 20, 'Dinner at home', '#0f7a56']], '-3': [[7, 11, 'The north ridge', '#0f7a56']],
  5: [[10, 12, 'The space elevator', '#1f6fd0']], 6: [[9, 10, 'Plan the week', '#1f6fd0']], 8: [[11, 12, 'Sensor check-up', '#c23f28'], [16, 17, 'Call to Arcadia', '#c23f28']], 13: [[9, 10, 'Plan the week', '#1f6fd0']], 17: [[18, 20, 'Clara’s birthday', '#c23f28']], 20: [[9, 10, 'Plan the week', '#1f6fd0'], [12, 13, 'Lunch with Bruno', '#0f7a56']], 27: [[8, 12, 'Same ridge, with Tomás', '#0f7a56']], 34: [[9, 10, 'Plan the week', '#1f6fd0']],
  '-1': [[9, 10, 'Plan the week', '#1f6fd0'], [11.5, 12.5, 'Sensor check-up', '#c23f28']],
  0: [[9.5, 10.5, 'Orbit garden review', '#1f6fd0'], [11, 12, 'Record a reply to Titan', '#c23f28'], [12.5, 13.5, 'Lunch with Tomás', '#0f7a56'], [15, 16.5, 'Write the letter to 2200', '#1f6fd0'], [17, 18, 'Run by the river', '#c23f28']],
  1: [[10, 11.5, 'Teach the robot to garden', '#0f7a56'], [12, 13, 'Lunch, Mercado Sul', '#c23f28']],
  2: [[9, 10, 'Pack for the elevator', '#1f6fd0']]
};
const MAILS = [
  { id: 1, from: 'Marta Ruiz', time: '09:02', subject: 'Before the review', body: 'Good morning from Titan,\n\nI walked through the orbit garden last night. The lemon trees like the lower gravity, and the only thing I would change is the path to the window.\n\nCan we decide on that today? My signal takes an hour and a quarter to reach you, so answer slowly.\n\nMarta', unread: false },
  { id: 2, from: 'Tomás Vidal', time: '08:40', subject: 'Photos from the ridge', body: 'These came out better than I expected. The light only lasted ten minutes.\n\nI know you could have watched it through my eyes, but I wanted to send you pictures. The old way.\n\nTomás', unread: true },
  { id: 3, from: 'Neura', time: 'Yesterday', subject: 'What I read, and what I keep', body: 'Everything I read stays inside your own body’s network. No person, company or government can ask for it, and neither can your other devices.\n\nYou can stop me at any moment from the Neura app. I will not ask why.', unread: false },
  { id: 4, from: 'Mercado Sul', time: 'Yesterday', subject: 'Your table is booked', body: 'Table for two, tomorrow at 12:30.\n\nReply to this message if your plans change.', unread: false }
];
const NOTES = [
  { id: 1, body: 'Orbit garden\n\nLemon trees yes, roses no.\nMove the path closer to the window.\nAsk Marta what the soil smells like.' },
  { id: 2, body: 'Packing\n\nWarm layer\nGood thermos\nThe paper book' },
  { id: 3, body: 'Letter to 2200\n\nTell them we still got rained on, and still liked it.' }
];
const REPLIES = ['Sounds good.', 'Perfect, thank you.', 'Let me check and I’ll tell you.'];
const PAGES = {
  tour: { tab: 'Night Ferry', title: 'Night Ferry plays in the dark', host: 'nightferry.example', src: 'b7', text: 'Eleven towns, small rooms, no implants needed. The band asks you to leave your sensors asleep and hear it the way people did a hundred years ago.' },
  walk: { tab: 'Ridge walk', title: 'The north ridge in one day', host: 'highpaths.example', src: 'b4', text: 'Start before sunrise. The snow came back to these mountains in 2098, and the path has been open every winter since. Take more water than you think you need.' },
  valley: { tab: 'Valley', title: 'A valley with no signal', host: 'slowmaps.example', src: 'b3', text: 'The last place on the continent where nothing can reach you. There are nine houses, one café and a very old bridge. Bookings are by letter.' }
};
const pad = (n) => String(n).padStart(2, '0');
const plainText = (t) => String(t).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const mmss = (s) => `${Math.floor(s / 60)}:${pad(s % 60)}`;
const hhmm = (h) => `${pad(Math.floor(h))}:${pad(Math.round((h % 1) * 60))}`;
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

class Component extends DCLogic {
  constructor(props) { super(props); this.state = this.fresh(props); }
  fresh(props) {
    const open = (props.open || 'photos,calendar,music').split(',').filter(Boolean);
    return {
      open, min: [], z: [...IDS.filter((i) => !open.includes(i)), ...open.slice().reverse()], pos: {}, size: {}, full: [], lang: 'en', theme: props.theme || 'light', wall: props.wall || 'b0', glass: true, wifi: true, focus: false, dock: 58, bright: 100, vol: 60,
      locked: !!props.locked, menu: null, query: '', album: 'Library', hero: 'b4', favs: ['b4', 'b5'], day: 0, track: 0, at: 93, queue: null, shelf: 'For now', record: null, singer: '', tune: '', playing: false, folder: 'Documents', page: 'start', tabs: [], mails: MAILS, mail: 1,
      notes: NOTES, note: 1, talk: '', talks: TALKS, who: 'Tomás Vidal', week: 4, syncOn: true, mended: [], draft: '', cmd: '', term: [['Neura 1.0. Type help to see what you can do.', '#aab6c2']]
    };
  }
  componentDidMount() {
    this.clock = setInterval(() => this.forceUpdate(), 15000);
    this.player = setInterval(() => { if (this.state.playing) this.setState((s) => (s.at + 1 >= TRACKS[s.track][3] ? this.hop(s, 1) : { at: s.at + 1 })); }, 1000);
  }
  componentWillUnmount() { clearInterval(this.clock); clearInterval(this.player); clearTimeout(this.replying); }
  top() { return this.state.z.filter((i) => this.state.open.includes(i) && !this.state.min.includes(i)).pop(); }
  front(id) { if (this.top() !== id) this.setState((s) => ({ z: [...s.z.filter((x) => x !== id), id] })); }
  grab(e) { const r = e.currentTarget.closest('[data-root]').getBoundingClientRect(); return { k: r.width / 1440 || 1, left: r.left, px: e.clientX, py: e.clientY }; }
  fill(id) { this.setState((s) => ({ full: s.full.includes(id) ? s.full.filter((i) => i !== id) : [...s.full, id], menu: null })); }
  half(id, side) { const w = (this.W - 36) / 2; this.setState((s) => ({ full: s.full.filter((i) => i !== id), menu: null, pos: { ...s.pos, [id]: [side ? 24 + w : 12, 46] }, size: { ...s.size, [id]: [Math.max(LEAST[id][0], w), this.room()] } })); }
  show(id, extra) { this.setState((s) => ({ open: s.open.includes(id) ? s.open : [...s.open, id], min: s.min.filter((x) => x !== id), z: [...s.z.filter((x) => x !== id), id], menu: null, query: '', ...extra })); }
  close(id) { this.setState((s) => ({ open: s.open.filter((x) => x !== id), min: s.min.filter((x) => x !== id), menu: null, playing: id === 'music' ? false : s.playing })); }
  // The next or previous song of whatever the person started playing: an album, or a whole list.
  hop(s, by) { const list = s.queue && s.queue.includes(s.track) ? s.queue : SHELF[albumOf(s.track)].list; return { track: list[(list.indexOf(s.track) + by + list.length) % list.length], at: 0 }; }
  hear(track, queue) { this.stopDream(); this.setState({ track, queue: queue || null, at: 0, playing: true }); }
  browse(where) { this.setState({ record: null, singer: '', tune: '', ...where }); if (this.shelfEl) this.shelfEl.scrollTop = 0; }
  hide(id) { this.setState((s) => ({ min: [...s.min.filter((x) => x !== id), id], menu: null })); }
  xy(id) { return this.state.pos[id] || GEO[id]; }
  win(id) {
    const s = this.state, [, , w, h] = GEO[id], [x, y] = this.xy(id);
    const open = s.open.includes(id), min = s.min.includes(id), on = open && !min;
    const step = s.dock + 14, dockX = 720 - (IDS.length * step - 14) / 2 + IDS.indexOf(id) * step + s.dock / 2;
    const away = min ? `translate(${dockX - (x + w / 2)}px, ${845 - (y + h / 2)}px) scale(.06)` : 'scale(.95)';
    const active = this.top() === id, full = s.full.includes(id);
    return {
      box: `position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px; z-index: ${10 + s.z.indexOf(id)}; visibility: ${on ? 'inherit' : 'hidden'}; transform: ${on ? 'none' : away}; transition: transform .28s cubic-bezier(.3,.7,.2,1), visibility 0s ${on ? '0s' : '.28s'}${this.drag ? '' : ', left .24s, top .24s, width .24s, height .24s'}`,
      skin: `width: 100%; height: 100%; box-sizing: border-box; display: flex; ${id === 'music' ? 'flex-direction: column; ' : ''}border-radius: 20px; overflow: hidden; background: var(--glass); backdrop-filter: blur(36px) saturate(1.5); -webkit-backdrop-filter: blur(36px) saturate(1.5); box-shadow: 0 0 0 1px var(--edge) inset, 0 0 0 0.5px rgba(10,24,44,0.35), 0 ${active ? 30 : 18}px ${active ? 70 : 40}px -12px rgba(10,24,44,${active ? 0.5 : 0.32}); opacity: ${on ? 1 : 0}; transition: opacity .2s`,
      front: () => this.front(id), close: () => this.close(id), min: () => this.hide(id),
      down: (e) => { if (e.button || e.target.closest('button, input, textarea')) return; this.drag = { ...this.grab(e), id, x, y }; e.currentTarget.setPointerCapture(e.pointerId); },
      move: (e) => { const d = this.drag; if (!d || d.id !== id || d.dir) return; if (full) { if (Math.hypot(e.clientX - d.px, e.clientY - d.py) < 8) return; const [fw] = this.normal(id); d.x = (d.px - d.left) / d.k - fw / 2; this.setState((q) => ({ full: q.full.filter((i) => i !== id) })); } const nx = Math.max(140 - w, Math.min(1300, d.x + (e.clientX - d.px) / d.k)), ny = Math.max(40, Math.min(790, d.y + (e.clientY - d.py) / d.k)); this.setState((q) => ({ pos: { ...q.pos, [id]: [nx, ny] } })); },
      up: () => { this.drag = null; },
      big: () => this.fill(id), big2: (e) => { if (!e.target.closest('button, input, textarea')) this.fill(id); }, bigLabel: full ? 'Back to its size' : 'Full size', bigIcon: full ? 'M7 7V4h9v9h-3M4 7h9v9H4Z' : 'M4.500 4.500h11v11h-11Z',
      grips: full ? [] : Object.keys(GRIPS).map((dir) => ({ box: `position: absolute; z-index: 5; touch-action: none; ${GRIPS[dir]}`, down: (e) => { if (e.button) return; this.drag = { ...this.grab(e), id, dir, x, y, w, h }; e.currentTarget.setPointerCapture(e.pointerId); } })),
      stretch: (e) => {
        const d = this.drag; if (!d || d.id !== id || !d.dir) return;
        const dx = (e.clientX - d.px) / d.k, dy = (e.clientY - d.py) / d.k, [lw, lh] = LEAST[id], has = (c) => d.dir.includes(c);
        const nw = Math.max(lw, d.w + (has('e') ? dx : has('w') ? -dx : 0)), top = has('n') ? Math.max(40, Math.min(d.y + d.h - lh, d.y + dy)) : d.y, nh = has('n') ? d.y + d.h - top : Math.max(lh, d.h + (has('s') ? dy : 0));
        this.setState((q) => ({ size: { ...q.size, [id]: [nw, nh] }, pos: { ...q.pos, [id]: [has('w') ? d.x + d.w - nw : d.x, top] } }));
      }
    };
  }
  // A whole month: a dot for each thing planned, or its name when the window is large enough
  monthOf(day, now) {
    const y = day.getFullYear(), m = day.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, many = new Date(y, m + 1, 0).getDate(), rows = Math.ceil((first + many) / 7), away = (d) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    const [w, h] = this.wh('calendar'), roomy = w > 620 && h > 440, fits = Math.max(1, Math.floor(((h - 150) / rows - 40) / 23)), go = (step) => () => this.setState({ day: away(new Date(y, m + step, step + now.getMonth() === m && y === now.getFullYear() ? now.getDate() : 1)) });
    return { month: true, oneDay: false, weekday: `${y}`, title: MONTHS[m], back: 'Previous month', on: 'Next month', prev: go(-1), next: go(1), week: (roomy ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S']).map((t) => ({ t })),
      days: Array.from({ length: rows * 7 }, (_, i) => { const d = new Date(y, m, i - first + 1), off = away(d), own = d.getMonth() === m, today = off === 0, plans = this.plansOn(d);
        return { n: d.getDate(), now: today ? 'date' : undefined, label: `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}${plans.length ? `, ${plans.length} planned` : ''}`, pick: () => this.setState({ day: off, calView: 'Day' }),
          box: `border: 0; padding: ${roomy ? '4px 5px' : '1px 0 0'}; min-width: 0; min-height: 0; overflow: hidden; border-radius: 11px; background: transparent; color: inherit; font: inherit; opacity: ${own ? 1 : 0.38}; display: flex; flex-direction: column; align-items: ${roomy ? 'stretch' : 'center'}; gap: ${roomy ? 4 : 1}px; cursor: pointer`,
          num: `flex: none; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-size: 15px; font-variant-numeric: tabular-nums; font-weight: ${today ? 700 : 400}; ${today ? 'background: #d8432f; color: #ffffff' : ''}`, row: roomy ? 'display: flex; flex-direction: column; gap: 3px; min-width: 0' : 'display: flex; gap: 3px; height: 5px',
          dots: plans.slice(0, roomy ? fits : 3).map(({ title, tint: c }) => ({ t: roomy ? title : '', box: roomy ? `display: block; padding: 2px 7px; border-radius: 6px; background: ${c}; color: #ffffff; font-size: 13px; line-height: 1.25; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis` : `width: 5px; height: 5px; border-radius: 50%; background: ${c}` })) }; }) };
  }
  // A breathing session: three seconds to settle, then whole rounds of the chosen rhythm
  breatheIn(kind, min) {
    this.breatheEnd(); const s = this.state, name = kind || s.rhythm, steps = RHYTHMS[name].steps, whole = steps.reduce((a, [, n]) => a + n, 0), total = Math.ceil((min || s.breathFor) * 60 / whole) * whole, from = Math.round(levelsAt(this.hour).bpm), drop = Math.round({ 1: 5, 3: 13, 5: 16 }[min || s.breathFor] * Math.max(0.35, Math.min(1.1, (from - 52) / 32))), start = performance.now() + 3200, at = () => (performance.now() - start) / 1000;
    Mind.breathe(() => { const t = at(); return t < 0 ? 0 : lungAt(steps, t).full; }); let seen = '';
    const step = () => { const t = at(); if (t >= total) return this.breatheOut(true); const l = t < 0 ? { name: 'in', left: Math.ceil(-t) } : lungAt(steps, t), key = `${t < 0}${l.name}${l.left}${Math.floor(t)}`; if (key === seen) return; seen = key; this.setState({ breathing: { ready: t < 0, name: l.name, left: l.left, t: Math.max(0, t), total, p: Math.max(0, Math.min(1, t / total)) ** 0.7, from, goal: from - drop, kind: name, min: min || s.breathFor } }); };
    this.setState({ rhythm: name, breathFor: min || s.breathFor, breathed: null }); step(); this.breathTimer = setInterval(step, 100);
  }
  breatheEnd() { clearInterval(this.breathTimer); Mind.breathe(null); }
  breatheOut(whole) {
    const b = this.state.breathing; this.breatheEnd(); if (!b) return; if (!whole && b.t < 40) { Mind.calm(0); this.setState({ breathing: null }); return; }
    const p = whole ? 1 : b.p, id = Date.now(), made = { id, at: id, min: whole ? b.min : Math.max(1, Math.round(b.t / 60)), kind: b.kind, from: b.from, to: Math.round(b.from - (b.from - b.goal) * p) }, day = dateOf(thisYear());
    this.setState((s) => ({ breathing: null, breathed: made, breaths: [...s.breaths, made], did: { day, list: [...new Set([...(s.did && s.did.day === day ? s.did.list : []), 'rest'])] } }));
  }
  // One reading of every sensor
  sensors() {
    const wide = (this.termEl ? this.termEl.clientWidth : 0) - 40 >= 592, now = thisYear(), names = this.state.reading ? readout(Mind.live, this.hour, wide) : ['Your sensors have gone to sleep.'];
    return [`212 sensors, ${this.state.reading ? '212 awake' : 'all asleep'}   ${dateOf(now)}  ${ampm(`${pad(now.getHours())}:${pad(now.getMinutes())}`).replace('\u00a0', `:${pad(now.getSeconds())} `)}`, '', ...names];
  }
  // Keeps the reading moving for as long as it is on screen
  liveOn(el) {
    clearInterval(this.liveTimer); if (!el) return; const draw = () => { if (!document.hidden) el.textContent = this.sensors().join('\n'); }; draw(); if (this.termEl) this.termEl.scrollTop = this.termEl.scrollHeight; this.liveTimer = setInterval(draw, 200);
  }
  liveOff() { if (this.state.live) { const last = this.sensors(); this.setState((s) => ({ live: false, term: [...s.term, ...last.map((x) => [x, '#aab6c2'])].slice(-60) })); } }
  // The next or the previous photo, going round at the ends
  leaf(ids, id, step) {
    const at = (n) => ids[(ids.indexOf(id) + n + ids.length) % ids.length]; this.setState({ hero: at(step) }); new Image().src = BIG[at(step * 2)];
  }
  // While the mouse rests, only the photo stays
  stirPhotos() {
    this.photoEl?.classList.remove('quiet'); clearTimeout(this.photoRest); this.photoRest = setTimeout(() => this.photoEl?.classList.add('quiet'), 2200);
  }
  lock() { this.setState({ locked: true, menu: null, query: '' }); setTimeout(() => this.lockEl && this.lockEl.focus({ preventScroll: true }), 60); }
  restart() { if (this.props.restart) this.props.restart(); this.setState({ menu: null, playing: false }); setTimeout(() => this.setState({ locked: true }), 460); }
  unlock(id) { if (this.lockEl) this.lockEl.blur(); this.setState({ locked: false }); if (id) this.show(id, id === 'calendar' ? { day: this.next.day } : {}); }
  plansOn(d) {
    const s = this.state, key = dateOf(d), day0 = (t) => { const [y, m, x] = t.split('/').map(Number); return Date.UTC(y, m - 1, x) / 864e5; }, off = Math.round(day0(key) - day0(s.since));
    const given = (EVENTS[off] || []).map(([from, to, title, tint], i) => ({ id: `s${off}_${i}`, date: key, from, to, title, tint })).filter((e) => !s.gone[`plans/${e.id}`] && !s.plans.some((p) => p.id === e.id));
    return [...given, ...s.plans.filter((p) => p.date === key)].sort((a, b) => a.from - b.from || b.to - a.to);
  }
  upNext(hr) {
    for (let day = 0; day < 40; day++) { const d = thisYear(); d.setDate(d.getDate() + day); const e = this.plansOn(d).find((x) => day || x.to > hr); if (e) return { day, title: e.title, color: e.tint, when: day > 1 ? `${DAYS[d.getDay()]} ${d.getDate()}, ${hhmm(e.from)} to ${hhmm(e.to)}` : day ? `Tomorrow, ${hhmm(e.from)} to ${hhmm(e.to)}` : e.from <= hr ? `Now, until ${hhmm(e.to)}` : `Next, ${hhmm(e.from)} to ${hhmm(e.to)}` }; }
    return { day: 0, title: 'Nothing planned', color: '#8b98a6', when: 'The day is yours' };
  }
  // The form for a new event, or for changing one
  draftPlan(day, from, to) { this.setState({ sketch: null, plan: { id: '', day, from, to: Math.min(24, to || from + 1), title: '', tint: '#1f6fd0' } }); }
  keepPlan() {
    const p = this.state.plan; if (!p) return; const d = thisYear(); d.setDate(d.getDate() + p.day); const item = { id: p.id || `p${Date.now()}`, date: dateOf(d), from: p.from, to: Math.max(p.from + 0.25, p.to), title: p.title.trim() || 'New event', tint: p.tint, at: Date.now() };
    this.setState((s) => ({ plan: null, day: p.day, plans: [...s.plans.filter((x) => x.id !== item.id), item] }));
  }
  dropPlan(id) { this.setState((s) => ({ plan: null, plans: s.plans.filter((x) => x.id !== id), gone: { ...s.gone, [`plans/${id}`]: Date.now() } })); }
  files() {
    const s = this.state;
    return {
      Documents: s.notes.map((n) => ({ name: `${n.body.split('\n')[0] || 'Untitled'}.txt`, date: '2127/12/22', size: `${Math.max(1, Math.ceil(n.body.length / 100))} KB`, open: () => this.show('notes', { note: n.id }) })),
      Pictures: PHOTOS.map((p) => ({ name: `${p.title}.jpg`, date: p.date.slice(0, 10), size: '4 MB', src: SMALL[p.id], open: () => this.show('photos', { album: 'Library', hero: p.id }) })),
      Music: TRACKS.map((t, n) => ({ name: `${t[0]}.flac`, date: '2127/12/21', size: '31 MB', src: cover(t[2]), open: () => { this.show('music'); this.hear(n); } }))
    };
  }
  exec(line) {
    let [c, ...rest] = line.trim().split(/\s+/), arg = rest.join(' ').toLowerCase(); const out = (t) => t.split('\n').map((x) => [x, '#e6ebf0']);
    if (tongue) { c = tongue.orders[plainText(c)] || c; if (c !== 'play') arg = tongue.how[plainText(arg)] || arg; }
    const id = IDS.find((i) => i === arg || plainText(T(NAMES[i])) === plainText(arg));
    if (c === 'help') return out('open <app>       open an app, such as open music\nclose <app>      close it\nlock             lock the screen\nrestart          start up again\ntheme dark       or theme light\nwall <1 to 11>   change the wallpaper\nls               list your documents\nplay, pause      control the music, or play <song>\nabout            about Neura\nsensors          what your 212 sensors read, live\ndate, echo, clear');
    if (c === 'open' || c === 'close') { if (!id) return out(`No app called ${arg || 'that'}. Apps: ${IDS.join(', ')}`); setTimeout(() => (c === 'open' ? this.show(id) : this.close(id)), 0); return out(`${c === 'open' ? 'Opened' : 'Closed'} ${NAMES[id]}`); }
    if (c === 'theme') { if (!['dark', 'light'].includes(arg)) return out('Use theme dark or theme light'); this.setState({ theme: arg }); return out(`Theme is now ${arg}`); }
    if (c === 'wall') { const w = WALLS[Number(arg) - 1]; if (!w) return out('Use a number from 1 to 11'); this.setState({ wall: w[0] }); return out(`Wallpaper: ${w[1]}`); }
    if (c === 'lock') { setTimeout(() => this.lock(), 0); return out('Locked'); }
    if (c === 'restart') { this.restart(); return out('Restarting'); }
    if (c === 'ls') return out(this.files().Documents.map((f) => f.name).join('\n'));
    if (c === 'about') { this.setState({ about: true, said: '', aboutMore: false }); return out('Neura 1.0. Made in 2127, imagined in 2026.'); }
    if (c === 'play' && arg) { const i = TRACKS.findIndex((t) => plainText(t[0]).includes(plainText(arg))); if (i < 0) return out(`No song called ${arg}`); this.hear(i); return out(`Playing ${TRACKS[i][0]}`); }
    if (c === 'play' || c === 'pause') { this.setState({ playing: c === 'play' }); return out(c === 'play' ? `Playing ${TRACKS[this.state.track][0]}` : 'Paused'); }
    if (c === 'date') { const d = new Date(); return out(`${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`); }
    if (c === 'echo') return out(rest.join(' '));
    if (c === 'sensors') { if (!this.state.reading) return out('212 sensors, all asleep. Neura isn’t reading you.\nPress “Paused” in Neura to wake them.'); if (arg === 'once') return out(this.sensors().join('\n')); setTimeout(() => this.setState({ live: true }), 0); return []; }
    return out(`${c}: command not found. Type help.`);
  }
  renderVals() {
    const s = this.state, set = (o) => () => this.setState(o), now = new Date();
    const w = {}, dk = {}, topId = this.top();
    IDS.forEach((id) => {
      w[id] = this.win(id);
      const open = s.open.includes(id), min = s.min.includes(id);
      dk[id] = { dot: open ? 'var(--ink)' : 'transparent', show: () => this.show(id), go: () => (open && !min && topId === id ? this.hide(id) : this.show(id)) };
    });
    const item = (label, on, pick, n = '') => ({ label, n, on, pick, bg: on ? 'var(--sel)' : 'transparent', fw: on ? 600 : 400 });
    const sw = (label, on, flip) => ({ label, on, flip, bg: on ? 'var(--acc)' : 'var(--line)', fg: on ? '#ffffff' : 'var(--ink)', x: on ? '21px' : '3px' });
    // photos
    const albums = { ...ALBUMS, Favourites: s.favs }, ids = albums[s.album], heroId = ids.includes(s.hero) ? s.hero : ids[0], hp = PHOTOS.find((p) => p.id === heroId) || PHOTOS[0], fav = s.favs.includes(hp.id);
    // calendar
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + s.day), hr = now.getHours() + now.getMinutes() / 60;
    // search
    const all = this.files(), q = s.query.trim().toLowerCase();
    const pool = [...IDS.map((id) => ({ label: NAMES[id], kind: 'App', run: () => this.show(id) })), ...all.Documents.map((f) => ({ label: f.name, kind: 'Document', run: f.open })), ...PHOTOS.map((p, n) => ({ label: p.title, kind: 'Photo', run: all.Pictures[n].open })), ...TRACKS.map((t, n) => ({ label: t[0], kind: 'Song', run: all.Music[n].open })), ...SHELF.map((a, n) => ({ label: a.title, kind: 'Album', run: () => { this.browse({ record: n }); this.show('music'); } })), ...SINGERS.map((n) => ({ label: n, kind: 'Artist', run: () => { this.browse({ singer: n }); this.show('music'); } })), { label: s.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode', kind: 'Action', run: set({ theme: s.theme === 'dark' ? 'light' : 'dark', menu: null, query: '' }) }, { label: 'About Neura', kind: 'Action', run: set({ about: true, menu: null, query: '', said: '', aboutMore: false }) }, { label: s.wshow ? 'Hide widgets' : 'Show widgets', kind: 'Action', run: set({ wshow: !s.wshow, wedit: false, menu: null, query: '' }) }, { label: 'Lock screen', kind: 'Action', run: () => this.lock() }, { label: 'Restart', kind: 'Action', run: () => this.restart() }];
    const foundNow = (q ? pool.filter((h) => plainText(T(h.label)).includes(plainText(q))) : ['Photos', 'Music', 'Mail', 'Settings'].map((n) => pool.find((h) => h.label === n))).slice(0, 7);
    // While a menu fades out it keeps showing what it had, so nothing jumps.
    if (s.menu === 'search' || !this.found) { this.found = foundNow; this.asked = s.query; }
    const hits = this.found;
    // menus
    const app = T(topId ? NAMES[topId] : 'Desktop');
    const flip = (k) => ({ on: s.menu === k, bg: s.menu === k ? 'rgba(127,145,165,0.35)' : 'transparent', flip: () => { this.setState((o) => ({ menu: o.menu === k ? null : k, query: '' })); if (k === 'search') setTimeout(() => this.field && this.state.menu === 'search' && this.field.focus({ preventScroll: true }), 30); } });
    const shown = s.open.filter((i) => !s.min.includes(i));
    const items = {
      home: [{ label: 'About Neura', run: set({ about: true, menu: null, said: '', aboutMore: false }) }, { label: 'Lock screen', run: () => this.lock() }, ...(this.props.restart ? [{ label: 'Restart', run: () => this.restart() }] : []), { label: 'Settings', run: () => this.show('settings') }],
      app: topId ? [{ label: s.full.includes(topId) ? 'Back to its size' : 'Full size', run: () => this.fill(topId) }, { label: 'Left half', run: () => this.half(topId, 0) }, { label: 'Right half', run: () => this.half(topId, 1) }, { label: `Minimise ${app}`, run: () => this.hide(topId) }, { label: `Close ${app}`, run: () => this.close(topId) }] : [{ label: 'Open Files', run: () => this.show('files') }],
      view: [{ label: s.theme === 'dark' ? 'Light mode' : 'Dark mode', run: set({ theme: s.theme === 'dark' ? 'light' : 'dark', menu: null }) }, { label: 'Change wallpaper', run: () => this.show('settings') }, { label: s.dockHide ? 'Keep the dock in view' : 'Hide the dock by itself', run: () => this.setState((o) => ({ dockHide: !o.dockHide, dockUp: true, menu: null })) }, { label: s.wshow ? 'Hide widgets' : 'Show widgets', run: set({ wshow: !s.wshow, wedit: false, menu: null }) }, { label: s.wedit ? 'Finish editing widgets' : 'Edit widgets', run: () => this.setState((o) => ({ wedit: !o.wedit, wshow: true, menu: null, min: o.wedit ? o.min : [...o.open] })) }, { label: s.glass ? 'Solid windows' : 'See-through windows', run: set({ glass: !s.glass, menu: null }) }],
      window: [...s.open.map((i) => ({ label: s.min.includes(i) ? `${NAMES[i]} (minimised)` : NAMES[i], run: () => this.show(i) })), { label: 'Show the desktop', run: set({ min: [...s.open], menu: null }) }]
    };
    if (items[s.menu]) this.lastList = s.menu;
    const list = this.lastList || 'app', listOpen = !!items[s.menu];
    // Menus grow out of the button they belong to, and leave a little faster than they arrive.
    const pop = (on, origin, slide) => `transform-origin: ${origin}; opacity: ${on ? 1 : 0}; visibility: ${on ? 'inherit' : 'hidden'}; transform: ${on ? 'none' : 'translateY(-10px) scale(.94)'}; transition: ${on ? `opacity .14s ease-out, transform .24s cubic-bezier(.2,.9,.25,1.12), visibility 0s${slide ? ', left .2s cubic-bezier(.3,.7,.2,1)' : ''}` : 'opacity .12s ease-in, transform .12s ease-in, visibility 0s .12s'}`;
    const slide = listOpen && this.listWasOpen; this.listWasOpen = listOpen;
    const mail = s.mails.find((m) => m.id === s.mail) || s.mails[0], note = s.notes.find((n) => n.id === s.note) || s.notes[0] || { id: 0, body: '' };
    const t = TRACKS[s.track], page = PAGES[s.page];
    const next = this.next = this.upNext(hr), unread = s.mails.filter((m) => m.unread).length, still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {
      lockNow: () => this.lock(),
      deskBox: `position: absolute; inset: 0; visibility: ${s.locked ? 'hidden' : 'inherit'}; transform: ${s.locked && !still ? 'scale(1.05)' : 'none'}; transition: transform .5s cubic-bezier(.2,.8,.2,1), visibility 0s ${s.locked ? '.35s' : '0s'}`,
      lock: {
        box: `position: absolute; inset: 0; z-index: 1500; overflow: hidden; color: ${DARK_BAR.includes(s.wall) ? '#ffffff' : '#16222f'}; opacity: ${s.locked ? 1 : 0}; visibility: ${s.locked ? 'inherit' : 'hidden'}; transition: opacity .35s, visibility 0s ${s.locked ? '0s' : '.35s'}`,
        lift: `transform: ${s.locked ? 'none' : 'translateY(-60px)'}; transition: transform .4s cubic-bezier(.3,.7,.2,1)`,
        ref: (el) => { const first = el && !this.lockEl; this.lockEl = el; if (first && s.locked) el.focus({ preventScroll: true }); }, open: () => this.unlock(), key: (e) => { if (['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key) || e.metaKey || e.ctrlKey) return; e.preventDefault(); this.unlock(); },
        day: `${DAYS[now.getDay()]} ${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())}`,
        event: next.title, when: next.when, color: next.color, cal: () => this.unlock('calendar'),
        hasMail: unread > 0 && !s.focus, unread: `${unread} unread ${unread === 1 ? 'message' : 'messages'}`, mail: () => this.unlock('mail')
      },
      w, dk, cls: `${s.theme === 'dark' ? 'dk' : 'lt'}${s.glass ? '' : ' so'}`, wallSrc: BIG[s.wall], barInk: DARK_BAR.includes(s.wall) ? '#ffffff' : '#16222f', dim: ((100 - s.bright) / 100) * 0.8,
      date: `${DAYS[now.getDay()].slice(0, 3)} ${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())}`, time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
      appName: app, mb: { home: flip('home'), app: flip('app'), view: flip('view'), window: flip('window'), quick: flip('quick'), search: flip('search') },
      menuOpen: !!s.menu, closeMenu: set({ menu: null, query: '' }), pop: { list: pop(listOpen, '24px 0', slide), quick: pop(s.menu === 'quick', '196px 0'), search: pop(s.menu === 'search', '50% 0') }, menuItems: items[list], menuX: `${{ home: 12, app: 44, view: 44 + app.length * 8 + 30, window: 44 + app.length * 8 + (tongue ? 76 : 90) }[list]}px`,
      shownQuery: s.menu === 'search' ? s.query : this.asked, escape: (e) => { if (e.key === 'Escape' && (s.picked.length || s.fpick.length)) this.setState({ picked: [], fpick: [] }); if (e.key === 'Escape' && s.menu) this.setState({ menu: null, query: '' }); }, typeQuery: (e) => this.setState({ query: e.target.value }), hits, noHits: hits.length === 0, firstHit: (e) => { e.preventDefault(); if (hits[0]) hits[0].run(); }, focusMe: (el) => { this.field = el; },
      wifiSw: sw('Wi-Fi', s.wifi, set({ wifi: !s.wifi })), focusSw: sw('Focus', s.focus, set({ focus: !s.focus })), darkSw: sw('Dark mode', s.theme === 'dark', set({ theme: s.theme === 'dark' ? 'light' : 'dark' })), glassSw: sw('See-through', s.glass, set({ glass: !s.glass })),
      bright: s.bright, vol: s.vol, setBright: (e) => this.setState({ bright: Number(e.target.value) }), setVol: (e) => this.setState({ vol: Number(e.target.value) }),
      dockSize: s.dock, dockPx: `${s.dock}px`, setDock: (e) => this.setState({ dock: Number(e.target.value) }), reset: () => { const f = this.fresh(this.props), mine = Object.fromEntries(['breaths', 'notes', 'note', 'plans', 'gone', 'since', 'talks', 'talkAt', 'mended', 'mails', 'mail', 'favs', 'did', 'made', 'forgot', 'pact'].map((k) => [k, this.state[k]])); this.setState({ ...f, ...mine, locked: false }); },
      langs: [['en', 'English'], ['es', 'Español (Latinoamérica)']].map(([id, label]) => ({ label, on: s.lang === id, bg: s.lang === id ? 'var(--seg)' : 'transparent', fw: s.lang === id ? 600 : 400, pick: set({ lang: id }) })),
      modes: ['light', 'dark'].map((m) => ({ label: m === 'light' ? 'Light' : 'Dark', on: s.theme === m, bg: s.theme === m ? 'var(--seg)' : 'transparent', fw: s.theme === m ? 600 : 400, pick: set({ theme: m }) })),
      walls: WALLS.map(([id, title]) => ({ mood: id === 'live', pic: id !== 'live' || !Mind.works, title, src: SMALL[id], on: s.wall === id, ring: s.wall === id ? '0 0 0 2px var(--panel), 0 0 0 5px var(--acc)' : 'none', pick: set({ wall: id }) })),
      photoTabs: ['Library', 'Favourites', 'Mountains', 'Dusk and night', 'Valleys', 'Textures'].map((a) => item(a, s.album === a, set({ album: a }), albums[a].length)),
      photoTitle: s.album, ph: ((side) => ({ side, shut: !side, flip: set({ photoSide: !side }), left: side && this.wh('photos')[0] > 700 ? 246 : 20, arrow: side ? 238 : 12, many: ids.length > 1,
        prev: () => this.leaf(ids, heroId, -1), next: () => this.leaf(ids, heroId, 1), keys: (e) => { this.stirPhotos(); const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (step && ids.length > 1) { e.preventDefault(); this.leaf(ids, heroId, step); } },
        room: (this.photoRoom ||= (el) => { this.photoEl = el; if (el) this.stirPhotos(); else clearTimeout(this.photoRest); }), stir: (this.photoStir ||= () => this.stirPhotos()), calm: (this.photoCalm ||= () => { clearTimeout(this.photoRest); this.photoRest = setTimeout(() => this.photoEl?.classList.add('quiet'), 500); }) }))(s.photoSide === null ? this.wh('photos')[0] > 700 : s.photoSide), hasPhotos: ids.length > 0, noPhotos: ids.length === 0,
      hero: { src: BIG[hp.id], title: hp.title, date: hp.date, fav, heart: fav ? 'currentColor' : 'none', toggle: set({ favs: fav ? s.favs.filter((f) => f !== hp.id) : [...s.favs, hp.id] }), wall: set({ wall: hp.id }), wallLabel: s.wall === hp.id ? 'Is your wallpaper' : 'Use as wallpaper' },
      thumbs: ids.map((i) => ({ on: i === heroId, ring: i === heroId ? '0 0 0 3px #ffffff' : 'none', title: PHOTOS.find((p) => p.id === i).title, src: SMALL[i], pick: set({ hero: i }) })),
      cal: {
        weekday: s.day === 0 ? 'Today' : s.day === 1 ? 'Tomorrow' : DAYS[day.getDay()], title: `${day.getDate()} ${MONTHS[day.getMonth()]}`, prev: set({ day: s.day - 1 }), next: set({ day: s.day + 1 }), back: 'Previous day', on: 'Next day', month: false, oneDay: true, week: [], days: [], ...(s.calView === 'Month' ? this.monthOf(day, now) : {}),
        views: ['Day', 'Month'].map((v) => ({ label: v, on: s.calView === v, bg: s.calView === v ? 'var(--seg)' : 'transparent', fw: s.calView === v ? 600 : 400, pick: set({ calView: v }) })),
        add: () => this.draftPlan(s.day, s.day === 0 ? Math.min(22, Math.ceil(hr)) : 9), editing: !!s.plan, looking: !s.plan,
        page: (this.calRef ||= (el) => { this.calEl = el; if (el) el.scrollTop = Math.max(0, Math.min(8, new Date().getHours() - 2) * 46); }),
        hours: Array.from({ length: 24 }, (_, i) => ({ t: i ? `${(i + 11) % 12 + 1} ${i < 12 ? 'AM' : 'PM'}` : '', top: `${i * 46}px` })),
        ...(() => { // events that overlap stand side by side
          const list = s.calView === 'Month' ? [] : this.plansOn(day), placed = []; let group = [], end = -1; const close = () => { const wide = Math.max(1, ...group.map((g) => g.lane + 1)); group.forEach((g) => { g.wide = wide; }); placed.push(...group); group = []; };
          for (const e of list) { if (e.from >= end) { close(); end = -1; } let lane = 0; while (group.some((g) => g.lane === lane && g.e.to > e.from)) lane++; group.push({ e, lane }); end = Math.max(end, e.to); } close();
          return { events: placed.map(({ e, lane, wide }) => { const tall = Math.max(22, (e.to - e.from) * 46 - 2), dark = e.tint === '#f2b84b'; return { title: e.title, time: `${hhmm(e.from)} to ${hhmm(e.to)}`, short: tall < 40 ? 'none' : 'block', open: () => this.setState({ plan: { ...e, day: s.day } }), box: `position: absolute; border: 0; margin: 0; left: calc(52px + (100% - 52px) * ${lane / wide}); width: calc((100% - 52px) / ${wide} - ${lane < wide - 1 ? 3 : 0}px); top: ${e.from * 46 + 1}px; height: ${tall}px; box-sizing: border-box; padding: ${tall < 40 ? '2px 10px' : '5px 11px'}; border-radius: 9px; background: ${e.tint}; color: ${dark ? '#241a06' : '#ffffff'}; font: inherit; text-align: left; line-height: 1.22; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-start; cursor: pointer` }; }) };
        })(),
        ghost: !!s.sketch, ghostText: s.sketch ? `${hhmm(s.sketch.a)} to ${hhmm(s.sketch.b)}` : '', ghostBox: s.sketch ? `position: absolute; left: 52px; right: 0; top: ${s.sketch.a * 46 + 1}px; height: ${(s.sketch.b - s.sketch.a) * 46 - 2}px; box-sizing: border-box; padding: 4px 11px; border-radius: 9px; background: var(--sel); box-shadow: 0 0 0 1.5px var(--acc) inset; font-size: 13px; pointer-events: none` : '',
        down: (e) => { if (e.button || e.target.closest('button')) return; const b = e.currentTarget.getBoundingClientRect(), k = b.height / (24 * 46), h = (y) => Math.max(0, Math.min(24, (y - b.top) / k / 46)), a = Math.floor(h(e.clientY) * 2) / 2; this.pull = { h, a, touch: e.pointerType === 'touch', y: e.clientY }; if (!this.pull.touch) { e.currentTarget.setPointerCapture(e.pointerId); this.setState({ sketch: { a, b: Math.min(24, a + 1) } }); } },
        move: (e) => { const p = this.pull; if (!p || p.touch) return; const x = p.h(e.clientY); if (Math.abs(e.clientY - p.y) < 6 && !p.moved) return; p.moved = true; const lo = Math.min(p.a, Math.floor(x * 4) / 4), hi = Math.max(p.a + 0.25, Math.ceil(x * 4) / 4); this.setState({ sketch: { a: lo, b: hi } }); },
        up: (e) => { const p = this.pull; this.pull = null; if (!p) return; if (p.touch) { if (Math.abs(e.clientY - p.y) < 8) this.draftPlan(s.day, p.a, p.a + 1); return; } const k = this.state.sketch; if (k) this.draftPlan(s.day, k.a, k.b); }, quit: () => { this.pull = null; this.setState({ sketch: null }); },
        form: (() => { const p = s.plan || { id: '', day: 0, from: 9, to: 10, title: '', tint: '' }, d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + p.day), put = (x) => this.setState((q) => ({ plan: { ...q.plan, ...x } })), quarter = (a, b) => Array.from({ length: Math.round((b - a) * 4) + 1 }, (_, i) => ({ v: a + i / 4, t: hhmm(a + i / 4 === 24 ? 0 : a + i / 4) }));
          return { head: p.id ? 'Change event' : 'New event', title: p.title, name: (e) => put({ title: e.target.value }), date: `${DAYS[d.getDay()].slice(0, 3)} ${dateOf(d)}`, before: () => put({ day: p.day - 1 }), after: () => put({ day: p.day + 1 }), from: p.from, to: p.to, froms: quarter(0, 23.75), tos: quarter(p.from + 0.25, 24), setFrom: (e) => { const a = Number(e.target.value); put({ from: a, to: Math.min(24, a + p.to - p.from) }); }, setTo: (e) => put({ to: Number(e.target.value) }),
            tints: [['#1f6fd0', 'Blue'], ['#c23f28', 'Red'], ['#0f7a56', 'Green'], ['#f2b84b', 'Yellow'], ['#6a4fc4', 'Violet']].map(([c, label]) => ({ label, on: p.tint === c, pick: () => put({ tint: c }), box: `border: 0; padding: 0; width: 28px; height: 28px; border-radius: 50%; background: ${c}; box-shadow: ${p.tint === c ? '0 0 0 2.5px var(--pop), 0 0 0 5px var(--ink)' : 'none'}; cursor: pointer` })),
            old: !!p.id, save: (e) => { e.preventDefault(); this.keepPlan(); }, drop: () => this.dropPlan(p.id), quit: () => this.setState({ plan: null }), first: (this.planRef ||= (el) => { if (el) setTimeout(() => el.focus({ preventScroll: true }), 30); }), keys: (e) => { if (e.key === 'Escape') { e.stopPropagation(); this.setState({ plan: null }); } } }; })(),
        now: s.day === 0, nowBox: `position: absolute; z-index: 2; left: 48px; right: 0; top: ${hr * 46}px; height: 2px; background: #e2503a; pointer-events: none`
      },
      track: { title: t[0], by: t[1], src: cover(t[2]), at: mmss(s.at), len: mmss(t[3]), pct: `${(s.at / t[3]) * 100}%`, label: s.playing ? 'Pause' : 'Play', icon: s.playing ? 'M5 3.5h4.2v15H5ZM12.8 3.5H17v15h-4.200Z' : 'M5.500 3l13 8-13 8Z', play: set({ playing: !s.playing }), prev: () => this.setState((o) => (o.at > 4 ? { at: 0 } : this.hop(o, -1))), next: () => this.setState((o) => this.hop(o, 1)) },
      folder: s.folder, folders: Object.keys(all).map((f) => item(f, s.folder === f, set({ folder: f, fpick: [] }), all[f].length)), fileRows: all[s.folder].map((f) => ({ ...f, plain: !f.src, bg: s.fpick.includes(f.name) ? 'var(--sel)' : 'transparent' })),
      tabs: ['start', ...s.tabs].map((id) => ({ label: id === 'start' ? 'Start' : PAGES[id].tab, on: s.page === id, bg: s.page === id ? 'var(--panel)' : 'transparent', fw: s.page === id ? 600 : 400, pick: set({ page: id }) })),
      url: page ? page.host : 'Start page', onStart: !page, onPage: !!page, page: page ? { ...page, src: BIG[page.src] } : { src: SMALL.b7, title: '', text: '' },
      sites: Object.keys(PAGES).map((id) => ({ ...PAGES[id], src: SMALL[PAGES[id].src], pick: set({ page: id, tabs: s.tabs.includes(id) ? s.tabs : [...s.tabs, id] }) })),
      mails: s.mails.map((m) => ({ ...m, bg: mail && m.id === mail.id ? 'var(--sel)' : 'transparent', dot: m.unread ? 'var(--acc)' : 'transparent', pick: () => this.setState((o) => ({ mail: m.id, mails: o.mails.map((x) => (x.id === m.id ? { ...x, unread: false } : x)) })) })),
      noMail: s.mails.length === 0, hasMail: s.mails.length > 0, letter: mail || { subject: '', from: '', time: '', body: '' }, archive: () => this.setState({ mails: s.mails.filter((m) => m.id !== mail.id) }),
      noNote: !s.notes.length, hasNote: s.notes.length > 0, noteOpen: s.notes.length ? 'visible' : 'hidden', tossed: !!s.tossed,
      toss: () => { const at = s.notes.indexOf(note), rest = s.notes.filter((n) => n !== note), next = rest[Math.min(at, rest.length - 1)]; this.setState({ notes: rest, note: next ? next.id : null, tossed: { note, at }, gone: { ...s.gone, [`notes/${note.id}`]: Date.now() } }); clearTimeout(this.tossing); this.tossing = setTimeout(() => this.setState({ tossed: null }), 8000); },
      untoss: () => { clearTimeout(this.tossing); if (s.tossed) { const back = { ...s.tossed.note, at: Date.now() }, gone = { ...s.gone }; delete gone[`notes/${back.id}`]; this.setState({ notes: [...s.notes.slice(0, s.tossed.at), back, ...s.notes.slice(s.tossed.at)], note: back.id, tossed: null, gone }); } },
      noteList: s.notes.map((n) => item(n.body.split('\n')[0] || 'New note', n.id === note.id, set({ note: n.id }))), noteBody: T(note.body), editNote: (e) => { const body = e.target.value; this.setState((o) => ({ notes: o.notes.map((n) => (n.id === note.id ? { ...n, body, at: Date.now() } : n)) })); }, newNote: () => { const id = Date.now(); this.setState({ notes: [{ id, body: '', at: id }, ...s.notes], note: id }); },
      termLines: s.term.map(([a, c]) => ({ t: a, c })), cmd: s.cmd, typeCmd: (e) => { if (s.live) { this.liveOff(); if (e.target.value === 'q') return; } this.setState({ cmd: e.target.value }); }, live: !!s.live, liveRef: (this.liveSeat ||= (el) => this.liveOn(el)), liveStop: () => this.liveOff(), cmdKey: (e) => { if (e.key === 'c' && e.ctrlKey && !String(getSelection())) { e.preventDefault(); if (s.live) this.liveOff(); else this.setState((o) => ({ cmd: '', term: [...o.term, [`~ $ ${o.cmd}^C`, '#7cc4ff']].slice(-60) })); } else if (s.live && (e.key === 'Enter' || e.key === 'Escape')) { e.preventDefault(); this.liveOff(); } },
      termBox: (this.termRef ||= (el) => { this.termEl = el; if (el) el.scrollTop = el.scrollHeight; }), termFocus: (e) => { if (!String(getSelection())) e.currentTarget.querySelector('input').focus({ preventScroll: true }); },
      runCmd: (e) => { e.preventDefault(); const line = s.cmd; if (!line.trim()) return; if (['clear', ...(tongue ? ['limpiar'] : [])].includes(line.trim())) { this.setState({ term: [], cmd: '' }); return; } const res = this.exec(line); this.setState((o) => ({ cmd: '', term: [...o.term, [`~ $ ${line}`, '#7cc4ff'], ...res].slice(-60) })); }
    };
  }
}
