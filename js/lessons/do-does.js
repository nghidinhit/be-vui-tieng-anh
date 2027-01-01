// Bài 1: do, does, do not, does not.
(function () {
  const { pick, shuffle, unique } = App.util;

  // en: đầu câu, mid: giữa câu, pro: đại từ trong câu trả lời ngắn, why: vì sao thuộc đội đó
  const SUBJECTS = [
    { en: 'I', mid: 'I', vi: 'Mình', pic: '🙋', aux: 'do' },
    { en: 'You', mid: 'you', vi: 'Bạn', pic: '🫵', aux: 'do', pro: 'I' },
    { en: 'We', mid: 'we', vi: 'Chúng mình', pic: '🧑‍🤝‍🧑', aux: 'do' },
    { en: 'They', mid: 'they', vi: 'Họ', pic: '👫', aux: 'do', pro: 'they' },
    { en: 'Nam and Lan', mid: 'Nam and Lan', vi: 'Nam và Lan', pic: '👦👧', aux: 'do', pro: 'they', why: 'Nam and Lan là hai bạn, giống <b>they</b>' },
    { en: 'The dogs', mid: 'the dogs', vi: 'Những chú chó', pic: '🐶🐶', aux: 'do', pro: 'they', pet: true, why: 'The dogs là nhiều chú chó, giống <b>they</b>' },
    { en: 'He', mid: 'he', vi: 'Anh ấy', pic: '👦', aux: 'does', pro: 'he' },
    { en: 'She', mid: 'she', vi: 'Cô ấy', pic: '👧', aux: 'does', pro: 'she' },
    { en: 'It', mid: 'it', vi: 'Nó', pic: '🐰', aux: 'does', pro: 'it', pet: true },
    { en: 'Nam', mid: 'Nam', vi: 'Nam', pic: '👦', aux: 'does', pro: 'he', why: 'Nam là một bạn trai, giống <b>he</b>' },
    { en: 'My mother', mid: 'my mother', vi: 'Mẹ mình', askVi: 'Mẹ bạn', askMid: 'your mother', pic: '👩', aux: 'does', pro: 'she', why: 'Mẹ là một người, giống <b>she</b>' },
    { en: 'The cat', mid: 'the cat', vi: 'Chú mèo', pic: '🐱', aux: 'does', pro: 'it', pet: true, why: 'The cat là một con vật, giống <b>it</b>' },
    { en: 'My friends', mid: 'my friends', vi: 'Các bạn mình', askVi: 'Các bạn của bạn', askMid: 'your friends', pic: '🧒👧', aux: 'do', pro: 'they', why: 'Friends là nhiều bạn, giống <b>they</b>' },
    { en: 'My parents', mid: 'my parents', vi: 'Bố mẹ mình', askVi: 'Bố mẹ bạn', askMid: 'your parents', pic: '👨👩', aux: 'do', pro: 'they', why: 'Parents là bố và mẹ, giống <b>they</b>' },
    { en: 'My sisters', mid: 'my sisters', vi: 'Các chị mình', askVi: 'Các chị của bạn', askMid: 'your sisters', pic: '👧👧', aux: 'do', pro: 'they', why: 'Sisters là nhiều người, giống <b>they</b>' },
    { en: 'The cats', mid: 'the cats', vi: 'Những chú mèo', pic: '🐱🐱', aux: 'do', pro: 'they', pet: true, why: 'The cats là nhiều chú mèo, giống <b>they</b>' },
    { en: 'The rabbits', mid: 'the rabbits', vi: 'Những chú thỏ', pic: '🐰🐰', aux: 'do', pro: 'they', pet: true, why: 'The rabbits là nhiều chú thỏ, giống <b>they</b>' },
    { en: 'Lan', mid: 'Lan', vi: 'Lan', pic: '👧', aux: 'does', pro: 'she', why: 'Lan là một bạn gái, giống <b>she</b>' },
    { en: 'My father', mid: 'my father', vi: 'Bố mình', askVi: 'Bố bạn', askMid: 'your father', pic: '👨', aux: 'does', pro: 'he', why: 'Bố là một người, giống <b>he</b>' },
    { en: 'My brother', mid: 'my brother', vi: 'Anh trai mình', askVi: 'Anh trai bạn', askMid: 'your brother', pic: '👦', aux: 'does', pro: 'he', why: 'Anh trai là một người, giống <b>he</b>' },
    { en: 'My sister', mid: 'my sister', vi: 'Chị gái mình', askVi: 'Chị gái bạn', askMid: 'your sister', pic: '👧', aux: 'does', pro: 'she', why: 'Chị gái là một người, giống <b>she</b>' },
    { en: 'The dog', mid: 'the dog', vi: 'Chú chó', pic: '🐶', aux: 'does', pro: 'it', pet: true, why: 'The dog là một con vật, giống <b>it</b>' },
  ];

  // v: động từ gốc, s: dạng đi với he/she/it trong câu khẳng định
  const PEOPLE = [
    { v: 'like', s: 'likes', o: 'fish', vi: 'thích cá', pic: '🐟' },
    { v: 'like', s: 'likes', o: 'ice cream', vi: 'thích kem', pic: '🍦' },
    { v: 'eat', s: 'eats', o: 'apples', vi: 'ăn táo', pic: '🍎' },
    { v: 'drink', s: 'drinks', o: 'milk', vi: 'uống sữa', pic: '🥛' },
    { v: 'play', s: 'plays', o: 'football', vi: 'chơi bóng đá', pic: '⚽' },
    { v: 'read', s: 'reads', o: 'books', vi: 'đọc sách', pic: '📚' },
    { v: 'watch', s: 'watches', o: 'TV', vi: 'xem ti vi', pic: '📺' },
    { v: 'have', s: 'has', o: 'a bike', vi: 'có xe đạp', pic: '🚲' },
    { v: 'want', s: 'wants', o: 'a robot', vi: 'muốn có rô-bốt', pic: '🤖' },
    { v: 'go', s: 'goes', o: 'to school', vi: 'đi học', pic: '🏫' },
    { v: 'ride', s: 'rides', o: 'a bike', vi: 'đi xe đạp', pic: '🚴' },
    { v: 'speak', s: 'speaks', o: 'English', vi: 'nói tiếng Anh', pic: '💬' },
    { v: 'make', s: 'makes', o: 'cakes', vi: 'làm bánh', pic: '🎂' },
    { v: 'wash', s: 'washes', o: 'the dishes', vi: 'rửa bát', pic: '🍽️' },
    { v: 'play', s: 'plays', o: 'chess', vi: 'chơi cờ vua', pic: '♟️' },
    { v: 'need', s: 'needs', o: 'a pen', vi: 'cần bút', pic: '🖊️' },
    { v: 'eat', s: 'eats', o: 'bananas', vi: 'ăn chuối', pic: '🍌' },
  ];
  const PETS = [
    { v: 'like', s: 'likes', o: 'carrots', vi: 'thích cà rốt', pic: '🥕' },
    { v: 'drink', s: 'drinks', o: 'milk', vi: 'uống sữa', pic: '🥛' },
    { v: 'run', s: 'runs', o: 'fast', vi: 'chạy nhanh', pic: '💨' },
    { v: 'sleep', s: 'sleeps', o: 'a lot', vi: 'ngủ nhiều', pic: '💤' },
    { v: 'want', s: 'wants', o: 'a ball', vi: 'muốn có bóng', pic: '🎾' },
    { v: 'eat', s: 'eats', o: 'bread', vi: 'ăn bánh mì', pic: '🍞' },
    { v: 'jump', s: 'jumps', o: 'high', vi: 'nhảy cao', pic: '⬆️' },
    { v: 'play', s: 'plays', o: 'outside', vi: 'chơi ngoài trời', pic: '🌳' },
    { v: 'like', s: 'likes', o: 'apples', vi: 'thích táo', pic: '🍎' },
  ];

  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  const other = (aux) => (aux === 'do' ? 'does' : 'do');
  const not = (aux, short) => (short ? aux + "n't" : aux + ' not');
  const who = (s) => s.askMid || s.mid;
  const verbFor = (s) => pick(s.pet ? PETS : PEOPLE);
  const asked = SUBJECTS.filter((s) => s.pro);
  // Luân phiên hai đội để bé không thể chọn mãi một đáp án
  const side = (list, i) => pick(list.filter((s) => s.aux === (i % 2 ? 'do' : 'does')));

  const team = (s) => `${s.why || `<b>${s.en}</b> ở đội ${s.aux.toUpperCase()}`}, nên dùng <b>${s.aux}</b>.`;
  const viNot = (s, v) => `${s.vi} không ${v.vi}.`;
  const viAsk = (s, v) => `${s.askVi || s.vi} ${v.vi.startsWith('có ') ? '' : 'có '}${v.vi} không?`;

  const Q = {
    team(i) {
      const s = side(SUBJECTS, i);
      return { type: 'choice', ask: 'Chọn do hay does?', pic: s.pic, en: `${s.en} → ___`, vi: s.vi, options: ['do', 'does'], answer: s.aux, full: `${s.en} → ${s.aux}`, say: `${s.en}, ${s.aux}`, why: team(s) };
    },
    not(i) {
      const s = side(SUBJECTS, i), v = verbFor(s), short = Math.random() < 0.5;
      return { type: 'choice', ask: 'Điền vào chỗ trống', pic: s.pic + v.pic, en: `${s.en} ___ ${v.v} ${v.o}.`, vi: viNot(s, v), options: [not('do', short), not('does', short)], answer: not(s.aux, short), full: `${s.en} ${not(s.aux, short)} ${v.v} ${v.o}.`, why: team(s) };
    },
    short(i) {
      const aux = i % 2 ? 'do' : 'does', open = Math.random() < 0.5;
      return { type: 'choice', ask: open ? 'Viết gọn lại thế nào?' : 'Viết đầy đủ thế nào?', pic: '✂️', en: `${not(aux, !open)} = ___`, options: [not('do', open), not('does', open)], answer: not(aux, open), full: `${not(aux, !open)} = ${not(aux, open)}`, say: `${not(aux, false)}, ${not(aux, true)}`, why: `<b>${aux} not</b> viết gọn là <b>${aux}n't</b>. Dấu ' thay cho chữ o.` };
    },
    verb() {
      const s = pick(SUBJECTS.filter((x) => x.aux === 'does')), v = verbFor(s);
      return { type: 'choice', ask: 'Chọn động từ đúng', pic: s.pic + v.pic, en: `${s.en} doesn't ___ ${v.o}.`, vi: viNot(s, v), options: [v.v, v.s], answer: v.v, full: `${s.en} doesn't ${v.v} ${v.o}.`, why: `Sau <b>doesn't</b>, động từ trở về dạng gốc: <b>${v.v}</b>, không phải ${v.s}.` };
    },
    ask(i) {
      const s = side(asked, i), v = verbFor(s);
      return { type: 'choice', ask: 'Điền vào câu hỏi', pic: s.pic + v.pic, en: `___ ${who(s)} ${v.v} ${v.o}?`, vi: viAsk(s, v), options: ['Do', 'Does'], answer: cap(s.aux), full: `${cap(s.aux)} ${who(s)} ${v.v} ${v.o}?`, why: team(s) };
    },
    reply(i) {
      const s = side(asked, i), v = verbFor(s), yes = Math.random() < 0.5;
      const lead = `${cap(s.aux)} ${who(s)} ${v.v} ${v.o}? ${yes ? 'Yes' : 'No'}, ${s.pro} `;
      const ans = yes ? s.aux : not(s.aux, true);
      return { type: 'choice', ask: 'Trả lời ngắn', pic: s.pic + v.pic + (yes ? '✅' : '❌'), en: lead + '___.', vi: viAsk(s, v), options: ['do', 'does', "don't", "doesn't"], answer: ans, full: lead + ans + '.', why: `Câu hỏi có <b>${s.aux}</b> thì trả lời cũng dùng <b>${s.aux}</b>. ${yes ? 'Yes thì không có not.' : `No thì thêm not: <b>${ans}</b>.`}` };
    },
    order(i) {
      const question = Math.random() < 0.5, s = side(question ? asked : SUBJECTS, i), v = verbFor(s);
      const words = question ? [cap(s.aux), who(s), v.v, v.o] : [s.en, not(s.aux, true), v.v, v.o];
      const extra = question ? cap(other(s.aux)) : not(other(s.aux), true);
      const full = words.join(' ') + (question ? '?' : '.');
      return { type: 'order', ask: question ? 'Xếp thành câu hỏi' : 'Xếp thành câu phủ định', hint: 'Có 1 thẻ thừa', pic: s.pic + v.pic, en: '', key: full, vi: question ? viAsk(s, v) : viNot(s, v), words, tiles: shuffle(words.concat(extra)), end: question ? '?' : '.', full, why: `${team(s)} ${question ? `Câu hỏi bắt đầu bằng <b>${cap(s.aux)}</b>.` : `<b>${not(s.aux, true)}</b> đứng trước động từ.`}` };
    },
    right(i) {
      const s = side(SUBJECTS, i), v = verbFor(s);
      const make = (aux, verb) => `${s.en} ${not(aux, true)} ${verb} ${v.o}.`;
      const answer = make(s.aux, v.v);
      return { type: 'choice', ask: 'Câu nào đúng?', pic: s.pic + v.pic, en: '', key: answer, vi: viNot(s, v), wide: true, options: [answer, make(s.aux, v.s), make(other(s.aux), v.v)], answer, full: answer, why: `${team(s)} Sau <b>${not(s.aux, true)}</b> là động từ gốc <b>${v.v}</b>.` };
    },
  };

  const set = (n, ...kinds) => () => shuffle(unique(n, (i) => {
    const q = Q[kinds[i % kinds.length]](Math.floor(i / kinds.length));
    return { ...q, options: q.options && shuffle(q.options) };
  }));

  App.lessons.push({
    id: 'do-does',
    icon: '🦜',
    title: 'do, does, do not, does not',
    sub: 'Nói "không" và đặt câu hỏi',
    cards: [
      { title: 'Hai đội bạn', html: `
        <div class="teams">
          <div class="team t-do"><h3>Đội DO</h3><p>I · You<br>We · They</p><small>Nhiều người, nhiều vật cũng ở đội này: <b>the dogs</b></small></div>
          <div class="team t-does"><h3>Đội DOES</h3><p>He · She<br>It</p><small>Một người, một vật cũng ở đội này: <b>Nam, the cat</b></small></div>
        </div>
        <p>Mẹo nhớ: he, she, it đi với do<b class="c-does">es</b>.</p>` },
      { title: 'Nói "không"', html: `
        <p>Muốn nói "không", thêm <b class="c-do">do not</b> hoặc <b class="c-does">does not</b> trước động từ.</p>`,
        say: [['🙋🐟', 'I <b class="c-do">do not</b> like fish.', 'Mình không thích cá.'], ['👧🐟', 'She <b class="c-does">does not</b> like fish.', 'Cô ấy không thích cá.']] },
      { title: 'Viết gọn', html: `
        <p class="big"><b class="c-do">do not</b> = <b class="c-do">don't</b></p>
        <p class="big"><b class="c-does">does not</b> = <b class="c-does">doesn't</b></p>
        <p>Dấu ' thay cho chữ <b>o</b>. Khi nói chuyện, mọi người hay dùng cách viết gọn.</p>`,
        say: [['👫📺', 'They <b class="c-do">don\'t</b> watch TV.', 'Họ không xem ti vi.']] },
      { title: 'Chữ s chạy đi đâu?', html: `
        <p>Có <b class="c-does">does</b> rồi thì động từ bỏ chữ <b>s</b>.</p>`,
        say: [['👦🥛', 'He drink<b class="c-does">s</b> milk.', 'Anh ấy uống sữa.'], ['👦🥛', 'He <b class="c-does">doesn\'t</b> drink milk.', 'Anh ấy không uống sữa.']],
        foot: '<p class="no">✗ He doesn\'t drink<b>s</b> milk.</p>' },
      { title: 'Đặt câu hỏi', html: `
        <p>Đưa <b class="c-do">Do</b> hoặc <b class="c-does">Does</b> lên đầu câu.</p>`,
        say: [['🫵🍎', '<b class="c-do">Do</b> you eat apples?', 'Bạn có ăn táo không?'], ['✅', 'Yes, I <b class="c-do">do</b>.', 'Có.'], ['👧🍎', '<b class="c-does">Does</b> she eat apples?', 'Cô ấy có ăn táo không?'], ['❌', 'No, she <b class="c-does">doesn\'t</b>.', 'Không.']] },
    ],
    stages: [
      { icon: '🚩', title: 'Chọn đội', sub: 'do hay does?', make: set(20, 'team') },
      { icon: '🙅', title: 'Nói "không"', sub: "don't, doesn't", make: set(20, 'not', 'not', 'short', 'not', 'verb') },
      { icon: '❓', title: 'Hỏi và trả lời', sub: 'Do you…? Yes, I do.', make: set(20, 'ask', 'reply') },
      { icon: '🧩', title: 'Xếp câu', sub: 'Ghép thẻ thành câu', make: set(20, 'order') },
      { icon: '🏆', title: 'Thử thách', sub: 'Trộn tất cả', make: set(30, 'right', 'reply', 'order', 'verb', 'not') },
    ],
  });
})();
