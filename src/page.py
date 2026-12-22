import re,json
from pathlib import Path
ROOT=str(Path(__file__).resolve().parent.parent)+'/'
s=open(ROOT+'build/Neura.dc.html').read()
tpl=re.search(r'</helmet>\n(.*)\n</x-dc>',s,re.S).group(1)
js=re.search(r"data-props='.*?'>\n(.*?)\n</script>",s,re.S).group(1)
css=re.search(r'<style>\n(.*?)\n</style>',s,re.S).group(1)
def sub(t,a,b,n=None):
    assert a in t,a[:70]; return t.replace(a,b)
# --- fluid desktop
tpl=sub(tpl,'position: relative; width: 1440px; height: 900px; overflow: hidden; background: #8fa6bd','position: absolute; left: 0; top: 0; width: {{W}}px; height: {{H}}px; transform: scale({{K}}); transform-origin: 0 0; overflow: hidden; background: #8fa6bd')
tpl=sub(tpl,'left: 0; top: 0; width: 1440px; height: 900px; object-fit: cover','left: 0; top: 0; width: 100%; height: 100%; object-fit: cover')
tpl=sub(tpl,'left: 420px; top: 170px; width: 600px;','left: 50%; top: 18%; margin-left: -300px; width: 600px;')
js=sub(js,'r.width / 1440 || 1','r.width / this.W || 1')
js=sub(js,'xy(id) { return this.state.pos[id] || GEO[id]; }','''size() {
    const iw = window.innerWidth, ih = window.innerHeight;
    // The desktop is laid out at 1440 x 900 and scaled so that it always fills the window.
    this.K = iw < 560 ? iw / 640 : iw < 1000 ? iw / 960 : Math.min(iw / 1440, ih / 900);
    this.W = Math.round(iw / this.K); this.H = Math.round(ih / this.K);
  }
  room() { return this.H - 46 - (this.state.dockHide ? 14 : this.dockSize() + 58); }
  normal(id) {
    const own = this.state.size[id];
    return own ? [Math.min(own[0], this.W - 12), Math.min(own[1], this.H - 52)] : [Math.min(GEO[id][2], this.W - 24), Math.min(GEO[id][3], this.H - 160)];
  }
  wh(id) { return this.state.full.includes(id) ? [this.W - 24, this.room()] : this.normal(id); }
  xy(id) {
    const [w, h] = this.wh(id), p = this.state.pos[id];
    if (this.state.full.includes(id)) return [12, 46];
    if (p) return [Math.max(140 - w, Math.min(this.W - 140, p[0])), Math.max(40, Math.min(this.H - 110, p[1]))];
    return [Math.max(12, Math.min(this.W - w - 12, GEO[id][0] + Math.max(0, this.W - 1440) / 2)), Math.max(46, Math.min(this.H - h - 60, GEO[id][1] + Math.max(0, this.H - 900) / 3))];
  }''')
