import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchCards, FetchCardsParams } from '../lib/api';
import { YugiohCard, useAppStore } from '../store/useAppStore';
import { CardItem } from '../components/yugioh/CardItem';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Loader2, Search, SlidersHorizontal } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';

export default function SearchPage({ isFavoritesView = false }: { isFavoritesView?: boolean }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { favorites } = useAppStore();
  
  const initialQuery = searchParams.get('fname') || '';
  const [query, setQuery] = useState(initialQuery);
  const debouncedQuery = useDebounce(query, 500);

  const [cards, setCards] = useState<YugiohCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  // Filters state
  const [type, setType] = useState(searchParams.get('type') || '');
  const [attribute, setAttribute] = useState(searchParams.get('attribute') || '');
  const [race, setRace] = useState(searchParams.get('race') || '');
  const [level, setLevel] = useState(searchParams.get('level') || '');

  useEffect(() => {
    if (isFavoritesView) {
      // client-side filter
      let filtered = favorites;
      if (debouncedQuery) {
        filtered = filtered.filter((c) => c.name.toLowerCase().includes(debouncedQuery.toLowerCase()));
      }
      setCards(filtered);
      return;
    }

    async function loadCards() {
      setLoading(true);
      try {
        const params: FetchCardsParams = { num: 40, offset: 0 };
        if (debouncedQuery) params.fname = debouncedQuery;
        if (type) params.type = type;
        if (attribute) params.attribute = attribute;
        if (race) params.race = race;
        const levelNum = parseInt(level);
        if (!isNaN(levelNum)) params.level = levelNum;

        const res = await fetchCards(params);
        setCards(res.data || []);
      } catch (err) {
        console.error(err);
        setCards([]);
      } finally {
        setLoading(false);
      }
    }
    loadCards();
    
    // Update URL params
    const newParams = new URLSearchParams();
    if (debouncedQuery) newParams.set('fname', debouncedQuery);
    if (type) newParams.set('type', type);
    if (attribute) newParams.set('attribute', attribute);
    if (race) newParams.set('race', race);
    if (level) newParams.set('level', level);
    setSearchParams(newParams, { replace: true });

  }, [debouncedQuery, type, attribute, race, level, isFavoritesView, favorites, setSearchParams]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-serif uppercase tracking-wider">{isFavoritesView ? 'Your Favorites' : 'Card Database'}</h1>
        <p className="text-muted mt-2">
          {isFavoritesView ? 'Manage your saved cards' : 'Search and filter the Yu-Gi-Oh! card database.'}
        </p>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted h-4 w-4" />
          <Input
            type="text"
            placeholder="Search by name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 h-11 bg-surface border-border-subtle"
          />
        </div>
        {!isFavoritesView && (
          <Button
            variant={showFilters ? 'default' : 'outline'}
            onClick={() => setShowFilters(!showFilters)}
            className="h-11 px-4 gap-2"
          >
            <SlidersHorizontal size={18} />
            Filters
          </Button>
        )}
      </div>

      {!isFavoritesView && showFilters && (
        <div className="p-4 bg-surface rounded-xl border border-border-subtle grid grid-cols-2 md:grid-cols-4 gap-4 shadow-sm">
          <div>
            <label className="text-xs font-semibold uppercase text-muted mb-1 block">Card Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-background border border-border-subtle text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/50"
            >
              <option value="">Any</option>
              <option value="Monster">Monster</option>
              <option value="Spell Card">Spell Card</option>
              <option value="Trap Card">Trap Card</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-muted mb-1 block">Attribute</label>
            <select
              value={attribute}
              onChange={(e) => setAttribute(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-background border border-border-subtle text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/50"
            >
              <option value="">Any</option>
              <option value="DARK">DARK</option>
              <option value="LIGHT">LIGHT</option>
              <option value="EARTH">EARTH</option>
              <option value="WATER">WATER</option>
              <option value="FIRE">FIRE</option>
              <option value="WIND">WIND</option>
              <option value="DIVINE">DIVINE</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-muted mb-1 block">Race (Subtype)</label>
            <select
              value={race}
              onChange={(e) => setRace(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-background border border-border-subtle text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/50"
            >
              <option value="">Any</option>
              <option value="Spellcaster">Spellcaster</option>
              <option value="Dragon">Dragon</option>
              <option value="Machine">Machine</option>
              <option value="Warrior">Warrior</option>
              <option value="Fiend">Fiend</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-muted mb-1 block">Level/Rank/Link</label>
            <Input
              type="number"
              min="1"
              max="13"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              placeholder="e.g. 4"
              className="bg-background"
            />
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : cards.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
          {cards.map((card, i) => (
            <CardItem key={card.id} card={card} index={i % 20} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col h-64 items-center justify-center text-muted">
          <p>No cards found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}
