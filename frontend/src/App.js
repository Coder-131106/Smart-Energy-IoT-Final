import React, { useState, useEffect } from 'react';
import { auth, db } from './firebaseConfig';
import { onAuthStateChanged, signOut, deleteUser } from 'firebase/auth';
import { doc, deleteDoc } from 'firebase/firestore';
import { 
  LayoutDashboard, 
  Activity, 
  BarChart3, 
  Bell, 
  FileText, 
  Settings as SettingsIcon, 
  LogOut,
  UserX,
  Zap
} from 'lucide-react';

// Import our screens
import Login from './Login';
import Signup from './SignUp';
import ForgotPassword from './ForgotPassword'; 
import Dashboard from './Dashboard';
import MachineCenter from './MachineCenter'; // Updated import
import Analytics from './Analytics'; 
import Alerts from './Alerts'; 
import Reports from './Reports'; 
import SettingsPage from './Settings';

function App() {
  const [user, setUser] = useState(null);
  const [isSignup, setIsSignup] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activePage, setActivePage] = useState('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // --- ACCOUNT DELETION LOGIC ---
  const handleDeleteAccount = async () => {
    const confirm = window.confirm("CRITICAL: This will permanently delete your operator profile and all associated data. This cannot be undone. Proceed?");
    if (confirm && auth.currentUser) {
      try {
        const currentUser = auth.currentUser;
        await deleteDoc(doc(db, "users", currentUser.uid));
        await deleteUser(currentUser);
        alert("Account purged from system.");
      } catch (err) {
        alert("Security: Please logout and login again before deleting your account to verify your identity.");
      }
    }
  };

  // --- LOADING SCREEN ---
  if (loading) return (
    <div className="h-screen bg-[#0f172a] flex flex-col items-center justify-center text-blue-400">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-6"></div>
      <p className="uppercase tracking-[0.3em] text-[10px] font-black animate-pulse">Initializing Security Layers</p>
    </div>
  );

  // --- AUTHENTICATION ROUTING ---
  if (!user) {
    if (isForgotPassword) {
      return <ForgotPassword onBackToLogin={() => setIsForgotPassword(false)} />;
    }
    return isSignup ? (
      <Signup onShowLogin={() => setIsSignup(false)} />
    ) : (
      <Login 
        onShowSignup={() => setIsSignup(true)} 
        onShowForgot={() => setIsForgotPassword(true)} 
      />
    );
  }

  // --- NAVIGATION CONFIG ---
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18}/> },
    { id: 'monitoring', label: 'Machine Center', icon: <Activity size={18}/> }, // Updated label
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={18}/> },
    { id: 'alerts', label: 'Alerts', icon: <Bell size={18}/> },
    { id: 'reports', label: 'Reports', icon: <FileText size={18}/> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon size={18}/> },
  ];

  return (
    <div className="flex h-screen bg-[#0f172a] text-slate-200 overflow-hidden font-sans">
      
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-64 bg-[#1e293b]/40 backdrop-blur-2xl border-r border-white/5 flex flex-col">
        <div className="p-8 flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-600/40">
            <Zap className="text-white fill-white" size={20}/>
          </div>
          <span className="text-xl font-black tracking-tighter text-white">Smart<span className="text-blue-500">Energy</span></span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group ${
                activePage === item.id 
                ? 'bg-blue-600 text-white shadow-2xl shadow-blue-600/30' 
                : 'hover:bg-white/5 text-slate-400 hover:text-blue-400'
              }`}
            >
              <span className={`${activePage === item.id ? 'text-white' : 'text-blue-500 group-hover:text-blue-400'}`}>
                {item.icon}
              </span>
              <span className="font-black text-[10px] uppercase tracking-[0.15em]">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* FOOTER ACTIONS */}
        <div className="p-4 border-t border-white/5 space-y-2">
          <button 
            onClick={() => signOut(auth)} 
            className="w-full flex items-center gap-4 px-4 py-3 text-slate-400 hover:bg-white/5 rounded-2xl transition-all group"
          >
            <LogOut size={18} className="group-hover:translate-x-1 transition-transform"/>
            <span className="font-bold text-[9px] uppercase tracking-widest text-slate-500 group-hover:text-slate-300">Logout Session</span>
          </button>
          
          <button 
            onClick={handleDeleteAccount} 
            className="w-full flex items-center gap-4 px-4 py-3 text-red-500/50 hover:bg-red-500/10 hover:text-red-500 rounded-2xl transition-all group"
          >
            <UserX size={18} className="group-hover:scale-110 transition-transform"/>
            <span className="font-bold text-[9px] uppercase tracking-widest">Delete Account</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 overflow-y-auto p-10 relative">
        {/* Background Glow */}
        <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 blur-[120px] rounded-full -z-10"></div>
        
        {/* TOP HEADER */}
        <header className="mb-10 flex justify-between items-center">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em]">System Node Active</span>
            </div>
            <h1 className="text-3xl font-black text-white uppercase tracking-tighter">
              {activePage} <span className="text-blue-500">Center</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-right border-r border-white/10 pr-6">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Operator Identity</p>
              <p className="text-blue-400 text-xs font-bold font-mono">{user.email}</p>
            </div>
            <div className="bg-blue-500/10 text-blue-400 px-5 py-2.5 rounded-2xl text-[10px] font-black border border-blue-500/20 shadow-lg shadow-blue-500/5 uppercase tracking-[0.2em]">
              Real-Time Feed
            </div>
          </div>
        </header>

        {/* CONTENT ROUTING */}
        <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
          {activePage === 'dashboard' && <Dashboard />}
          {activePage === 'monitoring' && <MachineCenter />} {/* Updated Component */}
          {activePage === 'analytics' && <Analytics />}
          {activePage === 'alerts' && <Alerts />}
          {activePage === 'reports' && <Reports />}
          {activePage === 'settings' && <SettingsPage />}
        </div>

      </main>
    </div>
  );
}

export default App;