import React, { useEffect, useState } from 'react';
import { db } from './firebaseConfig';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { AlertTriangle, Info, ZapOff, Clock } from 'lucide-react';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "alerts"), orderBy("time", "desc"), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAlerts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white mb-6">System Anomaly Log</h2>
      {alerts.length === 0 && <p className="text-slate-500 italic">Scanning system... No anomalies detected.</p>}
      
      <div className="grid gap-4">
        {alerts.map((alert) => (
          <div key={alert.id} className={`p-5 rounded-2xl border flex items-start gap-4 transition-all ${
            alert.type === 'Critical' ? 'bg-red-500/10 border-red-500/20' : 'bg-yellow-500/10 border-yellow-500/20'
          }`}>
            <div className={`p-2 rounded-lg ${alert.type === 'Critical' ? 'bg-red-500 text-white' : 'bg-yellow-500 text-black'}`}>
              {alert.type === 'Critical' ? <ZapOff size={20} /> : <AlertTriangle size={20} />}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <h4 className={`font-bold ${alert.type === 'Critical' ? 'text-red-400' : 'text-yellow-400'}`}>
                  {alert.title}
                </h4>
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest flex items-center gap-1">
                  <Clock size={12}/> {alert.time?.toDate().toLocaleTimeString()}
                </span>
              </div>
              <p className="text-slate-300 text-sm mt-1">{alert.message}</p>
              <div className="mt-3 flex gap-2">
                <span className="text-[10px] bg-white/5 px-2 py-1 rounded border border-white/10 text-slate-400">Machine ID: {alert.machine_id}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Alerts;