import { useEffect } from 'react';
import { loadLive } from './live';
import { useReminders } from './reminders';
import { playUi, playFx, enterRoute, startRouteAmbient, installClickSounds } from './sfx';
import { RANKS } from './game';
import { Celebrate } from './hero';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import DayGate from './DayGate';
import { useStore } from './store';
import Login from './pages/Login';
import Home from './pages/Home';
import Quiz from './pages/Quiz';
import Learn from './pages/Learn';
import Match from './pages/Match';
import Doctor from './pages/Doctor';
import Taboo from './pages/Taboo';
import Season from './pages/Season';
import Quote from './pages/Quote';
import News from './pages/News';
import Roleplay from './pages/Roleplay';
import Path from './pages/Path';
import AvatarEditor from './pages/AvatarEditor';
import Rank, { useSync } from './pages/Rank';
import Rewards from './pages/Rewards';
import Garden from './pages/Garden';
import Arcade from './pages/Arcade';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Manager from './pages/Manager';
import Director from './pages/Director';
import Leave from './pages/Leave';
import Attendance from './pages/Attendance';
import Admin from './pages/Admin';
import Checkin from './pages/Checkin';
import Memory from './pages/Memory';
import TrueFalse from './pages/TrueFalse';

export default function App() {
  const loc = useLocation(); useEffect(() => { enterRoute(loc.pathname); }, [loc.pathname]); useEffect(() => { startRouteAmbient(); installClickSounds(); }, []);
  const onboarded = useStore((s) => s.onboarded); const rollover = useStore((s) => s.rollover);
  useSync(); useReminders();
  useEffect(() => { const f = (e: MouseEvent) => { const t = (e.target as HTMLElement)?.closest?.('button,a,.opt,.iconbtn'); if (t) playUi('tap'); }; document.addEventListener('click', f, true); return () => document.removeEventListener('click', f, true); }, []);
  useEffect(() => { loadLive(); const i = setInterval(loadLive, 30 * 60000); return () => clearInterval(i); }, []);
  useEffect(() => { rollover(); const i = setInterval(rollover, 60000); return () => clearInterval(i); }, [rollover]);
  const loggedIn = useStore((s) => s.loggedIn && !!s.token); // bắt buộc đăng nhập bằng tài khoản do quản lý cấp
  const rankUp = useStore((s) => s.rankUp);
  useEffect(() => { if (rankUp) playUi('level'); }, [rankUp]);
  useEffect(() => { const st = useStore.getState(); if (st.loggedIn && st.token && !st.onboarded) st.onboard(st.name, st.team, 'coffee'); }, [loggedIn, onboarded]);
  if (!loggedIn) return <Login />;
  if (!onboarded) return null; // nhân viên vào thẳng vườn; setSession đã tạo vườn mặc định
  return (
    <>
    {rankUp && <RankUpOverlay title={rankUp} onClose={() => useStore.setState({ rankUp: null } as any)} />}
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/quiz" element={<DayGate><Quiz /></DayGate>} />
      <Route path="/learn" element={<Learn />} />
      <Route path="/learn/match" element={<DayGate><Match /></DayGate>} />
      <Route path="/learn/doctor" element={<DayGate><Doctor /></DayGate>} />
      <Route path="/learn/taboo" element={<DayGate><Taboo /></DayGate>} />
      <Route path="/learn/season" element={<DayGate><Season /></DayGate>} />
      <Route path="/learn/quote" element={<DayGate><Quote /></DayGate>} />
      <Route path="/learn/news" element={<DayGate><News /></DayGate>} />
      <Route path="/learn/roleplay" element={<DayGate><Roleplay /></DayGate>} />
      <Route path="/path" element={<DayGate><Path /></DayGate>} />
      <Route path="/checkin" element={<Checkin />} />
      <Route path="/learn/memory" element={<DayGate><Memory /></DayGate>} />
      <Route path="/learn/tf" element={<DayGate><TrueFalse /></DayGate>} />
      <Route path="/rank" element={<Rank />} />
      <Route path="/rewards" element={<Rewards />} />
      <Route path="/garden" element={<Garden />} />
      <Route path="/arcade" element={<Arcade />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/avatar" element={<AvatarEditor />} />
      <Route path="/notifications" element={<Notifications />} />
      <Route path="/director" element={<Director />} />
      <Route path="/leave" element={<Leave />} />
      <Route path="/attendance" element={<Attendance />} />
      <Route path="/manager" element={<Manager />} />
      <Route path="/manager/report" element={<Manager />} />
      <Route path="/manager/tasks" element={<Manager />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/admin/ai" element={<Admin />} />
      <Route path="/admin/users" element={<Admin />} />
      <Route path="/admin/rewards" element={<Admin />} />
      <Route path="/admin/settings" element={<Admin />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
    </>
  );
}

function RankUpOverlay({ title, onClose }: { title: string; onClose: () => void }) {
  const rk = RANKS.find((r) => r.title === title) || RANKS[0];
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-5" style={{ background: 'rgba(20,50,25,.78)' }} onClick={onClose}>
      <div className="card text-center space-y-2 pop w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <p className="eyebrow">THĂNG HẠNG!</p>
        <p className="text-6xl wiggle">{rk.icon}</p>
        <h2 className="text-3xl font-black" style={{ color: rk.color }}>{rk.title}</h2>
        <p className="font-bold text-sm text-gray-600">Quyền lợi mới: {rk.perk}</p>
        <Celebrate size={120} />
        <button className="btn-p w-full" onClick={onClose}>Tuyệt vời, đi tiếp!</button>
      </div>
    </div>
  );
}
