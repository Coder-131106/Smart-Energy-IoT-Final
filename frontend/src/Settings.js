import React, { useState, useEffect } from 'react';
import { db, auth } from './firebaseConfig';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Save, IndianRupee, Factory, User, MapPin } from 'lucide-react';

const Settings = () => {
  const [profile, setProfile] = useState({
    name: 'Loading...', email: '', factoryName: '', location: '', tariff: '8.50'
  });

  useEffect(() => {
    const fetchUserData = async () => {
      if (auth.currentUser) {
        const docRef = doc(db, "users", auth.currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(prev => ({ ...prev, ...docSnap.data() }));
        }
      }
    };
    fetchUserData();
  }, []);

  const handleUpdate = async () => {
    try {
      const docRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(docRef, profile);
      alert("Configuration Deployed Successfully!");
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="max-w-5xl space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-md">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <IndianRupee className="text-blue-500" size={20}/> Billing & Tariff
          </h3>
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Electricity Tariff (₹/kWh)</label>
          <input type="number" value={profile.tariff} className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-blue-500 mt-2" 
          onChange={(e) => setProfile({...profile, tariff: e.target.value})} />
        </div>

        <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-md">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <Factory className="text-blue-500" size={20}/> Factory Details
          </h3>
          <div className="space-y-4">
             <input type="text" value={profile.factoryName} className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-blue-500" 
             onChange={(e) => setProfile({...profile, factoryName: e.target.value})} />
             <input type="text" value={profile.location} className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-blue-500" 
             onChange={(e) => setProfile({...profile, location: e.target.value})} />
          </div>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 p-8 rounded-3xl">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><User className="text-blue-500"/> Admin Profile</h3>
        <div className="flex items-center gap-5">
           <div className="h-16 w-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-blue-600/40">
             {profile.name[0]}
           </div>
           <div>
             <h4 className="text-white font-black text-xl uppercase tracking-tighter">{profile.name}</h4>
             <p className="text-slate-500 text-sm font-medium">{profile.email}</p>
           </div>
        </div>
      </div>

      <button onClick={handleUpdate} className="bg-blue-600 hover:bg-blue-500 text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest flex items-center gap-2 shadow-xl shadow-blue-600/30">
        <Save size={18}/> Deploy Configuration
      </button>
    </div>
  );
};

export default Settings;