js=sub(js,'const s = this.state, [, , w, h] = GEO[id], [x, y] = this.xy(id);','const s = this.state, [w, h] = this.wh(id), [x, y] = this.xy(id);')
js=sub(js,'const step = s.dock + 14, dockX = 720 -','const size = this.dockSize(), step = size + 14, dockX = this.W / 2 -')
js=sub(js,'* step + s.dock / 2;','* step + size / 2;')
js=sub(js,'${845 - (y + h / 2)}px','${this.H - 55 - (y + h / 2)}px')
js=sub(js,'Math.min(1300, d.x','Math.min(this.W - 140, d.x'); js=sub(js,'Math.min(790, d.y','Math.min(this.H - 110, d.y')
js=sub(js,'dockPx: `${s.dock}px`','W: this.W, H: this.H, K: this.K, dockPx: `${this.dockSize()}px`')
js=sub(js,'  top() {','  dockSize() { return Math.min(this.state.dock, (this.W - 200) / IDS.length); }\n  top() {')
js=sub(js,'    const s = this.state, set = (o)','    this.size();\n    const s = this.state, set = (o)')
js=sub(js,"constructor(props) { super(props); this.state = this.fresh(props); }","constructor(props) { super(props); this.state = { ...this.fresh(props), ...props.saved }; }")
js=sub(js,'  componentDidMount() {\n','''  componentDidMount() {
    this.onResize = () => this.forceUpdate();
    window.addEventListener('resize', this.onResize);
    window.claude?.hot?.snapshot(() => this.state);
    this.deskAt = (this.props.saved && this.props.saved.deskAt) || 0;
    this.keeper = new Keeper({ read: () => this.belongings(), write: (news) => this.receive(news), say: (saved) => { if (this.state.saved !== saved) this.setState({ saved }); } });
    this.deskWas = this.deskNow(); this.keeper.open();
    this.onHide = () => { if (document.hidden) this.keeper.push(); }; document.addEventListener('visibilitychange', this.onHide);
''')
js=sub(js,'  componentWillUnmount() { ','''  componentDidUpdate() {
    // Remember the desktop in this browser, so a reload brings it back.
    const desk = this.deskNow(); if (desk !== this.deskWas) { this.deskWas = desk; this.deskAt = Date.now(); }
    clearTimeout(this.saving);
    this.saving = setTimeout(() => { try { localStorage.setItem('neura', JSON.stringify({ ...Object.fromEntries(KEEP.map((k) => [k, this.state[k]])), deskAt: this.deskAt || 0 })); } catch (e) { /* storage can be off */ } }, 400);
    this.keeper.soon();
    { const s = this.state; if (s.breathing && (s.tab !== 'Breath' || s.locked || !s.reading || !s.open.includes('neura') || s.min.includes('neura'))) this.breatheOut(false); }
  }
  // The choices that follow the person to any device. Where windows stand stays on this one.
  deskNow() { return JSON.stringify(Object.fromEntries(DESK.map((k) => [k, this.state[k]]))); }
  // Everything the person made or changed, each with the moment it last changed. Samples nobody touched are left out.
  belongings() {
    const s = this.state, all = {}; if (this.deskAt) all.desk = { ...JSON.parse(this.deskNow()), at: this.deskAt };
    for (const n of s.notes) if (n.at) all[`notes/${n.id}`] = { body: n.body, at: n.at };
    for (const b of s.breaths) all[`breaths/${b.id}`] = { min: b.min, kind: b.kind, from: b.from, to: b.to, at: b.at };
    for (const p of s.plans) all[`plans/${p.id}`] = { date: p.date, from: p.from, to: p.to, title: p.title, tint: p.tint, at: p.at };
    for (const [key, at] of Object.entries(s.gone)) if (!all[key] || all[key].at < at) all[key] = { gone: true, at };
    for (const [name, at] of Object.entries(s.talkAt)) all[`talks/${plainText(name).replace(/[^a-z0-9]+/g, '-')}`] = { name, rows: s.talks[name], at };
    return all;
  }
  // Newer things from the account
  receive(news) {
    this.setState((s) => {
      const next = { gone: { ...s.gone }, notes: s.notes, plans: s.plans, breaths: s.breaths, talks: { ...s.talks }, talkAt: { ...s.talkAt } };
      for (const [key, d] of Object.entries(news)) {
        const kind = key.split('/')[0], id = key.slice(kind.length + 1);
        if (kind === 'desk') { this.deskAt = d.at; for (const k of DESK) if (d[k] !== undefined) next[k] = d[k]; }
        else if (kind === 'talks') { if ((PEOPLE[d.name] || SHOPS[d.name]) && Array.isArray(d.rows)) { next.talks[d.name] = d.rows; next.talkAt[d.name] = d.at; } }
        else {
          const same = (x) => String(x.id) === id, rest = next[kind].filter((x) => !same(x)); if (d.gone) { next[kind] = rest; next.gone[key] = d.at; continue; }
          delete next.gone[key]; const item = kind === 'notes' ? { id: /^\\d+$/.test(id) ? Number(id) : id, body: String(d.body || ''), at: d.at } : kind === 'breaths' ? { id: Number(id), at: d.at, min: Number(d.min) || 1, kind: String(d.kind), from: Number(d.from), to: Number(d.to) } : { id, date: d.date, from: Number(d.from), to: Number(d.to), title: String(d.title || ''), tint: /^#[0-9a-f]{6}$/i.test(d.tint) ? d.tint : '#1f6fd0', at: d.at };
          next[kind] = next[kind].some(same) ? next[kind].map((x) => (same(x) ? item : x)) : [...rest, item];
        }
      }
      next.notes = [...next.notes].sort((a, b) => (b.id > 1000 ? b.id : 0) - (a.id > 1000 ? a.id : 0) || a.id - b.id); return next;
    }, () => { if (news.desk) this.deskWas = this.deskNow(); });
  }
  componentWillUnmount() { window.removeEventListener('resize', this.onResize); this.keeper.close(); document.removeEventListener('visibilitychange', this.onHide); ''')
js=re.sub(r'const BIG = .*?;\nconst SMALL = .*?;',"const pics = (end) => Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`b${i}`, `img/${i}${end}.jpg`]));\nconst BIG = pics(''), SMALL = { ...pics('-s'), live: 'img/live.jpg', moon: 'img/moon-s.jpg' }; BIG.moon = 'img/moon.jpg';\nconst DESK = ['theme', 'wall', 'glass', 'dock', 'favs', 'mails', 'mended', 'syncOn', 'since', 'widgets', 'wshow', 'calView', 'pact', 'did', 'dockHide', 'houseView', 'houseMine', 'houseFollow', 'adapt', 'reading', 'made', 'forgot', 'mute', 'rhythm', 'breathFor'];\nconst KEEP = ['open', 'pos', 'size', 'full', 'min', 'z', 'theme', 'wall', 'glass', 'dock', 'favs', 'notes', 'note', 'mails', 'mail', 'talks', 'mended', 'syncOn', 'track'];",js,flags=re.S)
js=sub(js,'class Component extends DCLogic','class Desktop extends React.Component').replace("  renderVals() {","  render() { return view(this.renderVals()); }\n  renderVals() {",1)

