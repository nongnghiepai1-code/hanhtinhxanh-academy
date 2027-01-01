import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from './store';
import { MyRide } from './vehicles';
import type { Act, Mood } from './avatar';

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

// Gợi ý/chỉ dẫn theo từng màn hình.
const HINTS: Record<string, string[]> = {
  '/learn/doctor': ['Quan sát lá, thân, rễ trước rồi mới kết luận nhé!', 'Chẩn đoán xong mới chọn hướng hỗ trợ.', 'Nhớ: dinh dưỡng chỉ hỗ trợ, không phải thuốc đặc trị!', 'Hỏi thêm về nước tưới, đất và giai đoạn của vườn.'],
  '/learn/taboo': ['Thấy chữ "trị dứt điểm" là né ngay!', 'Đừng cam kết % năng suất nha.', 'Không so sánh hay nhắc tên hãng khác.', 'Từ "nhất", "100%" cũng nên tránh đó.'],
  '/learn/match': ['Chọn sản phẩm bên trái trước, rồi chọn công dụng bên phải.', 'Nhớ công dụng chính của từng sản phẩm nhé!', 'Sai 3 lần là có gợi ý đó.'],
  '/learn/news': ['Đọc kỹ bản tin rồi mới trả lời nha.', 'Số liệu nào cũng phải nhìn ngày và nguồn.', 'Không dự báo giá chắc chắn khi tư vấn khách.'],
  '/learn/season': ['Sắp xếp theo thứ tự: sau thu hoạch rồi mới tới kéo đọt.', 'Mùa khô là lúc giữ ẩm và dưỡng rễ.'],
  '/learn/quote': ['Nhân đơn giá với số lượng, rồi trừ chiết khấu.', 'Đơn đủ lớn thì được miễn phí vận chuyển.', 'Bấm máy tính cho chắc tay nhé!'],
  '/learn/roleplay': ['Xưng "em", gọi khách là "bà con" cho lễ phép.', 'Hỏi giai đoạn của vườn trước rồi mới tư vấn.', 'Đừng hứa chắc kết quả, chỉ nói hỗ trợ.'],
  '/rewards': ['Tích hạt rồi đổi quà nhé!', 'Khiên giữ chuỗi cứu bạn khi lỡ một ngày.'],
  '/profile': ['Vào "Đổi diện mạo" để chọn xe và quần áo mới.', 'Giữ chuỗi ngày để được nhân thêm hạt!'],
  '/arcade': ['Chơi vui thôi, nhưng đừng quên nhiệm vụ chính!', 'Mỗi ngày nhận hạt từ mini-game có giới hạn.'],
  '/path': ['Mỗi ngày một bước nhỏ là tới đích!', 'Làm đúng thứ tự lộ trình cho dễ nhớ.'],
  '/notifications': ['Có việc gì mới em báo bà con ngay!'],
};
const GENERIC = ['Cố lên, sắp xong rồi!', 'Uống ngụm nước cho tỉnh táo nè.', 'Mỗi ngày học một chút, vườn xanh một chút!', 'Đừng quên điểm danh, quiz và 1 module nhé!', 'Làm xong nhớ ghé vườn tưới cây.'];
const PRAISE = ['Giỏi quá trời luôn!', 'Chuẩn không cần chỉnh!', 'Đỉnh của chóp!', 'Quá đã bà con ơi!', 'Em phục luôn đó!', 'Nhà vườn xịn có khác!', 'Ôi trời, thiên tài nông nghiệp!'];
const TEASE = ['Ối giời, sai rồi nha 😜', 'Hôm nay ăn gì mà sai vậy ta?', 'Hihi, suýt đúng thôi!', 'Cây héo hết rồi kìa 😂', 'Ôn lại đi nè, em chờ!', 'Câu này dễ mà... 🤭', 'Đừng buồn, lần sau em tin bạn làm được!'];
const DONE = ['Xong rồi! Nghỉ chút nào ☕', 'Hoàn thành! Em tự hào về bạn!', 'Tuyệt vời, việc tiếp theo thôi!'];

type Mode = 'walk' | 'idle' | 'sun' | 'sleep' | 'point' | 'cheer' | 'tease';
const SKIP = ['/avatar', '/quiz', '/rank', '/garden', '/', '/learn', '/login'];

