import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface YugiohCard {
  id: number;
  name: string;
  type: string;
  frameType: string;
  desc: string;
  atk?: number;
  def?: number;
  level?: number;
  linkval?: number;
  race: string;
  attribute?: string;
  archetype?: string;
  card_images: {
    id: number;
    image_url: string;
    image_url_small: string;
    image_url_cropped: string;
  }[];
  card_prices: {
    cardmarket_price: string;
    tcgplayer_price: string;
    ebay_price: string;
    amazon_price: string;
    coolstuffinc_price: string;
  }[];
}

interface DeckCard extends YugiohCard {
  deckId: string; // unique id per card instance in deck
}

interface Deck {
  id: string;
  name: string;
  cards: DeckCard[];
  createdAt: number;
}

interface AppState {
  favorites: YugiohCard[];
  setFavorites: (favorites: YugiohCard[]) => void;
  addFavorite: (card: YugiohCard) => void;
  removeFavorite: (cardId: number) => void;
  isFavorite: (cardId: number) => boolean;

  decks: Deck[];
  setDecks: (decks: Deck[]) => void;
  currentDeckId: string | null;
  createDeck: (name: string) => void;
  deleteDeck: (id: string) => void;
  selectDeck: (id: string) => void;
  addCardToDeck: (deckId: string, card: YugiohCard) => void;
  removeCardFromDeck: (deckId: string, deckCardId: string) => void;
  
  recentlyViewed: YugiohCard[];
  addRecentlyViewed: (card: YugiohCard) => void;
}

export const useAppStore = create<AppState>()(
  (set, get) => ({
    favorites: [],
    setFavorites: (favorites: YugiohCard[]) => set({ favorites }),
    addFavorite: (card) => set((state) => ({ favorites: [...state.favorites, card] })),
    removeFavorite: (cardId) =>
      set((state) => ({ favorites: state.favorites.filter((c) => c.id !== cardId) })),
    isFavorite: (cardId) => get().favorites.some((c) => c.id === cardId),

    decks: [],
    setDecks: (decks: Deck[]) => set({ decks }),
    currentDeckId: null,
    createDeck: (name) =>
      set((state) => ({
        decks: [
          ...state.decks,
          { id: Date.now().toString(), name, cards: [], createdAt: Date.now() },
        ],
      })),
    deleteDeck: (id) =>
      set((state) => ({
        decks: state.decks.filter((d) => d.id !== id),
        currentDeckId: state.currentDeckId === id ? null : state.currentDeckId,
      })),
    selectDeck: (id) => set({ currentDeckId: id }),
    addCardToDeck: (deckId, card) =>
      set((state) => ({
        decks: state.decks.map((deck) =>
          deck.id === deckId
            ? {
                ...deck,
                cards: [
                  ...deck.cards,
                  { ...card, deckId: `${card.id}-${Date.now()}` },
                ],
              }
            : deck
        ),
      })),
    removeCardFromDeck: (deckId, deckCardId) =>
      set((state) => ({
        decks: state.decks.map((deck) =>
          deck.id === deckId
            ? { ...deck, cards: deck.cards.filter((c) => c.deckId !== deckCardId) }
            : deck
        ),
      })),

    recentlyViewed: [],
    addRecentlyViewed: (card) =>
      set((state) => {
        const filtered = state.recentlyViewed.filter((c) => c.id !== card.id);
        return { recentlyViewed: [card, ...filtered].slice(0, 20) };
      }),
  })
);
