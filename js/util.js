// Tiện ích dùng chung. Mọi thứ gắn vào window.App để mở thẳng file index.html cũng chạy.
window.App = { lessons: [] };

App.util = {
  pick(a) { return a[Math.floor(Math.random() * a.length)]; },
  shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  // Gọi make() cho tới khi đủ n câu không trùng nhau
  unique(n, make) {
    const seen = new Set(), out = [];
    for (let i = 0; out.length < n && i < 2000; i++) {
      const q = make(out.length), key = q.key || q.en;
      if (!seen.has(key)) { seen.add(key); out.push(q); }
    }
    return out;
  },
};
