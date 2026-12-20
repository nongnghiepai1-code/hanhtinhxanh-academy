import { useEffect } from 'react';
import { loadLive } from './live';
import { useReminders } from './reminders';
import { playUi } from './sfx';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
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
import Admin from './pages/Admin';

export default function App() {
  const onboarded = useStore((s) => s.onboarded); const rollover = useStore((s) => s.rollover);
  useSync(); useReminders();
  useEffect(() => { const f = (e: MouseEvent) => { const t = (e.target as HTMLElement)?.closest?.('button,a,.opt,.iconbtn'); if (t) playUi('tap'); }; document.addEventListener('click', f, true); return () => document.removeEventListener('click', f, true); }, []);
  useEffect(() => { loadLive(); const i = setInterval(loadLive, 30 * 60000); return () => clearInterval(i); }, []);
  useEffect(() => { rollover(); const i = setInterval(rollover, 60000); return () => clearInterval(i); }, [rollover]);
  const loggedIn = useStore((s) => s.loggedIn);
  if (!loggedIn) return <Login />;
  if (!onboarded) return <Onboarding />;
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/quiz" element={<Quiz />} />
      <Route path="/learn" element={<Learn />} />
      <Route path="/learn/match" element={<Match />} />
      <Route path="/learn/doctor" element={<Doctor />} />
      <Route path="/learn/taboo" element={<Taboo />} />
      <Route path="/learn/season" element={<Season />} />
      <Route path="/learn/quote" element={<Quote />} />
      <Route path="/learn/news" element={<News />} />
      <Route path="/learn/roleplay" element={<Roleplay />} />
      <Route path="/path" element={<Path />} />
      <Route path="/rank" element={<Rank />} />
      <Route path="/rewards" element={<Rewards />} />
      <Route path="/garden" element={<Garden />} />
      <Route path="/arcade" element={<Arcade />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/avatar" element={<AvatarEditor />} />
      <Route path="/notifications" element={<Notifications />} />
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
  );
}
