import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useStore } from '../store';
import { QUESTIONS, TOPICS, Question } from '../data';
import { guard, fmt } from '../game';

export default function Admin() {
  const s = useStore(); const [tab, setTab] = useState<'q' | 'ai' | 'p' | 'r'>('q');
  const [f, setF] = useState({ topic: 'product', stem: '', o: ['', '', '', ''], a: 0, exp: '' }); const [doc, setDoc] = useState(''); const [drafts, setDrafts] = useState<Question[]>([]);
  if (s.role !== 'admin') return <Navigate to="/profile" />;
  const warns = guard([f.stem, ...f.o, f.exp].join(' | '));
  const save = (st: 'draft' | 'published') => {
    if (!f.stem.trim() || f.o.some((x) => !x.trim())) return s.toast('Điền đủ câu hỏi và 4 đáp án.');
    if (st === 'published' && warns.some((w) => w.kind === 'cấm')) return s.toast('Còn từ cấm kỵ, không thể xuất bản.');
    s.addQuestion({ id: 'c' + Date.now(), topic: f.topic, crop: 'all', d: 2, stem: f.stem, options: f.o, a: f.a, exp: f.exp || 'Đáp án đúng theo tài liệu công ty.', custom: true, status: st });
    setF({ topic: f.topic, stem: '', o: ['', '', '', ''], a: 0, exp: '' }); s.toast(st === 'published' ? 'Đã xuất bản câu hỏi.' : 'Đã lưu nháp.');
  };
  const gen = () => {
    const lines = doc.split(/[.\n]/).map((x) => x.trim()).filter((x) => x.length > 25).slice(0, 5);
    if (!lines.length) return s.toast('Dán đoạn tài liệu dài hơn.');
    setDrafts(lines.map((l, i) => ({ id: 'ai' + Date.now() + i, topic: 'product', crop: 'all', d: 2, stem: `Đúng hay sai theo tài liệu: "${l}"`, options: ['Đúng', 'Sai', 'Chưa đủ thông tin', 'Không liên quan'], a: 0, exp: 'Sinh nháp tự động từ tài liệu. Người duyệt cần kiểm tra lại.', custom: true, status: 'draft' })));
  };
  const pr = s.pricing;
  return (
    <div className="mx-auto max-w-5xl p-4 space-y-4">
      <div className="flex items-center gap-3"><Link to="/profile" className="btn-s !px-3 !py-1.5">←</Link><h1 className="text-2xl font-extrabold text-g-d">Admin · CMS</h1></div>
      <div className="flex gap-2 flex-wrap">{([['q', 'Ngân hàng câu hỏi'], ['ai', 'AI sinh nháp (demo)'], ['p', 'Quy tắc giá'], ['r', `Duyệt quà (${s.rewardReq.filter((r) => r.status === 'pending').length})`]] as const).map(([k, n]) => <button key={k} className={tab === k ? 'btn-p' : 'btn-s'} onClick={() => setTab(k)}>{n}</button>)}</div>
      {tab === 'q' && <div className="grid md:grid-cols-2 gap-4">
        <div className="card space-y-2"><h3 className="font-extrabold text-g-d">Thêm câu hỏi</h3>
          <select className="w-full border-2 border-g/30 rounded-xl p-2" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}>{Object.entries(TOPICS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
          <textarea className="w-full border-2 border-g/30 rounded-xl p-2" rows={2} placeholder="Nội dung câu hỏi" value={f.stem} onChange={(e) => setF({ ...f, stem: e.target.value })} />
          {f.o.map((o, i) => <div key={i} className="flex gap-2 items-center"><input type="radio" checked={f.a === i} onChange={() => setF({ ...f, a: i })} className="accent-green-700" /><input className="flex-1 border-2 border-g/30 rounded-xl p-2" placeholder={`Đáp án ${String.fromCharCode(65 + i)}`} value={o} onChange={(e) => setF({ ...f, o: f.o.map((x, k) => (k === i ? e.target.value : x)) })} /></div>)}
          <textarea className="w-full border-2 border-g/30 rounded-xl p-2" rows={2} placeholder="Giải thích (vì sao đúng)" value={f.exp} onChange={(e) => setF({ ...f, exp: e.target.value })} />
          {warns.map((w) => <p key={w.match} className={`text-sm font-semibold ${w.kind === 'cấm' ? 'text-coral' : 'text-amber'}`}>{w.kind === 'cấm' ? '⛔' : '⚠️'} "{w.match}": {w.hint}</p>)}
          <div className="flex gap-2"><button className="btn-s flex-1" onClick={() => save('draft')}>Lưu nháp</button><button className="btn-p flex-1" onClick={() => save('published')}>Xuất bản</button></div></div>
        <div className="card space-y-2 max-h-[560px] overflow-auto"><h3 className="font-extrabold text-g-d">Câu hỏi ({QUESTIONS.length + s.custom.length})</h3>
          {s.custom.map((q) => <div key={q.id} className="text-sm border-b pb-2"><b>{q.stem}</b><div className="flex gap-2 mt-1 items-center"><span className={`chip ${q.status === 'published' ? 'text-g' : 'text-amber'}`}>{q.status === 'published' ? 'Xuất bản' : 'Nháp'}</span>{q.status === 'draft' && <button className="text-g font-bold" onClick={() => (guard(q.stem + q.options.join()).some((w) => w.kind === 'cấm') ? s.toast('Có từ cấm kỵ') : s.setStatus(q.id, 'published'))}>Xuất bản</button>}</div></div>)}
          {QUESTIONS.map((q) => <div key={q.id} className="text-sm border-b pb-2 flex gap-2 items-start"><div className="flex-1"><b>{q.stem}</b><p className="text-xs text-gray-500">{TOPICS[q.topic]} · độ khó {q.d}</p></div><button className="text-coral text-xs font-bold" onClick={() => useStore.setState((st) => ({ hidden: st.hidden.includes(q.id) ? st.hidden.filter((h) => h !== q.id) : [...st.hidden, q.id] }))}>{s.hidden.includes(q.id) ? 'Bật lại' : 'Ẩn'}</button></div>)}</div></div>}
      {tab === 'ai' && <div className="card space-y-2"><p className="text-sm bg-amber/20 rounded-xl p-2">Bản demo tách ý từ tài liệu thành câu nháp bằng quy tắc. Bản đầy đủ gọi Claude API (xem README) để sinh câu trắc nghiệm có giải thích, luôn ở trạng thái nháp chờ duyệt.</p>
        <textarea className="w-full border-2 border-g/30 rounded-xl p-2" rows={5} placeholder="Dán tài liệu (danh mục sản phẩm, quy trình…)" value={doc} onChange={(e) => setDoc(e.target.value)} /><button className="btn-p" onClick={gen}>Sinh nháp</button>
        {drafts.map((d) => <div key={d.id} className="border rounded-xl p-2 text-sm flex gap-2 items-center"><span className="flex-1">{d.stem}</span><button className="btn-s !py-1" onClick={() => { s.addQuestion(d); setDrafts(drafts.filter((x) => x.id !== d.id)); s.toast('Đã đưa vào ngân hàng (nháp).'); }}>Lưu nháp</button></div>)}</div>}
      {tab === 'p' && <div className="card space-y-3"><h3 className="font-extrabold text-g-d">Quy tắc chiết khấu / vận chuyển (dùng cho Thử thách báo giá)</h3>
        <p className="text-xs text-gray-500">Giá trị mặc định chỉ là ví dụ demo. Nhập đúng chính sách thật của công ty.</p>
        {pr.tiers.map((t, i) => <div key={i} className="flex gap-2 items-center text-sm">Đơn từ <input type="number" className="w-32 border rounded-lg p-1" value={t.min} onChange={(e) => s.setPricing({ ...pr, tiers: pr.tiers.map((x, k) => (k === i ? { ...x, min: +e.target.value } : x)) })} />đ giảm <input type="number" className="w-16 border rounded-lg p-1" value={t.pct} onChange={(e) => s.setPricing({ ...pr, tiers: pr.tiers.map((x, k) => (k === i ? { ...x, pct: +e.target.value } : x)) })} />%</div>)}
        <div className="text-sm">Miễn phí ship từ <input type="number" className="w-32 border rounded-lg p-1" value={pr.freeShipMin} onChange={(e) => s.setPricing({ ...pr, freeShipMin: +e.target.value })} />đ · Phí ship <input type="number" className="w-24 border rounded-lg p-1" value={pr.shipFee} onChange={(e) => s.setPricing({ ...pr, shipFee: +e.target.value })} />đ ({fmt(pr.shipFee)})</div></div>}
      {tab === 'r' && <div className="card space-y-2"><h3 className="font-extrabold text-g-d">Yêu cầu đổi quà</h3>{s.rewardReq.length === 0 && <p className="text-gray-500 text-sm">Chưa có yêu cầu. Đổi quà ở tab Quà (chế độ nhân viên) rồi quay lại đây duyệt.</p>}
        {s.rewardReq.map((r) => <div key={r.id} className="flex items-center gap-2 text-sm border-b pb-2"><span className="flex-1"><b>{r.reward}</b> · {r.cost} hạt · {r.date}</span>{r.status === 'pending' ? <><button className="btn-p !py-1" onClick={() => s.decide(r.id, true)}>Duyệt</button><button className="btn-s !py-1" onClick={() => s.decide(r.id, false)}>Từ chối</button></> : <span className="chip">{r.status === 'approved' ? 'Đã duyệt' : 'Từ chối'}</span>}</div>)}</div>}
    </div>
  );
}
