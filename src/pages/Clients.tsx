import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  UserPlus,
  X,
  Building2,
  Mail,
  Phone,
  MapPin,
  Printer,
  Trash2,
  Edit,
  ExternalLink,
  Check,
  User,
  FileText
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { ConfirmModal } from '../components/ConfirmModal';
import { db } from '../lib/db';
import { generatePdf } from '../lib/pdf';

export function Clients() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [clients, setClients] = useState(() => db.load('clients', []));
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModalKey, setDeleteModalKey] = useState<string | null>(null);
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);

  // Persistence Sync
  useEffect(() => {
    db.save('clients', clients);
  }, [clients]);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    city: '',
    mail: '',
    phones: '',
    machines: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.mail.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'La Ragione Sociale è obbligatoria';
    if (!formData.city.trim()) newErrors.city = 'La Città è obbligatoria';
    if (!formData.mail.trim()) newErrors.mail = 'L\'Email è obbligatoria';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setIsSaving(true);
    // Simulate secure commit to "database"
    await new Promise(resolve => setTimeout(resolve, 800));

    if (currentEditId) {
      setClients(prev => prev.map(c => c.id === currentEditId ? {
        ...c,
        name: formData.name,
        city: formData.city,
        mail: formData.mail,
        phones: [formData.phones],
        machines: formData.machines || 'Nessuna specifica'
      } : c));
    } else {
      const newClient = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name,
        city: formData.city,
        mail: formData.mail,
        phones: [formData.phones],
        machines: formData.machines || 'Nessuna specifica'
      };
      setClients(prev => [newClient, ...prev]);
    }

    setIsSaving(false);
    setIsModalOpen(false);
    setCurrentEditId(null);
    setFormData({ name: '', city: '', mail: '', phones: '', machines: '' });
    setErrors({});
  };

  const handleEdit = (client: any) => {
    setCurrentEditId(client.id);
    setFormData({
      name: client.name,
      city: client.city,
      mail: client.mail,
      phones: client.phones ? client.phones[0] : '',
      machines: client.machines || ''
    });
    setIsModalOpen(true);
  };

  const handleExportClientPdf = (client: any) => {
    const columns = ['Campo', 'Valore'];
    const data = [
      ['Ragione Sociale', client.name],
      ['Città', client.city],
      ['Email', client.mail],
      ['Telefono', client.phones ? client.phones.join(', ') : 'N/D'],
      ['Macchine', client.machines || 'N/D']
    ];
    generatePdf(`Scheda Cliente: ${client.name}`, columns, data, `cliente_${client.id}`);
  };

  const handleExportAllPdf = () => {
    const columns = ['Ragione Sociale', 'Città', 'Email', 'Macchine'];
    const data = filteredClients.map(c => [c.name, c.city, c.mail, c.machines]);
    generatePdf('Elenco Clienti', columns, data, 'elenco_clienti');
  };

  const handleDelete = (id: string) => {
    setClients(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className="space-y-6">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight italic serif">Database Clienti</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-mono leading-none">Gestione CRM, storico acquisti e fatturazione</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:scale-105 transition-all"
        >
          <UserPlus className="w-4 h-4" />
          Nuovo Cliente
        </button>
      </div>

      <div className="relative group max-w-xl">
        <Search className={cn(
          "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-colors",
          searchQuery && "text-indigo-600"
        )} />
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cerca per nome, P.IVA o email..." 
          className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-sm"
        />
      </div>

      {filteredClients.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-20 flex flex-col items-center text-center space-y-6 shadow-sm">
           <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300">
             <Users className="w-10 h-10" />
           </div>
           <div className="space-y-2 max-w-sm">
             <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 italic serif">Nessun Cliente</h3>
             <p className="text-sm text-slate-500 leading-relaxed font-medium">Inizia a costruire la tua rete vendita aggiungendo le anagrafiche dei tuoi clienti.</p>
           </div>
           <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all"
          >
             Aggiungi il Tuo Primo Cliente
           </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Azienda / Contatto</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Città</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Parco Macchine</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Azioni</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((client) => (
                <tr key={client.id} className="border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{client.name}</span>
                      <span className="text-[10px] text-slate-500">{client.mail}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       <MapPin className="w-3.5 h-3.5 text-slate-400" />
                       <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{client.city}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       <Printer className="w-3.5 h-3.5 text-indigo-400" />
                       <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">{client.machines}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-3">
                      <button 
                        onClick={() => handleEdit(client)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-indigo-600 transition-all flex items-center gap-1"
                        title="Modifica"
                      >
                        <Edit className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">Modifica</span>
                      </button>
                      <button 
                        onClick={() => handleExportClientPdf(client)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-emerald-600 transition-all flex items-center gap-1"
                        title="PDF"
                      >
                        <FileText className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">PDF</span>
                      </button>
                      <button 
                        onClick={() => setDeleteModalKey(client.id)}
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

      {/* New Client Modal */}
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
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 italic serif">
                      {currentEditId ? 'Modifica Anagrafica Cliente' : 'Anagrafica Nuovo Cliente'}
                    </h2>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">
                      {currentEditId ? `ID: ${currentEditId}` : 'Inizializzazione Database CRM'}
                    </p>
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
                {/* section: Anagrafica */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <Building2 className="w-4 h-4" />
                    <h3 className="text-xs font-bold uppercase tracking-widest">Dati Aziendali</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Ragione Sociale</label>
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Nome azienda o privato..." 
                        className={cn(
                          "w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 transition-all",
                          errors.name ? "border-rose-500 focus:ring-rose-500" : "border-slate-100 dark:border-slate-800 focus:ring-indigo-500"
                        )}
                      />
                      {errors.name && <p className="text-[9px] text-rose-500 font-bold uppercase tracking-tight ml-1">{errors.name}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Partita IVA / CF</label>
                      <input type="text" placeholder="IT00000000000" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-mono" />
                    </div>
                  </div>
                </div>

                {/* section: Contatti */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <Mail className="w-4 h-4" />
                    <h3 className="text-xs font-bold uppercase tracking-widest">Recapiti & Fatturazione</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email Principale</label>
                      <input 
                        type="email" 
                        value={formData.mail}
                        onChange={(e) => setFormData(prev => ({ ...prev, mail: e.target.value }))}
                        placeholder="cliente@email.it" 
                        className={cn(
                          "w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 transition-all",
                          errors.mail ? "border-rose-500 focus:ring-rose-500" : "border-slate-100 dark:border-slate-800 focus:ring-indigo-500"
                        )}
                      />
                      {errors.mail && <p className="text-[9px] text-rose-500 font-bold uppercase tracking-tight ml-1">{errors.mail}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Telefono</label>
                      <input 
                        type="text" 
                        value={formData.phones}
                        onChange={(e) => setFormData(prev => ({ ...prev, phones: e.target.value }))}
                        placeholder="+39 000 0000000" 
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all" 
                      />
                    </div>
                  </div>
                </div>

                {/* section: Logistica */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <MapPin className="w-4 h-4" />
                    <h3 className="text-xs font-bold uppercase tracking-widest">Logistica & Listini</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Profilo Listino Prezzi</label>
                      <select className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all appearance-none">
                        <option>Listino Standard (Privato)</option>
                        <option>Listino Office (+10% Sconto)</option>
                        <option>Listino Reseller (Wholesale)</option>
                        <option>Contratto Fixed (Prezzi Bloccati)</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Città</label>
                      <input 
                        type="text" 
                        value={formData.city}
                        onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                        placeholder="Es: Milano" 
                        className={cn(
                          "w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 transition-all",
                          errors.city ? "border-rose-500 focus:ring-rose-500" : "border-slate-100 dark:border-slate-800 focus:ring-indigo-500"
                        )}
                      />
                      {errors.city && <p className="text-[9px] text-rose-500 font-bold uppercase tracking-tight ml-1">{errors.city}</p>}
                    </div>
                  </div>
                </div>

                {/* section: Note Tecniche */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <Printer className="w-4 h-4" />
                    <h3 className="text-xs font-bold uppercase tracking-widest">Note Parco Macchine</h3>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Specifiche Stampanti</label>
                    <textarea 
                      rows={3}
                      value={formData.machines}
                      onChange={(e) => setFormData(prev => ({ ...prev, machines: e.target.value }))}
                      placeholder="Annota i modelli per suggerimenti di vendita mirati..." 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all resize-none"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50/30 dark:bg-slate-950/30">
                <button 
                  onClick={() => {
                    setIsModalOpen(false);
                    setCurrentEditId(null);
                    setFormData({ name: '', city: '', mail: '', phones: '', machines: '' });
                  }}
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors uppercase tracking-widest disabled:opacity-50"
                >
                  Annulla
                </button>
                <button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className={cn(
                    "bg-indigo-600 text-white px-8 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 dark:shadow-none transition-all flex items-center gap-2 disabled:opacity-70",
                    isSaving && "cursor-not-allowed"
                  )}
                >
                  {isSaving ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Salvataggio...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Salva Anagrafica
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
        title="Elimina Anagrafica Cliente"
        message="Attenzione Denise: stai per eliminare definitivamente questo cliente dal database. Questa operazione è irreversibile e non potrai più creare nuovi ordini per questo contatto. Vuoi procedere?"
      />
    </div>
  );
}
