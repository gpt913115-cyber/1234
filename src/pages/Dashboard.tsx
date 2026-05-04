import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Package, 
  Users, 
  Truck,
  ShoppingCart,
  Activity,
  FileText,
  CreditCard,
  BarChart3,
  Calendar,
  Settings as SettingsIcon,
  Box,
  AlertTriangle,
  TrendingUp,
  Plus,
  ArrowRight,
  Clock,
  RotateCcw,
  CheckCircle2,
  Euro,
  StickyNote,
  Trash2,
  Home
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { db } from '../lib/db';
import { ConfirmModal } from '../components/ConfirmModal';

export function Dashboard() {
  const navigate = useNavigate();
  // Data State
  const [stats, setStats] = useState({
    clients: 0,
    suppliers: 0,
    lowStock: [] as any[],
    monthlyIncome: 0,
    pendingOrders: 0,
    recentRMA: [] as any[]
  });

  const [notes, setNotes] = useState(() => db.load('quick_notes', ''));
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      db.save('quick_notes', notes);
    }, 500);
    return () => clearTimeout(timeout);
  }, [notes]);

  useEffect(() => {
    const clients = db.load('clients', []);
    const suppliers = db.load('suppliers', []);
    const products = db.load('products', []);
    const payments = db.load('payments', []);
    const orders = db.load('orders', []);
    const resi = db.load('resi', []);

    // Monthly Income Calculation
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const monthlyTotal = payments
      .filter((p: any) => {
        const pDate = new Date(p.date);
        return pDate.getMonth() === currentMonth && pDate.getFullYear() === currentYear && p.type === 'income';
      })
      .reduce((acc: number, curr: any) => acc + curr.amount, 0);

    setStats({
      clients: clients.length,
      suppliers: suppliers.length,
      lowStock: products.filter((p: any) => p.stock <= p.min),
      monthlyIncome: monthlyTotal,
      pendingOrders: orders.filter((o: any) => o.status === 'in attesa').length,
      recentRMA: resi.slice(0, 3)
    });
  }, []);

  const navGrid = [
    { icon: HomeIcon, label: 'Start', path: '/', color: 'bg-indigo-50 text-indigo-600' },
    { icon: Users, label: 'Clienti', path: '/clienti', color: 'bg-blue-50 text-blue-600' },
    { icon: Truck, label: 'Fornitori', path: '/fornitori', color: 'bg-orange-50 text-orange-600' },
    { icon: Box, label: 'Prodotti', path: '/prodotti', color: 'bg-amber-50 text-amber-600' },
    { icon: Package, label: 'Magazzino', path: '/magazzino', color: 'bg-emerald-50 text-emerald-600' },
    { icon: ShoppingCart, label: 'Ordini', path: '/ordini', color: 'bg-violet-50 text-violet-600' },
    { icon: Activity, label: 'Movimenti', path: '/movimenti', color: 'bg-rose-50 text-rose-600' },
    { icon: FileText, label: 'Fatture', path: '/fatturazione', color: 'bg-sky-50 text-sky-600' },
    { icon: CreditCard, label: 'Pagamenti', path: '/pagamenti', color: 'bg-cyan-50 text-cyan-600' },
    { icon: BarChart3, label: 'Report', path: '/report', color: 'bg-teal-50 text-teal-600' },
    { icon: Calendar, label: 'Agenda', path: '/agenda', color: 'bg-pink-50 text-pink-600' },
    { icon: SettingsIcon, label: 'Setup', path: '/settings', color: 'bg-slate-50 text-slate-600' },
  ];

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight italic serif">Dashboard Operativa</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-mono leading-none">Riepilogo real-time attività Ink & Print</p>
        </div>
      </div>

      {/* Main Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        
        {/* Widget 1: Sotto Scorta (🚨 ALERT) */}
        <div className="lg:col-span-2 xl:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100 italic serif leading-tight">Sotto Scorta</h3>
                <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Alert Magazzino</p>
              </div>
            </div>
            <Link to="/magazzino" className="text-rose-600 hover:scale-110 transition-transform">
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
          
          <div className="space-y-2 flex-1">
            {stats.lowStock.length === 0 ? (
              <div className="h-full flex items-center justify-center py-6 text-center">
                <p className="text-xs text-slate-400 font-medium">✅ Scorte a livelli ottimali</p>
              </div>
            ) : (
              stats.lowStock.slice(0, 4).map((p, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-rose-50/30 dark:bg-rose-950/20 border border-rose-100/50 dark:border-rose-900/30 rounded-2xl">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate max-w-[200px]">{p.name}</span>
                    <span className="text-[10px] font-mono text-rose-600">{p.oem}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-rose-600">{p.stock} <span className="text-[10px] opacity-70">PZ</span></span>
                    <p className="text-[8px] text-rose-400 uppercase font-black uppercase">Min: {p.min}</p>
                  </div>
                </div>
              ))
            )}
            {stats.lowStock.length > 4 && (
              <p className="text-[10px] text-center text-slate-400 italic">E altri {stats.lowStock.length - 4} prodotti sotto soglia...</p>
            )}
          </div>
        </div>

        {/* Widget 2: Situazione Incassi */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 rounded-xl flex items-center justify-center">
              <Euro className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 italic serif leading-tight">Incassi</h3>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Mese di {new Intl.DateTimeFormat('it-IT', { month: 'long' }).format(new Date())}</p>
            </div>
          </div>
          <div className="text-center py-4">
             <p className="text-4xl font-mono font-black tracking-tighter text-emerald-600">
               € {stats.monthlyIncome.toFixed(2)}
             </p>
             <div className="flex items-center justify-center gap-1 mt-2 text-emerald-500">
               <TrendingUp className="w-3 h-3" />
               <span className="text-[10px] font-bold uppercase tracking-widest">Saldo Positivo</span>
             </div>
          </div>
          <Link to="/pagamenti" className="mt-4 w-full py-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-indigo-600 text-center transition-colors">
            Gestisci Flussi
          </Link>
        </div>

        {/* Widget 3: Anagrafica Rapida */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 italic serif leading-tight">CRM Rapido</h3>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Volume Database</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-center">
              <p className="text-lg font-mono font-bold text-slate-900 dark:text-white leading-none">{stats.clients}</p>
              <p className="text-[8px] text-slate-400 uppercase font-black uppercase mt-1">Clienti</p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-center">
              <p className="text-lg font-mono font-bold text-slate-900 dark:text-white leading-none">{stats.suppliers}</p>
              <p className="text-[8px] text-slate-400 uppercase font-black uppercase mt-1">Fornitori</p>
            </div>
          </div>
          <button 
            onClick={() => navigate('/clienti')}
            className="w-full py-3 bg-indigo-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-indigo-700 shadow-lg shadow-indigo-100 dark:shadow-none transition-all"
          >
            <Plus className="w-4 h-4" />
            Nuovo Cliente
          </button>
        </div>

        {/* Widget 4: Ordini da Evadere */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-violet-50 text-violet-600 dark:bg-violet-950/30 dark:text-violet-400 rounded-xl flex items-center justify-center">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 italic serif leading-tight">Logistica</h3>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Da preparare (GLS)</p>
            </div>
          </div>
          <div className="text-center py-4 relative">
             <p className="text-5xl font-mono font-black tracking-tighter text-slate-900 dark:text-white">
               {stats.pendingOrders}
             </p>
             <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mt-2">Pacchi in coda</p>
          </div>
          <Link to="/ordini" className="mt-4 w-full py-2 bg-violet-50 text-violet-600 dark:bg-violet-950/30 dark:text-violet-400 rounded-xl text-[10px] font-bold uppercase tracking-widest text-center hover:bg-violet-100 transition-all">
            Vai alle Spedizioni
          </Link>
        </div>

        {/* Widget 5: Ultimi Resi RMA */}
        <div className="lg:col-span-2 xl:col-span-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
             <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 rounded-xl flex items-center justify-center">
                 <RotateCcw className="w-5 h-5" />
               </div>
               <div>
                 <h3 className="font-bold text-slate-800 dark:text-slate-100 italic serif leading-tight">Resi & RMA Recenti</h3>
                 <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Monitoraggio Garanzie</p>
               </div>
             </div>
             <Link to="/resi" className="text-xs font-bold text-indigo-600 uppercase tracking-widest hover:underline">Vedi Tutti</Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {stats.recentRMA.length === 0 ? (
              <div className="md:col-span-3 py-8 text-center text-slate-400 italic text-xs">
                Nessuna pratica RMA attiva al momento.
              </div>
            ) : (
              stats.recentRMA.map((rma, i) => (
                <div key={i} className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl flex flex-col gap-2">
                   <div className="flex items-center justify-between">
                     <span className="text-[10px] font-mono font-bold text-slate-900 dark:text-white">#{rma.id}</span>
                     <span className={cn(
                       "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-tighter",
                       rma.status === 'chiuso' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                     )}>
                       {rma.status || 'In Verifica'}
                     </span>
                   </div>
                   <p className="text-xs font-bold truncate text-slate-700 dark:text-slate-200 uppercase">{rma.client}</p>
                   <p className="text-[10px] text-slate-500 truncate">{rma.product}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Widget 6: Notepad (Auto-save) */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 rounded-xl flex items-center justify-center">
                <StickyNote className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100 italic serif leading-tight">Note Rapide</h3>
                <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Auto-save attivo</p>
              </div>
            </div>
            <button 
              onClick={() => setIsClearModalOpen(true)}
              className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-xl transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Scrivi qui i tuoi appunti al volo... (es. chiamare tecnico, stock toner in arrivo)"
            className="w-full h-full min-h-[140px] bg-amber-50/20 dark:bg-amber-950/10 border border-amber-100/50 dark:border-amber-900/30 rounded-2xl p-4 text-sm text-slate-700 dark:text-slate-300 resize-none outline-none focus:ring-1 focus:ring-amber-400 font-medium placeholder:italic"
          />
          
          <div className="flex items-center justify-between px-1">
             <span className="text-[8px] text-slate-400 font-mono uppercase">Salvataggio...</span>
             <Link to="/agenda" className="text-[8px] font-bold text-indigo-600 uppercase hover:underline">Vedi Agenda</Link>
          </div>
        </div>
      </div>

      <ConfirmModal 
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        onConfirm={() => {
          setNotes('');
          db.save('quick_notes', '');
        }}
        title="Svuota Note"
        message="Sei sicuro di voler eliminare tutti gli appunti? Questa azione non può essere annullata."
        confirmLabel="Pulisci"
        variant="danger"
      />

      {/* Quick Access Grid (The original icons but smaller) */}
      <div className="space-y-3">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 ml-2 font-mono">Accesso Rapido Sezioni</h3>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-12 gap-2">
          {navGrid.map((item, i) => (
            <Link 
              key={i} 
              to={item.path}
              className="group flex flex-col items-center justify-center p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl hover:border-indigo-500 dark:hover:border-indigo-500 transition-all shadow-sm"
            >
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-1 transition-transform group-hover:scale-110", item.color)}>
                <item.icon className="w-4 h-4" />
              </div>
              <span className="text-[8px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white text-center">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function HomeIcon(props: any) {
  return <Home {...props} />;
}

