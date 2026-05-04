import React, { useState } from 'react';
import { 
  Package, 
  Search, 
  Plus, 
  X, 
  Truck, 
  ArrowRightLeft, 
  History,
  MapPin,
  Barcode,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export function Movements() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const movements: any[] = []; // Tabula Rasa

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight italic serif">Movimenti & Spedizioni</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-mono leading-none">Logistica di magazzino e tracking consegne</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:scale-105 transition-all"
        >
          <Plus className="w-4 h-4" />
          Nuovo Movimento
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'In Transito', val: '0', icon: Truck, color: 'text-amber-500' },
          { label: 'Carichi Oggi', val: '0', icon: Package, color: 'text-emerald-500' },
          { label: 'Rettifiche', val: '0', icon: AlertCircle, color: 'text-rose-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-bg-card border border-border-theme p-6 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className={cn("p-3 rounded-xl bg-bg-input", stat.color)}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <p className="text-xl font-bold text-text-main leading-tight">{stat.val}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-bg-card border border-border-theme rounded-2xl p-20 flex flex-col items-center text-center space-y-6 shadow-sm">
         <div className="w-20 h-20 bg-bg-input rounded-full flex items-center justify-center text-slate-300">
           <ArrowRightLeft className="w-10 h-10" />
         </div>
         <div className="space-y-2 max-w-sm">
           <h3 className="text-xl font-bold text-text-main italic serif">Storico Movimenti Vuoto</h3>
           <p className="text-sm text-slate-500 leading-relaxed font-medium">Registra uno spostamento tra magazzini, un'uscita merce per spedizione o una rettifica inventariale.</p>
         </div>
         <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all"
        >
           Crea Primo Movimento
         </button>
      </div>

      {/* New Movement Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" 
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-xl bg-bg-card rounded-3xl shadow-2xl overflow-hidden border border-border-theme"
            >
              <div className="p-6 border-b border-border-theme flex items-center justify-between bg-bg-input">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                    <ArrowRightLeft className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-text-main italic serif">Registra Movimentazione</h2>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Aggiornamento Logistico Inventario</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-bg-input rounded-xl text-slate-400 dark:text-slate-500 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <button className="flex flex-col items-center gap-2 p-4 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 rounded-2xl text-indigo-600">
                    <Package className="w-6 h-6" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Carico Merce</span>
                  </button>
                  <button className="flex flex-col items-center gap-2 p-4 bg-bg-input border border-border-theme rounded-2xl text-slate-400 hover:text-indigo-600 transition-all">
                    <Truck className="w-6 h-6" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Scarico / Spediz.</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Prodotto</label>
                  <div className="relative">
                    <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select className="w-full bg-bg-input border border-border-theme rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all appearance-none text-text-main">
                      <option>Seleziona prodotto...</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Quantità</label>
                    <input type="number" placeholder="0" className="w-full bg-bg-input border border-border-theme rounded-xl px-4 py-2.5 text-sm font-mono outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-text-main" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Destinazione / Rack</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input type="text" placeholder="Es: Corsia A, Scaffale 3" className="w-full bg-bg-input border border-border-theme rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-text-main" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-border-theme flex items-center justify-end gap-3 bg-bg-input/50">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors uppercase tracking-widest"
                >
                  Annulla
                </button>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="bg-indigo-600 text-white px-8 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all active:scale-95"
                >
                  Salva Movimento
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
