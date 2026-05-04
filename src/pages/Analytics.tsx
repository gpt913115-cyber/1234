import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Package, 
  Users, 
  ArrowRight,
  ChevronRight,
  Target,
  Zap
} from 'lucide-react';
import { cn } from '../lib/utils';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { db } from '../lib/db';

export function Analytics() {
  const [stats, setStats] = useState({
    revenue: 0,
    margin: 0,
    inventoryValue: 0,
    activeClients: 0,
    topProducts: [] as any[],
    chartData: [] as any[]
  });

  useEffect(() => {
    const products = db.load('products', []);
    const payments = db.load('payments', []);
    const clients = db.load('clients', []);

    // Revenue calculation
    const revenue = payments
      .filter((p: any) => p.type === 'income')
      .reduce((acc: number, curr: any) => acc + curr.amount, 0);

    // Inventory Value (simplified)
    const inventoryValue = products.reduce((acc: number, curr: any) => acc + (curr.stock * (curr.price || 0)), 0);

    // Placeholder chart data if empty
    const months = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu'];
    const dynamicChartData = months.map(m => ({ name: m, vendite: 0, margin: 0 }));

    setStats({
      revenue,
      margin: revenue * 0.3, // Estimated margin if no actual margin data
      inventoryValue,
      activeClients: clients.length,
      topProducts: [],
      chartData: dynamicChartData
    });
  }, []);

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight italic serif">Report & Statistiche</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm font-mono leading-none">Analisi delle performance e trend di magazzino</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Fatturato Totale', val: `€ ${stats.revenue.toLocaleString()}`, delta: '0%', icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
          { label: 'Margine Operativo', val: `€ ${stats.margin.toLocaleString()}`, delta: '0%', icon: Target, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-950/30' },
          { label: 'Valore Magazzino', val: `€ ${stats.inventoryValue.toLocaleString()}`, delta: '0%', icon: Package, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
          { label: 'Clienti Attivi', val: stats.activeClients.toString(), delta: '0', icon: Users, color: 'text-rose-600', bg: 'bg-rose-50 dark:bg-rose-950/30' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-2 rounded-xl", stat.bg, stat.color)}>
                <stat.icon className="w-5 h-5" />
              </div>
              <span className={cn("text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-100 text-slate-500")}>
                {stat.delta}
              </span>
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white serif italic">{stat.val}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 italic serif">Andamento Vendite</h3>
              <p className="text-[10px] text-slate-500 font-mono scroll-mt-20">CONFRONTO FATTURATO VS MARGINE (6 MESI)</p>
            </div>
          </div>
          <div className="h-72 w-full">
            {stats.revenue === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-300 italic text-sm">
                Nessun dato di vendita disponibile per il grafico.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.chartData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    labelStyle={{ fontWeight: 800, color: '#1e293b', marginBottom: '4px' }}
                  />
                  <Area type="monotone" dataKey="vendite" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex flex-col">
          <div className="mb-6">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 italic serif">Top Prodotti</h3>
            <p className="text-[10px] text-slate-500 font-mono">PER QUANTITÀ VENDUTA</p>
          </div>
          
          <div className="space-y-4 flex-1">
            {stats.topProducts.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-300 italic text-xs text-center px-4">
                Inizia a vendere per vedere la classifica dei prodotti.
              </div>
            ) : (
              stats.topProducts.map((prod: any, i: number) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{prod.label}</span>
                    <span className="text-[10px] font-mono text-slate-400">{prod.val}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-600 rounded-full transition-all" style={{ width: `${prod.percent}%` }} />
                  </div>
                </div>
              ))
            )}
          </div>

          <button className="mt-8 group flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-indigo-600 transition-colors">
            Vedi Tutti i Report
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