# --- Neura
JSN=open(ROOT+'src/n_mood.js').read(); VIEW=open(ROOT+'src/n_view.js').read(); TUNES,TUNEVIEW=open(ROOT+'src/n_music.js').read().split('//@VIEW@\n'); JSN+=TUNES; VIEW+=TUNEVIEW; A,B=open(ROOT+'src/n_home.js').read().split('//@VIEW@\n'); JSN+=A; VIEW+=B; A,B=open(ROOT+'src/n_sync.js').read().split('//@VIEW@\n'); JSN+=A; VIEW+=B; A,B=open(ROOT+'src/n_widgets.js').read().split('//@VIEW@\n'); JSN+=A; VIEW+=B; A,B=open(ROOT+'src/n_pair.js').read().split('//@VIEW@\n'); JSN+=A; VIEW+=B; A,B=open(ROOT+'src/n_breath.js').read().split('//@VIEW@\n'); JSN+=A; VIEW+=B
js=sub(js,"\nclass Desktop extends","\n"+JSN+"\nclass Desktop extends")
js=js.replace("s.theme === 'dark'","this.dark")
js=sub(js,"theme: props.theme || 'light', wall: props.wall || 'b0'","theme: 'dark', wall: 'live', section: 'Today', story: '', newsPlain: false, newsHeavy: false, widgets: Object.keys(WIDGETS), wpos: {}, wshow: true, wedit: false, picked: [], fpick: [], rub: null, houseSide: null, photoSide: null, calView: 'Day', pact: true, did: null, tossed: null, live: false, breaths: [], breathing: null, breathed: null, rhythm: 'Settle', breathFor: 3, plans: [], gone: {}, since: dateOf(thisYear()), talkAt: {}, plan: null, sketch: null, saved: 'here', cycleAt: 0, about: false, said: '', aboutMore: false, dockHide: true, dockUp: true, clocks: true, houseView: 'plan', skyHour: null, houseMine: null, houseFollow: true, layer: 'Everything', tab: 'Now', bodyView: 'Today', span: 'Year', when: 1, scrub: null, reading: true, adapt: true, tip: null, dream: 'whale', made: ['doors', 'stairs', 'lanterns'], forgot: [], making: null, dreamAt: 0, dreaming: false, inside: false, mute: false")
js=sub(js,"(props.open || 'photos,calendar,music')","(props.open || '')")
js=sub(js,"    this.size();\n    const s = this.state, set = (o) => () => this.setState(o), now = new Date();","""    this.size();
    Mind.moon(this.state.wall === 'moon');
    const s = this.state, set = (o) => () => this.setState(o), now = thisYear();
    this.feel(); const mood = this.look;
    this.dark = s.theme === 'auto' ? mood.dark : s.theme === 'dark'; Mind.night(this.dark);""")
js=sub(js,"const d = new Date(); return out(`${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad","const d = thisYear(); return out(`${dateOf(d)} ${pad")
js=sub(js,"    const next = this.next",VIEW+"    const next = this.next")
js=sub(js,"      lockNow: () => this.lock(),","""      lockNow: () => this.lock(),
      cv: { wall: cv('wall', 'wall'), wallTile: cv('tint', 'wallTile'), wallLock: cv('wall', 'wallLock'), orbDock: cv('orb', 'orbDock'), orbBig: cv('orb', 'orbBig'), orbPaused: cv('orb', 'orbPaused'), body: cv('body', 'body'), waves: cv('waves', 'waves'), gut: cv('gut', 'gut'), dream: cv('dream', 'dream'), dreamWide: cv('dream', 'dreamWide'), mars: cv('mars', 'mars'), orbNews: cv('orb', 'orbNews'), house: cv('house', 'house'), houseSmall: cv('house', 'houseSmall'), house3d: cv('house3d', 'house3d'), heart: cv('heart', 'heart'), orbWidget: cv('orb', 'orbWidget'), orbSync: cv('orb', 'orbSync'), orbMate: cv('mate', 'orbMate'), orbBreath: cv('breath', 'orbBreath'), orbToday: cv('breath', 'orbToday'), orbAbout: cv('orb', 'orbAbout'), wavesWidget: cv('waves', 'wavesWidget') },
      dockMood: s.reading ? feel.head : 'Neura isn’t reading you', savedText, ct, br, ad, pr, nu, dr, ne, mu, ho, wg, sy, ab, sel, mood: feel, photoWall: s.wall !== 'live' && !(s.wall === 'moon' && window.Moon && !Moon.broken), warm: mood.warm, dockSw: sw('Hide the dock by itself', s.dockHide, set({ dockHide: !s.dockHide, dockUp: true })), dockAt: `translate(-50%, ${s.dockHide && !s.dockUp ? this.dockSize() + 60 : 0}px)`, dockGrip: s.dockHide && !s.dockUp && !s.locked ? 1 : 0, dockShow: () => this.dockPeek(2600), widgetSw: sw('Show widgets', s.wshow, set({ wshow: !s.wshow, wedit: false })), adaptSw: sw('Adapt to my mood', s.adapt, set({ adapt: !s.adapt, tip: null })),
      inside: { on: s.inside, ref: (el) => { if (el && !this.wake) el.focus({ preventScroll: true }); this.wake = el; }, leave: () => { this.stopDream(); this.setState({ inside: false }); } },
      note: { text: s.tip, can: !!s.tip && s.adapt, undo: set({ adapt: false, tip: null }), box: `position: absolute; z-index: 901; left: ${Math.max(12, noteX - 6)}px; bottom: ${s.dockHide && !s.dockUp ? 30 : this.dockSize() + 62}px; transition: bottom .42s cubic-bezier(.3,.8,.3,1); display: flex; align-items: center; gap: 14px; max-width: ${Math.min(520, this.W - 24)}px; padding: 13px 14px 13px 20px; box-sizing: border-box; border-radius: 24px 24px 24px 8px; background: var(--pop); color: var(--ink); font-size: 17px; line-height: 1.35; box-shadow: 0 0 0 1px var(--edge) inset, 0 20px 44px -14px rgba(10,20,36,0.5); transform-origin: 20px 100%; opacity: ${noteOn ? 1 : 0}; visibility: ${noteOn ? 'inherit' : 'hidden'}; transform: ${noteOn ? 'none' : 'translateY(12px) scale(.92)'}; transition: opacity .25s, transform .4s cubic-bezier(.2,.9,.25,1.15), visibility 0s ${noteOn ? '0s' : '.25s'}` },""")
