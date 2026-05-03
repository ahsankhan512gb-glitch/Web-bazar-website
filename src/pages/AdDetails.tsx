import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, increment, collection, addDoc, serverTimestamp, query, where, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Ad, OperationType } from '../types';
import { handleFirestoreError } from '../errorHandling';
import { useUser } from '../components/UserProvider';
import { MapPin, User, Calendar, Share2, Heart, MessageCircle, Phone, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';

export const AdDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const [ad, setAd] = useState<Ad | null>(null);
  const [seller, setSeller] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [actionLoading, setActionLoading] = useState(false);

  const startChat = async () => {
    if (!user) return alert('Please login to chat with the seller');
    if (user.uid === ad?.userId) return alert('You cannot chat with yourself');

    try {
      // Check if conversation already exists
      const q = query(
        collection(db, 'conversations'),
        where('adId', '==', id),
        where('participants', 'array-contains', user.uid)
      );
      const snapshot = await getDocs(q);
      
      let convId;
      if (snapshot.empty) {
        // Create new
        const docRef = await addDoc(collection(db, 'conversations'), {
          adId: id,
          participants: [user.uid, ad?.userId],
          lastMessage: '',
          updatedAt: serverTimestamp()
        });
        convId = docRef.id;
      } else {
        convId = snapshot.docs[0].id;
      }
      
      navigate('/chat');
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleStatus = async () => {
    if (!ad) return;
    const newStatus = ad.status === 'active' ? 'inactive' : 'active';
    setActionLoading(true);
    try {
      await updateDoc(doc(db, 'ads', ad.id!), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      setAd({ ...ad, status: newStatus });
      alert(`Ad ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      alert("Failed to update ad status.");
      handleFirestoreError(error, OperationType.UPDATE, `ads/${ad.id}`);
    } finally {
      setActionLoading(false);
    }
  };

  useEffect(() => {
    const fetchAd = async () => {
      if (!id) return;
      try {
        const adSnap = await getDoc(doc(db, 'ads', id));
        if (adSnap.exists()) {
          const adData = { id: adSnap.id, ...adSnap.data() } as Ad;
          setAd(adData);
          
          // Increment views
          updateDoc(doc(db, 'ads', id), { views: increment(1) });

          // Fetch seller info
          const sellerSnap = await getDoc(doc(db, 'users', adData.userId));
          if (sellerSnap.exists()) {
            setSeller(sellerSnap.data());
          }
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `ads/${id}`);
      } finally {
        setLoading(false);
      }
    };
    fetchAd();
  }, [id]);

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!ad) return <div className="p-8 text-center text-red-500 font-bold">Ad not found</div>;

  const formattedPrice = new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
  }).format(ad.price);

  return (
    <div className="bg-[#f2f4f5] min-h-screen py-4 md:py-8 text-[#002f34]">
      <div className="w-full max-w-7xl mx-auto px-2 md:px-4">
        {/* Ad Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Media & Description */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-black rounded-[4px] overflow-hidden aspect-video flex items-center justify-center border border-gray-200 shadow-sm relative group">
              <img 
                src={ad.images[activeImageIndex] || 'https://images.unsplash.com/photo-1594122230689-45899d9e6f69?auto=format&fit=crop&q=80&w=800'} 
                alt={ad.title} 
                className="max-w-full max-h-full object-contain"
                referrerPolicy="no-referrer"
              />
              
              {ad.images.length > 1 && (
                <>
                  <button 
                    onClick={() => setActiveImageIndex(prev => (prev > 0 ? prev - 1 : ad.images.length - 1))}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 p-2 rounded-full text-white backdrop-blur-md transition-all opacity-0 group-hover:opacity-100"
                  >
                    <ArrowLeft className="w-6 h-6" />
                  </button>
                  <button 
                    onClick={() => setActiveImageIndex(prev => (prev < ad.images.length - 1 ? prev + 1 : 0))}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 p-2 rounded-full text-white backdrop-blur-md transition-all opacity-0 group-hover:opacity-100"
                  >
                    <ArrowLeft className="w-6 h-6 rotate-180" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {ad.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto py-2 scrollbar-hide">
                {ad.images.map((img, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`shrink-0 w-20 h-16 rounded-[4px] border-2 overflow-hidden transition-all ${idx === activeImageIndex ? 'border-teal-600' : 'border-transparent opacity-60'}`}
                  >
                    <img src={img} className="w-full h-full object-cover" alt="" />
                  </button>
                ))}
              </div>
            )}

            <div className="bg-white p-6 md:p-8 rounded-[4px] shadow-sm border border-gray-200">
              <h2 className="text-2xl font-bold mb-6 uppercase tracking-tight text-[#002f34]">Description</h2>
              <div className="text-gray-700 text-base whitespace-pre-wrap leading-relaxed">
                {ad.description}
              </div>
            </div>
            
            <div className="bg-white p-6 md:p-8 rounded-[4px] shadow-sm border border-gray-200">
               <div className="flex items-center justify-between font-bold text-gray-500 text-xs mb-4 uppercase tracking-widest">
                  <span>Ad ID: {ad.id.slice(0, 8)}</span>
                  <button className="flex items-center gap-2 hover:text-[#002f34]"><Share2 className="w-4 h-4" /> Report this ad</button>
               </div>
            </div>
          </div>

          {/* Right Column: Pricing & Seller Info */}
          <div className="space-y-4">
            <div className="bg-white p-6 md:p-8 rounded-[4px] shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <span className="text-3xl font-black text-[#002f34]">{formattedPrice}</span>
                <div className="flex gap-4 text-gray-500">
                  <button className="hover:text-teal-600 transition-colors"><Share2 className="w-5 h-5" /></button>
                  <button className="hover:text-red-500 transition-colors"><Heart className="w-5 h-5" /></button>
                </div>
              </div>
              <h1 className="text-xl text-gray-600 font-medium mb-6 leading-tight">{ad.title}</h1>
              <div className="flex items-center justify-between text-[11px] text-gray-400 font-bold uppercase tracking-widest border-t border-gray-100 pt-6">
                <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {ad.location}</span>
                <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {ad.createdAt ? format(ad.createdAt.toDate(), 'MMM d, yyyy') : ''}</span>
              </div>
            </div>

            <div className="bg-white p-6 md:p-8 rounded-[4px] shadow-sm border border-gray-200 text-center">
              <h3 className="text-[12px] font-black text-gray-400 uppercase tracking-widest mb-6">Seller Details</h3>
              <div className="flex flex-col items-center">
                <img src={seller?.photoURL || ''} alt="" className="w-20 h-20 rounded-full border-2 border-teal-100 mb-4" referrerPolicy="no-referrer" />
                <h4 className="font-black text-xl text-[#002f34] mb-1">{seller?.displayName || 'Unknown Seller'}</h4>
                <p className="text-[11px] text-gray-400 font-bold uppercase mb-8">Member since {seller?.createdAt ? format(seller.createdAt.toDate(), 'MMM yyyy') : ''}</p>
              </div>
              
              <button className="w-full bg-[#002f34] text-white font-black py-4 rounded-[4px] mb-4 flex items-center justify-center gap-3 hover:bg-[#003f46] transition-all text-sm tracking-tight">
                <Phone className="w-5 h-5" /> Phone Number
              </button>
              <button 
                onClick={startChat}
                className="w-full bg-white border-2 border-[#002f34] text-[#002f34] font-black py-4 rounded-[4px] flex items-center justify-center gap-3 hover:bg-teal-50 transition-all text-sm tracking-tight"
              >
                <MessageCircle className="w-5 h-5" /> Chat
              </button>

              {user?.uid === ad?.userId && (
                <div className="mt-8 pt-8 border-t border-gray-100 flex flex-col gap-3">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Manage your ad</h4>
                  <button 
                    onClick={handleToggleStatus}
                    disabled={actionLoading}
                    className="w-full bg-teal-600 text-white font-black py-3 rounded-[4px] text-xs uppercase tracking-widest hover:bg-teal-700 transition-all disabled:opacity-50"
                  >
                    {actionLoading ? '...' : ad.status === 'active' ? 'Deactivate Ad' : 'Activate Ad'}
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white p-6 md:p-8 rounded-[4px] shadow-sm border border-gray-200">
              <h3 className="text-[12px] font-black text-[#002f34] uppercase tracking-widest mb-4">Posted In</h3>
              <div className="flex items-center gap-2 text-gray-500 font-medium text-sm">
                <MapPin className="w-5 h-5 text-teal-600" />
                <span>{ad.location}, Pakistan</span>
              </div>
              <div className="mt-4 aspect-square bg-gray-100 rounded-[4px] border border-gray-200">
                {/* Map placeholder */}
                <img src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&q=80&w=400" className="w-full h-full object-cover grayscale opacity-30" alt="Map" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
