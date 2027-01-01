import { useEffect, useState } from 'react';
import { Ic } from '../icons';
import { useStore } from '../store';
import { Shell, AiCard } from '../ui';
import { curMonth } from '../attendance';

type LR = { id: string; code: string; name: string; team: string; from: string; to: string; days: string[]; reason: string; status: 'pending' | 'approved' | 'rejected' | 'cancelled'; at: number; decidedAt?: number; note?: string };
const ST: Record<string, [string, string, string]> = { pending: ['Chờ Giám đốc duyệt', '#4A3B22', '#F7C873'], approved: ['Đã duyệt: được nghỉ', '#143A31', '#47E0A0'], rejected: ['Không duyệt: đi làm bình thường', '#4A2626', '#FF9E94'], cancelled: ['Đã rút đơn', '#1B3B33', '#93B0A5'] };
const vd = (d: string) => d.split('-').reverse().join('/');
const range = (r: LR) => (r.from === r.to ? vd(r.from) : `${vd(r.from)} → ${vd(r.to)}`) + ` (${r.days.length} ngày)`;
const todayStr = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);

function Card({ r, who, children }: { r: LR; who?: boolean; children?: React.ReactNode }) {
  const [label, bg, fg] = ST[r.status];
  return (
    <div className="card space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">{who && <b className="text-white block">{r.name} <span className="text-gray-500 font-semibold">· {r.code} · {r.team}</span></b>}<b className="text-g-d">{range(r)}</b></div>
        <span className="pill !py-1 text-xs shrink-0" style={{ background: bg, color: fg }}>{label}</span>
      </div>
      <p className="text-sm font-semibold">Lý do: {r.reason}</p>
      {r.note && <p className="text-sm text-amber font-bold">Giám đốc ghi: {r.note}</p>}
      {children}
    </div>
  );
}

