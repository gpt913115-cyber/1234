import React from 'react';
import { 
  ArrowLeftRight, 
  Search, 
  Plus, 
  RotateCcw,
  Package,
  User,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export function Resi() {
  const resi: any[] = []; // Clean start

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight italic serif">Resi & RMA</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-mono leading-none">Gestione garanzie e ritorni merce difettosa</p>
        </div>
        <button className="flex items-center gap-2 bg-rose-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-rose-100 dark:shadow-none hover:scale-105 transition-all">
          <Plus className="w-4 h-4" />
          Nuova Pratica RMA
        </button>
      </div>

      <div className="bg-bg-card border border-border-theme rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-bg-input border-b border-border-theme">
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">ID RMA</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Data</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Cliente</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Prodotto</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Problema</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-right">Stato</th>
              </tr>
            </thead>
            <tbody>
              {resi.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-32 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-16 h-16 bg-bg-input rounded-full flex items-center justify-center text-slate-300">
                        <RotateCcw className="w-8 h-8" />
                      </div>
                      <p className="text-sm text-slate-400 font-medium uppercase tracking-widest">Nessun reso in coda</p>
                    </div>
                  </td>
                </tr>
              ) : (
                resi.map((reso, i) => (
                  <tr key={i} className="border-b border-border-theme hover:bg-bg-input/50 transition-colors h-16">
                    <td className="px-6 py-4 font-mono text-xs font-bold">#{reso.id}</td>
                    <td className="px-6 py-4 text-xs">{reso.date}</td>
                    <td className="px-6 py-4 text-xs font-bold uppercase">{reso.client}</td>
                    <td className="px-6 py-4 text-xs">{reso.product}</td>
                    <td className="px-6 py-4 text-xs italic text-slate-500">{reso.reason}</td>
                    <td className="px-6 py-4 text-right">
                       <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-[10px] font-black uppercase tracking-tighter">
                         In Verifica
                       </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
