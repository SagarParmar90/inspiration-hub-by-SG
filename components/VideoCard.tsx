
import React, { useState } from 'react';
import { InspirationItem } from '../types';
import { ICONS } from '../constants';

interface VideoCardProps {
  item: InspirationItem;
  onDelete: (id: string) => void;
}

const VideoCard: React.FC<VideoCardProps> = ({ item, onDelete }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  const getYouTubeId = (url: string) => {
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?\/\s]{11})/i;
    const match = url.match(regExp);
    return (match && match[1]) ? match[1] : null;
  };

  const getVimeoId = (url: string) => {
    const match = url.match(/(?:vimeo\.com\/|player\.vimeo\.com\/video\/)(\d+)/);
    return match ? match[1] : null;
  };

  const getGoogleDriveId = (url: string) => {
    const match = url.match(/\/file\/d\/([^\/]+)/) || url.match(/[?&]id=([^\&]+)/);
    return match ? match[1] : null;
  };

  const getPinterestId = (url: string) => {
    const match = url.match(/pin\/(\d+)/);
    return match ? match[1] : null;
  };

  const getEmbedUrl = (url: string, platform: string) => {
    if (platform === 'youtube') {
      const id = getYouTubeId(url);
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&modestbranding=1&rel=0` : null;
    }
    if (platform === 'vimeo') {
      const id = getVimeoId(url);
      return id ? `https://player.vimeo.com/video/${id}?autoplay=1&muted=1&badge=0&autopause=0` : null;
    }
    if (platform === 'google_drive') {
      const id = getGoogleDriveId(url);
      return id ? `https://drive.google.com/file/d/${id}/preview` : null;
    }
    if (platform === 'pinterest') {
      const id = getPinterestId(url);
      return id ? `https://assets.pinterest.com/ext/embed.html?id=${id}` : null;
    }
    return null;
  };

  const youtubeId = item.platform === 'youtube' ? getYouTubeId(item.url) : null;
  
  // High-res YouTube thumbnail or the AI-generated keyword-based Unsplash thumbnail
  let thumbnailUrl = item.thumbnail;
  if (youtubeId) {
    thumbnailUrl = `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`;
  }

  const embedUrl = getEmbedUrl(item.url, item.platform);

  return (
    <div className="glass rounded-[32px] overflow-hidden group transition-all duration-700 hover:shadow-[0_40px_80px_rgba(79,70,229,0.25)] hover:-translate-y-3 border border-white/5 flex flex-col h-full bg-slate-900/50">
      <div className={`relative ${item.platform === 'pinterest' ? 'aspect-[3/4] max-h-[600px]' : 'aspect-video'} bg-slate-950 overflow-hidden`}>
        {isPlaying && embedUrl ? (
          <div className="w-full h-full animate-in fade-in zoom-in duration-700 relative">
             <iframe
              src={embedUrl}
              className="w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              scrolling="no"
            ></iframe>
            <button 
              onClick={(e) => { e.stopPropagation(); setIsPlaying(false); }}
              className="absolute top-6 right-16 p-3 bg-slate-950/80 backdrop-blur-xl hover:bg-slate-900 text-white rounded-2xl transition-all border border-white/10 z-20 shadow-2xl"
              title="Stop playback"
            >
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="6" width="12" height="12"></rect></svg>
            </button>
          </div>
        ) : (
          <div 
            className="w-full h-full relative cursor-pointer group/thumb"
            onClick={() => embedUrl && setIsPlaying(true)}
          >
            {/* Visual indicator for platform */}
            <div className="absolute top-6 left-6 z-10">
              <span className="px-4 py-1.5 bg-slate-950/60 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-white border border-white/10">
                {item.platform}
              </span>
            </div>

            {!isImageLoaded && (
              <div className="absolute inset-0 bg-slate-900 animate-pulse flex items-center justify-center">
                 <ICONS.Sparkles />
              </div>
            )}
            
            <img 
              src={thumbnailUrl} 
              alt={item.title} 
              className={`w-full h-full object-cover transition-all duration-1000 group-hover/thumb:scale-110 ${isImageLoaded ? 'opacity-100' : 'opacity-0'}`}
              loading="lazy"
              onLoad={() => setIsImageLoaded(true)}
              onError={(e) => { 
                const target = e.target as HTMLImageElement;
                if (youtubeId && !target.src.includes('mqdefault')) {
                  target.src = `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`;
                } else {
                  target.src = `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80`; 
                }
                setIsImageLoaded(true);
              }}
            />
            
            {/* Dark vignette to improve text readability if needed, though text is below now */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60"></div>
            
            {embedUrl ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-20 h-20 bg-indigo-600/90 backdrop-blur-md text-white rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(79,70,229,0.5)] transition-all duration-500 group-hover/thumb:scale-110 group-hover/thumb:bg-indigo-500 ring-4 ring-indigo-500/20 active:scale-90">
                  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="currentColor" className="ml-1"><path d="m7 3 14 9-14 9V3z"/></svg>
                </div>
              </div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-slate-950/40 backdrop-blur-[6px]">
                <div className="mb-4 text-indigo-400 scale-150">
                  <ICONS.Link />
                </div>
                <p className="text-xs font-black text-white uppercase tracking-[0.3em] mb-6">Redirecting to source</p>
                <a 
                  href={item.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="px-8 py-3 bg-white text-slate-950 rounded-2xl text-[10px] font-black transition-all shadow-2xl hover:scale-105 active:scale-95 uppercase tracking-widest"
                >
                  Visit Link
                </a>
              </div>
            )}
          </div>
        )}
        
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
          className="absolute top-6 right-6 p-3 bg-red-500/80 hover:bg-red-500 text-white rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-500 border border-red-400/20 shadow-2xl backdrop-blur-xl z-20"
        >
          <ICONS.Trash />
        </button>
      </div>
      
      <div className="p-8 flex flex-col flex-grow">
        <div className="mb-4">
          <h3 className="font-black text-2xl text-white leading-tight group-hover:text-indigo-400 transition-colors duration-500 line-clamp-1">{item.title}</h3>
        </div>
        
        <p className="text-sm text-slate-400 line-clamp-2 mb-8 leading-relaxed font-medium">
          {item.description}
        </p>

        <div className="flex flex-wrap gap-2 mb-8">
          {item.tags.slice(0, 5).map((tag, idx) => (
            <span 
              key={idx} 
              className="px-4 py-1.5 bg-indigo-500/5 text-indigo-300 text-[10px] uppercase font-black tracking-widest rounded-xl border border-indigo-500/10 hover:bg-indigo-500/20 hover:text-white transition-all cursor-default"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-auto">
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/5 relative overflow-hidden group/insight">
            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 opacity-50"></div>
            <div className="flex items-center gap-3 mb-3">
               <div className="text-indigo-400 animate-pulse">
                <ICONS.Sparkles />
               </div>
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 group-hover/insight:text-indigo-400 transition-colors">Visual DNA Analysis</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-medium italic">
              {item.aiInsight}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
