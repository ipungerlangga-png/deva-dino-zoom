import React, { useEffect, useRef, useState } from 'react';
import './style.css';

type Stage = 'home'|'dig'|'digQuiz'|'clean'|'cleanQuiz'|'revive'|'zoo'|'parent';
type Save = { stage: Stage; dig: number; clean: number; revive: number; score: number; dinos: string[]; q: number; answered: number; feedback: string; celebrate: string };
const initial: Save = {stage:'home',dig:0,clean:0,revive:0,score:0,dinos:[],q:0,answered:0,feedback:'',celebrate:''};
const validStages: Stage[] = ['home','dig','digQuiz','clean','cleanQuiz','revive','zoo','parent'];
function loadSave(): Save {
 try {
  const raw = JSON.parse(localStorage.getItem('deva-zoom-save') || 'null');
  if (!raw || typeof raw !== 'object') return initial;
  const stage = validStages.includes(raw.stage) ? raw.stage : 'home';
  const safeInt = (v: unknown, max: number) => Number.isInteger(v) ? Math.max(0, Math.min(max, v as number)) : 0;
  return { ...initial, stage, dig:safeInt(raw.dig,5), clean:safeInt(raw.clean,3), revive:safeInt(raw.revive,3), q:safeInt(raw.q,2), score:safeInt(raw.score,100000), dinos:Array.isArray(raw.dinos) ? [...new Set<string>(raw.dinos.filter((d: unknown): d is string => d==='T-Rex Junior'||d==='Triceratops'))] : [], feedback:'', celebrate:'' };
 } catch { return initial; }
}
const quizzes = {
 digQuiz: [
  {q:'Deva menemukan 3 tulang. Lalu menemukan 4 lagi. Berapa semuanya?',a:['6','7','8'],correct:'7',why:'3 + 4 = 7 tulang!'},
  {q:'Ada 10 lapisan tanah. Deva sudah menggali 6. Berapa yang tersisa?',a:['3','4','5'],correct:'4',why:'10 − 6 = 4 lapisan!'},
  {q:'Ada 2 fosil kecil dan 5 fosil besar. Berapa jumlah fosil?',a:['7','8','9'],correct:'7',why:'2 + 5 = 7 fosil!'}
 ],
 cleanQuiz: [
  {q:'Fosil punya 12 bagian. Deva sudah membersihkan 5. Berapa lagi?',a:['6','7','8'],correct:'7',why:'12 − 5 = 7 bagian!'},
  {q:'Deva membersihkan 3 tulang setiap giliran. Dalam 2 giliran ada berapa?',a:['5','6','7'],correct:'6',why:'3 × 2 = 6 tulang!'},
  {q:'Ada 15 tulang. 8 sudah bersih. Berapa yang belum?',a:['6','7','8'],correct:'7',why:'15 − 8 = 7 tulang!'}
 ],
 revive: [
  {q:'Kode DNA: A – T – ?',a:['G','A','C'],correct:'G',why:'Hebat! Kode DNA lengkap: A-T-G!'},
  {q:'Ada 3 kelompok, setiap kelompok 4 tulang. Berapa semuanya?',a:['7','12','14'],correct:'12',why:'3 × 4 = 12 tulang!'},
  {q:'Dino punya 9 gigi. Tumbuh 3 lagi. Jadi berapa?',a:['11','12','13'],correct:'12',why:'9 + 3 = 12 gigi!'}
 ]
};
const dinos = [
 {name:'Triceratops',emoji:'🦕',kind:'Pemakan tumbuhan',desc:'Tiga tanduknya membantu melindungi diri'},
 {name:'T-Rex Junior',emoji:'🦖',kind:'Pemakan daging',desc:'Raja dinosaurus dengan gigitan kuat'}
];
function App(){
 const [s,setS]=useState<Save>(loadSave);
 const [showCelebrate,setShowCelebrate]=useState(false);
 const [busy,setBusy]=useState(false);
 const celebrateTimer=useRef<number|undefined>(undefined);
 useEffect(()=>()=>{if(celebrateTimer.current!==undefined)window.clearTimeout(celebrateTimer.current)},[]);
 useEffect(()=>{localStorage.setItem('deva-zoom-save',JSON.stringify(s))},[s]);
 const update=(patch:Partial<Save>)=>setS(v=>({...v,...patch}));
 const go=(stage:Stage)=>{if(stage==='dig'){if(celebrateTimer.current!==undefined)window.clearTimeout(celebrateTimer.current);setShowCelebrate(false);setBusy(false);setS(v=>({...initial,stage:'dig',score:v.score,dinos:v.dinos}));}else update({stage,feedback:''});};
 const celebrate=(msg:string,patch:Partial<Save>)=>{setBusy(true);setShowCelebrate(true);update({...patch,celebrate:msg});if(celebrateTimer.current!==undefined)window.clearTimeout(celebrateTimer.current);const timer=window.setTimeout(()=>{setShowCelebrate(false);setBusy(false);},2100);celebrateTimer.current=timer};
 const quizKey=s.stage as keyof typeof quizzes;
 const quiz=quizzes[quizKey];
 const choose=(a:string)=>{
  if(!quiz||busy)return;
  const item=quiz[s.q];
  if(a!==item.correct){update({feedback:'Coba sekali lagi ya, penjelajah! 💛'});return}
  const next=s.q+1;
  if(next<quiz.length){update({q:next,score:s.score+10,answered:Math.min(9,s.answered+1),feedback:item.why});}
  else if(s.stage==='digQuiz'){celebrate('FOSIL DITEMUKAN! 🎉',{stage:'clean',q:0,score:s.score+10,answered:Math.min(9,s.answered+1),feedback:''})}
  else if(s.stage==='cleanQuiz'){celebrate('FOSIL BERSIH! ✨',{stage:'revive',q:0,score:s.score+10,answered:Math.min(9,s.answered+1),feedback:''})}
  else {celebrate('DINOSAURUS BERHASIL HIDUP! 🦖',{stage:'zoo',q:0,score:s.score+10,answered:Math.min(9,s.answered+1),dinos:Array.from(new Set([...s.dinos,'T-Rex Junior'])),feedback:''})}
 };
 const progress=s.stage==='dig'?s.dig/5:s.stage==='clean'?s.clean/3:s.stage==='revive'?s.q/3:0;
 const stageName:Record<Stage,string>={home:'Basecamp Deva',dig:'Gali Fosil',digQuiz:'Tantangan Penemu',clean:'Bersihkan Fosil',cleanQuiz:'Puzzle Restorasi',revive:'Bangkitkan Dino',zoo:'Kebun Dino',parent:'Ruang Orang Tua'};
 const nav=[['home','🏕️','Beranda'],['zoo','🦕','Kebun Dino'],['parent','⭐','Belajar']];
 const completedQuestions=s.answered;
 const reset=()=>{if(confirm('Mulai petualangan baru? Koleksi dan skor akan direset.')){if(celebrateTimer.current!==undefined)window.clearTimeout(celebrateTimer.current);localStorage.removeItem('deva-zoom-save');setShowCelebrate(false);setBusy(false);setS(initial)}};
 return <div className="app">
  <header className="topbar"><button className="brand" onClick={()=>go('home')}><span className="brand-icon">🦖</span><span>DEVA <b>DINO ZOOM</b><small>Petualangan Penemu Fosil</small></span></button><div className="score">⭐ {s.score} poin</div></header>
  <main>
   {s.stage==='home'&&<section className="home">
    <div className="poster-wrap"><img className="poster" src="/concept-poster.webp" alt="Konsep petualangan Deva Dino Zoom"/></div>
    <div className="welcome">
     <div className="welcome-copy"><span className="eyebrow">HALO, PENJELAJAH CILIK!</span><h1>Siap berpetualang<br/><em>bersama dinosaurus?</em></h1><p>Temukan fosil, pecahkan tantangan seru, lalu hidupkan dinosaurus purba!</p><button className="big-button" onClick={()=>go('dig')}>🚀 Mulai Petualangan <span>→</span></button>
     <div className="mini-stats"><span>⛏️ 3 tahap seru</span><span>🧠 Belajar sambil bermain</span><span>🏆 Kumpulkan Dino</span></div></div>
     <div className="hero-kid"><div className="sun">☀️</div><img src="/deva-character.webp" alt="Karakter Deva, penjelajah fosil"/><div className="speech">Ayo cari fosil! <b>👋</b></div></div>
    </div>
    <div className="steps"><h2>🗺️ Peta Petualangan</h2><div className="step-grid"><article><span>⛏️</span><b>1. Gali Fosil</b><small>Temukan tulang yang tersembunyi</small></article><article><span>🧽</span><b>2. Bersihkan Fosil</b><small>Rawat dan susun tulangnya</small></article><article><span>🧬</span><b>3. Hidupkan Dino</b><small>Pecahkan kode kehidupan</small></article><article><span>🌴</span><b>4. Kebun Dino</b><small>Lihat koleksi dinosaurusmu</small></article></div></div>
    <p className="credit">Ide game by Deva Adhinata · Dibuat by Ayah ❤️</p>
   </section>}
   {['dig','digQuiz','clean','cleanQuiz','revive'].includes(s.stage)&&<section className="game-screen">
    <div className="game-head"><button className="back" onClick={()=>go('home')}>← Beranda</button><div><span className="eyebrow">MISI DEVA</span><h1>{stageName[s.stage]}</h1></div><div className="mission-chip">⭐ {s.score}</div></div>
    <div className="stage-track">{['dig','clean','revive'].map((st,i)=><div className={'track-item '+(s.stage===st||((i===0&&s.stage==='digQuiz')||(i===1&&s.stage==='cleanQuiz'))?'active':'')} key={st}><span>{i+1}</span>{['Penggalian','Restorasi','Menghidupkan'][i]}</div>)}</div>
    <div className="play-layout"><div className="scene-card">
      <div className="scene-sky"><span>☁️</span><span>🦅</span><span>☀️</span></div>
      <div className="scene-title">{s.stage==='dig'||s.stage==='digQuiz'?'Lembah Fosil Rahasia':s.stage==='clean'||s.stage==='cleanQuiz'?'Laboratorium Fosil Deva':'Mesin Waktu DNA'}</div>
      {s.stage==='dig'&&<><div className="dig-pit"><div className="soil soil1"></div><div className="soil soil2"></div><div className="soil soil3"></div><div className="fossil">🦴</div><div className="sparkle">✨</div></div><div className="scene-footer">⛏️ Ketuk tanah untuk menggali lapisan berikutnya!</div></>}
      {(s.stage==='clean'||s.stage==='cleanQuiz')&&<div className="lab-art"><div className="brush">🧹</div><div className="bone-art">🦴</div><div className="bubbles">✨ ✨ 🫧</div><div className="lab-table">MEJA RESTORASI</div></div>}
      {s.stage==='revive'&&<div className="dna-art"><div className="portal">🌀<b>🦖</b></div><div className="dna-strand">🧬</div><span className="electric">⚡ ✨ ⚡</span></div>}
      <div className="kid-guide"><img src="/deva-character.webp" alt="Deva"/><div><b>Deva berkata:</b><p>{s.stage==='dig'?'Aku melihat sesuatu di bawah tanah! Bantu aku menggali, ya!':s.stage==='digQuiz'?'Kita jawab 3 soal agar fosil bisa dibawa ke lab!':s.stage==='clean'?'Fosilnya sudah ditemukan! Yuk bersihkan sampai kinclong!':s.stage==='cleanQuiz'?'Fosilnya bersih! Selesaikan puzzle agar siap dihidupkan!':'Ayo pecahkan 3 tantangan DNA untuk membangunkan dinosaurus!'}</p></div></div>
     </div>
     <div className="task-card">
      {s.stage==='dig'&&<><span className="task-icon">⛏️</span><h2>Gali lapisan tanah</h2><p>Gunakan sekopmu. Setiap ketukan membuka satu lapisan baru.</p><div className="progress-label"><b>Lapisan tanah</b><strong>{s.dig}/5</strong></div><div className="progress"><i style={{width:`${s.dig/5*100}%`}}/></div><button className="big-button full" disabled={busy||s.dig>=5} onClick={()=>{if(busy||s.dig>=5)return;const n=s.dig+1;if(n>=5)celebrate('KAMU MENEMUKAN FOSIL! 🎉',{dig:5,stage:'digQuiz',q:0,score:s.score+15});else update({dig:n,score:s.score+2})}}>🔨 Gali tanah! ({s.dig}/5)</button><small className="hint">Tinggal {5-s.dig} ketukan lagi</small></>}
      {s.stage==='digQuiz'&&<QuizCard quiz={quiz} q={s.q} feedback={s.feedback} choose={choose} disabled={busy}/>}
      {s.stage==='clean'&&<><span className="task-icon">🧽</span><h2>Bersihkan fosil</h2><p>Ketuk tombol sikat sebanyak 3 kali untuk menghilangkan debu purba.</p><div className="clean-progress">{[0,1,2].map(i=><span className={i<s.clean?'done':''} key={i}>{i<s.clean?'✨':'🦴'}</span>)}</div><button className="big-button full" disabled={busy||s.clean>=3} onClick={()=>{if(busy||s.clean>=3)return;const n=s.clean+1;if(n>=3)celebrate('FOSIL KEMBALI BERSIH! ✨',{clean:3,stage:'cleanQuiz',q:0,score:s.score+15});else update({clean:n,score:s.score+3})}}>🪥 Bersihkan fosil! ({s.clean}/3)</button><small className="hint">Setiap gosokan mengangkat debu fosil</small></>}
      {s.stage==='cleanQuiz'&&<QuizCard quiz={quiz} q={s.q} feedback={s.feedback} choose={choose} disabled={busy}/>}
      {s.stage==='revive'&&<QuizCard quiz={quiz} q={s.q} feedback={s.feedback} choose={choose} final disabled={busy}/>}
     </div></div>
   </section>}
   {s.stage==='zoo'&&<section className="zoo-screen"><button className="back" onClick={()=>go('home')}>← Beranda</button><div className="zoo-banner"><div><span className="eyebrow">MISI BERHASIL</span><h1>Selamat datang di<br/>Kebun Dino Deva! 🎉</h1><p>Dinosaurus yang kamu hidupkan sekarang punya rumah baru.</p><button className="big-button" onClick={()=>go('dig')}>🌈 Petualangan Lagi</button></div><img src="/deva-character.webp" alt="Deva"/></div><div className="dino-grid">{dinos.filter(d=>s.dinos.includes(d.name)).map(d=><article className="dino-card" key={d.name}><span>{d.emoji}</span><h2>{d.name}</h2><b>{d.kind}</b><p>{d.desc}</p><small>💚 Teman baru Deva</small></article>)}</div><div className="completion">🏆 Hebat! Kamu berhasil menyelesaikan misi menggali, membersihkan, dan menghidupkan dinosaurus.</div></section>}
   {s.stage==='parent'&&<section className="parent-screen"><button className="back" onClick={()=>go('home')}>← Beranda</button><h1>⭐ Catatan Belajar Deva</h1><p>Ringkasan petualangan dan pencapaian belajar.</p><div className="parent-stats"><div>⭐<b>{s.score}</b><small>Total poin</small></div><div>🦕<b>{s.dinos.length}</b><small>Dino ditemukan</small></div><div>🧠<b>{completedQuestions} / 9</b><small>Tantangan selesai</small></div></div><div className="parent-note"><h3>Yang dipelajari</h3><p>Penjumlahan, pengurangan, perkalian sederhana, pengamatan, ketelitian, dan pengenalan DNA.</p><small>Progres tersimpan di perangkat ini.</small></div><button className="reset" onClick={reset}>↻ Reset petualangan</button></section>}
  </main>
  <nav className="bottom-nav">{nav.map(([id,ic,label])=><button className={s.stage===id?'selected':''} key={id} onClick={()=>go(id as Stage)}><span>{ic}</span>{label}</button>)}</nav>
  {showCelebrate&&<div className="celebrate"><div className="confetti">🎊 ✨ 🎉 🌟 🎈</div><div className="celebrate-card"><div>🏆</div><h2>{s.celebrate}</h2><p>Deva hebat sekali! Teruskan petualanganmu!</p><span>⭐ + poin petualangan</span></div></div>}
 </div>
}
function QuizCard({quiz,q,feedback,choose,final=false,disabled=false}:{quiz:any[],q:number,feedback:string,choose:(a:string)=>void,final?:boolean,disabled?:boolean}){
 const item=quiz[q] ?? quiz[quiz.length-1];
 if(!item)return null;
 return <><span className="task-icon">{final?'🧬':'🧠'}</span><h2>{final?'Aktifkan DNA Dino!':'Tantangan Pintar Deva'}</h2><div className="quiz-count">SOAL {q+1} DARI {quiz.length}</div><div className="question">{item.q}</div><div className="answers">{item.a.map((a:string)=><button key={a} disabled={disabled} onClick={()=>choose(a)}>{a}</button>)}</div>{feedback&&<div className="feedback">{feedback}</div>}<div className="quiz-dots">{quiz.map((_:any,i:number)=><i className={i<=q?'on':''} key={i}/>)}</div><small className="hint">Pilih jawaban yang paling tepat, ya!</small></>
}

export default App;
