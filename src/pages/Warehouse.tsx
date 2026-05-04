import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Search, 
  RefreshCw,
  Edit,
  Trash2,
  FileText,
  AlertTriangle,
  History,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { db } from '../lib/db';
import { ConfirmModal } from '../components/ConfirmModal';
import { generatePdf } from '../lib/pdf';

export function Warehouse() {
  const [products, setProducts] = useState(() => db.load('products', []));
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<any>(null);
  const [deleteModalKey, setDeleteModalKey] = useState<string | null>(null);
  const [correctionValue, setCorrectionValue] = useState('');

  useEffect(() => {
    // Sync with products
    const items = db.load('products', []);
    setProducts(items);
  }, []);

  const filteredItems = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.oem.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleManualCorrection = () => {
    if (!currentProduct || !correctionValue) return;
    
    const newValue = parseInt(correctionValue);
    const updatedProducts = products.map(p => 
      p.id === currentProduct.id ? { ...p, stock: newValue } : p
    );
    
    setProducts(updatedProducts);
    db.save('products', updatedProducts);
    setIsModalOpen(false);
    setCurrentProduct(null);
    setCorrectionValue('');
    
    // Log movement
    const movements = db.load('movements', []);
    db.save('movements', [{
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      product: currentProduct.name,
      oem: currentProduct.oem,
      type: 'correction',
      quantity: newValue - currentProduct.stock,
      notes: 'Rettifica manuale Denise'
    }, ...movements]);
  };

  const handleExportPdf = (product: any) => {
    const columns = ['Campo', 'Valore'];
    const data = [
      ['Codice OEM', product.oem],
      ['Descrizione', product.name],
      ['Giacenza Attuale', `${product.stock} pz`],
      ['Livello Minimo', `${product.min} pz`],
      ['Stato', product.stock <= product.min ? 'SOTTO SOGLIA' : 'OK']
    ];
    generatePdf(`Stato Magazzino: ${product.oem}`, columns, data, `stock_${product.oem}`);
  };

  const handleDelete = (id: string) => {
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    db.save('products', updated);
    setDeleteModalKey(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight italic serif">Stato Magazzino</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-mono leading-none">Monitoraggio giacenze e rettifiche inventariali</p>
        </div>
      </div>

      <div className="relative group max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filtra per prodotto o OEM..." 
          className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-sm"
        />
      </div>

      {filteredItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-20 flex flex-col items-center text-center space-y-6 shadow-sm">
           <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300">
             <Package className="w-10 h-10" />
           </div>
           <div className="space-y-2 max-w-sm">
             <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 italic serif">Nessun Prodotto in Magazzino</h3>
             <p className="text-sm text-slate-500 leading-relaxed font-medium">Il magazzino viene popolato automaticamente man mano che aggiungi prodotti al catalogo.</p>
           </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Prodotto</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Giacenza</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Soglia Min.</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Azioni</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.id} className="border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{item.name}</span>
                      <span className="text-[10px] font-mono text-slate-500 uppercase">{item.oem}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "text-sm font-bold",
                        item.stock <= item.min ? "text-rose-500" : "text-emerald-500"
                      )}>
                        {item.stock} pz
                      </span>
                      {item.stock <= item.min && (
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs font-medium text-slate-500">{item.min} pz</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-3">
                      <button 
                        onClick={() => {
                          setCurrentProduct(item);
                          setCorrectionValue(item.stock.toString());
                          setIsModalOpen(true);
                        }}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-indigo-600 transition-all flex items-center gap-1"
                        title="Rettifica Manuale"
                      >
                        <Edit className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">Rettifica</span>
                      </button>
                      <button 
                        onClick={() => handleExportPdf(item)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-emerald-600 transition-all flex items-center gap-1"
                        title="PDF"
                      >
                        <FileText className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase hidden xl:inline">PDF</span>
                      </button>
                      <button 
                        onClick={() => setDeleteModalKey(item.id)}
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

      {/* Manual Correction Modal */}
      <AnimatePresence>
        {isModalOpen && currentProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800"
            >
              <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 italic serif">Rettifica Magazzino</h2>
                <RefreshCw className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="p-8 space-y-6">
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Prodotto Selezionato</span>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{currentProduct.name}</p>
                  <p className="text-xs font-mono text-slate-500">{currentProduct.oem}</p>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nuova Giacenza</label>
                  <input 
                    type="number"
                    value={correctionValue}
                    onChange={(e) => setCorrectionValue(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-3 text-lg font-bold font-mono outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-center"
                    placeholder="0"
                  />
                  <p className="text-[10px] text-slate-500 text-center italic">Giacenza precedente: {currentProduct.stock} pz</p>
                </div>
              </div>
              <div className="p-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50/30 dark:bg-slate-950/30">
                <button onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 text-xs font-bold text-slate-500 uppercase tracking-widest transition-colors">Annulla</button>
                <button onClick={handleManualCorrection} className="bg-indigo-600 text-white px-8 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">Applica Rettifica</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal 
        isOpen={deleteModalKey !== null}
        onClose={() => setDeleteModalKey(null)}
        onConfirm={() => deleteModalKey && handleDelete(deleteModalKey)}
        title="Rimuovi dal Magazzino"
        message="Stai rimuovendo questo prodotto dalla vista Magazzino. Nota: il prodotto verrà eliminato anche dal catalogo generale. Vuoi procedere?"
      />
    </div>
  );
}
