import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Ad, OperationType } from '../types';
import { handleFirestoreError } from '../errorHandling';
import { AdCard } from '../components/AdCard';
import { motion } from 'motion/react';

export const Search = () => {
  const [searchParams] = useSearchParams();
  const queryText = searchParams.get('q') || '';
  const city = searchParams.get('city') || 'Pakistan';
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSearchResults = async () => {
      setLoading(true);
      try {
        let q = query(
          collection(db, 'ads'),
          where('status', '==', 'active')
        );

        const snapshot = await getDocs(q);
        let results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ad));
        
        // Local filtering for location
        if (city !== 'Pakistan') {
          results = results.filter(ad => ad.location === city);
        }

        // Simple client-side search for title
        if (queryText) {
          results = results.filter(ad => 
            ad.title.toLowerCase().includes(queryText.toLowerCase()) ||
            ad.description.toLowerCase().includes(queryText.toLowerCase())
          );
        }

        setAds(results);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'ads');
      } finally {
        setLoading(false);
      }
    };

    fetchSearchResults();
  }, [queryText, city]);

  return (
    <div className="bg-[#f2f4f5] min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-xl font-bold text-[#002f34]">
            {queryText ? `Results for "${queryText}"` : 'Search Results'}
            {city !== 'Pakistan' && ` in ${city}`}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{ads.length} ads found</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white animate-pulse h-72 rounded-[4px] border border-gray-200" />
            ))}
          </div>
        ) : ads.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[4px] border border-gray-200">
             <div className="text-4xl mb-4">🔍</div>
             <h2 className="text-lg font-bold text-[#002f34]">No matching ads found</h2>
             <p className="text-gray-500 mt-2 text-sm">Try searching with a different keyword or location.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
            {ads.map((ad) => (
              <motion.div 
                key={ad.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <AdCard ad={ad} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
