{
/* Khóa HSK 1: lưu tiến độ trên máy người học, không gửi đi đâu */
const K = "hoc10p";
const ngay = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const doc = () => { try { return Object.assign({ xong: {}, ngay: [], the: {} }, JSON.parse(localStorage.getItem(K) || "{}")); } catch (e) { return { xong: {}, ngay: [], the: {} }; } };
let T = doc();
const ghi = () => { try { localStorage.setItem(K, JSON.stringify(T)); } catch (e) {} };
const coMat = () => { const h = ngay(); if (!T.ngay.includes(h)) { T.ngay.push(h); T.ngay = T.ngay.slice(-400); } ghi(); };
const chuoi = () => { let n = 0; const d = new Date(); if (!T.ngay.includes(ngay(d))) d.setDate(d.getDate() - 1); while (T.ngay.includes(ngay(d))) { n++; d.setDate(d.getDate() - 1); } return n; };
const denHan = () => Object.values(T.the).filter(t => t[1] <= ngay()).length;
const tron = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const TONG = 30, so = n => String(n).padStart(2, "0");

/* tiếng đọc */
const goi = {}; let dang = null;
const lay = b => goi[b] ||= fetch("am-hsk1-" + so(b) + ".json?v=" + (window.VAM || "1")).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { delete goi[b]; return null; });
const may = z => new Promise(ok => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(z); u.lang = "zh-CN"; u.rate = .75; u.onend = ok; u.onerror = ok; speechSynthesis.speak(u); } catch (e) { ok(); } });
const nghe = (b, k, z) => lay(b).then(g => new Promise(ok => {
  try { dang?.pause(); } catch (e) {}
  if (!g || !g[k]) return may(z).then(ok);
  const a = dang = new Audio("data:audio/mpeg;base64," + g[k]); a.onended = ok; a.onpause = () => ok(); a.play().catch(() => may(z).then(ok));
}));
document.addEventListener("click", e => { const b = e.target.closest("[data-nghe]"); if (!b) return; const [bai, k] = b.dataset.nghe.split("/"); b.classList.add("dang-nghe"); nghe(+bai, k, b.dataset.z).then(() => b.classList.remove("dang-nghe")); });

/* số liệu tiến độ hiện ở nhiều trang */
function hien() {
  const x = Object.keys(T.xong).length, c = chuoi(), h = denHan();
  $$("[data-so=xong]").forEach(e => e.textContent = x); $$("[data-so=chuoi]").forEach(e => e.textContent = c); $$("[data-so=on]").forEach(e => e.textContent = h);
  $$("[data-thanh]").forEach(e => e.style.width = Math.round(x / TONG * 100) + "%");
  $$("[data-bai]").forEach(e => e.classList.toggle("xong", !!T.xong[e.dataset.bai]));
  let n = 1; while (n <= TONG && T.xong[n]) n++;
  const tiep = $("[data-tiep]");
  if (tiep) {
    const ds = JSON.parse(tiep.dataset.tiep);
    if (n > TONG) { $(".ht-ten", tiep).textContent = "Bạn đã học xong 30 bài"; $(".ht-nhan", tiep).textContent = "Giỏi quá!"; const a = $("a.btn2", tiep); a.href = "on-tap.html"; a.textContent = "Ôn lại 300 từ ›"; $$("a.ht-anh", tiep).forEach(a => a.href = "on-tap.html"); }
    else if (x) { $(".ht-ten", tiep).textContent = "Bài " + n + ": " + ds[n - 1]; $(".ht-nhan", tiep).textContent = "Bài tiếp theo của bạn"; $$("a", tiep).forEach(a => { if (!a.hasAttribute("data-giu")) a.href = "hsk1-bai-" + so(n) + ".html"; }); $("img", tiep).src = "hsk1-" + so(n) + ".jpg"; $("a.btn2", tiep).textContent = "Học tiếp ›"; }
  }
  $$("[data-khi=dahoc]").forEach(e => e.hidden = !x);
  $$("[data-khi=chuahoc]").forEach(e => e.hidden = !!x);
}
hien();

