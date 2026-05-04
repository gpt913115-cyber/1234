import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import { 
  Calendar as CalendarIcon, 
  Plus,
  X,
  Clock,
  MapPin,
  Type,
  Bell,
  ExternalLink,
  Trash2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/db';
import { useNavigate } from 'react-router-dom';
import { ConfirmModal } from '../components/ConfirmModal';

export function Agenda() {
  const navigate = useNavigate();
  const [events, setEvents] = useState(() => db.load('agenda', []));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [deleteModalKey, setDeleteModalKey] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    id: '',
    title: '',
    start: '',
    end: '',
    type: 'Appuntamento',
    client: '',
    location: '',
    completed: false,
    notes: ''
  });

  useEffect(() => {
    db.save('agenda', events);
  }, [events]);

  const handleDateClick = (arg: any) => {
    setFormData({
      id: Math.random().toString(36).substr(2, 9),
      title: '',
      start: arg.dateStr,
      end: arg.dateStr,
      type: 'Appuntamento',
      client: '',
      location: '',
      completed: false,
      notes: ''
    });
    setSelectedEvent(null);
    setIsModalOpen(true);
  };

  const handleEventClick = (arg: any) => {
    const event = events.find(e => e.id === arg.event.id);
    if (event) {
      setFormData({
        ...event,
        start: event.start,
        end: event.end
      });
      setSelectedEvent(event);
      setIsModalOpen(true);
    }
  };

  const handleEventDrop = (arg: any) => {
    const updatedEvents = events.map(e => {
      if (e.id === arg.event.id) {
        return {
          ...e,
          start: arg.event.startStr,
          end: arg.event.endStr || arg.event.startStr
        };
      }
      return e;
    });
    setEvents(updatedEvents);
  };

  const handleSave = () => {
    if (!formData.title) return;

    if (selectedEvent) {
      setEvents(prev => prev.map(e => e.id === selectedEvent.id ? formData : e));
    } else {
      setEvents(prev => [...prev, formData]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = () => {
    if (deleteModalKey) {
      setEvents(prev => prev.filter(e => e.id !== deleteModalKey));
      setDeleteModalKey(null);
      setIsModalOpen(false);
    }
  };

  const getEventColor = (type: string, completed: boolean) => {
    if (completed) return '#10b981'; // emerald-500
    switch (type) {
      case 'Fatturazione': return '#6366f1'; // indigo-500
      case 'Consegna': return '#f59e0b'; // amber-500
      case 'Appuntamento': return '#3b82f6'; // blue-500
      default: return '#64748b'; // slate-500
    }
  };

  const calendarEvents = events.map(e => ({
    id: e.id,
    title: e.title,
    start: e.start,
    end: e.end,
    backgroundColor: getEventColor(e.type, e.completed),
    borderColor: 'transparent',
    extendedProps: { ...e }
  }));

  const handleAction = () => {
    if (formData.type === 'Fatturazione') {
      navigate('/fatturazione', { state: { client: formData.client, autoOpen: true } });
    } else if (formData.type === 'Consegna') {
      navigate('/ordini', { state: { client: formData.client } });
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight italic serif">Agenda Operativa</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-mono leading-none">Pianificazione carichi e appuntamenti tecnici</p>
        </div>
        <button 
          onClick={() => {
            const today = new Date().toISOString().split('T')[0];
            setFormData({
              id: Math.random().toString(36).substr(2, 9),
              title: '',
              start: today,
              end: today,
              type: 'Appuntamento',
              client: '',
              location: '',
              completed: false,
              notes: ''
            });
            setSelectedEvent(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:scale-105 transition-all"
        >
          <Plus className="w-4 h-4" />
          Nuovo Impegno
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-4 shadow-sm calendar-container">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek'
          }}
          locale="it"
          firstDay={1}
          buttonText={{
            today: 'Oggi',
            month: 'Mese',
            week: 'Settimana',
            day: 'Giorno',
            list: 'Elenco'
          }}
          events={calendarEvents}
          editable={true}
          selectable={true}
          selectMirror={true}
          dayMaxEvents={true}
          weekends={true}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          eventDrop={handleEventDrop}
          eventResize={handleEventDrop}
          height="auto"
          slotMinTime="08:00:00"
          slotMaxTime="20:00:00"
        />
      </div>

      {/* Event Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" 
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800"
            >
              <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center text-white",
                    formData.completed ? "bg-emerald-500" : "bg-indigo-600"
                  )}>
                    {formData.completed ? <CheckCircle2 className="w-5 h-5" /> : <CalendarIcon className="w-5 h-5" />}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 italic serif">
                      {selectedEvent ? 'Dettagli Impegno' : 'Nuovo Appuntamento'}
                    </h2>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Workflow Denise</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {selectedEvent && (
                    <button 
                      onClick={() => setDeleteModalKey(selectedEvent.id)}
                      className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl text-rose-400 hover:text-rose-600 transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                  <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-400"><X className="w-5 h-5" /></button>
                </div>
              </div>

              <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="space-y-1.5 md:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Descrizione Attività</label>
                        <input 
                          type="text" 
                          value={formData.title}
                          onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
                          placeholder="Es: Consegna Toner Rossi..." 
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm font-bold outline-none focus:ring-1 focus:ring-indigo-500" 
                        />
                     </div>
                     <div className="space-y-1.5">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tipo</label>
                       <select 
                         value={formData.type}
                         onChange={e => setFormData(p => ({ ...p, type: e.target.value }))}
                         className="w-full bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2 text-sm"
                       >
                         <option>Appuntamento</option>
                         <option>Consegna</option>
                         <option>Fatturazione</option>
                         <option>Promemoria</option>
                       </select>
                     </div>
                     <div className="space-y-1.5">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stato</label>
                       <button 
                         onClick={() => setFormData(p => ({ ...p, completed: !p.completed }))}
                         className={cn(
                           "w-full flex items-center justify-center gap-2 py-2 rounded-xl text-[10px] font-bold uppercase transition-all border",
                           formData.completed 
                             ? "bg-emerald-50 border-emerald-200 text-emerald-600" 
                             : "bg-amber-50 border-amber-200 text-amber-600"
                         )}
                       >
                         {formData.completed ? <><CheckCircle2 className="w-3 h-3" /> Completato</> : <><Clock className="w-3 h-3" /> In Attesa</>}
                       </button>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Inizio</label>
                      <input type="datetime-local" value={formData.start} onChange={e => setFormData(p => ({ ...p, start: e.target.value }))} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2 text-xs font-mono" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Fine</label>
                      <input type="datetime-local" value={formData.end} onChange={e => setFormData(p => ({ ...p, end: e.target.value }))} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2 text-xs font-mono" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cliente Associato</label>
                    <input type="text" value={formData.client} onChange={e => setFormData(p => ({ ...p, client: e.target.value }))} placeholder="Cerca cliente..." className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-2 text-sm" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Note</label>
                    <textarea value={formData.notes} onChange={e => setFormData(p => ({ ...p, notes: e.target.value }))} rows={3} placeholder="Dettagli aggiuntivi..." className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl px-4 py-3 text-sm resize-none" />
                  </div>
                </div>

                {selectedEvent && (formData.type === 'Fatturazione' || formData.type === 'Consegna') && (
                  <button 
                    onClick={handleAction}
                    className="w-full flex items-center justify-center gap-2 p-4 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-2xl border border-indigo-100 dark:border-indigo-900/50 hover:bg-indigo-100 transition-all font-bold text-xs uppercase"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Vai a {formData.type === 'Fatturazione' ? 'Fatturazione' : 'Ordini'}
                  </button>
                )}
              </div>

              <div className="p-6 border-t border-slate-50 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50/30 dark:bg-slate-950/30">
                <button onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-500 uppercase">Annulla</button>
                <button onClick={handleSave} className="bg-indigo-600 text-white px-8 py-2.5 rounded-xl font-bold text-xs uppercase hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">
                  Salva Impegno
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal 
        isOpen={deleteModalKey !== null}
        onClose={() => setDeleteModalKey(null)}
        onConfirm={handleDelete}
        title="Rimuovi Impegno"
        message="Stai eliminando questo appuntamento dall'agenda. L'azione è irreversibile. Vuoi procedere?"
      />
    </div>
  );
}

