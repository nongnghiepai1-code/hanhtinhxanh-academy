import { useEffect, useMemo, useState } from 'react';
import { useLocation, Navigate } from 'react-router-dom';
import { AdminLayout, StatusPill } from '../AdminLayout';
import { useStore, mergeQuestions, questionCode } from '../store';
import { TOPICS, Question } from '../data';
import { guard, fmt } from '../game';
import { Ic } from '../icons';
import { AiCard } from '../ui';

const blank = (): Question => ({ id: 'c' + Date.now(), topic: 'sales', crop: 'all', d: 3, stem: '', options: ['', '', '', ''], a: 0, exp: '', custom: true, status: 'draft' });
const inp = 'w-full rounded-2xl border-2 border-[#235C4C] bg-[#12302A] px-4 py-3 font-semibold outline-none focus:border-g';

function Bank() {
  const s = useStore(); const all = useMemo(() => mergeQuestions(s.custom), [s.custom]);
  const [sel, setSel] = useState<string>(all.find((q) => q.id === 'q16')?.id || all[0].id); const [filter, setFilter] = useState<'all' | 'draft' | 'review' | 'published'>('all'); const [qr, setQr] = useState(''); const [page, setPage] = useState(0);
  const [draft, setDraft] = useState<Question | null>(null);
  const cur: Question = draft && draft.id === sel ? draft : all.find((q) => q.id === sel) || all[0];
  const list = all.filter((q) => (filter === 'all' || (q.status ?? 'published') === filter) && q.stem.toLowerCase().includes(qr.toLowerCase()));
  const pages = Math.max(1, Math.ceil(list.length / 6)); const view = list.slice(page * 6, page * 6 + 6);
  const edit = (patch: Partial<Question>) => setDraft({ ...cur, ...patch });
  const warns = guard([cur.stem, ...cur.options, cur.exp].join(' | '));
  const bad = warns.filter((w) => w.kind === 'cấm');
  const save = (st?: Question['status']) => {
    if (!cur.stem.trim() || cur.options.some((x) => !x.trim())) return s.toast('Điền đủ câu hỏi và 4 đáp án.');
    const next = { ...cur, status: st ?? cur.status ?? 'draft' } as Question;
    if (st === 'published' && bad.length && !confirm(`Còn từ cấm kỵ (${bad.map((b) => '"' + b.match + '"').join(', ')}). Chỉ xuất bản nếu đây là câu đào tạo về quy tắc. Tiếp tục?`)) return;
    s.saveQuestion(next); setDraft(null); s.toast(st === 'published' ? 'Đã xuất bản.' : st === 'review' ? 'Đã gửi duyệt.' : 'Đã lưu.');
  };
  const idx = (q: Question) => questionCode(q, s.custom.findIndex((c) => c.id === q.id));
  return (
    <AdminLayout title="Ngân hàng câu hỏi" eyebrow="Quản trị nội dung" sub="Biên tập, kiểm duyệt và xuất bản nội dung đào tạo." actions={<button className="btn-p" onClick={() => { const b = blank(); setDraft(b); setSel(b.id); }}><Ic n="plus" s={22} />Thêm câu hỏi</button>}>
      <div className="grid xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-5 items-start">
        <div className="card !p-5 space-y-4">
          <div className="flex justify-between items-baseline"><h3 className="text-2xl font-black text-g-d">Danh sách câu hỏi</h3><span className="text-gray-500 font-bold">{list.length} câu</span></div>
          <div className="flex gap-2"><label className="flex-1 flex items-center gap-2 rounded-2xl border-2 border-[#235C4C] bg-[#12302A] px-4 py-2.5 text-gray-400"><Ic n="search" s={20} /><input value={qr} onChange={(e) => { setQr(e.target.value); setPage(0); }} placeholder="Tìm câu hỏi" className="flex-1 bg-transparent outline-none text-gray-700 font-semibold" /></label><button className="iconbtn" aria-label="Lọc"><Ic n="filter" s={22} /></button></div>
          <div className="flex gap-2 flex-wrap">{([['all', 'Tất cả'], ['draft', 'Nháp'], ['review', 'Chờ duyệt'], ['published', 'Xuất bản']] as const).map(([k, n]) => <button key={k} onClick={() => { setFilter(k); setPage(0); }} className={`pill ${filter === k ? 'bg-[#143A31] text-g-d' : 'bg-[#143A31] text-gray-500'}`}>{n}</button>)}</div>
          <div><div className="grid grid-cols-[1fr_auto] px-4 py-2.5 rounded-xl text-gray-500 font-extrabold" style={{ background: '#143A31' }}><span>Câu hỏi</span><span>Trạng thái</span></div>
            {view.map((q) => <button key={q.id} onClick={() => { setSel(q.id); setDraft(null); }} className={`w-full text-left grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 border-b border-[#235C4C] ${q.id === sel ? 'bg-[#143A31] border-l-4 border-l-g' : ''}`}><span><span className="block text-gray-500 text-sm font-semibold">{idx(q)} · {TOPICS[q.topic]}</span><span className="block font-extrabold text-lg text-g-d leading-snug">{q.stem.length > 60 ? q.stem.slice(0, 58) + '…' : q.stem}</span></span><StatusPill st={q.status} /></button>)}</div>
          <div className="flex justify-between text-gray-500 font-bold"><span>Hiển thị {list.length ? page * 6 + 1 : 0}–{Math.min(list.length, page * 6 + 6)} / {list.length}</span><span className="flex gap-3"><button onClick={() => setPage(Math.max(0, page - 1))}>‹</button>{Array.from({ length: Math.min(pages, 5) }, (_, i) => <button key={i} onClick={() => setPage(i)} className={page === i ? 'text-g-d' : ''}>{i + 1}</button>)}<button onClick={() => setPage(Math.min(pages - 1, page + 1))}>›</button></span></div>
        </div>
        <div className="card !p-6 space-y-4">
          <div className="flex justify-between items-start"><div><h3 className="text-3xl font-black text-g-d">Chỉnh sửa câu hỏi</h3><p className="text-gray-500 font-semibold">{idx(cur)} · {cur.status === 'published' ? 'Đã xuất bản' : cur.status === 'review' ? 'Chờ duyệt' : 'Bản nháp'}</p></div><StatusPill st={cur.status} /></div>
          <div className="grid sm:grid-cols-2 gap-4"><div><p className="font-extrabold text-g-d mb-1">Chủ đề</p><select className={inp} value={cur.topic} onChange={(e) => edit({ topic: e.target.value })}>{Object.entries(TOPICS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
            <div><p className="font-extrabold text-g-d mb-1">Độ khó</p><select className={inp} value={cur.d <= 1 ? 1 : cur.d <= 3 ? 3 : 5} onChange={(e) => edit({ d: +e.target.value })}><option value={1}>Dễ</option><option value={3}>Trung bình</option><option value={5}>Khó</option></select></div></div>
          <div><p className="font-extrabold text-g-d mb-1">Câu hỏi</p><textarea rows={2} className={inp} value={cur.stem} onChange={(e) => edit({ stem: e.target.value })} placeholder="Nội dung câu hỏi" /></div>
          {warns.length > 0 && <div className="rounded-2xl p-4 flex gap-3 border border-[#F0B4B0]" style={{ background: '#4A2626', color: '#B3433B' }}><Ic n="shield" s={26} /><div><p className="font-black">Cảnh báo: có từ {bad.length ? 'cấm' : 'cần lưu ý'} {warns.map((w) => `“${w.match}”`).join(', ')}</p><p className="font-semibold text-sm">Kiểm tra ngữ cảnh đào tạo trước khi gửi duyệt. {warns[0].hint}</p></div></div>}
          <div className="flex justify-between"><p className="font-extrabold text-g-d">Đáp án</p><p className="text-gray-500 font-semibold">Chọn đáp án đúng</p></div>
          {cur.options.map((o, i) => <div key={i} className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-2 ${cur.a === i ? 'border-g bg-[#143A31]' : 'border-[#235C4C] bg-[#12302A]'}`}><button onClick={() => edit({ a: i })} className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${cur.a === i ? 'border-g' : 'border-gray-300'}`}>{cur.a === i && <i className="w-3 h-3 rounded-full bg-g" />}</button><b className="text-gray-500">{String.fromCharCode(65 + i)}</b><input value={o} onChange={(e) => edit({ options: cur.options.map((x, k) => (k === i ? e.target.value : x)) })} className="flex-1 bg-transparent outline-none font-semibold py-1.5" placeholder={`Đáp án ${String.fromCharCode(65 + i)}`} /></div>)}
          <div><p className="font-extrabold text-g-d mb-1">Giải thích</p><textarea rows={3} className={inp} value={cur.exp} onChange={(e) => edit({ exp: e.target.value })} /></div>
          <AiCard title="Kiểm tra nội dung">{bad.length ? 'Đề xuất viết lại theo hướng "hỗ trợ, cải thiện, phòng ngừa". Nháp cần người quản trị duyệt.' : 'Chưa thấy từ cấm kỵ. Nháp cần người quản trị duyệt trước khi xuất bản.'}</AiCard>
          <div className="flex justify-end gap-3 flex-wrap"><button className="btn-s" onClick={() => save()}>Lưu</button>{(cur.status === 'draft' || !cur.status) && <button className="btn-p" onClick={() => save('review')}><Ic n="check" s={20} />Gửi duyệt</button>}{cur.status !== 'published' && <button className="btn-a" onClick={() => save('published')}>Xuất bản</button>}</div>
        </div>
      </div>
    </AdminLayout>
  );
}
function AI() {
  const s = useStore(); const [doc, setDoc] = useState(''); const [drafts, setDrafts] = useState<Question[]>([]);
  const gen = () => { const lines = doc.split(/[.\n]/).map((x) => x.trim()).filter((x) => x.length > 25).slice(0, 5); if (!lines.length) return s.toast('Dán đoạn tài liệu dài hơn.'); setDrafts(lines.map((l, i) => ({ id: 'ai' + Date.now() + i, topic: 'product', crop: 'all', d: 3, stem: `Đúng hay sai theo tài liệu: "${l}"`, options: ['Đúng', 'Sai', 'Chưa đủ thông tin', 'Không liên quan'], a: 0, exp: 'Sinh nháp tự động từ tài liệu. Người duyệt cần kiểm tra lại.', custom: true, status: 'draft' as const }))); };
  return (
    <AdminLayout title="Sinh câu hỏi bằng AI" eyebrow="Quản trị nội dung" sub="Tạo bản nháp từ tài liệu, luôn chờ người duyệt.">
      <div className="card space-y-3 max-w-3xl"><p className="rounded-2xl p-3 font-bold text-sm" style={{ background: '#4A3B22' }}>Bản demo tách ý từ tài liệu bằng quy tắc. Bản đầy đủ gọi Claude API để sinh câu trắc nghiệm có giải thích; mọi câu đều ở trạng thái nháp.</p>
        <textarea className={inp} rows={6} placeholder="Dán tài liệu (danh mục sản phẩm, quy trình…)" value={doc} onChange={(e) => setDoc(e.target.value)} /><button className="btn-p" onClick={gen}><Ic n="spark" s={20} />Sinh nháp</button>
        {drafts.map((d) => <div key={d.id} className="border-2 border-[#235C4C] rounded-2xl p-3 flex gap-3 items-center"><span className="flex-1 font-semibold">{d.stem}</span><button className="btn-s !py-2" onClick={() => { s.saveQuestion(d); setDrafts(drafts.filter((x) => x.id !== d.id)); s.toast('Đã lưu vào ngân hàng (nháp).'); }}>Lưu nháp</button></div>)}</div>
    </AdminLayout>
  );
}
type Emp = { code: string; name: string; team: string; shift: number; ca?: string; off: number[]; leave: string[]; todayDate: string; offToday: boolean; day: { in: boolean; quiz: boolean; learn: boolean; xp: number }; ok: number; missed: number; score: number; checkins?: number };
const WDN = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
function Users() {
  const s = useStore(); const [key, setKey] = useState(sessionStorage.getItem('htx-admin') || ''); const [list, setList] = useState<Emp[] | null>(null); const [msg, setMsg] = useState('');
  const [f, setF] = useState({ code: '', name: '', team: 'Kinh doanh', shift: 8, ca: '', off: [0] as number[] }); const [leave, setLeave] = useState<Record<string, string>>({});
  const call = async (path: string, body?: unknown) => { const r = await fetch(path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', 'x-admin-key': key }, body: body ? JSON.stringify(body) : undefined }); const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Lỗi'); return d; };
  const load = () => call('/api/admin/employees').then((d) => { setList(d.employees); sessionStorage.setItem('htx-admin', key); setMsg(''); }).catch((e) => { setList(null); setMsg(e.message); });
  useEffect(() => { if (key) load(); }, []);
  const save = (reset = false, e?: Partial<Emp>) => call('/api/admin/employee', { ...(e || f), resetPassword: reset }).then((d) => { if (d.password) alert(`Mã: ${d.employee.code}\nMật khẩu: ${d.password}\n\nGhi lại và gửi cho nhân viên. Mật khẩu chỉ hiện một lần.`); setF({ ...f, code: '', name: '' }); load(); }).catch((x) => setMsg(x.message));
  const tg = (arr: number[], v: number) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  return (
    <AdminLayout title="Người dùng và đội" eyebrow="Quản trị" sub="Cấp tài khoản, ca làm, ngày nghỉ. Xem ai đã học trong ngày học của họ.">
      <div className="card flex flex-wrap gap-3 items-center"><b className="text-g-d">Khoá quản trị</b><input type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="Nhập khoá quản trị" className={inp + ' !w-72'} /><button className="btn-p" onClick={load}>Mở danh sách</button>{msg && <span className="text-coral font-bold">{msg}</span>}</div>
      {list && <>
        <div className="card space-y-3"><h3 className="text-2xl font-black text-g-d">Thêm / sửa nhân viên</h3>
          <div className="grid md:grid-cols-4 gap-3"><input className={inp} placeholder="Mã (vd: nv001)" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /><input className={inp} placeholder="Họ tên" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /><input className={inp} placeholder="Đội" value={f.team} onChange={(e) => setF({ ...f, team: e.target.value })} /><select className={inp} value={f.ca} onChange={(e) => setF({ ...f, ca: e.target.value })}><option value="">Ca: cả sáng và chiều</option><option value="sang">Ca sáng (điểm danh 06:00–08:00)</option><option value="chieu">Ca chiều (điểm danh 14:00–16:00)</option></select></div>
          <div className="flex items-center gap-2 flex-wrap font-bold"><span className="text-gray-600">Ngày nghỉ hằng tuần:</span>{WDN.map((n, i) => <button key={n} onClick={() => setF({ ...f, off: tg(f.off, i) })} className={`pill ${f.off.includes(i) ? 'bg-g text-white' : 'bg-[#143A31] text-gray-500'}`}>{n}</button>)}</div>
          <button className="btn-p" onClick={() => save(false)}>Lưu nhân viên</button><p className="text-xs text-gray-500">Nhân viên mới sẽ được tạo mật khẩu ngẫu nhiên, hiện một lần. Sửa nhân viên cũ không đổi mật khẩu.</p></div>
        <div className="card overflow-x-auto"><table className="w-full text-left min-w-[880px]"><thead><tr className="text-gray-500"><th className="p-2">Nhân viên</th><th>Ca</th><th>Nghỉ tuần</th><th>Hôm nay</th><th>Tháng này</th><th>Phép</th><th></th></tr></thead><tbody>{list.map((e) => { const d = e.day; const done = d.in && d.quiz && d.learn; return (
          <tr key={e.code} className="border-t border-[#235C4C] align-top"><td className="p-2"><b className="text-g-d">{e.name}</b><div className="text-xs text-gray-500">{e.code} · {e.team}</div></td><td className="font-semibold">{e.ca === 'sang' ? 'Ca sáng' : e.ca === 'chieu' ? 'Ca chiều' : 'Cả 2 ca'}</td><td className="font-semibold">{e.off.map((x) => WDN[x]).join(', ') || '–'}</td>
            <td>{e.offToday ? <span className="pill !py-1 bg-[#16404A] text-[#5b7289]">Nghỉ</span> : done ? <span className="pill !py-1 bg-[#143A31] text-g-d">Đủ</span> : <span className="pill !py-1 bg-[#4A2626] text-coral">Chưa ({[!d.in && 'điểm danh', !d.quiz && 'quiz', !d.learn && 'học'].filter(Boolean).join(', ')})</span>}</td>
            <td className="font-semibold">{e.checkins ?? 0} ngày vào game · {e.ok} ngày đủ · {e.score} điểm{e.missed ? <span className="text-coral"> · bỏ lỡ {e.missed}</span> : null}</td>
            <td><div className="flex gap-1 items-center"><input type="date" className="rounded-lg border border-[#235C4C] px-1 py-1 text-xs" value={leave[e.code] || ''} onChange={(x) => setLeave({ ...leave, [e.code]: x.target.value })} /><button className="btn-s !py-1 !px-2 text-xs" onClick={() => leave[e.code] && call('/api/admin/leave', { code: e.code, date: leave[e.code] }).then(load)}>+ phép</button></div><div className="text-xs text-gray-500 mt-1">{e.leave.map((x) => <button key={x} title="Bấm để xoá" onClick={() => call('/api/admin/leave', { code: e.code, date: x, remove: true }).then(load)} className="mr-1 underline">{x.slice(5)}</button>)}</div></td>
            <td className="whitespace-nowrap"><button className="btn-s !py-1 !px-2 text-xs mr-1" onClick={() => setF({ code: e.code, name: e.name, team: e.team, shift: e.shift, ca: e.ca || '', off: e.off })}>Sửa</button><button className="btn-s !py-1 !px-2 text-xs mr-1" onClick={() => confirm('Cấp mật khẩu mới cho ' + e.name + '?') && save(true, e)}>Đặt lại MK</button><button className="btn-s !py-1 !px-2 text-xs !text-coral" onClick={() => confirm('Xoá ' + e.name + '?') && call('/api/admin/delete', { code: e.code }).then(load)}>Xoá</button></td></tr>); })}{list.length === 0 && <tr><td className="p-4 text-gray-500 font-semibold" colSpan={7}>Chưa có nhân viên. Thêm ở trên.</td></tr>}</tbody></table></div></>}
    </AdminLayout>
  );
}
function Rewards() {
  const s = useStore();
  return (
    <AdminLayout title="Yêu cầu đổi quà" eyebrow="Quản trị" sub="Duyệt hoặc từ chối yêu cầu của nhân viên.">
      <div className="card space-y-2 max-w-3xl">{s.rewardReq.length === 0 && <p className="text-gray-500 font-semibold">Chưa có yêu cầu. Vào tab Quà trong ứng dụng để đổi quà thử rồi quay lại đây duyệt.</p>}
        {s.rewardReq.map((r) => <div key={r.id} className="flex items-center gap-3 border-b border-[#235C4C] pb-3"><span className="flex-1 font-bold"><b className="text-g-d">{r.reward}</b> · {r.cost} hạt · {r.date}</span>{r.status === 'pending' ? <><button className="btn-p !py-2" onClick={() => s.decide(r.id, true)}>Duyệt</button><button className="btn-s !py-2" onClick={() => s.decide(r.id, false)}>Từ chối</button></> : <span className="pill bg-[#143A31] text-g-d">{r.status === 'approved' ? 'Đã duyệt' : 'Từ chối'}</span>}</div>)}</div>
    </AdminLayout>
  );
}
function Settings() {
  const s = useStore(); const pr = s.pricing; const n = 'w-32 rounded-xl border-2 border-[#235C4C] px-2 py-1.5 font-bold';
  return (
    <AdminLayout title="Cài đặt" eyebrow="Quản trị" sub="Quy tắc chiết khấu và vận chuyển dùng cho Thử thách báo giá.">
      <div className="card space-y-4 max-w-3xl"><p className="rounded-2xl p-3 font-bold text-sm" style={{ background: '#4A3B22' }}>Giá trị mặc định chỉ là ví dụ demo. Hãy nhập đúng chính sách thật của công ty.</p>
        {pr.tiers.map((t, i) => <div key={i} className="flex gap-2 items-center flex-wrap font-semibold">Đơn từ <input type="number" className={n} value={t.min} onChange={(e) => s.setPricing({ ...pr, tiers: pr.tiers.map((x, k) => (k === i ? { ...x, min: +e.target.value } : x)) })} />đ giảm <input type="number" className="w-20 rounded-xl border-2 border-[#235C4C] px-2 py-1.5 font-bold" value={t.pct} onChange={(e) => s.setPricing({ ...pr, tiers: pr.tiers.map((x, k) => (k === i ? { ...x, pct: +e.target.value } : x)) })} />%</div>)}
        <div className="font-semibold flex gap-2 items-center flex-wrap">Miễn phí ship từ <input type="number" className={n} value={pr.freeShipMin} onChange={(e) => s.setPricing({ ...pr, freeShipMin: +e.target.value })} />đ · Phí ship <input type="number" className="w-28 rounded-xl border-2 border-[#235C4C] px-2 py-1.5 font-bold" value={pr.shipFee} onChange={(e) => s.setPricing({ ...pr, shipFee: +e.target.value })} />đ ({fmt(pr.shipFee)})</div></div>
    </AdminLayout>
  );
}
export default function Admin() {
  const role = useStore((s) => s.role); const p = useLocation().pathname;
  if (role !== 'admin') return <Navigate to="/profile" />;
  return p.endsWith('/ai') ? <AI /> : p.endsWith('/users') ? <Users /> : p.endsWith('/rewards') ? <Rewards /> : p.endsWith('/settings') ? <Settings /> : <Bank />;
}