js=js.replace("DARK_BAR.includes(s.wall) ? '#ffffff' : '#16222f'","s.wall === 'live' ? mood.ink : DARK_BAR.includes(s.wall) ? '#ffffff' : '#16222f'")
js=sub(js,"hasMail: unread > 0 && !s.focus","hasMail: unread > 0 && !s.focus && !mood.hold")
js=sub(js,"modes: ['light', 'dark'].map((m) => ({ label: m === 'light' ? 'Light' : 'Dark'","modes: ['auto', 'light', 'dark'].map((m) => ({ label: { auto: 'My mood', light: 'Light', dark: 'Dark' }[m]")
js=sub(js,"weekday: s.day === 0","num: now.getDate(), weekday: s.day === 0")
js=sub(js,"...PHOTOS.map((p, n) => ({ label: p.title, kind: 'Photo'","...STORIES.map((x) => ({ label: x.title, kind: 'News', run: () => this.show('news', { story: x.id }) })), ...PHOTOS.map((p, n) => ({ label: p.title, kind: 'Photo'")
js=sub(js,"dockSize() { return Math.min(this.state.dock, (this.W - 200) / IDS.length); }","dockSize() { return Math.min(this.state.dock + (this.look ? this.look.dock : 0), (this.W - 230) / IDS.length); }")
js=sub(js,"dockX = this.W / 2 - (IDS.length * step - 14) / 2 + IDS.indexOf(id) * step + size / 2;","dockX = this.W / 2 - (IDS.length * step + 1) / 2 + IDS.indexOf(id) * step + (id === 'neura' ? 0 : 15) + size / 2, pace = this.look ? this.look.slow : 1;")
js=sub(js,"transition: transform .28s cubic-bezier(.3,.7,.2,1), visibility 0s ${on ? '0s' : '.28s'}","transition: transform ${0.28 * pace}s cubic-bezier(.3,.7,.2,1), visibility 0s ${on ? '0s' : `${0.28 * pace}s`}")
js=sub(js,"['open', 'pos'","['talk', 'breaths', 'rhythm', 'breathFor', 'plans', 'gone', 'since', 'talkAt', 'widgets', 'wpos', 'wshow', 'houseSide', 'photoSide', 'calView', 'pact', 'did', 'dockHide', 'clocks', 'houseView', 'houseMine', 'houseFollow', 'lang', 'adapt', 'reading', 'made', 'forgot', 'mute', 'open', 'pos'")
js=sub(js,"close(id) { this.setState(","close(id) { if (id === 'neura') this.stopDream(); this.setState(")
js=sub(js,"hide(id) { this.setState(","hide(id) { if (id === 'neura') this.stopDream(); this.setState(")
js=sub(js,"  lock() { this.setState(","  lock() { this.stopDream(); this.setState({ inside: false }); this.setState(")
js=sub(js,"if (e.key === 'Escape' && s.menu) this.setState({ menu: null, query: '' });","if (e.key !== 'Escape') return; if (s.inside) { this.stopDream(); this.setState({ inside: false }); } else if (s.menu) this.setState({ menu: null, query: '' });")
js=sub(js,"\\nplay, pause  ","\\nmood <how>       calm, focused, joyful, tired, tense or now\\nbody             see your body’s history\\ndream            watch last night\\nhome             see your house\\nplay, pause  ")
js=sub(js,"    if (c === 'lock')","""    if (c === 'mood') { const at = { calm: 20, focused: 10.5, joyful: 13, tense: 15.5, tired: 23 }[arg]; if (!at && arg !== 'now') return out('Use mood calm, focused, joyful, tired, tense or now'); this.setState({ scrub: at || null, reading: true }); return out(at ? `Replaying a ${arg} moment. Type mood now to come back.` : 'Back to now'); }
    if (c === 'body') { setTimeout(() => this.show('neura', { tab: 'Body', bodyView: 'History', reading: true }), 0); return out('Opening your body’s history'); }
    if (c === 'home') { setTimeout(() => this.show('neura', { tab: 'Home' }), 0); return out('Opening your house'); }
    if (c === 'dream') { setTimeout(() => { this.show('neura', { tab: 'Dreams', reading: true }); this.cue(DREAMS.find((x) => x.id === this.state.dream)); }, 0); return out('Opening your dreams'); }
    if (c === 'lock')""")
