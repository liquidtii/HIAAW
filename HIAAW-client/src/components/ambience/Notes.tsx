'use client';

import { useState, useEffect, useRef } from 'react';
import { X, FileText, Save, Trash2, Plus, RefreshCw, PenTool, Target } from 'lucide-react';

interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface Quote {
  content: string;
  author: string;
}

interface TypingStats {
  wpm: number;
  accuracy: number;
  correctChars: number;
  totalChars: number;
  startTime: number | null;
  endTime: number | null;
}

interface NotesProps {
  isOpen: boolean;
  onClose: () => void;
  position?: { x: number; y: number };
}

// 대표적인 영어 명언 30개
const FAMOUS_QUOTES: Quote[] = [
  { content: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { content: "Innovation distinguishes between a leader and a follower.", author: "Steve Jobs" },
  { content: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
  { content: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
  { content: "It is during our darkest moments that we must focus to see the light.", author: "Aristotle" },
  { content: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
  { content: "Your time is limited, don't waste it living someone else's life.", author: "Steve Jobs" },
  { content: "The only impossible journey is the one you never begin.", author: "Tony Robbins" },
  { content: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  { content: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
  { content: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { content: "The only limit to our realization of tomorrow will be our doubts of today.", author: "Franklin D. Roosevelt" },
  { content: "Do not watch the clock. Do what it does. Keep going.", author: "Sam Levenson" },
  { content: "Whether you think you can or you think you can't, you're right.", author: "Henry Ford" },
  { content: "The two most important days in your life are the day you are born and the day you find out why.", author: "Mark Twain" },
  { content: "Whatever you are, be a good one.", author: "Abraham Lincoln" },
  { content: "The only way to have a friend is to be one.", author: "Ralph Waldo Emerson" },
  { content: "A person who never made a mistake never tried anything new.", author: "Albert Einstein" },
  { content: "The best and most beautiful things in the world cannot be seen or even touched.", author: "Helen Keller" },
  { content: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { content: "Everything you've ever wanted is on the other side of fear.", author: "George Addair" },
  { content: "Success is not how high you have climbed, but how you make a positive difference to the world.", author: "Roy T. Bennett" },
  { content: "Believe in yourself. You are braver than you think, more talented than you know, and capable of more than you imagine.", author: "Roy T. Bennett" },
  { content: "What lies behind us and what lies before us are tiny matters compared to what lies within us.", author: "Ralph Waldo Emerson" },
  { content: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
  { content: "The only person you are destined to become is the person you decide to be.", author: "Ralph Waldo Emerson" },
  { content: "Go confidently in the direction of your dreams. Live the life you have imagined.", author: "Henry David Thoreau" },
  { content: "When I let go of what I am, I become what I might be.", author: "Lao Tzu" },
  { content: "I learned that courage was not the absence of fear, but the triumph over it.", author: "Nelson Mandela" },
  { content: "The only thing standing between you and your goal is the story you keep telling yourself.", author: "Jordan Belfort" }
];

export default function Notes({ isOpen, onClose, position }: NotesProps) {
  const [notes, setNotes] = useState<Note[]>(() => {
    // localStorage에서 노트 불러오기
    const savedNotes = localStorage.getItem('notes');
    if (savedNotes) {
      try {
        return JSON.parse(savedNotes);
      } catch (error) {
        console.error('Failed to parse saved notes:', error);
        return [];
      }
    }
    return [];
  });
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [currentQuote, setCurrentQuote] = useState<Quote | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [activeTab, setActiveTab] = useState<'notes' | 'quotes'>(() => {
    // localStorage에서 탭 상태 불러오기
    const savedTab = localStorage.getItem('notesActiveTab');
    return (savedTab as 'notes' | 'quotes') || 'notes';
  });
  const [internalPosition, setInternalPosition] = useState({ x: 120, y: 50 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const modalRef = useRef<HTMLDivElement>(null);

  // 필사 관련 상태
  const [userInput, setUserInput] = useState('');
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [typingStats, setTypingStats] = useState<TypingStats>({
    wpm: 0,
    accuracy: 100,
    correctChars: 0,
    totalChars: 0,
    startTime: null,
    endTime: null
  });
  const [isTypingComplete, setIsTypingComplete] = useState(false);
  const [showResults, setShowResults] = useState(false);

  // 노트 저장하기
  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes));
  }, [notes]);

  // 위치 저장하기
  useEffect(() => {
    if (internalPosition.x !== 120 || internalPosition.y !== 50) {
      localStorage.setItem('notesPosition', JSON.stringify(internalPosition));
    }
  }, [internalPosition]);

  // props로 받은 위치가 변경되면 내부 위치 업데이트
  useEffect(() => {
    if (position) {
      setInternalPosition(position);
    }
  }, [position]);

  // 선택된 노트가 변경되면 내용 업데이트
  useEffect(() => {
    const selectedNote = notes.find(note => note.id === selectedNoteId);
    if (selectedNote) {
      setTitle(selectedNote.title);
      setContent(selectedNote.content);
      setIsEditing(true);
    } else {
      setTitle('');
      setContent('');
      setIsEditing(false);
    }
  }, [selectedNoteId, notes]);

  // 탭 변경 시 자동으로 명언 시작
  useEffect(() => {
    if (activeTab === 'quotes' && !currentQuote && !isLoadingQuote) {
      fetchRandomQuote();
    }
    // 탭 상태를 localStorage에 저장
    localStorage.setItem('notesActiveTab', activeTab);
  }, [activeTab]);

  const fetchRandomQuote = async () => {
    setIsLoadingQuote(true);
    try {
      // 랜덤 명언 선택
      const randomQuote = FAMOUS_QUOTES[Math.floor(Math.random() * FAMOUS_QUOTES.length)];
      setCurrentQuote(randomQuote);
      // 바로 타이핑 모드 시작
      startTypingMode();
    } catch (error) {
      console.error('Error in fetchRandomQuote:', error);
    } finally {
      setIsLoadingQuote(false);
    }
  };

  const startTypingMode = () => {
    setUserInput('');
    setCurrentCharIndex(0);
    setTypingStats({
      wpm: 0,
      accuracy: 100,
      correctChars: 0,
      totalChars: 0,
      startTime: Date.now(),
      endTime: null
    });
    setIsTypingComplete(false);
    setShowResults(false);
  };

  const handleTypingInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const input = e.target.value;
    const targetText = currentQuote?.content || '';

    // 백스페이스 허용
    if (input.length <= userInput.length) {
      setUserInput(input);
      setCurrentCharIndex(input.length);
      return;
    }

    // 새 문자 입력 시 현재 위치의 문자와 비교
    const newChar = input[input.length - 1];
    const targetChar = targetText[input.length - 1];

    setUserInput(input);
    setCurrentCharIndex(input.length);

    // 통계 업데이트
    setTypingStats(prev => {
      const isCorrect = newChar === targetChar;
      const newCorrectChars = isCorrect ? prev.correctChars + 1 : prev.correctChars;
      const newTotalChars = prev.totalChars + 1;
      const newAccuracy = newTotalChars > 0 ? (newCorrectChars / newTotalChars) * 100 : 100;

      // WPM 계산 (분당 단어 수, 1단어 = 5문자)
      const timeElapsed = prev.startTime ? (Date.now() - prev.startTime) / 1000 / 60 : 0;
      const newWpm = timeElapsed > 0 ? (newCorrectChars / 5) / timeElapsed : 0;

      return {
        ...prev,
        correctChars: newCorrectChars,
        totalChars: newTotalChars,
        accuracy: newAccuracy,
        wpm: Math.round(newWpm)
      };
    });

    // 타이핑 완료 확인
    if (input === targetText) {
      completeTyping();
    }
  };

  const completeTyping = () => {
    setTypingStats(prev => ({
      ...prev,
      endTime: Date.now()
    }));
    setIsTypingComplete(true);
    setShowResults(true);
  };

  const calculateFinalWPM = () => {
    if (!typingStats.startTime || !typingStats.endTime) return 0;
    const timeElapsed = (typingStats.endTime - typingStats.startTime) / 1000 / 60; // 분
    const wordsTyped = typingStats.correctChars / 5; // 1단어 = 5문자
    return Math.round(wordsTyped / timeElapsed);
  };

  const saveTypingResultAsNote = () => {
    if (!currentQuote) return;

    const newNote: Note = {
      id: Date.now().toString(),
      title: 'Typing Practice',
      content: `Quote: "${currentQuote.content}"\nAuthor: ${currentQuote.author}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setNotes([newNote, ...notes]);
    setSelectedNoteId(newNote.id);
    setActiveTab('notes');
    fetchRandomQuote();
  };

  const createNewNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: 'New Note',
      content: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setNotes([newNote, ...notes]);
    setSelectedNoteId(newNote.id);
  };

  const saveCurrentNote = () => {
    if (!selectedNoteId) return;

    setNotes(notes.map(note =>
      note.id === selectedNoteId
        ? { ...note, title: title || 'Untitled', content, updatedAt: new Date().toISOString() }
        : note
    ));
  };

  const deleteCurrentNote = () => {
    if (!selectedNoteId) return;

    setNotes(notes.filter(note => note.id !== selectedNoteId));
    setSelectedNoteId(null);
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

  const selectedNote = notes.find(note => note.id === selectedNoteId);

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
          <FileText size={20} />
          Notes & Typing
        </h2>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white/10 rounded-lg transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* 탭 */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('notes')}
          className={`px-3 py-1 rounded-lg text-sm transition-colors ${activeTab === 'notes'
            ? 'bg-white/20 text-white'
            : 'bg-white/10 text-white/70 hover:bg-white/15'
            }`}
        >
          <FileText size={16} className="inline mr-1" />
          Notes
        </button>
        <button
          onClick={() => setActiveTab('quotes')}
          className={`px-3 py-1 rounded-lg text-sm transition-colors ${activeTab === 'quotes'
            ? 'bg-white/20 text-white'
            : 'bg-white/10 text-white/70 hover:bg-white/15'
            }`}
        >
          <PenTool size={16} className="inline mr-1" />
          Typing
        </button>
      </div>

      {/* Notes 탭 */}
      {activeTab === 'notes' && (
        <div className="flex gap-4">
          {/* 노트 목록 */}
          <div className="w-32 border-r border-white/10 pr-3">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium">All Notes</h3>
              <button
                onClick={createNewNote}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                title="New Note"
              >
                <Plus size={14} />
              </button>
            </div>

            <div className="space-y-1 max-h-64 overflow-y-auto">
              {notes.map(note => (
                <button
                  key={note.id}
                  onClick={() => setSelectedNoteId(note.id)}
                  className={`w-full text-left p-2 rounded-lg text-xs transition-colors ${selectedNoteId === note.id
                    ? 'bg-white/20 text-white'
                    : 'hover:bg-white/10 text-white/70'
                    }`}
                >
                  <div className="font-medium truncate">{note.title}</div>
                  <div className="text-white/50 text-xs">
                    {new Date(note.updatedAt).toLocaleDateString()}
                  </div>
                </button>
              ))}
              {notes.length === 0 && (
                <div className="text-center text-white/40 text-xs py-4">
                  No notes yet
                </div>
              )}
            </div>
          </div>

          {/* 노트 편집기 */}
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Note title..."
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/50 outline-none focus:border-white/40"
                />

                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Start typing your note..."
                  className="w-full h-64 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/50 outline-none focus:border-white/40 resize-none"
                />

                <div className="flex gap-2">
                  <button
                    onClick={saveCurrentNote}
                    className="flex items-center gap-1 px-3 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-xs transition-colors"
                  >
                    <Save size={12} />
                    Save
                  </button>
                  <button
                    onClick={deleteCurrentNote}
                    className="flex items-center gap-1 px-3 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-xs transition-colors"
                  >
                    <Trash2 size={12} />
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 text-white/40 text-sm">
                Select a note to edit or create a new one
              </div>
            )}
          </div>
        </div>
      )}

      {/* Typing 탭 */}
      {activeTab === 'quotes' && (
        <div className="flex flex-col">
          {/* 원문 + 타이핑 통합 */}
          {currentQuote && (
            <div className="bg-white/5 rounded-lg p-6">
              <div className="text-sm leading-relaxed relative">
                <textarea
                  value={userInput}
                  onChange={handleTypingInput}
                  placeholder=""
                  className="absolute inset-0 bg-transparent text-transparent outline-none resize-none"
                  style={{
                    caretColor: 'transparent',
                    fontSize: 'inherit',
                    lineHeight: 'inherit',
                    fontFamily: 'inherit'
                  }}
                  autoFocus
                />
                {currentQuote.content.split('').map((char, index) => {
                  const isTyped = index < userInput.length;
                  const isCorrect = userInput[index] === char;

                  return (
                    <span
                      key={index}
                      className={`${isTyped
                        ? isCorrect
                          ? 'text-white' // 정확하게 타이핑된 문자는 흰색
                          : 'text-red-400' // 오류 문자는 빨간색 글자만
                        : 'text-white/30' // 아직 타이핑되지 않은 문자는 흐리게
                        }`}
                    >
                      {char}
                    </span>
                  );
                })}
              </div>
              <div className="text-right mt-2">
                <cite className="text-xs text-white/60">— {currentQuote.author}</cite>
              </div>
            </div>
          )}

          {/* Next Quote 버튼 */}
          {currentQuote && (
            <div className="flex justify-end mt-3">
              {showResults && (
                <button
                  onClick={saveTypingResultAsNote}
                  className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded text-xs transition-colors mr-2"
                >
                  Save
                </button>
              )}
              <button
                onClick={fetchRandomQuote}
                className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded text-xs transition-colors"
              >
                Next Quote
              </button>
            </div>
          )}

          {/* 로딩 중 */}
          {isLoadingQuote && (
            <div className="flex justify-center py-6">
              <RefreshCw size={24} className="animate-spin text-white/40" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
