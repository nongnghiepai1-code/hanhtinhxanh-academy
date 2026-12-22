import { useRef, useState, useEffect } from 'react';
import { Shell, Mascot, Avatar } from '../ui';
import { Ic } from '../icons';
import { useNavigate } from 'react-router-dom';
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
const MAX = 8;
const hhmm = (d: Date) => d.toTimeString().slice(0, 5);
const HINTS = ['Hỏi rõ nguyên nhân, tư vấn phù hợp với tình trạng cây. Không hứa hiệu quả tuyệt đối.', 'Xưng "em", gọi "bà con"/"chú", hỏi giai đoạn và tình trạng đất, bộ rễ trước khi gợi ý sản phẩm.', 'Nhắc chính sách: COD kiểm tra hàng, đổi trả 7 ngày nếu lỗi nhà sản xuất. Mời nhắn Zalo để tư vấn thêm.'];
export default function Roleplay() {
  const s = useStore(); const nav = useNavigate(); const [ni, setNi] = useState<number | null>(null); const [msgs, setMsgs] = useState<(Msg & { at: string })[]>([]); const [txt, setTxt] = useState(''); const [turn, setTurn] = useState(0); const [res, setRes] = useState<ReturnType<typeof grade> | null>(null); const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null); useEffect(() => end.current?.scrollIntoView({ behavior: 'smooth' }), [msgs, typing]);
  const finish = (m: Msg[]) => { setTyping(true); setTimeout(() => { setTyping(false); const g = grade(m); setRes(g); s.markModule('role'); s.award({ xp: Math.round((g.total / 100) * 30), coins: 5 }); if (g.total > s.stats.roleBest) useStore.setState((st) => ({ stats: { ...st.stats, roleBest: g.total } })); s.checkBadges(); }, 700); };
  if (ni === null) return (
    <Shell title="Đại lý ảo" back>
      <div className="card text-sm bg-[#FFF1CC] font-bold">Bản demo chấm điểm bằng bộ quy tắc trong trình duyệt. Bản đầy đủ nối Claude API để khách ảo tự do hội thoại và chấm theo bảng 6 tiêu chí.</div>
      {NPCS.map((n, i) => <button key={n.id} className="card w-full flex items-center gap-3 text-left" onClick={() => { setNi(i); setMsgs([{ who: 'npc', t: n.opening, at: hhmm(new Date()) }]); setTurn(0); setRes(null); setTxt(''); }}>{i === 0 ? <img src="/img/npc-ba.jpg" className="w-14 h-14 rounded-2xl" alt="" /> : <span className="text-4xl">{n.emoji}</span>}<div><b className="text-g-d text-lg">{n.name} · Độ khó {n.level}</b><p className="text-sm text-gray-500 font-semibold">{n.desc}</p></div></button>)}
    </Shell>
  );
  const npc = NPCS[ni];
  const send = () => {
    if (!txt.trim() || typing) return; const m = [...msgs, { who: 'me' as const, t: txt.trim(), at: hhmm(new Date()) }]; const viol = guard(txt).some((g) => g.kind === 'cấm'); setMsgs(m); setTxt('');
    if (turn + 1 >= MAX) return finish(m);
    setTyping(true); setTimeout(() => { setTyping(false); setMsgs((x) => [...x, { who: 'npc', t: npcReply(ni, turn, m[m.length - 1].t, viol), at: hhmm(new Date()) }]); setTurn(turn + 1); }, 900);
  };
  if (res) return (
    <Shell title="Kết quả tư vấn" back>
      <div className="card text-center space-y-2 pop"><div className="flex justify-center"><Mascot mood={res.total >= 70 ? 'cheer' : 'happy'} size={100} /></div><div className="text-6xl font-black text-g">{res.total}<span className="text-xl text-gray-400">/100</span></div>
        {res.viol.length > 0 && <p className="text-coral font-bold text-sm">Vi phạm cấm kỵ: {res.viol.map((v) => `"${v.match}"`).join(', ')}. {res.viol[0].hint}</p>}</div>
      <div className="card space-y-3">{AXES.map(([n, mx], i) => <div key={n} className="text-sm font-bold"><div className="flex justify-between"><span>{n}</span><b>{res.sc[i]}/{mx}</b></div><div className="xpbar"><i style={{ width: `${(res.sc[i] / mx) * 100}%` }} /></div></div>)}</div>
      <div className="card text-sm bg-cream"><b className="text-g-d">Câu mẫu tốt hơn</b><p className="mt-1 font-semibold">"Dạ chào bà con, em hỏi thêm vườn mình đang giai đoạn nào và lá vàng từ đâu để em tư vấn đúng ạ. Phân bón chỉ hỗ trợ dinh dưỡng, sức cây và chế độ nước mới quyết định. Bà con nhắn Zalo, em báo combo theo giai đoạn, thanh toán COD kiểm tra hàng ạ."</p></div>
      <button className="btn-p w-full" onClick={() => setNi(null)}>Chọn khách khác</button>
    </Shell>
  );
  const av = (i: number) => (i === 0 ? <img src="/img/npc-ba.jpg" className="w-12 h-12 rounded-2xl" alt="" /> : <span className="w-12 h-12 rounded-2xl bg-[#FFF1CC] flex items-center justify-center text-2xl">{npc.emoji}</span>);
  return (
    <Shell bare hideNav>
      <div className="-mx-5 px-5 pt-3 pb-3 border-b border-[#EFE9D6] space-y-3">
        <div className="flex items-center gap-3"><button className="iconbtn !w-12 !h-12" onClick={() => setNi(null)} aria-label="Quay lại"><Ic n="left" /></button>{av(ni)}
          <div className="flex-1 min-w-0"><p className="text-xl font-black text-g-d truncate">{npc.name} – {npc.desc.split(',')[0]}</p><p className="text-gray-500 font-semibold flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-g-l" />Khách hàng mô phỏng</p></div></div>
        <div className="flex items-center justify-between"><span className="pill bg-[#FFEFC4] text-[#9A6B00]">Độ khó: {npc.level}</span><span className="pill bg-[#DDEFD3] text-g-d">Lượt {Math.min(turn + 1, MAX)}/{MAX}</span></div>
        <div className="xpbar"><i style={{ width: `${(turn / MAX) * 100}%` }} /></div>
      </div>
      <p className="text-center text-sm text-gray-400 font-semibold">Tình huống tư vấn · Hôm nay</p>
      <div className="space-y-4">{msgs.map((m, i) => m.who === 'npc' ? (
        <div key={i} className="flex items-end gap-2"><div className="shrink-0">{i >= 0 && av(ni)}</div><div><div className="bg-white border border-[#EFE9D6] rounded-3xl rounded-bl-lg px-4 py-3 text-lg max-w-[300px] shadow-sm">{m.t}</div><span className="text-xs text-gray-400 font-semibold ml-1">{m.at}</span></div></div>
      ) : (
        <div key={i} className="flex items-end justify-end gap-2"><div className="flex flex-col items-end"><div className="bg-g text-white rounded-3xl rounded-br-lg px-4 py-3 text-lg max-w-[300px] shadow-sm" style={{ boxShadow: '0 3px 0 #1B5E20' }}>{m.t}</div><span className="text-xs text-gray-400 font-semibold mr-1">{m.at} · ✓✓</span></div><span className="shrink-0"><Avatar size={48} /></span></div>))}
        {typing && <div className="text-sm text-gray-400 font-semibold">{npc.name} đang gõ…</div>}<div ref={end} /></div>
      <div className="rounded-3xl p-4 border border-[#F0DDA0]" style={{ background: '#FFF0CC' }}><p className="font-black text-[#7a5200] flex items-center gap-2"><Ic n="bulb" s={22} />Gợi ý từ Cu Xanh</p><p className="font-semibold text-[#8a6410] mt-1">{HINTS[Math.min(turn, 2) % 3]}</p></div>
      {turn >= 2 && <button className="btn-s w-full" onClick={() => finish(msgs)}>Kết thúc và chấm điểm</button>}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-cream border-t border-[#EFE9D6]"><div className="mx-auto max-w-[480px] px-5 pt-3 pb-5 space-y-2">
        <div className="flex items-center gap-2 rounded-3xl border-2 border-[#E7E8DA] bg-[#F7F6EA] pl-4 pr-2 py-2"><span className="text-g"><Ic n="bulb" s={24} /></span><input value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Nhập câu trả lời của bạn..." className="flex-1 bg-transparent outline-none text-lg font-semibold" /><button onClick={send} className="w-12 h-12 rounded-2xl bg-g text-white flex items-center justify-center" aria-label="Gửi"><Ic n="send" s={22} /></button></div>
        <button onClick={send} className="btn-p w-full text-lg !py-3.5">Gửi <Ic n="send" s={20} /></button>
        <p className="text-gray-500 font-semibold text-sm">Gửi câu trả lời để tiếp tục tình huống</p>
      </div></div>
    </Shell>
  );
}
