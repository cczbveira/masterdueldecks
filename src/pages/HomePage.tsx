import { useEffect, useState } from 'react';
import { fetchCards } from '../lib/api';
import { YugiohCard } from '../store/useAppStore';
import { CardItem } from '../components/yugioh/CardItem';
import { Loader2, TrendingUp, Sparkles, Clock, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export default function HomePage() {
  const [trending, setTrending] = useState<YugiohCard[]>([]);
  const [newArrivals, setNewArrivals] = useState<YugiohCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      try {
        // Fetch new cards
        const resNew = await fetchCards({ sort: 'new', num: 10 });
        setNewArrivals(resNew.data || []);
        
        // Fetch some generic popular cards (blue-eyes etc) or sort by views if possible.
        // The API doesn't have a reliable 'trending' sort, so we fetch generic high-atk / popular archetype
        const resTrending = await fetchCards({ archetype: 'Blue-Eyes', num: 10 });
        setTrending(resTrending.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?fname=${encodeURIComponent(searchQuery)}`);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section */}
      <section className="relative rounded-2xl overflow-hidden bg-surface border border-border-subtle p-8 md:p-16 flex flex-col items-center text-center shadow-lg">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold font-serif tracking-normal text-white leading-[1.1] uppercase">
            Build Your Ultimate <span className="text-primary">Master Deck</span>
          </h1>
          <p className="text-lg text-muted max-w-xl mx-auto">
            Explore over 12,000+ Yu-Gi-Oh! cards. Filter by advanced stats, manage your favorites, and construct tournament-ready decks.
          </p>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4 pt-6 w-full max-w-lg mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted h-5 w-5 z-10" />
              <input
                type="text"
                placeholder="Search any card..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-12 pl-10 pr-4 rounded-lg bg-background border border-border-subtle focus:border-primary focus:ring-2 focus:ring-primary/50 outline-none transition-all placeholder:text-muted shadow-sm"
              />
            </div>
            <Button size="lg" type="submit" className="h-12 px-8 rounded-lg shrink-0">
              Search
            </Button>
          </form>
        </div>
      </section>

      {/* Trending Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="text-primary h-5 w-5" />
            <h2 className="text-2xl font-semibold">Trending Archetypes</h2>
          </div>
          <Link to="/search" className="inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold transition-colors hover:bg-white/5 text-muted hover:text-white px-4 py-2">
            View All
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
          {trending.map((card, i) => (
            <CardItem key={card.id} card={card} index={i} />
          ))}
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="text-primary h-5 w-5" />
            <h2 className="text-2xl font-semibold">New Arrivals</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
          {newArrivals.map((card, i) => (
            <CardItem key={card.id} card={card} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
