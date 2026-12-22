
// ---------- keeping things. Everything is saved in this browser at once, and in the person's own private area when they are signed in.
// Each note, event and conversation is its own record with the time it last changed, and the latest change wins, so two devices never wipe each other out.
const SHARED = ['theme', 'wall', 'glass', 'dock', 'favs', 'mails', 'mended', 'syncOn', 'widgets', 'wshow', 'houseMine', 'houseFollow', 'adapt', 'reading', 'made', 'forgot', 'mute', 'pact', 'did', 'dockHide', 'calView', 'born', 'hidden'];
const Vault = (() => {
  const slug = (n) => plainText(n).replace(/[^a-z0-9]+/g, '-'), LISTS = ['notes', 'events', 'talks'], text = (x) => JSON.stringify(x);
  const flat = (s) => { const r = { desk: Object.fromEntries(SHARED.map((k) => [k, s[k] === undefined ? null : s[k]])) }; for (const n of s.notes) r[`notes/n${n.id}`] = { id: n.id, body: n.body }; for (const p of s.plans) r[`events/${p.id}`] = { id: p.id, date: p.date, from: p.from, to: p.to, title: p.title, tint: p.tint }; for (const [who, rows] of Object.entries(s.talks)) r[`talks/${slug(who)}`] = { who, rows }; return r; };
  let app = null, marks = {}, before = {}, far = {}, ready = new Set(), store = null, busy = new Set(), word = 'browser', stops = [], again = 0;
  const say = (w) => { if (w !== word) { word = w; if (app) app.forceUpdate(); } };
  const save = () => { try { localStorage.setItem('neura-marks', text(marks)); } catch (e) { /* storage can be off */ } };
  // What changed since last time gets the time of now. Things that disappeared keep a mark too, so that they stay gone everywhere
  const look = (s, at = Date.now()) => { const now = flat(s); let any = false; for (const k of new Set([...Object.keys(now), ...Object.keys(before)])) { const x = now[k] ? text(now[k]) : ''; if (x !== (before[k] || '')) { marks[k] = Math.max(at, (marks[k] || 0) + 1); before[k] = x; any = true; } } if (any) { save(); push(); } };
  const push = () => {
    if (!store || ready.size < 4) return; let waiting = false;
    for (const [k, at] of Object.entries(marks)) {
      if (at <= (far[k] || 0)) continue; waiting = true; if (busy.has(k)) continue; busy.add(k); const body = before[k];
      store.doc(k).set(body ? { ...JSON.parse(body), at } : { gone: true, at }).then(() => { far[k] = Math.max(far[k] || 0, at); busy.delete(k); again = 0; push(); }, (e) => { busy.delete(k); const code = e && e.code; if (code === 'unavailable' || code === 'resource_exhausted') { clearTimeout(push.later); push.later = setTimeout(push, Math.min(60000, 1500 * 2 ** again++) * (1 + Math.random())); say('late'); } else say('failed'); });
    }
    if (waiting) say('saving'); else if (!busy.size) say('account');
  };
  // Takes in what other devices changed, when it is newer than what we have
  const take = (rows) => {
    const newer = rows.filter(([k, d]) => { far[k] = Math.max(far[k] || 0, d.at || 0); return (d.at || 0) > (marks[k] || 0); }); if (!newer.length) return;
    app.setState((o) => {
      const s = { notes: [...o.notes], plans: [...o.plans], talks: { ...o.talks } };
      for (const [k, d] of newer) { const [list, id] = k.split('/');
        if (k === 'desk') { for (const f of SHARED) if (d[f] !== undefined && d[f] !== null) s[f] = d[f]; if (o.born && d.born) s.born = o.born < d.born ? o.born : d.born; }
        else if (list === 'notes') { s.notes = s.notes.filter((n) => `n${n.id}` !== id); if (!d.gone) s.notes.push({ id: d.id, body: String(d.body || '') }); }
        else if (list === 'events') { s.plans = s.plans.filter((p) => p.id !== id); if (!d.gone) s.plans.push({ id: d.id, date: d.date, from: d.from, to: d.to, title: String(d.title || ''), tint: d.tint }); }
        else if (list === 'talks' && !d.gone && Array.isArray(d.rows) && s.talks[d.who]) s.talks[d.who] = d.rows; }
      s.notes.sort((a, b) => (a.id > 1e6 || b.id > 1e6 ? b.id - a.id : a.id - b.id)); return s;
    }, () => { const now = flat(app.state); for (const [k, d] of newer) { marks[k] = d.at; before[k] = now[k] ? text(now[k]) : ''; } save(); });
  };
  const connect = async () => {
    try {
      const use = window.claude && window.claude.use; if (!use) return; const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); const id = db && user ? await user.id() : null; if (!id || !app) return;
      const root = `data/users/${id}`; store = { doc: (k) => db.doc(k === 'desk' ? `${root}/desk` : `${root}/lists/${k}`) };
      const wait = setTimeout(() => { if (ready.size < 4) say('late'); }, 10000), seen = (what, snap) => { if (!snap.metadata.fromCache) { ready.add(what); if (ready.size === 4) { clearTimeout(wait); push(); } } }, lost = () => { clearTimeout(wait); store = null; say('failed'); };
      stops = [store.doc('desk').onSnapshot((x) => { if (x.exists) take([['desk', x.data()]]); seen('desk', x); }, lost), ...LISTS.map((l) => db.collection(`${root}/lists/${l}`).onSnapshot((q) => { take(q.docs.map((x) => [`${l}/${x.id}`, x.data()])); seen(l, q); }, lost))];
    } catch (e) { store = null; say('browser'); }
  };
  return {
    // fresh is what a new desktop starts with: it is never saved, only what the person made or changed
    begin(desktop, fresh) {
      app = desktop; try { marks = JSON.parse(localStorage.getItem('neura-marks')) || {}; } catch (e) { marks = {}; }
      const first = flat(fresh), now = flat(app.state); before = Object.fromEntries(Object.entries(now).map(([k, v]) => [k, text(v)])); if (!marks.begun) { for (const k of new Set([...Object.keys(first), ...Object.keys(now)])) if (!marks[k] && (now[k] ? text(now[k]) : '') !== (first[k] ? text(first[k]) : '')) marks[k] = 1; marks.begun = 0; } save(); connect();
    },
    look, end() { stops.forEach((f) => f()); stops = []; app = null; },
    get word() { return { browser: 'Saved in this browser only', saving: 'Saving to your account', account: 'Saved to your account', late: 'Saved in this browser. Your account is out of reach for now', failed: 'Saved in this browser. Your account can’t be reached' }[word]; }
  };
})();
