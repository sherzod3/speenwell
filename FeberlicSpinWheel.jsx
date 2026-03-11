import { useState, useRef, useEffect } from "react";

/* ─── PRIZE DATA ─── */
const PRIZE_LIST = [
  {
    key: "feberlic",
    emoji: "💎",
    name: "Feberlic Nabor",
    detail: "5 000 000 so'm",
    count: "150 dona",
    bg: "#fce7f3", col: "#be185d",
    imgUrl: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=85",
    imgAlt: "Feberlic kosmetika nabori",
    desc: "Feberlic'ning maxsus parfyumeriya va kosmetika to'plami. Narxi 5 000 000 so'm!",
  },
  {
    key: "iphone",
    emoji: "📱",
    name: "iPhone 17 Pro",
    detail: "Eng yangi model",
    count: "55 dona",
    bg: "#dbeafe", col: "#1d4ed8",
    imgUrl: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600&q=85",
    imgAlt: "iPhone 17 Pro",
    desc: "Apple'ning eng yangi iPhone 17 Pro modeli. Eng kuchli kamera va protsessor!",
  },
  {
    key: "redmi",
    emoji: "📲",
    name: "Redmi 15 Pro",
    detail: "Xiaomi",
    count: "33 dona",
    bg: "#fff7ed", col: "#c2410c",
    imgUrl: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&q=85",
    imgAlt: "Redmi 15 Pro",
    desc: "Xiaomi Redmi 15 Pro — kuchli batareya, zo'r kamera va tez protsessor bilan!",
  },
  {
    key: "macbook",
    emoji: "💻",
    name: "MacBook Air M4",
    detail: "Apple",
    count: "10 dona",
    bg: "#dcfce7", col: "#166534",
    imgUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=85",
    imgAlt: "MacBook Air M4",
    desc: "Apple MacBook Air M4 — eng yengil va eng tez laptop. Cheksiz mahsuldorlik!",
  },
  {
    key: "car",
    emoji: "🚗",
    name: "Onix Avtomobil",
    detail: "Chevrolet Onix",
    count: "5 dona",
    bg: "#fee2e2", col: "#b91c1c",
    imgUrl: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600&q=85",
    imgAlt: "Chevrolet Onix",
    desc: "Chevrolet Onix — zamonaviy dizayn, tejamkor dvigatel va yuqori xavfsizlik!",
  },
  {
    key: "tv",
    emoji: "📺",
    name: "Samsung Smart TV",
    detail: "4K UHD",
    count: "1 dona",
    bg: "#ede9fe", col: "#6d28d9",
    imgUrl: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=600&q=85",
    imgAlt: "Samsung Smart TV",
    desc: "Samsung Smart TV 4K UHD — cristal clear tasvirlar va smart funksiyalar bilan!",
  },
  {
    key: "gold",
    emoji: "🥇",
    name: "Oltin Quyma",
    detail: "100 gram",
    count: "2 dona",
    bg: "#fef9c3", col: "#854d0e",
    imgUrl: "https://images.unsplash.com/photo-1610375461246-83df859d849d?w=600&q=85",
    imgAlt: "Oltin quyma 100 gram",
    desc: "Sof 999 namunali oltin quyma, 100 gram. Bebaho sovg'a!",
  },
];

/* ─── WHEEL SEGMENTS (13 dona) ─── */
const SEGMENTS = [
  { ...PRIZE_LIST[0], c1:"#ff1493", c2:"#c2185b" },
  { ...PRIZE_LIST[1], c1:"#00c6ff", c2:"#0072ff" },
  { ...PRIZE_LIST[2], c1:"#ff9a00", c2:"#e65c00" },
  { ...PRIZE_LIST[0], c1:"#e91e8c", c2:"#880e4f" },
  { ...PRIZE_LIST[3], c1:"#00c853", c2:"#007e33" },
  { ...PRIZE_LIST[1], c1:"#00e5ff", c2:"#006064" },
  { ...PRIZE_LIST[6], c1:"#FFD700", c2:"#e65100" },
  { ...PRIZE_LIST[0], c1:"#ff1493", c2:"#c2185b" },
  { ...PRIZE_LIST[2], c1:"#ffb300", c2:"#e65c00" },
  { ...PRIZE_LIST[4], c1:"#ff5252", c2:"#b71c1c" },
  { ...PRIZE_LIST[1], c1:"#40c4ff", c2:"#01579b" },
  { ...PRIZE_LIST[5], c1:"#7c4dff", c2:"#311b92" },
  { ...PRIZE_LIST[2], c1:"#ff7043", c2:"#bf360c" },
];

const N       = SEGMENTS.length;
const SEG_RAD = (Math.PI * 2) / N;
const SEG_DEG = 360 / N;

function lighten(hex, amt) {
  const n = parseInt(hex.replace("#",""), 16);
  return `rgb(${Math.min(255,(n>>16)+amt)},${Math.min(255,((n>>8)&0xff)+amt)},${Math.min(255,(n&0xff)+amt)})`;
}

