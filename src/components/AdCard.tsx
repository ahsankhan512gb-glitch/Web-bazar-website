import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { Ad } from '../types';
import { formatDistanceToNow } from 'date-fns';

interface AdCardProps {
  ad: Ad;
}

export const AdCard: React.FC<AdCardProps> = ({ ad }) => {
  const formattedPrice = new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(ad.price);

  return (
    <Link 
      to={`/ad/${ad.id}`} 
      className="group bg-white border border-gray-200 rounded-[4px] overflow-hidden hover:shadow-lg transition-all flex flex-col h-full relative"
    >
      <div className="relative aspect-video bg-gray-50 overflow-hidden">
        <img 
          src={ad.images[0] || 'https://images.unsplash.com/photo-1594122230689-45899d9e6f69?auto=format&fit=crop&q=80&w=400'} 
          alt={ad.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-2 left-2 bg-yellow-400 text-[#002f34] text-[10px] font-black px-2 py-0.5 rounded shadow-sm uppercase tracking-tighter">
          Featured
        </div>
      </div>

      <div className="p-3 flex flex-col flex-grow">
        <div className="flex items-center justify-between mb-1">
          <div className="font-black text-xl text-[#002f34] tracking-tighter">
            {formattedPrice}
          </div>
          <Heart className="w-5 h-5 text-gray-300 hover:text-red-500 cursor-pointer" />
        </div>
        <h3 className="text-gray-600 text-sm line-clamp-1 mb-4">
          {ad.title}
        </h3>
        
        <div className="mt-auto flex justify-between items-center text-[10px] text-gray-400 font-bold uppercase tracking-tight">
          <span className="truncate max-w-[60%]">{ad.location}</span>
          <span>{ad.createdAt ? formatDistanceToNow(ad.createdAt.toDate(), { addSuffix: true }) : ''}</span>
        </div>
      </div>
    </Link>
  );
};
