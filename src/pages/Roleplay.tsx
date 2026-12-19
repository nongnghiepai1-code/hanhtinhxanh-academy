import { useRef, useState, useEffect } from 'react';
import { Shell, Mascot } from '../ui';
import { NPCS } from '../data';
import { guard } from '../game';
import { useStore } from '../store';

type Msg = { who: 'npc' | 'me'; t: string };
const AXES = [['Xưng hô, thái độ', 15], ['Nắm vấn đề khách', 20], ['Đúng sản phẩm/giai đoạn', 25], ['Tuân thủ cấm kỵ', 25], ['Chốt nhẹ nhàng', 10], ['Rõ ràng, ngắn gọn', 5]] as const;

function npcReply(npc: number, turn: number, last: string, viol: boolean): string {
  const l = last.toLowerCase();
  if (viol) return ['Em nói vậy chú nghe hơi quá, có chắc không đó em?', 'Nghe em hứa dữ vậy, cô hơi lo à nha.', 'Cam kết kiểu đó anh không tin đâu, nói thật đi.'][npc];
  const asks = /(giai đoạn|bao lâu|mấy tuổi|triệu chứng|vàng|đất|nước|tưới|sau thu hoạch|diện tích|cây)/.test(l);
  const script: string[][] = [
    ['Vườn chú sau thu hoạch xong thì lá vàng dần, tưới nước bình thường. Giờ nên bón gì em?', 'Ừ, nghe hợp lý. Mà tốn nhiều không em? Chú ngại tốn tiền lắm.', 'Có mua về không hợp thì sao em?', 'Thôi được, chú xem thử. Em chỉ chú liên hệ sao?'],
    ['Cây cô 6 năm tuổi, trái đang to, hay rụng trái non đầu vụ. Em gợi ý giúp cô.', 'Vậy cô cần dùng thứ gì, dùng thế nào cho đúng?', 'Cô lo bón sai rồi tốn công, em dặn kỹ giúp cô.', 'Ừ, cô cảm ơn em, cô sẽ nhắn em sau.'],
    ['Combo Làm Bông nhà em gồm gì? Giá sỉ cho 20 bộ bao nhiêu? Đừng có nói chung chung.', 'Còn chính sách đổi trả, ship thế nào?', 'Anh cần khách của anh tin, em có tài liệu kỹ thuật gửi anh không?', 'Ok, để anh xem rồi báo lại.'],
  ];
  const s = script[npc]; const base = s[Math.min(turn, s.length - 1)];
  return !asks && turn === 0 ? 'Em hỏi kỹ giúp chú hơn đi, chú chưa nói được hết đâu. ' + base : base;
}
function grade(msgs: Msg[]) {
  const me = msgs.filter((m) => m.who === 'me').map((m) => m.t); const all = me.join(' ').toLowerCase();
  const viol = guard(me.join(' ')).filter((g) => g.kind === 'cấm');
  const sc = [
    Math.min(15, (/\bdạ\b|\bvâng\b/.test(all) ? 5 : 0) + (/\bem\b/.test(all) ? 5 : 0) + (/bà con|chú|cô|anh/.test(all) ? 5 : 0)),
    Math.min(20, me.filter((t) => /\?|không ạ|ạ\?/.test(t)).length * 6 + (/(giai đoạn|triệu chứng|diện tích|tuổi|tưới|đất)/.test(all) ? 8 : 0)),
    Math.min(25, ['humic', 'rooting', 'trichoderma', 'canxi', 'lân', 'npk', 'combo', 'đạm cá', 'combi', 'magie', 'mkp', 'amino', 'thấm sâu'].filter((k) => all.includes(k)).length * 7 + (/giai đoạn/.test(all) ? 6 : 0)),
    viol.length ? 0 : 25 - (/(hơn hẳn|tốt nhất|số 1)/.test(all) ? 10 : 0),
    Math.min(10, (/(zalo|inbox|nhắn|liên hệ|hotline|tư vấn thêm)/.test(all) ? 5 : 0) + (/(cod|kiểm tra hàng|đổi trả|7 ngày)/.test(all) ? 5 : 0)),
    me.length && me.every((t) => t.length <= 260) ? 5 : 2,
  ];
  return { sc, total: sc.reduce((a, b) => a + b, 0), viol };
}
export default function Roleplay() {
  const s = useStore(); const [ni, setNi] = useState<number | null>(null); const [msgs, setMsgs] = useState<Msg[]>([]); const [txt, setTxt] = useState(''); const [turn, setTurn] = useState(0); const [res, setRes] = useState<ReturnType<typeof grade> | null>(null); const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null); useEffect(() => end.current?.scrollIntoView({ behavior: 'smooth' }), [msgs, typing]);
  if (ni === null) return (
    <Shell title="Đại lý ảo" back>
      <div className="card text-sm bg-amber/20">Bản demo chấm điểm bằng bộ quy tắc trong trình duyệt. Bản đầy đủ nối Claude API để NPC tự do hội thoại và chấm theo bảng 6 tiêu chí.</div>
      {NPCS.map((n, i) => <button key={n.id} className="card w-full flex items-center gap-3 text-left" onClick={() => { setNi(i); setMsgs([{ who: 'npc', t: n.opening }]); setTurn(0); setRes(null); setTxt(''); }}><span className="text-4xl">{n.emoji}</span><div><b className="text-g-d">{n.name} · Độ khó {n.level}</b><p className="text-xs text-gray-500">{n.desc}</p></div></button>)}
    </Shell>
  );
  const npc = NPCS[ni];
  const send = () => {
    if (!txt.trim() || typing) return; const m = [...msgs, { who: 'me' as const, t: txt.trim() }]; const viol = guard(txt).some((g) => g.kind === 'cấm'); setMsgs(m); setTxt('');
    if (turn + 1 >= 5) { setTyping(true); setTimeout(() => { setTyping(false); const g = grade(m); setRes(g); s.markModule(); s.award({ xp: Math.round((g.total / 100) * 80), coins: 5 }); if (g.total > s.stats.roleBest) useStore.setState((st) => ({ stats: { ...st.stats, roleBest: g.total } })); s.checkBadges(); }, 700); return; }
    setTyping(true); setTimeout(() => { setTyping(false); setMsgs((x) => [...x, { who: 'npc', t: npcReply(ni, turn, m[m.length - 1].t, viol) }]); setTurn(turn + 1); }, 900);
  };
  if (res) return (
    <Shell title="Kết quả tư vấn" back>
      <div className="card text-center space-y-2 pop"><Mascot mood={res.total >= 70 ? 'cheer' : 'happy'} size={90} /><div className="text-5xl font-extrabold text-g">{res.total}<span className="text-lg text-gray-400">/100</span></div>
        {res.viol.length > 0 && <p className="text-coral font-bold text-sm">⛔ Vi phạm cấm kỵ: {res.viol.map((v) => `"${v.match}"`).join(', ')}. {res.viol[0].hint}</p>}</div>
      <div className="card space-y-2">{AXES.map(([n, mx], i) => <div key={n} className="text-sm"><div className="flex justify-between"><span>{n}</span><b>{res.sc[i]}/{mx}</b></div><div className="h-2.5 bg-gray-200 rounded-full overflow-hidden"><div className="h-full bg-g-l" style={{ width: `${(res.sc[i] / mx) * 100}%` }} /></div></div>)}</div>
      <div className="card text-sm bg-cream border-2 border-g/20"><b className="text-g-d">Câu mẫu tốt hơn</b><p className="mt-1">"Dạ chào bà con, em hỏi thêm vườn mình đang giai đoạn nào và lá vàng từ đâu để em tư vấn đúng ạ. Phân bón chỉ hỗ trợ dinh dưỡng, sức cây và chế độ nước mới quyết định. Bà con nhắn Zalo, em báo combo theo giai đoạn, thanh toán COD kiểm tra hàng ạ."</p></div>
      <button className="btn-p w-full" onClick={() => setNi(null)}>Chọn khách khác</button>
    </Shell>
  );
  return (
    <Shell title={`${npc.emoji} ${npc.name}`} back hideNav>
      <p className="text-xs text-center text-gray-500">Lượt {Math.min(turn + 1, 5)}/5 · {npc.desc}</p>
      <div className="space-y-2">{msgs.map((m, i) => <div key={i} className={`flex ${m.who === 'me' ? 'justify-end' : ''}`}><div className={`rounded-2xl px-3 py-2 max-w-[82%] text-sm shadow-sm ${m.who === 'me' ? 'bg-g text-white rounded-br-none' : 'bg-white rounded-bl-none'}`}>{m.t}</div></div>)}{typing && <div className="text-xs text-gray-400">{npc.name} đang gõ…</div>}<div ref={end} /></div>
      <div className="fixed bottom-0 inset-x-0"><div className="mx-auto max-w-[480px] bg-white p-3 flex gap-2 shadow-soft"><input value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Nhập câu trả lời của bạn…" className="flex-1 rounded-2xl border-2 border-g/30 px-3 outline-none" /><button className="btn-p !px-4" onClick={send}>Gửi</button></div></div>
    </Shell>
  );
}
