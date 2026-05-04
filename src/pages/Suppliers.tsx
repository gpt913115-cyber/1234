import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  Search, 
  Plus,
  X,
  Building2,
  Mail,
  Phone,
  Globe,
  Tag,
  Edit,
  Trash2,
  FileText,
  Check,
  MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { db } from '../lib/db';
import { ConfirmModal } from '../components/ConfirmModal';
import { generatePdf } from '../lib/pdf';

export function Suppliers() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [suppliers, setSuppliers] = useState(() => db.load('suppliers', []));
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModalKey, setDeleteModalKey] = useState<string | null>(null);
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);

  useEffect(() => {
    db.save('suppliers', suppliers);
  }, [suppliers]);

  const [formData, setFormData] = useState({
    name: '',
    vat: '',
    mail: '',
    phone: '',
    website: '',
    leadTime: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.mail.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'La Ragione Sociale è obbligatoria';
    if (!formData.mail.trim()) newErrors.mail = 'L\'Email è obbligatoria';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    if (currentEditId) {
      setSuppliers(prev => prev.map(s => s.id === currentEditId ? {
        ...s,
        ...formData
      } : s));
    } else {
      const newSupplier = {
        id: Math.random().toString(36).substr(2, 9),
        ...formData
      };
      setSuppliers(prev => [newSupplier, ...prev]);
    }

    setIsSaving(false);
    setIsModalOpen(false);
    setCurrentEditId(null);
    setFormData({ name: '', vat: '', mail: '', phone: '', website: '', leadTime: '' });
    setErrors({});
  };

  const handleEdit = (supplier: any) => {
    setCurrentEditId(supplier.id);
    setFormData({
      name: supplier.name,
      vat: supplier.vat,
      mail: supplier.mail,
      phone: supplier.phone,
      website: supplier.website,
      leadTime: supplier.leadTime
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setSuppliers(prev => prev.filter(s => s.id !== id));
    setDeleteModalKey(null);
  };

  const handleExportPdf = (supplier: any) => {
    const columns = ['Campo', 'Valore'];
    const data = [
      ['Ragione Sociale', supplier.name],
      ['P.IVA', supplier.vat],
      ['Email', supplier.mail],
      ['Telefono', supplier.phone],
      ['Sito Web', supplier.website],
      ['Lead Time', supplier.leadTime]
    ];
    generatePdf(`Scheda Fornitore: ${supplier.name}`, columns, data, `fornitore_${supplier.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight italic serif">Gestione Fornitori</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-mono leading-none">Ordini d'acquisto e monitoraggio logistico</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:scale-105 transition-all"
        >
          <Plus className="w-4 h-4" />
          Nuovo Fornitore
        </button>
      </div>

      <div className="relative group max-w-xl">
        <Search className={cn(
          "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400",
          searchQuery && "text-indigo-600"
        )} />
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cerca fornitore o contatto..." 
          className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-sm"
        />
      </div>

      {filteredSuppliers.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-20 flex flex-col items-center text-center space-y-6">
           <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300">
             <Truck className="w-10 h-10" />
           </div>
           <div className="space-y-2 max-w-sm">
             <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 italic serif">Lista Fornitori Vuota</h3>
             <p className="text-sm text-slate-500 leading-relaxed font-medium">Registra i tuoi partner commerciali per gestire ordini di acquisto e carichi merce.</p>
           </div>
           <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all"
          >
             Aggiungi il Primo Fornitore
           </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Fornitore</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Contatti</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Lead Time</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Azioni</th>
              </tr>
            </thead>
            <tbody>
              {filteredSuppliers.map((supplier) => (
                <tr key={supplier.id} className="border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{supplier.name}</span>
                      <span className="text-[10px] text-slate-500 font-mono uppercase">{supplier.vat}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-[10px] font-medium text-slate-600 dark:text-slate-400">
                        <Mail className="w-3 h-3 text-indigo-400" />
                        {supplier.mail}
                      </div>
                      {supplier.phone && (
                        <div className="flex items-center gap-2 text-[10px] font-medium text-slate-600 dark:text-slate-400">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {supplier.phone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-tight">{supplier.leadTime || 'N/D'}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-3">
                      <button 
                        onClick={() => handleEdit(supplier)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-indigo-600 transition-all flex items-center gap-1"
                      >
                        <Edit className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">Modifica</span>
                      </button>
                      <button 
                        onClick={() => handleExportPdf(supplier)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-emerald-600 transition-all flex items-center gap-1"
                      >
                        <FileText className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">PDF</span>
                      </button>
                      <button 
                        onClick={() => setDeleteModalKey(supplier.id)}
                        className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg text-slate-400 hover:text-rose-600 transition-all flex items-center gap-1"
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

      {/* Modal */}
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
              className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800"
            >
              <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 italic serif">
                      {currentEditId ? 'Modifica Fornitore' : 'Anagrafica Nuovo Fornitore'}
                    </h2>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Inizializzazione Partner Logistico</p>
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
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <Building2 className="w-4 h-4" />
                    <h3 className="text-xs font-bold uppercase tracking-widest">Dati Fornitore</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Ragione Sociale</label>
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
                        placeholder="Nome fornitore..." 
                        className={cn(
                          "w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 transition-all",
                          errors.name ? "border-rose-500 focus:ring-rose-500" : "border-slate-100 dark:border-slate-800 focus:ring-indigo-500"
                        )}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Partita IVA</label>
                      <input 
                        type="text" 
                        value={formData.vat}
                        onChange={(e) => setFormData(p => ({ ...p, vat: e.target.value }))}
                        placeholder="IT00000000000" 
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-mono" 
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <Mail className="w-4 h-4" />
                    <h3 className="text-xs font-bold uppercase tracking-widest">Contatti & Supporto</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email Ordini</label>
                      <input 
                        type="email" 
                        value={formData.mail}
                        onChange={(e) => setFormData(p => ({ ...p, mail: e.target.value }))}
                        placeholder="ordini@fornitore.it" 
                        className={cn(
                          "w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 transition-all",
                          errors.mail ? "border-rose-500 focus:ring-rose-500" : "border-slate-100 dark:border-slate-800 focus:ring-indigo-500"
                        )}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Telefono referente</label>
                      <input 
                        type="text" 
                        value={formData.phone}
                        onChange={(e) => setFormData(p => ({ ...p, phone: e.target.value }))}
                        placeholder="+39 000 0000000" 
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all" 
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <Tag className="w-4 h-4" />
                    <h3 className="text-xs font-bold uppercase tracking-widest">Dettagli Logistici</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5 md:col-span-2">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Sito Web / Portale B2B</label>
                       <div className="relative">
                         <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                         <input 
                           type="text" 
                           value={formData.website}
                           onChange={(e) => setFormData(p => ({ ...p, website: e.target.value }))}
                           placeholder="https://..." 
                           className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all" 
                         />
                       </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Tempi di Consegna Medi</label>
                      <input 
                        type="text" 
                        value={formData.leadTime}
                        onChange={(e) => setFormData(p => ({ ...p, leadTime: e.target.value }))}
                        placeholder="Es: 24/48 ore" 
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all" 
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50/30 dark:bg-slate-950/30">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors uppercase tracking-widest disabled:opacity-50"
                >
                  Annulla
                </button>
                <button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className="bg-indigo-600 text-white px-8 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all flex items-center gap-2"
                >
                  {isSaving ? 'Salvataggio...' : 'Salva Fornitore'}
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
        title="Elimina Fornitore"
        message="Stai eliminando questo fornitore dal database. Questa azione non cancellerà gli ordini passati, ma il fornitore non sarà più selezionabile per nuovi acquisti. Vuoi procedere?"
      />
    </div>
  );
}
