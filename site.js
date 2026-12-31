{
const BASE = document.body.dataset.base || "";
/* chữ đã gộp trang chu- vào bai- (31/12/2026) */
const GOP = new Set(["bach", "hat-khat", "mang-vong", "nhan-muon", "niem", "no-thu", "phu-phuc", "sau", "ta-huu", "thanh-hoang", "thoi-gian", "thu", "tu", "vong", "y"]);
const fold = s => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase().replace(/['’\s]+/g, " ").trim();
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const mau = (v) => { const p = document.createElement("span"); p.style.color = `var(${v})`; p.style.display = "none"; document.body.appendChild(p); const c = getComputedStyle(p).color; p.remove(); return c; };
let kho = null;
const net = (ch, ok, loi) => (kho ||= fetch(BASE + "net.json").then(r => { if (!r.ok) throw 0; return r.json(); })).then(d => { if (!d[ch]) throw 0; ok(d[ch]); }).catch(() => { kho = null; loi(); });
const giam = matchMedia("(prefers-reduced-motion: reduce)").matches;

function taoBut(o, ch, tt) {
  if (!window.HanziWriter) return null;
  const w = o.clientWidth;
  const han = o.querySelector(".han"); if (han) han.style.visibility = "hidden";
  let hw = o.querySelector(".hw"); if (!hw) { hw = document.createElement("div"); hw.className = "hw"; o.appendChild(hw); }
  hw.replaceChildren();
  return HanziWriter.create(hw, ch, {
    width: w, height: w, padding: Math.round(w * 0.06), charDataLoader: net,
    strokeColor: mau("--ink"), radicalColor: mau("--seal"), outlineColor: mau("--vien"),
    highlightColor: mau("--seal"), drawingColor: mau("--ink"),
    strokeAnimationSpeed: 1, delayBetweenStrokes: 180, showOutline: true, showCharacter: false,
    onLoadCharDataError: () => { if (han) han.style.visibility = ""; if (tt) tt.textContent = "Chưa tải được cách viết chữ này, bạn thử lại sau nhé."; }
  });
}

/* nút ở từng ô chữ: xem cách viết, tự tập viết, nghe */
let giongZh = null;
function timGiong() {
  if (!("speechSynthesis" in window)) return;
  const v = speechSynthesis.getVoices().filter(x => /^zh(-|_)?(CN|Hans)?/i.test(x.lang));
  giongZh = v.find(x => /CN/i.test(x.lang)) || v[0] || null;
  document.querySelectorAll(".nghe").forEach(b => { b.hidden = !giongZh && !b.dataset.am; });
}
if ("speechSynthesis" in window) { timGiong(); speechSynthesis.addEventListener?.("voiceschanged", timGiong); }
document.querySelectorAll(".nghe[data-am]").forEach(b => { b.hidden = false; });
/* phát âm: ưu tiên file giọng thật, không có thì nhờ giọng đọc của máy */
let amDang = null, goiAm = null;
function phat(text, am) {
  const may = () => { if (!("speechSynthesis" in window)) return; try { speechSynthesis.cancel(); const v = giongZh || speechSynthesis.getVoices().find(x => /^zh/i.test(x.lang));
    const u = new SpeechSynthesisUtterance(text); u.lang = "zh-CN"; if (v) u.voice = v; u.rate = 0.7; speechSynthesis.speak(u); } catch (e) {} };
  const pack = document.body.dataset.ampack;
  if (am && pack) {
    goiAm ||= fetch(pack).then(r => r.json()).catch(() => ({}));
    goiAm.then(g => { const b = g[am]; if (!b) return may();
      try { amDang?.pause(); amDang = new Audio("data:audio/mpeg;base64," + b); amDang.play().catch(may); } catch (e) { may(); } });
    return;
  }
  may();
}

document.querySelectorAll(".khoi").forEach(k => {
  const ch = k.dataset.c, o = k.querySelector(".o"), tt = k.querySelector(".tt");
  let but = null;
  const lay = () => (but ||= taoBut(o, ch, tt));
  k.querySelector(".xem")?.addEventListener("click", () => {
    const b = lay(); if (!b) return;
    b.cancelQuiz?.(); tt.textContent = "Xem thứ tự từng nét. Phần màu đỏ là bộ thủ.";
    b.animateCharacter({ onComplete: () => { tt.textContent = "Bấm lại để xem lần nữa."; } });
  });
  k.querySelector(".tap")?.addEventListener("click", () => {
    const b = lay(); if (!b) return;
    tt.textContent = "Dùng ngón tay hoặc chuột viết từng nét vào ô. Sai 2 lần sẽ có gợi ý.";
    b.hideCharacter(); b.quiz({ showHintAfterMisses: 2, highlightOnComplete: true,
      onComplete: s => { tt.textContent = s.totalMistakes ? `Xong! Sai ${s.totalMistakes} nét, tập thêm lần nữa nhé.` : "Giỏi quá! Viết đúng hết các nét."; } });
  });
  k.querySelector(".nghe")?.addEventListener("click", e => phat(ch, e.currentTarget.dataset.am));
});

/* chữ tự viết ở đầu trang chủ */
const san = document.querySelector(".san[data-chay]");
if (san && window.HanziWriter) {
  const ds = JSON.parse(san.dataset.chay), o = san.querySelector(".o");
  const b = san.querySelector(".chu-chay b"), sp = san.querySelector(".chu-chay span"), a = san.querySelector(".chu-chay a");
  let i = 0, but = null;
  const hien = () => { const d = ds[i]; b.textContent = d[0] + " · " + d[1]; sp.textContent = d[2]; a.href = BASE + (GOP.has(d[3]) ? "bai-" : "chu-") + d[3] + ".html"; };
  const chay = () => {
    hien();
    if (!but) but = taoBut(o, ds[i][0]); else but.setCharacter(ds[i][0]);
    if (giam) { but.showCharacter(); return; }
    but.hideCharacter();
    but.animateCharacter({ onComplete: () => setTimeout(() => { i = (i + 1) % ds.length; chay(); }, 1800) });
  };
  chay();
}

/* tra chữ: lọc thẻ có sẵn trên trang */
const o_tim = document.getElementById("tim");
if (o_tim) {
  const the = [...document.querySelectorAll("[data-k]")];
  const nut = [...document.querySelectorAll(".loc button")];
  const rong = document.querySelector(".rong"), dem = document.getElementById("dem");
  let loat = "";
  const loc = () => {
    const q = fold(o_tim.value); let n = 0;
    the.forEach(t => { const ok = (!loat || t.dataset.l === loat) && (!q || t.dataset.k.includes(q) || t.dataset.c.includes(o_tim.value.trim())); t.hidden = !ok; if (ok) n++; });
    if (rong) rong.hidden = n > 0;
    if (dem) dem.textContent = n + " bài";
    const max = the.length;
    if (document.body.dataset.trang === "chu-index") { try { history.replaceState(null, "", loat ? "#" + loat : location.pathname); } catch (e) {} }
  };
  o_tim.addEventListener("input", loc);
  o_tim.closest("form")?.addEventListener("submit", e => { e.preventDefault(); loc(); the.find(t => !t.hidden)?.scrollIntoView({ behavior: giam ? "auto" : "smooth", block: "center" }); });
  nut.forEach(bn => bn.addEventListener("click", () => {
    loat = bn.dataset.l; nut.forEach(x => x.setAttribute("aria-pressed", String(x === bn))); loc();
  }));
  const h = location.hash.slice(1);
  const dau = nut.find(x => x.dataset.l === h);
  if (dau) dau.click(); else loc();
}
/* nút nghe câu/chữ trong bài học */
document.querySelectorAll(".noi").forEach(bt => bt.addEventListener("click", () => phat(bt.dataset.noi, bt.dataset.am)));
/* bài nghe đoán thanh */
document.querySelectorAll(".quiz").forEach(q => {
  const ds = JSON.parse(q.dataset.q), kq = q.querySelector(".q-kq"), diem = q.querySelector(".q-diem"), chon = q.querySelectorAll(".q-t");
  let cur = null, dung = 0, tong = 0, da = false;
  q.querySelector(".q-nghe").addEventListener("click", () => {
    if (!cur || da) { cur = ds[Math.floor(Math.random() * ds.length)]; da = false; }
    phat(cur.c, cur.am); chon.forEach(b => { b.disabled = false; b.classList.remove("dung", "sai"); });
    kq.textContent = "Thanh mấy?";
  });
  chon.forEach(b => b.addEventListener("click", () => {
    if (!cur || da) return; da = true; tong++;
    const ok = +b.dataset.t === cur.t; if (ok) dung++;
    b.classList.add(ok ? "dung" : "sai"); chon.forEach(x => { x.disabled = true; if (+x.dataset.t === cur.t) x.classList.add("dung"); });
    kq.textContent = (ok ? "Đúng rồi! " : "Chưa đúng. ") + cur.c + " " + cur.p + " là thanh " + cur.t + ". Bấm nghe chữ tiếp theo.";
    diem.textContent = "Đúng " + dung + "/" + tong;
  }));
});
/* lọc nhóm app trang chủ */
document.querySelectorAll(".chip2").forEach(bt => bt.addEventListener("click", () => {
  document.querySelectorAll(".chip2").forEach(x => x.setAttribute("aria-pressed", x === bt ? "true" : "false"));
  const k = bt.dataset.nhom;
  document.querySelectorAll(".nhom").forEach(n => { n.hidden = !!k && n.dataset.nhom !== k; });
}));
/* nút chép mã 10PHUT */
document.querySelectorAll("[data-copy]").forEach(bt => bt.addEventListener("click", async () => {
  const t = bt.dataset.copy, cu = bt.innerHTML; let ok = false;
  try { await navigator.clipboard.writeText(t); ok = true; } catch (er) {
    try { const r = document.createRange(); r.selectNodeContents(document.getElementById("ma")); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); ok = document.execCommand("copy"); } catch (e2) {}
  }
  bt.textContent = ok ? "Đã chép!" : "Giữ mã để chép";
  setTimeout(() => { bt.innerHTML = cu; }, 1800);
}));
}
