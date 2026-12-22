import { useMemo, useState } from 'react';
import { Shell, Done } from '../ui';
import { SEASON_COFFEE, SEASON_COMBO } from '../data';
import { shuffle } from '../game';
import { useStore } from '../store';

export default function Season() {
  const s = useStore(); const [round, setRound] = useState(0);
  const items = useMemo(() => shuffle(SEASON_COFFEE.map((t, i) => ({ t, i }))), [round]);
  const [placed, setPlaced] = useState<number[]>([]); const [res, setRes] = useState<number | null>(null);
  const check = () => { const c = placed.filter((v, i) => v === i).length; setRes(c); s.markModule('season'); s.award({ xp: c * 5, coins: c === 6 ? 10 : 2, water: c >= 5 ? 1 : 0 }); };
  if (res !== null) return (
    <Shell title="Lịch mùa vụ" back><Done title={res === 6 ? 'Chuẩn cả chu kỳ!' : `Đúng ${res}/6 vị trí`} lines={[]} to="/learn" />
      <div className="card space-y-1 text-sm"><b className="text-g-d">Thứ tự đúng và combo gợi ý</b>{SEASON_COFFEE.map((t, i) => <p key={i}>{i + 1}. {t} <span className="text-g font-semibold">→ {SEASON_COMBO[i]}</span></p>)}<p className="text-xs text-gray-500 pt-2">Lưu ý: không xịt Nano Đồng khi cà phê đang nở bông.</p></div>
      <button className="btn-s w-full" onClick={() => { setRound(round + 1); setPlaced([]); setRes(null); }}>Chơi lại</button></Shell>
  );
  return (
    <Shell title="Lịch mùa vụ cà phê" back>
      <p className="text-sm text-gray-600">Chạm lần lượt các bước theo đúng thứ tự trong chu kỳ chăm cà phê Tây Nguyên.</p>
      <div className="card space-y-2 min-h-[120px]">{placed.length === 0 && <p className="text-gray-400 text-sm">Chưa chọn bước nào</p>}{placed.map((v, i) => <div key={i} className="flex gap-2 items-center bg-g/10 rounded-xl p-2 text-sm"><b className="w-6 h-6 rounded-full bg-g text-white flex items-center justify-center">{i + 1}</b>{SEASON_COFFEE[v]}</div>)}</div>
      <div className="space-y-2">{items.filter((it) => !placed.includes(it.i)).map((it) => <button key={it.i} className="opt text-sm" onClick={() => setPlaced([...placed, it.i])}>{it.t}</button>)}</div>
      <div className="flex gap-2"><button className="btn-s flex-1" onClick={() => setPlaced([])}>Làm lại</button><button disabled={placed.length < 6} onClick={check} className="btn-p flex-1 disabled:opacity-40">Kiểm tra</button></div>
    </Shell>
  );
}
