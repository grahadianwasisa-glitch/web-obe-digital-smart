(function(){
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
});

document.querySelectorAll(".nav-link, .nav-cta, .footer-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();

// Menandai navigasi sesuai bagian yang sedang terlihat.
const sections = document.querySelectorAll("main section[id]");
const links = document.querySelectorAll(".nav-link");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      }
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  sections.forEach((section) => observer.observe(section));
}

})();
(function(){
const KEYS = { progress: "digitalsmart_dashboard_progress", quiz: "digitalsmart_quiz", log: "digitalsmart_activity" };
const TOTAL = 5;
const BADGES = [
  { icon: "✦", name: "Langkah Pertama", desc: "Selesaikan materi pertamamu.", ok: (c) => c >= 1 },
  { icon: "⬡", name: "Penjaga Digital", desc: "Selesaikan 3 materi pembelajaran.", ok: (c) => c >= 3 },
  { icon: "◎", name: "Pemikir Kritis", desc: "Raih skor minimal 80% pada tantangan harian.", ok: (c, q) => !!q && q.best / q.total >= 0.8 }
];
const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");

function load(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch (e) { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.warn("Progres tidak dapat disimpan.", e); }
}

let progress = [];
function readProgress() {
  const saved = load(KEYS.progress, []);
  progress = Array.from({ length: TOTAL }, (_, i) => Array.isArray(saved) && Boolean(saved[i]));
}
const readQuiz = () => { const q = load(KEYS.quiz, null); return q && q.total ? q : null; };

function timeAgo(ts) {
  if (!ts) return "Hari ini";
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1) return "Baru saja";
  if (m < 60) return `${m} menit lalu`;
  if (m < 1440) return `${Math.floor(m / 60)} jam lalu`;
  return `${Math.floor(m / 1440)} hari lalu`;
}

function renderActivity() {
  const log = load(KEYS.log, []);
  const rows = (Array.isArray(log) && log.length ? log : [{ k: "start", t: "Memulai perjalanan belajar", d: "Selamat datang di DigitalSmart", ts: null }]).slice(0, 6);
  const list = $("activityList");
  list.replaceChildren();
  rows.forEach((e) => {
    const row = document.createElement("div");
    row.className = "activity-row";
    const icon = document.createElement("span");
    icon.className = "activity-icon " + (e.k === "quiz" ? "quiz-icon" : e.k === "start" ? "start-icon" : "done-icon");
    icon.textContent = e.k === "quiz" ? "◎" : e.k === "start" ? "✦" : "✓";
    const box = document.createElement("div");
    const b = document.createElement("b"); b.textContent = e.t;
    const s = document.createElement("small"); s.textContent = e.d;
    box.append(b, s);
    const time = document.createElement("time"); time.textContent = timeAgo(e.ts);
    row.append(icon, box, time);
    list.append(row);
  });
}

function renderBadges(completed, quiz) {
  const list = $("badgeList");
  list.replaceChildren();
  let earned = 0;
  BADGES.forEach((bd) => {
    const ok = bd.ok(completed, quiz);
    if (ok) earned++;
    const row = document.createElement("div");
    row.className = "badge-row" + (ok ? "" : " locked");
    const ic = document.createElement("div");
    ic.className = "achievement-badge" + (ok ? " badge-earned" : "");
    const sym = document.createElement("span"); sym.textContent = bd.icon; ic.append(sym);
    const info = document.createElement("div");
    const b = document.createElement("b"); b.textContent = bd.name;
    const s = document.createElement("small"); s.textContent = bd.desc;
    const l = document.createElement("span");
    l.className = ok ? "earned-label" : "locked-label";
    l.textContent = ok ? "DIPEROLEH" : "TERKUNCI";
    info.append(b, s, l);
    row.append(ic, info);
    list.append(row);
  });
  return earned;
}

function render() {
  const quiz = readQuiz();
  const completed = progress.filter(Boolean).length;
  const percent = Math.round((completed / TOTAL) * 100);
  $("completedCount").textContent = completed;
  $("materialCaption").textContent = `Dari ${TOTAL} materi`;
  $("materialBar").style.width = `${percent}%`;
  $("progressPercent").textContent = `${percent}%`;
  $("progressFraction").textContent = `${completed} / ${TOTAL}`;
  $("progressRing").style.background = `conic-gradient(#2c76e7 ${percent}%, #edf2f8 0)`;
  $("pointCount").textContent = completed * 20 + (quiz ? quiz.best * 10 : 0);
  $("challengeCount").textContent = pad(quiz ? quiz.attempts || 1 : 0);
  $("nextTarget").textContent = completed >= TOTAL ? "Semua selesai" : `${Math.min(2, TOTAL - completed)} materi`;
  $("badgeCount").textContent = pad(renderBadges(completed, quiz));

  document.querySelectorAll(".learning-item").forEach((item, index) => {
    const done = progress[index];
    item.classList.toggle("is-done", done);
    item.querySelector(".status-text").textContent = done ? "Selesai" : "Belum selesai";
    const button = item.querySelector(".complete-button");
    button.textContent = done ? "✓ Selesai" : "Tandai selesai";
    button.disabled = done;
    button.setAttribute("aria-label", done ? "Materi sudah selesai" : "Tandai materi selesai");
  });
  renderActivity();
}

document.querySelectorAll(".learning-item").forEach((item, index) => {
  item.querySelector(".complete-button").addEventListener("click", () => {
    if (progress[index]) return;
    progress[index] = true;
    save(KEYS.progress, progress);
    const log = load(KEYS.log, []);
    log.unshift({ k: "done", t: `Menyelesaikan materi: ${item.querySelector("h3").textContent}`, d: "Progres diperbarui", ts: Date.now() });
    save(KEYS.log, log.slice(0, 20));
    render();
  });
});

$("resetProgress").addEventListener("click", () => {
  if (!confirm("Hapus semua progres dan hasil kuis di browser ini?")) return;
  Object.values(KEYS).forEach((k) => { try { localStorage.removeItem(k); } catch (e) {} });
  readProgress();
  render();
});

$("todayLabel").textContent = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
$("dashYear").textContent = new Date().getFullYear();

const mobileMenu = $("mobileMenu");
const sidebar = $("sidebar");
mobileMenu.addEventListener("click", () => {
  const open = sidebar.classList.toggle("open");
  mobileMenu.setAttribute("aria-expanded", String(open));
  mobileMenu.setAttribute("aria-label", open ? "Tutup navigasi" : "Buka navigasi");
});
document.querySelectorAll(".side-link").forEach((link) => {
  link.addEventListener("click", () => { if (window.innerWidth <= 760) sidebar.classList.remove("open"); });
});

readProgress();
render();

window.addEventListener("dashshow",()=>{readProgress();render();});

})();
(function(){
const DASH=["dashboard","overview","learning","activity","achievements","dfeatures","challenge","fact","cyber","lab","cerita"];
const land=document.getElementById("landing"),dash=document.getElementById("dashView");
function route(){
  const h=location.hash.slice(1),isDash=DASH.includes(h);
  const isAuth=['login','register','lupa'].includes(h);land.hidden=isDash||isAuth;dash.hidden=!isDash;const av=document.getElementById('authView');if(av){av.hidden=!isAuth;if(isAuth)window.dispatchEvent(new Event('authshow'))}
  if(isDash)window.dispatchEvent(new Event("dashshow"));
  requestAnimationFrame(()=>{const el=h&&document.getElementById(h);el?el.scrollIntoView():window.scrollTo(0,0);});
}
window.addEventListener("hashchange",route);route();
})();
(function(){
if(!document.getElementById("stSave"))return;
const KEY="digitalsmart_stories",MOODS=["Sedih","Takut","Marah","Malu","Bingung","Kesepian"];
const TIPS={Sedih:"Boleh bersedih. Beri dirimu waktu dan jangan memendamnya sendirian.",Takut:"Keselamatanmu yang utama. Jika merasa terancam, segera minta bantuan orang dewasa.",Marah:"Marah itu wajar. Kamu tidak perlu membalas untuk dianggap kuat.",Malu:"Yang seharusnya malu adalah orang yang menyakitimu, bukan kamu.",Bingung:"Bingung itu wajar. Kita pecah jadi langkah-langkah kecil di bawah ini.",Kesepian:"Kamu tidak sendirian. Ada orang yang mau mendengarmu, dan bercerita adalah langkah berani."};
const CARE=/bunuh diri|mengakhiri hidup|akhiri hidup|ingin mati|pengen mati|mau mati|menyakiti diri|melukai diri|self.?harm|tidak ingin hidup/i;
const CARE_TXT="Kami khawatir dengan keselamatanmu. Kamu berharga. Tolong ceritakan ini sekarang kepada orang dewasa yang kamu percaya dan jangan sendirian. Jika kamu dalam bahaya sekarang, hubungi 112 atau minta orang terdekat menemanimu. SAPA 129: telepon 129 atau WhatsApp 08111-129-129.";
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const fmt=ts=>new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(ts));
const load=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return Array.isArray(v)?v:[]}catch(e){return[]}};
const save=a=>{try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch(e){return false}};
const sel=new Set();
function upd(){const v=$("stText").value;$("stCount").textContent=v.length+" / 2000";$("stCare").hidden=!CARE.test(v)}
MOODS.forEach(m=>{const b=el("button","mood-chip",m);b.type="button";b.setAttribute("aria-pressed","false");b.addEventListener("click",()=>{const on=!sel.has(m);on?sel.add(m):sel.delete(m);b.setAttribute("aria-pressed",String(on))});$("stMoods").append(b)});
["Yang terjadi adalah…","Aku merasa…","Yang paling menyakitkan adalah…","Aku butuh…"].forEach(s=>{const b=el("button","starter-chip",s);b.type="button";b.addEventListener("click",()=>{const t=$("stText");t.value+=(t.value&&!t.value.endsWith(" ")?" ":"")+s+" ";t.focus();upd()});$("stStarters").append(b)});
$("stText").addEventListener("input",upd);
function showResponse(e,ok){
const r=$("stResponse");r.replaceChildren();
r.append(el("b","st-resp-title","Terima kasih sudah bercerita."));
r.append(el("p",null,"Apa yang kamu alami bukan salahmu."+(e.moods.length?" Merasa "+e.moods.join(", ").toLowerCase()+" itu sangat wajar.":"")));
e.moods.forEach(m=>r.append(el("p",null,TIPS[m])));
if(CARE.test(e.text))r.append(el("div","care-alert",CARE_TXT));
r.append(el("p",null,"Langkah kecil yang bisa kamu ambil:"));
const ul=el("ul");["Simpan bukti: tangkapan layar, tautan, dan tanggal.","Tahan diri: jangan membalas dan jangan ikut menyebarkan.","Obrolkan dengan orang tua, guru, atau konselor yang kamu percaya.","Pasang batas: blokir dan laporkan akun lewat fitur Laporkan."].forEach(x=>ul.append(el("li",null,x)));r.append(ul);
const sum=["Ringkasan untuk melapor (dibuat di DigitalSmart)","Tanggal: "+fmt(e.ts),"Tempat kejadian: "+e.place,"Perasaan: "+(e.moods.join(", ")||"-"),"Cerita: "+e.text,"Bukti (tangkapan layar/tautan): ","Yang aku harapkan: "].join("\n");
r.append(el("p",null,"Kalau kamu siap bicara, ringkasan ini bisa kamu tunjukkan ke orang yang kamu percaya:"));
const ta=el("textarea","st-summary");ta.readOnly=true;ta.rows=7;ta.value=sum;ta.setAttribute("aria-label","Ringkasan untuk melapor");r.append(ta);
const cp=el("button","button button-primary st-copy","Salin ringkasan");cp.type="button";
cp.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(sum);cp.textContent="Tersalin ✓"}catch(err){ta.focus();ta.select();cp.textContent="Tekan Ctrl/Cmd+C untuk menyalin"}});r.append(cp);
if(!ok)r.append(el("p",null,"Catatan: browser ini tidak mengizinkan penyimpanan, jadi ceritamu tidak tersimpan setelah halaman ditutup."));
r.hidden=false;r.scrollIntoView({block:"nearest"});
}
function renderList(){
const all=load();$("stSavedWrap").hidden=!all.length;const l=$("stList");l.replaceChildren();
all.forEach(e=>{const it=el("article","st-item"),top=el("div","st-item-top");
top.append(el("b",null,fmt(e.ts)),el("span",null,e.place+(e.moods.length?" · "+e.moods.join(", "):"")));
const del=el("button","reset-link2","Hapus");del.type="button";del.setAttribute("aria-label","Hapus cerita "+fmt(e.ts));
del.addEventListener("click",()=>{save(load().filter(x=>x.id!==e.id));renderList()});
it.append(top,el("p",null,e.text),del);l.append(it)});
}
$("stSave").addEventListener("click",()=>{
const t=$("stText"),text=t.value.trim();
if(!text){t.setAttribute("aria-invalid","true");t.focus();return}
t.removeAttribute("aria-invalid");
const e={id:Date.now(),ts:Date.now(),place:$("stPlace").value,moods:[...sel],text};
const all=load();all.unshift(e);const ok=save(all.slice(0,30));
showResponse(e,ok);renderList();
t.value="";sel.clear();document.querySelectorAll(".mood-chip").forEach(b=>b.setAttribute("aria-pressed","false"));upd();
});
$("stClear").addEventListener("click",()=>{if(confirm("Hapus semua cerita di browser ini?")){save([]);renderList();$("stResponse").hidden=true}});
$("stExit").addEventListener("click",()=>{$("stText").value="";$("stResponse").replaceChildren();$("stResponse").hidden=true;upd();location.hash="home"});
upd();renderList();
})();
(function(){
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const jget=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?f:v}catch(e){return f}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
function tab(n){['fact','cyber'].forEach(k=>{const on=k===n;$('tab-'+k).setAttribute('aria-selected',String(on));$('tab-'+k).tabIndex=on?0:-1;$('pan-'+k).hidden=!on})}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.tab)));
document.querySelectorAll('[data-open]').forEach(a=>a.addEventListener('click',()=>tab(a.dataset.open)));
/* Smart Fact Checker */
const RULES=[
{w:2,t:'Huruf kapital berlebihan',d:'Teks yang berteriak sering dibuat untuk memancing emosi.',f:s=>{const L=s.replace(/[^A-Za-z]/g,'');return L.length>15&&s.replace(/[^A-Z]/g,'').length/L.length>0.4}},
{w:1,t:'Tanda seru berlebihan',d:'Tanda seru beruntun biasanya dipakai untuk menekan emosi pembaca.',f:s=>/!!/.test(s)},
{w:3,t:'Ajakan menyebarkan atau desakan waktu',d:'Hoaks dan penipuan suka mendesakmu bertindak cepat sebelum sempat berpikir.',f:s=>/sebarkan|bagikan sekarang|viral|share|forward|sebelum (dihapus|diblokir)|segera|jangan sampai|berlaku [0-9]+ (jam|menit)/i.test(s)},
{w:2,t:'Klaim mutlak atau berlebihan',d:'Klaim seperti 100%, pasti, atau menyembuhkan semua penyakit jarang didukung bukti.',f:s=>/100 ?%|pasti|semua penyakit|tanpa efek samping|dijamin|ajaib|mujarab/i.test(s)},
{w:2,t:'Bahasa sensasional',d:'Kata seperti heboh, terbongkar, atau katanya dipakai untuk menarik klik, bukan menyampaikan fakta.',f:s=>/heboh|gempar|mengejutkan|terbongkar|rahasia|konon|katanya|wajib baca|tak disangka/i.test(s)},
{w:2,t:'Mengutip otoritas tanpa sumber',d:'Menyebut ahli atau penelitian tanpa nama dan tautan sumber tidak bisa diverifikasi.',f:s=>/(kata|menurut) (dokter|ahli|pakar|peneliti|profesor)|penelitian (membuktikan|menunjukkan)/i.test(s)&&!/https:|sumber:|dilansir|dikutip/i.test(s)},
{w:3,t:'Meminta data, OTP, atau uang',d:'Permintaan OTP, kata sandi, atau transfer lewat pesan adalah ciri utama penipuan.',f:s=>/otp|kode verifikasi|kata sandi|password|kirim (uang|pulsa|saldo)|transfer|nomor rekening|data pribadi/i.test(s)},
{w:3,t:'Hadiah atau undian yang tidak kamu ikuti',d:'Hadiah tak terduga hampir selalu umpan untuk mencuri data atau uang.',f:s=>/selamat.*(menang|terpilih)|hadiah|undian|gratis|klaim/i.test(s)},
{w:2,t:'Tautan mencurigakan',d:'Tautan pendek, alamat tanpa https, atau domain aneh menyembunyikan tujuan sebenarnya.',f:s=>/http:|bit[.]ly|tinyurl|s[.]id[/]|t[.]ly|cutt[.]ly|[.](xyz|top|click|icu|buzz)/i.test(s)},
{w:1,t:'Tidak ada sumber atau tanggal',d:'Informasi tepercaya biasanya menyebut sumber dan waktu kejadian.',f:s=>s.length>40&&!/sumber|dilansir|dikutip|menurut|https?:/i.test(s)&&!/20[0-9][0-9]|januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember/i.test(s)}];
function runFact(){
const s=$('fcText').value.trim(),o=$('fcOut');o.replaceChildren();
if(s.length<10){o.append(el('p','lab-empty','Tempel teks yang ingin diperiksa, minimal beberapa kata.'));return}
const hit=RULES.filter(r=>r.f(s)),score=hit.reduce((a,r)=>a+r.w,0);
const lv=score>=6?['Tanda bahaya tinggi','hi',100]:score>=3?['Perlu waspada','mid',60]:['Tanda bahaya rendah','lo',25];
const h=el('div','fc-level '+lv[1]);h.append(el('b',null,lv[0]),el('span',null,hit.length+' tanda ditemukan'));o.append(h);
const m=el('div','meter'),sp=el('span');sp.style.width=lv[2]+'%';m.append(sp);o.append(m);
if(!hit.length)o.append(el('p','lab-sub','Tidak ada tanda umum yang terdeteksi. Itu belum berarti informasinya benar, tetap periksa sumbernya.'));
hit.forEach(r=>{const d=el('div','fc-flag');d.append(el('b',null,r.t),el('p',null,r.d));o.append(d)});
o.append(el('p','lab-sub','Ini pemeriksaan tanda-tanda, bukan penentu benar atau salah. Verifikasi juga di:'));
const l=el('p','lab-links');[['turnbackhoax.id','https://turnbackhoax.id'],['cekfakta.com','https://cekfakta.com']].forEach(x=>{const a=el('a',null,x[0]+' ↗');a.href=x[1];a.target='_blank';a.rel='noopener noreferrer';l.append(a)});o.append(l);
}
$('fcRun').addEventListener('click',runFact);
$('fcS1').addEventListener('click',()=>{$('fcText').value='VIRAL!!! SEBARKAN SEKARANG sebelum dihapus! Air rebusan ini menyembuhkan SEMUA PENYAKIT 100% tanpa efek samping, kata dokter terkenal. Klik http://bit.ly/obat-ajaib';runFact()});
$('fcS2').addEventListener('click',()=>{$('fcText').value='Selamat! Nomor Anda terpilih memenangkan hadiah Rp50.000.000. Kirim kode OTP dan klik hadiah-resmi.top untuk klaim, berlaku 1 jam.';runFact()});
$('fcClear').addEventListener('click',()=>{$('fcText').value='';$('fcOut').replaceChildren(el('p','lab-empty','Hasil pemeriksaan muncul di sini.'))});
const CK=['Aku tahu siapa penerbit atau penulisnya','Aku memeriksa tanggal terbitnya','Aku mencari bukti atau data pendukung','Aku membandingkan dengan 2 media tepercaya','Aku menahan diri membagikan sebelum yakin'];
function upCk(){const n=document.querySelectorAll('#fcList input:checked').length;$('fcMsg').textContent=n+' dari 5 langkah dilakukan. '+(n>=4?'Bagus, kamu sudah memeriksa dengan baik.':n>=2?'Lanjutkan sampai semua langkah selesai.':'Mulai dari sumber dan tanggal.')}
CK.forEach(t=>{const lb=el('label','fc-item'),c=document.createElement('input');c.type='checkbox';c.addEventListener('change',upCk);lb.append(c,el('span',null,t));$('fcList').append(lb)});upCk();
/* Cyber Safety: kata sandi */
const LV=[[28,'Sangat lemah',15,'#c0443a'],[40,'Lemah',35,'#e0902f'],[60,'Cukup',55,'#d9b72a'],[80,'Kuat',80,'#2e9d6e'],[1e9,'Sangat kuat',100,'#1a8f9d']];
function pwRun(){
const p=$('pwIn').value,bar=$('pwBar'),lab=$('pwLabel'),ul=$('pwTips');ul.replaceChildren();
if(!p){bar.style.width='0';lab.textContent='Belum diisi';return}
let pool=0;if(/[a-z]/.test(p))pool+=26;if(/[A-Z]/.test(p))pool+=26;if(/[0-9]/.test(p))pool+=10;if(/[^A-Za-z0-9]/.test(p))pool+=33;
let bits=p.length*Math.log2(pool);const tips=[],low=p.toLowerCase();
if(['123456','password','qwerty','admin','iloveyou','sayang','indonesia','abc123','bismillah','rahasia','kucing'].some(c=>low.includes(c))){bits=Math.min(bits,20);tips.push('Mengandung kata atau pola yang sangat umum.')}
let run=1,rep=false;for(let i=1;i<p.length;i++){run=p[i]===p[i-1]?run+1:1;if(run>=3)rep=true}
if(rep){bits-=p.length*0.8;tips.push('Hindari karakter berulang seperti aaa atau 111.')}
if(/0123|1234|2345|3456|4567|5678|6789|abcd|qwer|asdf/.test(low)){bits-=12;tips.push('Hindari urutan seperti 1234 atau abcd.')}
if(p.length<12)tips.push('Perpanjang minimal 12 karakter.');
if(!(/[a-z]/.test(p)&&/[A-Z]/.test(p)))tips.push('Campur huruf besar dan kecil.');
if(!/[0-9]/.test(p)||!/[^A-Za-z0-9]/.test(p))tips.push('Tambahkan angka dan simbol.');
const lv=LV.find(l=>bits<l[0]);bar.style.width=lv[2]+'%';bar.style.background=lv[3];lab.textContent='Kekuatan: '+lv[1];
tips.forEach(t=>ul.append(el('li',null,t)));
if(!tips.length)ul.append(el('li',null,'Bagus. Tetap pakai kata sandi berbeda untuk tiap akun dan aktifkan verifikasi dua langkah.'));
}
$('pwIn').addEventListener('input',pwRun);
$('pwShow').addEventListener('click',()=>{const show=$('pwIn').type==='password';$('pwIn').type=show?'text':'password';$('pwShow').setAttribute('aria-pressed',String(show));$('pwShow').textContent=show?'Sembunyikan':'Tampilkan'});
$('pwGen').addEventListener('click',()=>{const S='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?',max=Math.floor(4294967296/S.length)*S.length,a=new Uint32Array(1);let out='';while(out.length<16){crypto.getRandomValues(a);if(a[0]<max)out+=S[a[0]%S.length]}$('pwIn').type='text';$('pwShow').setAttribute('aria-pressed','true');$('pwShow').textContent='Sembunyikan';$('pwIn').value=out;pwRun();$('pwOut').textContent='Simpan di pengelola kata sandi, bukan di catatan biasa.'});
/* Cyber Safety: simulasi penipuan */
const PH=[
{from:'SMS dari 0812-xxxx',txt:'SELAMAT! Nomor Anda terpilih memenangkan hadiah Rp50.000.000. Klaim di http://hadiah-resmi.top sebelum 1 jam.',scam:true,why:'Hadiah yang tidak pernah kamu ikuti, domain aneh (.top), dan desakan waktu adalah ciri penipuan.'},
{from:'WhatsApp dari Admin Bank',txt:'Kami mendeteksi transaksi mencurigakan. Kirim kode OTP yang baru kami kirim untuk membatalkannya.',scam:true,why:'Bank tidak pernah meminta OTP. OTP justru kunci agar penipu bisa masuk ke akunmu.'},
{from:'Email dari layanan akun',txt:'Ada login dari perangkat baru. Jika itu kamu, abaikan. Jika bukan, buka aplikasi resmi, masuk ke Pengaturan > Keamanan, lalu ganti kata sandi. Kami tidak pernah meminta kata sandi lewat email.',scam:false,why:'Tidak ada tautan, tidak meminta data, dan mengarahkanmu ke aplikasi resmi. Tetap buka aplikasi sendiri, bukan lewat tautan.'},
{from:'WhatsApp dari nomor baru Dina',txt:'Hai, ini aku Dina, HP-ku hilang jadi pakai nomor baru. Tolong transfer Rp500.000 dulu, nanti kuganti ya!',scam:true,why:'Penipu menyamar jadi orang dikenal. Telepon nomor lama Dina untuk memastikan sebelum transfer.'},
{from:'SMS dari Kurir',txt:'Paketmu tertahan. Isi alamat dan bayar ongkir Rp2.500 di s.id/paket-xyz.',scam:true,why:'Tautan pendek menyembunyikan tujuan, dan biaya kecil sering dipakai untuk mencuri data kartu.'}];
let pi=0,ps=0;
function phShow(){
const c=$('phCard');c.replaceChildren();
if(pi>=PH.length){c.append(el('p','pw-label','Skor kamu: '+ps+' dari '+PH.length),el('p','ph-fb',ps>=4?'Hebat! Kamu jeli membaca tanda-tanda penipuan.':'Perhatikan tanda: desakan waktu, permintaan OTP atau uang, tautan aneh, dan nomor baru yang mengaku kenalan.'));const r=el('button','button button-primary','Ulangi simulasi');r.type='button';r.addEventListener('click',()=>{pi=0;ps=0;phShow()});c.append(r);return}
const m=PH[pi];c.append(el('span','ph-from','Pesan '+(pi+1)+' / '+PH.length));
const bub=el('div','ph-bubble');bub.append(el('span','ph-from',m.from),el('p',null,m.txt));c.append(bub);
const btns=el('div','ph-btns'),fb=el('p','ph-fb');fb.setAttribute('aria-live','polite');
[['Penipuan',true],['Aman',false]].forEach(x=>{const b=el('button','button '+(x[1]?'button-primary':'button-ghost'),x[0]);b.type='button';b.addEventListener('click',()=>{const ok=x[1]===m.scam;if(ok)ps++;btns.querySelectorAll('button').forEach(z=>z.disabled=true);fb.textContent=(ok?'Tepat! ':'Belum tepat. ')+(m.scam?'Ini penipuan. ':'Ini aman. ')+m.why;const n=el('button','button button-primary',pi===PH.length-1?'Lihat skor':'Pesan berikutnya');n.type='button';n.addEventListener('click',()=>{pi++;phShow()});c.append(n);n.focus()});btns.append(b)});
c.append(btns,fb);
}
phShow();
/* Akademi: materi lengkap + simpan progres ke Dashboard */
const LS=[
{t:'Mengenali informasi dan hoaks',tag:'INFORMASI',intro:'Hoaks menyebar karena memancing emosi, bukan karena benar. Melambat sebelum membagikan adalah kemampuan utama.',pts:['Periksa sumber: siapa penerbitnya dan apakah jelas?','Periksa tanggal: berita lama sering dipakai ulang di konteks baru.','Cari bukti dan bandingkan dengan minimal dua media tepercaya.','Waspadai judul provokatif, huruf kapital berlebihan, dan ajakan sebarkan.'],dos:'Cek ke situs cek fakta dan tanyakan sumbernya.',donts:'Membagikan hanya karena siapa tahu benar.',q:'Pesan viral meminta disebarkan tanpa sumber. Langkah pertamamu?',o:['Bagikan dulu, cek nanti','Cari sumber dan bandingkan dengan media tepercaya','Tanya di kolom komentar'],a:1},
{t:'Keamanan akun dan data pribadi',tag:'KEAMANAN',intro:'Akunmu menyimpan banyak hal pribadi. Kebiasaan sederhana bisa menutup sebagian besar celah.',pts:['Pakai kata sandi panjang dan berbeda untuk tiap akun; pengelola kata sandi membantu.','Aktifkan verifikasi dua langkah.','OTP, PIN, dan kode verifikasi rahasia, bahkan untuk orang yang mengaku petugas.','Waspadai tautan dan lampiran dari pengirim tak dikenal (phishing).'],dos:'Buka aplikasi atau situs resmi sendiri untuk memeriksa.',donts:'Memakai kata sandi yang sama di banyak akun.',q:'Orang yang mengaku petugas bank meminta kode OTP. Kamu...',o:['Memberikannya agar akun aman','Menolak dan menghubungi bank lewat kanal resmi','Memberikan sebagian saja'],a:1},
{t:'Etika berkomunikasi di media sosial',tag:'ETIKA DIGITAL',intro:'Di balik akun ada manusia. Kata yang kamu tulis nyata dampaknya, termasuk perundungan siber.',pts:['Pikir sebelum mengunggah: apakah ini benar, perlu, dan baik?','Minta izin sebelum mengunggah foto atau data orang lain.','Kritik idenya, bukan menyerang pribadinya.','Saksi perundungan: jangan ikut menyebarkan, dukung korban, dan laporkan.'],dos:'Sapa dengan santun dan hormati perbedaan.',donts:'Mengejek, menyebar aib, atau membuat akun palsu.',q:'Temanmu diejek di grup. Sebagai saksi, kamu...',o:['Ikut tertawa','Tidak ikut menyebarkan, mendukung korban, dan melaporkan','Pura-pura tidak melihat'],a:1},
{t:'Memahami jejak digital',tag:'JEJAK DIGITAL',intro:'Apa yang kamu unggah bisa tersimpan, disalin, dan ditemukan bertahun-tahun kemudian.',pts:['Unggahan dan komentar membentuk reputasi daringmu.','Tangkapan layar membuat unggahan yang sudah dihapus tetap beredar.','Periksa pengaturan privasi akun secara berkala.','Hindari mengunggah lokasi rumah, tiket, atau dokumen pribadi.'],dos:'Sesekali cari namamu sendiri untuk melihat jejakmu.',donts:'Mengunggah data sensitif atau saat sedang emosi.',q:'Sebelum mengunggah, hal terbaik adalah...',o:['Bertanya: nyamankah aku jika ini dilihat siapa saja, selamanya?','Menghapusnya jika ada yang protes','Mengunggah dulu, berpikir belakangan'],a:0},
{t:'Anti perundungan siber',tag:'ANTI PERUNDUNGAN',intro:'Perundungan siber adalah perilaku menyakiti, mengancam, atau mempermalukan orang lain lewat media digital. Dampaknya nyata, dan kamu bisa membantu menghentikannya.',pts:['S, Simpan bukti: tangkapan layar, tautan, dan tanggal kejadian.','T, Tahan diri: jangan membalas dan jangan ikut menyebarkan.','O, Obrolkan: ceritakan ke orang tua, guru, atau konselor yang kamu percaya.','P, Pasang batas: blokir dan laporkan akun lewat fitur Laporkan.'],dos:'Dukung korban secara pribadi dan laporkan ke admin, guru, atau platform.',donts:'Ikut menertawakan, menyebarkan tangkapan layar, atau membalas dengan hinaan.',q:'Temanmu dihina di grup kelas. Sebagai saksi, langkah paling tepat?',o:['Ikut tertawa agar tidak dikucilkan','Mendukung temanmu secara pribadi dan melaporkan ke admin atau guru','Diam saja dan keluar dari grup'],a:1,note:'Butuh bantuan? Hubungi SAPA 129 (KemenPPPA): telepon 129 atau WhatsApp 08111-129-129. Jika ada bahaya langsung, hubungi 112.',link:['Buka Ruang Cerita','cerita']}];
const dlg=$('lessonDlg'),KP='digitalsmart_dashboard_progress',KL='digitalsmart_activity';
function openLesson(i){
const L=LS[i],b=$('lsBody');b.replaceChildren();
const x=el('button','ls-close','Tutup');x.type='button';x.addEventListener('click',()=>dlg.close());
const h=el('h3','ls-title',L.t);h.id='lsTitle';
b.append(x,el('span','role-tag',L.tag),h,el('p','ls-intro',L.intro));
const ul=el('ul','ls-pts');L.pts.forEach(p=>ul.append(el('li',null,p)));b.append(ul);
const dd=el('div','ls-dd'),a=el('div','ls-do'),c=el('div','ls-dont');a.append(el('b',null,'Lakukan'),el('p',null,L.dos));c.append(el('b',null,'Hindari'),el('p',null,L.donts));dd.append(a,c);b.append(dd);if(L.note)b.append(el('p','ls-note',L.note));if(L.link){const lk=el('button','button button-ghost',L.link[0]);lk.type='button';lk.addEventListener('click',()=>{dlg.close();location.hash=L.link[1]});b.append(lk)}
b.append(el('b','ls-qh','Cek pemahaman'),el('p',null,L.q));
const was=!!jget(KP,[])[i],fb=el('p','ls-fb'),done=el('button','button button-primary ls-done',was?'Materi ini sudah selesai':'Tandai selesai dan simpan ke Dashboard');done.type='button';done.disabled=true;
const opts=[];
L.o.forEach((t,k)=>{const o=el('button','answer-option',t);o.type='button';opts.push(o);o.addEventListener('click',()=>{opts.forEach((z,j)=>{z.disabled=true;if(j===L.a)z.classList.add('correct')});if(k!==L.a)o.classList.add('incorrect');fb.textContent=k===L.a?'Tepat! Kamu sudah memahami intinya.':'Belum tepat. Baca lagi poin di atas, lalu coba kuis di bagian Tantangan.';if(!was)done.disabled=false});b.append(o)});
done.addEventListener('click',()=>{const p=Array.from({length:5},(_,j)=>!!jget(KP,[])[j]);if(!p[i]){p[i]=true;jset(KP,p);const lg=jget(KL,[]);lg.unshift({k:'done',t:'Menyelesaikan materi: '+L.t,d:'Progres diperbarui',ts:Date.now()});jset(KL,lg.slice(0,20))}done.textContent='Tersimpan di Dashboard ✓';done.disabled=true;window.dispatchEvent(new Event('dashshow'))});
b.append(fb,done);
if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');
}
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
document.querySelectorAll('.topic-card').forEach((c,i)=>{const d=c.querySelector('.topic-more');if(!d||!LS[i])return;const b=el('button','text-link topic-open','Pelajari topik ↗');b.type='button';b.addEventListener('click',()=>openLesson(i));d.replaceWith(b)});
document.body.append(dlg);
document.querySelectorAll('#dashView .learning-item').forEach((it,i)=>{const b=el('button','read-btn','Baca materi');b.type='button';b.addEventListener('click',()=>openLesson(i));(it.querySelector('.lesson-info')||it).append(b)});
const bb=$('backDash'),DS=['dashboard','overview','learning','activity','achievements','dfeatures','challenge','fact','cyber','lab','cerita'];let from=false;
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#dashView a[href^="#"]');if(a&&!DS.includes(a.getAttribute('href').slice(1)))from=true});
function sync(){const isD=DS.includes(location.hash.slice(1));if(isD)from=false;bb.hidden=!from||isD}
window.addEventListener('hashchange',sync);sync();
})();
(function(){
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const jget=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?f:v}catch(e){return f}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const SETS={
sq:{name:'Smart Quiz',ico:'\uD83E\uDDE0',title:['Test Your ','Digital Knowledge.'],sub:'Uji kemampuanmu dalam memahami dunia digital.',desc:'Literasi digital, etika, privasi, jejak digital, dan perundungan siber.',items:[
{q:'Apa yang dimaksud dengan literasi digital?',o:['Kemampuan menggunakan teknologi secara bijak','Kemampuan bermain game','Kemampuan membuat perangkat komputer','Kemampuan menggunakan media sosial saja'],a:0,e:'Literasi digital adalah kemampuan memahami, menggunakan, dan menilai teknologi serta informasi digital secara bijak dan bertanggung jawab.'},
{q:'Sebelum membagikan informasi di media sosial, langkah paling tepat adalah...',o:['Melihat apakah sudah banyak yang membagikan','Memeriksa sumber dan kebenarannya','Menunggu ada yang protes','Menambahkan emoji agar menarik'],a:1,e:'Banyaknya pembagian bukan bukti kebenaran. Periksa sumber dulu sebelum membagikan.'},
{q:'Apa yang dimaksud dengan jejak digital?',o:['Bekas telapak kaki di lantai','Data yang hanya tersimpan di ponselmu','Rekam aktivitas dan unggahanmu di internet yang bisa dilihat dan disalin orang lain','Riwayat baterai perangkat'],a:2,e:'Jejak digital mencakup unggahan, komentar, dan data yang tersimpan, dan bisa ditemukan lagi bertahun-tahun kemudian.'},
{q:'Manakah sikap yang baik saat berkomentar di media sosial?',o:['Membalas hinaan dengan hinaan','Menyindir seseorang tanpa menyebut nama','Mengunggah foto teman tanpa izin','Berkomentar santun dan menghargai perbedaan pendapat'],a:3,e:'Berkomentar santun dan menghargai perbedaan mencegah konflik dan perundungan.'},
{q:'Apa yang dimaksud dengan perundungan siber?',o:['Perilaku menyakiti, mengancam, atau mempermalukan orang lain lewat media digital','Berdebat sopan soal beda pendapat','Memberi kritik membangun pada tugas teman','Mengirim ucapan selamat ulang tahun'],a:0,e:'Perundungan siber bersifat sengaja dan menyakiti. Debat sehat dan kritik sopan bukan perundungan.'},
{q:'Temanmu dirundung di grup chat. Sebagai saksi, langkah paling tepat adalah...',o:['Ikut tertawa agar diterima','Diam dan keluar dari grup','Mendukung korban secara pribadi dan melapor ke admin atau guru','Menyebarkan tangkapan layar ke grup lain'],a:2,e:'Saksi punya peran besar: jangan ikut menyebarkan, dukung korban, dan laporkan agar penyebaran berhenti.'},
{q:'Mengapa kita perlu mengatur privasi akun media sosial?',o:['Agar jumlah pengikut bertambah','Agar bisa mengontrol siapa yang melihat informasi pribadi kita','Agar kuota lebih hemat','Agar tampilan akun lebih rapi'],a:1,e:'Pengaturan privasi membantumu menentukan siapa yang boleh melihat data dan unggahanmu.'},
{q:'Mana yang sebaiknya tidak diunggah ke media sosial?',o:['Foto pemandangan','Karya seni buatanmu','Ucapan terima kasih untuk guru','Foto tiket, KTP, atau lokasi rumah lengkap'],a:3,e:'Data identitas, tiket, dan lokasi rumah bisa disalahgunakan untuk penipuan atau kejahatan.'},
{q:'Informasi apa yang tidak boleh diberikan kepada siapa pun, termasuk yang mengaku petugas?',o:['Kode OTP dan PIN','Nama panggilan','Hobi','Makanan favorit'],a:0,e:'OTP dan PIN adalah kunci akunmu. Petugas resmi tidak pernah memintanya.'},
{q:'Kamu menemukan kabar yang membuatmu marah dan takut. Sikap terbaik adalah...',o:['Langsung membagikannya ke semua kontak','Membalas dengan komentar keras','Menenangkan diri dulu, lalu memeriksa kebenarannya','Percaya karena banyak yang setuju'],a:2,e:'Hoaks sering memancing emosi. Tenang dulu, lalu periksa sumbernya sebelum bereaksi.'}]},
fc:{name:'Smart Fact Checker',ico:'\uD83D\uDD0D',title:['Test Your ','Fact-Checking Skills.'],sub:'Uji kemampuanmu mengenali hoaks dan informasi menyesatkan.',desc:'Mengenali hoaks, memeriksa sumber, dan membandingkan berita.',items:[
{q:'Apa yang dimaksud dengan hoaks?',o:['Berita benar yang sudah lama','Informasi palsu atau menyesatkan yang dibuat seolah-olah benar','Iklan di media sosial','Pendapat pribadi seseorang'],a:1,e:'Hoaks dibuat agar terlihat meyakinkan, padahal isinya palsu atau menyesatkan.'},
{q:'Ciri pesan hoaks yang paling umum adalah...',o:['Menyebut sumber dan tanggal dengan jelas','Memakai bahasa netral dan data lengkap','Judul provokatif dan mendesak untuk segera disebarkan','Dikutip dari lembaga resmi'],a:2,e:'Judul provokatif dan desakan sebarkan sekarang adalah tanda bahaya klasik hoaks.'},
{q:'Hal pertama yang perlu diperiksa dari sebuah berita adalah...',o:['Jumlah like dan komentar','Warna tampilan situs','Panjang artikel','Siapa penerbit atau sumbernya dan apakah kredibel'],a:3,e:'Sumber yang jelas dan kredibel adalah dasar menilai informasi. Jumlah like tidak membuktikan kebenaran.'},
{q:'Foto bencana lama beredar dengan keterangan kejadian hari ini. Cara memeriksanya?',o:['Pencarian gambar terbalik untuk melihat sumber dan tanggal asli foto','Percaya karena fotonya jelas','Melihat siapa yang pertama membagikan','Menghitung jumlah orang di foto'],a:0,e:'Foto lama sering dipakai ulang. Pencarian gambar terbalik dan pengecekan tanggal membuka asal fotonya.'},
{q:'Pesan berantai: Dokter terkenal bilang air ini menyembuhkan semua penyakit, tanpa nama dan sumber. Sikapmu?',o:['Membagikan agar bermanfaat','Percaya karena menyebut dokter','Mencari informasi dari sumber resmi atau media tepercaya','Bertanya ke teman lalu ikut membagikan'],a:2,e:'Klaim tanpa nama, sumber, dan bukti tidak bisa diverifikasi. Cek ke sumber resmi sebelum membagikan.'},
{q:'Cara terbaik membandingkan kebenaran sebuah berita adalah...',o:['Cukup membaca satu sumber','Mencari berita yang sama di minimal dua media tepercaya','Membaca kolom komentar','Memilih yang paling cepat tersebar'],a:1,e:'Satu sumber bisa keliru. Bandingkan minimal dua media tepercaya.'},
{q:'Label Diteruskan berkali-kali pada pesan WhatsApp berarti...',o:['Pesannya sudah terbukti benar','Pesan itu resmi dari pemerintah','Pesan itu aman dibagikan','Pesan sudah banyak diteruskan, jadi perlu diperiksa dulu sebelum dibagikan'],a:3,e:'Pesan yang diteruskan berkali-kali sering berisi hoaks atau penipuan, jadi periksa dulu.'},
{q:'Mengapa hoaks cepat menyebar?',o:['Karena memancing emosi sehingga orang ingin segera membagikan','Karena selalu ditulis oleh ahli','Karena tidak bisa dihapus','Karena isinya selalu benar'],a:0,e:'Emosi kuat membuat orang membagikan tanpa berpikir, dan itulah yang dimanfaatkan hoaks.'},
{q:'Layanan yang bisa dipakai untuk memeriksa fakta adalah...',o:['Grup obrolan keluarga','Situs cek fakta seperti turnbackhoax.id atau cekfakta.com','Kolom komentar','Iklan pop-up'],a:1,e:'Situs cek fakta menelusuri klaim yang beredar dan menjelaskan mana yang benar atau salah.'},
{q:'Kamu terlanjur membagikan informasi yang ternyata hoaks. Langkah terbaik?',o:['Membiarkannya saja','Menghapus akun','Menyalahkan pembuat hoaks','Menghapus unggahan lalu menyampaikan koreksi kepada yang sudah menerima'],a:3,e:'Mengakui kesalahan dan memberi koreksi membantu menghentikan penyebaran hoaks.'}]},
cs:{name:'Cyber Safety',ico:'\uD83D\uDEE1\uFE0F',title:['Test Your ','Cyber Safety.'],sub:'Uji kemampuanmu menjaga keamanan akun dan data pribadi.',desc:'Phishing, OTP, kata sandi, verifikasi dua langkah, dan penipuan.',items:[
{q:'Apa yang dimaksud dengan phishing?',o:['Memancing ikan memakai teknologi','Penipuan dengan menyamar sebagai pihak tepercaya untuk mencuri data','Aplikasi pembersih ponsel','Jenis kata sandi yang kuat'],a:1,e:'Phishing memakai pesan atau situs palsu yang tampak resmi untuk mencuri data atau uang.'},
{q:'Kode OTP sebaiknya...',o:['Diberikan kepada petugas bank yang menelepon','Dibagikan ke teman dekat','Dikirim lewat chat agar cepat selesai','Dirahasiakan dan tidak diberikan kepada siapa pun'],a:3,e:'OTP adalah kunci terakhir akunmu. Layanan resmi tidak pernah memintanya.'},
{q:'Manakah kata sandi yang paling kuat?',o:['namaku2008','Tanggal lahir','Gabungan karakter yang panjang dan acak, berbeda untuk tiap akun','12345678'],a:2,e:'Panjang dan keacakan membuat kata sandi sulit ditebak. Jangan memakainya ulang di banyak akun.'},
{q:'Verifikasi dua langkah berguna karena...',o:['Membuat internet lebih cepat','Menambah lapisan keamanan, sehingga akun tetap sulit dibobol walau kata sandi bocor','Menghapus virus otomatis','Menghemat kuota data'],a:1,e:'Meski kata sandi bocor, penyerang masih butuh kode kedua dari perangkatmu.'},
{q:'Pesan: Selamat, kamu menang hadiah! Klik tautan ini dalam 1 jam. Yang sebaiknya kamu lakukan?',o:['Segera klik sebelum kehabisan','Membalas dengan data diri','Mengabaikan, tidak mengklik, dan menghapus atau melaporkan','Meneruskan ke teman'],a:2,e:'Hadiah tak terduga dengan batas waktu adalah umpan penipuan. Jangan klik tautannya.'},
{q:'Wi-Fi publik tanpa kata sandi sebaiknya tidak dipakai untuk...',o:['Membaca berita','Melihat cuaca','Menonton video','Login ke aplikasi perbankan atau memasukkan data sensitif'],a:3,e:'Jaringan publik bisa disadap. Hindari memasukkan data sensitif di sana.'},
{q:'Temanmu lewat nomor baru meminta transfer uang mendesak. Langkah aman?',o:['Menghubungi lewat nomor lama atau menelepon langsung untuk memastikan','Langsung transfer agar cepat','Transfer sebagian dulu','Meminta foto sebagai bukti lalu transfer'],a:0,e:'Penipu sering menyamar jadi orang dikenal. Pastikan lewat kanal yang sudah kamu kenal.'},
{q:'Aplikasi sebaiknya diunduh dari...',o:['Tautan yang dikirim lewat chat','Toko aplikasi resmi','File APK dari situs acak','Iklan pop-up'],a:1,e:'Toko resmi memeriksa aplikasi. Aplikasi dari tautan atau APK acak bisa berisi malware.'},
{q:'Mengapa perangkat lunak perlu diperbarui?',o:['Agar ikon berubah','Agar memori bertambah','Agar baterai lebih besar','Untuk menutup celah keamanan yang bisa dimanfaatkan peretas'],a:3,e:'Pembaruan menambal celah keamanan yang diketahui peretas.'},
{q:'Aplikasi senter meminta izin mengakses kontak dan SMS. Sikapmu?',o:['Menolak izin yang tidak sesuai dengan fungsi aplikasi','Mengizinkan semua','Mengizinkan agar cepat selesai','Membiarkan pengaturan bawaan'],a:0,e:'Izin harus sesuai fungsi. Aplikasi senter tidak butuh kontak atau SMS.'}]}};
const KQ='digitalsmart_quiz',KS='digitalsmart_quiz_sets',KL='digitalsmart_activity';
let cur=null,qi=0,score=0;
function hub(){const by=jget(KS,{}),box=$('qzCards');box.replaceChildren();
Object.keys(SETS).forEach(k=>{const s=SETS[k],b=el('button','qz-pick');b.type='button';b.append(el('span','ico',s.ico),el('b',null,s.name),el('span','d',s.desc),el('span','m','10 soal \u00b7 '+(by[k]?'Skor terbaik: '+by[k].best+'/10':'Belum dicoba')),el('em',null,'Mulai kuis \u2192'));b.addEventListener('click',()=>start(k));box.append(b)});
$('qzHub').hidden=false;$('qzPlay').hidden=true}
function start(k){cur=k;qi=0;score=0;const s=SETS[k],t=$('qzTitle');t.replaceChildren(document.createTextNode(s.title[0]),el('span','qz-cyan',s.title[1]));$('qzSub').textContent=s.sub;
$('qzHub').hidden=true;$('qzPlay').hidden=false;$('qzBody').hidden=false;$('qzRes').hidden=true;show();$('qzPlay').scrollIntoView({block:'start'})}
function show(){const s=SETS[cur],it=s.items[qi],N=s.items.length;
$('qzCount').textContent='PERTANYAAN '+(qi+1)+'/'+N;$('qzScore').textContent='Skor: '+score;$('qzBar').style.width=(qi/N*100)+'%';$('qzQ').textContent=it.q;
const o=$('qzOpts');o.replaceChildren();$('qzFb').textContent='';$('qzNext').hidden=true;
it.o.forEach((t,i)=>{const b=el('button','qz-opt','ABCD'[i]+'. '+t);b.type='button';b.addEventListener('click',()=>pick(b,i));o.append(b)})}
function pick(b,i){const s=SETS[cur],it=s.items[qi],ok=i===it.a;if(ok)score++;
[...$('qzOpts').children].forEach((x,j)=>{x.disabled=true;if(j===it.a)x.classList.add('ok')});if(!ok)b.classList.add('no');
$('qzScore').textContent='Skor: '+score;$('qzFb').textContent=(ok?'Tepat! ':'Belum tepat. ')+it.e;
$('qzNext').textContent=qi===s.items.length-1?'Lihat hasil \u2192':'Lanjut \u2192';$('qzNext').hidden=false}
function finish(){const s=SETS[cur],N=s.items.length;$('qzBar').style.width='100%';
const by=jget(KS,{});by[cur]={best:Math.max(score,(by[cur]&&by[cur].best)||0),attempts:((by[cur]&&by[cur].attempts)||0)+1};jset(KS,by);
const q=jget(KQ,null);jset(KQ,{best:Math.max(score,q&&q.total===N?q.best:0),last:score,total:N,attempts:((q&&q.attempts)||0)+1});
const lg=jget(KL,[]);lg.unshift({k:'quiz',t:'Menyelesaikan kuis '+s.name+' ('+score+'/'+N+')',d:'Kuis harian',ts:Date.now()});jset(KL,lg.slice(0,20));
window.dispatchEvent(new Event('dashshow'));
const r=$('qzRes');r.replaceChildren(el('span','big',score+'/'+N),el('p',null,score>=8?'Luar biasa! Kamu menguasai materi ini. Skor 8 ke atas membuka badge Pemikir Kritis di Dashboard.':score>=6?'Bagus! Tinggal sedikit lagi. Baca lagi materinya di Akademi lalu coba lagi.':'Ayo belajar dulu di Akademi, lalu coba lagi. Setiap percobaan membuatmu makin siap.'));
const ac=el('div','qz-actions'),a1=el('button','button button-primary','Ulangi kuis'),a2=el('button','button button-ghost','Pilih kuis lain');a1.type=a2.type='button';
a1.addEventListener('click',()=>start(cur));a2.addEventListener('click',hub);ac.append(a1,a2);r.append(ac);$('qzBody').hidden=true;r.hidden=false}
$('qzNext').addEventListener('click',()=>{qi++;qi<SETS[cur].items.length?show():finish()});
$('qzBack').addEventListener('click',hub);
[['pan-fact','fc','Uji pemahamanmu: kuis Smart Fact Checker \u2192'],['pan-cyber','cs','Uji pemahamanmu: kuis Cyber Safety \u2192']].forEach(x=>{const a=el('a','button button-ghost',x[2]);a.href='#challenge';a.dataset.quiz=x[1];a.style.marginTop='18px';$(x[0]).append(a)});
document.querySelectorAll('[data-quiz]').forEach(a=>a.addEventListener('click',()=>start(a.dataset.quiz)));
hub();
})();
(function(){
const $=id=>document.getElementById(id);
const tp=document.createElement('div');tp.className='tool-pane';tp.id='dashTools';tp.hidden=true;
const pw=document.querySelector('#dashView .page-wrap');pw.after(tp);
['challenge','lab','cerita'].forEach(id=>{const s=$(id);s.hidden=true;tp.append(s)});
const PANE={challenge:'challenge',fact:'lab',cyber:'lab',lab:'lab',cerita:'cerita'};
const NAME={challenge:'Kuis Harian',fact:'Smart Fact Checker',cyber:'Cyber Safety',lab:'Alat Latihan',cerita:'Ruang Cerita'};
function pane(){
const h=location.hash.slice(1),p=PANE[h];
tp.hidden=!p;pw.hidden=!!p;
['challenge','lab','cerita'].forEach(id=>{$(id).hidden=id!==p});
if(h==='fact'||h==='cyber')$('tab-'+h).click();
const key=p?h:(['learning','activity','achievements','dfeatures'].includes(h)?h:'overview');
document.querySelectorAll('#dashView .side-link').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+key));
const bc=document.querySelector('#dashView .breadcrumb b');if(bc)bc.textContent=NAME[h]||'Ringkasan';
}
window.addEventListener('dashshow',pane);
if(!$('dashView').hidden)pane();
})();
(function(){
const $=id=>document.getElementById(id);
const jget=(k,f,s)=>{try{const v=JSON.parse((s||localStorage).getItem(k));return v==null?f:v}catch(e){return f}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const UK='digitalsmart_users',SK='digitalsmart_session',AK='digitalsmart_attempts';
const EMAIL=/^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const b64e=u=>btoa(String.fromCharCode(...u)),b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
async function hs(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);return b64e(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:b64d(salt),iterations:150000,hash:'SHA-256'},k,256)))}
const AL='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode=()=>{let s='';rnd(12).forEach((v,i)=>{s+=AL[v%32];if(i%4===3&&i<11)s+='-'});return s};
const normCode=c=>c.toUpperCase().replace(/[^A-Z0-9]/g,'');
const users=()=>jget(UK,{});
const getSession=()=>jget(SK,null)||jget(SK,null,sessionStorage);
function setSession(s,rem){try{localStorage.removeItem(SK);sessionStorage.removeItem(SK);(rem?localStorage:sessionStorage).setItem(SK,JSON.stringify(s))}catch(e){}applySession()}
function logout(){try{localStorage.removeItem(SK);sessionStorage.removeItem(SK)}catch(e){}applySession()}
let tt;function toast(m){let t=$('auToast');if(!t){t=document.createElement('div');t.id='auToast';t.className='au-toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>{t.hidden=true},2800)}
function applySession(){const s=getSession(),nm=s?s.name:'Digital Learner';
$('dName').textContent=nm+'!';$('dUserName').textContent=nm;$('dAvatar').textContent=nm.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();$('dRole').textContent=s?'Anggota':'Tamu';$('dAuthBtn').textContent=s?'Keluar':'Masuk';
const l=document.querySelector('.nav-login'),c=document.querySelector('.nav-cta');if(l)l.hidden=!!s;if(c){c.textContent=s?'Halo, '+nm.split(' ')[0]:'Daftar gratis';c.setAttribute('href',s?'#dashboard':'#register')}}
$('dAuthBtn').addEventListener('click',()=>{if(getSession()){logout();toast('Kamu sudah keluar')}else location.hash='login'});
window.addEventListener('dashshow',applySession);
/* bantuan UI */
const shake=e=>{e.classList.remove('au-shake');void e.offsetWidth;e.classList.add('au-shake')};
function setErr(id,m){const i=$(id);$(id+'E').textContent=m||'';i.closest('.au-input').classList.toggle('bad',!!m);i.setAttribute('aria-invalid',m?'true':'false')}
function alertBox(id,m){const a=$(id);a.hidden=!m;a.textContent=m||''}
function busy(b,on,t){b.disabled=on;b.classList.toggle('load',on);b.firstElementChild.textContent=on?'Memproses':t}
const fld=(id,label,type,ph,ic,ac)=>`<div class='au-field'><label for='${id}'>${label}</label><div class='au-input'><i aria-hidden='true'>${ic}</i><input id='${id}' type='${type}' placeholder='${ph}' autocomplete='${ac}'>${type==='password'?`<button type='button' class='au-eye' data-for='${id}' aria-label='Tampilkan kata sandi' aria-pressed='false'>\uD83D\uDC41</button>`:''}</div><small class='au-err' id='${id}E' aria-live='polite'></small></div>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.au-eye');if(!b)return;const i=$(b.dataset.for),s=i.type==='password';i.type=s?'text':'password';b.setAttribute('aria-pressed',String(s));b.setAttribute('aria-label',s?'Sembunyikan kata sandi':'Tampilkan kata sandi')});
const pwErr=p=>p.length<8?'Minimal 8 karakter.':(!/[A-Za-z]/.test(p)||!/[0-9]/.test(p))?'Gunakan kombinasi huruf dan angka.':'';
function score(p){let s=0;if(p.length>=8)s++;if(p.length>=12)s++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p)&&/[0-9]/.test(p))s++;if(/[^A-Za-z0-9]/.test(p)&&p.length>=10)s++;return s}
const SL=['Gunakan huruf besar, kecil, angka, dan simbol.','Lemah, perpanjang dan tambah variasi.','Cukup, tambah huruf besar dan angka.','Kuat','Sangat kuat'],SC=['#e3eaf4','#d4574d','#e0902f','#2e9d6e','#1a8f9d'];
/* pembatasan percobaan */
const lockLeft=k=>{const a=jget(AK,{})[k];return a&&a.until>Date.now()?Math.ceil((a.until-Date.now())/1000):0};
function fail(k){const all=jget(AK,{}),a=all[k]||{n:0,until:0};a.n++;if(a.n>=5){a.until=Date.now()+30000;a.n=0}all[k]=a;jset(AK,all)}
function clearFail(k){const all=jget(AK,{});delete all[k];jset(AK,all)}
/* markup form */
$('fLogin').innerHTML=`<h2>Selamat datang kembali</h2><p class='au-sub'>Masuk untuk melanjutkan belajarmu.</p><div class='au-alert' id='lgAlert' role='alert' hidden></div>${fld('lgEmail','Email','email','nama@email.com','\u2709','email')}${fld('lgPw','Kata sandi','password','Masukkan kata sandi','\uD83D\uDD12','current-password')}<div class='au-row'><label class='au-check'><input type='checkbox' id='lgRem' checked><span>Ingat saya</span></label><a href='#lupa'>Lupa kata sandi?</a></div><button class='au-btn' id='lgBtn' type='submit'><span>Masuk</span></button><div class='au-or'><span>atau</span></div><a class='au-ghost' href='#dashboard'>Lanjutkan sebagai tamu</a><p class='au-switch'>Belum punya akun? <a href='#register'>Daftar gratis</a></p>`;
$('fReg').innerHTML=`<h2>Buat akunmu</h2><p class='au-sub'>Gratis dan hanya butuh satu menit.</p>${fld('rgName','Nama lengkap','text','Nama kamu','\uD83D\uDC64','name')}${fld('rgEmail','Email','email','nama@email.com','\u2709','email')}${fld('rgPw','Kata sandi','password','Minimal 8 karakter','\uD83D\uDD12','new-password')}<div class='au-meter' id='rgMeter' aria-hidden='true'><span></span><span></span><span></span><span></span></div><p class='au-hint' id='rgStr' aria-live='polite'>${SL[0]}</p>${fld('rgPw2','Ulangi kata sandi','password','Ketik ulang kata sandi','\uD83D\uDD12','new-password')}<label class='au-check'><input type='checkbox' id='rgOk'><span>Saya memahami ini prototipe: akun hanya tersimpan di browser ini.</span></label><small class='au-err' id='rgOkE'></small><button class='au-btn' id='rgBtn' type='submit' style='margin-top:16px'><span>Buat akun</span></button><p class='au-switch'>Sudah punya akun? <a href='#login'>Masuk</a></p>`;
$('fFp1').innerHTML=`${fld('fpEmail','Email','email','nama@email.com','\u2709','email')}<p class='au-hint'>Prototipe ini tidak mengirim email. Pemulihan memakai kode pemulihan yang kamu terima saat mendaftar.</p><button class='au-btn' type='submit'><span>Lanjutkan</span></button><p class='au-switch'><a href='#login'>\u2190 Kembali ke halaman masuk</a></p>`;
$('fFp2').innerHTML=`<div class='au-alert' id='fpAlert' role='alert' hidden></div>${fld('fpCode','Kode pemulihan','text','XXXX-XXXX-XXXX','\uD83D\uDD11','off')}<button class='au-btn' type='submit'><span>Verifikasi</span></button><p class='au-switch'><a href='#lupa' class='au-link'>Ganti email</a></p>`;
$('fFp3').innerHTML=`${fld('fpPw','Kata sandi baru','password','Minimal 8 karakter','\uD83D\uDD12','new-password')}${fld('fpPw2','Ulangi kata sandi baru','password','Ketik ulang kata sandi','\uD83D\uDD12','new-password')}<button class='au-btn' type='submit'><span>Simpan kata sandi baru</span></button>`;
$('rgPw').addEventListener('input',()=>{const s=score($('rgPw').value);[...$('rgMeter').children].forEach((x,i)=>x.style.background=i<s?SC[s]:SC[0]);$('rgStr').textContent=SL[s]});
/* login */
$('fLogin').addEventListener('submit',async e=>{e.preventDefault();
const em=$('lgEmail').value.trim().toLowerCase(),pw=$('lgPw').value;alertBox('lgAlert','');
setErr('lgEmail',EMAIL.test(em)?'':'Masukkan email yang valid.');setErr('lgPw',pw?'':'Kata sandi wajib diisi.');
if(!EMAIL.test(em)||!pw){shake($('fLogin'));return}
const lk=lockLeft('l:'+em);if(lk){alertBox('lgAlert','Terlalu banyak percobaan. Coba lagi dalam '+lk+' detik.');shake($('fLogin'));return}
const btn=$('lgBtn');busy(btn,true,'Masuk');
try{const u=users()[em],h=await hs(pw,u?u.salt:b64e(rnd(16)));
if(u&&h===u.hash){clearFail('l:'+em);setSession({email:em,name:u.name},$('lgRem').checked);toast('Selamat datang, '+u.name+'!');location.hash='dashboard'}
else{fail('l:'+em);alertBox('lgAlert','Email atau kata sandi salah.');shake($('fLogin'))}
}catch(err){alertBox('lgAlert','Browser ini tidak mendukung penyimpanan aman. Coba browser lain.')}
busy(btn,false,'Masuk')});
/* hasil akun (kode pemulihan) */
function showDone(title,text,code,label,go){['fLogin','fReg','aForgot'].forEach(id=>$(id).hidden=true);$('auTabs').hidden=true;const d=$('aDone');d.hidden=false;
d.innerHTML=`<div class='au-tick' aria-hidden='true'>\u2713</div><h2></h2><p class='au-sub'></p><div class='au-code' id='dnCode'></div><button class='au-ghost' id='dnCopy' type='button'>Salin kode</button><label class='au-check' style='margin:16px 0;justify-content:center'><input type='checkbox' id='dnOk'><span>Saya sudah menyimpan kode ini</span></label><button class='au-btn' id='dnGo' type='button' disabled><span></span></button>`;
d.querySelector('h2').textContent=title;d.querySelector('.au-sub').textContent=text;$('dnCode').textContent=code;d.querySelector('#dnGo span').textContent=label;
$('dnOk').addEventListener('change',e=>{$('dnGo').disabled=!e.target.checked});
$('dnCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(code);toast('Kode tersalin')}catch(e){toast('Salin manual dari kotak kode')}});
$('dnGo').addEventListener('click',go)}
/* daftar */
$('fReg').addEventListener('submit',async e=>{e.preventDefault();
const nm=$('rgName').value.trim().replace(/\s+/g,' '),em=$('rgEmail').value.trim().toLowerCase(),pw=$('rgPw').value,p2=$('rgPw2').value;
const eN=nm.length<2||nm.length>40?'Nama 2 sampai 40 karakter.':'',eE=EMAIL.test(em)?'':'Masukkan email yang valid.',eP=pwErr(pw),e2=p2&&p2===pw?'':'Konfirmasi kata sandi tidak sama.',ag=$('rgOk').checked;
setErr('rgName',eN);setErr('rgEmail',eE);setErr('rgPw',eP);setErr('rgPw2',e2);$('rgOkE').textContent=ag?'':'Centang dulu untuk melanjutkan.';
if(eN||eE||eP||e2||!ag){shake($('fReg'));return}
if(users()[em]){setErr('rgEmail','Email ini sudah terdaftar. Silakan masuk.');shake($('fReg'));return}
const btn=$('rgBtn');busy(btn,true,'Buat akun');
try{const salt=b64e(rnd(16)),rsalt=b64e(rnd(16)),code=newCode(),u=users();
u[em]={name:nm,salt,hash:await hs(pw,salt),rsalt,rhash:await hs(normCode(code),rsalt),ts:Date.now()};jset(UK,u);
showDone('Akun berhasil dibuat!','Simpan kode pemulihan ini. Kamu membutuhkannya jika lupa kata sandi, dan kode ini hanya ditampilkan sekali.',code,'Masuk ke dashboard',()=>{setSession({email:em,name:nm},true);toast('Selamat datang, '+nm+'!');location.hash='dashboard'});
}catch(err){setErr('rgEmail','Browser ini tidak mendukung penyimpanan aman. Coba browser lain.')}
busy(btn,false,'Buat akun')});
/* lupa kata sandi (3 langkah) */
let fp='';
const FH=[['Lupa kata sandi?','Masukkan email akunmu untuk memulai pemulihan.'],['Verifikasi kode pemulihan','Masukkan kode pemulihan yang kamu terima saat mendaftar.'],['Buat kata sandi baru','Pilih kata sandi baru yang kuat dan belum pernah kamu pakai.']];
function fpStep(n){[1,2,3].forEach(i=>$('fFp'+i).hidden=i!==n);$('fpH').textContent=FH[n-1][0];$('fpP').textContent=FH[n-1][1];
[0,2,4].forEach((x,k)=>{const s=$('fpSteps').children[x];s.className=k+1<n?'ok':k+1===n?'on':'';s.textContent=k+1<n?'\u2713':String(k+1)})}
$('fFp1').addEventListener('submit',e=>{e.preventDefault();const em=$('fpEmail').value.trim().toLowerCase();setErr('fpEmail',EMAIL.test(em)?'':'Masukkan email yang valid.');if(!EMAIL.test(em)){shake($('fFp1'));return}fp=em;fpStep(2);$('fpCode').focus()});
$('fFp2').addEventListener('submit',async e=>{e.preventDefault();alertBox('fpAlert','');const cd=normCode($('fpCode').value);
if(cd.length!==12){setErr('fpCode','Kode terdiri dari 12 karakter.');shake($('fFp2'));return}setErr('fpCode','');
const lk=lockLeft('f:'+fp);if(lk){alertBox('fpAlert','Terlalu banyak percobaan. Coba lagi dalam '+lk+' detik.');return}
try{const u=users()[fp],h=await hs(cd,u?u.rsalt:b64e(rnd(16)));
if(u&&h===u.rhash){clearFail('f:'+fp);fpStep(3);$('fpPw').focus()}else{fail('f:'+fp);alertBox('fpAlert','Email atau kode pemulihan tidak cocok.');shake($('fFp2'))}
}catch(err){alertBox('fpAlert','Browser ini tidak mendukung penyimpanan aman.')}});
$('fFp3').addEventListener('submit',async e=>{e.preventDefault();const pw=$('fpPw').value,p2=$('fpPw2').value,eP=pwErr(pw),e2=p2&&p2===pw?'':'Konfirmasi kata sandi tidak sama.';
setErr('fpPw',eP);setErr('fpPw2',e2);if(eP||e2){shake($('fFp3'));return}
try{const all=users(),u=all[fp];if(!u){fpStep(1);return}const salt=b64e(rnd(16)),rsalt=b64e(rnd(16)),code=newCode();
u.salt=salt;u.hash=await hs(pw,salt);u.rsalt=rsalt;u.rhash=await hs(normCode(code),rsalt);jset(UK,all);clearFail('l:'+fp);
showDone('Kata sandi diperbarui','Demi keamanan, kode pemulihan lamamu sudah diganti. Simpan kode baru ini.',code,'Masuk sekarang',()=>{location.hash='login'});
}catch(err){setErr('fpPw','Browser ini tidak mendukung penyimpanan aman.')}});
/* tampilan sesuai hash */
window.addEventListener('authshow',()=>{const h=location.hash.slice(1);
['fLogin','fReg','aForgot','aDone'].forEach(id=>$(id).hidden=true);
document.querySelectorAll('#authView form').forEach(f=>f.reset());
document.querySelectorAll('#authView .au-err').forEach(x=>x.textContent='');document.querySelectorAll('#authView .au-input.bad').forEach(x=>x.classList.remove('bad'));
['lgAlert','fpAlert'].forEach(id=>alertBox(id,''));
const tabs=$('auTabs');tabs.hidden=h==='lupa';
if(h==='register'){$('fReg').hidden=false;tabs.dataset.t='r'}else if(h==='lupa'){$('aForgot').hidden=false;fpStep(1)}else{$('fLogin').hidden=false;tabs.dataset.t='l'}
$('tabL').setAttribute('aria-selected',String(h!=='register'));$('tabR').setAttribute('aria-selected',String(h==='register'));
const f=document.querySelector('#authView form:not([hidden]) input');if(f)setTimeout(()=>f.focus(),60)});
applySession();
if(!$('authView').hidden)window.dispatchEvent(new Event('authshow'));
})();
