import { useState } from 'react';
import { Ic } from '../icons';
import { Shell, Done } from '../ui';
import { Celebrate } from '../hero';
import { TABOO_SETS } from '../data';
import { useStore } from '../store';
import { guard } from '../game';

export default function Taboo() {
  const s = useStore(); const [si, setSi] = useState<number | null>(null); const [hearts, setHearts] = useState(3); const [seen, setSeen] = useState<Record<number, boolean>>({}); const [fin, setFin] = useState(false); const [mistakes, setMistakes] = useState(0);
  const [rewrite, setRewrite] = useState(''); const [rw, setRw] = useState<string[] | null>(null);
  if (si === null) return (
    <Shell title="Tiểu phẩm Cấm kỵ" back>
      <p className="text-sm text-gray-600">Chạm vào những câu <b>không nên viết</b>. Bạn có 3 trái tim.</p>
      {TABOO_SETS.map((t, i) => <button key={t.id} className="card w-full text-left font-bold text-g-d" onClick={() => { setSi(i); setHearts(3); setSeen({}); setFin(false); setMistakes(0); }}><Ic n="ban" s={18} /> {t.title}</button>)}
      <div className="card space-y-2"><h3 className="font-extrabold text-g-d">Viết lại câu an toàn</h3><p className="text-xs text-gray-600">Gõ câu của bạn, bộ lọc cấm kỵ sẽ kiểm tra ngay (giống bộ lọc trong CMS).</p>
        <textarea value={rewrite} onChange={(e) => { setRewrite(e.target.value); setRw(null); }} placeholder='Ví dụ: "Sản phẩm này trị dứt điểm xì mủ"' className="w-full rounded-2xl border-2 border-g/30 p-3 text-sm outline-none" rows={3} />
        <button className="btn-p w-full" onClick={() => setRw(guard(rewrite).map((g) => `${g.kind === 'cấm' ? 'Cấm' : 'Lưu ý'} "${g.match}": ${g.hint}`))}>Kiểm tra</button>
        {rw && (rw.length ? <div className="space-y-1 text-sm text-coral font-semibold">{rw.map((x) => <p key={x}>{x}</p>)}</div> : <p className="text-g font-bold">Câu này an toàn với quy tắc.</p>)}</div>
    </Shell>
  );
  const set = TABOO_SETS[si]; const bads = set.lines.filter((l) => l.bad).length; const found = set.lines.filter((l, i) => l.bad && seen[i]).length;
  const tap = (i: number) => {
    if (seen[i] || fin) return; setSeen({ ...seen, [i]: true });
    if (set.lines[i].bad) { if (found + 1 === bads) { setFin(true); s.markModule('taboo'); if (mistakes === 0) s.bump('tabooPerfect'); s.award({ xp: Math.min(30, 12 * bads), coins: 5 }); } }
    else { s.react('bad'); setHearts(hearts - 1); setMistakes(mistakes + 1); if (hearts - 1 <= 0) setFin(true); }
  };
  return (
    <Shell title={set.title} back>
      <div className="flex justify-between items-center"><span className="text-xl">{Array.from({ length: 3 }, (_, i) => <span key={i} style={{ color: i < Math.max(0, hearts) ? '#FF8F85' : '#3B5A50' }}><Ic n="heart" s={22} fill={i < Math.max(0, hearts) ? '#FF8F85' : 'none'} /></span>)}</span><span className="text-sm font-bold">Còn {bads - found} câu cấm kỵ</span></div>
      <div className="card space-y-2 bg-white">{set.lines.map((l, i) => <button key={i} onClick={() => tap(i)} className={`w-full text-left rounded-xl p-3 border-2 ${seen[i] ? (l.bad ? 'border-coral bg-coral/10' : 'border-gray-300 bg-gray-100') : 'border-g/15 hover:border-g'}`}>{l.t}{seen[i] && <p className="text-xs mt-1 font-semibold">{l.bad ? 'Cấm kỵ: ' : 'Câu này ổn. '}{l.why}</p>}</button>)}</div>
      {fin && (hearts > 0 ? <Done title="Lá chắn pháp lý!" lines={[`Tìm đủ ${bads} câu cấm kỵ`, mistakes === 0 ? 'Hoàn hảo, không sai câu nào' : `Chạm nhầm ${mistakes} lần`]} to="/learn/taboo" btn="Chọn bài khác" /> : <div className="card text-center space-y-2"><Celebrate tone="lose" size={120} /><p className="font-bold">Hết tim rồi, thử lại nhé!</p><button className="btn-p w-full" onClick={() => setSi(null)}>Thử lại</button></div>)}
    </Shell>
  );
}
