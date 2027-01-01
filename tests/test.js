// Chạy: node tests/test.js . Kiểm tra lại đáp án bằng bảng chủ ngữ viết riêng, không dùng dữ liệu của bài.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const ctx = { Math, Set }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['util.js', 'lessons/do-does.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), ctx);

const DO = ['I', 'you', 'we', 'they', 'nam and lan', 'the dogs', 'my friends', 'your friends', 'my parents', 'your parents', 'my sisters', 'your sisters', 'the cats', 'the rabbits'], DOES = ['he', 'she', 'it', 'nam', 'my mother', 'your mother', 'the cat', 'lan', 'my father', 'your father', 'my brother', 'your brother', 'my sister', 'your sister', 'the dog'];
const low = (s) => (s === 'I' ? s : s.toLowerCase());
const auxOf = (s) => (DO.includes(low(s)) ? 'do' : DOES.includes(low(s)) ? 'does' : assert.fail('chủ ngữ lạ: ' + s));
const BASE = 'like|eat|drink|play|read|watch|have|want|run|sleep|go|ride|speak|make|wash|need|jump';
const kinds = {}; let n = 0;

function check(s) {
  let m;
  if ((m = s.match(/^(.+) → (do|does)$/))) { assert.equal(m[2], auxOf(m[1]), s); return 'team'; }
  if (/^(do|does)(n't| not) = /.test(s)) { const [a, b] = s.split(' = '); assert(a !== b && a.replace("n't", ' not') === b.replace("n't", ' not'), s); return 'short'; }
  if ((m = s.match(new RegExp(`^(.+?) (do|does)(?:n't| not) (?:${BASE}) [\\w ]+\\.$`)))) { assert.equal(m[2], auxOf(m[1]), s); return 'not'; }
  if ((m = s.match(new RegExp(`^(Do|Does) (.+?) (?:${BASE}) [\\w ]+\\?(?: (Yes|No), (\\w+) (do|does)(n't)?\\.)?$`)))) {
    const aux = m[1].toLowerCase(); assert.equal(aux, auxOf(m[2]), s);
    if (m[3]) { assert.equal(m[5], aux, s); assert.equal(m[3] === 'No', !!m[6], s); assert.equal(auxOf(m[4]), aux, s); return 'reply'; }
    return 'ask';
  }
  assert.fail('câu lạ: ' + s);
}

for (const l of ctx.App.lessons) l.stages.forEach((st, k) => {
  for (let r = 0; r < 1000; r++) {
    const qs = st.make(); const size = k === 4 ? 30 : 20; assert.equal(qs.length, size, st.title);
    assert.equal(new Set(qs.map((q) => q.key || q.en)).size, size, 'trùng câu: ' + st.title);
    for (const q of qs) {
      const kind = check(q.full); kinds[`${k + 1}:${q.ask}`] = (kinds[`${k + 1}:${q.ask}`] || 0) + 1; n++;
      if (q.type === 'choice') {
        assert.equal(q.options.filter((o) => o === q.answer).length, 1); assert.equal(new Set(q.options).size, q.options.length);
        if (q.en) assert.equal(q.en.replace('___', q.answer), q.full);
        // Mọi lựa chọn khác phải thật sự sai
        for (const o of q.options) if (o !== q.answer) assert.throws(() => check(q.en ? q.en.replace('___', o) : o), undefined, `cũng đúng: ${q.en} / ${o}`);
      } else { assert.equal(q.words.join(' ') + q.end, q.full); assert.equal(q.tiles.length, 5); }
      assert(!/undefined|null/.test(JSON.stringify(q)), q.full);
    }
  }
});
console.log(`OK ${n} câu`); console.log(kinds);
const show = ctx.App.lessons[0].stages.flatMap((s) => s.make().slice(0, 4)); if (process.argv[2]) show.forEach((q) => console.log(q.full, '|', q.vi || '', '|', q.why));
