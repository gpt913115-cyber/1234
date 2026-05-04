import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Search,
  Plus,
  X,
  TrendingUp,
  TrendingDown,
  Calendar,
  FileText,
  Euro,
  Edit,
  Trash2,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { db } from '../lib/db';
import { ConfirmModal } from '../components/ConfirmModal';
import { generatePdf } from '../lib/pdf';

export function Payments() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [payments, setPayments] = useState(() => db.load('payments', []));
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModalKey, setDeleteModalKey] = useState<string | null>(null);
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);

  useEffect(() => {
    db.save('payments', payments);
  }, [payments]);

  const [formData, setFormData] = useState({
    type: 'income' as 'income' | 'expense',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Pagamento Fattura Cliente',
    notes: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredPayments = payments.filter(p => 
    p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.notes.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalIncome = payments.filter(p => p.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = payments.filter(p => p.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
  const balance = totalIncome - totalExpense;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.amount) newErrors.amount = 'L\'importo è obbligatorio';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    const paymentData = {
      ...formData,
      amount: parseFloat(formData.amount)
    };

    if (currentEditId) {
      setPayments(prev => prev.map(p => p.id === currentEditId ? { ...p, ...paymentData } : p));
    } else {
      const newPayment = {
        id: Math.random().toString(36).substr(2, 9),
        ...paymentData
      };
      setPayments(prev => [newPayment, ...prev]);
    }

    setIsSaving(false);
    setIsModalOpen(false);
    setCurrentEditId(null);
    setFormData({ type: 'income', amount: '', date: new Date().toISOString().split('T')[0], category: 'Pagamento Fattura Cliente', notes: '' });
    setErrors({});
  };

  const handleEdit = (payment: any) => {
    setCurrentEditId(payment.id);
    setFormData({
      type: payment.type,
      amount: payment.amount.toString(),
      date: payment.date,
      category: payment.category,
      notes: payment.notes
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setPayments(prev => prev.filter(p => p.id !== id));
    setDeleteModalKey(null);
  };

  const handleExportPdf = (payment: any) => {
    const columns = ['Campo', 'Valore'];
    const data = [
      ['Tipo', payment.type === 'income' ? 'ENTRATA' : 'USCITA'],
      ['Importo', `€ ${payment.amount.toFixed(2)}`],
      ['Data', payment.date],
      ['Categoria', payment.category],
      ['Note', payment.notes || 'N/D']
    ];
    generatePdf(`Ricevuta Pagamento: ${payment.id}`, columns, data, `pagamento_${payment.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight italic serif">Scadenziario & Pagamenti</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-mono leading-none">Controllo flussi di cassa e fatture in scadenza</p>
        </div>
        <div className="flex items-center gap-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-2 rounded-2xl shadow-sm">
           <div className="px-4 text-center md:text-left">
             <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest leading-none mb-1">Saldo Attuale</p>
             <p className={cn("text-lg font-mono font-bold leading-none", balance >= 0 ? "text-emerald-600" : "text-rose-600")}>
               € {balance.toFixed(2)}
             </p>
           </div>
           <div className="w-px h-8 bg-slate-100 dark:bg-slate-800"></div>
           <div className="px-4 text-center md:text-left">
             <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest leading-none mb-1">Entrate Totali</p>
             <p className="text-lg font-mono font-bold text-slate-900 dark:text-white leading-none">€ {totalIncome.toFixed(2)}</p>
           </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-4">
        <div className="relative group flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cerca per categoria o note..." 
            className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-sm"
          />
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:scale-105 transition-all"
        >
          <Plus className="w-4 h-4" />
          Nuovo Movimento
        </button>
      </div>

      {filteredPayments.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-20 flex flex-col items-center text-center space-y-6">
           <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300">
             <CreditCard className="w-10 h-10" />
           </div>
           <div className="space-y-2 max-w-sm">
             <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 italic serif">Nessun Pagamento</h3>
             <p className="text-sm text-slate-500 leading-relaxed font-medium">Traccia entrate e uscite per monitorare la salute finanziaria della tua attività.</p>
           </div>
           <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all"
          >
             Registra Pagamento Manuale
           </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Data / Tipo</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Categoria / Note</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Importo</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Azioni</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className="border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center",
                        payment.type === 'income' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                      )}>
                        {payment.type === 'income' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{payment.date}</span>
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-tighter">{payment.type === 'income' ? 'Entrata' : 'Uscita'}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{payment.category}</span>
                      <span className="text-[10px] text-slate-500 italic">{payment.notes}</span>
                    </div>
                  </td>
                  <td className={cn(
                    "px-6 py-4 text-right font-mono font-bold text-sm",
                    payment.type === 'income' ? "text-emerald-600" : "text-rose-600"
                  )}>
                    {payment.type === 'income' ? '+' : '-'} € {payment.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-3">
                      <button onClick={() => handleEdit(payment)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-indigo-600 transition-all flex items-center gap-1">
                        <Edit className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">Modifica</span>
                      </button>
                      <button onClick={() => handleExportPdf(payment)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-emerald-600 transition-all flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">PDF</span>
                      </button>
                      <button onClick={() => setDeleteModalKey(payment.id)} className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg text-slate-400 hover:text-rose-600 transition-all flex items-center gap-1">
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

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
              <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 italic serif">
                  {currentEditId ? 'Modifica Movimento' : 'Registra Nuovo Movimento'}
                </h2>
                <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
              </div>

              <div className="p-8 space-y-6">
                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                  <button 
                    onClick={() => setFormData(p => ({ ...p, type: 'income' }))}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all",
                      formData.type === 'income' ? "bg-white dark:bg-slate-700 text-emerald-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    <TrendingUp className="w-4 h-4" />
                    Entrata
                  </button>
                  <button 
                    onClick={() => setFormData(p => ({ ...p, type: 'expense' }))}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all",
                      formData.type === 'expense' ? "bg-white dark:bg-slate-700 text-rose-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    <TrendingDown className="w-4 h-4" />
                    Uscita
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Importo (€)</label>
                    <div className="relative">
                      <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input type="number" value={formData.amount} onChange={(e) => setFormData(p => ({ ...p, amount: e.target.value }))} placeholder="0,00" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm font-mono outline-none focus:ring-1 focus:ring-indigo-500 transition-all" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Data Valuta</label>
                    <input type="date" value={formData.date} onChange={(e) => setFormData(p => ({ ...p, date: e.target.value }))} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-mono" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Categoria / Causale</label>
                  <select value={formData.category} onChange={(e) => setFormData(p => ({ ...p, category: e.target.value }))} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all">
                    <option>Pagamento Fattura Cliente</option>
                    <option>Acquisto Merce Fornitore</option>
                    <option>Spese Fisse (Affitto, Luce...)</option>
                    <option>Rimborso Spese</option>
                    <option>Altro...</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Note / Riferimento</label>
                  <textarea value={formData.notes} onChange={(e) => setFormData(p => ({ ...p, notes: e.target.value }))} rows={2} placeholder="Note aggiuntive..." className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all resize-none" />
                </div>
              </div>

              <div className="p-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50/30 dark:bg-slate-950/30">
                <button onClick={() => setIsModalOpen(false)} disabled={isSaving} className="px-6 py-2.5 text-xs font-bold text-slate-500 uppercase tracking-widest">Annulla</button>
                <button onClick={handleSave} disabled={isSaving} className="bg-indigo-600 text-white px-8 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">
                  {isSaving ? 'Salvataggio...' : 'Conferma Movimento'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal 
        isOpen={deleteModalKey !== null}
        onClose={() => setDeleteModalKey(null)}
        onConfirm={() => deleteModalKey && handleDelete(deleteModalKey)}
        title="Elimina Movimento"
        message="Stai eliminando questo movimento contabile. Il saldo verrà ricalcolato immediatamente. Vuoi procedere?"
      />
    </div>
  );
}
