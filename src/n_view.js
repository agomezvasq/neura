    // ---------- Neura
    const cv = (kind, key) => (this.seats[key] ||= (el) => Mind.attach(kind, key, el));
    const lv = levelsAt(this.hour), feel = s.reading ? MOODS[this.moodId] : PLAIN, off = feel === PLAIN;
    if (s.reading) Mind.pace(lv.bpm);
    const real = hr, minute = Math.round(this.hour * 60), clockOf = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
    const place = (h) => `${((h / 24) * 100).toFixed(1)}%`;
    const kept = DREAMS.filter((d) => !s.forgot.includes(d.id)), d = kept.find((x) => x.id === s.dream) || kept[0], made = d && s.made.includes(d.id), making = !!s.making;
    const night = (x) => { const n = new Date(now); n.setDate(n.getDate() + x.back); return x.back === 0 ? 'Last night' : dateOf(n); };
    const line = d ? [...d.lines].reverse().find(([at]) => s.dreamAt >= at)[1] : '';
    const graph = (i) => Array.from({ length: 97 }, (_, n) => `${n ? 'L' : 'M'}${(n / 96) * 860} ${(105 - 96 * Math.tanh((levelsAt(n / 4).levels[i] - 100) / 48)).toFixed(1)}`).join('');
    // ---------- body history
    const past = s.tab === 'Body' && s.bodyView === 'History' && s.reading, sp = SPANS[s.span], width = sp.to - sp.from, steps = s.span === 'Year' ? 156 : s.span === 'Life' ? 29 * 4 : 120;
    const tick = Math.round(sp.from + s.when * width), is = sp.read(tick), today0 = sp.read(sp.to), moment = sp.moments.find((m) => m.at === tick);
    const label = (t) => (sp.date ? dateOf(sp.date(t, now)) : String(t)), px = (t) => ((t - sp.from) / width) * 600, frac = (t) => `${(((t - sp.from) / width) * 100).toFixed(2)}%`;
    Mind.body(past ? { muscle: is[0], fat: is[1], height: is[5] } : { muscle: 43, fat: 19, height: 1.76 }, past && moment ? moment.spot : null);
    const samples = past ? Array.from({ length: steps + 1 }, (_, n) => { const t = sp.from + (n / steps) * width; return [px(t), sp.read(t)]; }) : [];
    const stackTo = (r, i) => 200 - 2 * (i < 0 ? 0 : r.slice(0, i + 1).reduce((a, b) => a + b, 0)), pair = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    const area = (i) => (past ? `M${samples.map(([x, r]) => pair(x, i === 3 ? 0 : stackTo(r.slice(0, 3), i))).join('L')}L${[...samples].reverse().map(([x, r]) => pair(x, stackTo(r.slice(0, 3), i - 1))).join('L')}Z` : '');
    const thread = (i) => { const all = samples.map(([, r]) => r[i]), lo = Math.min(...all), hi = Math.max(...all); return { d: past ? `M${samples.map(([x, r]) => pair(x, 46 - ((r[i] - lo) / (hi - lo || 1)) * 40)).join('L')}` : '', y: `${((46 - ((is[i] - lo) / (hi - lo || 1)) * 40) / 52) * 100}%` }; };
    const hours = (h) => `${Math.floor(h)}:${pad(Math.floor((h % 1) * 60))}`, share = [is[0], is[1], is[2], 100 - is[0] - is[1] - is[2]];
    const diff = (i, unit, more, less) => { const x = Math.round(is[i] - today0[i]); return Math.abs(x) < 1 ? '' : `${Math.abs(x)} ${unit}${Math.abs(x) === 1 ? '' : 's'} ${x > 0 ? more : less}`; };
    const apart = [diff(0, 'point', 'more muscle', 'less muscle'), diff(1, 'point', 'more fat', 'less fat'), diff(3, 'beat', 'faster at rest', 'slower at rest')].filter(Boolean);
    const history = {
      views: ['Today', 'History'].map((v) => ({ label: v, on: s.bodyView === v, bg: s.bodyView === v ? 'var(--nt)' : 'transparent', fw: s.bodyView === v ? 700 : 500, pick: set({ bodyView: v }) })),
      today: s.bodyView === 'Today', on: s.bodyView === 'History',
      spans: Object.keys(SPANS).map((v) => ({ label: v, on: s.span === v, bg: s.span === v ? 'var(--nt)' : 'transparent', fw: s.span === v ? 700 : 500, pick: set({ span: v, when: 1 }) })),
      title: moment ? moment.title : tick === sp.to ? 'This is you today' : sp.date ? label(tick) : `${tick}, age ${tick - BORN}`,
      text: moment ? `${sp.date ? label(tick) : tick}. ${moment.text}` : tick === sp.to ? 'Drag across the chart to go back. The orange dots are moments your body remembers.' : apart.length ? `Compared with today: ${apart.join(', ')}${is[5] < 1.755 ? `, and ${Math.round((1.76 - is[5]) * 100)} cm shorter` : ''}.` : 'Almost exactly the same as today.',
      when: tick, from: sp.from, to: sp.to, move: (e) => this.setState({ when: (Number(e.target.value) - sp.from) / width }), spoken: sp.date ? label(tick) : `${tick}, age ${tick - BORN}`,
      areas: MADE.map(([name, , tint], i) => ({ d: area(i), tint })), shares: MADE.map(([name, , tint], i) => ({ name, tint, n: `${Math.round(share[i])}%` })), left: frac(tick),
      moments: sp.moments.map((m) => ({ title: m.title, on: m === moment, pick: set({ when: (m.at - sp.from) / width }), box: `position: absolute; left: ${frac(m.at)}; top: 0; width: 44px; height: 36px; margin-left: -22px; padding: 0; border: 0; background: none; display: grid; place-items: center; cursor: pointer`, dot: `width: ${m === moment ? 18 : 12}px; height: ${m === moment ? 18 : 12}px; border-radius: 50%; background: #f07a28; box-shadow: 0 0 0 ${m === moment ? 5 : 0}px rgba(240,122,40,0.22); transition: width .2s, height .2s, box-shadow .2s` })),
      threads: [{ name: 'Resting heart', n: `${Math.round(is[3])}`, unit: 'beats a minute', ...thread(3) }, { name: 'Sleep', n: hours(is[4]), unit: 'hours a night', ...thread(4) }],
      ticks: sp.ticks.map((t, i) => ({ label: label(t), box: `position: absolute; left: ${frac(t)}; white-space: nowrap; transform: translateX(${i === 0 ? '0' : i === sp.ticks.length - 1 ? '-100%' : '-50%'})` })),
      guessed: s.span === 'Life', veil: `position: absolute; left: 0; top: 0; bottom: 0; width: ${frac(SENSORS)}; box-sizing: border-box; border-right: 2px dashed var(--nm); background: var(--nv); pointer-events: none`
    };
    const savedText = { account: 'Saved to your account. Only you can see it.', wait: 'Saving to your account…', here: 'Saved in this browser only.', full: 'Your storage is full. New changes stay in this browser.' }[s.saved];
    const nu = {
      tabs: ['Now', 'Partner', 'Body', 'Mind', 'Breath', 'Dreams', 'Home'].map((label) => ({ label, on: s.tab === label, fw: s.tab === label ? 700 : 500, ink: s.tab === label ? 'var(--ni)' : 'var(--nm)', pick: () => { this.stopDream(); this.setState({ tab: label }); if (label === 'Dreams') this.cue(d); } })),
      reading: s.reading, readingLabel: this.wh('neura')[0] < 780 ? '' : s.reading ? 'Stop reading' : 'Paused', readingSay: s.reading ? 'Stop reading' : 'Start reading again', tabPad: this.wh('neura')[0] < 780 ? 9 : 14, tabSize: this.wh('neura')[0] < 780 ? 16 : 17, readGap: this.wh('neura')[0] < 780 ? 0 : 8, dot: s.reading ? '#1f9d63' : '#aeb8c2', flipReading: () => { this.stopDream(); this.setState({ reading: !s.reading, scrub: null }); },
      isPaused: off && s.tab !== 'Home', isNow: !off && s.tab === 'Now', isBody: !off && s.tab === 'Body', isMind: !off && s.tab === 'Mind', isDreams: !off && s.tab === 'Dreams',
      signals: SIGNALS.map((name, i) => { const x = Math.max(4, Math.min(96, 50 + (lv.levels[i] - 100) * (i === 4 ? 0.52 : 1.02))), diff = Math.round(lv.levels[i] - 100); return { name, text: i === 4 && diff < -60 ? 'asleep until night' : Math.abs(diff) < 4 ? 'as usual' : `${Math.abs(diff)}% ${diff > 0 ? 'above' : 'below'} usual`, bar: `position: absolute; top: 8px; height: 4px; border-radius: 2px; left: ${Math.min(50, x)}%; width: ${Math.abs(x - 50)}%; background: ${markOf(feel, this.dark)}; transition: left .5s, width .5s, background 1.5s`, knob: `position: absolute; top: 3px; left: ${x}%; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; background: ${markOf(feel, this.dark)}; box-shadow: 0 0 0 3px var(--nb); transition: left .5s, background 1.5s` }; }),
      ribbon: `linear-gradient(90deg, ${DAY.slice(0, -1).map(([from, id], i) => { const to = DAY[i + 1][0], c = { tired: '#8a5560', calm: '#3fc4b6', focused: '#3f76ff', joyful: '#ffa53c', tense: '#ee3b45' }[id]; return `${c} ${place(from + (i ? 0.45 : 0))}, ${c} ${place(to - 0.45)}`; }).join(', ')})`,
      minute, scrub: (e) => this.setState({ scrub: Number(e.target.value) / 60 }), scrubbing: s.scrub !== null, backToNow: set({ scrub: null }),
      dayNote: s.scrub === null ? `It’s ${clockOf(minute)}. Drag to feel the day again, or see what may come.` : this.hour > real ? `${clockOf(minute)}. This is only a guess, from your last ninety days.` : `${clockOf(minute)}. The whole desktop is replaying that moment.`,
      changes: (s.adapt ? feel.changes : ['Nothing. Your desktop stays the same whatever you feel.']).map((text) => ({ text })),
      h: history,
      vitals: [{ n: Math.round(lv.bpm), label: 'heartbeats a minute' }, { n: Math.round(lv.bpm / 4.7), label: 'breaths a minute' }, { n: `${coreAt(this.hour).toFixed(1)}°`, label: 'core temperature' }, { n: '7:24', label: 'hours asleep' }],
      made: MADE.map(([label, n, tint, ink], i) => ({ label, n, bar: `flex: ${n} 1 0; min-width: 0; background: ${tint}; color: ${ink}; border-radius: ${i === 0 ? '14px 4px 4px 14px' : i === 3 ? '4px 14px 14px 4px' : '4px'}`, cap: `flex: ${n} 1 0; min-width: 0; line-height: 1.3` })),
      age: `You’re ${now.getFullYear() - BORN}. Your body is closer to ${now.getFullYear() - BORN - 3}.`,
      gut: Mind.SPECIES.map((name, i) => ({ name, n: GUT[i], tint: Mind.TINT[i], line: ['M7 7H15', 'M4 9Q11 3.500 18 8.500', 'M11 13V8L6 3M11 8L16 2.500', 'M7.400 7H7.800M14.200 7H14.600', 'M1.500 10L6.500 8.500M9.500 7.700L13.500 6.500M16.500 5.600L20.500 4.500'][i], fat: [6.500, 4.400, 3.400, 6.200, 2.600][i], does: GUT_DOES[i][0], state: GUT_DOES[i][1] })),
      bands: WAVES.map(([name, means]) => ({ name, means })), nowLine: `M${(this.hour / 24) * 860} 0V210`,
      lines: s.tab === 'Mind' ? CURVES.map(([i, tint]) => ({ name: SIGNALS[i], tint, d: graph(i) })) : []
    };
    const dr = {
      title: d ? d.title : 'No dreams kept', line: !d ? 'You’ve let all of them go. Tonight will bring new ones.' : made ? line : making ? 'This takes a few seconds. You can watch it come back.' : `You slept through this one from ${d.from} to ${d.to}. Neura kept the pieces, but hasn’t put them together.`,
      raw: d && !made && !making, making, ready: !!made && !making, rawNote: d ? `${night(d)}, ${d.from} to ${d.to}` : '', make: () => this.rebuild(d), step: STEPS[Math.min(3, Math.floor((s.making || 0) * 4))], pct: `${Math.round((s.making || 0) * 100)}%`,
      playLabel: s.dreaming ? 'Pause' : 'Play', icon: s.dreaming ? 'M5 3.5h4.2v15H5ZM12.8 3.5H17v15h-4.200Z' : 'M5.500 3l13 8-13 8Z', play: () => (s.dreaming ? this.stopDream() : this.playDream()), at: Math.round(s.dreamAt * 10), seek: (e) => { Mind.dream.t = Number(e.target.value) / 10; this.setState({ dreamAt: Mind.dream.t }); }, clock: `${mmss(Math.floor(s.dreamAt))} / ${mmss(LENGTH)}`,
      mute: s.mute, muteLabel: s.mute ? 'Turn the sound on' : 'Turn the sound off', muteInk: s.mute ? '#aeb8c2' : 'var(--ni)', flipMute: () => { Mind.hum(s.dreaming && s.mute, s.vol / 160); this.setState({ mute: !s.mute }); },
      enter: () => { this.setState({ inside: true }); this.playDream(); }, noGl: !Mind.works, src: d ? `img/dream-${d.scene}.jpg` : '', still: `position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; border-radius: 24px; filter: blur(${made ? 0 : 18}px)`,
      list: kept.map((x) => ({ title: x.title, when: night(x) + (s.made.includes(x.id) ? '' : ', in pieces'), src: `img/dream-${x.scene}.jpg`, haze: s.made.includes(x.id) ? 'none' : 'blur(5px) saturate(.6)', on: x === d, bg: x === d ? 'var(--nf)' : 'transparent', pick: () => { this.stopDream(); this.setState({ dream: x.id, dreamAt: 0, making: null }); this.cue(x); } })),
      seeds: (d ? d.seeds : []).map((text) => ({ text })), forget: () => { if (!d) return; this.stopDream(); const left = kept.filter((x) => x !== d); this.setState({ forgot: [...s.forgot, d.id], dream: left[0] ? left[0].id : '', dreamAt: 0, making: null }); this.cue(left[0]); },
      undo: s.forgot.length > 0, remember: () => { const id = s.forgot[s.forgot.length - 1]; this.stopDream(); this.setState({ forgot: s.forgot.slice(0, -1), dream: id, dreamAt: 0, making: null }); this.cue(DREAMS.find((x) => x.id === id)); }
    };
    const noteOn = !!s.tip && !s.locked && !s.wedit, noteX = this.W / 2 - (this.dockSize() * IDS.length + 14 * (IDS.length + 1)) / 2;
    // ---------- news
    const paper = s.reading && s.adapt && !s.newsPlain ? PAPER[this.moodId] : null, story = STORIES.find((x) => x.id === s.story);
    const inOrder = paper ? [...paper.order.map((id) => STORIES.find((x) => x.id === id)), ...STORIES.filter((x) => !paper.order.includes(x.id))] : STORIES.slice().sort((x, y) => !!x.heavy - !!y.heavy || 0);
    const plain = ['dyson', 'mars', 'letter', 'glacier', 'storm', 'whale', 'moon', 'ward', 'sea', 'school', 'dark', 'fire', 'speech', 'snow', 'weed', 'bees', 'lift', 'unread', 'ferry', 'chess'].map((id) => STORIES.find((x) => x.id === id));
    const topical = (paper ? inOrder : plain).filter((x) => s.section === 'Today' || x.topic === s.section), held = paper && paper.wait && !s.newsHeavy ? topical.filter((x) => x.heavy) : [], shownNews = topical.filter((x) => !held.includes(x));
    const card = (x, i) => ({ ...x, pic: x.src ? 'block' : 'none', src: x.src || 'img/live.jpg', meta: `${x.from}. ${x.mins} min`, rule: i ? '1px solid var(--line)' : '0', open: () => { this.setState({ story: x.id }); if (this.paperEl) this.paperEl.scrollTop = 0; } });
    // The front page: the lead story, with the rest dealt out to whichever column is shortest, so that they all end together
    const sheet = (() => {
      const wide = this.wh('news')[0] - 56, rest = shownNews.slice(1), many = Math.min(wide >= 1300 ? 4 : wide >= 820 ? 3 : wide >= 680 ? 2 : 1, rest.length < 6 ? 2 : 9), flex = many === 2 ? 1.5 : Math.max(1, many - 1), gap = 34, sums = !(paper && !paper.sums), side = many > 1 ? (wide - gap * (many === 2 ? 1 : many - 1)) / (many === 2 ? 2.5 : many) : 0, main = many > 1 ? wide - side - gap : wide, inner = Math.max(1, many - 1), each = (main - gap * (inner - 1)) / inner;
      const lines = (text, w, size) => Math.ceil((text.length * size * 0.44) / w), tall = (x, w) => (x.src ? w * 0.625 + 12 : 0) + lines(x.title, w, 24) * 27 + (sums && !x.src ? lines(x.sum, w, 16) * 22.4 + 7 : 0) + 28 + 36, top = shownNews[0], first = top ? (top.src ? main * 0.5625 + 16 : 0) + lines(top.title, main, 46) * 47 + (sums ? lines(top.sum, Math.min(620, main), 18) * 26 + 10 : 0) + 57 : 0;
      // A small section: the lead lies on its side, with the others in a row below it
      if (rest.length <= 4 && wide >= 680) return { leadShow: 'flex', leadPic: '58%', leadDrop: 0, leadGap: 34, leadFlex: 1, hasSide: false, side: [], under: rest.map((x) => ({ list: [{ ...card(x, 1), rule: '0', pad: 0, sums: sums && !x.src ? 'block' : 'none' }] })) };
      const cols = [...Array.from({ length: inner }, () => ({ h: first, w: each, list: [] })), ...(many > 1 ? [{ h: 0, w: side, list: [] }] : [])]; for (const x of rest) { const c = cols.reduce((a, b) => (b.h < a.h - 1 ? b : a)); c.list.push({ ...card(x, 1), rule: c.list.length ? '1px solid var(--line)' : '0', pad: c.list.length ? 16 : 0, sums: sums && !x.src ? 'block' : 'none' }); c.h += tall(x, c.w); }
      return { leadShow: 'block', leadPic: '100%', leadDrop: 16, leadGap: 26, leadFlex: flex, hasSide: many > 1, side: many > 1 ? cols[cols.length - 1].list : [], under: cols.slice(0, inner) };
    })();
    const ne = {
      ...sheet,
      front: !story, reading: !!story, top: (this.paperRef ||= (el) => { this.paperEl = el; }), back: () => { this.setState({ story: '' }); if (this.paperEl) this.paperEl.scrollTop = 0; },
      sections: ['Today', 'Space', 'Earth', 'Science', 'Culture'].map((x) => ({ label: x, on: s.section === x, fw: s.section === x ? 700 : 500, ink: s.section === x ? 'var(--ink)' : 'var(--mut)', pick: set({ section: x, newsHeavy: false }) })),
      why: paper ? paper.why : s.newsPlain && s.reading && s.adapt ? 'This is the same order everyone else sees.' : 'Neura isn’t choosing for you. This is the order everyone sees.', canPlain: s.reading && s.adapt, flipPlain: set({ newsPlain: !s.newsPlain, newsHeavy: false }), plainLabel: s.newsPlain ? 'Order by my mood' : 'See the usual order',
      sums: paper && !paper.sums ? 'none' : 'block', lead: shownNews.slice(0, 1).map(card),
      waiting: held.length > 0, waitLabel: `Show ${held.length} heavier ${held.length === 1 ? 'story' : 'stories'}`, showHeavy: set({ newsHeavy: true }),
      a: story ? card(story, 0) : { pic: 'none', src: 'img/live.jpg', alt: '', title: '', meta: '', felt: '' }, live: !!story && story.id === 'mars' && Mind.works, hasFacts: !!(story && story.facts), facts: story && story.facts ? story.facts.map(([n, label]) => ({ n, label })) : [], paras: story ? story.body.map((text) => ({ text })) : [], felt: !!story && s.reading
    };
