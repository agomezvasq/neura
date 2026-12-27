
// ---------- today's advice: what to do, from the body, the hour and the weather outside
const WALKED = [[0, 0], [7, 0], [9, 1900], [12, 3300], [14.5, 5200], [17, 5600], [19.5, 8100], [22, 9000], [24, 9000]];
const along2 = (table, h) => { const i = Math.max(1, table.findIndex(([at]) => at >= h)), [a, x] = table[i - 1], [b, y] = table[i]; return x + (y - x) * Math.max(0, Math.min(1, (h - a) / (b - a || 1))); };
const outside = (h) => ({ temp: Math.round(16 + 6 * Math.cos(((h - 14) / 24) * 2 * Math.PI) - (h > 15.5 && h < 19 ? 2 : 0)), rain: h >= 15.5 && h < 17 });
const BREATHER = {
  calm: ['Do nothing for 10 minutes', 'You’re at ease. Don’t fill it.'], focused: ['Look up for a minute', 'You’ve been still for an hour and a half.'], joyful: ['Call someone you like', 'Good moods last longer when they’re shared.'],
  tired: ['Dim the lights now', 'Melatonin is rising. Let it.'], tense: ['Breathe out slowly for 3 minutes', 'Longer out than in. It brings cortisol down.']
};
// ---------- partner. Everything here is shared by both, and stops for both when either of them says so
const MATE = 'Inés', HERS = [[0, 'tired'], [7, 'calm'], [10, 'focused'], [13, 'calm'], [16, 'tired'], [20, 'calm'], [22.5, 'tired'], [24, 'tired']], MATE_WHY = {
  calm: 'Her breathing is slow and she’s had an easy hour.', focused: 'She’s been deep in one thing for a while. It can probably wait.', joyful: 'She’s lit up. Ask her why.', tired: 'She slept 5 hours and 50 minutes, and her serotonin is low.', tense: 'Her pulse is up and her shoulders are tight.'
};
const herMood = (h) => HERS.reduce((f, [from, id]) => (h >= from ? id : f), 'tired');
const herLevels = (h) => { const near = [-0.8, -0.4, 0, 0.4, 0.8].map((d) => MOODS[herMood(Math.max(0, Math.min(23.9, h + d)))]); return [0, 1, 2, 3, 4].map((i) => near.reduce((t, m) => t + m.levels[i], 0) / near.length + 3 * Math.sin(h * 1.7 + i * 2.6)); };
const PHASES = [
  { to: 5, name: 'Her period', tint: '#c8452f', text: 'Energy is often lowest on the first two days, and cramps are common.', tip: 'Warmth helps more than advice. Take dinner off her hands.' },
  { to: 11, name: 'After her period', tint: '#e0d8c6', text: 'Oestrogen climbs, and energy usually climbs with it.', tip: 'A good week to plan something new together.' },
  { to: 16, name: 'Fertile days', tint: '#2f7f95', text: 'Ovulation is most likely around day 14.', tip: 'Talk about what you both want. This is an estimate, not birth control.' },
  { to: 28, name: 'Before her period', tint: '#f2b84b', text: 'Sleep can get lighter in the last days, and small things can weigh more.', tip: 'Keep the evenings quiet. And don’t put her feelings down to her cycle. Ask.' }
];
const phaseOf = (n) => PHASES.find((p) => n <= p.to), cycleDay = (d) => ((Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + 5) % 28) + 1;
// Where a mood sits: how pleasant it feels, and how much energy it has. Calm is the soft place both can drift toward
// Small drawings for the rectangles, each in its own colour
const ICONS = {
  shoe: ['#2f9e6e', 'M3 16.500v-7c1.500 1 3.200.8 4.200-.6L8.500 7l3.600 4.200 5.600 1.700c1.900.6 3.300 2 3.300 3.600v1.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1ZM3 16h18M12.100 11.200l-1.700 1.300M14.800 12l-1.500 1.400'],
  sun: ['#e0930f', 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8ZM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400'],
  wind: ['#2aa5a0', 'M3 9h10.500a2.500 2.500 0 1 0-2.400-3.200M3 13h15a2.500 2.500 0 1 1-2.400 3.200M3 17h7.500a2 2 0 1 1-1.900 2.600'],
  book: ['#cf6a3c', 'M12 6.500C10 5 7 4.500 3.500 4.700v13.600c3.500-.2 6.500.3 8.500 1.900 2-1.600 5-2.100 8.500-1.900V4.700C17 4.500 14 5 12 6.500ZM12 6.500v13.700'],
  moon: ['#6f74e6', 'M20 14.200A8.200 8.200 0 1 1 9.800 4a6.600 6.600 0 0 0 10.200 10.200Z'],
  heart: ['#e2503a', 'M12 20C6.500 16.200 3.500 12.900 3.500 9.200A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.500 2.400c0 3.700-3 7-8.500 10.800Z'],
  house: ['#3f82e8', 'M4 10.800 12 4l8 6.800V19a1 1 0 0 1-1 1h-4.500v-5.500h-5V20H5a1 1 0 0 1-1-1Z'],
  note: ['#b56bd0', 'M5 4.500h14v10.500l-4.500 4.500H5ZM14.500 19.500V15H19M8.500 9h7M8.500 12.500h4'],
  chat: ['#3f82e8', 'M4 5.500h16v11h-8.500L7 20.500v-4H4Z'],
  you: ['#b56bd0', 'M12 4a3.800 3.800 0 1 0 0 7.600A3.800 3.800 0 0 0 12 4ZM4.500 20c.6-4 3.700-6 7.500-6s6.900 2 7.500 6'],
  lamp: ['#e0930f', 'M8 4h8l3 8H5ZM12 12v7.500M8.500 19.500h7'],
  eye: ['#3f82e8', 'M2.500 12C5 7.800 8.300 5.800 12 5.800s7 2 9.500 6.200c-2.500 4.200-5.800 6.200-9.500 6.200S5 16.200 2.500 12ZM12 9.200a2.800 2.800 0 1 0 0 5.600a2.800 2.800 0 0 0 0-5.600Z'],
  leaf: ['#2f9e6e', 'M5 19C4 10 9 5 20 4.500 20 15 15 20 7 17.500M5 19c2-5 5-7.500 9-9'],
  phone: ['#2f9e6e', 'M6.500 3.800h3l1.500 4-2 1.500c1 2.300 2.700 4 5 5l1.500-2 4 1.500v3c0 1.200-.9 2-2 2C10.500 18.300 5 12.500 4.500 5.800c0-1.100.9-2 2-2Z'],
  bean: ['#2f9e6e', 'M7.500 4.200c4-1.400 8.700 1.200 10.300 5.700 1.500 4.300-.2 8.700-3.900 10-2.600.900-4.700-.6-4.500-3.200.2-2.300-.7-3.600-2.900-4.300-2.500-.8-3.800-2.300-3.300-4.500.4-1.800 2-3 4.300-3.700Z'],
  sprout: ['#6d9a1f', 'M12 20.500V11M12 13.500C12 9 8.800 6.500 3.800 6.500 3.800 11 7 13.500 12 13.500ZM12 11c0-4 3-6.800 8.200-6.800C20.200 8.500 17 11 12 11Z'],
  bowl: ['#3f82e8', 'M3.500 11.500h17c0 4.700-3.300 8-8.500 8s-8.500-3.300-8.500-8ZM8.500 8.500c0-1.500 1.300-1.500 1.300-3M13 8.500c0-1.500 1.300-1.500 1.300-3'],
  days: ['#cf6a3c', 'M5 6h14v13.500H5ZM5 10.500h14M9 3.500V7.500M15 3.500V7.500M9.300 15l2 2 3.600-3.600'],
  warm: ['#e2503a', 'M14 13.600V6a2 2 0 1 0-4 0v7.600a4.200 4.200 0 1 0 4 0ZM12 9.500v7']
};
const pic = (name) => ({ tint: ICONS[name][0], line: ICONS[name][1] });
const REST_PIC = { calm: 'leaf', focused: 'eye', joyful: 'phone', tired: 'lamp', tense: 'wind' };
const PLACED = { calm: [0.5, -0.32], focused: [0.3, 0.26], joyful: [0.72, 0.62], tired: [-0.34, -0.7], tense: [-0.62, 0.68] };
const placeAt = (h, moodOf) => { const near = Array.from({ length: 27 }, (_, i) => (i - 13) * 0.1).map((d) => PLACED[moodOf(Math.max(0, Math.min(23.9, h + d)))]); return [0, 1].map((i) => near.reduce((t, p) => t + p[i], 0) / near.length + 0.03 * Math.sin(h * 3.1 + i * 2)); };
// Empathy first: what to do with your own mood, how to meet hers, and what to say
const MINE_FIRST = {
  tense: ['Settle yourself first', 'It’s hard to hear anyone with your heart going this fast. Three slow minutes, then go to her.', 'breath'], tired: ['Say that you’re tired too', 'It’s kinder than going quiet. She won’t have to guess.'], joyful: ['Bring it in gently', 'Sit down next to her before you share your good mood.'],
  focused: ['Put the work down, all of it', 'Ten minutes of you is worth more than an hour of half of you.'], calm: ['Lend her your calm', 'Slow breathing is catching. Sit close, and don’t say much.']
};
const MEET_HER = {
  tired: ['Ask what she needs. Don’t guess', '“You look worn out. Would you like company, or quiet?”'], tense: ['Let her finish', 'Don’t fix it yet. “That sounds hard. What was the worst part?”'], calm: ['Thank her for something small', 'Be exact. “You made tea this morning, and I noticed.”'],
  focused: ['Ask before you interrupt', '“Is now a good time, or in an hour?”'], joyful: ['Be curious about it', '“Tell me all of it. What happened then?”']
};
const SYNCED = [0.71, 0.78, 0.83, 0.8, 0.88, 0.91, 0.86, 0.8, 0.66, 0.5];
// The hills outside at one hour, as a picture: sky, sun or moon, three ridges, and rain when it rains
const outlook = (h, wet) => {
  const up = Math.sin(((h - 6) / 12.3) * Math.PI), day = h < 5.2 || h > 19.2 ? 0 : Math.max(0, Math.min(1, (up + 0.12) / 0.42)), low = day > 0 ? 1 - Math.min(1, Math.max(0, up) * 2.1) : 0, w = wet ? 1 : 0, sky = (night, noon, edge, rain) => blend(night, blend(blend(noon, edge, low), rain, w * 0.85), day), hill = (c) => blend(blend(c, '#0a1120', 0.82), blend(c, '#5d6d78', w * 0.45), day);
  return { top: sky('#0a1024', '#2f74bd', '#4c4a86', '#4b5c6d'), mid: sky('#1c2850', '#86bbe2', '#e58f66', '#8596a3'), far: hill('#6f97ae'), near: hill('#3f7d6d'), front: hill('#1f5747'), x: (168 + ((h - 6) / 12.3) * 150).toFixed(0), y: (100 - Math.max(-0.3, up) * 66).toFixed(0), sun: day > 0.04 && !wet ? 1 : 0, moon: day < 0.35 ? (1 - day / 0.35).toFixed(2) : 0, cloud: wet ? 0.9 : day * 0.55, clouds: wet ? '#5f6f7d' : '#ffffff', wet };
};
const HER_STEPS = [[0, 0], [7, 0], [9, 1200], [13, 4100], [16, 5900], [18, 6400], [21, 7100], [24, 7100]];
//@VIEW@
    // ---------- today's advice
    const [paneW] = this.wh('neura'), wideNow = paneW > 900, midNow = paneW > 640, wet = outside(this.hour), h24 = this.hour, did = s.did && s.did.day === dateOf(now) ? s.did.list : [], check = (id) => () => this.setState({ did: { day: dateOf(now), list: did.includes(id) ? did.filter((x) => x !== id) : [...did, id] } });
    const left = Math.round((9000 - along2(WALKED, h24)) / 100) * 100, sunny = h24 >= 6.5 && h24 < 15.5, got = Math.round(along2([[0, 0], [7.5, 0], [8.2, 8], [12.5, 8], [13.2, 14], [24, 14]], h24)), quick = ['tense', 'joyful', 'focused'].includes(this.moodId), comma = (n) => String(n).replace(/(\d)(?=(\d{3})+$)/g, '$1,');
    // Rectangles are plain, with a light edge. Only the ones that hold a picture are filled
    const bare = (span, more = '') => `position: relative; box-sizing: border-box; margin: 0; min-width: 0; grid-column: span ${span}; border: 1px solid var(--nl); border-radius: 6px; background: transparent; color: var(--ni); font: inherit; text-align: left; padding: 15px 17px 14px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; gap: 8px; ${more}`, headed = (size) => `position: relative; display: block; font-size: ${size}px; line-height: 1.12; font-weight: 600; letter-spacing: -0.02em; text-wrap: balance`, noted = 'position: relative; display: block; font-size: 15px; line-height: 1.32; color: var(--nm); text-wrap: pretty';
    const tile = (id, icon, span, head, text, size = 20) => { const on = did.includes(id); return { id, icon: pic(icon), head, text: on ? 'Done today.' : text, on, pick: check(id), box: bare(span, `cursor: pointer; opacity: ${on ? 0.62 : 1}; transition: opacity .25s`), big: headed(size) + (on ? '; max-width: calc(100% - 26px)' : ''), small: noted }; };
    const ad = {
      grid: `display: grid; grid-template-columns: repeat(${wideNow ? 6 : midNow ? 4 : 2}, minmax(0, 1fr)); grid-auto-rows: minmax(${wideNow ? 138 : 132}px, auto); grid-auto-flow: dense; gap: 6px`,
      dream: d ? { title: made ? d.title : 'A dream is waiting', cta: made ? 'Watch it again' : 'Put it back together', when: night(d), src: `img/dream-${d.scene}.jpg`, open: () => { this.stopDream(); this.setState({ tab: 'Dreams' }); this.cue(d); }, box: `position: relative; overflow: hidden; border: 0; padding: 0; min-width: 0; grid-column: ${wideNow ? '5 / span 2' : midNow ? 'span 4' : 'span 2'}; grid-row: ${wideNow ? '1 / span 2' : 'auto'}; ${midNow && !wideNow ? 'min-height: 190px;' : ''} border-radius: 6px; background: #1b2030; color: #ffffff; font: inherit; text-align: left; cursor: pointer`, pic: `position: absolute; left: ${made ? 0 : -14}px; top: ${made ? 0 : -14}px; width: calc(100% + ${made ? 0 : 28}px); height: calc(100% + ${made ? 0 : 28}px); object-fit: cover; filter: ${made ? 'none' : 'blur(9px) saturate(.85)'}` } : null, hasDream: !!d, bodyCol: paneW > 840 ? 'flex: none; width: 300px' : 'flex: 1 1 100%; min-width: 0', fit: [['Balance', 8, 'You held one leg for 38 seconds'], ['Endurance', 7, 'Your runs are paying off'], ['Strength', 6, 'Legs first, then arms'], ['Flexibility', 3, 'Your shoulders are stiff']].map(([name, n, why]) => ({ name, why, n: `better than ${n} in 10`, bar: `display: block; width: ${n * 10}%; height: 100%; border-radius: 3px; background: ${n > 6 ? '#2f9e6e' : n > 4 ? '#e0930f' : '#e2503a'}` })),
      work: (() => {
        const soft = ['tired', 'tense'].includes(this.moodId), plan = soft ? [['w-neck', 'Roll your shoulders', '1 min'], ['w-chest', 'Open your chest in a doorway', '2 min'], ['w-cat', 'Arch and round your back', '10 times'], ['w-hips', 'Stretch your hips', '2 min'], ['w-legs', 'Legs up the wall', '4 min']]
          : [['w-warm', 'March and swing your arms', '3 min'], ['w-squat', 'Squats', '3 × 12'], ['w-push', 'Push-ups, on your knees if you like', '3 × 10'], ['w-row', 'Rows with a band', '3 × 12'], ['w-plank', 'Plank', '3 × 30 s'], ['w-neck', 'Stretch your shoulders', '2 min']];
        const n = plan.filter(([id]) => did.includes(id)).length, all = n === plan.length;
        return { head: soft ? 'A gentle workout' : 'Today’s workout', text: all ? 'All done. Rest well tonight.' : n ? `${n} of ${plan.length} done.` : soft ? 'About 10 minutes. You don’t need more today.' : 'About 22 minutes, with extra care for your shoulders.', bar: `display: block; height: 100%; width: ${(n / plan.length * 100).toFixed(1)}%; border-radius: 2px; background: #2f9e6e; transition: width .35s cubic-bezier(.3,.7,.3,1)`,
          list: plan.map(([id, name, much]) => { const on = did.includes(id); return { name, much, on, pick: check(id), box: `flex: none; width: 22px; height: 22px; box-sizing: border-box; border-radius: 7px; border: 1.700px solid ${on ? '#2f9e6e' : 'var(--nm)'}; background: ${on ? '#2f9e6e' : 'transparent'}; display: grid; place-items: center; transition: background .15s, border-color .15s`, tick: on ? 1 : 0, words: `flex: 1; min-width: 0; line-height: 1.3; ${on ? 'color: var(--nm); text-decoration: line-through; text-decoration-thickness: 1px' : ''}` }; }) };
      })(),
      gutTips: [
        { icon: pic('bean'), head: 'Eat beans or lentils today', text: 'You had 19 of 30 grams of fibre yesterday.' },
        { icon: pic('sprout'), head: 'Try 3 new plants this week', text: 'You’re at 17 kinds. Nuts, herbs and spices count too.' },
        { icon: pic('bowl'), head: 'Add yogurt, kefir or kimchi', text: 'A small bowl a day brings more variety.' }
      ].map((t) => ({ ...t, box: bare(1, 'min-height: 138px;') })), gutGrid: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(168px, 1fr)); gap: 6px; margin-top: 12px', breathBox: bare(2, `${wideNow ? 'grid-column: 1 / span 2; grid-row: 2 / span 2' : `grid-row: ${midNow ? 'span 2' : 'auto'}`}; min-height: ${midNow ? 0 : 300}px; align-items: stretch; cursor: pointer`), openBreath: () => { this.stopDream(); this.setState({ tab: 'Breath' }); }, warmBox: bare(midNow && !wideNow ? 4 : 2, 'align-items: stretch; cursor: pointer'), openBody: () => { this.stopDream(); this.setState({ tab: 'Body' }); }, warm: pic('warm'), wind: pic('wind'), days: pic('days'), beat: pic('heart'), head21: headed(21), note15: noted,
      sky: outlook(h24, wet.rain), coat: { on: did.includes('coat'), pick: check('coat'), box: `position: relative; overflow: hidden; border: 0; margin: 0; min-width: 0; grid-column: span 2; border-radius: 6px; background: #22384c; color: #ffffff; font: inherit; text-align: left; padding: 15px 17px 14px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; gap: 8px; cursor: pointer`, head: `${wet.temp}°${wet.rain ? ', raining' : h24 >= 19 || h24 < 6 ? ', clear' : ', dry'}`, text: did.includes('coat') ? 'You’re dressed for it.' : wet.rain ? 'Take the raincoat. It stops at 5:00 PM.' : h24 >= 11 && h24 < 15.5 ? 'Carry an umbrella. Rain from 3:30 PM.' : h24 < 11 ? 'Wear a jacket. It’ll be 22° by 2:00 PM.' : 'Wear a jacket. It’s windy out.' },
      list: [
        tile('steps', 'shoe', 1, left > 0 ? `${quick ? 'Run' : 'Walk'} ${comma(left)} more steps` : 'All 9,000 steps done', left <= 0 ? 'Rest your legs. You earned it.' : wet.rain ? 'When the rain stops, at 5:00 PM.' : h24 < 15.5 && h24 > 6 ? 'Before the rain, at 3:30 PM.' : h24 >= 22 || h24 <= 6 ? 'Not now. Tomorrow is fine.' : 'The air is clean after the rain.'),
        tile('sun', 'sun', 1, sunny ? `Get ${20 - got} minutes of sun` : 'No sun left today', sunny ? 'Arms out, before 3:30 PM.' : `You got ${got} of 20 minutes.`),
        { ...tile('rest', REST_PIC[this.moodId], 1, ...BREATHER[this.moodId]), ...(this.moodId === 'tense' ? { pick: () => { this.stopDream(); this.setState({ tab: 'Breath' }); setTimeout(() => this.breatheIn('Settle', 3), 60); } } : {}) },
        tile('book', 'book', 2, 'Read 20 pages of “The Quiet Orchard”', 'It slows your heart by six beats. You’re on page 212.', 23),
        tile('bed', 'moon', 1, 'Be asleep by 22:40', 'You slept 7:24. You do best on 7:50.')
      ]
    };
    // ---------- partner
    const pact = s.pact, herId = herMood(h24), her = MOODS[herId], hl = herLevels(h24), tied = lastOf(s.talks[MATE] || PEOPLE[MATE].talk), close2 = tied[2], sorted = s.mended.includes(MATE) || close2 > 0.6, dayNow = cycleDay(now), at28 = s.cycleAt || dayNow, ph28 = phaseOf(at28), untilNext = 29 - dayNow, that = new Date(now.getFullYear(), now.getMonth(), now.getDate() + at28 - dayNow);
    const herPulse = her.bpm + 2 * Math.sin(h24 * 2.1); Mind.mate(her.orb, her.energy, close2, herPulse);
    const same = herId === this.moodId, gaps = hl.map((x, i) => lv.levels[i] - x), far = gaps.slice(0, 4).map((g, i) => [Math.abs(g), i, g]).sort((p, q) => q[0] - p[0])[0], spotOf = (x, i) => Math.max(4, Math.min(96, 50 + (x - 100) * (i === 4 ? 0.52 : 1.02)));
    const meAt = placeAt(h24, moodAt), herAt = placeAt(h24, herMood), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), apart2 = dist(meAt, herAt), myWay = dist(meAt, PLACED.calm), herWay = dist(herAt, PLACED.calm), toMap = ([x, y]) => [150 + x * 118, 104 - y * 84], trailOf = (moodOf) => Array.from({ length: 17 }, (_, k) => toMap(placeAt(Math.max(0, h24 - 4 + k * 0.25), moodOf))).map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(''), talkTo = () => { this.show('messages', { talk: MATE, draft: '' }); }, breathe2 = () => { this.setState({ tab: 'Breath' }); setTimeout(() => this.breatheIn('Settle', 3), 60); };
    const first = this.moodId === 'joyful' && ['joyful', 'calm'].includes(herId) ? ['Tell her what made you happy', 'Good news lasts longer when someone asks about it.'] : MINE_FIRST[this.moodId], advice = [
      [first[0], first[1], first[2] ? breathe2 : null, 'Breathe now'], [...MEET_HER[herId], null, ''],
      !sorted ? ['Say back what you heard', '“You needed a yes about the 24th, and I gave you a maybe.”', talkTo, 'Open the conversation'] : ['calm', 'joyful'].includes(herId) ? ['Leave each other some room', 'You don’t have to feel the same to be close.', null, ''] : [`It’s fine if she stays ${her.word}`, 'Being understood comes before feeling better.', null, '']
    ];
    const stripe = (plan) => plan.slice(0, -1).map(([from, id], i) => { const to = plan[i + 1][0], c = { tired: '#8a5560', calm: '#3fc4b6', focused: '#3f76ff', joyful: '#ffa53c', tense: '#ee3b45' }[id]; return `${c} ${place(from + (i ? 0.45 : 0))}, ${c} ${place(to - 0.45)}`; }).join(', ');
    const weeks = [...SYNCED, close2], pr = {
      on: !off && s.tab === 'Partner' && pact, away: !off && s.tab === 'Partner' && !pact, name: MATE, flip: set({ pact: !pact }), again: set({ pact: true }),
      head: same ? `You’re both ${her.word}` : `${MATE} is ${her.word}`, why: `${MATE_WHY[herId]} ${same ? 'You feel much the same.' : far[0] < 14 ? `You’re ${mood.word}, but not far from her.` : `You’re ${mood.word}: your ${SIGNALS[far[1]].toLowerCase()} is well ${far[2] > 0 ? 'above' : 'below'} hers.`}`,
      rows: SIGNALS.map((name, i) => { const a = spotOf(lv.levels[i], i), b = spotOf(hl[i], i), g = gaps[i]; return { name, text: Math.abs(g) < 9 ? 'close' : `you’re ${g > 0 ? 'higher' : 'lower'}`, bar: `position: absolute; top: 9px; height: 2px; left: ${Math.min(a, b)}%; width: ${Math.abs(a - b)}%; background: var(--nm); opacity: 0.55; transition: left .5s, width .5s`, me: `position: absolute; top: 3px; left: ${a}%; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; background: ${markOf(feel, this.dark)}; box-shadow: 0 0 0 3px var(--nb); transition: left .5s`, she: `position: absolute; top: 3px; left: ${b}%; width: 14px; height: 14px; margin-left: -7px; box-sizing: border-box; border-radius: 4px; background: ${markOf(her, this.dark)}; box-shadow: 0 0 0 3px var(--nb); transition: left .5s` }; }),
      myPulse: `${Math.round(lv.bpm)} beats a minute`, herPulse: `${Math.round(herPulse)} beats a minute`, meDot: `width: 12px; height: 12px; border-radius: 50%; background: ${markOf(feel, this.dark)}`, sheDot: `width: 12px; height: 12px; border-radius: 4px; background: ${markOf(her, this.dark)}`,
      days: Array.from({ length: 28 }, (_, i) => { const n = i + 1, p = phaseOf(n), on = n === at28; return { n: on || n === dayNow || n === 1 || n === 28 ? n : '', on, label: `Day ${n}, ${dateOf(new Date(now.getTime() + (n - dayNow) * 864e5))}. ${p.name}. ${p.text}`, pick: set({ cycleAt: n === dayNow ? 0 : n }), bar: `display: block; width: 100%; height: ${on ? 34 : 22}px; border-radius: 3px; background: ${p.tint}; opacity: ${n > dayNow && !on ? 0.5 : 1}; transition: height .22s cubic-bezier(.3,.8,.3,1), opacity .2s`, tag: `display: block; height: 15px; margin-top: 3px; font-size: 12px; line-height: 15px; text-align: center; font-variant-numeric: tabular-nums; font-weight: ${n === dayNow ? 700 : 400}; color: ${n === dayNow ? 'var(--ni)' : 'var(--nm)'}` }; }),
      ribbons: `linear-gradient(90deg, ${stripe(DAY)}) top / 100% calc(50% - 1.5px) no-repeat, linear-gradient(90deg, ${stripe(HERS)}) bottom / 100% calc(50% - 1.5px) no-repeat`, dayNote: `${s.scrub === null ? `It’s ${clockOf(minute)}` : clockOf(minute)}.`,
      dash: `display: grid; grid-template-columns: repeat(${wideNow ? 6 : midNow ? 4 : 2}, minmax(0, 1fr)); grid-auto-rows: minmax(132px, auto); grid-auto-flow: dense; gap: 6px`,
      mapBox: bare(2, 'grid-row: span 2; align-items: stretch;'), pairHead: myWay < 0.42 && herWay < 0.42 ? 'You’re both close to calm' : apart2 < 0.42 ? 'You’re in the same place' : apart2 < 0.95 ? 'You’re a little apart' : 'You’re far apart right now', pairText: myWay < 0.42 && herWay < 0.42 ? (sorted ? 'Nothing to fix. Enjoy it.' : 'A good moment to talk about the 24th.') : myWay > herWay + 0.12 ? 'You have further to go, so begin with yourself.' : herWay > myWay + 0.12 ? 'She has further to go. Go at her pace.' : 'You’re both about as far from calm. Go together.',
      spots: { mx: toMap(meAt)[0].toFixed(1), my: toMap(meAt)[1].toFixed(1), hx: toMap(herAt)[0].toFixed(1), hy: toMap(herAt)[1].toFixed(1), hsx: (toMap(herAt)[0] - 8).toFixed(1), hsy: (toMap(herAt)[1] - 8).toFixed(1), cx: toMap(PLACED.calm)[0], cy: toMap(PLACED.calm)[1].toFixed(1), mine: trailOf(moodAt), hers: trailOf(herMood), my2: markOf(feel, this.dark), her2: markOf(her, this.dark), tie: `M${toMap(meAt).map((x) => x.toFixed(1)).join(' ')}L${toMap(herAt).map((x) => x.toFixed(1)).join(' ')}` },
      herDay: `${MATE} today`, periodBox: bare(midNow && !wideNow ? 4 : 2, 'align-items: stretch;'),
      dreamBox: `position: relative; overflow: hidden; min-width: 0; min-height: 132px; grid-column: span 2; border-radius: 6px; background: #1b2030; color: #ffffff`, syncBox: bare(2, 'align-items: stretch;'), head21: headed(21), note15: noted,
      hers: [
        { icon: pic('moon'), head: '5:50 asleep', text: 'Two hours less than she needs.' }, { icon: pic('shoe'), head: `${comma(Math.round(along2(HER_STEPS, h24) / 100) * 100)} steps`, text: h24 > 20 ? 'Enough for today.' : 'About what she usually walks.' },
        { icon: pic('heart'), head: `${Math.round(herPulse)} beats a minute`, text: Math.abs(lv.bpm - herPulse) < 5 ? 'Your hearts keep the same time.' : `${Math.abs(Math.round(lv.bpm - herPulse))} ${lv.bpm > herPulse ? 'slower' : 'faster'} than yours.` },
        (() => { const all = [...(here.others || []), ['You', here.room]], room = (all.find(([n]) => n === MATE) || [0, 'Kitchen'])[1], co = all.filter(([n, r]) => n !== MATE && r === room).map(([n]) => (n === 'You' ? 'you' : n)); return { icon: pic('house'), head: `In the ${room.toLowerCase()}`, text: co.length ? `With ${co.join(' and ')}.` : 'On her own.' }; })(),
        { icon: pic('note'), head: 'Sore back. Wants chocolate.', text: `${MATE} added this at noon.`, span: wideNow ? 4 : 2 }
      ].map((t) => ({ ...t, box: bare(t.span || 1) })),
      cycle: at28 === dayNow ? (untilNext > 23 ? `Day ${dayNow} of her period` : `Her period is likely in ${untilNext} days`) : `Day ${at28}. ${ph28.name}`, date: at28 === dayNow ? `Today is day ${dayNow} of about 28.` : `${dateOf(that)}${at28 > dayNow ? ', a guess from her last nine cycles' : ''}.`, phase: ph28.text, tip: ph28.tip, moved: at28 !== dayNow, today: set({ cycleAt: 0 }),
      advice: advice.map(([head, text, open, act], i) => ({ icon: pic(['you', 'heart', 'chat'][i] || 'chat'), head, text, act, pick: open || (() => {}), can: !!open, box: bare(2, `cursor: ${open ? 'pointer' : 'default'};`) })),
      weeks: weeks.map((x, i) => ({ box: `flex: 1; min-width: 0; height: ${Math.round(x * 100)}%; border-radius: 3px; background: ${i === weeks.length - 1 ? KINDS[tied[3]][0] : 'var(--nl)'}; transition: height .6s, background .4s` })), sync: `${pct(close2)} in sync`, trend: close2 < 0.6 ? 'It was 80% three weeks ago.' : 'Back where you usually are.'
    };