js=sub(js,"  restart() {","""  // What the person feels at the chosen hour, and how the desktop looks because of it.
  feel() {
    const s = this.state, d = new Date(); this.hour = s.scrub === null ? d.getHours() + d.getMinutes() / 60 : s.scrub; this.moodId = moodAt(this.hour);
    this.look = s.reading && s.adapt ? MOODS[this.moodId] : PLAIN;
    const shown = s.reading ? MOODS[this.moodId] : PLAIN, key = `${this.moodId}${s.reading}${s.adapt}`;
    if (key !== this.sent) { this.sent = key; Mind.set({ orb: shown.orb, wall: this.look.wall, energy: shown.energy, bpm: shown.bpm, waves: shown.waves }); }
  }
  tell() {
    const s = this.state, key = `${this.moodId}${s.reading}${s.adapt}`; if (s.locked || key === this.told) return; this.told = key; clearTimeout(this.hush);
    if (!s.reading || !s.adapt) return;
    const seen = s.open.includes('neura') && !s.min.includes('neura') && s.tab === 'Now';
    this.setState({ tip: seen ? null : MOODS[this.moodId].note, ...(s.playing ? {} : { track: MOODS[this.moodId].song, at: 0, queue: null }) }); this.hush = setTimeout(() => this.setState({ tip: null }), 7000);
  }
  cue(d) { if (d) Object.assign(Mind.dream, { scene: d.scene, t: 0, playing: false, clarity: this.state.made.includes(d.id) ? 1 : 0.16 }); this.setState({ dreamAt: 0 }); }
  playDream() { const m = Mind.dream; if (m.t >= LENGTH - 0.1) m.t = 0; m.playing = true; m.clarity = 1; Mind.hum(!this.state.mute, this.state.vol / 160); this.setState({ dreaming: true, playing: false }); }
  stopDream() { if (this.state.dreaming || Mind.dream.playing) { Mind.dream.playing = false; Mind.hum(false, 0); this.setState({ dreaming: false }); } }
  rebuild(d) { this.setState({ making: 0.001 }); Object.assign(Mind.dream, { scene: d.scene, t: 0, playing: false }); }
  pulse() {
    this.beats = (this.beats || 0) + 1;
    if (window.House && this.beats % 3 === 0 && !this.state.locked && (this.homeSeen() || (this.state.wshow && this.state.widgets.includes('house')))) { const felt = House.read(), key = `${felt.room}${felt.temp.toFixed(1)}${this.homeSeen() ? felt.others.flat().join() : ''}${(this.homeSeen() ? felt.rooms : []).map((r) => [r.light, r.scent, r.sound].map(Math.round).join() + r.temp.toFixed(1)).join()}`; this.felt = felt; if (key !== this.feltKey) { this.feltKey = key; this.forceUpdate(); } }
    const s = this.state, m = Mind.dream;
    if (s.making) { const p = s.making + 0.0135; if (p >= 1) { m.clarity = 1; this.setState({ making: null, made: [...s.made, s.dream] }); this.playDream(); } else { m.clarity = 0.16 + 0.84 * p; m.t += 0.02; this.setState({ making: p }); } }
    else if (s.dreaming) { if (!m.playing) this.stopDream(); this.setState({ dreamAt: m.t }); }
  }
  // The dock slides away on its own and comes back when the pointer reaches the bottom edge, or a finger taps there.
  dockPeek(ms) { if (!this.state.dockUp) this.setState({ dockUp: true }); clearTimeout(this.dockTimer); this.dockTimer = setTimeout(() => this.setState({ dockUp: false }), ms); }
  dockWatch(e) {
    const s = this.state; if (!s.dockHide || s.locked) return; const low = innerHeight - e.clientY, tall = (this.dockSize() + 52) * (this.K || 1);
    if (s.dockUp ? low < tall : low < (e.type === 'pointerdown' ? 26 : 5)) { if (!s.dockUp) this.setState({ dockUp: true }); clearTimeout(this.dockTimer); this.dockTimer = null; if (e.pointerType === 'touch') this.dockPeek(3500); }
    else if (s.dockUp && !this.dockTimer) this.dockTimer = setTimeout(() => { this.dockTimer = null; this.setState({ dockUp: false }); }, e.type === 'pointerdown' ? 150 : 650);
  }
  homeSeen() { const s = this.state; return s.open.includes('neura') && !s.min.includes('neura') && s.tab === 'Home'; }
  restart() { this.stopDream(); this.setState({ inside: false });""")
