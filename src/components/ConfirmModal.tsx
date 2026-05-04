import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Elimina',
  cancelLabel = 'Annulla',
  variant = 'danger'
}: ConfirmModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md bg-[var(--card-bg)] rounded-3xl shadow-2xl overflow-hidden border border-[var(--border-color)]"
          >
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg",
                  variant === 'danger' && "bg-rose-50 text-rose-600 shadow-rose-100 dark:bg-rose-950/20 dark:shadow-none",
                  variant === 'warning' && "bg-amber-50 text-amber-600 shadow-amber-100 dark:bg-amber-950/20 dark:shadow-none",
                  variant === 'info' && "bg-indigo-50 text-indigo-600 shadow-indigo-100 dark:bg-indigo-950/20 dark:shadow-none"
                )}>
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div className="flex-1 space-y-1">
                  <h3 className="text-lg font-bold text-[var(--text-main)] italic serif">{title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed font-medium">
                    {message}
                  </p>
                </div>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-[var(--input-bg)] rounded-xl text-slate-400 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6 pt-0 flex items-center justify-end gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors uppercase tracking-widest"
              >
                {cancelLabel}
              </button>
              <button
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className={cn(
                  "px-8 py-2.5 rounded-xl text-xs font-bold text-white transition-all shadow-lg active:scale-95 uppercase tracking-widest",
                  variant === 'danger' && "bg-rose-600 hover:bg-rose-700 shadow-rose-100 dark:shadow-none",
                  variant === 'warning' && "bg-amber-600 hover:bg-amber-700 shadow-amber-100 dark:shadow-none",
                  variant === 'info' && "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100 dark:shadow-none"
                )}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
