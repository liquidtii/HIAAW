'use client';

import { useState, useEffect, useRef } from 'react';
import { Timer, CheckSquare, Calendar as CalendarIcon, Settings, Volume2, VolumeOff, Home, FileText, Bookmark, Music, Cloud, Phone } from 'lucide-react';
import TodoList from './TodoList';
import PomodoroTimer from './PomodoroTimer';
import Calendar from './Calendar';
import Notes from './Notes';
import Bookmarks from './Bookmarks';

export default function SideBar({ volume = 70, onVolumeChange }: { volume?: number; onVolumeChange?: (vol: number) => void }) {
  const [showVolumeControl, setShowVolumeControl] = useState(false);
  const [showTodoList, setShowTodoList] = useState(false);
  const [showPomodoroTimer, setShowPomodoroTimer] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [todoListHeight, setTodoListHeight] = useState(250); // TodoList 초기 높이
  const [volumePanelPosition, setVolumePanelPosition] = useState({ x: 24, y: 128 });
  const [isDraggingVolumePanel, setIsDraggingVolumePanel] = useState(false);
  const [volumePanelDragStart, setVolumePanelDragStart] = useState({ x: 0, y: 0 });
  const volumePanelRef = useRef<HTMLDivElement>(null);
  const [activeButtons, setActiveButtons] = useState({
    timer: false,
    todo: false,
    calendar: false,
    space: false,
    music: false,
    bookmark: false,
    notes: false,
    weather: false,
    settings: false,
    videoCall: false
  });

  // localStorage에서 상태 복원 (클라이언트에서만 실행)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTodoList = localStorage.getItem('showTodoList');
      if (savedTodoList) setShowTodoList(JSON.parse(savedTodoList));

      const savedPomodoroTimer = localStorage.getItem('showPomodoroTimer');
      if (savedPomodoroTimer) setShowPomodoroTimer(JSON.parse(savedPomodoroTimer));

      const savedCalendar = localStorage.getItem('showCalendar');
      if (savedCalendar) setShowCalendar(JSON.parse(savedCalendar));

      const savedNotes = localStorage.getItem('showNotes');
      if (savedNotes) setShowNotes(JSON.parse(savedNotes));

      const savedBookmarks = localStorage.getItem('showBookmarks');
      if (savedBookmarks) setShowBookmarks(JSON.parse(savedBookmarks));

      const savedVolumePanelPosition = localStorage.getItem('volumePanelPosition');
      if (savedVolumePanelPosition) {
        try {
          setVolumePanelPosition(JSON.parse(savedVolumePanelPosition));
        } catch (error) {
          console.error('Failed to parse saved volumePanelPosition:', error);
        }
      }

      const savedActiveButtons = localStorage.getItem('activeButtons');
      if (savedActiveButtons) {
        try {
          setActiveButtons(JSON.parse(savedActiveButtons));
        } catch (error) {
          console.error('Failed to parse saved activeButtons:', error);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('showTodoList', JSON.stringify(showTodoList));
    }
  }, [showTodoList]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('showPomodoroTimer', JSON.stringify(showPomodoroTimer));
    }
  }, [showPomodoroTimer]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('showCalendar', JSON.stringify(showCalendar));
    }
  }, [showCalendar]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('showNotes', JSON.stringify(showNotes));
    }
  }, [showNotes]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('showBookmarks', JSON.stringify(showBookmarks));
    }
  }, [showBookmarks]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('volumePanelPosition', JSON.stringify(volumePanelPosition));
    }
  }, [volumePanelPosition]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('activeButtons', JSON.stringify(activeButtons));
    }
  }, [activeButtons]);

  // 모달 위치 계산 함수 (localStorage 저장 위치 확인)
  const getModalPosition = (index: number, componentType: 'todo' | 'timer' | 'calendar' | 'notes' | 'bookmarks') => {
    // 저장된 위치 먼저 확인
    let storageKey = '';
    switch (componentType) {
      case 'todo':
        storageKey = 'todoListPosition';
        break;
      case 'timer':
        storageKey = 'pomodoroPosition';
        break;
      case 'calendar':
        storageKey = 'calendarPosition';
        break;
      case 'notes':
        storageKey = 'notesPosition';
        break;
      case 'bookmarks':
        storageKey = 'bookmarksPosition';
        break;
    }

    const savedPosition = localStorage.getItem(storageKey);
    if (savedPosition) {
      try {
        const parsedPosition = JSON.parse(savedPosition);
        // 저장된 위치가 초기 위치가 아니면 그 위치 사용
        if (parsedPosition.x !== 120 || parsedPosition.y !== 50) {
          return parsedPosition;
        }
      } catch (error) {
        console.error('Failed to parse saved position:', error);
      }
    }

    // 저장된 위치가 없거나 초기 위치이면 기본 위치 계산
    const baseY = 50;
    const defaultSpacing = 120;

    if (index === 0) {
      return {
        x: 120,
        y: baseY
      };
    } else if (index === 1) {
      return {
        x: 120,
        y: baseY + todoListHeight + 20
      };
    }

    return {
      x: 120,
      y: baseY + (index * defaultSpacing)
    };
  };

  // 활성화된 모달 목록 - 누른 순서대로 정렬
  const activeModals = [];
  if (showTodoList) {
    const position = getModalPosition(activeModals.length, 'todo');
    activeModals.push({
      component: TodoList,
      props: {
        isOpen: showTodoList,
        onClose: () => setShowTodoList(false),
        position: position,
        onHeightChange: setTodoListHeight
      }
    });
  }
  if (showPomodoroTimer) {
    const position = getModalPosition(activeModals.length, 'timer');
    activeModals.push({
      component: PomodoroTimer,
      props: {
        isOpen: showPomodoroTimer,
        onClose: () => setShowPomodoroTimer(false),
        position: position
      }
    });
  }
  if (showCalendar) {
    const position = getModalPosition(activeModals.length, 'calendar');
    activeModals.push({
      component: Calendar,
      props: {
        isOpen: showCalendar,
        onClose: () => {
          setShowCalendar(false);
          toggleButton('calendar');
        },
        position: position
      }
    });
  }
  if (showNotes) {
    const position = getModalPosition(activeModals.length, 'notes');
    activeModals.push({
      component: Notes,
      props: {
        isOpen: showNotes,
        onClose: () => {
          setShowNotes(false);
          toggleButton('notes');
        },
        position: position
      }
    });
  }
  if (showBookmarks) {
    const position = getModalPosition(activeModals.length, 'bookmarks');
    activeModals.push({
      component: Bookmarks,
      props: {
        isOpen: showBookmarks,
        onClose: () => {
          setShowBookmarks(false);
          toggleButton('bookmark');
        },
        position: position
      }
    });
  }

  const toggleButton = (buttonName: keyof typeof activeButtons) => {
    setActiveButtons(prev => ({
      ...prev,
      [buttonName]: !prev[buttonName]
    }));
  };

  // 볼륨 패널 드래그 핸들러
  const handleVolumePanelMouseDown = (e: React.MouseEvent) => {
    if (e.target instanceof HTMLInputElement) return;

    setIsDraggingVolumePanel(true);
    setVolumePanelDragStart({
      x: e.clientX - volumePanelPosition.x,
      y: e.clientY - volumePanelPosition.y
    });
  };

  const handleVolumePanelMouseMove = (e: MouseEvent) => {
    if (isDraggingVolumePanel) {
      setVolumePanelPosition({
        x: e.clientX - volumePanelDragStart.x,
        y: e.clientY - volumePanelDragStart.y
      });
    }
  };

  const handleVolumePanelMouseUp = () => {
    setIsDraggingVolumePanel(false);
  };

  useEffect(() => {
    if (isDraggingVolumePanel) {
      document.addEventListener('mousemove', handleVolumePanelMouseMove);
      document.addEventListener('mouseup', handleVolumePanelMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleVolumePanelMouseMove);
        document.removeEventListener('mouseup', handleVolumePanelMouseUp);
      };
    }
  }, [isDraggingVolumePanel, volumePanelDragStart]);

  return (
    <>
      <div className="fixed left-6 top-6 flex flex-col gap-3 z-10">
        {/* 생산성 도구 그룹 */}
        <div className="bg-white/5 backdrop-blur-xl backdrop-saturate-150 border border-white/8 rounded-2xl p-2 flex flex-col gap-2 shadow-lg shadow-black/20">
          {/* 타이머 버튼 */}
          <button
            className={`p-2 rounded-xl transition-all duration-300 group hover:scale-105 relative ${activeButtons.timer
              ? 'bg-white/20 text-white shadow-lg shadow-white/10'
              : 'text-white/90 hover:bg-white/15 hover:text-white'
              }`}
            onClick={() => {
              if (showPomodoroTimer) {
                setShowPomodoroTimer(false);
                toggleButton('timer');
              } else {
                toggleButton('timer');
                setShowPomodoroTimer(true);
              }
            }}
            title="Timer"
          >
            <Timer size={20} className={`group-hover:scale-110 transition-transform ${activeButtons.timer ? 'text-blue-400' : ''}`} />
            <span className="absolute left-full ml-2 px-2 py-1 bg-black/80 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Timer
            </span>
          </button>

          {/* 투두리스트 버튼 */}
          <button
            className={`p-2 rounded-xl transition-all duration-300 group hover:scale-105 relative ${activeButtons.todo
              ? 'bg-white/20 text-white shadow-lg shadow-white/10'
              : 'text-white/90 hover:bg-white/15 hover:text-white'
              }`}
            onClick={() => {
              if (showTodoList) {
                setShowTodoList(false);
                toggleButton('todo');
              } else {
                toggleButton('todo');
                setShowTodoList(true);
              }
            }}
            title="Todo List"
          >
            <CheckSquare size={20} className={`group-hover:scale-110 transition-transform ${activeButtons.todo ? 'text-green-400' : ''}`} />
            <span className="absolute left-full ml-2 px-2 py-1 bg-black/80 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Todo List
            </span>
          </button>

          {/* 캘린더 버튼 */}
          <button
            className={`p-2 rounded-xl transition-all duration-300 group hover:scale-105 relative ${activeButtons.calendar
              ? 'bg-white/20 text-white shadow-lg shadow-white/10'
              : 'text-white/90 hover:bg-white/15 hover:text-white'
              }`}
            onClick={() => {
              if (showCalendar) {
                setShowCalendar(false);
                toggleButton('calendar');
              } else {
                toggleButton('calendar');
                setShowCalendar(true);
              }
            }}
            title="Calendar"
          >
            <CalendarIcon size={20} className={`group-hover:scale-110 transition-transform ${activeButtons.calendar ? 'text-purple-400' : ''}`} />
            <span className="absolute left-full ml-2 px-2 py-1 bg-black/80 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Calendar
            </span>
          </button>
        </div>

        {/* 미디어 그룹 */}
        <div className="bg-white/5 backdrop-blur-xl backdrop-saturate-150 border border-white/8 rounded-2xl p-2 flex flex-col gap-2 shadow-lg shadow-black/20">
          {/* 공간 선택 버튼 */}
          <button
            className={`p-2 rounded-xl transition-all duration-300 group hover:scale-105 relative ${activeButtons.space
              ? 'bg-white/20 text-white shadow-lg shadow-white/10'
              : 'text-white/90 hover:bg-white/15 hover:text-white'
              }`}
            onClick={() => toggleButton('space')}
            title="Space"
          >
            <Home size={20} className={`group-hover:scale-110 transition-transform ${activeButtons.space ? 'text-orange-400' : ''}`} />
            <span className="absolute left-full ml-2 px-2 py-1 bg-black/80 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Space
            </span>
          </button>

          {/* 음악 라이브러리 버튼 */}
          <button
            className={`p-2 rounded-xl transition-all duration-300 group hover:scale-105 relative ${activeButtons.music
              ? 'bg-white/20 text-white shadow-lg shadow-white/10'
              : 'text-white/90 hover:bg-white/15 hover:text-white'
              }`}
            onClick={() => toggleButton('music')}
            title="Music Library"
          >
            <Music size={20} className={`group-hover:scale-110 transition-transform ${activeButtons.music ? 'text-pink-400' : ''}`} />
            <span className="absolute left-full ml-2 px-2 py-1 bg-black/80 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Music Library
            </span>
          </button>

          {/* 통화 버튼 */}
          <button
            className={`p-2 rounded-xl transition-all duration-300 group hover:scale-105 relative ${activeButtons.videoCall
              ? 'bg-white/20 text-white shadow-lg shadow-white/10'
              : 'text-white/90 hover:bg-white/15 hover:text-white'
              }`}
            onClick={() => toggleButton('videoCall')}
            title="Video Call"
          >
            <Phone size={20} className={`group-hover:scale-110 transition-transform ${activeButtons.videoCall ? 'text-emerald-400' : ''}`} />
            <span className="absolute left-full ml-2 px-2 py-1 bg-black/80 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Video Call
            </span>
          </button>
        </div>

        {/* 개인 도구 그룹 */}
        <div className="bg-white/5 backdrop-blur-xl backdrop-saturate-150 border border-white/8 rounded-2xl p-2 flex flex-col gap-2 shadow-lg shadow-black/20">
          {/* 북마크 버튼 */}
          <button
            className={`p-2 rounded-xl transition-all duration-300 group hover:scale-105 relative ${activeButtons.bookmark
              ? 'bg-white/20 text-white shadow-lg shadow-white/10'
              : 'text-white/90 hover:bg-white/15 hover:text-white'
              }`}
            onClick={() => {
              if (showBookmarks) {
                setShowBookmarks(false);
                toggleButton('bookmark');
              } else {
                toggleButton('bookmark');
                setShowBookmarks(true);
              }
            }}
            title="Bookmarks"
          >
            <Bookmark size={20} className={`group-hover:scale-110 transition-transform ${activeButtons.bookmark ? 'text-yellow-400' : ''}`} />
            <span className="absolute left-full ml-2 px-2 py-1 bg-black/80 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Bookmarks
            </span>
          </button>

          {/* 노트 버튼 */}
          <button
            className={`p-2 rounded-xl transition-all duration-300 group hover:scale-105 relative ${activeButtons.notes
              ? 'bg-white/20 text-white shadow-lg shadow-white/10'
              : 'text-white/90 hover:bg-white/15 hover:text-white'
              }`}
            onClick={() => {
              if (showNotes) {
                setShowNotes(false);
                toggleButton('notes');
              } else {
                toggleButton('notes');
                setShowNotes(true);
              }
            }}
            title="Notes"
          >
            <FileText size={20} className={`group-hover:scale-110 transition-transform ${activeButtons.notes ? 'text-cyan-400' : ''}`} />
            <span className="absolute left-full ml-2 px-2 py-1 bg-black/80 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Notes
            </span>
          </button>
        </div>

        {/* 시스템 그룹 */}
        <div className="bg-white/5 backdrop-blur-xl backdrop-saturate-150 border border-white/8 rounded-2xl p-2 flex flex-col gap-2 shadow-lg shadow-black/20">
          {/* 날씨 버튼 */}
          <button
            className={`p-2 rounded-xl transition-all duration-300 group hover:scale-105 relative ${activeButtons.weather
              ? 'bg-white/20 text-white shadow-lg shadow-white/10'
              : 'text-white/90 hover:bg-white/15 hover:text-white'
              }`}
            onClick={() => toggleButton('weather')}
            title="Weather"
          >
            <Cloud size={20} className={`group-hover:scale-110 transition-transform ${activeButtons.weather ? 'text-sky-400' : ''}`} />
            <span className="absolute left-full ml-2 px-2 py-1 bg-black/80 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Weather
            </span>
          </button>

          {/* 설정 버튼 */}
          <button
            className={`p-2 rounded-xl transition-all duration-300 group hover:scale-105 relative ${activeButtons.settings
              ? 'bg-white/20 text-white shadow-lg shadow-white/10'
              : 'text-white/90 hover:bg-white/15 hover:text-white'
              }`}
            onClick={() => toggleButton('settings')}
            title="Settings"
          >
            <Settings size={20} className={`group-hover:scale-110 transition-transform ${activeButtons.settings ? 'text-gray-400' : ''}`} />
            <span className="absolute left-full ml-2 px-2 py-1 bg-black/80 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Settings
            </span>
          </button>

          {/* 볼륨 버튼 */}
          <button
            className={`p-2 rounded-xl transition-all duration-300 group hover:scale-105 relative ${showVolumeControl
              ? 'bg-white/20 text-white shadow-lg shadow-white/10'
              : 'text-white/90 hover:bg-white/15 hover:text-white'
              }`}
            onClick={() => setShowVolumeControl(!showVolumeControl)}
            title="Volume Control"
          >
            {volume > 0 ? <Volume2 size={20} className={`group-hover:scale-110 transition-transform ${showVolumeControl ? 'text-red-400' : ''}`} /> : <VolumeOff size={20} className={`group-hover:scale-110 transition-transform ${showVolumeControl ? 'text-red-400' : ''}`} />}
            <span className="absolute left-full ml-2 px-2 py-1 bg-black/80 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              Volume Control
            </span>
          </button>
        </div>
      </div>

      {/* 볼륨 조절 패널 */}
      {showVolumeControl && (
        <div
          ref={volumePanelRef}
          className="fixed bg-white/5 backdrop-blur-xl backdrop-saturate-150 border border-white/8 rounded-2xl p-4 w-48 text-white/90 z-10 shadow-lg shadow-black/20"
          style={{
            left: `${volumePanelPosition.x}px`,
            top: `${volumePanelPosition.y}px`,
            cursor: isDraggingVolumePanel ? 'grabbing' : 'grab'
          }}
          onMouseDown={handleVolumePanelMouseDown}
        >
          <div className="flex items-center gap-3">
            {volume > 0 ? <Volume2 size={20} /> : <VolumeOff size={20} />}
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => onVolumeChange?.(Number(e.target.value))}
              className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white/80"
            />
            <span className="text-sm font-medium w-8 text-right text-white/90">{volume}</span>
          </div>
        </div>
      )}

      {/* 투두리스트와 뽀모도로 타이머 모달들 */}
      {activeModals.map((modal, index) => {
        const ModalComponent = modal.component;
        return (
          <div key={index}>
            <ModalComponent {...modal.props} />
          </div>
        );
      })}
    </>
  );
}
