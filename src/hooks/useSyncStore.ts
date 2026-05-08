import { useEffect } from 'react';
import { useAuth } from './useAuth';
import { useAppStore } from '../store/useAppStore';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, doc, setDoc, deleteDoc, serverTimestamp, writeBatch } from 'firebase/firestore';

export function useSyncStore() {
  const { user } = useAuth();
  const setFavorites = useAppStore((state) => state.setFavorites);
  const setDecks = useAppStore((state) => state.setDecks);
  
  // Sync favorites
  useEffect(() => {
    if (!user) {
      setFavorites([]);
      return;
    }

    const q = query(collection(db, 'favorites'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const favorites = snapshot.docs.map(doc => doc.data().cardData);
      setFavorites(favorites);
    });

    return () => unsubscribe();
  }, [user, setFavorites]);

  // Sync decks
  useEffect(() => {
    if (!user) {
      setDecks([]);
      return;
    }

    const q = query(collection(db, 'decks'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const decks = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data.name,
          cards: data.cards,
          createdAt: data.createdAt?.toMillis() || Date.now(),
        };
      });
      setDecks(decks);
    });

    return () => unsubscribe();
  }, [user, setDecks]);
}

export async function syncAddFavorite(userId: string, card: any) {
  const favoriteId = `${userId}_${card.id}`;
  await setDoc(doc(db, 'favorites', favoriteId), {
    userId,
    cardId: card.id,
    cardData: card,
    createdAt: serverTimestamp()
  });
}

export async function syncRemoveFavorite(userId: string, cardId: number) {
  const favoriteId = `${userId}_${cardId}`;
  await deleteDoc(doc(db, 'favorites', favoriteId));
}

export async function syncCreateDeck(userId: string, name: string) {
  const deckRef = doc(collection(db, 'decks'));
  await setDoc(deckRef, {
    userId,
    name,
    cards: [],
    createdAt: serverTimestamp()
  });
}

export async function syncDeleteDeck(deckId: string) {
  await deleteDoc(doc(db, 'decks', deckId));
}

export async function syncUpdateDeck(deckId: string, cards: any[], name?: string) {
  const updateData: any = { cards };
  if (name) updateData.name = name;
  await setDoc(doc(db, 'decks', deckId), updateData, { merge: true });
}
