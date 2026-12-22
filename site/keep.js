// Keeps what the person makes. This browser holds a copy, so Neura opens at once and works offline;
// the account holds the lasting one, in an area only that person can read.
// Every note, event and conversation is saved on its own, with the moment it last changed. The newest change wins, and nothing is ever overwritten by something older.
window.Keeper = class {
  // read() gives { key: { at, ...data } } for everything worth keeping; write(changes) takes the same shape back; say(state) tells the desktop how saving is going
  constructor({ read, write, say }) { Object.assign(this, { read, write, say }); this.known = {}; this.ready = new Set(); this.busy = false; this.wait = 0; this.pause = 0; this.stops = []; this.off = false; }
  async open() {
    for (let i = 0; i < 12 && !window.claude?.use; i++) await new Promise((done) => setTimeout(done, 400));
    if (!window.claude?.use) return this.say('here');
    this.say('wait'); let slow = setTimeout(() => this.say('here'), 10000);
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = user && (await user.id());
      if (!db || !id) { clearTimeout(slow); return this.say('here'); }
      this.base = `data/users/${id}`; this.db = db;
      const lost = (e) => { clearTimeout(slow); this.off = true; this.say(e && e.code === 'quota_exceeded' ? 'full' : 'here'); };
      const heard = (kind, docs, sure) => {
        const news = {}, mine = this.read();
        for (const { key, data } of docs) { if (!data || typeof data.at !== 'number') continue; this.known[key] = Math.max(this.known[key] || 0, data.at); if (data.at > ((mine[key] && mine[key].at) || 0)) news[key] = data; }
        if (Object.keys(news).length) this.write(news);
        if (sure) { this.ready.add(kind); if (this.ready.size === 5) { clearTimeout(slow); this.say('account'); } this.soon(300); }
      };
      this.stops.push(db.doc(`${this.base}/desk`).onSnapshot((s) => heard('desk', s.exists ? [{ key: 'desk', data: s.data() }] : [], !s.metadata.fromCache), lost));
      for (const kind of ['notes', 'plans', 'talks', 'breaths']) this.stops.push(db.collection(`${this.base}/lists/${kind}`).onSnapshot((s) => heard(kind, s.docs.map((d) => ({ key: `${kind}/${d.id}`, data: d.data() })), !s.metadata.fromCache), lost));
    } catch (e) { clearTimeout(slow); this.say('here'); }
  }
  // Something may have changed: save it after a short pause
  soon(ms = 900) { if (!this.db || this.off) return; clearTimeout(this.wait); this.wait = setTimeout(() => this.push(), ms); }
  async push() {
    if (!this.db || this.off) return; if (this.busy) { this.again = true; return; }
    this.busy = true; clearTimeout(this.wait);
    try {
      const all = this.read();
      for (const [key, data] of Object.entries(all)) {
        const kind = key.split('/')[0]; if (!this.ready.has(kind) || !(data.at > (this.known[key] || 0))) continue;
        await (kind === 'desk' ? this.db.doc(`${this.base}/desk`) : this.db.collection(`${this.base}/lists/${kind}`).doc(key.slice(kind.length + 1))).set(JSON.parse(JSON.stringify(data)));
        this.known[key] = Math.max(this.known[key] || 0, data.at);
      }
      if (this.ready.size === 5) this.say('account'); this.pause = 0;
    } catch (e) {
      const code = e && e.code; if (code === 'quota_exceeded') this.say('full'); else if (['invalid_argument', 'revoked', 'not_granted', 'capability_disabled', 'capability_removed'].includes(code)) { this.off = true; this.say('here'); } else { this.pause = Math.min(60000, (this.pause || 4000) * 1.7); this.soon(this.pause + Math.random() * 1500); }
    }
    this.busy = false; if (this.again) { this.again = false; this.soon(200); }
  }
  close() { this.stops.forEach((f) => f()); this.stops = []; clearTimeout(this.wait); }
};
