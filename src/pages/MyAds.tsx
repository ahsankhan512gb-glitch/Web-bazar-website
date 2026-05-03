import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../components/UserProvider';
import { collection, query, where, getDocs, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Ad, OperationType } from '../types';
import { handleFirestoreError } from '../errorHandling';
import { AdCard } from '../components/AdCard';

export const MyAds = () => {
  const { user } = useUser();
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleToggleStatus = async (ad: Ad) => {
    const newStatus = ad.status === 'active' ? 'inactive' : 'active';
    setActionLoading(`status-${ad.id}`);
    try {
      await updateDoc(doc(db, 'ads', ad.id!), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      setAds(prev => prev.map(a => a.id === ad.id ? { ...a, status: newStatus } : a));
      alert(`Ad ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      console.error("Status update error:", error);
      alert("Failed to update ad status.");
      handleFirestoreError(error, OperationType.UPDATE, `ads/${ad.id}`);
    } finally {
      setActionLoading(null);
    }
  };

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
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {ads.map(ad => (
              <div key={ad.id} className="bg-white rounded-[4px] border border-gray-200 overflow-hidden group flex flex-col shadow-sm">
                <div className="relative flex-grow">
                  <Link to={`/ad/${ad.id}`} className="block">
                    <div className="aspect-video bg-gray-50 overflow-hidden relative">
                       <img 
                        src={ad.images[0] || 'https://images.unsplash.com/photo-1594122230689-45899d9e6f69?auto=format&fit=crop&q=80&w=400'} 
                        alt={ad.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-2 left-2 flex flex-col gap-2">
                        {ad.status === 'inactive' && (
                          <span className="bg-orange-500 text-white text-[10px] font-black px-2 py-1 rounded-[2px] uppercase shadow-sm">Inactive</span>
                        )}
                        {ad.status === 'sold' && (
                          <span className="bg-[#002f34] text-white text-[10px] font-black px-2 py-1 rounded-[2px] uppercase shadow-sm">Sold</span>
                        )}
                      </div>
                    </div>
                    <div className="p-3">
                      <div className="font-black text-xl text-[#002f34] tracking-tighter mb-1">
                        {new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(ad.price)}
                      </div>
                      <h3 className="text-gray-600 text-sm line-clamp-1">{ad.title}</h3>
                    </div>
                  </Link>
                </div>
                
                <div className="p-3 border-t border-gray-100 bg-gray-50/50 flex flex-col gap-2 mt-auto">
                  <button 
                    onClick={() => handleToggleStatus(ad)}
                    disabled={!!actionLoading || ad.status === 'sold'}
                    className={`w-full text-[11px] font-bold py-2 rounded-[4px] border transition-all disabled:opacity-50 ${
                      ad.status === 'active' 
                        ? 'border-gray-200 text-gray-600 hover:bg-gray-50' 
                        : 'border-teal-600 text-teal-600 hover:bg-teal-50'
                    }`}
                  >
                    {actionLoading === `status-${ad.id}` ? '...' : ad.status === 'active' ? 'Deactivate Ad' : 'Activate Ad'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
