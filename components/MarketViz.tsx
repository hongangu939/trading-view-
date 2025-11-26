import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const generateData = () => {
  const data = [];
  let price = 42000;
  for (let i = 0; i < 50; i++) {
    const move = Math.random() * 1000 - 450;
    price += move;
    data.push({
      time: `${i}:00`,
      price: Math.floor(price),
      ma: Math.floor(price - (Math.random() * 200)),
    });
  }
  return data;
};

const MarketViz: React.FC = () => {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    setData(generateData());
    const interval = setInterval(() => {
      setData((prev) => {
        const newData = [...prev.slice(1)];
        const lastPrice = prev[prev.length - 1].price;
        const move = Math.random() * 500 - 200;
        const newPrice = lastPrice + move;
        newData.push({
          time: `${parseInt(prev[prev.length - 1].time) + 1}:00`,
          price: Math.floor(newPrice),
          ma: Math.floor(newPrice - 100)
        });
        return newData;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-64 bg-slate-900/50 rounded-xl border border-slate-700/50 overflow-hidden relative">
      <div className="absolute top-4 left-4 z-10">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-xs font-mono text-green-400">MARKET SIMULATION // BTCUSDT.P</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis dataKey="time" hide />
          <YAxis domain={['auto', 'auto']} hide />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }}
            itemStyle={{ color: '#94a3b8' }}
            labelStyle={{ display: 'none' }}
          />
          <Area type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorPrice)" />
          <Area type="monotone" dataKey="ma" stroke="#f59e0b" strokeWidth={1} strokeDasharray="5 5" fill="none" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MarketViz;