/* ═══════════════════════════════════════════════
   WHEEL CANVAS  — 2× Retina, text stroked
════════════════════════════════════════════════ */
function Wheel({ rotation }) {
  const ref   = useRef(null);
  const LOG   = 500;
  const DPR   = 2;
  const PX    = LOG * DPR;
  const C     = PX / 2;
  const R     = C - 14 * DPR;

  useEffect(() => {
    const cv  = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, PX, PX);

    /* outer glow */
    const og = ctx.createRadialGradient(C,C,R-4,C,C,R+28*DPR);
    og.addColorStop(0,"rgba(255,20,147,0.22)");
    og.addColorStop(1,"rgba(255,20,147,0)");
    ctx.beginPath(); ctx.arc(C,C,R+28*DPR,0,Math.PI*2);
    ctx.fillStyle=og; ctx.fill();

    SEGMENTS.forEach((seg,i)=>{
      const a0   = -Math.PI/2 + i*SEG_RAD;
      const a1   = a0 + SEG_RAD;
      const aMid = a0 + SEG_RAD/2;

      /* fill gradient */
      const grd = ctx.createLinearGradient(
        C+Math.cos(aMid)*R*0.08, C+Math.sin(aMid)*R*0.08,
        C+Math.cos(aMid)*R,      C+Math.sin(aMid)*R
      );
      grd.addColorStop(0, lighten(seg.c1, 55));
      grd.addColorStop(0.3, lighten(seg.c1, 18));
      grd.addColorStop(0.72, seg.c1);
      grd.addColorStop(1, seg.c2);
      ctx.beginPath(); ctx.moveTo(C,C); ctx.arc(C,C,R,a0,a1); ctx.closePath();
      ctx.fillStyle=grd; ctx.fill();

      /* shine */
      const sh = ctx.createLinearGradient(
        C+Math.cos(aMid)*R*0.05, C+Math.sin(aMid)*R*0.05,
        C+Math.cos(aMid)*R*0.48, C+Math.sin(aMid)*R*0.48
      );
      sh.addColorStop(0,"rgba(255,255,255,0.33)");
      sh.addColorStop(1,"rgba(255,255,255,0)");
      ctx.beginPath(); ctx.moveTo(C,C); ctx.arc(C,C,R,a0,a1); ctx.closePath();
      ctx.fillStyle=sh; ctx.fill();

      /* divider line */
      ctx.save();
      ctx.beginPath(); ctx.moveTo(C,C);
      ctx.lineTo(C+Math.cos(a0)*R, C+Math.sin(a0)*R);
      ctx.strokeStyle="rgba(255,255,255,0.65)"; ctx.lineWidth=2*DPR; ctx.stroke();
      ctx.restore();

      /* text block — rotated upright along the slice */
      ctx.save();
      ctx.translate(C, C);
      ctx.rotate(aMid + Math.PI/2);          // face outward, upright

      const BASE = -(R * 0.67);              // outward distance

      /* emoji circle */
      const eY = BASE - 28*DPR;
      ctx.beginPath(); ctx.arc(0, eY, 15*DPR, 0, Math.PI*2);
      ctx.fillStyle="rgba(255,255,255,0.2)"; ctx.fill();
      ctx.font=`${17*DPR}px serif`;
      ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.shadowBlur=0;
      ctx.fillText(seg.emoji, 0, eY);

      /* label */
      const labelY = BASE + 4*DPR;
      ctx.font=`bold ${10.5*DPR}px 'Segoe UI',Arial,sans-serif`;
      ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.lineWidth=4*DPR; ctx.lineJoin="round"; ctx.miterLimit=2;
      ctx.strokeStyle="rgba(0,0,0,0.7)"; ctx.strokeText(seg.name, 0, labelY);
      ctx.fillStyle="#ffffff"; ctx.shadowColor="rgba(0,0,0,0.4)"; ctx.shadowBlur=5*DPR;
      ctx.fillText(seg.name, 0, labelY);

      /* sub */
      const subY = BASE + 18*DPR;
      ctx.font=`${8*DPR}px 'Segoe UI',Arial,sans-serif`;
      ctx.strokeStyle="rgba(0,0,0,0.55)"; ctx.lineWidth=3*DPR;
      ctx.strokeText(seg.detail, 0, subY);
      ctx.fillStyle="rgba(255,255,255,0.9)"; ctx.shadowBlur=3*DPR;
      ctx.fillText(seg.detail, 0, subY);

      ctx.restore();
    });

    /* outer ring */
    ctx.beginPath(); ctx.arc(C,C,R,0,Math.PI*2);
    ctx.strokeStyle="rgba(255,255,255,0.55)"; ctx.lineWidth=2.5*DPR; ctx.stroke();

    /* rim dots */
    for(let i=0;i<N;i++){
      const a=-Math.PI/2+(i+0.5)*SEG_RAD;
      ctx.beginPath(); ctx.arc(C+Math.cos(a)*(R-9*DPR), C+Math.sin(a)*(R-9*DPR), 3.8*DPR, 0, Math.PI*2);
      ctx.fillStyle="#fff"; ctx.shadowColor="#fff"; ctx.shadowBlur=7*DPR; ctx.fill();
      ctx.shadowBlur=0;
    }

    /* medallion */
    ctx.save();
    ctx.shadowColor="rgba(0,0,0,0.38)"; ctx.shadowBlur=20*DPR;
    const cg=ctx.createRadialGradient(C-14*DPR,C-14*DPR,0,C,C,56*DPR);
    cg.addColorStop(0,"#fffff5"); cg.addColorStop(0.3,"#FFE566");
    cg.addColorStop(0.68,"#FFA500"); cg.addColorStop(1,"#ff1493");
    ctx.beginPath(); ctx.arc(C,C,56*DPR,0,Math.PI*2);
    ctx.fillStyle=cg; ctx.fill(); ctx.restore();

    ctx.beginPath(); ctx.arc(C,C,56*DPR,0,Math.PI*2);
    ctx.strokeStyle="rgba(255,255,255,0.88)"; ctx.lineWidth=3*DPR; ctx.stroke();
    ctx.beginPath(); ctx.arc(C,C,48*DPR,0,Math.PI*2);
    ctx.strokeStyle="rgba(255,255,255,0.25)"; ctx.lineWidth=1.5*DPR; ctx.stroke();

    ctx.fillStyle="#5a0020"; ctx.font=`bold ${10*DPR}px Georgia,serif`;
    ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.shadowBlur=0;
    ctx.fillText("FEBERLIC", C, C-6*DPR);
    ctx.font=`${7.5*DPR}px Georgia,serif`; ctx.fillStyle="#7a1535";
    ctx.fillText("PARFUMERY", C, C+8*DPR);

  }, []);

  return (
    <canvas ref={ref} width={PX} height={PX} style={{
      width:LOG, height:LOG, transform:`rotate(${rotation}deg)`,
      borderRadius:"50%", display:"block",
      maxWidth:"100%", maxHeight:"100%",
      filter:"drop-shadow(0 10px 40px rgba(219,39,119,0.35))",
    }}/>
  );
}

