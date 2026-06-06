'use client';

import { useState, useEffect, useRef } from 'react';
import { Plus, X, Trash2, Square, CheckSquare } from 'lucide-react';

interface TodoItem {
  id: string;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  createdAt: string;
}

// 체크되지 않은 박스 컴포넌트
const UncheckedBox = () => (
  <Square size={20} className="text-white/60 hover:text-white/80 transition-all" />
);

// 체크된 박스 컴포넌트
const CheckedBox = () => (
  <CheckSquare size={20} className="text-white/80" />
);

export default function TodoList({ isOpen, onClose, position, onHeightChange }: { isOpen: boolean; onClose: () => void; position?: { x: number; y: number }; onHeightChange?: (height: number) => void }) {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [newTodo, setNewTodo] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [internalPosition, setInternalPosition] = useState(position || { x: 120, y: 50 }); // 사이드바 오른쪽 초기 위치
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const modalRef = useRef<HTMLDivElement>(null);

  // 로컬 스토리지에서 투두 불러오기
  useEffect(() => {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos));
    }
  }, []);

  // 투두 저장하기
  useEffect(() => {
    // todos 배열이 변경될 때마다 저장 (빈 배열 포함)
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  // props로 받은 위치가 변경되면 내부 위치 업데이트
  useEffect(() => {
    if (position) {
      setInternalPosition(position);
    }
  }, [position]);

  // 위치 저장하기 (드래그할 때만)
  useEffect(() => {
    if (internalPosition.x !== 120 || internalPosition.y !== 50) {
      localStorage.setItem('todoListPosition', JSON.stringify(internalPosition));
    }
  }, [internalPosition]);

  // 높이 변경 감지
  useEffect(() => {
    if (modalRef.current && onHeightChange) {
      const height = modalRef.current.offsetHeight;
      onHeightChange(height);
    }
  }, [todos, showAddForm, onHeightChange]);

  const addTodo = () => {
    if (newTodo.trim()) {
      const newTodoItem: TodoItem = {
        id: Date.now().toString(),
        title: newTodo.trim(),
        completed: false,
        priority: 'medium',
        createdAt: new Date().toISOString()
      };
      setTodos([...todos, newTodoItem]);
      setNewTodo('');
      setShowAddForm(false);
    }
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const updatePriority = (id: string, priority: 'low' | 'medium' | 'high') => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, priority } : todo
    ));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-400';
      case 'medium': return 'text-yellow-400';
      case 'low': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    // 입력 필드와 버튼에서는 드래그 방지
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
      className="fixed bg-white/8 backdrop-blur-xl backdrop-saturate-150 border border-white/10 rounded-2xl p-3 w-64 text-white/90 shadow-lg shadow-black/20"
      style={{
        left: `${internalPosition.x}px`,
        top: `${internalPosition.y}px`,
        cursor: isDragging ? 'grabbing' : 'grab'
      }}
      onMouseDown={handleMouseDown}
    >
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold">Todo List</h2>
        <div className="w-6"></div>
      </div>

      {/* 추가 폼 */}
      {showAddForm && (
        <div className="mb-3 p-2 bg-white/5 rounded-lg">
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTodo()}
            placeholder="Add new todo..."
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
                setNewTodo('');
              }}
              className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-xs transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* 투두 목록 */}
      <div className="space-y-1 max-h-72 overflow-y-auto">
        {todos.map((todo) => (
          <div
            key={todo.id}
            className={`flex items-center gap-2 py-1.5 transition-all ${todo.completed ? 'opacity-60' : ''
              }`}
          >
            <button
              onClick={() => toggleTodo(todo.id)}
              className="shrink-0"
            >
              {todo.completed ? <CheckedBox /> : <UncheckedBox />}
            </button>

            <p className={`flex-1 text-sm ${todo.completed ? 'line-through' : ''}`}>
              {todo.title}
            </p>

            <button
              onClick={() => deleteTodo(todo.id)}
              className="p-1 hover:bg-white/10 rounded transition-colors"
            >
              <Trash2 size={14} className="text-white/60 hover:text-white/80" />
            </button>
          </div>
        ))}
      </div>

      {/* 추가 버튼 */}
      <button
        onClick={() => setShowAddForm(true)}
        className="mt-2 w-full p-2 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center gap-2 transition-colors"
      >
        <Plus size={16} />
        <span className="text-sm">Add Todo</span>
      </button>
    </div>
  );
}
