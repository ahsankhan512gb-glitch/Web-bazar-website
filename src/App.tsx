/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UserProvider } from './components/UserProvider';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { PostAd } from './pages/PostAd';
import { AdDetails } from './pages/AdDetails';
import { MyAds } from './pages/MyAds';
import { Search } from './pages/Search';
import { CategoryPage } from './pages/CategoryPage';
import { Chat } from './pages/Chat';
import { Categories } from './pages/Categories';

export default function App() {
  return (
    <Router>
      <UserProvider>
        <div className="min-h-screen bg-white overflow-x-hidden">
          <Navbar />
          <main className="w-full">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/post" element={<PostAd />} />
              <Route path="/ad/:id" element={<AdDetails />} />
              <Route path="/my-ads" element={<MyAds />} />
              <Route path="/search" element={<Search />} />
              <Route path="/category/:categoryName" element={<CategoryPage />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/chat" element={<Chat />} />
            </Routes>
          </main>
        </div>
      </UserProvider>
    </Router>
  );
}

