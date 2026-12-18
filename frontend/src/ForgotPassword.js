import React, { useState } from 'react';
import { auth } from './firebaseConfig';
import { signInWithCustomToken } from 'firebase/auth'; // NEW IMPORT
import { Eye, EyeOff, Mail, KeyRound, ShieldCheck, Zap, ChevronRight } from 'lucide-react';

const ForgotPassword = ({ onBackToLogin }) => {
  const [step, setStep] = useState(1); 
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [passwords, setPasswords] = useState({ new: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    const res = await fetch(`http://localhost:8000/send-otp/${email}`, { method: 'POST' });
    if (res.ok) setStep(2);
    else alert("Account not found!");
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    const res = await fetch(`http://localhost:8000/verify-otp/${email}/${otp}`, { method: 'POST' });
    if (res.ok) setStep(3);
    else alert("Invalid Security Code!");
  };

  // --- AUTO-LOGIN LOGIC ---
  const autoLogin = async (token) => {
    try {
      await signInWithCustomToken(auth, token);
      // Once this finishes, App.js will detect the user and show Dashboard automatically!
    } catch (err) {
      alert("Auto-login failed. Please login manually.");
      onBackToLogin();
    }
  };

  // 1. CONTINUE WITHOUT CHANGING PASSWORD
  const handleContinue = async () => {
    const res = await fetch(`http://localhost:8000/login-via-otp/${email}`, { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      autoLogin(data.token);
    }
  };

  // 2. RESET PASSWORD AND LOGIN
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) return alert("Passwords do not match!");
    
    const res = await fetch(`http://localhost:8000/update-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, new_password: passwords.new })
    });
    
    if (res.ok) {
      const data = await res.json();
      alert("Password Securely Updated!");
      autoLogin(data.token);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0f172a] flex items-center justify-center p-6 overflow-hidden">
      <div className="energy-node top-[-10%] left-[-10%]"></div>
      
      <div className="max-w-md w-full backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-8 border border-white/20 z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-4 shadow-lg shadow-blue-500/50">
            <Zap className="text-white fill-white" size={28} />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Access <span className="text-blue-500">Recovery</span></h1>
        </div>

        {step === 1 && (
          <form onSubmit={handleSendOTP} className="space-y-4">
            <p className="text-blue-100/40 text-[10px] text-center uppercase tracking-widest font-bold">Verify Identity via Gmail</p>
            <div className="relative">
              <Mail className="absolute left-4 top-4 text-blue-400" size={18}/>
              <input type="email" placeholder="YOUR WORK EMAIL" className="w-full bg-white/5 border border-white/10 p-4 pl-12 rounded-2xl text-white text-sm outline-none focus:border-blue-500" 
              onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <button className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl uppercase tracking-widest text-xs flex items-center justify-center gap-2">
              Send Security Code <ChevronRight size={16}/>
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <p className="text-blue-100/40 text-[10px] text-center uppercase tracking-widest font-bold">Verification Code Sent</p>
            <input type="text" maxLength="6" className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white text-center text-3xl font-black tracking-[0.5em] outline-none focus:border-blue-500" 
            placeholder="000000" onChange={(e) => setOtp(e.target.value)} required />
            <button className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl uppercase tracking-widest text-xs">Verify Code</button>
          </form>
        )}

        {step === 3 && (
          <div className="space-y-4">
             <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl text-center mb-6">
                <p className="text-emerald-400 text-[10px] font-black uppercase tracking-widest">Identity Confirmed</p>
             </div>
             <button onClick={() => setStep(4)} className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl uppercase tracking-widest text-xs shadow-lg shadow-blue-600/20">Set New Password</button>
             <button onClick={handleContinue} className="w-full bg-white/5 border border-white/10 text-white font-black py-4 rounded-2xl uppercase tracking-widest text-xs hover:bg-white/10 transition">Continue to Dashboard</button>
          </div>
        )}

        {step === 4 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <LockInput label="NEW SYSTEM PASSWORD" value={passwords.new} show={showPass} setShow={setShowPass} onChange={(v) => setPasswords({...passwords, new: v})} />
            <LockInput label="CONFIRM PASSWORD" value={passwords.confirm} show={showConfirmPass} setShow={setShowConfirmPass} onChange={(v) => setPasswords({...passwords, confirm: v})} />
            <button className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl uppercase tracking-widest text-xs">Finalize & Enter</button>
          </form>
        )}

        <div className="mt-8 text-center">
            <button onClick={onBackToLogin} className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-blue-400 underline underline-offset-4">Return to Login</button>
        </div>
      </div>
    </div>
  );
};

const LockInput = ({ label, value, show, setShow, onChange }) => (
  <div className="relative">
    <KeyRound className="absolute left-4 top-4 text-blue-400" size={18}/>
    <input type={show ? "text" : "password"} placeholder={label} className="w-full bg-white/5 border border-white/10 p-4 pl-12 rounded-2xl text-white text-xs outline-none focus:border-blue-500" 
    value={value} onChange={(e) => onChange(e.target.value)} required />
    <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-4 text-white/30 hover:text-white">
      {show ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  </div>
);

export default ForgotPassword;