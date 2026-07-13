import { useState } from 'react';
import { Sprout, Menu, X, LogOut, Home as HomeIcon, LayoutDashboard, UserCircle2 } from 'lucide-react';
import Home from './components/Home';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';

function Navbar({ view, setView, user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navLink = (target, label, Icon) => (
    <button
      onClick={() => { setView(target); setMenuOpen(false); }}
      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
        view === target ? 'bg-[#8bc34a] text-[#0e1912]' : 'text-[#a9b8a9] hover:text-[#f1efe5]'
      }`}
    >
      <Icon size={16} />
      {label}
    </button>
  );

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-[#0e1912]/85 border-b border-[#1e2f22]">
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16">
        <button onClick={() => setView('home')} className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-[#8bc34a]/15 flex items-center justify-center">
            <Sprout size={18} className="text-[#8bc34a]" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">SproutSync</span>
        </button>

        <div className="hidden md:flex items-center gap-2">
          {navLink('home', 'Home', HomeIcon)}
          {user && navLink('dashboard', 'Dashboard', LayoutDashboard)}
          {!user && navLink('login', 'Log In', UserCircle2)}
          {user && (
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-[#a9b8a9] hover:text-[#f1efe5] transition-colors"
            >
              <LogOut size={16} /> Log Out
            </button>
          )}
        </div>

        <button className="md:hidden text-[#f1efe5]" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden flex flex-col gap-1 px-6 pb-4">
          {navLink('home', 'Home', HomeIcon)}
          {user && navLink('dashboard', 'Dashboard', LayoutDashboard)}
          {!user && navLink('login', 'Log In', UserCircle2)}
          {user && (
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-[#a9b8a9] hover:text-[#f1efe5]"
            >
              <LogOut size={16} /> Log Out
            </button>
          )}
        </div>
      )}
    </nav>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('home');

  const handleAuthSuccess = (authedUser) => {
    setUser(authedUser);
    setView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setView('home');
  };

  return (
    <div className="min-h-screen bg-[#0e1912] text-[#f1efe5]">
      <Navbar view={view} setView={setView} user={user} onLogout={handleLogout} />
      {view === 'home' && <Home onGetStarted={() => setView(user ? 'dashboard' : 'login')} />}
      {view === 'login' && <Auth onAuthSuccess={handleAuthSuccess} />}
      {view === 'dashboard' && (user ? <Dashboard user={user} /> : <Auth onAuthSuccess={handleAuthSuccess} />)}
    </div>
  );
}