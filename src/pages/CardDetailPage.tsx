import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchCardById } from '../lib/api';
import { YugiohCard, useAppStore } from '../store/useAppStore';
import { Button } from '../components/ui/Button';
import { Heart, Plus, Loader2, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { cn, getCardRarity, getRarityStyles } from '../lib/utils';
import { useAuth } from '../hooks/useAuth';
import { syncAddFavorite, syncRemoveFavorite, syncUpdateDeck } from '../hooks/useSyncStore';

export default function CardDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [card, setCard] = useState<YugiohCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const { user } = useAuth();

  const { isFavorite, addFavorite, removeFavorite, currentDeckId, addCardToDeck, addRecentlyViewed, decks } = useAppStore();
  
  useEffect(() => {
    async function loadCard() {
      if (!id) return;
      setLoading(true);
      setError('');
      try {
        const data = await fetchCardById(id);
        setCard(data);
        addRecentlyViewed(data);
      } catch (err) {
        setError('Card not found.');
      } finally {
        setLoading(false);
      }
    }
    loadCard();
  }, [id, addRecentlyViewed]);

  const isFav = isFavorite(card?.id || 0);

  const toggleFav = async () => {
    if (!card) return;
    if (user) {
      if (isFav) {
        await syncRemoveFavorite(user.uid, card.id);
      } else {
        await syncAddFavorite(user.uid, card);
      }
    } else {
      if (isFav) {
        removeFavorite(card.id);
      } else {
        addFavorite(card);
      }
    }
  };

  const handleAddDeckConfirm = async () => {
    if (activeDeck && card) {
      if (user && !activeDeck.id.includes('default')) {
        const newCards = [...activeDeck.cards, { ...card, deckId: `${card.id}-${Date.now()}` }];
        await syncUpdateDeck(activeDeck.id, newCards);
      } else {
        addCardToDeck(activeDeck.id, card);
      }
      setShowConfirm(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !card) {
    return (
      <div className="flex flex-col h-[80vh] items-center justify-center text-muted">
        <p className="mb-4">{error}</p>
        <Link to="/" className="inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold transition-colors bg-primary hover:bg-primary-dark text-white shadow-sm px-4 py-2">
          Go Home
        </Link>
      </div>
    );
  }

  const activeDeck = decks.find(d => d.id === currentDeckId);
  
  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <Link 
        to="/" 
        className="inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold transition-colors hover:bg-white/5 text-muted hover:text-text px-4 py-2 pl-0 gap-2 mb-4"
      >
        <ArrowLeft size={16} /> Back
      </Link>

      <div className="grid md:grid-cols-12 gap-8 md:gap-12">
        {/* Left Col: Image */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="col-span-1 md:col-span-4"
        >
          <div className="relative rounded-2xl overflow-hidden drop-shadow-2xl">
            <img 
              src={card.card_images[0]?.image_url} 
              alt={card.name} 
              className="w-full h-auto object-contain"
            />
          </div>
        </motion.div>

        {/* Right Col: Details */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="col-span-1 md:col-span-8 flex flex-col space-y-8"
        >
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <h1 className="text-3xl md:text-5xl font-bold font-serif">{card.name}</h1>
              <div className="flex gap-2 shrink-0">
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={toggleFav}
                  className={isFav ? "text-red-500 border-red-500/30" : ""}
                >
                  <Heart size={20} fill={isFav ? "currentColor" : "none"} />
                </Button>
                <Button onClick={() => setShowConfirm(true)}>
                  <Plus size={20} className="mr-2" />
                  Add to Deck
                </Button>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 text-sm pt-2">
              <span className={cn("px-3 py-1 rounded-full border", getRarityStyles(getCardRarity(card)))}>
                Rarity: {getCardRarity(card)}
              </span>
              <span className="px-3 py-1 rounded-full bg-surface border border-border-subtle">{card.type}</span>
              {card.race && <span className="px-3 py-1 rounded-full bg-surface border border-border-subtle">{card.race}</span>}
              {card.attribute && <span className="px-3 py-1 rounded-full bg-surface border border-border-subtle">{card.attribute}</span>}
              {card.archetype && <span className="px-3 py-1 rounded-full bg-primary/20 text-primary-light border border-primary/30">{card.archetype}</span>}
            </div>
          </div>

          <div className="bg-surface rounded-2xl p-6 border border-primary/20 space-y-4 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16" />
            {(card.atk !== undefined || card.level !== undefined) && (
              <div className="flex flex-wrap gap-10 pb-6 border-b border-border-subtle relative z-10">
                {card.level !== undefined && (
                  <div>
                    <div className="text-xs text-muted uppercase font-semibold mb-1">Level / Rank</div>
                    <div className="text-2xl font-mono text-primary-light">⭐ {card.level}</div>
                  </div>
                )}
                {card.atk !== undefined && (
                  <div>
                    <div className="text-xs text-muted uppercase font-semibold mb-1">ATK</div>
                    <div className="text-2xl font-mono text-primary-light">{card.atk}</div>
                  </div>
                )}
                {card.def !== undefined && (
                  <div>
                    <div className="text-xs text-muted uppercase font-semibold mb-1">DEF</div>
                    <div className="text-2xl font-mono text-primary-light">{card.def}</div>
                  </div>
                )}
              </div>
            )}
            
            <div>
              <div className="text-xs text-muted uppercase font-semibold mb-2">Card Text</div>
              <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap font-serif opacity-90">{card.desc}</p>
            </div>
          </div>

          {card.card_prices && card.card_prices.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-muted uppercase tracking-wider mb-3">Market Prices</h3>
              <div className="flex flex-wrap gap-4">
                <div className="bg-surface border border-border-subtle px-4 py-2 rounded-lg">
                  <div className="text-xs text-muted mb-1">TCGPlayer</div>
                  <div className="font-mono text-green-400">${card.card_prices[0].tcgplayer_price}</div>
                </div>
                <div className="bg-surface border border-border-subtle px-4 py-2 rounded-lg">
                  <div className="text-xs text-muted mb-1">Cardmarket</div>
                  <div className="font-mono text-green-400">€{card.card_prices[0].cardmarket_price}</div>
                </div>
              </div>
            </div>
          )}

        </motion.div>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleAddDeckConfirm}
        title="Add to Deck"
        description={currentDeckId ? "Are you sure you want to add this card to your deck?" : "No active deck selected. Please create or select a deck in the Deck Builder first."}
        card={card}
      />
    </div>
  );
}
