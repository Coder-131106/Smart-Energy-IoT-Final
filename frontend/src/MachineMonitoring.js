import React from 'react';

const MachineMonitoring = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div className="bg-white/5 border border-white/10 p-6 rounded-3xl">
      <h3 className="text-lg font-bold text-blue-400 mb-4">CNC Machine 01</h3>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between"><span>Voltage:</span><span className="text-white">234V</span></div>
        <div className="flex justify-between"><span>Current:</span><span className="text-white">12.5A</span></div>
        <div className="flex justify-between"><span>Power:</span><span className="text-white">2.9kW</span></div>
      </div>
      <div className="mt-4 bg-green-500/20 text-green-400 p-2 text-center rounded-lg text-xs font-bold">RUNNING</div>
    </div>
  </div>
);

export default MachineMonitoring;