import React, { useState } from 'react';
import { auth } from './firebaseConfig';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Eye, EyeOff, Zap } from 'lucide-react';

const Login = ({ onShowSignup, onShowForgot }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    signInWithEmailAndPassword(auth, email, password)
      .catch(() => alert("Access Denied: Check Credentials"));
  };

  return (
    <div className="relative min-h-screen bg-[#0f172a] flex items-center justify-center p-6 overflow-hidden">
      {/* Interactive Background Elements */}
      <div className="energy-node top-[-10%] left-[-10%]"></div>
      <div className="energy-node bottom-[-10%] right-[-10%]" style={{ animationDelay: '-5s', background: 'radial-gradient(circle, rgba(59, 130, 246, 0.2) 0%, rgba(59, 130, 246, 0) 70%)' }}></div>

      <div className="max-w-md w-full backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-8 border border-white/20 relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4 shadow-lg shadow-blue-500/50">
            <Zap className="text-white" size={32} fill="white" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">Smart<span className="text-blue-500">Energy</span></h1>
          <p className="text-blue-100/60 mt-2 font-medium uppercase tracking-[0.2em] text-[10px]">IoT Management Portal</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="group">
            <label className="block text-[10px] font-bold text-blue-300 mb-1 ml-1 uppercase tracking-widest">Work Email</label>
            <input 
              type="email" 
              className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white placeholder:text-white/20 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all text-sm"
              placeholder="name@factory.com"
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>

          <div className="group">
            <label className="block text-[10px] font-bold text-blue-300 mb-1 ml-1 uppercase tracking-widest">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white placeholder:text-white/20 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all text-sm"
                placeholder="••••••••" 
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)} 
                className="absolute right-4 top-4 text-white/40 hover:text-white transition"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Updated Forgot Password Link to trigger state */}
          <div className="flex justify-end">
            <button 
              type="button" 
              onClick={onShowForgot} 
              className="text-[10px] font-black text-blue-400 hover:text-blue-300 transition uppercase tracking-[0.15em] border-b border-transparent hover:border-blue-300 pb-0.5"
            >
              Forgot Password?
            </button>
          </div>

          <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-600/30 transition-all transform hover:scale-[1.02] active:scale-[0.98] uppercase tracking-widest text-xs">
            SIGN IN
          </button>
        </form>

        <div className="mt-10 pt-6 border-t border-white/10 text-center">
          <p className="text-blue-100/40 text-[10px] font-bold uppercase tracking-widest">
            New User? <button onClick={onShowSignup} className="text-blue-400 font-bold hover:text-blue-300 underline underline-offset-4">SIGN UP</button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;