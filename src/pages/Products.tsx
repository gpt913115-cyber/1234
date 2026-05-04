import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Package,
  Upload,
  Printer,
  ChevronRight,
  History,
  X,
  Tag,
  Hash,
  Layers,
  Euro,
  Trash2,
  Edit,
  AlertTriangle,
  Check,
  FileText
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { ConfirmModal } from '../components/ConfirmModal';
import { db } from '../lib/db';
import { generatePdf } from '../lib/pdf';

export function Products() {
  const [activeType, setActiveType] = useState<'all' | 'original' | 'compatible'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [products, setProducts] = useState(() => db.load('products', []));
  const [searchQuery, setSearchQuery] = useState('');
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);
  
  // Persistence Sync
  useEffect(() => {
    db.save('products', products);
  }, [products]);
  
  // Form State
  const [formData, setFormData] = useState({
    oem: '',
    name: '',
    type: 'original' as 'original' | 'compatible',
    price: '',
    stock: '',
    min: '',
    printers: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Deletion state
  const [deleteModalKey, setDeleteModalKey] = useState<string | null>(null);

  const filteredProducts = products.filter(p => {
    const matchesType = activeType === 'all' || p.type === activeType;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.oem.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.oem.trim()) newErrors.oem = 'Il codice OEM è obbligatorio';
    if (!formData.name.trim()) newErrors.name = 'Il nome è obbligatorio';
    if (!formData.price) newErrors.price = 'Il prezzo è obbligatorio';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    if (currentEditId) {
      setProducts(prev => prev.map(p => p.id === currentEditId ? {
        ...p,
        oem: formData.oem.toUpperCase(),
        name: formData.name,
        type: formData.type,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock) || 0,
        min: parseInt(formData.min) || 5,
        printers: formData.printers
      } : p));
    } else {
      const newProduct = {
        id: Math.random().toString(36).substr(2, 9),
        oem: formData.oem.toUpperCase(),
        name: formData.name,
        type: formData.type,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock) || 0,
        min: parseInt(formData.min) || 5,
        printers: formData.printers
      };
      setProducts(prev => [newProduct, ...prev]);
    }

    setIsSaving(false);
    setIsModalOpen(false);
    setCurrentEditId(null);
    setFormData({ oem: '', name: '', type: 'original', price: '', stock: '', min: '', printers: '' });
    setErrors({});
  };

  const handleEdit = (product: any) => {
    setCurrentEditId(product.id);
    setFormData({
      oem: product.oem,
      name: product.name,
      type: product.type,
      price: product.price.toString(),
      stock: product.stock.toString(),
      min: product.min.toString(),
      printers: product.printers
    });
    setIsModalOpen(true);
  };

  const handleExportProductPdf = (product: any) => {
    const columns = ['Specifiche', 'Dettaglio'];
    const data = [
      ['Codice OEM', product.oem],
      ['Descrizione', product.name],
      ['Tipologia', product.type.toUpperCase()],
      ['Prezzo Listino', `€ ${product.price.toFixed(2)}`],
      ['Giacenza Attuale', `${product.stock} pz`],
      ['Compatibilità', product.printers || 'N/D']
    ];
    generatePdf(`Scheda Tecnica Prodotto: ${product.oem}`, columns, data, `prodotto_${product.oem}`);
  };

  const handleDelete = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div className="space-y-6">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight italic serif">Catalogo Prodotti</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-mono leading-none">Gestione anagrafica e compatibilità tecnica</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-50 transition-all">
            <Upload className="w-4 h-4" />
            Importa CSV
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg hover:scale-105 transition-all"
          >
            <Plus className="w-4 h-4" />
            Nuovo Prodotto
          </button>
        </div>
      </div>

      {/* Smart Finder Widget */}
      <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-xl shadow-indigo-200 dark:shadow-none flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="flex items-center gap-4 relative">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
            <Printer className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg italic serif">Cross-Reference Search</h3>
            <p className="text-xs text-indigo-100 font-medium">Trova il toner inserendo il modello della stampante</p>
          </div>
        </div>
        <div className="w-full md:w-96 relative">
          <input 
            type="text" 
            placeholder="Es: LaserJet Pro M404dw..." 
            className="w-full bg-white/10 border border-white/20 rounded-xl py-3 pl-4 pr-12 text-sm outline-none focus:bg-white/20 transition-all placeholder:text-indigo-200"
          />
          <button className="absolute right-2 top-1/2 -translate-y-1/2 p-2 hover:bg-white/10 rounded-lg transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="flex bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-1 rounded-xl w-full md:w-auto">
          {['all', 'original', 'compatible'].map((type) => (
            <button
              key={type}
              onClick={() => setActiveType(type as any)}
              className={cn(
                "flex-1 md:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition-all capitalize",
                activeType === type 
                  ? "bg-indigo-600 text-white shadow-sm" 
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-300"
              )}
            >
              {type === 'all' ? 'Tutti' : type}
            </button>
          ))}
        </div>
        
        <div className="relative flex-1 group">
          <Search className={cn(
            "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-colors",
            searchQuery && "text-indigo-600"
          )} />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtra per codice OEM, nome o chip..." 
            className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-sm"
          />
        </div>

        <button className="p-2.5 border border-slate-100 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-all">
          <Filter className="w-4 h-4" />
        </button>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-20 flex flex-col items-center text-center space-y-6 shadow-sm">
           <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300">
             <Package className="w-10 h-10" />
           </div>
           <div className="space-y-2 max-w-sm">
             <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 italic serif">Catalogo Vuoto</h3>
             <p className="text-sm text-slate-500 leading-relaxed font-medium">Inizia aggiungendo il tuo primo toner o cartuccia. Definisci codici OEM e compatibilità per sbloccare la gestione magazzino.</p>
           </div>
           <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all"
          >
             Aggiungi il tuo Primo Prodotto
           </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm border-separate">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Prodotto / OEM</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tipo</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Giacenza</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Prezzo</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Azioni</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id} className="border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{product.name}</span>
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-tight">{product.oem}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-tighter",
                      product.type === 'original' 
                        ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400" 
                        : "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400"
                    )}>
                      {product.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col items-center">
                      <span className={cn(
                        "text-sm font-bold",
                        product.stock <= product.min ? "text-rose-500" : "text-emerald-500"
                      )}>
                        {product.stock} pz
                      </span>
                      {product.stock <= product.min && (
                        <div className="flex items-center gap-1 text-rose-400 text-[9px] font-bold uppercase">
                          <AlertTriangle className="w-3 h-3" />
                          Sotto Soglia
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold font-mono text-slate-900 dark:text-slate-100">
                      € {product.price.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-3">
                      <button 
                        onClick={() => handleEdit(product)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-indigo-600 transition-all flex items-center gap-1"
                        title="Modifica"
                      >
                        <Edit className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">Modifica</span>
                      </button>
                      <button 
                        onClick={() => handleExportProductPdf(product)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-emerald-600 transition-all flex items-center gap-1"
                        title="Esporta PDF"
                      >
                        <FileText className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">PDF</span>
                      </button>
                      <button 
                        onClick={() => setDeleteModalKey(product.id)}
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

      {/* New Product Modal */}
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
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 italic serif">
                      {currentEditId ? 'Modifica Anagrafica Prodotto' : 'Nuova Anagrafica Prodotto'}
                    </h2>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">
                      {currentEditId ? `SKU: ${formData.oem}` : 'Inizializzazione Catalogo Tecnico'}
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
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <Tag className="w-4 h-4" />
                    <h3 className="text-xs font-bold uppercase tracking-widest">Identificazione</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Codice OEM / SKU</label>
                      <div className="relative">
                        <Hash className={cn("absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400", errors.oem && "text-rose-500")} />
                        <input 
                          type="text" 
                          value={formData.oem}
                          onChange={(e) => setFormData(prev => ({ ...prev, oem: e.target.value }))}
                          placeholder="Es: CF259A" 
                          className={cn(
                            "w-full bg-slate-50 dark:bg-slate-800 border rounded-xl py-2.5 pl-10 pr-4 text-sm font-mono outline-none focus:ring-1 transition-all",
                            errors.oem ? "border-rose-500 focus:ring-rose-500" : "border-slate-100 dark:border-slate-800 focus:ring-indigo-500"
                          )}
                        />
                      </div>
                      {errors.oem && <p className="text-[9px] text-rose-500 font-bold uppercase tracking-tight ml-1">{errors.oem}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Tipologia</label>
                      <select 
                        value={formData.type}
                        onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as 'original' | 'compatible' }))}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all appearance-none"
                      >
                        <option value="original">Originale (OEM)</option>
                        <option value="compatible">Compatibile Premium</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Descrizione Prodotto</label>
                    <input 
                      type="text" 
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Es: Toner HP 59A Nero..." 
                      className={cn(
                        "w-full bg-slate-50 dark:bg-slate-800 border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 transition-all",
                        errors.name ? "border-rose-500 focus:ring-rose-500" : "border-slate-100 dark:border-slate-800 focus:ring-indigo-500"
                      )}
                    />
                    {errors.name && <p className="text-[9px] text-rose-500 font-bold uppercase tracking-tight ml-1">{errors.name}</p>}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <Printer className="w-4 h-4" />
                    <h3 className="text-xs font-bold uppercase tracking-widest">Compatibilità Tecnica</h3>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Modelli Stampanti Supportati</label>
                    <textarea 
                      rows={2}
                      value={formData.printers}
                      onChange={(e) => setFormData(prev => ({ ...prev, printers: e.target.value }))}
                      placeholder="Es: HP LaserJet Pro M404n, M404dn, M428dw..." 
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <Layers className="w-4 h-4" />
                    <h3 className="text-xs font-bold uppercase tracking-widest">Magazzino & Prezzi</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">P. Vendita (€)</label>
                      <div className="relative">
                        <Euro className={cn("absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400", errors.price && "text-rose-500")} />
                        <input 
                          type="number" 
                          value={formData.price}
                          onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                          placeholder="0,00" 
                          className={cn(
                            "w-full bg-slate-50 dark:bg-slate-800 border rounded-xl py-2.5 pl-10 pr-4 text-sm font-mono outline-none focus:ring-1 transition-all",
                            errors.price ? "border-rose-500 focus:ring-rose-500" : "border-slate-100 dark:border-slate-800 focus:ring-indigo-500"
                          )}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Giacenza Iniziale</label>
                      <input 
                        type="number" 
                        value={formData.stock}
                        onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                        placeholder="0" 
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono outline-none focus:ring-1 focus:ring-indigo-500 transition-all" 
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Soglia Minima</label>
                      <input 
                        type="number" 
                        value={formData.min}
                        onChange={(e) => setFormData(prev => ({ ...prev, min: e.target.value }))}
                        placeholder="2" 
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono outline-none focus:ring-1 focus:ring-indigo-500 transition-all" 
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50/30 dark:bg-slate-950/30">
                <button 
                  onClick={() => {
                    setIsModalOpen(false);
                    setCurrentEditId(null);
                    setFormData({ oem: '', name: '', type: 'original', price: '', stock: '', min: '', printers: '' });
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
                      Salva Prodotto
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
        title="Elimina Prodotto"
        message="Attenzione Denise: stai per eliminare definitivamente questo prodotto dal catalogo. Tutti i riferimenti nei movimenti di magazzino rimarranno storicizzati, ma il prodotto non sarà più disponibile per nuove operazioni. Vuoi procedere?"
      />
    </div>
  );
}
