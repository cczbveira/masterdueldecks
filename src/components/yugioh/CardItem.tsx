import React, { useState } from 'react';
import { YugiohCard } from '../../store/useAppStore';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { cn, getCardRarity, getRarityStyles } from '../../lib/utils';
import { Button } from '../ui/Button';
import { ConfirmModal } from '../ui/ConfirmModal';
import { useAuth } from '../../hooks/useAuth';
import { syncAddFavorite, syncRemoveFavorite, syncUpdateDeck } from '../../hooks/useSyncStore';

export function CardItem({ card, index = 0 }: { card: YugiohCard; index?: number }) {
  const { isFavorite, addFavorite, removeFavorite, currentDeckId, addCardToDeck, decks } = useAppStore();
  const [showConfirm, setShowConfirm] = useState(false);
  const { user } = useAuth();
  const isFav = isFavorite(card.id);
  const navigate = useNavigate();
  
  const rarity = getCardRarity(card);

  const toggleFav = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (user) {
      if (isFav) {
        await syncRemoveFavorite(user.uid, card.id);
      } else {
        await syncAddFavorite(user.uid, card);
      }
    } else {
      // Local fallback for guests
      if (isFav) {
        removeFavorite(card.id);
      } else {
        addFavorite(card);
      }
    }
  };

  const handleAddDeckClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowConfirm(true);
  };

  const onConfirmDeck = async () => {
    if (currentDeckId) {
      const deck = decks.find(d => d.id === currentDeckId);
      if (user && deck && !deck.id.includes('default')) {
        const newCards = [...deck.cards, { ...card, deckId: `${card.id}-${Date.now()}` }];
        await syncUpdateDeck(currentDeckId, newCards);
      } else {
        addCardToDeck(currentDeckId, card);
      }
    } else {
      navigate('/decks');
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.05 }}
        whileHover={{ y: -5 }}
        onClick={() => navigate(`/card/${card.id}`)}
        className="group relative flex flex-col rounded-xl bg-surface border border-border-subtle p-4 transition-all hover:border-primary/50 shadow-lg cursor-pointer"
      >
        <div className="block relative aspect-[3/4.2] bg-surface-hover rounded-lg mb-4 overflow-hidden border border-border-subtle">
          <img
            src={card.card_images[0]?.image_url_small || card.card_images[0]?.image_url}
            alt={card.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Rarity Badge */}
          <div className={cn(
            "absolute top-2 left-2 px-1.5 py-0.5 text-[10px] rounded border backdrop-blur-md",
            getRarityStyles(rarity)
          )}>
            {rarity}
          </div>
        </div>

        <button
          onClick={toggleFav}
          className={cn(
            "absolute top-6 right-6 p-1.5 rounded-full bg-background/80 backdrop-blur-md border border-border-subtle transition-all z-10",
            isFav ? "text-red-500 border-red-500/30" : "text-muted hover:text-white"
          )}
        >
          <Heart size={14} fill={isFav ? "currentColor" : "none"} />
        </button>

        <div className="flex flex-col flex-1 gap-1">
          <h3 className="font-serif font-bold text-sm text-text truncate group-hover:text-primary transition-colors" title={card.name}>{card.name}</h3>
          <p className="text-[10px] text-muted flex items-center justify-between font-medium">
            <span className="truncate uppercase">{card.race} {card.type.replace(' Monster', '')}</span>
            {card.level && (
              <span className="flex items-center gap-1 font-mono text-[10px]">
                {card.type.includes('XYZ') ? 'Rank' : 'Lvl'} {card.level}
              </span>
            )}
            {card.linkval && (
              <span className="flex items-center gap-1 font-mono text-[10px]">
                Link {card.linkval}
              </span>
            )}
          </p>
          
          <div className="mt-2 flex justify-between text-[10px] font-mono text-primary-light">
            {card.atk !== undefined && <span>ATK: {card.atk}</span>}
            {card.def !== undefined && <span>DEF: {card.def}</span>}
            {card.type.includes('Link') && card.linkval !== undefined && <span>LINK: {card.linkval}</span>}
          </div>
          
          <div className="mt-3 flex gap-2">
            <button 
              onClick={handleAddDeckClick} 
              className="flex-1 py-1.5 bg-primary/10 hover:bg-primary text-primary-light hover:text-white text-[10px] font-bold rounded border border-primary/20 transition-all font-sans"
            >
              + DECK
            </button>
          </div>
        </div>
      </motion.div>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={onConfirmDeck}
        title={currentDeckId ? "Add to Deck" : "No Active Deck"}
        description={currentDeckId ? "Are you sure you want to add this card to your deck?" : "You need to select or create a deck first. Go to Deck Builder?"}
        card={card}
      />
    </>
  );
}