js=sub(js,"    this.clock = setInterval(","    this.beat = setInterval(() => this.pulse(), 100);\n    this.onDock = (e) => this.dockWatch(e); addEventListener('pointermove', this.onDock); addEventListener('pointerdown', this.onDock);\n    if (this.state.tab === 'Dreams') this.cue(DREAMS.find((d) => d.id === this.state.dream));\n    this.tell();\n    this.clock = setInterval(")
js=sub(js,"  componentDidUpdate() {\n","  componentDidUpdate(was, before) {\n    if (before && before.locked && !this.state.locked) this.dockPeek(2800);\n    this.tell();\n    if (this.toEnd && this.endEl) { this.toEnd = false; this.endEl.scrollTop = this.endEl.scrollHeight; }\n    if (before && before.term !== this.state.term && this.termEl) this.termEl.scrollTop = this.termEl.scrollHeight;\n")
js=sub(js,"clearInterval(this.clock);","clearInterval(this.clock); clearInterval(this.beat);")
js=sub(js,"super(props); this.state","super(props); this.seats = {}; this.state")
js=re.sub(r"\.\.\.props\.saved \};","...props.saved, plan: null, sketch: null, saved: 'here', making: null, dreaming: false, inside: false, tip: null };",js)

# --- compile template
tok=re.compile(r'<(/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+="[^"]*")*)\s*(/?)>|([^<]+)',re.S)
VOID={'img','input','br'}
NM={'class':'className','for':'htmlFor','autocomplete':'autoComplete','spellcheck':'spellCheck','tabindex':'tabIndex'}
hole=re.compile(r'\{\{\s*([\w.$]+)\s*\}\}')
import html
def path(p,sc):
    h=p.split('.')[0]
    if p in('true','false'): return p
    return p if h in sc else 'v.'+p
def expr(t,sc):
    t=html.unescape(t); m=hole.fullmatch(t.strip())
    if m: return path(m.group(1),sc)
    if hole.search(t): return '`'+hole.sub(lambda m:'${'+path(m.group(1),sc)+'}',t.replace('`','\\`'))+'`'
    return json.dumps(t,ensure_ascii=False)
def camel(n): return n if n.startswith(('aria-','data-')) else NM.get(n) or re.sub(r'-([a-z])',lambda m:m.group(1).upper(),n)
root=['root',{},[]]; st=[root]
pos=0
for m in tok.finditer(tpl):
    assert m.start()==pos,(pos,tpl[pos:pos+120]); pos=m.end()
    cl,tag,at,sf,tx=m.groups()
    if tx is not None:
        if tx.strip(): st[-1][2].append(re.sub(r'\s*\n\s*','',tx))
        continue
    if cl: assert st[-1][0]==tag,(tag,st[-1][0]); st.pop(); continue
    n=[tag,dict(re.findall(r'([\w:-]+)="([^"]*)"',at)),[]]; st[-1][2].append(n)
    if tag not in VOID and not sf: st.append(n)
assert len(st)==1
def gen(n,sc,d,key=None):
    pad='  '*d
    if isinstance(n,str):
        parts=[]; i=0
        for m in hole.finditer(n):
            if m.start()>i: parts.append(json.dumps(html.unescape(n[i:m.start()]),ensure_ascii=False))
            parts.append(path(m.group(1),sc)); i=m.end()
        if i<len(n): parts.append(json.dumps(html.unescape(n[i:]),ensure_ascii=False))
        return ', '.join(parts)
    t,a,c=n
    if t=='sc-if': return f"{expr(a['value'],sc)} && "+(gen(c[0],sc,d) if len(c)==1 else 'el(React.Fragment, null, '+', '.join(gen(x,sc,d) for x in c)+')')
    if t=='sc-for':
        assert len(c)==1; return f"{expr(a['list'],sc)}.map(({a['as']}, i) => {gen(c[0],sc|{a['as']},d,'i')})"
    ps=[f'key: {key}'] if key else []
    for k,x in a.items():
        k2=camel(k); q=k2 if re.fullmatch(r'\w+',k2) else json.dumps(k2)
        ps.append(f"style: css({expr(x,sc)})" if k=='style' else f'{q}: {expr(x,sc)}')
    kids=[gen(x,sc,d+1) for x in c]
    return f"el({json.dumps(t)}, {'{ '+', '.join(ps)+' }' if ps else 'null'}"+(''.join(f',\n{pad}  {k}' for k in kids) if kids else '')+')'