/* ═══ Confetti ═══ */
function Confetti({ active }) {
  if (!active) return null;
  const colors=["#ff69b4","#ff1493","#FFD700","#ff6b6b","#a855f7","#06b6d4","#10b981","#fff","#fce7f3"];
  return (
    <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:9999,overflow:"hidden"}}>
      {Array.from({length:100}).map((_,i)=>(
        <div key={i} style={{
          position:"absolute", left:`${Math.random()*100}%`, top:"-18px",
          width:`${4+Math.random()*11}px`, height:`${4+Math.random()*11}px`,
          borderRadius:Math.random()>0.45?"50%":"2px",
          background:colors[i%colors.length],
          animation:`cfall ${2+Math.random()*3}s ${Math.random()*2}s linear forwards`,
          transform:`rotate(${Math.random()*360}deg)`,
        }}/>
      ))}
      <style>{`@keyframes cfall{0%{transform:translateY(0) rotate(0) scale(1);opacity:1}100%{transform:translateY(110vh) rotate(960deg) scale(0.4);opacity:0}}`}</style>
    </div>
  );
}

/* ═══ Prize Image Modal ═══ */
function PrizeModal({ prize, onClose }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError]   = useState(false);

  useEffect(() => {
    setImgLoaded(false);
    setImgError(false);
  }, [prize]);

  if (!prize) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position:"fixed", inset:0, zIndex:1000,
        background:"rgba(0,0,0,0.55)",
        backdropFilter:"blur(10px)",
        display:"flex", alignItems:"center", justifyContent:"center",
        padding:20,
        animation:"fadeIn 0.2s ease",
      }}
    >
      <style>{`
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes slideUp{from{transform:translateY(40px) scale(0.92);opacity:0}to{transform:translateY(0) scale(1);opacity:1}}
      `}</style>
      <div
        onClick={e=>e.stopPropagation()}
        style={{
          background:"#fff",
          borderRadius:28,
          width:"100%", maxWidth:440,
          overflow:"hidden",
          animation:"slideUp 0.3s cubic-bezier(0.34,1.2,0.64,1)",
          boxShadow:`0 40px 80px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.1)`,
        }}
      >
        {/* image section */}
        <div style={{
          position:"relative", height:260,
          background:`linear-gradient(135deg, ${prize.bg}, ${prize.col}22)`,
          overflow:"hidden",
          display:"flex", alignItems:"center", justifyContent:"center",
        }}>
          {/* large emoji fallback (always visible until image loads) */}
          {!imgLoaded && !imgError && (
            <span style={{fontSize:"6rem", filter:"drop-shadow(0 4px 16px rgba(0,0,0,0.2))"}}>{prize.emoji}</span>
          )}

          {imgError && (
            <div style={{textAlign:"center"}}>
              <span style={{fontSize:"6rem", display:"block"}}>{prize.emoji}</span>
              <p style={{color:prize.col, fontWeight:700, fontSize:"0.85rem", marginTop:8}}>{prize.name}</p>
            </div>
          )}

          {!imgError && (
            <img
              src={prize.imgUrl}
              alt={prize.imgAlt}
              onLoad={()=>setImgLoaded(true)}
              onError={()=>setImgError(true)}
              style={{
                position:"absolute", inset:0,
                width:"100%", height:"100%",
                objectFit:"cover",
                opacity: imgLoaded ? 1 : 0,
                transition:"opacity 0.4s ease",
              }}
            />
          )}

          {/* color overlay for mood */}
          <div style={{
            position:"absolute", inset:0,
            background:`linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.35) 100%)`,
            pointerEvents:"none",
          }}/>

          {/* close btn */}
          <button
            onClick={onClose}
            style={{
              position:"absolute", top:14, right:14,
              width:36, height:36, borderRadius:"50%",
              background:"rgba(0,0,0,0.45)",
              border:"none", cursor:"pointer",
              display:"flex", alignItems:"center", justifyContent:"center",
              color:"#fff", fontSize:"1.1rem", fontWeight:700,
              backdropFilter:"blur(4px)",
              transition:"background 0.2s",
            }}
          >✕</button>

          {/* count badge */}
          <div style={{
            position:"absolute", bottom:14, left:14,
            background:prize.col,
            color:"#fff", fontWeight:800, fontSize:"0.78rem",
            borderRadius:20, padding:"4px 14px",
            boxShadow:"0 4px 12px rgba(0,0,0,0.25)",
            letterSpacing:"0.5px",
          }}>
            🎁 {prize.count}
          </div>
        </div>

        {/* text section */}
        <div style={{padding:"24px 28px 28px"}}>
          <div style={{display:"flex", alignItems:"flex-start", gap:14, marginBottom:14}}>
            <span style={{
              fontSize:"2.8rem", lineHeight:1,
              filter:"drop-shadow(0 2px 8px rgba(0,0,0,0.15))",
            }}>{prize.emoji}</span>
            <div>
              <h3 style={{
                fontFamily:"'Playfair Display',serif",
                fontSize:"1.5rem", fontWeight:900, lineHeight:1.1,
                color:prize.col, marginBottom:4,
              }}>{prize.name}</h3>
              <span style={{
                background:`${prize.col}18`, color:prize.col,
                fontWeight:700, fontSize:"0.8rem",
                borderRadius:8, padding:"3px 10px",
              }}>{prize.detail}</span>
            </div>
          </div>

          <p style={{
            color:"#555", fontSize:"0.9rem", lineHeight:1.65,
            marginBottom:22,
          }}>{prize.desc}</p>

          <button
            onClick={onClose}
            style={{
              width:"100%", border:"none", borderRadius:14, padding:"14px",
              background:`linear-gradient(135deg, ${prize.col}, ${prize.col}cc)`,
              color:"#fff", fontWeight:800, fontSize:"0.95rem",
              cursor:"pointer", fontFamily:"inherit",
              boxShadow:`0 8px 24px ${prize.col}44`,
              transition:"all 0.2s",
            }}
          >
            ✓ Yopish
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════
   MAIN
