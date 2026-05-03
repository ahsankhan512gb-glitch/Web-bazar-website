import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, getDocs, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Ad, OperationType } from '../types';
import { handleFirestoreError } from '../errorHandling';
import { AdCard } from '../components/AdCard';
import { motion } from 'motion/react';
import { CATEGORIES } from '../constants';
import { Link } from 'react-router-dom';

import { useUser } from '../components/UserProvider';

export const Home = () => {
  const { selectedCity } = useUser();
  const [recentAds, setRecentAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAds = async () => {
      setLoading(true);
      try {
        // We only use 'status' in the server-side query to minimize index requirements
        // Adding more 'where' clauses like 'location' would require composite indexes
        let q = query(
          collection(db, 'ads'),
          where('status', '==', 'active'),
          limit(100) // Fetch a bit more to allow local filtering
        );

        const snapshot = await getDocs(q);
        let adsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ad));
        
        // Local filtering for location to avoid composite index requirement
        if (selectedCity !== 'Pakistan') {
          adsData = adsData.filter(ad => ad.location === selectedCity);
        }

        // Manual sort by date to avoid index requirement
        adsData.sort((a, b) => {
          const timeA = (a.createdAt as any)?.seconds || 0;
          const timeB = (b.createdAt as any)?.seconds || 0;
          return timeB - timeA;
        });

        setRecentAds(adsData.slice(0, 32)); // Show top 32 after sorting/filtering
      } catch (error) {
        console.error("Ad fetch error:", error);
        handleFirestoreError(error, OperationType.LIST, 'ads');
      } finally {
        setLoading(false);
      }
    };
    fetchAds();
  }, []);

  return (
    <div className="bg-[#f2f4f5] min-h-screen pb-12">
      {/* Hero / Banner */}
      <div className="w-full max-w-7xl mx-auto px-2 md:px-4 py-4 md:py-8">
        <div className="rounded-[4px] overflow-hidden bg-[#002f34] mb-6 md:mb-12 relative h-[240px] md:h-[400px]">
          <img 
            src="https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&q=80&w=1200" 
            alt="Hero Banner" 
            className="w-full h-full object-cover opacity-60"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 md:p-6 bg-gradient-to-t from-[#002f34]/80 to-transparent">
             <h1 className="text-2xl md:text-5xl font-black text-white uppercase tracking-tighter mb-2 md:mb-4 shadow-xl">Everything you need, right here.</h1>
             <p className="text-white/80 font-bold max-w-sm md:max-w-lg text-sm md:text-lg mb-6 md:mb-8 drop-shadow-md">The best place to buy, sell and find anything in your city.</p>
             <Link to="/post" className="bg-white text-[#002f34] px-6 md:px-10 py-3 md:py-4 rounded-[4px] font-black hover:bg-gray-100 transition-all shadow-xl active:scale-[0.98] text-xs md:text-base">
                START SELLING NOW
             </Link>
          </div>
        </div>

        {/* Categories Section */}
        <section className="mb-12 bg-white p-6 md:p-8 rounded-[4px] border border-gray-200">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl md:text-2xl font-bold text-[#002f34]">All Categories</h2>
            <Link to="/" className="text-teal-600 font-bold hover:underline">View all</Link>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-x-2 md:gap-x-4 gap-y-6 md:gap-y-10">
            {CATEGORIES.map(cat => (
              <Link key={cat.name} to={`/category/${cat.name}`} className="flex flex-col items-center group cursor-pointer text-center">
                <div className="w-20 h-20 md:w-28 md:h-28 bg-gray-50 rounded-full flex items-center justify-center group-hover:scale-105 transition-transform overflow-hidden group-hover:shadow-md border border-gray-100 group-hover:border-teal-200 shrink-0 shadow-sm">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <span className="mt-2 md:mt-3 text-[12px] md:text-sm font-bold text-[#002f34] group-hover:text-teal-600 transition-colors leading-tight truncate w-full px-1">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Fresh Recommendations */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-[#002f34]">Fresh recommendations</h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="bg-white animate-pulse h-72 rounded-[4px] border border-gray-200" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
              {recentAds.map((ad, index) => (
                <motion.div 
                  key={ad.id}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                >
                  <AdCard ad={ad} />
                </motion.div>
              ))}
            </div>
          )}
          
          <div className="mt-12 flex justify-center">
            <button className="px-6 py-3 border-2 border-[#002f34] rounded-[4px] font-bold text-[#002f34] hover:border-teal-500 transition-colors">
              Load more
            </button>
          </div>
        </section>

        {/* Brand App Section - OLX Style */}
        <div className="mt-20 bg-white border border-gray-200 rounded-[4px] overflow-hidden flex flex-col md:flex-row items-center">
           <div className="w-full md:w-1/3">
              <img src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=400" className="w-full h-full object-cover" alt="App" />
           </div>
           <div className="p-8 md:p-12 flex-1">
              <h2 className="text-3xl font-black text-[#002f34] uppercase tracking-tighter mb-4">Try the Web Bazar App</h2>
              <p className="text-gray-500 mb-8 max-w-md">Buy, sell and find anything on the go with our specialized app for Pakistan.</p>
              <div className="flex gap-4">
                 <div className="bg-[#002f34] px-4 py-2 rounded-md flex items-center gap-3 cursor-pointer">
                    <div className="text-[10px] text-gray-300 font-bold uppercase tracking-widest leading-none">Get it on <br/><span className="text-sm text-white font-black">Google Play</span></div>
                 </div>
                 <div className="bg-[#002f34] px-4 py-2 rounded-md flex items-center gap-3 cursor-pointer">
                    <div className="text-[10px] text-gray-300 font-bold uppercase tracking-widest leading-none">Download on <br/><span className="text-sm text-white font-black">App Store</span></div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
