// ---------- music. Tracks are [title, artist, cover, seconds]; the first four are the ones each mood lines up
const cover = (c) => SMALL[c] || `img/${c}.jpg`;
const SHELF = [
  { title: 'Slow Heat', by: 'Night Ferry', year: 2126, art: 'b7', good: ['joyful'], songs: [['Slow Heat', 245], ['Paper Tickets', 198], ['Eleven Rooms', 231], ['Ask Me at the Door', 217], ['Ember, Ember', 264]] },
  { title: 'Going Up', by: 'Tin Elevator', year: 2122, art: 'live', good: ['joyful'], songs: [['Going Up', 203], ['Room for Two', 194], ['Gravity, Please', 187], ['Nine Hundred Floors', 226]] },
  { title: 'First Window', by: 'Arcadia Choir', year: 2127, art: 'news-mars', good: ['joyful', 'calm'], songs: [['First Window', 233], ['Dust', 201], ['The Lemon Tree Is Sulking', 176], ['Blue at the Edges', 288]] },
  { title: 'Eleven Seconds', by: 'North Atlantic', year: 2127, art: 'news-whale', good: ['calm', 'tense', 'tired'], songs: [['Eleven Seconds', 11], ['The Answer', 342], ['Below the Weather', 415]] },
  { title: 'Polar Hours', by: 'The Long Signal', year: 2124, art: 'b5', good: ['focused', 'tired'], songs: [['Polar Hours', 268], ['One Thing at a Time', 372], ['Forty Minutes', 401], ['Snow on the Antenna', 296]] },
  { title: 'Copper Water', by: 'Night Ferry', year: 2123, art: 'b8', good: ['calm', 'tense'], songs: [['Copper Water', 212], ['Low Tide Radio', 256], ['Rain on the Lagoon', 187], ['Hold the Rail', 239]] },
  { title: 'Last Light', by: 'Marta Ruiz Trio', year: 2125, art: 'b2', good: ['tired', 'calm'], songs: [['Last Light', 304], ['The Long Table', 221], ['Lamps Out', 268], ['Signal Delay', 253]] },
  { title: 'Quiet Green', by: 'Oda Lind', year: 2121, art: 'b3', good: ['tense', 'focused'], songs: [['Quiet Green', 312], ['Moss', 284], ['Breathe Out', 240]] },
  { title: 'Clear for Miles', by: 'The Long Signal', year: 2119, art: 'news-sea', good: ['focused'], songs: [['Clear for Miles', 330], ['No Horizon', 298], ['Glass Morning', 274]] }
];
const TRACKS = [['Slow Heat', 'Night Ferry', 'b7', 245], ['Copper Water', 'Night Ferry', 'b8', 212], ['Last Light', 'Marta Ruiz Trio', 'b2', 304], ['Polar Hours', 'The Long Signal', 'b5', 268]];
SHELF.forEach((a) => { a.list = a.songs.map(([title, len]) => { let i = TRACKS.findIndex((t) => t[0] === title); if (i < 0) i = TRACKS.push([title, a.by, a.art, len]) - 1; return i; }); });
const ALL_SONGS = SHELF.flatMap((a) => a.list), SINGERS = [...new Set(SHELF.map((a) => a.by))].sort((x, y) => x.replace('The ', '').localeCompare(y.replace('The ', '')));
const albumOf = (i) => SHELF.findIndex((a) => a.list.includes(i));
const HEAR = {
  calm: 'You’re calm. None of these will disturb that.', focused: 'You’re focused, so here’s music without words.', joyful: 'You’re joyful. This is the loud end of the shelf.',
  tired: 'You seem tired. These get quieter as they go.', tense: 'You seem tense. These are slow and take their time.'
};
//@VIEW@
    // ---------- music
    const small = this.wh('music')[0] < 600 || this.wh('music')[1] < 420, roomy = this.wh('music')[0] > 760;
    const song = (list) => (i, n) => ({ n: n + 1, title: TRACKS[i][0], by: TRACKS[i][1], album: SHELF[albumOf(i)].title, src: cover(TRACKS[i][2]), len: mmss(TRACKS[i][3]), on: i === s.track, fw: i === s.track ? 700 : 500, ink: i === s.track ? 'var(--acc)' : 'var(--ink)', beat: i === s.track && s.playing ? 'running' : 'paused', bars: i === s.track ? 'flex' : 'none', num: i === s.track ? 'none' : 'block', play: () => (i === s.track ? this.setState({ playing: !s.playing }) : this.hear(i, list)) });
    const count = (n, one, many) => `${n} ${n === 1 ? one : many}`, long = (list) => count(Math.round(list.reduce((sum, i) => sum + TRACKS[i][3], 0) / 60), 'minute', 'minutes');
    const record = (a) => ({ title: a.title, by: a.by, year: a.year, src: cover(a.art), info: `${a.year}. ${count(a.list.length, 'song', 'songs')}, ${long(a.list)}`, open: () => this.browse({ record: SHELF.indexOf(a), singer: who }), play: () => (a.list.includes(s.track) ? this.setState({ playing: !s.playing }) : this.hear(a.list[0], a.list)), label: a.list.includes(s.track) && s.playing ? 'Pause' : 'Play', icon: a.list.includes(s.track) && s.playing ? 'M5 3.5h4.2v15H5ZM12.8 3.5H17v15h-4.200Z' : 'M5.500 3l13 8-13 8Z' });
    const wanted = plainText(s.tune), asks = wanted.length > 0, shelf = asks ? SHELF.filter((a) => plainText(`${a.title} ${a.by}`).includes(wanted)) : SHELF, songsHere = asks ? ALL_SONGS.filter((i) => plainText(`${TRACKS[i][0]} ${TRACKS[i][1]}`).includes(wanted)) : ALL_SONGS;
    const picks = s.reading ? SHELF.filter((a) => a.good.includes(this.moodId)) : [SHELF[0], SHELF[6], SHELF[4]], one = SHELF[s.record], who = SINGERS.includes(s.singer) ? s.singer : '', inside = !asks && (!!one || !!who), at = (t) => !asks && !inside && s.shelf === t;
    const mu = {
      small, big: !small, top: (this.shelfRef ||= (el) => { this.shelfEl = el; }), tune: s.tune, find: (e) => { this.setState({ tune: e.target.value }); if (this.shelfEl) this.shelfEl.scrollTop = 0; }, roomy: roomy ? 'block' : 'none', cols: roomy ? '34px 44px minmax(0, 1.3fr) minmax(0, 1fr) 52px' : '34px 44px minmax(0, 1fr) 52px', field: roomy ? 220 : 150,
      tabs: ['For now', 'Albums', 'Songs', 'Artists'].map((x) => ({ label: x, on: !asks && s.shelf === x, fw: !asks && s.shelf === x ? 700 : 500, ink: !asks && s.shelf === x ? 'var(--ink)' : 'var(--mut)', pick: () => this.browse({ shelf: x }) })),
      now: at('For now'), albums: at('Albums'), songs: at('Songs'), artists: at('Artists'), record: !asks && !!one, singer: !asks && !one && !!who, asks,
      why: s.reading ? HEAR[this.moodId] : 'Neura isn’t choosing for you. These are the ones you play most.', first: picks.slice(0, 1).map(record), more: picks.slice(1).map(record),
      firstSongs: picks[0].list.map(song(picks[0].list)), hasMore: picks.length > 1,
      shelf: shelf.map(record), list: songsHere.map(song(songsHere)), noShelf: asks && !shelf.length && !songsHere.length, someShelf: asks && shelf.length > 0, someSongs: asks && songsHere.length > 0,
      people: SINGERS.map((name) => { const own = SHELF.filter((a) => a.by === name); return { name, src: cover(own[0].art), info: `${count(own.length, 'album', 'albums')}, ${count(own.reduce((n, a) => n + a.list.length, 0), 'song', 'songs')}`, open: () => this.browse({ singer: name }) }; }),
      a: record(one || SHELF[0]), aSongs: (one || SHELF[0]).list.map(song((one || SHELF[0]).list)), toSinger: () => this.browse({ singer: (one || SHELF[0]).by }),
      who, theirs: SHELF.filter((a) => a.by === who).map(record), back: () => this.browse(one && who ? { singer: who } : {}), backLabel: one && who ? who : { 'For now': 'For now', Albums: 'All albums', Songs: 'All songs', Artists: 'All artists' }[s.shelf], inside, outside: !inside,
      at: s.at, end: t[3], seek: (e) => this.setState({ at: Number(e.target.value) }), toAlbum: () => this.browse({ record: albumOf(s.track) })
    };
