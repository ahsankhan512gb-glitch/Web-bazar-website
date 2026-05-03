import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Ad, OperationType } from '../types';
import { handleFirestoreError } from '../errorHandling';
import { AdCard } from '../components/AdCard';
import { useUser } from '../components/UserProvider';
import { motion } from 'motion/react';

export const CategoryPage = () => {
  const { categoryName } = useParams();
  const { selectedCity } = useUser();
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategoryAds = async () => {
      setLoading(true);
      try {
        let q = query(
          collection(db, 'ads'),
          where('status', '==', 'active'),
          where('category', '==', categoryName)
        );

        const snapshot = await getDocs(q);
        let adsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ad));
        
        // Local filtering for location to avoid composite index requirement
        if (selectedCity !== 'Pakistan') {
          adsData = adsData.filter(ad => ad.location === selectedCity);
        }

        // Date sort
        adsData.sort((a, b) => {
          const timeA = (a.createdAt as any)?.seconds || 0;
          const timeB = (b.createdAt as any)?.seconds || 0;
          return timeB - timeA;
        });

        setAds(adsData);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'ads');
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryAds();
  }, [categoryName, selectedCity]);

  return (
    <div className="bg-[#f2f4f5] min-h-screen py-10">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-[#002f34] uppercase tracking-tight">
            Ads in {categoryName}
            {selectedCity !== 'Pakistan' && <span className="text-teal-600 ml-2">in {selectedCity}</span>}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{ads.length} ads currently active</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 md:gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white animate-pulse h-72 rounded-[4px] border border-gray-200" />
            ))}
          </div>
        ) : ads.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[4px] border border-gray-200 shadow-sm">
             <img src="https://www.olx.com.pk/assets/no-ads.af3ba8ad.png" alt="No ads" className="w-32 mx-auto mb-6 opacity-50" />
             <h2 className="text-lg font-bold text-[#002f34]">No ads found in this category</h2>
             <p className="text-gray-500 mt-2 text-sm">Be the first one to post an ad here!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
            {ads.map((ad) => (
              <motion.div 
                key={ad.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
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
