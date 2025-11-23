import { useState, useEffect } from 'react';
import { PageType } from '../App';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { useAPI } from './useAPI';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Loader2 } from 'lucide-react';
import { Pagination } from './Pagination';

interface HomePageProps {
  onNavigate: (page: PageType, data?: any) => void;
}

interface GameCardProps {
  id: string;
  title: string;
  originalPrice: number;
  discountedPrice: number;
  discount: number;
  image: string;
  onNavigate: (page: PageType, data?: any) => void;
}

function GameCard({ id, title, originalPrice, discountedPrice, discount, image, onNavigate }: GameCardProps) {
  return (
    <div 
      className="bg-[#2A2A2A] rounded-lg overflow-hidden cursor-pointer transition-all duration-300 hover:transform hover:scale-105 hover:shadow-lg relative"
      onClick={() => onNavigate('details', { gameId: id })}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onNavigate('details', { gameId: id });
        }
      }}
      aria-label={`Ver detalhes de ${title}`}
    >
      {/* Discount Badge */}
      {discount > 0 && (
        <div className="absolute top-2 right-2 z-10">
          <Badge className="bg-purple-600 text-white font-bold px-2 py-1 text-xs">
            {discount}%
          </Badge>
        </div>
      )}
      
      <ImageWithFallback
        src={image} 
        alt={`Capa do ${title}`} 
        className="w-full h-32 sm:h-40 object-cover" 
      />
      
      <div className="p-3">
        <h3 className="text-white font-medium text-sm mb-2 truncate">{title}</h3>
        <div className="flex flex-col space-y-1">
          {discount > 0 && (
            <p className="text-gray-400 line-through text-xs">R$ {originalPrice.toFixed(2)}</p>
          )}
          <p className="text-white font-bold text-sm">R$ {discountedPrice.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}

export function HomePage({ onNavigate }: HomePageProps) {
  const api = useAPI();
  const [games, setGames] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false
  });
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    loadGames(currentPage);
  }, [currentPage]);

  const loadGames = async (page: number = 1) => {
    setIsLoading(true);
    const result = await api.getGames({ page, limit: 20 });
    if (result?.success) {
      setGames(result.games || []);
      if (result.pagination) {
        setPagination(result.pagination);
      }
    }
    setIsLoading(false);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Process games into categories
  const processedGames = games.map(game => ({
    id: game.id,
    title: game.name,
    originalPrice: game.price,
    discountedPrice: game.price * 0.6, // 40% discount
    discount: 40,
    image: game.image || 'https://images.unsplash.com/photo-1625314887424-9f190599bd56?w=300&h=200&fit=crop'
  }));

  // Most Popular (by sales)
  const mostPopularGames = [...processedGames]
    .sort((a, b) => (games.find(g => g.id === b.id)?.sales || 0) - (games.find(g => g.id === a.id)?.sales || 0))
    .slice(0, 4);

  // Promotions (by rating)
  const promotions = [...processedGames]
    .sort((a, b) => (games.find(g => g.id === b.id)?.rating || 0) - (games.find(g => g.id === a.id)?.rating || 0))
    .slice(0, 4);

  // New Releases (by date)
  const newReleases = [...processedGames]
    .sort((a, b) => {
      const dateA = new Date(games.find(g => g.id === a.id)?.createdAt || 0).getTime();
      const dateB = new Date(games.find(g => g.id === b.id)?.createdAt || 0).getTime();
      return dateB - dateA;
    })
    .slice(0, 4);

  if (isLoading) {
    return (
      <div className="bg-[#1A1A1A] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Carregando jogos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#1A1A1A] min-h-screen">
      {/* Hero Banner */}
      <section className="container mx-auto px-6 py-8">
        <div 
          className="relative rounded-2xl overflow-hidden h-[300px] md:h-[400px] flex items-center justify-start"
          style={{
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6)), url('https://images.unsplash.com/photo-1732631486925-8f7e9924f993?w=1200&h=600&fit=crop')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
          <div className="relative z-10 px-8 py-6 max-w-md">
            <h1 className="text-white font-bold text-3xl md:text-4xl mb-3 leading-tight">
              CYBERNIGHT <span className="text-gray-300">2077</span>
            </h1>
            <p className="text-gray-300 text-lg mb-6">
              Open-World RPG Masterpiece
            </p>
            <Button 
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-full transition duration-300"
              onClick={() => onNavigate('details')}
            >
              BUY NOW
            </Button>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-6 pb-12">
        {/* Most Popular */}
        <section className="mb-12">
          <h2 className="text-white font-bold text-2xl mb-6 uppercase tracking-wide">Mais Populares</h2>
          {mostPopularGames.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {mostPopularGames.map((game) => (
                <GameCard key={game.id} {...game} onNavigate={onNavigate} />
              ))}
            </div>
          ) : (
            <p className="text-gray-400">Nenhum jogo disponível</p>
          )}
        </section>
        
        {/* Promotions */}
        <section className="mb-12">
          <h2 className="text-white font-bold text-2xl mb-6 uppercase tracking-wide">Promoções</h2>
          {promotions.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {promotions.map((game) => (
                <GameCard key={game.id} {...game} onNavigate={onNavigate} />
              ))}
            </div>
          ) : (
            <p className="text-gray-400">Nenhuma promoção disponível</p>
          )}
        </section>

        {/* New Releases */}
        <section className="mb-12">
          <h2 className="text-white font-bold text-2xl mb-6 uppercase tracking-wide">Lançamentos</h2>
          {newReleases.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {newReleases.map((game) => (
                <GameCard key={game.id} {...game} onNavigate={onNavigate} />
              ))}
            </div>
          ) : (
            <p className="text-gray-400">Nenhum lançamento disponível</p>
          )}
        </section>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <section className="mb-12">
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={handlePageChange}
              className="mt-8"
            />
          </section>
        )}
      </div>
    </div>
  );
}