/* trang bài học */
const B = window.BAI;
if (B) {
  /* che nghĩa */
  const che = $("#che"); che?.addEventListener("click", () => { const c = $("#tu-moi").classList.toggle("che"); che.setAttribute("aria-pressed", c); che.textContent = c ? "Hiện nghĩa" : "Che nghĩa để tự nhớ"; });
  $("#tu-moi")?.addEventListener("click", e => { const t = e.target.closest(".tm"); if (t && $("#tu-moi").classList.contains("che") && !e.target.closest("button")) t.classList.toggle("mo"); });
  /* nghe cả đoạn hội thoại */
  $("#nghe-het")?.addEventListener("click", async e => { const bt = e.currentTarget; bt.disabled = true; for (const c of $$("#thoai .cau")) { c.classList.add("sang"); const b = $("[data-nghe]", c), [bai, k] = b.dataset.nghe.split("/"); await nghe(+bai, k, b.dataset.z); await new Promise(r => setTimeout(r, 350)); c.classList.remove("sang"); } bt.disabled = false; });
  /* tập viết: đổi chữ trong cùng một ô */
  const tv = $("#tap-viet");
  if (tv && window.HanziWriter) {
    let net = null, hw = null, ch = tv.dataset.c; const o = $(".o", tv), tt = $(".tt", tv);
    const nap = (c, ok, loi) => (net ||= fetch("net-hsk1.json").then(r => r.json())).then(d => d[c] ? ok(d[c]) : loi()).catch(() => { net = null; loi(); });
    const tao = () => { if (hw) return hw; const w = o.clientWidth; $(".han", o).style.visibility = "hidden"; const d = el("div", "hw"); o.appendChild(d); return hw = HanziWriter.create(d, ch, { width: w, height: w, padding: w * .06, charDataLoader: nap, strokeColor: "#2A1F1A", radicalColor: "#D3232B", outlineColor: "#D7EEDD", highlightColor: "#2F8F5B", drawingColor: "#2A1F1A", delayBetweenStrokes: 160, showCharacter: false, onLoadCharDataError: () => { tt.textContent = "Chưa tải được nét chữ, bạn thử lại nhé."; } }); };
    const xem = () => { const h = tao(); h.cancelQuiz(); tt.textContent = "Nhìn kỹ thứ tự từng nét nhé."; h.animateCharacter({ onComplete: () => { tt.textContent = "Giờ bấm Tự viết để tập nhé."; } }); };
    $(".xem", tv).addEventListener("click", xem);
    $(".tap", tv).addEventListener("click", () => { const h = tao(); tt.textContent = "Viết từng nét vào ô. Sai 2 lần sẽ có gợi ý."; h.hideCharacter(); h.quiz({ showHintAfterMisses: 2, onComplete: s => { tt.textContent = s.totalMistakes ? "Xong! Sai " + s.totalMistakes + " lần, viết lại lần nữa nhé." : "Đúng hết các nét, giỏi quá!"; } }); });
    $$(".chon-chu button", tv).forEach(b => b.addEventListener("click", () => { $$(".chon-chu button", tv).forEach(x => x.setAttribute("aria-pressed", x === b)); ch = b.textContent; $(".han", o).textContent = ch; const h = tao(); h.cancelQuiz(); h.setCharacter(ch); setTimeout(xem, 60); }));
  }
  /* bài kiểm tra */
  const W = B.w, hop = $("#kiem-tra"), cungNghia = [["这儿", "这里"], ["那儿", "那里"], ["哪儿", "哪里"], ["星期日", "星期天"], ["学", "学习"], ["汉语", "中文"], ["睡", "睡觉"], ["商店", "店"], ["病", "生病"], ["日", "号"], ["这", "这个"], ["那", "那个"], ["哪", "哪个"], ["一些", "有些", "有的", "些"], ["块", "元"], ["漂亮", "好看"], ["下雨", "雨"], ["上课", "上学"], ["饭", "米饭"], ["读", "读书"], ["说", "说话"], ["电话", "打电话"], ["你", "您"], ["会", "能", "可以"], ["想", "要"]];
  const trung = (a, b) => a.z === b.z || a.v === b.v || cungNghia.some(g => g.includes(a.z) && g.includes(b.z));
  const nhieu = (w, khacAm) => tron(W.filter(x => !trung(x, w) && (!khacAm || x.p !== w.p))).slice(0, 3);
  function deThi() {
    const d = tron(W), q = [];
    d.slice(0, 3).forEach(w => q.push({ k: "nghe", w, c: tron([w, ...nhieu(w, true)]) }));
    d.slice(3, 6).forEach(w => q.push({ k: "nghia", w, c: tron([w, ...nhieu(w)]) }));
    d.slice(6, 8).forEach(w => q.push({ k: "chu", w, c: tron([w, ...nhieu(w)]) }));
    tron(B.xep).slice(0, 2).forEach(c => q.push({ k: "xep", x: c }));
    return q;
  }
  let Q = [], i = 0, dung = 0, sai = [];
  function ra() {
    hop.replaceChildren();
    if (i >= Q.length) return ketQua();
    const q = Q[i], dau = el("div", "kt-dau"); dau.append(el("b", "", "Câu " + (i + 1) + "/" + Q.length), el("span", "", "Đúng " + dung)); hop.append(dau);
    const th = el("div", "kt-thanh"), ti = el("i"); ti.style.width = i / Q.length * 100 + "%"; th.append(ti); hop.append(th);
    const kq = el("p", "kt-kq"); kq.setAttribute("aria-live", "polite"); const tiep = el("button", "btn2 do2 kt-tiep", i + 1 < Q.length ? "Câu tiếp ›" : "Xem kết quả ›"); tiep.type = "button"; tiep.hidden = true; tiep.onclick = () => { i++; ra(); };
    const xongCau = (ok, loi) => { if (ok) dung++; else if (q.w) sai.push(q.w); kq.textContent = loi; kq.className = "kt-kq " + (ok ? "ok" : "chua"); tiep.hidden = false; tiep.focus({ preventScroll: true }); };
    if (q.k === "xep") {
      hop.append(el("p", "kt-hoi", "Ghép thành câu: “" + q.x.v + "”"));
      const o = el("div", "kt-o"), kho = el("div", "kt-kho"), T2 = q.x.t, da = [];
      let tr = tron(T2.map((t, j) => [t, j])); if (tr.every((t, j) => t[1] === j)) tr.reverse();
      tr.forEach(t => { const b = el("button", "kt-manh zh", t[0]); b.type = "button"; b.lang = "zh-Hans"; b.onclick = () => { if (!tiep.hidden) return; if (b.parentNode === kho) { o.append(b); da.push(t[0]); } else { const n = [...o.children].indexOf(b); da.splice(n, 1); kho.append(b); }
        if (da.length === T2.length) { const ok = da.join("|") === T2.join("|"); o.classList.add(ok ? "ok" : "chua"); nghe(B.n, q.x.k, q.x.z); xongCau(ok, (ok ? "Đúng rồi! " : "Câu mẫu: ") + q.x.z + " " + q.x.p); } }; kho.append(b); });
      hop.append(o, kho);
    } else {
      const w = q.w;
      if (q.k === "nghe") { const b = el("button", "btn2 kt-loa", "🔊 Nghe"); b.type = "button"; b.onclick = () => nghe(B.n, w.k, w.z); hop.append(el("p", "kt-hoi", "Nghe rồi chọn nghĩa đúng"), b); if (i) setTimeout(() => nghe(B.n, w.k, w.z), 250); }
      else if (q.k === "nghia") { const c = el("p", "kt-chu zh", w.z); c.lang = "zh-Hans"; hop.append(el("p", "kt-hoi", "Chữ này nghĩa là gì?"), c); }
      else hop.append(el("p", "kt-hoi", "Chữ nào là “" + w.v + "”?"));
      const ds = el("div", "kt-ds" + (q.k === "chu" ? " chu" : ""));
      q.c.forEach(c => { const b = el("button", "kt-da" + (q.k === "chu" ? " zh" : ""), q.k === "chu" ? c.z : c.v); b.type = "button"; if (q.k === "chu") b.lang = "zh-Hans"; b.dataset.z = c.z; b.onclick = () => { if (!tiep.hidden) return; const ok = c === w; b.classList.add(ok ? "ok" : "chua"); $$(".kt-da", ds).forEach(x => { x.disabled = true; if (x.dataset.z === w.z) x.classList.add("ok"); }); if (q.k !== "nghe") nghe(B.n, w.k, w.z); xongCau(ok, (ok ? "Đúng rồi! " : "Đáp án: ") + w.z + " " + w.p + ", " + w.v + "."); }; ds.append(b); });
      hop.append(ds);
    }
    hop.append(kq, tiep);
  }
  function ketQua() {
    const ok = dung >= Math.ceil(Q.length * .7), d = el("div", "kt-xong");
    d.append(el("b", "kt-diem", dung + "/" + Q.length));
    if (ok) { T.xong[B.n] = ngay(); const mai = new Date(); mai.setDate(mai.getDate() + 1); W.forEach(w => { if (!T.the[w.z]) T.the[w.z] = [1, ngay(mai)]; }); sai.forEach(w => { T.the[w.z] = [0, ngay()]; }); coMat(); }
    d.append(el("p", "", ok ? "Xong bài " + B.n + "! Mười từ này đã vào hộp thẻ ôn, mai bạn mở mục Ôn từ để nhớ lâu hơn." : "Đúng từ 70% là qua bài. Bạn xem lại các từ bên dưới rồi làm lại nhé."));
    if (sai.length) { const u = el("ul", "kt-sai"); [...new Set(sai)].forEach(w => { const li = el("li"); const z = el("b", "zh", w.z); z.lang = "zh-Hans"; li.append(z, " " + w.p + ": " + w.v); u.append(li); }); d.append(el("p", "kt-nho", "Từ cần xem lại:"), u); }
    const n = el("div", "hero2-nut"); n.style.justifyContent = "center";
    const l = el("button", "btn2", "Làm lại"); l.type = "button"; l.onclick = batDau;
    if (ok) { const a = el("a", "btn2 do2", B.n < TONG ? "Sang bài " + (B.n + 1) + " ›" : "Ôn 300 từ ›"); a.href = B.n < TONG ? "hsk1-bai-" + so(B.n + 1) + ".html" : "on-tap.html"; n.append(a); } else { const a = el("a", "btn2 do2", "Xem lại từ mới"); a.href = "#tu-moi"; n.append(a); }
    n.append(l); d.append(n); hop.append(d); hien();
  }
  function batDau() { Q = deThi(); i = dung = 0; sai = []; lay(B.n); ra(); hop.scrollIntoView({ block: "center", behavior: "smooth" }); }
  $("#bat-dau-kt")?.addEventListener("click", batDau);
}

