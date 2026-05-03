import React from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../constants';

export const Categories = () => {
  return (
    <div className="bg-[#f2f4f5] min-h-screen py-16 text-[#002f34]">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-black mb-12 uppercase tracking-tighter">All Categories</h1>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {CATEGORIES.map((cat) => (
            <Link 
              key={cat.name} 
              to={`/category/${cat.name}`}
              className="bg-white p-6 rounded-[4px] border border-gray-200 shadow-sm hover:shadow-md transition-all group text-center"
            >
              <div className="w-20 h-20 mx-auto mb-4 rounded-full overflow-hidden bg-gray-50 border border-gray-100 group-hover:border-teal-300 transition-colors">
                <img 
                  src={cat.image} 
                  alt={cat.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="font-bold text-sm tracking-tight group-hover:text-teal-600 transition-colors uppercase">{cat.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
