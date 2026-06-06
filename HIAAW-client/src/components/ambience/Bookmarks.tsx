'use client';

import { useState, useEffect, useRef } from 'react';
import { Bookmark, X, Plus, Trash2, ExternalLink, Image as ImageIcon } from 'lucide-react';

interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  favicon?: string;
  backgroundImage?: string;
  createdAt: string;
  thumbnail?: string;
}

interface BookmarksProps {
  isOpen: boolean;
  onClose: () => void;
  position?: { x: number; y: number };
}

export default function Bookmarks({ isOpen, onClose, position }: BookmarksProps) {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('bookmarks');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (error) {
          console.error('Failed to parse saved bookmarks:', error);
        }
      }
    }
    return [];
  });

  const [newBookmark, setNewBookmark] = useState({ title: '', url: '' });
  const [internalPosition, setInternalPosition] = useState({ x: 120, y: 50 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const modalRef = useRef<HTMLDivElement>(null);

  // 북마크 저장
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
    }
  }, [bookmarks]);

  // 위치 저장
  useEffect(() => {
    if (typeof window !== 'undefined' && (internalPosition.x !== 120 || internalPosition.y !== 50)) {
      localStorage.setItem('bookmarksPosition', JSON.stringify(internalPosition));
    }
  }, [internalPosition]);

  // props로 받은 위치가 변경되면 내부 위치 업데이트
  useEffect(() => {
    if (position) {
      setInternalPosition(position);
    }
  }, [position]);

  // YouTube 썸네일 URL 추출 함수
  const getYouTubeThumbnail = (url: string) => {
    const videoIdMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/);
    if (videoIdMatch) {
      const videoId = videoIdMatch[1];
      return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
    }
    return null;
  };

  // 배경 이미지 저장
  const saveBackgroundImage = () => {
    if (typeof window !== 'undefined') {
      // 현재 재생 중인 영상 정보 가져오기
      const savedCurrentVideo = localStorage.getItem('currentVideo');
      let currentVideoUrl = '';
      let videoType = 'video';

      if (savedCurrentVideo) {
        try {
          const videoData = JSON.parse(savedCurrentVideo);
          if (typeof videoData === 'object' && videoData.url) {
            currentVideoUrl = videoData.url;
            videoType = videoData.type || 'video';
          } else if (typeof videoData === 'string') {
            currentVideoUrl = videoData;
          }
        } catch (error) {
          console.error('Failed to parse current video:', error);
        }
      }

      // 현재 배경 정보 저장
      const backgroundData = {
        url: currentVideoUrl,
        type: videoType,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem('savedBackground', JSON.stringify(backgroundData));

      // 북마크로도 추가
      const backgroundBookmark: BookmarkItem = {
        id: `bg_${Date.now()}`,
        title: `Background ${new Date().toLocaleString()}`,
        url: currentVideoUrl || window.location.href,
        backgroundImage: currentVideoUrl,
        favicon: videoType === 'youtube' ? 'https://www.youtube.com/favicon.ico' : undefined,
        createdAt: new Date().toISOString(),
        thumbnail: videoType === 'youtube' ? getYouTubeThumbnail(currentVideoUrl) || undefined : undefined
      };
      setBookmarks([backgroundBookmark, ...bookmarks]);
    }
  };

  const addBookmark = () => {
    if (newBookmark.title && newBookmark.url) {
      const bookmark: BookmarkItem = {
        id: Date.now().toString(),
        title: newBookmark.title,
        url: newBookmark.url.startsWith('http') ? newBookmark.url : `https://${newBookmark.url}`,
        favicon: `https://www.google.com/s2/favicons?domain=${newBookmark.url}&sz=32`,
        createdAt: new Date().toISOString()
      };
      setBookmarks([bookmark, ...bookmarks]);
      setNewBookmark({ title: '', url: '' });
    }
  };

  const deleteBookmark = (id: string) => {
    setBookmarks(bookmarks.filter(bookmark => bookmark.id !== id));
  };

  const applyBackground = (backgroundImage?: string) => {
    if (backgroundImage && typeof window !== 'undefined') {
      // 배경이 영상 URL인 경우 메인 페이지 상태 업데이트
      if (backgroundImage.includes('youtube.com') || backgroundImage.includes('youtu.be')) {
        // YouTube 영상인 경우
        const videoIdMatch = backgroundImage.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/);
        if (videoIdMatch) {
          const videoId = videoIdMatch[1];
          const playbackUrl = {
            type: "youtube",
            url: `https://www.youtube.com/embed/${videoId}`,
            videoId: videoId
          };
          localStorage.setItem('currentVideo', JSON.stringify(playbackUrl));
          // 페이지 리로드하여 변경 적용
          window.location.reload();
        }
      } else {
        // 일반 비디오 URL인 경우
        const playbackUrl = {
          type: "video",
          url: backgroundImage
        };
        localStorage.setItem('currentVideo', JSON.stringify(playbackUrl));
        window.location.reload();
      }
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement ||
      (e.target as HTMLElement).closest('button') ||
      (e.target as HTMLElement).closest('input')) {
      return;
    }

    setIsDragging(true);
    setDragStart({
      x: e.clientX - internalPosition.x,
      y: e.clientY - internalPosition.y
    });
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging) {
      setInternalPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart]);

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      className="fixed bg-white/8 backdrop-blur-xl backdrop-saturate-150 border border-white/10 rounded-2xl p-6 w-80 text-white/90 shadow-lg shadow-black/20"
      style={{
        left: `${internalPosition.x}px`,
        top: `${internalPosition.y}px`,
        cursor: isDragging ? 'grabbing' : 'grab'
      }}
      onMouseDown={handleMouseDown}
    >
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Bookmark size={20} />
          Bookmarks
        </h2>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white/10 rounded-lg transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* 배경 저장 버튼 */}
      <div className="mb-4">
        <button
          onClick={saveBackgroundImage}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-sm"
        >
          <ImageIcon size={16} />
          Save Current Background
        </button>
        <p className="text-xs text-white/40 mt-1 text-center">
          Save the current video background
        </p>
      </div>

      {/* 새 북마크 추가 */}
      <div className="mb-4 space-y-2">
        <input
          type="text"
          placeholder="Bookmark title..."
          value={newBookmark.title}
          onChange={(e) => setNewBookmark({ ...newBookmark, title: e.target.value })}
          className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/50 outline-none focus:border-white/40"
        />
        <input
          type="text"
          placeholder="URL..."
          value={newBookmark.url}
          onChange={(e) => setNewBookmark({ ...newBookmark, url: e.target.value })}
          className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/50 outline-none focus:border-white/40"
        />
        <button
          onClick={addBookmark}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-sm"
        >
          <Plus size={16} />
          Add Bookmark
        </button>
      </div>

      {/* 북마크 목록 */}
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {/* 배경 북마크 그리드 */}
        {bookmarks.filter(b => b.backgroundImage).length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-white/70 mb-3 flex items-center gap-2">
              <ImageIcon size={14} />
              Background Bookmarks
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {bookmarks.filter(b => b.backgroundImage).map(bookmark => (
                <div
                  key={bookmark.id}
                  className="bg-white/5 rounded-lg overflow-hidden hover:bg-white/10 transition-all duration-200 group cursor-pointer"
                  onClick={() => applyBackground(bookmark.backgroundImage)}
                >
                  {/* 썸네일 */}
                  <div className="aspect-video relative">
                    {bookmark.thumbnail ? (
                      <img
                        src={bookmark.thumbnail}
                        alt={bookmark.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-black/30 flex items-center justify-center">
                        <ImageIcon size={24} className="text-white/40" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />

                    {/* 오버레이 버튼 */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-white/20 backdrop-blur-sm rounded-lg px-3 py-2 text-xs text-white">
                        Apply Background
                      </div>
                    </div>

                    {/* 삭제 버튼 */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteBookmark(bookmark.id);
                      }}
                      className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                      title="Delete bookmark"
                    >
                      <Trash2 size={12} className="text-white" />
                    </button>
                  </div>

                  {/* 정보 */}
                  <div className="p-3">
                    <h4 className="font-medium text-sm text-white truncate mb-1">
                      {bookmark.title}
                    </h4>
                    <p className="text-xs text-white/50">
                      {new Date(bookmark.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 일반 북마크 목록 */}
        {bookmarks.filter(b => !b.backgroundImage).length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-white/70 mb-3 flex items-center gap-2">
              <Bookmark size={14} />
              Regular Bookmarks
            </h3>
            <div className="space-y-2">
              {bookmarks.filter(b => !b.backgroundImage).map(bookmark => (
                <div
                  key={bookmark.id}
                  className="bg-white/5 rounded-lg p-3 hover:bg-white/10 transition-colors group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {bookmark.favicon && (
                          <img
                            src={bookmark.favicon}
                            alt=""
                            className="w-4 h-4 shrink-0"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        )}
                        <h3 className="font-medium text-sm truncate">{bookmark.title}</h3>
                      </div>
                      <p className="text-xs text-white/60 truncate">{bookmark.url}</p>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <a
                        href={bookmark.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 hover:bg-white/10 rounded transition-colors"
                        title="Open in new tab"
                      >
                        <ExternalLink size={14} />
                      </a>
                      <button
                        onClick={() => deleteBookmark(bookmark.id)}
                        className="p-1 hover:bg-white/10 rounded transition-colors"
                        title="Delete bookmark"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {bookmarks.length === 0 && (
          <div className="text-center text-white/40 text-sm py-8">
            <ImageIcon size={32} className="mx-auto mb-2 opacity-50" />
            <p>No bookmarks yet. Add your first bookmark!</p>
          </div>
        )}
      </div>
    </div>
  );
}
