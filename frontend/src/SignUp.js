import React, { useState } from 'react';
import { auth, db } from './firebaseConfig';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Eye, EyeOff, Zap, User, Mail, ShieldCheck, Lock, Factory, MapPin, ChevronRight } from 'lucide-react';

const Signup = ({ onShowLogin }) => {
  const [step, setStep] = useState(1); // 1: Info, 2: OTP, 3: Password & Factory
  const [formData, setFormData] = useState({
    name: '', email: '', otp: '', password: '', confirmPassword: '', factoryName: '', location: ''
  });
  const [showPassword, setShowPassword] = useState(false);

  // STEP 1: SEND OTP
  const handleRequestOTP = async (e) => {
    e.preventDefault();
    const res = await fetch(`http://localhost:8000/send-signup-otp/${formData.email}`, { method: 'POST' });
    if (res.ok) setStep(2);
    else alert("Error sending verification code.");
  };

  // STEP 2: VERIFY OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    const res = await fetch(`http://localhost:8000/verify-otp/${formData.email}/${formData.otp}`, { method: 'POST' });
    if (res.ok) setStep(3);
    else alert("Invalid Security Code!");
  };

  // STEP 3: FINAL SIGNUP
  const handleFinalSignup = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) return alert("Passwords match error!");
    
    try {
      const res = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      await setDoc(doc(db, "users", res.user.uid), {
        name: formData.name,
        email: formData.email,
        factoryName: formData.factoryName,
        location: formData.location,
        tariff: "8.50",
        createdAt: new Date()
      });
      alert("System Provisioned Successfully!");
      onShowLogin();
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="relative min-h-screen bg-[#0f172a] flex items-center justify-center p-6 overflow-hidden font-sans">
      <div className="energy-node top-[-10%] right-[-10%]"></div>
      
      <div className="max-w-md w-full backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-8 border border-white/20 z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-4 shadow-lg shadow-blue-500/50">
            <Zap className="text-white" size={28} fill="white" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Smart<span className="text-blue-500">Energy</span></h1>
          <p className="text-blue-100/40 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">
            Step {step} of 3: {step === 1 ? 'Identity' : step === 2 ? 'Verification' : 'Infrastructure'}
          </p>
        </div>

        {/* STEP 1: NAME & EMAIL */}
        {step === 1 && (
          <form onSubmit={handleRequestOTP} className="space-y-4">
            <div className="group">
              <label className="flex items-center text-[10px] font-bold text-blue-300 mb-1 ml-1 uppercase tracking-widest"><User size={14} className="mr-2"/>Full Name</label>
              <input type="text" className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white placeholder:text-white/20 outline-none focus:border-blue-500 transition-all text-sm" placeholder="Operator Name" onChange={(e) => setFormData({...formData, name: e.target.value})} required />
            </div>
            <div className="group">
              <label className="flex items-center text-[10px] font-bold text-blue-300 mb-1 ml-1 uppercase tracking-widest"><Mail size={14} className="mr-2"/>Work Email</label>
              <input type="email" className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white placeholder:text-white/20 outline-none focus:border-blue-500 transition-all text-sm" placeholder="name@factory.com" onChange={(e) => setFormData({...formData, email: e.target.value})} required />
            </div>
            <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs">
              Verify Email <ChevronRight size={16}/>
            </button>
          </form>
        )}

        {/* STEP 2: OTP VERIFICATION */}
        {step === 2 && (
          <form onSubmit={handleVerifyOTP} className="space-y-5">
            <div className="group text-center">
              <label className="inline-flex items-center text-[10px] font-bold text-blue-300 mb-4 uppercase tracking-widest"><ShieldCheck size={14} className="mr-2"/>Security Code</label>
              <input type="text" maxLength="6" className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white text-center text-2xl font-black tracking-[0.5em] outline-none focus:border-blue-500" placeholder="000000" onChange={(e) => setFormData({...formData, otp: e.target.value})} required />
              <p className="text-blue-100/30 text-[9px] mt-4 uppercase">Sent to {formData.email}</p>
            </div>
            <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl shadow-xl transition-all uppercase tracking-widest text-xs">Confirm Identity</button>
          </form>
        )}

        {/* STEP 3: PASSWORD & FACTORY */}
        {step === 3 && (
          <form onSubmit={handleFinalSignup} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
               <input type="text" placeholder="FACTORY NAME" className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white text-[11px] outline-none focus:border-blue-500" onChange={(e) => setFormData({...formData, factoryName: e.target.value})} required />
               <input type="text" placeholder="LOCATION" className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-white text-[11px] outline-none focus:border-blue-500" onChange={(e) => setFormData({...formData, location: e.target.value})} required />
            </div>
            <div className="relative">
              <input type={showPassword ? "text" : "password"} placeholder="PASSWORD" className="w-full bg-white/5 border border-white/10 p-3.5 rounded-xl text-white text-[11px] outline-none focus:border-blue-500" onChange={(e) => setFormData({...formData, password: e.target.value})} required />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3.5 text-white/40">{showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}</button>
            </div>
            <input type="password" placeholder="CONFIRM PASSWORD" className="w-full bg-white/5 border border-white/10 p-3.5 rounded-xl text-white text-[11px] outline-none focus:border-blue-500" onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} required />
            
            <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl shadow-xl mt-4 uppercase tracking-widest text-xs">Sign Up</button>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-white/10 text-center">
          <button onClick={onShowLogin} className="text-blue-400 font-bold hover:text-blue-300 text-[10px] uppercase tracking-widest underline underline-offset-4">Return to Login</button>
        </div>
      </div>
    </div>
  );
};

export default Signup;