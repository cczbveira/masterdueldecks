import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { Button } from '../ui/Button';
import { YugiohCard } from '../../store/useAppStore';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  card?: YugiohCard | null;
}

export function ConfirmModal({ isOpen, onClose, onConfirm, title, description, card }: ConfirmModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-sm sm:max-w-md bg-surface border border-border-subtle rounded-xl shadow-2xl p-6 z-50 overflow-hidden"
          >
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-white">{title}</h2>
              <button
                onClick={onClose}
                className="text-muted hover:text-white transition-colors p-1"
              >
                <X size={20} />
              </button>
            </div>
            
            <p className="text-sm text-muted mb-6">
              {description}
            </p>

            {card && (
              <div className="flex items-center gap-4 p-3 bg-[#0a0a0b] rounded-lg border border-border-subtle mb-6">
                <img 
                  src={card.card_images[0]?.image_url_small} 
                  alt={card.name} 
                  className="w-12 h-auto rounded"
                />
                <div>
                  <div className="font-semibold text-sm text-white">{card.name}</div>
                  <div className="text-xs text-muted">{card.type}</div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={() => { onConfirm(); onClose(); }}>
                Confirm
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
