import React, { useState } from 'react';
import { 
  FileText, FileDown, Calendar, 
  Table as TableIcon, FileType, CheckCircle,
  Clock, Archive, Download, Zap
} from 'lucide-react';

const Reports = () => {
  const [timeframe, setTimeframe] = useState('daily');
  const [format, setFormat] = useState('csv');
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/generate_report/${timeframe}/${format}`);
      if (!response.ok) throw new Error("No data available");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Industrial_Report_${timeframe}.${format === 'excel' ? 'xlsx' : format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert("Error generating report: Ensure backend is running and data exists.");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-4xl">
      
      {/* HEADER CARD */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-900 p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Audit Engine</h2>
          <p className="text-blue-100/60 font-bold text-xs uppercase tracking-[0.2em] mt-2">Generate Regulatory Compliance Reports</p>
        </div>
        <Archive className="absolute right-[-20px] bottom-[-20px] text-white/5" size={200} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* 1. TIMEFRAME SELECTION */}
        <div className="bg-[#1e293b]/40 border border-white/5 p-8 rounded-[2rem] backdrop-blur-xl">
          <h3 className="text-white font-black text-xs uppercase tracking-widest mb-6 flex items-center gap-2">
            <Calendar size={16} className="text-blue-500"/> Select Span
          </h3>
          <div className="space-y-3">
            {[
              { id: 'daily', label: 'Daily Log', desc: 'Last 24 hours of operation' },
              { id: 'weekly', label: 'Weekly Summary', desc: 'Previous 7 days aggregate' },
              { id: 'monthly', label: 'Monthly Audit', desc: 'Full 30-day historical data' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTimeframe(t.id)}
                className={`w-full p-4 rounded-2xl border transition-all text-left flex items-center justify-between ${
                  timeframe === t.id ? 'bg-blue-600 border-blue-400 text-white' : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                }`}
              >
                <div>
                  <p className="font-bold text-sm">{t.label}</p>
                  <p className={`text-[9px] uppercase font-bold ${timeframe === t.id ? 'text-blue-200' : 'text-slate-600'}`}>{t.desc}</p>
                </div>
                {timeframe === t.id && <CheckCircle size={18} />}
              </button>
            ))}
          </div>
        </div>

        {/* 2. FORMAT SELECTION */}
        <div className="bg-[#1e293b]/40 border border-white/5 p-8 rounded-[2rem] backdrop-blur-xl">
          <h3 className="text-white font-black text-xs uppercase tracking-widest mb-6 flex items-center gap-2">
            <FileType size={16} className="text-blue-500"/> Export Format
          </h3>
          <div className="grid grid-cols-1 gap-3">
            {[
              { id: 'csv', label: 'CSV Spreadsheet', icon: <FileText /> },
              { id: 'excel', label: 'Excel (XLSX)', icon: <TableIcon /> },
              { id: 'pdf', label: 'PDF Document', icon: <Archive /> }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFormat(f.id)}
                className={`p-4 rounded-2xl border transition-all flex items-center gap-4 ${
                  format === f.id ? 'bg-blue-600 border-blue-400 text-white' : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                }`}
              >
                <div className={`${format === f.id ? 'text-white' : 'text-blue-500'}`}>{f.icon}</div>
                <span className="font-bold text-sm">{f.label}</span>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* GENERATE BUTTON */}
      <div className="flex flex-col items-center pt-6">
        <button
          onClick={handleDownload}
          disabled={loading}
          className="group relative bg-blue-600 hover:bg-blue-500 text-white px-12 py-5 rounded-2xl font-black uppercase text-sm tracking-[0.2em] shadow-2xl shadow-blue-600/30 transition-all active:scale-95 disabled:opacity-50"
        >
          <div className="flex items-center gap-3">
            {loading ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" /> : <Download size={20}/>}
            {loading ? 'Processing...' : 'Generate & Download'}
          </div>
        </button>
        <p className="mt-4 text-[10px] text-slate-600 font-bold uppercase tracking-widest">
           Unified Machine Data • Timestamp Encrypted
        </p>
      </div>

    </div>
  );
};

export default Reports;