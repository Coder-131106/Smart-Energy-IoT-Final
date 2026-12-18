import React, { useState, useEffect } from 'react';
import { db } from './firebaseConfig';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Plus, Factory, MapPin, Cpu, Activity, Zap, Info } from 'lucide-react';

const MachineCenter = () => {
  const [machines, setMachines] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMachine, setNewMachine] = useState({ name: '', location: '', type: 'Industrial' });

  // 1. REAL-TIME LISTENER: Get machines list from Firestore
  useEffect(() => {
    const q = query(collection(db, "machines"), orderBy("last_updated", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMachines(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  // 2. ADD MACHINE: Send to Backend API
  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:8000/add_machine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMachine)
      });
      if (res.ok) {
        alert("Machine Registered Successfully!");
        setShowAddForm(false);
        setNewMachine({ name: '', location: '', type: 'Industrial' });
      }
    } catch (err) { alert("Backend Error: " + err.message); }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center bg-white/5 p-6 rounded-3xl border border-white/10">
        <div>
          <h2 className="text-xl font-black text-white">ASSET REPOSITORY</h2>
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">Manage & Monitor Industrial Units</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2 transition-all"
        >
          {showAddForm ? 'Close Portal' : <><Plus size={16}/> Provision Machine</>}
        </button>
      </div>

      {/* ADD MACHINE FORM (GLASSMORPHISM) */}
      {showAddForm && (
        <form onSubmit={handleAdd} className="bg-blue-600/10 border border-blue-500/30 p-8 rounded-3xl grid grid-cols-1 md:grid-cols-4 gap-4 animate-in slide-in-from-top-4 duration-500">
          <input type="text" placeholder="MACHINE NAME (ID)" className="bg-[#0f172a] border border-white/10 p-4 rounded-2xl text-white text-xs outline-none focus:border-blue-500" 
          onChange={(e) => setNewMachine({...newMachine, name: e.target.value})} required />
          <input type="text" placeholder="FACTORY LOCATION" className="bg-[#0f172a] border border-white/10 p-4 rounded-2xl text-white text-xs outline-none focus:border-blue-500" 
          onChange={(e) => setNewMachine({...newMachine, location: e.target.value})} required />
          <select className="bg-[#0f172a] border border-white/10 p-4 rounded-2xl text-white text-xs outline-none focus:border-blue-500" 
          onChange={(e) => setNewMachine({...newMachine, type: e.target.value})}>
            <option value="Industrial">Industrial</option>
            <option value="Heavy Duty">Heavy Duty</option>
            <option value="Lightweight">Lightweight</option>
          </select>
          <button className="bg-blue-600 text-white font-black rounded-2xl uppercase text-[10px] tracking-widest hover:bg-blue-500">Register Asset</button>
        </form>
      )}

      {/* MACHINE LIST GRID (REAL-TIME DATA) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {machines.map((m) => (
          <div key={m.id} className="bg-[#1e293b]/40 border border-white/5 p-6 rounded-[2rem] hover:border-blue-500/30 transition-all group relative overflow-hidden">
            {/* Status Glow */}
            <div className={`absolute top-0 right-0 w-24 h-24 blur-[60px] opacity-20 -mr-10 -mt-10 ${m.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-500'}`}></div>

            <div className="flex justify-between items-start mb-6">
              <div className="bg-white/5 p-3 rounded-2xl text-blue-400 group-hover:scale-110 transition-transform">
                <Cpu size={24}/>
              </div>
              <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                m.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border border-white/5'
              }`}>
                {m.status || 'Offline'}
              </span>
            </div>

            <h3 className="text-xl font-black text-white tracking-tighter mb-1 uppercase">{m.name}</h3>
            <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-6">
              <MapPin size={12}/> {m.location}
            </div>

            {/* LIVE TELEMETRY OVERLAY */}
            <div className="grid grid-cols-2 gap-3 bg-[#0f172a]/50 p-4 rounded-2xl border border-white/5">
              <div className="text-center">
                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Load</p>
                <p className="text-white font-bold text-sm mt-1">{m.last_reading || 0}W</p>
              </div>
              <div className="text-center border-l border-white/5">
                <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Total Cost</p>
                <p className="text-emerald-400 font-bold text-sm mt-1">₹{m.total_cost?.toFixed(2) || '0.00'}</p>
              </div>
            </div>
            
            <div className="mt-4 flex items-center justify-between opacity-50 group-hover:opacity-100 transition-opacity">
               <span className="text-[9px] font-bold text-slate-500">TYPE: {m.type}</span>
               <Activity size={14} className={m.status === 'Active' ? "text-emerald-400 animate-pulse" : "text-slate-600"}/>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MachineCenter;