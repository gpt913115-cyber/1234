import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Search, 
  Plus, 
  X, 
  Trash2, 
  Edit, 
  Check,
  Truck,
  ClipboardList,
  Calendar,
  User,
  Euro
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { db } from '../lib/db';
import { ConfirmModal } from '../components/ConfirmModal';
import { generatePdf } from '../lib/pdf';
import { useLocation } from 'react-router-dom';

export function Billing() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'invoices' | 'ddt' | 'quotes'>('invoices');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [documents, setDocuments] = useState(() => db.load('billing_docs', []));
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModalKey, setDeleteModalKey] = useState<string | null>(null);
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    number: '',
    date: new Date().toISOString().split('T')[0],
    client: '',
    total: '',
    status: 'emesso'
  });

  useEffect(() => {
    if (location.state?.autoOpen) {
      setFormData(prev => ({
        ...prev,
        client: location.state.client || '',
        date: new Date().toISOString().split('T')[0]
      }));
      setIsModalOpen(true);
    }
  }, [location.state]);

  useEffect(() => {
    db.save('billing_docs', documents);
  }, [documents]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredDocs = documents.filter(d => 
    d.type === activeTab && 
    (d.client.toLowerCase().includes(searchQuery.toLowerCase()) || d.number.includes(searchQuery))
  );

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.number.trim()) newErrors.number = 'Il numero documento è obbligatorio';
    if (!formData.client.trim()) newErrors.client = 'Il cliente è obbligatorio';
    if (activeTab !== 'ddt' && !formData.total) newErrors.total = 'Il totale è obbligatorio';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    if (currentEditId) {
      setDocuments(prev => prev.map(d => d.id === currentEditId ? {
        ...d,
        ...formData,
        total: parseFloat(formData.total) || 0
      } : d));
    } else {
      const newDoc = {
        id: Math.random().toString(36).substr(2, 9),
        type: activeTab,
        ...formData,
        total: parseFloat(formData.total) || 0
      };
      setDocuments(prev => [newDoc, ...prev]);

      // SYNC WITH AGENDA
      const agenda = db.load('agenda', []);
      const updatedAgenda = agenda.map((event: any) => {
        // If event matches client and is related to billing/ddt
        const matchesClient = event.client.toLowerCase() === formData.client.toLowerCase();
        const matchesType = (activeTab === 'invoices' && event.type === 'Fatturazione') || 
                          (activeTab === 'ddt' && event.type === 'Consegna');
        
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
    setFormData({ number: '', date: new Date().toISOString().split('T')[0], client: '', total: '', status: 'emesso' });
    setErrors({});
  };

  const handleEdit = (doc: any) => {
    setCurrentEditId(doc.id);
    setFormData({
      number: doc.number,
      date: doc.date,
      client: doc.client,
      total: doc.total.toString(),
      status: doc.status
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
    setDeleteModalKey(null);
  };

  const handleExportPdf = (doc: any) => {
    const columns = ['Descrizione', 'Dettaglio'];
    const data = [
      ['Tipo Documento', doc.type.toUpperCase()],
      ['Numero', doc.number],
      ['Data', doc.date],
      ['Cliente', doc.client],
      ['Stato', doc.status.toUpperCase()]
    ];
    if (doc.type !== 'ddt') {
      data.push(['Totale', `€ ${doc.total.toFixed(2)}`]);
    }
    const filename = `${doc.type}_${doc.number}`.toLowerCase();
    generatePdf(`${doc.type.toUpperCase()} #${doc.number}`, columns, data, filename);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight italic serif">Fatturazione & Documenti</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-mono leading-none">Gestione ciclo attivo e passivo</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:scale-105 transition-all"
        >
          <Plus className="w-4 h-4" />
          Nuovo Documento
        </button>
      </div>

      <div className="flex bg-white dark:bg-slate-900 p-1 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm w-fit">
        {[
          { id: 'invoices', label: 'Fatture', icon: FileText },
          { id: 'ddt', label: 'DDT Consegna', icon: Truck },
          { id: 'quotes', label: 'Preventivi', icon: ClipboardList },
        ].map((tab) => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold transition-all",
              activeTab === tab.id 
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100 dark:shadow-none" 
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="relative group max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cerca numero documento o cliente..." 
          className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-sm"
        />
      </div>

      {filteredDocs.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-20 flex flex-col items-center text-center space-y-6 shadow-sm">
           <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300">
             <FileText className="w-10 h-10" />
           </div>
           <div className="space-y-2 max-w-sm">
             <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 italic serif">
               Nessun Documento Emesso
             </h3>
             <p className="text-sm text-slate-500 leading-relaxed font-medium">
               Inizia a generare {activeTab === 'invoices' ? 'fatture' : activeTab === 'ddt' ? 'documenti di trasporto' : 'preventivi'} per i tuoi clienti.
             </p>
           </div>
           <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all"
          >
             Crea {activeTab === 'invoices' ? 'Fattura' : activeTab === 'ddt' ? 'DDT' : 'Preventivo'}
           </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Documento</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cliente</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stato</th>
                {activeTab !== 'ddt' && <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Totale</th>}
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Azioni</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocs.map((doc) => (
                <tr key={doc.id} className="border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">#{doc.number}</span>
                      <span className="text-[10px] text-slate-500 font-mono italic">{doc.date}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">{doc.client}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[9px] font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">
                      {doc.status}
                    </span>
                  </td>
                  {activeTab !== 'ddt' && (
                    <td className="px-6 py-4 text-right font-mono font-bold text-sm text-slate-900 dark:text-slate-100">
                      € {doc.total.toFixed(2)}
                    </td>
                  )}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-3">
                      <button onClick={() => handleEdit(doc)} title="Modifica" className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-indigo-600 transition-all flex items-center gap-1">
                        <Edit className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">Modifica</span>
                      </button>
                      <button onClick={() => handleExportPdf(doc)} title="Esporta PDF" className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-emerald-600 transition-all flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">PDF</span>
                      </button>
                      <button onClick={() => setDeleteModalKey(doc.id)} title="Elimina" className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg text-slate-400 hover:text-rose-600 transition-all flex items-center gap-1">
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
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
              <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                    <FileText className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 italic serif">
                    {currentEditId ? 'Modifica Documento' : `Nuova ${activeTab === 'invoices' ? 'Fattura' : activeTab === 'ddt' ? 'DDT' : 'Preventivo'}`}
                  </h2>
                </div>
                <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
              </div>

              <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Numero Documento</label>
                    <input type="text" value={formData.number} onChange={(e) => setFormData(p => ({ ...p, number: e.target.value }))} placeholder="Es: FATT-2024-001" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-mono" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Data</label>
                    <input type="date" value={formData.date} onChange={(e) => setFormData(p => ({ ...p, date: e.target.value }))} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all" />
                  </div>
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Cliente</label>
                    <input type="text" value={formData.client} onChange={(e) => setFormData(p => ({ ...p, client: e.target.value }))} placeholder="Nome azienda o privato..." className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all" />
                  </div>
                  {activeTab !== 'ddt' && (
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Totale Documento (€)</label>
                      <input type="number" value={formData.total} onChange={(e) => setFormData(p => ({ ...p, total: e.target.value }))} placeholder="0.00" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-mono" />
                    </div>
                  )}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Stato</label>
                    <select value={formData.status} onChange={(e) => setFormData(p => ({ ...p, status: e.target.value }))} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all">
                      <option value="emesso">Emesso</option>
                      <option value="pagato">Pagato</option>
                      <option value="annullato">Annullato</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50/30 dark:bg-slate-950/30">
                <button onClick={() => setIsModalOpen(false)} disabled={isSaving} className="px-6 py-2.5 text-xs font-bold text-slate-500 uppercase tracking-widest">Annulla</button>
                <button onClick={handleSave} disabled={isSaving} className="bg-indigo-600 text-white px-8 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all flex items-center gap-2">
                  {isSaving ? 'Salvataggio...' : 'Salva Documento'}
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
        title="Elimina Documento"
        message="Stai eliminando questo documento dal registro. Questa operazione è definitiva. Vuoi procedere?"
      />
    </div>
  );
}
