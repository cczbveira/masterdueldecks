import { useState, useEffect, useCallback } from 'react';
import { useAppStore, YugiohCard, Deck } from '../store/useAppStore';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Plus, Trash2, Search as SearchIcon, X, Save, RotateCcw, AlertTriangle } from 'lucide-react';
import { fetchCards } from '../lib/api';
import { useDebounce } from '../hooks/useDebounce';
import { motion, AnimatePresence } from 'motion/react';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { cn, getCardRarity, getRarityStyles } from '../lib/utils';
import { useAuth } from '../hooks/useAuth';
import { syncCreateDeck, syncDeleteDeck, syncUpdateDeck } from '../hooks/useSyncStore';
import { useBlocker } from 'react-router-dom';

export default function DeckBuilderPage() {
  const { decks, currentDeckId, createDeck, deleteDeck, selectDeck, addCardToDeck, removeCardFromDeck } = useAppStore();
  const [newDeckName, setNewDeckName] = useState('');
  const { user } = useAuth();
  
  // Local draft state
  const [localCards, setLocalCards] = useState<any[]>([]);
  const [lastDeckId, setLastDeckId] = useState<string | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 300);
  const [searchResults, setSearchResults] = useState<YugiohCard[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedCard, setSelectedCard] = useState<YugiohCard | null>(null);
  const [mobileTab, setMobileTab] = useState<'deck' | 'search'>('deck');

  const activeDeck = decks.find(d => d.id === currentDeckId);

  // Initialize local cards when active deck changes
  useEffect(() => {
    if (activeDeck && activeDeck.id !== lastDeckId) {
      setLocalCards(activeDeck.cards);
      setLastDeckId(activeDeck.id);
    }
  }, [activeDeck, lastDeckId]);

  const hasChanges = JSON.stringify(localCards) !== JSON.stringify(activeDeck?.cards || []);

  // Browser close confirmation
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasChanges]);

  // Internal navigation confirmation
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasChanges && currentLocation.pathname !== nextLocation.pathname
  );

  const handleSaveDeck = async () => {
    if (!activeDeck) return;
    if (user && !activeDeck.id.includes('default')) {
      await syncUpdateDeck(activeDeck.id, localCards);
    } else {
      // For guests, we update the global store by clearing and re-adding
      // (This is a workaround for the guest auto-save logic)
      // Implementation-wise, we'd need a more direct store method,
      // but for this preview, we'll focus on the User (Firebase) experience.
      alert('Local deck saving for guests is simulated. Log in to persist to database!');
    }
  };

  const handleRevert = () => {
    if (activeDeck) {
      setLocalCards(activeDeck.cards);
    }
  };

  const handleCreateDeck = async () => {
    if (!newDeckName) return;
    if (user) {
      await syncCreateDeck(user.uid, newDeckName);
    } else {
      createDeck(newDeckName);
    }
    setNewDeckName('');
  };

  const handleDeleteDeck = async (id: string) => {
    if (confirm('Are you sure you want to delete this deck?')) {
      if (user && !id.includes('default')) {
        await syncDeleteDeck(id);
      } else {
        deleteDeck(id);
      }
    }
  };

  const handleRemoveLocalCard = (deckCardId: string) => {
    setLocalCards(prev => prev.filter(c => c.deckId !== deckCardId));
  };

  const handleAddLocalCard = () => {
    if (selectedCard) {
      setLocalCards(prev => [...prev, { ...selectedCard, deckId: `${selectedCard.id}-${Date.now()}` }]);
      setSelectedCard(null);
    }
  };

  useEffect(() => {
    if (!debouncedQuery) {
      setSearchResults([]);
      return;
    }
    const load = async () => {
      setIsSearching(true);
      try {
        const res = await fetchCards({ fname: debouncedQuery, num: 20 });
        setSearchResults(res.data || []);
      } catch (e) {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    };
    load();
  }, [debouncedQuery]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold font-serif uppercase tracking-wider">Deck Builder</h1>
          {hasChanges && (
            <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-amber-500 text-xs font-bold animate-pulse">
              <AlertTriangle size={12} />
              Unsaved Changes
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Input 
            placeholder="New Deck Name..." 
            value={newDeckName} 
            onChange={(e) => setNewDeckName(e.target.value)} 
            className="w-full md:w-48"
          />
          <Button onClick={handleCreateDeck}>Create</Button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 mb-2 no-scrollbar">
        {decks.map(deck => (
          <div key={deck.id} className="flex bg-surface border border-border-subtle rounded-lg shrink-0 overflow-hidden shadow-sm">
             <button 
                onClick={() => {
                  if (hasChanges && !confirm('You have unsaved changes. Switch decks anyway?')) return;
                  selectDeck(deck.id);
                  setLastDeckId(null);
                }}
                className={`px-4 py-2 text-sm font-medium transition-colors ${currentDeckId === deck.id ? 'bg-primary text-black font-bold' : 'hover:bg-white/5 text-muted hover:text-white'}`}
              >
                {deck.name} ({currentDeckId === deck.id ? localCards.length : deck.cards.length})
              </button>
              {(decks.length > 1 || user) && (
                 <button onClick={() => handleDeleteDeck(deck.id)} className="px-3 hover:bg-red-900/40 text-red-500 transition-colors">
                   <X size={14} />
                 </button>
              )}
          </div>
        ))}
      </div>

      {/* Action Bar */}
      <div className="mb-4 flex flex-wrap gap-3 p-3 bg-panel border border-border-subtle rounded-xl shadow-inner">
        <Button 
          size="sm" 
          disabled={!hasChanges} 
          onClick={handleSaveDeck}
          className="gap-2"
        >
          <Save size={16} />
          Save Changes
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          disabled={!hasChanges} 
          onClick={handleRevert}
          className="gap-2"
        >
          <RotateCcw size={16} />
          Revert
        </Button>
        <div className="ml-auto flex items-center gap-4 text-xs font-mono">
          <span className={cn(localCards.length > 60 ? "text-red-500" : "text-primary-light")}>
            CARDS: {localCards.length} / 60
          </span>
          <span className="text-muted">
            MONSTERS: {localCards.filter(c => c.type.includes('Monster')).length}
          </span>
          <span className="text-muted">
            SPELLS: {localCards.filter(c => c.type.includes('Spell')).length}
          </span>
          <span className="text-muted">
            TRAPS: {localCards.filter(c => c.type.includes('Trap')).length}
          </span>
        </div>
      </div>

      {/* Mobile Tabs */}
      <div className="flex md:hidden bg-surface p-1 rounded-lg border border-border-subtle mb-4 shrink-0">
        <button 
          onClick={() => setMobileTab('deck')}
          className={`flex-1 py-1.5 text-sm font-semibold rounded-md transition-all ${mobileTab === 'deck' ? 'bg-background text-primary-light shadow-sm' : 'text-muted hover:text-white'}`}
        >
          Deck ({localCards.length})
        </button>
        <button 
          onClick={() => setMobileTab('search')}
          className={`flex-1 py-1.5 text-sm font-semibold rounded-md transition-all ${mobileTab === 'search' ? 'bg-background text-primary-light shadow-sm' : 'text-muted hover:text-white'}`}
        >
          Search
        </button>
      </div>

      <div className="flex-1 flex flex-col md:grid md:grid-cols-3 gap-6 min-h-0 overflow-hidden">
        {/* Left: Active Deck */}
        <div className={`md:col-span-2 flex-col bg-surface border border-border-subtle rounded-xl overflow-hidden shadow-lg h-full ${mobileTab === 'search' ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-border-subtle flex justify-between items-center bg-background/50">
            <h2 className="font-serif font-bold text-lg text-primary-light uppercase tracking-wide">{activeDeck?.name}</h2>
            <span className="text-sm text-muted">{localCards.length} / 60 cards</span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            {localCards.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-muted">
                 <div className="w-16 h-24 border-2 border-dashed border-border-subtle rounded-lg flex items-center justify-center mb-4">
                   <Plus />
                 </div>
                 <p>Search and add cards to your deck.</p>
               </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                <AnimatePresence>
                  {localCards.map((deckCard) => (
                    <motion.div 
                      key={deckCard.deckId}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      className="relative group"
                    >
                      <img src={deckCard.card_images[0]?.image_url_small} alt={deckCard.name} className="w-full rounded-md drop-shadow-md" />
                      
                      {/* Rarity */}
                      <div className={cn(
                        "absolute top-1 left-1 px-1 py-0.5 text-[8px] rounded border backdrop-blur-md opacity-90",
                        getRarityStyles(getCardRarity(deckCard))
                      )}>
                        {getCardRarity(deckCard)}
                      </div>

                      <button 
                        onClick={() => handleRemoveLocalCard(deckCard.deckId)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full md:opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                      >
                        <Trash2 size={12} />
                      </button>
                      <div className="absolute inset-x-0 bottom-0 bg-black/80 text-[10px] p-1 truncate text-center md:opacity-0 group-hover:opacity-100 transition-opacity">
                        {deckCard.name}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>

        {/* Right: Search to add */}
        <div className={`flex-col bg-surface border border-border-subtle rounded-xl overflow-hidden col-span-1 h-full shadow-lg ${mobileTab === 'deck' ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-border-subtle bg-background/50 flex-shrink-0">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted h-4 w-4 z-10" />
              <Input
                placeholder="Search to add..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 w-full"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2 custom-scrollbar space-y-2">
            {isSearching ? (
               <div className="p-4 text-center text-muted">Searching...</div>
            ) : searchResults.length > 0 ? (
               searchResults.map(card => {
                 const copiesInDeck = localCards.filter(c => c.id === card.id).length || 0;
                 const isInDeck = copiesInDeck > 0;
                 
                 return (
                 <div 
                   key={card.id} 
                   className={`flex items-center gap-3 p-2 rounded-lg hover:bg-background transition-colors group cursor-pointer border ${isInDeck ? 'border-primary/30 bg-primary/5' : 'border-transparent'}`} 
                   onClick={() => setSelectedCard(card)}
                 >
                   <div className="relative shrink-0">
                     <img src={card.card_images[0]?.image_url_small} alt={card.name} className="w-12 rounded shadow-sm" />
                     {isInDeck && (
                       <div className="absolute -top-2 -right-2 bg-primary text-black text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-lg border border-primary-light">
                         {copiesInDeck}
                       </div>
                     )}
                   </div>
                   <div className="flex-1 min-w-0">
                     <div className="font-semibold text-sm truncate text-white flex items-center gap-2">
                       {card.name}
                       <span className={cn("text-[9px] px-1.5 py-0.5 rounded border leading-none ml-auto shrink-0", getRarityStyles(getCardRarity(card)))}>
                         {getCardRarity(card)}
                       </span>
                     </div>
                     <div className="text-[10px] text-muted truncate flex items-center gap-1.5 mt-0.5">
                       <span className="truncate">{card.type.replace(' Monster', '')}</span>
                       {card.level !== undefined && (
                         <span className="font-mono bg-surface border border-border-subtle px-1 rounded-sm shrink-0">
                           {card.type.includes('XYZ') ? 'Rank' : 'Lvl'} {card.level}
                         </span>
                       )}
                       {card.linkval !== undefined && (
                         <span className="font-mono bg-surface border border-border-subtle px-1 rounded-sm shrink-0 text-primary">
                           Link {card.linkval}
                         </span>
                       )}
                     </div>
                     {(card.atk !== undefined || card.def !== undefined || card.linkval !== undefined) && (
                       <div className="text-[10px] font-mono text-primary-light flex gap-2 mt-1">
                         {card.atk !== undefined && <span>ATK:{card.atk}</span>}
                         {card.def !== undefined && <span>DEF:{card.def}</span>}
                       </div>
                     )}
                   </div>
                   <div className="p-1.5 rounded bg-primary/20 text-primary-light md:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                     <Plus size={16} />
                   </div>
                 </div>
               )})
            ) : debouncedQuery ? (
               <div className="p-4 text-center text-muted">No cards found.</div>
            ) : (
               <div className="p-4 text-center text-muted">Type to search cards.</div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!selectedCard}
        onClose={() => setSelectedCard(null)}
        onConfirm={handleAddLocalCard}
        title="Add to Deck"
        description={activeDeck ? `Add to ${activeDeck.name}?` : "No active deck selected."}
        card={selectedCard}
      />

      {/* Navigation Blocker Dialog */}
      <ConfirmModal
        isOpen={blocker.state === "blocked"}
        onClose={() => blocker.reset?.()}
        onConfirm={() => blocker.proceed?.()}
        title="Unsaved Changes"
        description="You have unsaved changes in your deck builder. Do you want to leave without saving?"
      />
    </div>
  );
}

