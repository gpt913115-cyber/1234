import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Palette, 
  Bell, 
  ShieldCheck, 
  Cloud, 
  Globe,
  Upload,
  Moon,
  Sun,
  Layout,
  Users,
  Eye,
  Key,
  Database,
  Mail,
  Smartphone,
  Percent,
  Euro,
  FileText,
  Check,
  Loader2
} from 'lucide-react';
import { useTheme } from '../ThemeContext';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { db, AppSettings } from '../lib/db';

type SettingsTab = 'profile' | 'branding' | 'security' | 'notifications' | 'fiscal' | 'cloud';

export function Settings() {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [settings, setSettings] = useState<AppSettings>(() => db.getSettings());
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate network delay for "Commit" feel
    await new Promise(resolve => setTimeout(resolve, 800));
    db.save('settings', settings);
    setIsSaving(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const navItems = [
    { id: 'profile' as SettingsTab, icon: Building2, label: 'Profilo Aziendale' },
    { id: 'branding' as SettingsTab, icon: Palette, label: 'Aspetto & Brand' },
    { id: 'security' as SettingsTab, icon: ShieldCheck, label: 'Sicurezza & Ruoli' },
    { id: 'notifications' as SettingsTab, icon: Bell, label: 'Notifiche & Alert' },
    { id: 'fiscal' as SettingsTab, icon: Globe, label: 'Parametri Fiscali' },
    { id: 'cloud' as SettingsTab, icon: Cloud, label: 'Integrazioni Cloud' },
  ];

  return (
    <div className="max-w-5xl space-y-8 pb-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight italic serif">Impostazioni Sistema</h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm font-mono">Configurazione dell'identità digitale e parametri operativi</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Rail */}
        <div className="lg:col-span-1 space-y-1">
          {navItems.map((item) => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all text-left",
                activeTab === item.id 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100 dark:shadow-none"
                  : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-100"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <section className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-4">
                      <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-100 italic serif text-lg">Informazioni Aziendali</h3>
                        <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Anagrafica Fiscale Primaria</p>
                      </div>
                      <button 
                        onClick={handleSave}
                        disabled={isSaving}
                        className={cn(
                          "text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-2",
                          saveSuccess ? "bg-emerald-600 text-white" : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100 dark:shadow-none",
                          isSaving && "opacity-70 cursor-not-allowed"
                        )}
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="w-3 h-3 animate-spin" />
                            Salvataggio...
                          </>
                        ) : saveSuccess ? (
                          <>
                            <Check className="w-3 h-3" />
                            Salvato!
                          </>
                        ) : (
                          'Salva Profilo'
                        )}
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Ragione Sociale</label>
                        <input 
                          type="text" 
                          value={settings.companyName}
                          onChange={(e) => setSettings(prev => ({ ...prev, companyName: e.target.value }))}
                          placeholder="Es: TonerFlow Solutions S.r.l." 
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Partita IVA</label>
                        <input 
                          type="text" 
                          value={settings.vatNumber}
                          onChange={(e) => setSettings(prev => ({ ...prev, vatNumber: e.target.value }))}
                          placeholder="IT00000000000" 
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner font-mono"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Codice Univoco (SDI)</label>
                        <input 
                          type="text" 
                          value={settings.sdiCode}
                          onChange={(e) => setSettings(prev => ({ ...prev, sdiCode: e.target.value }))}
                          placeholder="0000000" 
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner font-mono"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Indirizzo Sede Legale</label>
                        <input 
                          type="text" 
                          value={settings.address}
                          onChange={(e) => setSettings(prev => ({ ...prev, address: e.target.value }))}
                          placeholder="Via Roma 1, 00100 Roma (RM)" 
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Email Amministrativa</label>
                        <input 
                          type="email" 
                          value={settings.adminEmail}
                          onChange={(e) => setSettings(prev => ({ ...prev, adminEmail: e.target.value }))}
                          placeholder="amministrazione@azienda.it" 
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">PEC</label>
                        <input 
                          type="email" 
                          value={settings.pec}
                          onChange={(e) => setSettings(prev => ({ ...prev, pec: e.target.value }))}
                          placeholder="azienda@legalmail.it" 
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner font-mono"
                        />
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'branding' && (
                <div className="space-y-6">
                  <section className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 space-y-8 shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-4">
                      <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-100 italic serif text-lg">Personalizzazione Visiva</h3>
                        <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Branding e Layout Interfaccia</p>
                      </div>
                      <button 
                        onClick={handleSave}
                        disabled={isSaving}
                        className={cn(
                          "text-xs font-bold px-5 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-2",
                          saveSuccess ? "bg-emerald-600 text-white" : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100 dark:shadow-none",
                          isSaving && "opacity-70 cursor-not-allowed"
                        )}
                      >
                        {isSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : saveSuccess ? <Check className="w-3 h-3" /> : 'Salva Logo'}
                      </button>
                    </div>

                    <div className="grid gap-6">
                      {/* Logo Section */}
                      <div className="space-y-4">
                        <div className="p-6 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                          <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-white dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-center overflow-hidden">
                              {settings.logoUrl ? (
                                <img src={settings.logoUrl} className="w-full h-full object-contain" alt="Preview Logo" />
                              ) : (
                                <Upload className="w-6 h-6 text-slate-300" />
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-bold">Logo Istituzionale</p>
                              <p className="text-[10px] text-slate-500">Imposta l'URL del logo (blob, CDN o locale).</p>
                            </div>
                          </div>
                          <div className="flex-1 max-w-sm">
                            <input 
                              type="text" 
                              value={settings.logoUrl}
                              onChange={(e) => setSettings(prev => ({ ...prev, logoUrl: e.target.value }))}
                              placeholder="Incolla qui l'URL del logo..." 
                              className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Theme Toggle */}
                      <div className="p-6 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                            {theme === 'light' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                          </div>
                          <div>
                            <p className="text-sm font-bold">Modalità Colore</p>
                            <p className="text-[10px] text-slate-500">Passa tra tema Light, Dark o Sistema.</p>
                          </div>
                        </div>
                        <div className="flex bg-white dark:bg-slate-900 p-1 rounded-xl shadow-inner">
                          <button onClick={() => theme !== 'light' && toggleTheme()} className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all", theme === 'light' ? "bg-indigo-600 text-white" : "text-slate-400")}>Light</button>
                          <button onClick={() => theme !== 'dark' && toggleTheme()} className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all", theme === 'dark' ? "bg-indigo-600 text-white" : "text-slate-400")}>Dark</button>
                        </div>
                      </div>

                      {/* Primary Color */}
                      <div className="p-6 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-indigo-600 rounded-xl shadow-sm" />
                          <div>
                            <p className="text-sm font-bold">Colore Primario</p>
                            <p className="text-[10px] text-slate-500">Applica un accent color personalizzato a bottoni e icone.</p>
                          </div>
                        </div>
                        <button className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-indigo-600">Cambia Colore</button>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-6">
                  <section className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-4">
                      <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-100 italic serif text-lg">Sicurezza & Accessi</h3>
                        <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Gestione Utenti e Privacy</p>
                      </div>
                      <button className="flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:opacity-90 transition-all">
                        <Users className="w-3.5 h-3.5" />
                        Invita Utente
                      </button>
                    </div>

                    <div className="space-y-4">
                      {/* User list placeholder */}
                      <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center text-indigo-600 font-bold uppercase">AD</div>
                          <div>
                            <p className="text-sm font-bold">Admin (Tu)</p>
                            <p className="text-[10px] text-slate-500 font-mono">admin@tonerflow.it • Ruolo: Super Admin</p>
                          </div>
                        </div>
                        <div className="text-[10px] font-bold px-2 py-1 bg-emerald-100 text-emerald-700 rounded-md">Attivo</div>
                      </div>

                      {/* Audit Trail Link */}
                      <button className="w-full p-4 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-between group hover:border-indigo-200 transition-all">
                        <div className="flex items-center gap-3 text-slate-400 group-hover:text-indigo-600">
                          <Eye className="w-5 h-5" />
                          <span className="text-xs font-bold uppercase tracking-widest">Visualizza Audit Trail (Log Attività)</span>
                        </div>
                        <Layout className="w-4 h-4 text-slate-300" />
                      </button>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <section className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm">
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 italic serif text-lg">Notifiche & Alert</h3>
                      <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Canali di Comunicazione e Soglie</p>
                    </div>

                    <div className="grid gap-4">
                      {[
                        { icon: Database, label: 'Sottoscorta Magazzino', desc: 'Ricevi un avviso quando un prodotto scende sotto la soglia minima.' },
                        { icon: Mail, label: 'Email di Riepilogo', desc: 'Invia un report settimanale sulle vendite e sui carichi merci.' },
                        { icon: Smartphone, label: 'Notifiche Push Browser', desc: 'Alert in tempo reale per nuovi ordini o pagamenti in scadenza.' },
                      ].map((item, i) => (
                        <div key={i} className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl flex items-center justify-between gap-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                              <item.icon className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-sm font-bold">{item.label}</p>
                              <p className="text-[10px] text-slate-500 leading-tight">{item.desc}</p>
                            </div>
                          </div>
                          <div className="w-11 h-6 bg-indigo-600 rounded-full relative cursor-pointer shadow-inner">
                            <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'fiscal' && (
                <div className="space-y-6">
                  <section className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-4">
                      <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-100 italic serif text-lg">Parametri Fiscali</h3>
                        <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">IVA, Valute e Gestione Documentale</p>
                      </div>
                      <button className="text-xs font-bold bg-indigo-600 text-white px-5 py-2.5 rounded-xl">Salva Parametri</button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-indigo-600">
                          <Percent className="w-4 h-4" />
                          <h4 className="text-xs font-bold uppercase tracking-widest">Aliquote IVA</h4>
                        </div>
                        <div className="space-y-2">
                          {['Codice 00 (Esente)', 'Codice 04 (4%)', 'Codice 10 (10%)', 'Codice 22 (22%)'].map((vat, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl">
                              <span className="text-xs font-medium">{vat}</span>
                              <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 text-indigo-600">
                            <Euro className="w-4 h-4" />
                            <h4 className="text-xs font-bold uppercase tracking-widest">Valuta Principale</h4>
                          </div>
                          <select className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-3 text-sm outline-none">
                            <option>EUR (€) - Euro</option>
                            <option>USD ($) - US Dollar</option>
                            <option>GBP (£) - British Pound</option>
                          </select>
                        </div>

                        <div className="space-y-4">
                          <div className="flex items-center gap-2 text-indigo-600">
                            <FileText className="w-4 h-4" />
                            <h4 className="text-xs font-bold uppercase tracking-widest">Numerazione Documenti</h4>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl">
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Prossimo DDT</p>
                              <p className="text-lg font-mono font-bold text-slate-900 dark:text-slate-100">000001</p>
                            </div>
                            <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl">
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Prossima Fatt.</p>
                              <p className="text-lg font-mono font-bold text-slate-900 dark:text-slate-100">000001</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'cloud' && (
                <div className="space-y-6">
                  <section className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-12 bg-indigo-500/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 italic serif text-lg">Integrazioni Cloud</h3>
                      <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Connettività Esterne e API</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative">
                      <div className="p-6 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-4">
                        <div className="w-10 h-10 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                          <Cloud className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold">Integrazione Cloud Drive</h4>
                          <p className="text-[10px] text-slate-500 leading-tight">Effettua il backup automatico dei PDF su Google Drive o Dropbox.</p>
                        </div>
                        <button className="w-full py-2.5 bg-slate-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:opacity-90 transition-all">Collega</button>
                      </div>

                      <div className="p-6 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-4">
                        <div className="w-10 h-10 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                          <Key className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold">API Access Tokens</h4>
                          <p className="text-[10px] text-slate-500 leading-tight">Configura chiavi per interagire con il database da portali e-commerce.</p>
                        </div>
                        <button className="w-full py-2.5 bg-slate-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:opacity-90 transition-all">Gestisci API</button>
                      </div>
                    </div>

                    {/* Webhooks Placeholder */}
                    <div className="p-4 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl flex flex-col items-center text-center space-y-2 py-8">
                       <Cloud className="w-8 h-8 text-slate-300" />
                       <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nessun Webhook Configurato</h5>
                       <p className="text-[10px] text-slate-400 max-w-xs">Configura un webhook per ricevere eventi in tempo reale (es: notifica a Shopify su stock basso).</p>
                    </div>
                  </section>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