════════════════════════════════════ */
export default function FeberlicSpinWheel() {
  const [step,      setStep]      = useState("reg");
  const [form,      setForm]      = useState({ name:"", phone:"" });
  const [errors,    setErrors]    = useState({});
  const [rotation,  setRotation]  = useState(0);
  const [spinning,  setSpinning]  = useState(false);
  const [prize,     setPrize]     = useState(null);
  const [confetti,  setConfetti]  = useState(false);
  const [modalItem, setModalItem] = useState(null);
  const [tgStatus,   setTgStatus]   = useState(null);
  const [alreadySpun, setAlreadySpun] = useState(false); // storage dan tekshiriladi
  const [spunInfo,    setSpunInfo]    = useState(null);  // { name, phone, prize, code }
  const rotRef = useRef(0);

  // Sahifa ochilganda storage tekshirish
  useEffect(() => {
    const checkStorage = async () => {
      try {
        const result = await window.storage.get("feberlic_spun");
        if (result && result.value) {
          const info = JSON.parse(result.value);
          setAlreadySpun(true);
          setSpunInfo(info);
        }
      } catch(e) {
        // Hali aylantirilmagan
      }
    };
    checkStorage();
  }, []);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Ism va familiya kiriting";
    if (!/^\+?[\d\s\-]{9,15}$/.test(form.phone)) e.phone = "To'g'ri telefon raqam kiriting";
    return e;
  };

  const submit = ev => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) return setErrors(e);
    setStep("wheel");
  };

  /* Telegram kanalga yuborish */
  const sendToTelegram = async (name, phone, prizeName, prizeDetail, code) => {
    const TOKEN = "8155876430:AAHkemWSy0oq5MCP1zRrpFCYWmfoE8cTjbk";
    const CHAT  = "-1003150862660";
    const now   = new Date();
    const dateStr =
      now.getDate().toString().padStart(2,"0") + "." +
      (now.getMonth()+1).toString().padStart(2,"0") + "." +
      now.getFullYear() + " " +
      now.getHours().toString().padStart(2,"0") + ":" +
      now.getMinutes().toString().padStart(2,"0");

    const text =
      "🎉 YANGI YUTUVCHI!\n" +
      "━━━━━━━━━━━━━━━━━\n" +
      "👤 Ism: " + name + "\n" +
      "📱 Telefon: " + phone + "\n" +
      "━━━━━━━━━━━━━━━━━\n" +
      "🏆 Yutuq: " + prizeName + "\n" +
      "💬 Tavsif: " + prizeDetail + "\n" +
      "🔑 Kod: " + code + "\n" +
      "━━━━━━━━━━━━━━━━━\n" +
      "📅 Sana: " + dateStr + "\n\n" +
      "✅ Feberlic Omad Gildiragi";

    const apiUrl = "https://api.telegram.org/bot" + TOKEN + "/sendMessage";

    // 1-urinish: to'g'ridan POST
    try {
      const resp = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: CHAT, text }),
      });
      const result = await resp.json();
      if (result.ok) {
        setTgStatus("ok");
        console.log("✅ Telegram yuborildi");
        return;
      }
      setTgStatus("err:" + (result.description || "noma'lum xato"));
      console.warn("Telegram javob:", result);
    } catch(err) {
      // 2-urinish: corsproxy.io orqali
      try {
        const resp2 = await fetch("https://corsproxy.io/?url=" + encodeURIComponent(apiUrl), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: CHAT, text }),
        });
        const r2 = await resp2.json();
        if (r2.ok) { setTgStatus("ok"); return; }
        setTgStatus("err:" + (r2.description || JSON.stringify(r2)));
      } catch(err2) {
        setTgStatus("err:CORS bloklandi — saytga joylashtiring");
        console.error("Barcha urinishlar muvaffaqiyatsiz:", err2.message);
      }
    }
  };

  const spin = async () => {
    if (spinning) return;
    setSpinning(true);
    const extra  = (7 + Math.floor(Math.random()*5)) * 360;
    const rand   = Math.random() * 360;
    const total  = extra + rand;
    const dur    = 5800;
    const startR = rotRef.current;
    let t0 = null;
    const ease = t => 1 - Math.pow(1-t, 4.5);
    const frame = ts => {
      if (!t0) t0 = ts;
      const p   = Math.min((ts-t0)/dur, 1);
      const cur = startR + total*ease(p);
      rotRef.current = cur;
      setRotation(cur);
      if (p < 1) { requestAnimationFrame(frame); return; }
      const fa   = ((cur%360)+360)%360;
      const idx  = Math.floor(((360-fa)%360)/SEG_DEG) % N;
      const won  = SEGMENTS[idx];
      const code = "FBL" + Date.now().toString(36).toUpperCase().slice(-6);
      setPrize({ ...won, winCode: code });
      setSpinning(false);
      setTgStatus('sending');
      sendToTelegram(form.name, form.phone, won.name, won.detail, code);
      // Storage ga saqlash — qayta aylantirishni bloklash uchun
      try {
        await window.storage.set("feberlic_spun", JSON.stringify({
          name:  form.name,
          phone: form.phone,
          prize: won.name,
          sub:   won.detail,
          code:  code,
          date:  new Date().toLocaleDateString("uz-UZ"),
        }));
      } catch(e) { console.log("Storage xato:", e); }
      setTimeout(()=>{
        setConfetti(true); setTimeout(()=>setConfetti(false), 6500); setStep("result");
      }, 700);
    };
    requestAnimationFrame(frame);
  };

  const reset = () => {
    setStep("reg"); setForm({name:"",phone:""}); setErrors({});
    setPrize(null); rotRef.current=0; setRotation(0);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html,body{min-height:100%}

        .root{
          min-height:100vh;
          background:#fdf2f8;
          background-image:
            radial-gradient(ellipse 80% 55% at 0% 0%, rgba(255,105,180,0.45) 0%,transparent 55%),
            radial-gradient(ellipse 60% 45% at 100% 100%, rgba(219,39,119,0.25) 0%,transparent 50%),
            radial-gradient(ellipse 50% 40% at 100% 0%, rgba(255,182,213,0.3) 0%,transparent 50%),
            radial-gradient(ellipse 70% 60% at 0% 100%, rgba(252,231,243,0.5) 0%,transparent 60%);
          display:flex; align-items:center; justify-content:center;
          padding:24px; font-family:'Plus Jakarta Sans',sans-serif;
          position:relative; overflow:hidden;
        }
        .bk{position:fixed;border-radius:50%;pointer-events:none;}
        .card{
          background:rgba(255,255,255,0.86);
          border:1.5px solid rgba(244,114,182,0.2);
          border-radius:32px; padding:38px 44px;
          width:100%; max-width:560px;
          backdrop-filter:blur(28px);
          box-shadow:
            inset 0 1.5px 0 rgba(255,255,255,1),
            0 48px 96px rgba(219,39,119,0.13),
            0 12px 28px rgba(219,39,119,0.08);
          position:relative; z-index:1;
        }

        /* header */
        .logo-row{display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:6px;}
        .logo-box{width:48px;height:48px;background:linear-gradient(135deg,#f9a8d4,#ec4899,#be185d);
          border-radius:15px;display:flex;align-items:center;justify-content:center;font-size:26px;
          box-shadow:0 6px 20px rgba(219,39,119,0.5);}
        .brand{font-family:'Playfair Display',serif;font-size:1.65rem;font-weight:900;letter-spacing:3.5px;
          background:linear-gradient(135deg,#9d174d,#db2777,#f472b6);
          -webkit-background-clip:text;-webkit-text-fill-color:transparent;}
        .tagline{text-align:center;font-size:0.72rem;letter-spacing:2px;text-transform:uppercase;
          color:#f472b6;font-weight:600;margin-bottom:4px;}
        .main-title{font-family:'Playfair Display',serif;font-size:2.4rem;font-weight:900;
          text-align:center;line-height:1.05;
          background:linear-gradient(135deg,#831843 0%,#be185d 35%,#ec4899 65%,#fda4af 100%);
          -webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:26px;}

        /* prize grid */
        .pl-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:24px;}
        .pl-item{
          display:flex;align-items:center;gap:10px;
          border-radius:14px;padding:11px 13px;
          border:1px solid transparent;
          cursor:pointer;
          transition:transform 0.18s,box-shadow 0.18s,border-color 0.18s;
          position:relative; overflow:hidden;
        }
        .pl-item::after{
          content:'👁 Ko\'rish';
          position:absolute; bottom:-30px; left:0; right:0;
          height:30px; display:flex; align-items:center; justify-content:center;
          font-size:0.7rem; font-weight:700; color:#fff;
          background:rgba(0,0,0,0.45);
          transition:bottom 0.2s;
        }
        .pl-item:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(0,0,0,0.12);}
        .pl-item:hover::after{bottom:0;}
        .pl-e{font-size:1.5rem;flex-shrink:0;}
        .pl-t{flex:1;min-width:0;}
        .pl-name{font-size:0.77rem;font-weight:800;line-height:1.2;}
        .pl-det{font-size:0.67rem;opacity:0.62;margin-top:1px;}
        .pl-count{flex-shrink:0;font-size:0.65rem;font-weight:800;
          border-radius:8px;padding:3px 8px;white-space:nowrap;background:rgba(0,0,0,0.08);}

        /* hint text on hover */
        .click-hint{
          text-align:center;font-size:0.7rem;color:rgba(157,23,77,0.45);
          margin-bottom:4px;margin-top:-18px;font-weight:500;
        }

        .divider{height:1.5px;margin:22px 0;
          background:linear-gradient(90deg,transparent,rgba(244,114,182,0.55),rgba(219,39,119,0.4),transparent);}

        /* form */
        .field{margin-bottom:15px;}
        .flabel{display:block;color:#9d174d;font-size:0.79rem;font-weight:700;
          margin-bottom:6px;letter-spacing:0.4px;}
        .finp{width:100%;background:rgba(255,255,255,0.95);
          border:1.8px solid rgba(244,114,182,0.28);
          border-radius:14px;padding:14px 18px;
          color:#3b0764;font-size:0.96rem;font-family:'Plus Jakarta Sans',sans-serif;
          outline:none;transition:all 0.22s;}
        .finp:focus{border-color:#db2777;background:#fff;box-shadow:0 0 0 4px rgba(219,39,119,0.11);}
        .finp::placeholder{color:rgba(190,24,93,0.28);}
        .ferr{color:#e11d48;font-size:0.75rem;margin-top:5px;font-weight:600;}

        .btn-main{width:100%;border:none;border-radius:16px;padding:17px;
          font-size:1.05rem;font-weight:800;font-family:'Plus Jakarta Sans',sans-serif;cursor:pointer;
          background:linear-gradient(135deg,#9d174d 0%,#db2777 45%,#f472b6 100%);
          color:#fff;letter-spacing:0.3px;
          box-shadow:0 10px 30px rgba(219,39,119,0.43);
          transition:all 0.2s;margin-top:10px;position:relative;overflow:hidden;}
        .btn-main::after{content:'';position:absolute;inset:0;
          background:linear-gradient(90deg,transparent,rgba(255,255,255,0.22),transparent);
          transform:translateX(-100%);animation:shine 2.5s infinite;}
        @keyframes shine{to{transform:translateX(100%);}}
        .btn-main:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 18px 40px rgba(219,39,119,0.52);}
        .btn-main:disabled{opacity:0.55;cursor:not-allowed;}
        .btn-main:disabled::after{animation:none;}

        .btn-ghost{width:100%;background:transparent;
          border:1.5px solid rgba(219,39,119,0.2);border-radius:14px;padding:13px;
          color:rgba(157,23,77,0.6);font-size:0.86rem;cursor:pointer;
          font-family:'Plus Jakarta Sans',sans-serif;transition:all 0.2s;margin-top:10px;font-weight:600;}
        .btn-ghost:hover{border-color:rgba(219,39,119,0.42);color:#be185d;}

        /* wheel page */
        .wheel-page{display:flex;flex-direction:column;align-items:center;gap:20px;}
        .user-pill{display:flex;align-items:center;gap:10px;
          background:linear-gradient(135deg,rgba(219,39,119,0.09),rgba(244,114,182,0.07));
          border:1.5px solid rgba(219,39,119,0.18);
          border-radius:30px;padding:10px 24px;
          color:#9d174d;font-size:0.86rem;font-weight:700;}
        .wheel-stage{position:relative;width:500px;height:500px;
          max-width:calc(100vw - 60px);max-height:calc(100vw - 60px);
          display:flex;align-items:center;justify-content:center;}
        .spin-ring{position:absolute;inset:-16px;border-radius:50%;
          background:conic-gradient(#ff69b4 0deg,#f472b6 30deg,#c084fc 60deg,#818cf8 90deg,
            #38bdf8 120deg,#34d399 150deg,#fbbf24 180deg,#f87171 210deg,
            #fb923c 240deg,#f472b6 270deg,#ff69b4 300deg,#fda4af 330deg,#ff69b4 360deg);
          animation:spinRing 5s linear infinite;
          -webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 6px),white calc(100% - 5px));
          mask:radial-gradient(farthest-side,transparent calc(100% - 6px),white calc(100% - 5px));}
        .spin-ring2{position:absolute;inset:-8px;border-radius:50%;
          background:conic-gradient(rgba(255,255,255,0.9),rgba(255,182,213,0.5),rgba(255,255,255,0.9));
          animation:spinRing 3.5s linear infinite reverse;
          -webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),white calc(100% - 2px));
          mask:radial-gradient(farthest-side,transparent calc(100% - 3px),white calc(100% - 2px));}
        @keyframes spinRing{to{transform:rotate(360deg);}}
        .ptr-wrap{position:absolute;top:-28px;left:50%;transform:translateX(-50%);z-index:20;
          filter:drop-shadow(0 6px 16px rgba(219,39,119,0.7));}
        .spin-btn{border:none;border-radius:60px;padding:19px 68px;
          font-size:1.25rem;font-weight:900;font-family:'Plus Jakarta Sans',sans-serif;cursor:pointer;
          background:linear-gradient(135deg,#831843,#be185d,#ec4899,#f9a8d4);
          color:#fff;letter-spacing:2px;text-transform:uppercase;
          box-shadow:0 16px 48px rgba(190,24,93,0.5);
          transition:all 0.2s;position:relative;overflow:hidden;}
        .spin-btn::after{content:'';position:absolute;inset:0;
          background:linear-gradient(90deg,transparent,rgba(255,255,255,0.28),transparent);
          transform:translateX(-100%);animation:shine 1.8s infinite;}
        .spin-btn:hover:not(:disabled){transform:scale(1.06);box-shadow:0 22px 60px rgba(190,24,93,0.65);}
        .spin-btn:disabled{opacity:0.6;cursor:not-allowed;}
        .spin-btn:disabled::after{animation:none;}
        .hint{color:rgba(157,23,77,0.4);font-size:0.76rem;font-weight:500;}

        /* result */
        .result-wrap{text-align:center;animation:popBounce 0.65s cubic-bezier(0.34,1.56,0.64,1);}
        @keyframes popBounce{from{transform:scale(0.35) rotate(-18deg);opacity:0}to{transform:scale(1);opacity:1}}
        .prize-emoji-big{font-size:5.5rem;display:block;margin-bottom:14px;
          filter:drop-shadow(0 0 28px rgba(219,39,119,0.55));
          animation:ePop 0.75s cubic-bezier(0.34,1.56,0.64,1) 0.25s both;}
        @keyframes ePop{from{transform:scale(0)}to{transform:scale(1)}}
        .prize-big-name{font-family:'Playfair Display',serif;font-size:2.2rem;font-weight:900;
          line-height:1.1;margin-bottom:6px;}
        .prize-big-sub{font-size:0.92rem;color:rgba(157,23,77,0.55);margin-bottom:22px;}
        .congrats-txt{color:#6b1535;font-size:0.93rem;line-height:1.7;margin-bottom:22px;}
        .code-card{border:2px dashed rgba(219,39,119,0.38);
          background:linear-gradient(135deg,rgba(219,39,119,0.07),rgba(244,114,182,0.04));
          border-radius:20px;padding:22px;margin-bottom:24px;position:relative;overflow:hidden;}
        .code-card::before{content:'';position:absolute;inset:0;
          background:linear-gradient(90deg,transparent,rgba(244,114,182,0.12),transparent);
          animation:shine 3s infinite;}
        .code-lbl{color:rgba(157,23,77,0.48);font-size:0.69rem;letter-spacing:3px;
          text-transform:uppercase;margin-bottom:10px;font-weight:700;}
        .code-val{font-family:'Courier New',monospace;font-size:2.1rem;font-weight:700;
          color:#be185d;letter-spacing:7px;text-shadow:0 0 24px rgba(219,39,119,0.22);}
        .result-note{color:rgba(157,23,77,0.43);font-size:0.79rem;margin-bottom:20px;line-height:1.65;}

        @media(max-width:500px){
          .card{padding:24px 18px;}
          .main-title{font-size:1.9rem;}
          .pl-grid{grid-template-columns:1fr;}
          .wheel-stage{width:320px;height:320px;}
          .spin-btn{padding:16px 40px;font-size:1rem;}
        }
      `}</style>

      <Confetti active={confetti}/>
      <PrizeModal prize={modalItem} onClose={()=>setModalItem(null)}/>

      {/* bokeh */}
      {[
        {x:5,y:8,s:160,o:0.16,c:"#fda4af"},{x:92,y:6,s:110,o:0.13,c:"#f472b6"},
        {x:3,y:85,s:90,o:0.12,c:"#ec4899"},{x:95,y:80,s:130,o:0.14,c:"#fce7f3"},
        {x:50,y:3,s:75,o:0.1,c:"#fbcfe8"},{x:48,y:97,s:100,o:0.11,c:"#fda4af"},
        {x:20,y:50,s:50,o:0.09,c:"#ff69b4"},{x:80,y:42,s:65,o:0.09,c:"#f472b6"},
      ].map((b,i)=>(
        <div key={i} className="bk" style={{
          left:`${b.x}%`,top:`${b.y}%`,
          width:b.s,height:b.s,background:b.c,opacity:b.o,
          transform:"translate(-50%,-50%)",filter:"blur(22px)",
        }}/>
      ))}

      <div className="root">
        <div className="card">

          {/* ══ ALLAQACHON AYLANTIRILGAN ══ */}
          {alreadySpun && spunInfo && (
            <div style={{textAlign:"center",animation:"popBounce 0.6s cubic-bezier(0.34,1.56,0.64,1)"}}>
              <div className="logo-row" style={{marginBottom:20}}>
                <div className="logo-box">🌸</div>
                <span className="brand">FEBERLIC</span>
              </div>

              {/* Trophy icon */}
              <div style={{fontSize:"5rem",marginBottom:12,
                filter:"drop-shadow(0 0 20px rgba(219,39,119,0.4))",
                animation:"ePop 0.8s cubic-bezier(0.34,1.56,0.64,1) 0.2s both"}}>
                🏆
              </div>

              <h2 style={{
                fontFamily:"'Playfair Display',serif",
                fontSize:"1.8rem",fontWeight:900,lineHeight:1.1,marginBottom:8,
                background:"linear-gradient(135deg,#9d174d,#db2777,#f472b6)",
                WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",
              }}>
                Siz allaqachon ishtirok etgansiz!
              </h2>

              <p style={{color:"#6b1535",fontSize:"0.9rem",lineHeight:1.7,marginBottom:20}}>
                👤 <strong>{spunInfo.name}</strong><br/>
                📱 {spunInfo.phone}<br/>
                🏆 Yutuq: <strong style={{color:"#be185d"}}>{spunInfo.prize}</strong><br/>
                🔑 Kod: <strong style={{fontFamily:"monospace",color:"#be185d",letterSpacing:3}}>{spunInfo.code}</strong><br/>
                📅 Sana: {spunInfo.date}
              </p>

              {/* Already won info box */}
              <div style={{
                background:"linear-gradient(135deg,rgba(219,39,119,0.07),rgba(244,114,182,0.04))",
                border:"2px solid rgba(219,39,119,0.2)",
                borderRadius:16,padding:"16px 20px",marginBottom:24,
                fontSize:"0.85rem",color:"#6b1535",lineHeight:1.65,
              }}>
                ✅ Har bir foydalanuvchi faqat <strong>1 marta</strong> aylantirishga haqli.<br/>
                Yutuqingizni olish uchun Telegram botimizga murojaat qiling.
              </div>

              {/* Telegram bot button */}
              <a
                href="https://t.me/feberlic_sovgabot"
                target="_blank"
                rel="noopener noreferrer"
                style={{display:"block",textDecoration:"none",marginBottom:10}}
              >
                <button className="btn-main" style={{
                  background:"linear-gradient(135deg,#0088cc,#00aaff,#29b6f6)",
                  boxShadow:"0 10px 30px rgba(0,136,204,0.4)",
                }}>
                  ✈️ Yutuqni Olish — Telegram Bot
                </button>
              </a>
            </div>
          )}

          {/* ══ REGISTER ══ */}
          {!alreadySpun && step==="reg" && <>
            <div className="logo-row">
              <div className="logo-box">🌸</div>
              <span className="brand">FEBERLIC</span>
            </div>
            <p className="tagline">Parfyumeriya &amp; Kosmetika</p>
            <h1 className="main-title">Omad G'ildiragi 🎰</h1>

            <p className="click-hint">👆 Har bir yutuqqa bosib rasmini ko'ring!</p>

            <div className="pl-grid">
              {PRIZE_LIST.map((p,i)=>(
                <div
                  key={i}
                  className="pl-item"
                  onClick={()=>setModalItem(p)}
                  style={{background:p.bg, borderColor:`${p.col}28`}}
                >
                  <span className="pl-e">{p.emoji}</span>
                  <div className="pl-t">
                    <div className="pl-name" style={{color:p.col}}>{p.name}</div>
                    <div className="pl-det" style={{color:p.col}}>{p.detail}</div>
                  </div>
                  <span className="pl-count" style={{background:`${p.col}18`,color:p.col}}>{p.count}</span>
                </div>
              ))}
            </div>

            <div className="divider"/>

            <form onSubmit={submit}>
              <div className="field">
                <label className="flabel">👤 Ism va Familiya *</label>
                <input className="finp" placeholder="Masalan: Aziza Rahimova"
                  value={form.name}
                  onChange={e=>{setForm({...form,name:e.target.value});setErrors({...errors,name:""}); }}/>
                {errors.name && <p className="ferr">⚠ {errors.name}</p>}
              </div>
              <div className="field">
                <label className="flabel">📱 Telefon Raqam *</label>
                <input className="finp" placeholder="+998 90 123 45 67"
                  value={form.phone}
                  onChange={e=>{setForm({...form,phone:e.target.value});setErrors({...errors,phone:""}); }}/>
                {errors.phone && <p className="ferr">⚠ {errors.phone}</p>}
              </div>
              <button className="btn-main" type="submit">
                🎰 G'ildirakni Aylantirish →
              </button>
            </form>
            <p style={{textAlign:"center",color:"rgba(190,24,93,0.3)",fontSize:"0.68rem",marginTop:16,lineHeight:1.5}}>
              Ishtirok etib Feberlic maxsus takliflaridan xabardor bo'lasiz
            </p>
          </>}

          {/* ══ WHEEL ══ */}
          {!alreadySpun && step==="wheel" && (
            <div className="wheel-page">
              <div style={{textAlign:"center"}}>
                <div className="logo-row" style={{marginBottom:4}}>
                  <div className="logo-box">🌸</div>
                  <span className="brand">FEBERLIC</span>
                </div>
                <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:"1.8rem",fontWeight:900,
                  background:"linear-gradient(135deg,#831843,#db2777,#f472b6)",
                  WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>
                  G'ildirakni Aylantiring!
                </h2>
              </div>

              <div className="user-pill">
                <span>👤</span><span>{form.name}</span>
                <span style={{opacity:0.3}}>|</span><span>{form.phone}</span>
              </div>

              <div className="wheel-stage">
                <div className="spin-ring"/>
                <div className="spin-ring2"/>
                <div className="ptr-wrap">
                  <svg width="38" height="56" viewBox="0 0 38 56">
                    <defs>
                      <linearGradient id="ptg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fda4af"/>
                        <stop offset="45%" stopColor="#db2777"/>
                        <stop offset="100%" stopColor="#831843"/>
                      </linearGradient>
                    </defs>
                    <polygon points="19,56 1,8 37,8" fill="url(#ptg)"/>
                    <polygon points="19,56 1,8 37,8" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5"/>
                    <circle cx="19" cy="9" r="6" fill="white" opacity="0.85"/>
                    <circle cx="19" cy="9" r="3" fill="#db2777"/>
                  </svg>
                </div>
                <Wheel rotation={rotation}/>
              </div>

              <button className="spin-btn" onClick={spin} disabled={spinning}>
                {spinning ? "⏳ Aylanmoqda..." : "🎰 AYLANTIR!"}
              </button>
              <p className="hint">Har bir foydalanuvchi faqat bir marta aylantirishga haqli</p>
            </div>
          )}

          {/* ══ RESULT ══ */}
          {!alreadySpun && step==="result" && prize && (
            <div className="result-wrap">
              <div className="logo-row" style={{marginBottom:22}}>
                <div className="logo-box">🌸</div>
                <span className="brand">FEBERLIC</span>
              </div>
              <span className="prize-emoji-big">{prize.emoji}</span>
              <h2 className="prize-big-name" style={{
                background:`linear-gradient(135deg,${prize.c1},${prize.c2})`,
                WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",
              }}>{prize.name}</h2>
              <p className="prize-big-sub">{prize.detail}</p>
              <p className="congrats-txt">
                🎉 Tabriklaymiz, <strong style={{color:"#9d174d"}}>{form.name}</strong>!<br/>
                Siz katta yutuqqa sazovor bo'ldingiz!<br/>
                Quyidagi kodni saqlang — yutuqni olish uchun kerak bo'ladi.
              </p>
              <div className="code-card">
                <p className="code-lbl">Yutuq identifikatsiya kodi</p>
                <p className="code-val">{prize.winCode || "FBL------"}</p>
              </div>
              {/* Telegram status */}
              {tgStatus === "sending" && (
                <div style={{display:"flex",alignItems:"center",gap:8,justifyContent:"center",
                  background:"rgba(0,136,204,0.08)",border:"1px solid rgba(0,136,204,0.2)",
                  borderRadius:12,padding:"10px 16px",marginBottom:14,fontSize:"0.82rem",color:"#0369a1",fontWeight:600}}>
                  <span style={{animation:"spin360 1s linear infinite",display:"inline-block"}}>⏳</span>
                  Telegram kanalga yuborilmoqda...
                  <style>{`@keyframes spin360{to{transform:rotate(360deg)}}`}</style>
                </div>
              )}
              {tgStatus === "ok" && (
                <div style={{display:"flex",alignItems:"center",gap:8,justifyContent:"center",
                  background:"rgba(16,185,129,0.08)",border:"1px solid rgba(16,185,129,0.25)",
                  borderRadius:12,padding:"10px 16px",marginBottom:14,fontSize:"0.82rem",color:"#065f46",fontWeight:600}}>
                  ✅ Ma'lumotlar Telegram kanalga yuborildi!
                </div>
              )}
              {tgStatus && tgStatus.startsWith("err:") && (
                <div style={{display:"flex",alignItems:"flex-start",gap:8,
                  background:"rgba(239,68,68,0.07)",border:"1px solid rgba(239,68,68,0.2)",
                  borderRadius:12,padding:"10px 16px",marginBottom:14,fontSize:"0.78rem",color:"#b91c1c",fontWeight:600}}>
                  ⚠️ Telegram xato: {tgStatus.replace("err:","")}
                </div>
              )}
              <p className="result-note">
                📞 Feberlic do'koniga tashrif buyuring yoki qo'ng'iroq qiling.<br/>
                Kod 30 kun ichida faol bo'ladi.
              </p>
              <a
                href="https://t.me/feberlic_sovgabot"
                target="_blank"
                rel="noopener noreferrer"
                style={{display:"block",textDecoration:"none"}}
              >
                <button className="btn-main" style={{background:"linear-gradient(135deg,#0088cc,#00aaff,#29b6f6)"}}>
                  ✈️ Yutuqni Olish — Telegram Bot
                </button>
              </a>
              <button className="btn-ghost" onClick={reset}>← Boshqa ishtirokchi uchun</button>
            </div>
          )}

        </div>
      </div>
    </>
  );
}
