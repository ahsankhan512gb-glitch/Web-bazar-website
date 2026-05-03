import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Plus, User, LogOut, LogIn, Menu, X, MessageCircle } from 'lucide-react';
import { useUser } from './UserProvider';
import { signInWithGoogle, logout } from '../lib/firebase';
import { PAKISTAN_CITIES, CATEGORIES } from '../constants';
import { cn } from '../lib/utils';

export const Navbar = () => {
  const { user, selectedCity, setSelectedCity } = useUser();
  const navigate = useNavigate();
  const [showLocationSelect, setShowLocationSelect] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);

  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const user = await signInWithGoogle();
      if (!user) {
        alert("Login failed. Please make sure you have added this domain to your Firebase Authorized Domains.");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Login failed. Check console for details.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      navigate('/');
      return;
    }
    navigate(`/search?q=${encodeURIComponent(searchQuery)}&city=${encodeURIComponent(selectedCity)}`);
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#f7f8f8] border-b border-gray-200 shadow-sm">
      <div className="w-full max-w-full mx-auto px-2 md:px-4">
        {/* Row 1: Logo & Actions */}
        <div className="flex items-center justify-between h-14 md:h-16 gap-2 pt-1">
          <Link to="/" className="flex items-center gap-1.5 md:gap-2 shrink-0">
             <div className="flex items-center gap-1 group">
                <div className="w-8 h-8 md:w-10 md:h-10 bg-[#002f34] rounded-[8px] flex items-center justify-center shadow-lg transform group-hover:rotate-6 transition-transform">
                   <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                </div>
                <div className="flex flex-col -gap-1">
                  <span className="text-xl md:text-2xl font-black text-[#002f34] tracking-tighter leading-none">WEB</span>
                  <span className="text-[9px] md:text-[11px] font-black text-[#002f34] tracking-[0.2em] leading-none opacity-80 uppercase">Bazar</span>
                </div>
             </div>
          </Link>

          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            {user ? (
              <div className="flex items-center gap-2 md:gap-3">
                <Link to="/chat" className="p-2 hover:bg-gray-100 rounded-full transition-colors relative">
                   <MessageCircle className="w-5 h-5 md:w-6 md:h-6 text-[#002f34]" />
                   <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-teal-500 rounded-full border-2 border-white"></span>
                </Link>
                <div className="relative">
                  <button 
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center"
                  >
                    <img src={user.photoURL || ''} alt="" className="w-8 h-8 rounded-full border border-gray-200" referrerPolicy="no-referrer" />
                  </button>
                  {showUserMenu && (
                    <div className="absolute top-10 right-0 w-48 md:w-56 bg-white border border-gray-200 rounded-[4px] shadow-2xl py-2 z-[110]">
                      <div className="px-4 py-2 border-b border-gray-100 mb-1">
                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">User</p>
                        <p className="font-bold truncate text-[#002f34] text-sm">{user.displayName}</p>
                      </div>
                      <Link to="/my-ads" className="flex items-center gap-3 px-4 py-2 hover:bg-teal-50 transition-colors text-sm font-medium">
                        <Plus className="w-4 h-4 text-gray-400" /> My Ads
                      </Link>
                      <Link to="/chat" className="flex items-center gap-3 px-4 py-2 hover:bg-teal-50 transition-colors text-sm font-medium">
                        <MessageCircle className="w-4 h-4 text-gray-400" /> Messages
                      </Link>
                      <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-red-600 hover:bg-red-50 transition-colors border-t border-gray-50 mt-1 text-sm font-medium">
                        <LogOut className="w-4 h-4" /> Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <button 
                onClick={handleLogin} 
                disabled={isLoggingIn}
                className="text-xs md:text-sm font-black text-[#002f34] uppercase border-b-2 border-[#002f34] hover:border-transparent transition-all disabled:opacity-50"
              >
                {isLoggingIn ? 'Logging in...' : 'Login'}
              </button>
            )}

            <Link 
              to="/post" 
              className="flex items-center gap-1 bg-white px-3 md:px-5 py-2 rounded-full border-[4px] border-t-[#23e5db] border-l-[#3a77ff] border-r-[#3a77ff] border-b-[#ffce32] hover:bg-gray-50 transition-all font-bold text-[11px] md:text-xs tracking-tight shadow-sm group"
            >
              <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" /> SELL
            </Link>
          </div>
        </div>

        {/* Row 2: Location & Search */}
        <div className="flex flex-col sm:flex-row items-stretch gap-2 pb-3">
          {/* Location Picker */}
          <div className="relative flex items-center h-11 bg-white border-2 border-[#002f34] rounded-[4px] px-3 focus-within:ring-2 focus-within:ring-teal-500/20 transition-all cursor-pointer sm:w-1/3"
               onClick={() => setShowLocationSelect(!showLocationSelect)}>
            <MapPin className="w-4 h-4 text-[#002f34] mr-2 shrink-0" />
            <span className="text-[13px] font-medium text-[#002f34] truncate">{selectedCity}</span>
            <div className="ml-auto">
              <svg className={`w-5 h-5 text-[#002f34] transition-transform duration-300 ${showLocationSelect ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
            </div>
            {showLocationSelect && (
              <div className="absolute top-[48px] left-[-2px] w-[calc(100%+4px)] bg-white border border-gray-200 rounded-[4px] shadow-2xl max-h-60 overflow-y-auto z-[100] animate-in fade-in slide-in-from-top-1">
                <div className="p-3 border-b border-gray-100 font-bold text-[10px] text-gray-500 uppercase tracking-widest bg-gray-50">Choose Location</div>
                <button 
                  className="w-full text-left px-4 py-3 text-xs hover:bg-teal-50 text-teal-600 font-bold transition-colors flex items-center gap-3 border-b border-gray-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedCity('Pakistan');
                    setShowLocationSelect(false);
                  }}
                >
                  <MapPin className="w-4 h-4" /> All of Pakistan
                </button>
                {PAKISTAN_CITIES.map(city => (
                  <button key={city} 
                          className="w-full text-left px-4 py-3 text-xs hover:bg-teal-50 text-[#002f34] transition-colors flex items-center gap-3"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCity(city);
                            setShowLocationSelect(false);
                          }}>
                    <MapPin className="w-3 h-3 text-gray-400" /> {city}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-grow flex items-center h-11 bg-white border-2 border-[#002f34] rounded-[4px] overflow-hidden focus-within:ring-2 focus-within:ring-teal-500/20 transition-all sm:w-2/3">
            <input 
              type="text" 
              placeholder="Find Cars, Mobile Phones and more..." 
              className="flex-grow bg-transparent px-3 py-2 outline-none text-[15px] text-[#002f34] placeholder:text-gray-400 font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="w-12 h-full bg-[#002f34] text-white flex items-center justify-center hover:bg-[#003f46] transition-all shrink-0">
              <Search className="w-5 h-5" />
            </button>
          </form>
        </div>

        {/* Row 3: Horizontal Categories */}
        <div className="flex items-center gap-4 md:gap-7 pb-2 overflow-x-auto scrollbar-hide text-[11px] md:text-[13px] font-bold text-[#002f34] border-t border-gray-100 pt-3 touch-pan-x no-scrollbar">
           <Link to="/categories" className="flex items-center gap-1 uppercase tracking-tight shrink-0 cursor-pointer hover:text-teal-600 transition-colors whitespace-nowrap group">
             <span className="w-5 h-5 bg-[#002f34] text-white rounded-full flex items-center justify-center text-[10px] group-hover:bg-teal-600 transition-colors">C</span>
             All Categories <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
           </Link>
           {CATEGORIES.map(cat => (
             <Link key={cat.name} to={`/category/${cat.name}`} className="hover:text-teal-600 transition-colors shrink-0 uppercase tracking-tight whitespace-nowrap flex items-center gap-2 group">
               <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-100 border border-gray-200 group-hover:border-teal-300 transition-colors">
                 <img src={cat.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
               </div>
               {cat.name}
             </Link>
           ))}
        </div>
      </div>
    </nav>
  );
};
