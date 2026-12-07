import React, { useEffect, useMemo, useState } from 'react';
import './style.css';

type Stage = 'home'|'dig'|'quiz'|'clean'|'revive'|'zoo'|'collection';
type Dino = { id:string; name:string; file:string; kind:string; habitat:string; x:number; y:number; };
const species:Dino[] = [
 {id:'trex',name:'Tyrannosaurus Rex',file:'trex.png',kind:'Karnivora',habitat:'Lembah Batu'},
 {id:'triceratops',name:'Triceratops',file:'triceratops.png',kind:'Herbivora',habitat:'Padang Rumput'},
 {id:'stegosaurus',name:'Stegosaurus',file:'stegosaurus.png',kind:'Herbivora',habitat:'Hutan Tropis'},
 {id:'brachiosaurus',name:'Brachiosaurus',file:'brachiosaurus.png',kind:'Herbivora',habitat:'Hutan Raksasa'},
 {id:'velociraptor',name:'Velociraptor',file:'velociraptor.png',kind:'Karnivora',habitat:'Lembah Batu'},
 {id:'ankylosaurus',name:'Ankylosaurus',file:'ankylosaurus.png',kind:'Herbivora',habitat:'Padang Rumput'},
 {id:'parasaurolophus',name:'Parasaurolophus',file:'parasaurolophus.png',kind:'Herbivora',habitat:'Hutan Tropis'},
 {id:'spinosaurus',name:'Spinosaurus',file:'spinosaurus.png',kind:'Karnivora',habitat:'Laguna'},
 {id:'pteranodon',name:'Pteranodon',file:'pteranodon.png',kind:'Pemakan ikan',habitat:'Tebing Angin'},
 {id:'diplodocus',name:'Diplodocus',file:'diplodocus.png',kind:'Herbivora',habitat:'Hutan Raksasa'},
 {id:'pachycephalosaurus',name:'Pachycephalosaurus',file:'pachycephalosaurus.png',kind:'Herbivora',habitat:'Padang Rumput'},
 {id:'iguanodon',name:'Iguanodon',file:'iguanodon.png',kind:'Herbivora',habitat:'Hutan Tropis'},
 {id:'carnotaurus',name:'Carnotaurus',file:'carnotaurus.png',kind:'Karnivora',habitat:'Lembah Batu'},
 {id:'dilophosaurus',name:'Dilophosaurus',file:'dilophosaurus.png',kind:'Karnivora',habitat:'Hutan Tropis'},
 {id:'archaeopteryx',name:'Archaeopteryx',file:'archaeopteryx.png',kind:'Pemakan serangga',habitat:'Tebing Angin'}
];
const quiz = [
 {q:'Deva menemukan 3 tulang lalu 4 lagi. Berapa jumlahnya?',a:['6','7','8'],correct:'7'},
 {q:'Ada 10 lapisan tanah. Sudah digali 6. Berapa tersisa?',a:['3','4','5'],correct:'4'},
 {q:'Ada 2 fosil kecil dan 5 fosil besar. Berapa semuanya?',a:['7','8','9'],correct:'7'}
];
const load = () => { try { const x=JSON.parse(localStorage.getItem('deva-zoom-save')||'{}'); return {dinos:Array.isArray(x.dinos)?x.dinos.filter((id:string)=>species.some(d=>d.id===id)):[],score:Number(x.score)||0}; } catch { return {dinos:[],score:0}; } };
function App(){
 const saved=useMemo(load,[]); const [stage,setStage]=useState<Stage>('home'); const [dinos,setDinos]=useState<string[]>(saved.dinos); const [score,setScore]=useState(saved.score); const [dig,setDig]=useState(0); const [q,setQ]=useState(0); const [clean,setClean]=useState(0); const [message,setMessage]=useState(''); const [newDino,setNewDino]=useState<Dino|null>(null); const [moving,setMoving]=useState(true);
 useEffect(()=>{localStorage.setItem('deva-zoom-save',JSON.stringify({dinos,score}));},[dinos,score]);
 const owned=species.filter(d=>dinos.includes(d.id));
 const discover=()=>{const pool=species.filter(d=>!dinos.includes(d.id));const pick=pool.length?pool[Math.floor(Math.random()*pool.length)]:species[Math.floor(Math.random()*species.length)];setNewDino(pick);if(!dinos.includes(pick.id))setDinos(v=>[...v,pick.id]);setScore(v=>v+50);setStage('zoo');};
 const start=()=>{setDig(0);setQ(0);setClean(0);setNewDino(null);setMessage('');setStage('dig')};
 const answer=(a:string)=>{if(a!==quiz[q].correct){setMessage('Belum tepat. Coba lagi, penjelajah!');return;}setMessage('Hebat! Jawaban benar.');setScore(v=>v+10);if(q<quiz.length-1)setQ(v=>v+1);else {setQ(0);setStage('clean');setMessage('');}};
 return <div className="app-shell">
  <header className="hud"><button className="brand" onClick={()=>setStage('home')}><span>🦖</span><b>DEVA DINO ZOOM</b></button><div className="hud-stat"><small>POIN</small><b>⭐ {score.toLocaleString('id-ID')}</b></div><div className="hud-stat"><small>KOLEKSI</small><b>🦕 {owned.length}/15</b></div><button className="hud-btn" onClick={()=>setStage('collection')}>📖 Koleksi</button></header>
  {stage==='home'&&<main className="home-screen"><div className="home-art"><img src="/deva-character.webp"/><div><span className="kicker">PETUALANGAN DIMULAI!</span><h1>Temukan Fosil,<br/><em>Hidupkan Dino!</em></h1><p>Jelajahi dunia purba dan bangun kebun dinosaurus milik Deva.</p><button className="primary" onClick={start}>🚀 Mulai Petualangan</button></div></div><div className="home-features"><span>⛏️ Gali fosil</span><span>🧬 Hidupkan dinosaurus</span><span>🌴 Bangun kebun 2.5D</span></div></main>}
  {stage==='dig'&&<main className="mission"><div className="mission-title"><button onClick={()=>setStage('home')}>← Beranda</button><div><small>MISI 01</small><h1>Penggalian Fosil</h1></div></div><div className="mission-layout"><div className="dig-scene"><div className="dig-sky">🌤️ LEMBAH FOSIL RAHASIA</div><div className="dig-ground"><div className="fossil-bone" style={{opacity:Math.max(.12,dig/5)}}>🦴</div>{[0,1,2,3,4].map(i=><div key={i} className={`soil-layer layer-${i} ${dig>i?'removed':''}`}><span>Tanah {i+1}</span></div>)}<div className="shovel">⛏️</div><div className="dust">✦　·　✧</div></div><p>Setiap ketukan mengangkat satu lapisan tanah!</p></div><div className="task-panel"><div className="big-emoji">⛏️</div><h2>Gali dengan hati-hati</h2><p>Fosil tersembunyi di bawah lima lapisan tanah.</p><div className="meter"><span style={{width:`${dig*20}%`}}/></div><b>{dig}/5 lapisan terbuka</b><button className="primary wide" disabled={dig>=5} onClick={()=>{setDig(v=>v+1);setScore(v=>v+2);if(dig===4){setTimeout(()=>setStage('quiz'),500)}}}>🔨 Gali tanah!</button></div></div></main>}
  {stage==='quiz'&&<main className="quiz-screen"><small>TANTANGAN PENEMU</small><h1>Asah otak Deva! 🧠</h1><div className="quiz-box"><b>SOAL {q+1} / 3</b><h2>{quiz[q].q}</h2><div className="answer-list">{quiz[q].a.map(a=><button key={a} onClick={()=>answer(a)}>{a}</button>)}</div>{message&&<p>{message}</p>}</div></main>}
  {stage==='clean'&&<main className="quiz-screen"><small>LABORATORIUM FOSIL</small><h1>Bersihkan fosilnya! 🧽</h1><div className="clean-box"><div className="clean-bone">🦴</div><p>Gunakan sikat untuk membersihkan debu purba.</p><div className="meter"><span style={{width:`${clean/3*100}%`}}/></div><button className="primary" onClick={()=>{const n=clean+1;setClean(n);if(n>=3)setStage('revive')}}>🪥 Bersihkan ({clean}/3)</button></div></main>}
  {stage==='revive'&&<main className="quiz-screen"><small>MESIN WAKTU DNA</small><h1>DNA berhasil dipulihkan!</h1><div className="clean-box"><div className="portal">🧬✨</div><p>Siapakah dinosaurus yang akan hidup kembali?</p><button className="primary" onClick={discover}>⚡ Hidupkan dinosaurus!</button></div></main>}
  {stage==='zoo'&&<main className="zoo-screen"><div className="zoo-topline"><div><small>SELAMAT DATANG DI</small><h1>Kebun Dino Deva 🌴</h1><p>Dinosaurus hidup dan berkeliaran di habitatnya.</p></div><div className="zoo-actions"><button onClick={()=>setMoving(v=>!v)}>{moving?'⏸ Jeda gerak':'▶ Lanjut gerak'}</button><button onClick={()=>setStage('collection')}>📖 Koleksi {owned.length}/15</button><button className="primary" onClick={start}>⛏️ Cari Dino Lagi</button></div></div><div className="park-viewport"><div className="park-world"><img className="park-background" src="/world/dino-park-isometric.png"/><div className="park-title">KEBUN DINO DEVA</div>{owned.map((d,i)=><div key={d.id} className={`dino-wander dino-${i%5} ${moving?'moving':''}`} style={{left:`${[18,37,56,73,83,28,47,65,12,90,42,78,24,60,88][i]}%`,top:`${[34,50,29,57,42,68,20,72,52,22,43,16,60,34,75][i]}%`,animationDelay:`${i*.65}s`}><img src={`/dinos/${d.file}`} alt={d.name}/><span>{d.name}</span></div>)}</div></div><div className="zoo-legend"><span>🦕 {owned.length} dinosaurus tinggal di kebun</span><span>✨ {15-owned.length} spesies masih misterius</span><span>Gerakan karakter: {moving?'Aktif':'Dijeda'}</span></div>{newDino&&<div className="discovery-modal"><div className="discovery-card"><span className="kicker">PENEMUAN BARU!</span><img src={`/dinos/${newDino.file}`}/><h2>{newDino.name}</h2><p>{newDino.kind} · Habitat: {newDino.habitat}</p><button className="primary" onClick={()=>setNewDino(null)}>Masukkan ke Kebun!</button></div></div>}</main>}
  {stage==='collection'&&<main className="collection-screen"><div className="mission-title"><button onClick={()=>setStage('zoo')}>← Kebun Dino</button><div><small>ENSIKLOPEDIA PURBA</small><h1>Koleksi 15 Dino</h1></div></div><div className="collection-grid">{species.map(d=><article className={`species-card ${dinos.includes(d.id)?'found':''}`} key={d.id}><img src={`/dinos/${d.file}`}/><h3>{dinos.includes(d.id)?d.name:'???'}</h3><small>{dinos.includes(d.id)?d.kind:'Belum ditemukan'}</small></article>)}</div></main>}
  <footer>Ide game by Deva Adhinata · Dibuat by Ayah ❤️</footer>
 </div>
}
export default App;
