import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../components/UserProvider';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { PAKISTAN_CITIES, CATEGORIES } from '../constants';
import { Camera, MapPin, Loader2 } from 'lucide-react';
import { handleFirestoreError } from '../errorHandling';
import { OperationType } from '../types';

export const PostAd = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    location: '',
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            
            // Max 1200px for stability
            const MAX_SIZE = 1200;
            if (width > height) {
              if (width > MAX_SIZE) {
                height *= MAX_SIZE / width;
                width = MAX_SIZE;
              }
            } else {
              if (height > MAX_SIZE) {
                width *= MAX_SIZE / height;
                height = MAX_SIZE;
              }
            }
            
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);
            
            const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6); // 0.6 quality
            setImagePreviews(prev => [...prev, compressedBase64].slice(0, 12));
          };
          img.src = reader.result as string;
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return alert('Please login first');
    if (imagePreviews.length === 0) return alert('Please add at least one photo');

    setLoading(true);
    try {
      await addDoc(collection(db, 'ads'), {
        userId: user.uid,
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
        location: formData.location,
        images: imagePreviews,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        status: 'active',
        views: 0
      });
      navigate('/');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'ads');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 bg-[#f2f4f5]">
        <h2 className="text-2xl font-black mb-4 text-[#002f34]">Please login to start selling</h2>
        <button 
          onClick={() => navigate('/')}
          className="bg-[#002f34] text-white px-8 py-3 rounded-[4px] font-bold hover:bg-[#003f46]"
        >
          Back to Home
        </button>
      </div>
    );
  }

  if (!user.emailVerified) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 bg-[#f2f4f5]">
        <h2 className="text-2xl font-black mb-2 text-[#002f34]">Email Verification Required</h2>
        <p className="text-gray-600 mb-6 text-center max-w-sm">Please verify your email address to post ads on OLX. Check your inbox for a verification link.</p>
        <button 
          onClick={() => navigate('/')}
          className="bg-[#002f34] text-white px-8 py-3 rounded-[4px] font-bold hover:bg-[#003f46]"
        >
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#f2f4f5] min-h-screen py-12 text-[#002f34]">
      <div className="max-w-3xl mx-auto px-4">
        <h1 className="text-3xl font-black text-[#002f34] mb-8 uppercase text-center tracking-tighter">
          Post Your Ad
        </h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-[4px] shadow-sm border border-gray-200 overflow-hidden">
          {/* Photos */}
          <div className="p-8 border-b border-gray-100 bg-[#f7f8f8]">
            <h3 className="font-bold text-base uppercase tracking-tight text-[#002f34] mb-6">Upload Images</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
              {imagePreviews.map((img, index) => (
                <div key={index} className="aspect-square rounded-[4px] overflow-hidden relative border border-gray-200 group">
                  <img src={img} alt="Preview" className="w-full h-full object-cover" />
                  <button 
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 bg-black/60 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                  </button>
                </div>
              ))}
              
              <label className="aspect-square bg-white border-2 border-dashed border-gray-300 rounded-[4px] flex flex-col items-center justify-center text-gray-400 hover:border-teal-500 hover:text-teal-500 cursor-pointer transition-all group overflow-hidden">
                <Camera className="w-8 h-8 mb-2" />
                <span className="text-[11px] font-bold uppercase tracking-tight">Add Photo</span>
                <input 
                  type="file" 
                  accept="image/*"
                  multiple
                  className="hidden" 
                  onChange={handleImageChange}
                />
              </label>
            </div>
            <p className="text-[10px] text-gray-400 mt-4 font-bold uppercase tracking-widest">
              Add multiple photos. Note: Large files may slow down posting.
            </p>
          </div>

          <div className="p-8 space-y-8">
            <div>
              <label className="block text-[12px] font-bold text-gray-500 uppercase tracking-widest mb-3">Ad Title</label>
              <input 
                type="text" 
                name="title"
                required
                className="w-full border-2 border-gray-100 rounded-[4px] px-4 py-3 text-sm outline-none focus:border-[#002f34] transition-colors"
                placeholder="What are you selling?"
                value={formData.title}
                onChange={handleChange}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-[12px] font-bold text-gray-500 uppercase tracking-widest mb-3">Category</label>
                <select 
                  name="category"
                  required
                  className="w-full border-2 border-gray-100 rounded-[4px] px-4 py-3 text-sm outline-none focus:border-[#002f34] transition-all bg-white cursor-pointer"
                  value={formData.category}
                  onChange={handleChange}
                >
                  <option value="">Select Category</option>
                  {CATEGORIES.map(cat => (
                    <option key={cat.name} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-bold text-gray-500 uppercase tracking-widest mb-3">Price (PKR)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">Rs</span>
                  <input 
                    type="number" 
                    name="price"
                    required
                    className="w-full border-2 border-gray-100 rounded-[4px] pl-12 pr-4 py-3 text-sm outline-none focus:border-[#002f34] transition-colors"
                    placeholder="Enter Price"
                    value={formData.price}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-gray-500 uppercase tracking-widest mb-3">Confirm your location</label>
              <select 
                name="location"
                required
                className="w-full border-2 border-gray-100 rounded-[4px] px-4 py-3 text-sm outline-none focus:border-[#002f34] transition-all bg-white cursor-pointer"
                value={formData.location}
                onChange={handleChange}
              >
                <option value="">Select City</option>
                {PAKISTAN_CITIES.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-gray-500 uppercase tracking-widest mb-3">Description</label>
              <textarea 
                name="description"
                required
                rows={6}
                className="w-full border-2 border-gray-100 rounded-[4px] px-4 py-3 text-sm outline-none focus:border-[#002f34] transition-colors resize-none"
                placeholder="Include condition, features and reason for selling"
                value={formData.description}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="p-8 bg-[#f7f8f8] border-t border-gray-100">
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#002f34] text-white font-black py-4 rounded-[4px] hover:bg-[#003f46] transition-all flex items-center justify-center gap-3 disabled:opacity-50 text-base"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'Post now'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