export default function Leave() {
  const s = useStore(); const [mine, setMine] = useState<LR[]>([]); const [all, setAll] = useState<LR[]>([]); const [viewer, setViewer] = useState(false); const [approver, setApprover] = useState(false);
  const [from, setFrom] = useState(todayStr()); const [to, setTo] = useState(todayStr()); const [reason, setReason] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [month, setMonth] = useState(curMonth()); const [notes, setNotes] = useState<Record<string, string>>({});
  const hdr = { authorization: 'Bearer ' + s.token, 'content-type': 'application/json' };
  const load = async (m = month) => {
    try { const r = await fetch('/api/leave?month=' + m, { headers: hdr }); const d = await r.json(); if (r.ok) { setMine(d.mine); setAll(d.all); setViewer(d.viewer); setApprover(d.approver); } else setMsg(d.error || 'Không tải được.'); } catch { setMsg('Không kết nối được máy chủ.'); }
  };
  useEffect(() => { if (s.token) void load(); }, [s.token]);
  const post = async (path: string, body: any) => { setBusy(true); setMsg(''); try { const r = await fetch(path, { method: 'POST', headers: hdr, body: JSON.stringify(body) }); const d = await r.json(); if (!r.ok) setMsg(d.error || 'Có lỗi.'); else { await load(); return true; } } catch { setMsg('Không kết nối được máy chủ.'); } finally { setBusy(false); } return false; };
  if (!s.token) return <Shell title="Xin nghỉ phép" back><div className="card text-center font-bold">Hãy đăng nhập để xin nghỉ phép.</div></Shell>;
  const pending = all.filter((r) => r.status === 'pending');
  return (
    <Shell title="Xin nghỉ phép" back>
      {msg && <div className="card text-[#FF9E94] font-bold">{msg}</div>}
      {approver && (
        <div className="space-y-3">
          <AiCard title={pending.length ? `Có ${pending.length} đơn chờ Sếp duyệt` : 'Không có đơn nào chờ duyệt'}>{pending.length ? 'Bấm "Cho nghỉ" hoặc "Không nghỉ". Đơn được duyệt sẽ tự vào bảng chấm công là nghỉ phép, kế toán nhìn thấy.' : 'Khi nhân viên gửi đơn, Sếp sẽ thấy ở đây.'}</AiCard>
          {pending.map((r) => (
            <Card key={r.id} r={r} who>
              <input className="w-full" placeholder="Ghi chú cho nhân viên (không bắt buộc)" value={notes[r.id] || ''} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} />
              <div className="grid grid-cols-2 gap-2">
                <button className="btn-p" disabled={busy} onClick={() => post('/api/leave/decide', { id: r.id, decision: 'approved', note: notes[r.id] })}>Cho nghỉ</button>
                <button className="btn-s" disabled={busy} onClick={() => post('/api/leave/decide', { id: r.id, decision: 'rejected', note: notes[r.id] })}>Không nghỉ</button>
              </div>
            </Card>
          ))}
        </div>
      )}
      {!viewer && (
        <form className="card space-y-3" onSubmit={async (e) => { e.preventDefault(); if (await post('/api/leave', { from, to, reason })) { setReason(''); setMsg(''); } }}>
          <b className="text-g-d text-lg">Gửi đơn xin nghỉ</b>
          <div className="grid grid-cols-2 gap-2">
            <label className="font-bold text-sm text-gray-600">Từ ngày<input type="date" className="block mt-1 w-full px-3 py-2" value={from} min={todayStr()} onChange={(e) => { setFrom(e.target.value); if (to < e.target.value) setTo(e.target.value); }} /></label>
            <label className="font-bold text-sm text-gray-600">Đến ngày<input type="date" className="block mt-1 w-full px-3 py-2" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></label>
          </div>
          <label className="font-bold text-sm text-gray-600">Lý do nghỉ<textarea className="block mt-1 w-full px-3 py-2" rows={3} maxLength={300} placeholder="Ví dụ: Con nhỏ ốm, cần đưa đi khám" value={reason} onChange={(e) => setReason(e.target.value)} /></label>
          <button className="btn-p w-full" disabled={busy || reason.trim().length < 3}>{busy ? 'Đang gửi…' : 'Gửi Giám đốc duyệt'}</button>
          <p className="text-xs text-gray-500 font-semibold">Đơn được duyệt thì những ngày đó tính là nghỉ phép, không bị báo vắng. Chưa được duyệt mà nghỉ thì vẫn tính vắng.</p>
        </form>
      )}
      {!viewer && (
        <div className="space-y-3">
          <h3 className="font-black text-white text-lg">Đơn của tôi</h3>
          {!mine.length && <div className="card text-sm text-gray-500 font-semibold">Bạn chưa gửi đơn nào.</div>}
          {mine.map((r) => <Card key={r.id} r={r}>{r.status === 'pending' && <button className="btn-s !py-2 text-sm" disabled={busy} onClick={() => post('/api/leave/cancel', { id: r.id })}>Rút đơn</button>}</Card>)}
        </div>
      )}
      {viewer && (
        <div className="space-y-3">
          <div className="card flex items-end gap-2 flex-wrap"><label className="font-bold text-sm text-gray-600">Xem theo tháng<input type="month" className="block mt-1 px-3 py-2" value={month} onChange={(e) => { setMonth(e.target.value); if (e.target.value) void load(e.target.value); }} /></label>
            <span className="text-sm font-semibold text-gray-500 pb-2">{all.filter((r) => r.status === 'approved').length} đơn đã duyệt · {all.filter((r) => r.status === 'approved').reduce((t, r) => t + r.days.filter((d) => d.startsWith(month)).length, 0)} ngày nghỉ phép trong tháng</span></div>
          {!all.length && <div className="card text-sm text-gray-500 font-semibold">Tháng này chưa có đơn nghỉ.</div>}
          {all.filter((r) => !approver || r.status !== 'pending').map((r) => <Card key={r.id} r={r} who />)}
        </div>
      )}
    </Shell>
  );
}
