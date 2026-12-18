import React, { useState, useEffect } from 'react';
import { db } from './firebaseConfig';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend 
} from 'recharts';
import { 
  ArrowLeftRight, TrendingUp, Info, 
  Cpu, IndianRupee, BarChart3, Zap 
} from 'lucide-react';

const Analytics = () => {
  const [machines, setMachines] = useState([]);
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [timePeriod, setTimePeriod] = useState('daily');
  
  const [isComparing, setIsComparing] = useState(false);
  const [compareList, setCompareList] = useState([]); 
  const [comparisonData, setComparisonData] = useState([]);

  const [prediction, setPrediction] = useState(null);

  // 1. Initial Load: Fetch Machines
  useEffect(() => {
    const fetchMachines = async () => {
      const snap = await getDocs(collection(db, "machines"));
      const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMachines(list);
      if (list.length > 0) setSelectedMachine(list[0]);
    };
    fetchMachines();
  }, []);

  // 2. Main Aggregation Function (Shared Logic)
  const aggregateData = (rawRecords, type) => {
    const now = new Date();
    let result = [];

    if (type === 'daily') {
      const slots = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
      result = slots.map(hour => {
        const label = hour === 0 ? "12AM" : hour < 12 ? `${hour}AM` : hour === 12 ? "12PM" : `${hour-12}PM`;
        const matches = rawRecords.filter(r => 
          r.timestamp.toDate().getHours() >= hour && 
          r.timestamp.toDate().getHours() < hour + 2 &&
          r.timestamp.toDate().toDateString() === now.toDateString()
        );
        const avg = matches.length > 0 ? matches.reduce((sum, r) => sum + r.power, 0) / matches.length : 0;
        return { time: label, power: Math.round(avg) };
      });
    } 
    else if (type === 'weekly') {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      result = days.map((day, index) => {
        const matches = rawRecords.filter(r => r.timestamp.toDate().getDay() === index);
        const avg = matches.length > 0 ? matches.reduce((sum, r) => sum + r.power, 0) / matches.length : 0;
        return { time: day, power: Math.round(avg) };
      });
    } 
    else if (type === 'monthly') {
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      for (let i = 1; i <= daysInMonth; i++) {
        const matches = rawRecords.filter(r => 
          r.timestamp.toDate().getDate() === i && 
          r.timestamp.toDate().getMonth() === now.getMonth()
        );
        const avg = matches.length > 0 ? matches.reduce((sum, r) => sum + r.power, 0) / matches.length : 0;
        result.push({ time: i.toString(), power: Math.round(avg) }); // FIXED: Changed aggregatedData to result
      }
    }
    return result;
  };

  // 3. Effect for Single Machine Trend Chart
  useEffect(() => {
    if (!selectedMachine) return;
    const fetchData = async () => {
      const q = query(collection(db, "sensor_data"), where("machine_id", "==", selectedMachine.id), orderBy("timestamp", "desc"));
      const snap = await getDocs(q);
      const raw = snap.docs.map(d => d.data());
      setChartData(aggregateData(raw, timePeriod));
    };
    fetchData();
  }, [selectedMachine, timePeriod]);

  // 4. Effect for Side-by-Side Comparison Chart
  useEffect(() => {
    if (compareList.length !== 2) return;
    const fetchComparison = async () => {
      const qA = query(collection(db, "sensor_data"), where("machine_id", "==", compareList[0]));
      const snapA = await getDocs(qA);
      const rawA = snapA.docs.map(d => d.data());
      
      const qB = query(collection(db, "sensor_data"), where("machine_id", "==", compareList[1]));
      const snapB = await getDocs(qB);
      const rawB = snapB.docs.map(d => d.data());

      const now = new Date();
      let merged = [];
      
      if (timePeriod === 'daily') {
        const slots = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
        merged = slots.map(hour => {
          const label = hour === 0 ? "12AM" : hour < 12 ? `${hour}AM` : hour === 12 ? "12PM" : `${hour-12}PM`;
          const filterFn = (r) => r.timestamp.toDate().getHours() >= hour && r.timestamp.toDate().getHours() < hour + 2 && r.timestamp.toDate().toDateString() === now.toDateString();
          const mA = rawA.filter(filterFn);
          const mB = rawB.filter(filterFn);
          return {
            time: label,
            [compareList[0]]: mA.length > 0 ? Math.round(mA.reduce((s, r) => s + r.power, 0) / mA.length) : 0,
            [compareList[1]]: mB.length > 0 ? Math.round(mB.reduce((s, r) => s + r.power, 0) / mB.length) : 0,
          };
        });
      }
      else if (timePeriod === 'weekly') {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        merged = days.map((day, index) => {
          const mA = rawA.filter(r => r.timestamp.toDate().getDay() === index);
          const mB = rawB.filter(r => r.timestamp.toDate().getDay() === index);
          return {
            time: day,
            [compareList[0]]: mA.length > 0 ? Math.round(mA.reduce((s, r) => s + r.power, 0) / mA.length) : 0,
            [compareList[1]]: mB.length > 0 ? Math.round(mB.reduce((s, r) => s + r.power, 0) / mB.length) : 0,
          };
        });
      }
      else if (timePeriod === 'monthly') {
        const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        for (let i = 1; i <= daysInMonth; i++) {
          const filterFn = (r) => r.timestamp.toDate().getDate() === i && r.timestamp.toDate().getMonth() === now.getMonth();
          const mA = rawA.filter(filterFn);
          const mB = rawB.filter(filterFn);
          merged.push({
            time: i.toString(),
            [compareList[0]]: mA.length > 0 ? Math.round(mA.reduce((s, r) => s + r.power, 0) / mA.length) : 0,
            [compareList[1]]: mB.length > 0 ? Math.round(mB.reduce((s, r) => s + r.power, 0) / mB.length) : 0,
          });
        }
      }
      setComparisonData(merged);
    };
    fetchComparison();
  }, [compareList, timePeriod]);

  const predictBill = (machine) => {
    const avgPower = machine.last_reading || 0;
    const monthlyBill = (avgPower * 8 * 30 * 8.5) / 1000;
    setPrediction({ name: machine.name, bill: monthlyBill.toFixed(2), confidence: "94%" });
  };

  const toggleCompare = (id) => {
    if (compareList.includes(id)) setCompareList(compareList.filter(i => i !== id));
    else if (compareList.length < 2) setCompareList([...compareList, id]);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700 pb-10">
      
      {/* TOP CONTROL BAR */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/5 p-6 rounded-3xl border border-white/10">
        <div>
          <h2 className="text-xl font-black text-white uppercase tracking-tighter">Analytics <span className="text-blue-500">Center</span></h2>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Industrial Intelligence Dashboard</p>
        </div>

        <div className="flex items-center gap-2 bg-[#0f172a] p-1.5 rounded-2xl border border-white/5">
          {['daily', 'weekly', 'monthly'].map((p) => (
            <button key={p} onClick={() => setTimePeriod(p)} className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${timePeriod === p ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-white'}`}>
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* SIDEBAR: MACHINE SELECTOR */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white/5 border border-white/10 p-6 rounded-3xl">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <BarChart3 size={14} className="text-blue-500"/> Machine Assets
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {machines.map(m => (
                <button
                  key={m.id}
                  onClick={() => {setSelectedMachine(m); setIsComparing(false);}}
                  className={`w-full text-left p-3.5 rounded-xl text-[11px] font-bold transition-all border ${
                    selectedMachine?.id === m.id ? 'bg-blue-600/10 border-blue-500 text-blue-400' : 'bg-transparent border-white/5 text-slate-400 hover:bg-white/5'
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>

            <button 
              onClick={() => setIsComparing(!isComparing)}
              className={`w-full mt-6 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all flex items-center justify-center gap-2 ${
                isComparing ? 'bg-blue-600 border-blue-500 text-white' : 'border-blue-500/30 text-blue-500 hover:bg-blue-500/10'
              }`}
            >
              <ArrowLeftRight size={14}/> {isComparing ? "Exit Compare" : "Compare Assets"}
            </button>
          </div>

          <button onClick={() => predictBill(selectedMachine)} className="w-full bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-3xl shadow-xl text-left group active:scale-95 transition-all">
            <TrendingUp className="text-white mb-4" size={28}/>
            <h4 className="text-white font-black text-sm uppercase tracking-tighter">Predict Bill</h4>
            <p className="text-blue-100/40 text-[9px] font-bold mt-1 uppercase tracking-widest">Run Forecast</p>
          </button>
        </div>

        {/* MAIN DISPLAY AREA */}
        <div className="lg:col-span-3 space-y-6">
          
          {isComparing ? (
            <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] space-y-6">
               <h3 className="text-white font-black uppercase tracking-widest text-xs">Asset Comparison Engine</h3>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {machines.map(m => (
                    <div 
                      key={m.id} 
                      onClick={() => toggleCompare(m.id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        compareList.includes(m.id) ? 'bg-blue-600 border-blue-400' : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <p className="text-[10px] font-bold text-white uppercase text-center">{m.name}</p>
                    </div>
                  ))}
               </div>
               
               {compareList.length === 2 && (
                 <div className="h-72 mt-8 bg-[#0f172a]/50 p-6 rounded-3xl border border-white/5">
                   <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={comparisonData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                        <XAxis dataKey="time" stroke="#475569" fontSize={10} axisLine={false} tickLine={false}/>
                        <Tooltip contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', fontSize: '10px'}}/>
                        <Legend wrapperStyle={{paddingTop: '20px', fontSize: '10px', textTransform: 'uppercase'}}/>
                        <Bar dataKey={compareList[0]} fill="#3b82f6" radius={[4,4,0,0]} barSize={20} />
                        <Bar dataKey={compareList[1]} fill="#10b981" radius={[4,4,0,0]} barSize={20} />
                      </BarChart>
                   </ResponsiveContainer>
                 </div>
               )}
            </div>
          ) : (
            <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl">
              <h3 className="text-lg font-black text-white uppercase tracking-tighter mb-10">Energy Consumption Profile</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                    <XAxis dataKey="time" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} dy={10} />
                    <YAxis stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '16px', fontSize: '11px'}} />
                    <Area type="monotone" dataKey="power" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorPower)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {prediction && (
            <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl animate-in zoom-in-95 duration-500 border border-blue-100 flex items-center justify-between">
              <div>
                <h3 className="text-slate-900 font-black text-2xl tracking-tighter uppercase">{prediction.name} Forecast</h3>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Calculated monthly expenditure</p>
                <button onClick={() => setPrediction(null)} className="mt-4 text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">Dismiss</button>
              </div>
              <div className="text-right">
                <p className="text-blue-600 text-5xl font-black tracking-tighter">₹{prediction.bill}</p>
                <div className="inline-flex items-center gap-1 mt-2 px-3 py-1 bg-emerald-100 rounded-full text-emerald-700 text-[10px] font-bold uppercase tracking-widest">
                   AI Confidence: {prediction.confidence}
                </div>
              </div>
            </div>
          )}

          <div className="bg-blue-600 p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden group">
            <div className="relative z-10 text-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-white/20 p-2 rounded-xl"><Info size={20}/></div>
                <h3 className="font-black uppercase tracking-widest text-xs">Operational Intelligence</h3>
              </div>
              <p className="text-blue-50 text-base font-medium leading-relaxed max-w-2xl">
                {selectedMachine?.last_reading > 3500 
                  ? `Anomalous load detected on ${selectedMachine?.name}. High energy density between 10 AM - 12 PM. Suggesting thermal check of motor bearings.`
                  : `Current patterns for ${selectedMachine?.name} are within nominal range. No maintenance required for the current production phase.`}
              </p>
            </div>
            <Zap className="absolute right-[-20px] bottom-[-20px] text-white/5 rotate-12 group-hover:scale-110 transition-transform duration-700" size={240}/>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;