view=gen(root[2][0],set(),1)
open(ROOT+'site/index.html','w').write(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Neura</title>
<meta name="claude:search" content="A working concept of an operating system from the year 2127 that adapts to the person’s mood. A glowing icon in the dock shows the mood; its white app shows body signals, brain waves and dreams that can be rebuilt and watched. The wallpaper, colours and pace change with the mood. All readings are fictional. Also called a web desktop, OS mockup or OS simulator.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,400;6..72,500&family=Geist+Mono:wght@400;500&display=swap">
<style>
html,body{{height:100%;overflow:hidden;background:#000}}
{css}
#root{{position:fixed;inset:0;overflow:hidden;background:#000}}
#boot{{position:fixed;inset:0;z-index:5;width:100%;height:100%;border:0;padding:0;overflow:hidden;background:#000;color:#c3cfdb;font:500 19px Figtree,system-ui,sans-serif;cursor:var(--cur-grab,pointer);outline:none;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}}
#boot canvas{{position:absolute;inset:0;width:100%;height:100%}}
#boot p{{position:absolute;left:0;right:0;bottom:12%;margin:0;opacity:.86;animation:surface 1.6s 1.4s ease-out both;transition:opacity .25s;pointer-events:none}}
#boot p.gone{{animation:none;opacity:0}}
@keyframes surface{{from{{opacity:0}}}}
</style>
</head>
<body>
<button id="boot" type="button" aria-label="Wake Neura"><p></p></button>
<div id="root"></div>
<script src="house.js"></script>
<script src="house3d.js"></script>
<script src="moon.js"></script>
<script src="mind.js"></script>
<script src="wake.js"></script>
<script src="glide.js"></script>
<script src="keep.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"></script>
<script>
if (!window.React || !window.ReactDOM) document.querySelector('#boot p').textContent = 'Couldn’t start. Check your connection and reload.';
else {{
// ---------- language. Text is written in English and turned into Spanish on its way to the screen
let tongue = null;
const told = new Map();
const T = (text) => {{
  if (!tongue || typeof text !== 'string' || !/[a-z]/i.test(text)) return text;
  if (!told.has(text)) {{
    if (told.size > 3000) told.clear();
    let said = tongue.words[text];
    if (said === undefined) for (const [shape, make] of tongue.rules) {{ const m = shape.exec(text); if (m) {{ said = make(T, ...m); break; }} }}
    told.set(text, said === undefined ? text : said);
  }}
  return told.get(text);
}};
const speak = (lang) => {{
  const next = lang === 'es' ? window.SPANISH || null : null; if (next === tongue) return;
  tongue = next; told.clear(); document.documentElement.lang = next ? 'es-419' : 'en'; document.getElementById('boot').setAttribute('aria-label', T('Wake Neura'));
}};
const SAID = ['aria-label', 'title', 'placeholder', 'alt', 'aria-valuetext'];
// Times are kept as 24 hours and shown as AM and PM. Beside a large clock, the letters are small.
const ampm = (x) => (typeof x === 'string' && x.includes(':') ? x.replace(/\\b([01]\\d|2[0-4]):([0-5]\\d)\\b(?![ \\u00a0][AP]M)/g, (_, h, m) => `${{h % 12 || 12}}:${{m}}\\u00a0${{h % 24 < 12 ? 'AM' : 'PM'}}`) : x);
const el = (type, props, ...inside) => {{
  inside = inside.map(ampm); if (props) for (const k of SAID) if (typeof props[k] === 'string') props[k] = ampm(props[k]);
  if (inside.length === 1 && /^\\d+:\\d\\d\\u00a0[AP]M$/.test(inside[0]) && parseFloat(props?.style?.fontSize) >= 30) {{ const [t, half] = inside[0].split('\\u00a0'); inside = [t, React.createElement('span', {{ key: 'half', style: {{ fontSize: '0.36em', fontWeight: 600, letterSpacing: 0, marginLeft: '0.35em' }} }}, half)]; }}
  if (tongue) {{ inside = inside.map(T); if (props) for (const k of SAID) if (typeof props[k] === 'string') props[k] = T(props[k]); }}
  return React.createElement(type, props, ...inside);
}};
const seen = new Map();
// Turns "font-size: 15px; color: red" into the object React wants.
const css = (text) => {{
  if (!seen.has(text)) {{
    if (seen.size > 800) seen.clear();
    seen.set(text, Object.fromEntries(text.split(';').filter((p) => p.trim()).map((p) => {{
      const at = p.indexOf(':'), key = p.slice(0, at).trim(), said = p.slice(at + 1).trim(); if (key === 'cursor') return ['cursor', `var(--cur-${{said}}, ${{said}})`]; if (key.startsWith('--')) return [key, said];
      return [p.slice(0, at).trim().replace(/^-webkit-/, 'Webkit-').replace(/-([a-z])/gi, (_, c) => c.toUpperCase()), p.slice(at + 1).trim()];
    }})));
  }}
  return seen.get(text);
}};

// ---------- cursors: a soft arrow, and a ring, like the logo, for what can be held
{{
  const wrap = (x, y, word, inside) => `url("data:image/svg+xml,${{encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='23' height='23' viewBox='0 0 32 32' fill='none' stroke-linejoin='round' stroke-linecap='round'>${{inside}}</svg>`).replace(/\\(/g, '%28').replace(/\\)/g, '%29')}}") ${{Math.round(x * 23 / 32)}} ${{Math.round(y * 23 / 32)}}, ${{word}}`;
  const both = (d, wide, extra = '') => `<path d='${{d}}' stroke='#fff' stroke-width='${{wide + 2.6}}'/><path d='${{d}}' stroke='#16202b' stroke-width='${{wide}}' ${{extra}}/>`, arrow = both('M6.500 5.500V22.500L11.300 18.300L18 17.600Z', 3, "fill='#16202b'");
  const ring = (r) => `<circle cx='16' cy='16' r='${{r}}' stroke='#fff' stroke-width='5'/><circle cx='16' cy='16' r='${{r}}' stroke='#16202b' stroke-width='2.4'/>`, pull = (turn) => `<g transform='rotate(${{turn}} 16 16)'>${{both('M9 12L5 16L9 20M23 12L27 16L23 20M6 16H26', 2.4)}}</g>`;
  const all = {{ default: wrap(5, 4, 'default', arrow), pointer: wrap(5, 4, 'pointer', arrow), text: wrap(16, 16, 'text', both('M12.500 6.500Q16 6.500 16 9.500V22.500Q16 25.500 12.500 25.500M19.500 6.500Q16 6.500 16 9.500M16 22.500Q16 25.500 19.500 25.500', 2.2)), grab: wrap(16, 16, 'grab', ring(9.5)), grabbing: wrap(16, 16, 'grabbing', ring(6.5)), 'ew-resize': wrap(16, 16, 'ew-resize', pull(0)), 'ns-resize': wrap(16, 16, 'ns-resize', pull(90)), 'nwse-resize': wrap(16, 16, 'nwse-resize', pull(45)), 'nesw-resize': wrap(16, 16, 'nesw-resize', pull(-45)) }};
  for (const [k, v] of Object.entries(all)) document.documentElement.style.setProperty(`--cur-${{k}}`, v);
}}

// ---------- data and behaviour
{js}

// ---------- what is on screen (v holds the values from renderVals)
const view = (v) => (
  {view}
);

// ---------- starting up
const root = document.getElementById('root');
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const loud = () => {{ try {{ return (JSON.parse(localStorage.getItem('neura')) || {{}}).mute ? 0 : 0.5; }} catch (e) {{ return 0.5; }} }};
const rouse = () => Wake.sleep(loud()).then(() => document.querySelector('[aria-label=Unlock], [aria-label=Desbloquear]')?.focus({{ preventScroll: true }}));
const restart = async () => {{
  const pond = document.getElementById('boot'); await wait(140);
  pond.style.background = '#000'; pond.style.display = ''; pond.animate([{{ opacity: 0 }}, {{ opacity: 1 }}], {{ duration: still() ? 0 : 420, easing: 'ease-in' }});
  await wait(620); rouse();
}};
const start = (hot) => {{
  let saved = {{}};
  try {{ saved = JSON.parse((localStorage.getItem('neura') || '{{}}')) || {{}}; }} catch (e) {{ /* storage can be off */ }}
  // The first time widgets are here, tuck the open windows away so that they can be seen.
  if (saved.open && !saved.widgets) saved.min = [...saved.open];
  if (saved.widgets && !saved.clocks) saved.widgets = [...new Set([...saved.widgets, 'mars', 'moon'])];
  saved.clocks = true;
  if (saved.talks) saved.talks = {{ ...TALKS, ...saved.talks }};
  // Things made before Neura kept dates: mark them as old but real, so that they are saved and anything newer still wins
  if (saved.notes && !saved.deskAt) {{
    saved.deskAt = 1; saved.gone = {{ ...(saved.gone || {{}}) }}; saved.talkAt = {{ ...(saved.talkAt || {{}}) }};
    saved.notes = saved.notes.map((n) => (n.at || NOTES.some((x) => x.id === n.id && x.body === n.body) ? n : {{ ...n, at: n.id > 1000 ? n.id : 1 }}));
    for (const x of NOTES) if (!saved.notes.some((n) => n.id === x.id)) saved.gone[`notes/${{x.id}}`] = 1;
    for (const [name, rows] of Object.entries(saved.talks || {{}})) if (PEOPLE[name] && rows.length !== PEOPLE[name].talk.length) saved.talkAt[name] = saved.talkAt[name] || 1;
  }}
  const state = {{ ...saved, ...hot }}, wall = new Image();
  wall.src = BIG[state.wall] || 'img/dream-0.jpg';
  ReactDOM.createRoot(root).render(el(Desktop, {{ locked: true, restart, saved: state }}));
  // After an update of the page, carry on where the person was instead of starting up again.
  if (Object.keys(hot || {{}}).length) document.getElementById('boot').style.display = 'none'; else rouse();
}};
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {{}});
}}
</script>
</body>
</html>
''')
