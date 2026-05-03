import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../components/UserProvider';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Ad, OperationType } from '../types';
import { handleFirestoreError } from '../errorHandling';
import { AdCard } from '../components/AdCard';

export const MyAds = () => {
  const { user } = useUser();
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyAds = async () => {
      if (!user) return;
      try {
        const q = query(
          collection(db, 'ads'),
          where('userId', '==', user.uid)
        );
        const snapshot = await getDocs(q);
        let adsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ad));
        
        // Local sort to avoid index requirement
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
    fetchMyAds();
  }, [user]);

  if (!user) return <div className="p-8 text-center">Please login to view your ads.</div>;

  return (
    <div className="bg-[#f2f4f5] min-h-screen py-16 text-[#002f34]">
      <div className="container mx-auto px-4">
        <div className="flex items-center mb-12">
          <h1 className="text-3xl font-black text-[#002f34] uppercase tracking-tighter">My Ads</h1>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white animate-pulse h-64 rounded-[4px] border border-gray-200" />
            ))}
          </div>
        ) : ads.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-[4px] border border-gray-200 shadow-sm">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl opacity-50">
              📭
            </div>
            <h2 className="text-xl font-bold text-gray-500 mb-6 uppercase tracking-widest leading-none">You haven't posted anything yet</h2>
            <Link to="/post" className="inline-block bg-[#002f34] text-white px-10 py-4 rounded-[4px] font-black hover:bg-[#003f46] transition-all shadow-lg">
              Post your first ad
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {ads.map(ad => (
              <AdCard key={ad.id} ad={ad} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
