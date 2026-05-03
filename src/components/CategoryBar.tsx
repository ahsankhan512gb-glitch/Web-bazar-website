import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { CATEGORIES } from '../constants';

export const CategoryBar = () => {
  return (
    <div className="bg-white border-b border-gray-200 shadow-sm hidden md:block">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-8 h-12 whitespace-nowrap overflow-x-auto scrollbar-hide text-[14px] font-bold text-[#002f34]">
          <span className="flex items-center gap-2 uppercase tracking-wide cursor-pointer hover:text-teal-600 transition-colors shrink-0">
            All Categories <Menu className="w-5 h-5" />
          </span>
          <div className="flex items-center gap-6 overflow-x-auto scrollbar-hide">
             {CATEGORIES.slice(0, 8).map(cat => (
                <Link 
                  key={cat.name} 
                  to={`/category/${cat.name}`} 
                  className="hover:text-teal-600 transition-colors shrink-0"
                >
                  {cat.name}
                </Link>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

