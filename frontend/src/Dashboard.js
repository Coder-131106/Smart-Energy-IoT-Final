import React, { useEffect, useState } from 'react';
import { db } from './firebaseConfig';
import { collection, query, onSnapshot, orderBy, getDocs, where } from "firebase/firestore";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell 
} from 'recharts';
import { 
  Zap, Activity, Clock, TrendingUp, Calendar, Target, Cpu 
} from 'lucide-react';

// --- CUSTOM TOOLTIP COMPONENT ---
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0f172a] border border-white/10 p-4 rounded-2xl shadow-2xl backdrop-blur-md">
        {/* Machine Name in White */}
        <p className="text-white font-black uppercase tracking-[0.2em] text-[10px] mb-2 border-b border-white/5 pb-2">
          {label}
        </p>
        {/* Current Load in Blue */}
        <p className="flex items-center gap-2 text-blue-500 font-bold text-xs">
          <Zap size={12} fill="#3b82f6" />
          <span className="uppercase tracking-widest">Load:</span>
          <span className="text-sm font-black text-blue-400">{payload[0].value} W</span>
        </p>
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const [machines, setMachines] = useState([]);
  const [peakTab, setPeakTab] = useState('24h');
  const [peakInfo, setPeakInfo] = useState({ time: 'Analyzing...', value: 0 });
  const [stats, setStats] = useState({ totalPower: 0, activeCount: 0, monthlyEst: 0 });

  useEffect(() => {
    const q = query(collection(db, "machines"), orderBy("name", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const machineList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMachines(machineList);
      
      const total = machineList.reduce((acc, m) => acc + (m.last_reading || 0), 0);
      const active = machineList.filter(m => m.status === 'Active').length;
      const cost = machineList.reduce((acc, m) => acc + (m.total_cost || 0), 0);
      
      setStats({
        totalPower: total.toFixed(2),
        activeCount: active,
        monthlyEst: cost.toFixed(2)
      });
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const calculatePeak = async () => {
      const now = new Date();
      let startTime = new Date();
      if (peakTab === '24h') startTime.setHours(now.getHours() - 24);
      else if (peakTab === '7d') startTime.setDate(now.getDate() - 7);
      else if (peakTab === '1m') startTime.setMonth(now.getMonth() - 1);

      const q = query(
        collection(db, "sensor_data"),
        where("timestamp", ">=", startTime),
        orderBy("timestamp", "desc")
      );

      const snap = await getDocs(q);
      if (snap.empty) return;

      const records = snap.docs.map(d => d.data());
      const topRecord = records.reduce((prev, current) => (prev.power > current.power) ? prev : current);
      
      let label = "";
      const date = topRecord.timestamp.toDate();
      if (peakTab === '24h') label = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      else if (peakTab === '7d') label = date.toLocaleDateString([], { weekday: 'long' });
      else label = date.toLocaleDateString([], { month: 'short', day: 'numeric' });

      setPeakInfo({ time: label, value: Math.round(topRecord.power), machine: topRecord.machine_id });
    };
    calculatePeak();
  }, [peakTab, machines]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      
      {/* KPI GRID */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-[#1e293b]/40 border border-white/5 p-6 rounded-[2rem] backdrop-blur-xl">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Load</p>
          <h2 className="text-3xl font-black text-white mt-1">{stats.totalPower}<span className="text-blue-500 text-lg ml-1">W</span></h2>
        </div>
        <div className="bg-[#1e293b]/40 border border-white/5 p-6 rounded-[2rem] backdrop-blur-xl">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Units</p>
          <h2 className="text-3xl font-black text-emerald-400 mt-1">{stats.activeCount}<span className="text-slate-600 text-sm ml-2">/ {machines.length}</span></h2>
        </div>
        <div className="bg-[#1e293b]/40 border border-white/5 p-6 rounded-[2rem] backdrop-blur-xl">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Accrued Cost</p>
          <h2 className="text-3xl font-black text-white mt-1">₹{stats.monthlyEst}</h2>
        </div>
        <div className="bg-blue-600 p-6 rounded-[2rem] shadow-xl">
          <p className="text-[10px] font-black text-blue-100 uppercase tracking-widest">Efficiency</p>
          <h2 className="text-3xl font-black text-white mt-1">94.2%</h2>
        </div>
      </div>

      {/* OVERALL ENERGY BAR CHART */}
      <div className="bg-[#1e293b]/40 border border-white/5 p-8 rounded-[2.5rem] backdrop-blur-xl">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h3 className="text-xl font-black text-white uppercase tracking-tighter">Asset Load Distribution</h3>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Real-time Comparative Analysis</p>
          </div>
          <div className="bg-blue-500/10 px-4 py-2 rounded-2xl border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase animate-pulse">
            Live Feed
          </div>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={machines}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
              <XAxis dataKey="name" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} dy={10} />
              <YAxis stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
              
              {/* --- INTEGRATED CUSTOM TOOLTIP --- */}
              <Tooltip 
                content={<CustomTooltip />} 
                cursor={{fill: '#ffffff05'}}
              />

              <Bar dataKey="last_reading" radius={[10, 10, 0, 0]} barSize={40}>
                {machines.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.status === 'Active' ? '#3b82f6' : '#1e293b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* PEAK USAGE INTELLIGENCE */}
      <div className="bg-[#1e293b]/40 border border-white/5 p-8 rounded-[2.5rem] backdrop-blur-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 relative z-10">
          <div>
            <h3 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
               <Target className="text-blue-500"/> Peak Usage Timing
            </h3>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Historical High-Point Detection</p>
          </div>

          <div className="flex gap-2 bg-[#0f172a] p-1.5 rounded-2xl border border-white/10">
            {['24h', '7d', '1m'].map((tab) => (
              <button
                key={tab}
                onClick={() => setPeakTab(tab)}
                className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  peakTab === tab ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-white'
                }`}
              >
                {tab === '24h' ? '24 Hours' : tab === '7d' ? '7 Days' : '1 Month'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
          <div className="bg-white/5 p-6 rounded-3xl border border-white/5 flex items-center gap-5">
             <div className="bg-blue-500/10 p-4 rounded-2xl text-blue-500"><TrendingUp size={28}/></div>
             <div>
               <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Highest Consumption</p>
               <h4 className="text-2xl font-black text-white tracking-tighter">{peakInfo.value}W</h4>
             </div>
          </div>
          <div className="bg-white/5 p-6 rounded-3xl border border-white/5 flex items-center gap-5">
             <div className="bg-emerald-500/10 p-4 rounded-2xl text-emerald-500"><Clock size={28}/></div>
             <div>
               <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Peak Time</p>
               <h4 className="text-2xl font-black text-white tracking-tighter uppercase">{peakInfo.time}</h4>
             </div>
          </div>
          <div className="bg-white/5 p-6 rounded-3xl border border-white/5 flex items-center gap-5">
             <div className="bg-purple-500/10 p-4 rounded-2xl text-purple-500"><Cpu size={28}/></div>
             <div>
               <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Top Asset</p>
               <h4 className="text-2xl font-black text-white tracking-tighter uppercase">{peakInfo.machine || 'N/A'}</h4>
             </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;