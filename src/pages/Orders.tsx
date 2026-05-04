import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Search, 
  Plus, 
  X, 
  User, 
  Truck, 
  Package, 
  Calendar,
  ChevronRight,
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  Trash2,
  Edit,
  Clock,
  Check,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { ConfirmModal } from '../components/ConfirmModal';
import { db } from '../lib/db';
import { generatePdf } from '../lib/pdf';
import { useLocation } from 'react-router-dom';

export function Orders() {
  const location = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [orderType, setOrderType] = useState<'sale' | 'purchase'>('sale');
  const [orders, setOrders] = useState(() => db.load('orders', []));
  const [searchQuery, setSearchQuery] = useState('');
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    client: '',
    status: 'in attesa',
    total: ''
  });

  useEffect(() => {
    if (location.state?.client) {
      setFormData(prev => ({
        ...prev,
        client: location.state.client,
        status: 'in attesa'
      }));
      setIsModalOpen(true);
    }
  }, [location.state]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [deleteModalKey, setDeleteModalKey] = useState<string | null>(null);

  // Persistence Sync
  useEffect(() => {
    db.save('orders', orders);
  }, [orders]);

  const filteredOrders = orders.filter(o => 
    o.type === orderType && 
    (o.client.toLowerCase().includes(searchQuery.toLowerCase()) || o.id.includes(searchQuery))
  );

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.client.trim()) newErrors.client = 'Il cliente/fornitore è obbligatorio';
    if (!formData.total) newErrors.total = 'Il totale è obbligatorio';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    if (currentEditId) {
      setOrders(prev => prev.map(o => o.id === currentEditId ? {
        ...o,
        client: formData.client,
        total: parseFloat(formData.total),
        status: formData.status
      } : o));
    } else {
      const newOrder = {
        id: (Math.floor(Math.random() * 9000) + 1000).toString(),
        date: new Date().toISOString().split('T')[0],
        client: formData.client,
        total: parseFloat(formData.total),
        status: formData.status,
        type: orderType
      };
      setOrders(prev => [newOrder, ...prev]);

      // SYNC WITH AGENDA
      const agenda = db.load('agenda', []);
      const updatedAgenda = agenda.map((event: any) => {
        // If event matches client and is related to delivery (Consegna)
        const matchesClient = event.client.toLowerCase() === formData.client.toLowerCase();
        const matchesType = (orderType === 'sale' && event.type === 'Consegna');
        
        if (matchesClient && matchesType && !event.completed) {
          return { ...event, completed: true };
        }
        return event;
      });
      db.save('agenda', updatedAgenda);
    }

    setIsSaving(false);
    setIsModalOpen(false);
    setCurrentEditId(null);
    setFormData({ client: '', status: 'in attesa', total: '' });
    setErrors({});
  };

  const handleEdit = (order: any) => {
    setCurrentEditId(order.id);
    setFormData({
      client: order.client,
      status: order.status,
      total: order.total.toString()
    });
    setOrderType(order.type);
    setIsModalOpen(true);
  };

  const handleExportOrderPdf = (order: any) => {
    const columns = ['Descrizione', 'Valore'];
    const data = [
      ['Numero Ordine', `#${order.id}`],
      ['Data', order.date],
      [order.type === 'sale' ? 'Cliente' : 'Fornitore', order.client],
      ['Stato', order.status.toUpperCase()],
      ['Totale Documento', `€ ${order.total.toFixed(2)}`]
    ];
    const title = order.type === 'sale' ? 'Ordine di Vendita' : 'Ordine di Acquisto';
    generatePdf(`${title} #${order.id}`, columns, data, `ordine_${order.id}`);
  };

  const handleDelete = (id: string) => {
    setOrders(prev => prev.filter(o => o.id !== id));
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight italic serif">Gestione Ordini</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-mono leading-none">Flusso vendite e approvvigionamento</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:scale-105 transition-all"
        >
          <Plus className="w-4 h-4" />
          Nuovo Ordine
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative group flex-1">
          <Search className={cn(
            "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-colors",
            searchQuery && "text-indigo-600"
          )} />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cerca numero ordine o cliente..." 
            className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-sm"
          />
        </div>
        
        <div className="flex bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <button 
            onClick={() => setOrderType('sale')}
            className={cn(
              "px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
              orderType === 'sale' ? "bg-indigo-600 text-white shadow-md" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <ArrowUpRight className="w-3 h-3" />
            Vendite
          </button>
          <button 
            onClick={() => setOrderType('purchase')}
            className={cn(
              "px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
              orderType === 'purchase' ? "bg-indigo-600 text-white shadow-md" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <ArrowDownLeft className="w-3 h-3" />
            Acquisti
          </button>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-20 flex flex-col items-center text-center space-y-6 shadow-sm">
           <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300">
             <ShoppingCart className="w-10 h-10" />
           </div>
           <div className="space-y-2 max-w-sm">
             <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 italic serif">
               Nessun Ordine di {orderType === 'sale' ? 'Vendita' : 'Acquisto'}
             </h3>
             <p className="text-sm text-slate-500 leading-relaxed font-medium">
               Collega {orderType === 'sale' ? 'i clienti ai prodotti' : 'i fornitori al magazzino'} creando il tuo primo documento d'ordine.
             </p>
           </div>
           <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all"
          >
             Crea Nuovo Ordine
           </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID / Data</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{orderType === 'sale' ? 'Cliente' : 'Fornitore'}</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stato</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Totale</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Azioni</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">#{order.id}</span>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                        <Clock className="w-3 h-3" />
                        {order.date}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{order.client}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest",
                      order.status === 'spedito' || order.status === 'ricevuto'
                        ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400"
                        : "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400"
                    )}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold font-mono text-slate-900 dark:text-slate-100">
                      € {order.total.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-3">
                      <button 
                        onClick={() => handleEdit(order)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-indigo-600 transition-all flex items-center gap-1"
                        title="Modifica"
                      >
                        <Edit className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">Modifica</span>
                      </button>
                      <button 
                        onClick={() => handleExportOrderPdf(order)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-emerald-600 transition-all flex items-center gap-1"
                        title="PDF"
                      >
                        <FileText className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">PDF</span>
                      </button>
                      <button 
                        onClick={() => setDeleteModalKey(order.id)}
                        className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg text-slate-400 hover:text-rose-600 transition-all flex items-center gap-1"
                        title="Elimina"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">Elimina</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* New Order Modal */}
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
              className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800"
            >
              <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 italic serif">
                      {currentEditId ? `Modifica Ordine #${currentEditId}` : `Nuovo Ordine ${orderType === 'sale' ? 'Vendita' : 'Acquisto'}`}
                    </h2>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Workflow Documentale Operativo</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-400 dark:text-slate-500 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{orderType === 'sale' ? 'Nome Cliente' : 'Nome Fornitore'}</label>
                    <div className="relative">
                      <User className={cn("absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400", errors.client && "text-rose-500")} />
                      <input 
                        type="text"
                        value={formData.client}
                        onChange={(e) => setFormData(prev => ({ ...prev, client: e.target.value }))}
                        placeholder={orderType === 'sale' ? "Es: Grafiche Lombarde" : "Es: Fornitore Global"}
                        className={cn(
                          "w-full bg-slate-50 dark:bg-slate-800 border rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-1 transition-all",
                          errors.client ? "border-rose-500 focus:ring-rose-500" : "border-slate-100 dark:border-slate-800 focus:ring-indigo-500"
                        )}
                      />
                    </div>
                    {errors.client && <p className="text-[9px] text-rose-500 font-bold uppercase tracking-tight ml-1">{errors.client}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Importo Totale (€)</label>
                    <div className="relative">
                      <Plus className={cn("absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400", errors.total && "text-rose-500")} />
                      <input 
                        type="number"
                        value={formData.total}
                        onChange={(e) => setFormData(prev => ({ ...prev, total: e.target.value }))}
                        placeholder="0.00"
                        className={cn(
                          "w-full bg-slate-50 dark:bg-slate-800 border rounded-xl py-2.5 pl-10 pr-4 text-sm font-mono outline-none focus:ring-1 transition-all",
                          errors.total ? "border-rose-500 focus:ring-rose-500" : "border-slate-100 dark:border-slate-800 focus:ring-indigo-500"
                        )}
                      />
                    </div>
                    {errors.total && <p className="text-[9px] text-rose-500 font-bold uppercase tracking-tight ml-1">{errors.total}</p>}
                  </div>
                </div>

                {/* Status Selection */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Stato Ordine</label>
                  <select 
                    value={formData.status}
                    onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all appearance-none"
                  >
                    <option value="in attesa">In Attesa</option>
                    <option value={orderType === 'sale' ? "spedito" : "ricevuto"}>{orderType === 'sale' ? "Spedito" : "Ricevuto"}</option>
                  </select>
                </div>

                <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex justify-between text-xs font-medium text-slate-500">
                    <span>Imponibile</span>
                    <span className="font-mono">€ {(parseFloat(formData.total || '0') / 1.22).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-medium text-slate-500">
                    <span>IVA (22%)</span>
                    <span className="font-mono">€ {(parseFloat(formData.total || '0') * 0.22 / 1.22).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-800 serif italic text-right">
                    <span>Totale Ordine</span>
                    <span>€ {parseFloat(formData.total || '0').toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50/30 dark:bg-slate-950/30">
                <button 
                  onClick={() => {
                    setIsModalOpen(false);
                    setCurrentEditId(null);
                    setFormData({ client: '', status: 'in attesa', total: '' });
                  }}
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors uppercase tracking-widest disabled:opacity-50"
                >
                  Annulla
                </button>
                <button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className={cn(
                    "bg-indigo-600 text-white px-8 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 dark:shadow-none transition-all flex items-center gap-2",
                    isSaving && "opacity-70 cursor-not-allowed"
                  )}
                >
                  {isSaving ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Commit in corso...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Conferma & Salva
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirm Deletion */}
      <ConfirmModal 
        isOpen={deleteModalKey !== null}
        onClose={() => setDeleteModalKey(null)}
        onConfirm={() => deleteModalKey && handleDelete(deleteModalKey)}
        title="Annulla Ordine"
        message="Attenzione Denise: stai per eliminare definitivamente questo ordine. Se l'ordine è già stato spedito o fatturato, l'eliminazione potrebbe causare discrepanze nello storico contabile. Vuoi procedere?"
      />
    </div>
  );
}
