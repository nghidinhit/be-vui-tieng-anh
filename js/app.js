// Màn hình, lưu sao và đọc tiếng Anh. Nội dung bài nằm trong js/lessons/.
(function () {
  const { pick } = App.util;
  const el = document.getElementById('app');
  const KEY = 'bevuitienganh.v1';
  const PRAISE = ['Giỏi quá! 🎉', 'Tuyệt vời! 🌟', 'Chính xác! 👏', 'Đúng rồi! 💪'];
  const TITLES = ['Cố gắng thêm nhé! 💪', 'Khá lắm! 👍', 'Giỏi lắm! 🎉', 'Xuất sắc! 🏆'];

  let db = {};
  try { db = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* chưa có dữ liệu */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* chế độ riêng tư */ } };
  const best = (l, i) => ((db[l.id] || {}).stars || [])[i] || 0;
  const total = (l) => l.stages.reduce((n, _, i) => n + best(l, i), 0);
  const starsFor = (ok, n) => (ok === n ? 3 : ok >= n * 0.8 ? 2 : ok >= n * 0.5 ? 1 : 0);
  const stars = (n) => `<span class="stars" role="img" aria-label="${n} trên 3 sao">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;

  const canSpeak = 'speechSynthesis' in window;
  function speak(text) {
    if (!canSpeak) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voice = speechSynthesis.getVoices().find((v) => /^en[-_]US/.test(v.lang)) || speechSynthesis.getVoices().find((v) => /^en/.test(v.lang));
    if (voice) u.voice = voice;
    u.lang = 'en-US';
    u.rate = 0.8;
    speechSynthesis.speak(u);
  }
  const speaker = (text) => (canSpeak ? `<button class="btn say" data-say="${text}" aria-label="Nghe câu tiếng Anh">🔊</button>` : '');
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-say]'); if (b) speak(b.dataset.say); });

  const bar = (back, done, n, label) => `
    <div class="topbar"><a class="btn icon" href="${back}" aria-label="Quay lại">✖</a>
      <div class="progress"><div style="width:${(done / n) * 100}%"></div></div><span class="count">${label}</span></div>`;

  function home() {
    el.innerHTML = `
      <header class="hero"><div class="logo">🦜</div><h1>Bé Vui Tiếng Anh</h1><p>Học ngữ pháp từng chút một</p></header>
      <div class="grid list">${App.lessons.map((l, i) => `
        <a class="card tile" href="#/${l.id}"><span class="pic">${l.icon}</span><b>Bài ${i + 1}: ${l.title}</b><small>${l.sub}</small><small>⭐ ${total(l)}/${l.stages.length * 3}</small></a>`).join('')}
      </div>`;
  }

  function lesson(l) {
    const learned = (db[l.id] || {}).learned;
    // Gợi ý việc nên làm tiếp: đọc bài, rồi phần đầu tiên chưa đủ 2 sao
    const next = learned ? l.stages.findIndex((_, i) => best(l, i) < 2) : -1;
    el.innerHTML = `
      <div class="topbar"><a class="btn icon" href="#/" aria-label="Về trang chính">🏠</a><h1>${l.title}</h1></div>
      <a class="card learn${learned ? '' : ' next'}" href="#/${l.id}/hoc"><span class="pic">📖</span><span><b>Học bài</b><small>${l.cards.length} thẻ ngắn${learned ? ' · đã học ✓' : ''}</small></span></a>
      <h2>Luyện tập</h2>
      <div class="grid">${l.stages.map((s, i) => `
        <a class="card tile${i === next ? ' next' : ''}" href="#/${l.id}/luyen/${i + 1}"><span class="pic">${s.icon}</span><b>${s.title}</b><small>${s.sub}</small>${stars(best(l, i))}</a>`).join('')}
      </div>`;
  }

  function learn(l) {
    let i = 0;
    (function show() {
      const c = l.cards[i], end = i === l.cards.length - 1;
      el.innerHTML = `${bar('#/' + l.id, i + 1, l.cards.length, `${i + 1}/${l.cards.length}`)}
        <section class="card theory"><h2>${c.title}</h2>${c.html}
          ${(c.say || []).map(([pic, en, vi]) => `<div class="ex"><span class="pic">${pic}</span><span class="txt"><span lang="en">${en}</span><small>${vi}</small></span>${speaker(en.replace(/<[^>]+>/g, ''))}</div>`).join('')}
          ${c.foot || ''}</section>
        <div class="row">${i ? '<button class="btn" id="prev">← Trước</button>' : ''}<button class="btn go" id="next">${end ? 'Luyện tập thôi! 🚀' : 'Tiếp →'}</button></div>`;
      if (i) el.querySelector('#prev').onclick = () => { i--; show(); };
      el.querySelector('#next').onclick = () => {
        if (!end) { i++; return show(); }
        db[l.id] = { ...db[l.id], learned: true };
        save();
        location.hash = `#/${l.id}/luyen/1`;
      };
    })();
  }

  function practice(l, n) {
    const stage = l.stages[n], queue = stage.make(), count = queue.length;
    let i = 0, right = 0;

    function show() {
      const q = queue[i], again = i >= count;
      el.innerHTML = `${bar('#/' + l.id, i, queue.length, again ? 'Ôn lại' : `${i + 1}/${count}`)}
        <section class="card quiz"><p class="ask">${q.ask}${q.hint ? ` <small>(${q.hint})</small>` : ''}</p>
          <div class="pic">${q.pic}</div>
          ${q.en ? `<p class="en" lang="en">${q.en.replace('___', '<span class="gap">?</span>')}</p>` : ''}
          ${q.vi ? `<p class="vi">${q.vi}</p>` : ''}
          <div class="answers${q.wide ? ' wide' : ''}" lang="en"></div>
          <div class="feedback" aria-live="polite"></div></section>`;
      (q.type === 'order' ? order : choice)(q, el.querySelector('.answers'));
    }

    function choice(q, box) {
      box.innerHTML = q.options.map((o) => `<button class="btn opt">${o}</button>`).join('');
      const all = [...box.children];
      all.forEach((b) => { b.onclick = () => {
        all.forEach((x) => { x.disabled = true; if (x.textContent === q.answer) x.classList.add('right'); });
        const ok = b.textContent === q.answer;
        if (!ok) b.classList.add('wrong');
        const gap = el.querySelector('.gap');
        if (gap) { gap.textContent = q.answer; gap.classList.add('done'); }
        finish(q, ok);
      }; });
    }

    function order(q, box) {
      let used = [];
      box.className = 'build';
      (function draw() {
        box.innerHTML = `<div class="line">${used.map((t) => `<button class="btn opt" data-off="${t}">${q.tiles[t]}</button>`).join('') || '<small lang="vi">Chạm vào các thẻ bên dưới</small>'}${used.length ? `<b>${q.end}</b>` : ''}</div>
          <div class="bank">${q.tiles.map((w, t) => `<button class="btn opt" data-on="${t}"${used.includes(t) ? ' disabled' : ''}>${w}</button>`).join('')}</div>
          <button class="btn go" id="check" lang="vi"${used.length === q.words.length ? '' : ' disabled'}>Kiểm tra</button>`;
        box.querySelectorAll('[data-on]').forEach((b) => { b.onclick = () => { if (used.length < q.words.length) { used.push(+b.dataset.on); draw(); } }; });
        box.querySelectorAll('[data-off]').forEach((b) => { b.onclick = () => { used = used.filter((t) => t !== +b.dataset.off); draw(); }; });
        box.querySelector('#check').onclick = () => {
          const ok = used.map((t) => q.tiles[t]).join(' ') === q.words.join(' ');
          box.querySelector('.line').classList.add(ok ? 'right' : 'wrong');
          box.querySelector('.bank').remove();
          box.querySelector('#check').remove();
          box.querySelectorAll('button').forEach((b) => { b.disabled = true; });
          finish(q, ok);
        };
      })();
    }

    function finish(q, ok) {
      if (i < count) {
        if (ok) right++;
        else queue.push(q); // câu sai được hỏi lại ở cuối, không tính điểm
      }
      const f = el.querySelector('.feedback');
      f.className = 'feedback ' + (ok ? 'good' : 'bad');
      f.innerHTML = `<b>${ok ? pick(PRAISE) : 'Chưa đúng, mình xem lại nhé!'}</b>
        <div class="full"><span lang="en">${q.full}</span>${speaker(q.say || q.full)}</div>
        <p>${q.why}</p><button class="btn go" id="next">Tiếp →</button>`;
      const b = f.querySelector('#next');
      b.onclick = () => { i++; if (i < queue.length) show(); else result(); };
      b.focus({ preventScroll: true });
      b.scrollIntoView({ block: 'nearest' });
    }

    function result() {
      const s = starsFor(right, count), old = (db[l.id] || {}).stars || [];
      const list = l.stages.map((_, k) => Math.max(old[k] || 0, k === n ? s : 0));
      db[l.id] = { ...db[l.id], stars: list };
      save();
      const more = s >= 2 && n + 1 < l.stages.length;
      el.innerHTML = `<section class="card result"><h1>${TITLES[s]}</h1>${stars(s)}
        <p>Bé làm đúng ngay <b>${right}/${count}</b> câu</p>
        ${s < 3 ? `<p class="vi">Đúng ${s < 1 ? Math.ceil(count * 0.5) : s < 2 ? Math.ceil(count * 0.8) : 'cả ' + count} câu được ${s + 1} sao</p>` : ''}
        <div class="row"><button class="btn${more ? '' : ' go'}" id="again">Làm lại 🔄</button>
        ${more ? `<a class="btn go" href="#/${l.id}/luyen/${n + 2}">${l.stages[n + 1].title} →</a>` : ''}
        <a class="btn" href="#/${l.id}">Về bài học</a></div></section>`;
      el.querySelector('#again').onclick = () => practice(l, n);
    }
    show();
  }

  function route() {
    if (canSpeak) speechSynthesis.cancel();
    const [id, page, n] = location.hash.slice(2).split('/');
    const l = App.lessons.find((x) => x.id === id);
    if (!l) home();
    else if (page === 'hoc') learn(l);
    else if (page === 'luyen' && l.stages[n - 1]) practice(l, n - 1);
    else lesson(l);
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