export function Companion() {
  const loc = useLocation(); const path = loc.pathname; const evt = useStore((s) => s.evt);
  const [x, setX] = useState(30); const [flip, setFlip] = useState(false); const [mode, setMode] = useState<Mode>('idle'); const [say, setSay] = useState<string | null>(null); const [mood, setMood] = useState<Mood>('happy');
  const busy = useRef(false); const lastX = useRef(30); const lastEvt = useRef(evt?.t || 0);
  const hide = SKIP.includes(path);
  const go = (to: number) => { setFlip(to < lastX.current); lastX.current = to; setX(to); };

  useEffect(() => {
    if (hide) return;
    const id = setInterval(() => {
      if (busy.current) return; const r = Math.random();
      if (r < 0.4) { setMode('walk'); setMood('happy'); setSay(null); go(8 + Math.random() * 70); setTimeout(() => !busy.current && setMode('idle'), 3100); }
      else if (r < 0.62) { setMode('point'); setMood('think'); setSay(pick(HINTS[path] || GENERIC)); setTimeout(() => !busy.current && (setSay(null), setMode('idle')), 5200); }
      else if (r < 0.78) { setMode('sun'); setMood('cool'); setSay(null); setTimeout(() => !busy.current && setMode('idle'), 3800); }
      else if (r < 0.9) { setMode('sleep'); setMood('sleepy'); setSay(null); setTimeout(() => !busy.current && (setMode('idle'), setMood('happy')), 4200); }
      else { setMode('point'); setMood('wow'); setSay(pick(GENERIC)); setTimeout(() => !busy.current && (setSay(null), setMode('idle')), 4200); }
    }, 6200);
    return () => clearInterval(id);
  }, [hide, path]);

  useEffect(() => {
    if (hide || !evt || evt.t === lastEvt.current) return; lastEvt.current = evt.t; busy.current = true;
    if (evt.k === 'bad') { setMode('tease'); setMood(pick<Mood>(['silly', 'laugh', 'shock'])); setSay(pick(TEASE)); }
    else if (evt.k === 'done') { setMode('cheer'); setMood(pick<Mood>(['proud', 'relief', 'love'])); setSay(pick(DONE)); }
    else { setMode('cheer'); setMood(pick<Mood>(['proud', 'laugh', 'love', 'cool'])); setSay(pick(PRAISE)); }
    const id = setTimeout(() => { busy.current = false; setSay(null); setMode('idle'); setMood('happy'); }, 3400);
    return () => clearTimeout(id);
  }, [evt?.t]);

  useEffect(() => { setSay(null); setMode('idle'); busy.current = false; const t = setTimeout(() => { setMode('point'); setMood('happy'); setSay(pick(HINTS[path] || GENERIC)); setTimeout(() => !busy.current && (setSay(null), setMode('idle')), 5000); }, 1500); return () => clearTimeout(t); }, [path]);

  if (hide) return null;
  const act: Act = mode === 'walk' ? 'walk' : mode === 'sun' ? 'sun' : mode === 'cheer' ? 'cheer' : 'idle';
  const reacting = mode === 'cheer' || mode === 'tease';
  return (
    <div className="fixed left-1/2 -translate-x-1/2 w-full max-w-[480px] pointer-events-none z-30" style={{ bottom: 78, height: 120 }}>
      <div className="absolute bottom-0" style={{ left: `${x}%`, transition: 'left 3s linear' }}>
        {say && /#\/(learn|rank)?$/.test(location.hash) && <div className="absolute bottom-full mb-1 -translate-x-1/4 w-max max-w-[210px] bg-white border-2 border-[#CFE5BF] rounded-2xl px-3 py-1.5 text-[12px] font-extrabold text-g-d shadow-soft pop" style={{ left: 0 }}>{say}<span className="absolute -bottom-2 left-6 w-3 h-3 bg-white border-r-2 border-b-2 border-[#CFE5BF] rotate-45" /></div>}
        <MyRide act={act} mood={mood} size={34} flip={flip} go={mode === 'walk'} quiet={!reacting} />
      </div>
    </div>
  );
}