/* trang 300 từ */
const loc = $("#loc300");
if (loc) {
  const gon = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/[’'\s]/g, "");
  const ds = $$("#bang300 [data-k]"); ds.forEach(d => d._k = gon(d.dataset.k));
  loc.addEventListener("input", () => { const q = gon(loc.value.trim()); let n = 0; ds.forEach(d => { const ok = !q || d._k.includes(q); d.hidden = !ok; if (ok) n++; }); $$("#bang300 section").forEach(s => s.hidden = !$$("[data-k]:not([hidden])", s).length); $("#dem300").textContent = n + " từ"; });
}

/* thẻ ôn */
const on = $("#the-on");
if (on) fetch("hsk1.json?v=" + (window.VAM || "1")).then(r => r.json()).then(ds => {
  const nghi = [0, 1, 2, 4, 8, 16, 30], chon = $("#chon-bai"); let hang = [], ke = 0, daOn = 0, che = "on";
  const cong = n => { const d = new Date(); d.setDate(d.getDate() + n); return ngay(d); };
  const tim = b => ds.filter(w => w.b === b);
  for (let b = 1; b <= TONG; b++) { const o = el("option", "", "Bài " + b); o.value = b; chon.append(o); }
  function xep() {
    const v = chon.value; che = v; hang = v === "on" ? tron(ds.filter(w => T.the[w.z] && T.the[w.z][1] <= ngay())) : tron(v === "all" ? ds : tim(+v)); ke = 0; daOn = 0; ve();
  }
  function ve() {
    on.replaceChildren(); $("#con-lai").textContent = hang.length - ke > 0 ? "Còn " + (hang.length - ke) + " thẻ" : "";
    if (ke >= hang.length) {
      const d = el("div", "kt-xong"); const co = Object.keys(T.the).length;
      d.append(el("b", "kt-diem", daOn ? "Xong!" : "Hôm nay chưa có thẻ cần ôn"), el("p", "", daOn ? "Bạn vừa ôn " + daOn + " thẻ. Mai quay lại ôn tiếp nhé." : co ? "Các từ bạn đã học chưa tới ngày ôn. Học thêm bài mới, hoặc chọn một bài ở trên để ôn trước." : "Học xong một bài, 10 từ của bài đó sẽ tự vào đây. Bạn cũng có thể chọn một bài ở trên để lật thẻ ngay."));
      const a = el("a", "btn2 do2", "Học bài mới ›"); a.href = "hoc-hsk-1.html"; d.append(a); on.append(d); hien(); return;
    }
    const w = hang[ke], t = el("button", "the-to"); t.type = "button"; const z = el("span", "zh tz", w.z); z.lang = "zh-Hans"; t.append(z, el("span", "goi-y", "Chạm để xem nghĩa"));
    const loa = el("button", "btn2 kt-loa", "🔊 Nghe"); loa.type = "button"; loa.onclick = () => nghe(w.b, w.k, w.z);
    const hai = el("div", "hai-nut"); hai.hidden = true;
    const q = el("button", "btn2", "Chưa nhớ"), n = el("button", "btn2 do2", "Nhớ rồi"); q.type = n.type = "button";
    const cham = ok => { const c = T.the[w.z]?.[0] ?? 0, m = ok ? Math.min(c + 1, 6) : 0; T.the[w.z] = [m, cong(ok ? nghi[m] : 0)]; daOn++; if (!ok && hang.filter(x => x === w).length < 3) hang.push(w); coMat(); ke++; ve(); };
    q.onclick = () => cham(false); n.onclick = () => cham(true); hai.append(q, n);
    t.onclick = () => { if (!hai.hidden) return; $(".goi-y", t).remove(); t.append(el("b", "tp", w.p), el("span", "tv2", w.v), el("span", "th", "Hán Việt: " + w.h)); const e = el("span", "zh te", w.e); e.lang = "zh-Hans"; t.append(e, el("span", "tev", w.ev)); hai.hidden = false; nghe(w.b, w.k, w.z); };
    on.append(t, loa, hai);
  }
  chon.addEventListener("change", xep);
  const h = location.hash.slice(1); if (h && [...chon.options].some(o => o.value === h)) chon.value = h;
  xep();
}).catch(() => { on.textContent = "Chưa tải được thẻ từ, bạn tải lại trang nhé."; });
$("#xoa-td")?.addEventListener("click", e => { const b = e.currentTarget; if (b.dataset.chac) { T = { xong: {}, ngay: [], the: {} }; ghi(); location.reload(); } else { b.dataset.chac = 1; b.textContent = "Bấm lần nữa để xóa hết tiến độ"; } });
}
