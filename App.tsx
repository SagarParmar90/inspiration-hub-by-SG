
import React, { useState, useEffect, useMemo } from 'react';
import { InspirationItem, FilterType } from './types';
import { ICONS, INITIAL_TAGS } from './constants';
import VideoCard from './components/VideoCard';
import AddModal from './components/AddModal';
import { analyzeVideoLink } from './services/geminiService';

const App: React.FC = () => {
  const [items, setItems] = useState<InspirationItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('motion_vault_data');
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load saved data");
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('motion_vault_data', JSON.stringify(items));
  }, [items]);

  const handleAddItem = async (url: string) => {
    let platform: 'youtube' | 'pinterest' | 'vimeo' | 'google_drive' | 'other' = 'other';
    const lowerUrl = url.toLowerCase();
    
    if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) {
      platform = 'youtube';
    } else if (lowerUrl.includes('pinterest.com') || lowerUrl.includes('pin.it')) {
      platform = 'pinterest';
    } else if (lowerUrl.includes('vimeo.com')) {
      platform = 'vimeo';
    } else if (lowerUrl.includes('drive.google.com') || lowerUrl.includes('docs.google.com')) {
      platform = 'google_drive';
    }

    const analysis = await analyzeVideoLink(url);
    
    // Generate a high-quality, relevant Unsplash thumbnail using the visualKeyword
    const keywords = analysis.visualKeyword.replace(/\s+/g, ',');
    const thumbnail = `https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80&sig=${Math.random()}&keywords=${keywords}`;

    const newItem: InspirationItem = {
      id: crypto.randomUUID(),
      url,
      title: analysis.title,
      description: analysis.description,
      thumbnail: thumbnail,
      platform,
      tags: analysis.tags,
      aiInsight: analysis.insight,
      dateAdded: Date.now()
    };

    setItems(prev => [newItem, ...prev]);
  };

  const handleDeleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesFilter = activeFilter === 'All' || item.tags.some(t => t.toLowerCase().includes(activeFilter.toLowerCase()));
      const matchesSearch = searchQuery === '' || 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesFilter && matchesSearch;
    });
  }, [items, activeFilter, searchQuery]);

  return (
    <div className="min-h-screen pb-20 selection:bg-indigo-500/30">
      <div className="fixed inset-0 -z-10 bg-[#020617]">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-violet-600/10 rounded-full blur-[120px]"></div>
      </div>

      <header className="sticky top-0 z-40 border-b border-white/5 bg-slate-950/40 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
          <div className="flex items-center gap-4 group cursor-pointer">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center shadow-[0_0_30px_rgba(79,70,229,0.3)] transition-transform group-hover:rotate-12 duration-300">
              <ICONS.Grid />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tighter text-white leading-none">MOTION<span className="text-indigo-500">VAULT</span></h1>
              <span className="text-[10px] font-bold text-slate-500 tracking-[0.3em] uppercase">AI-CURATED INSPIRATION</span>
            </div>
          </div>

          <div className="hidden lg:flex items-center bg-white/5 border border-white/10 rounded-2xl px-5 py-2.5 w-[450px] transition-all focus-within:ring-2 ring-indigo-500/50 focus-within:bg-white/10">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input 
              type="text" 
              placeholder="Search by aesthetic, technique, or tag..." 
              className="bg-transparent border-none focus:ring-0 text-sm w-full ml-3 text-white placeholder:text-slate-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="group relative flex items-center gap-3 bg-white text-slate-950 font-black px-6 py-3.5 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-100 to-white opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <span className="relative flex items-center gap-2">
              <ICONS.Plus />
              <span className="hidden sm:inline">COLLECT</span>
            </span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-12">
        <div className="flex items-center gap-3 overflow-x-auto pb-6 mb-12 no-scrollbar">
          {INITIAL_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveFilter(tag as FilterType)}
              className={`px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all duration-300 border ${
                activeFilter === tag 
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-[0_10px_30px_rgba(79,70,229,0.3)]' 
                  : 'bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
               <span className="w-8 h-[2px] bg-indigo-500 rounded-full"></span>
               <span className="text-xs font-black text-indigo-500 uppercase tracking-[0.4em]">Current Feed</span>
            </div>
            <h2 className="text-4xl font-black text-white tracking-tighter">
              {activeFilter === 'All' ? 'Design Archive' : activeFilter}
            </h2>
          </div>
          
          <div className="flex items-center gap-6 text-sm text-slate-500 font-bold">
             <div className="flex flex-col items-end leading-none">
                <span className="text-slate-200 text-lg">{filteredItems.length}</span>
                <span className="text-[10px] uppercase tracking-widest mt-1">Total Pieces</span>
             </div>
             <div className="w-px h-10 bg-white/5"></div>
             <div className="flex flex-col items-end leading-none">
                <span className="text-slate-200 text-lg">{items.length}</span>
                <span className="text-[10px] uppercase tracking-widest mt-1">Collected</span>
             </div>
          </div>
        </div>

        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
            {filteredItems.map(item => (
              <VideoCard key={item.id} item={item} onDelete={handleDeleteItem} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-center border-2 border-dashed border-white/5 rounded-[40px] bg-white/[0.02]">
            <div className="w-24 h-24 bg-indigo-500/10 text-indigo-500 rounded-full flex items-center justify-center mb-8 animate-bounce">
                <ICONS.Sparkles />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Void Detected</h3>
            <p className="text-slate-500 max-w-sm font-medium leading-relaxed">
              Your inspiration bank is currently empty. Start adding real YouTube or Pinterest links to populate your creative vault.
            </p>
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="mt-10 px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl transition-all uppercase tracking-widest text-xs shadow-xl shadow-indigo-600/20"
            >
              Add first link
            </button>
          </div>
        )}
      </main>

      <AddModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAdd={handleAddItem}
      />

      <footer className="mt-40 border-t border-white/5 py-16 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 opacity-50">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center">
                <ICONS.Grid />
             </div>
             <span className="font-black text-sm tracking-tighter text-white">MOTIONVAULT</span>
          </div>
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.4em]">
            AI POWERED CREATIVE WORKFLOW • 2025
          </p>
          <div className="flex gap-6">
             <span className="text-xs font-bold text-slate-400 hover:text-white cursor-pointer transition-colors">Twitter</span>
             <span className="text-xs font-bold text-slate-400 hover:text-white cursor-pointer transition-colors">Github</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
