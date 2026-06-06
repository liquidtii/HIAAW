'use client';

import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X, Plus, Calendar as CalendarIcon } from 'lucide-react';

interface CalendarTodoItem {
  id: string;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  date: string; // YYYY-MM-DD format
}

interface CalendarProps {
  isOpen: boolean;
  onClose: () => void;
  position?: { x: number; y: number };
}

export default function Calendar({ isOpen, onClose, position }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [calendarTodos, setCalendarTodos] = useState<CalendarTodoItem[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [internalPosition, setInternalPosition] = useState(position || { x: 120, y: 50 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const modalRef = useRef<HTMLDivElement>(null);

  // 로컬 스토리지에서 데이터 불러오기
  useEffect(() => {
    const savedTodos = localStorage.getItem('calendarTodos');
    if (savedTodos) {
      setCalendarTodos(JSON.parse(savedTodos));
    }
  }, []);

  // 데이터 저장하기
  useEffect(() => {
    localStorage.setItem('calendarTodos', JSON.stringify(calendarTodos));
  }, [calendarTodos]);

  // 위치 저장하기
  useEffect(() => {
    if (position) {
      setInternalPosition(position);
    }
  }, [position]);

  useEffect(() => {
    if (internalPosition.x !== 120 || internalPosition.y !== 50) {
      localStorage.setItem('calendarPosition', JSON.stringify(internalPosition));
    }
  }, [internalPosition]);

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const formatDate = (date: Date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  const getTodosForDate = (date: Date) => {
    const dateStr = formatDate(date);
    return calendarTodos.filter(todo => todo.date === dateStr);
  };

  const addTodo = () => {
    if (newTodoTitle.trim()) {
      const newTodo: CalendarTodoItem = {
        id: Date.now().toString(),
        title: newTodoTitle.trim(),
        completed: false,
        priority: 'medium',
        date: formatDate(selectedDate)
      };
      setCalendarTodos([...calendarTodos, newTodo]);
      setNewTodoTitle('');
      setShowAddForm(false);
    }
  };

  const toggleTodo = (id: string) => {
    setCalendarTodos(calendarTodos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: string) => {
    setCalendarTodos(calendarTodos.filter(todo => todo.id !== id));
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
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

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const selectedDateTodos = getTodosForDate(selectedDate);

  return (
    <div
      ref={modalRef}
      className="fixed bg-white/8 backdrop-blur-xl backdrop-saturate-150 border border-white/10 rounded-2xl p-4 w-[calc(80*0.8)] text-white/90 shadow-lg shadow-black/20"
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
          <CalendarIcon size={20} />
          Calendar
        </h2>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white/10 rounded-lg transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* 월 네비게이션 */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigateMonth('prev')}
          className="p-1 hover:bg-white/10 rounded-lg transition-colors"
        >
          <ChevronLeft size={18} />
        </button>
        <h3 className="text-base font-medium">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h3>
        <button
          onClick={() => navigateMonth('next')}
          className="p-1 hover:bg-white/10 rounded-lg transition-colors"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map(day => (
          <div key={day} className="text-center text-xs text-white/60 font-medium">
            {day}
          </div>
        ))}
      </div>

      {/* 달력 그리드 */}
      <div className="grid grid-cols-7 gap-1 mb-4">
        {/* 빈 칸 */}
        {Array.from({ length: firstDay }).map((_, index) => (
          <div key={`empty-${index}`} className="aspect-square" />
        ))}

        {/* 날짜 */}
        {Array.from({ length: daysInMonth }).map((_, index) => {
          const day = index + 1;
          const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
          const todos = getTodosForDate(date);
          const isSelected = formatDate(date) === formatDate(selectedDate);
          const isToday = formatDate(date) === formatDate(new Date());

          return (
            <button
              key={day}
              onClick={() => setSelectedDate(date)}
              className={`aspect-square flex flex-col items-center justify-center rounded-lg text-xs transition-all relative
                ${isSelected ? 'bg-white/20 ring-2 ring-white/40' : 'hover:bg-white/10'}
                ${isToday ? 'ring-1 ring-blue-400' : ''}
              `}
            >
              <span className={isToday ? 'text-blue-400 font-semibold' : ''}>
                {day}
              </span>
              {todos.length > 0 && (
                <div className="absolute bottom-1 flex gap-0.5">
                  {todos.slice(0, 3).map((_, i) => (
                    <div
                      key={i}
                      className="w-1 h-1 bg-white/60 rounded-full"
                    />
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* 선택된 날짜의 투두리스트 */}
      <div className="border-t border-white/10 pt-3">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-medium">
            {formatDate(selectedDate)}
          </h4>
          <button
            onClick={() => setShowAddForm(true)}
            className="p-1 hover:bg-white/10 rounded-lg transition-colors"
          >
            <Plus size={16} />
          </button>
        </div>

        {/* 추가 폼 */}
        {showAddForm && (
          <div className="mb-2 p-2 bg-white/5 rounded-lg">
            <input
              type="text"
              value={newTodoTitle}
              onChange={(e) => setNewTodoTitle(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTodo()}
              placeholder="Add todo for this date..."
              className="w-full bg-transparent border-none outline-none text-white placeholder-white/50 mb-2 text-sm"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={addTodo}
                className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-xs transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setNewTodoTitle('');
                }}
                className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-xs transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* 투두 목록 */}
        <div className="space-y-1 max-h-32 overflow-y-auto">
          {selectedDateTodos.map(todo => (
            <div
              key={todo.id}
              className={`flex items-center gap-2 py-1 text-xs transition-all ${todo.completed ? 'opacity-60' : ''}`}
            >
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo.id)}
                className="w-3 h-3 rounded border-white/30 bg-white/10 checked:bg-white/60"
              />
              <span className={`flex-1 ${todo.completed ? 'line-through' : ''}`}>
                {todo.title}
              </span>
              <button
                onClick={() => deleteTodo(todo.id)}
                className="p-0.5 hover:bg-white/10 rounded transition-colors"
              >
                <X size={12} />
              </button>
            </div>
          ))}
          {selectedDateTodos.length === 0 && (
            <div className="text-center text-white/40 text-xs py-2">
              No todos for this date
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
