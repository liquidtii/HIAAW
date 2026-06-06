'use client';

import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Settings } from 'lucide-react';
import * as Tone from 'tone';

export default function PomodoroTimer({ isOpen, onClose, position }: { isOpen: boolean; onClose: () => void; position?: { x: number; y: number } }) {
  const [workTime, setWorkTime] = useState(25); // 분 단위
  const [breakTime, setBreakTime] = useState(5); // 분 단위
  const [timeLeft, setTimeLeft] = useState(workTime * 60); // 초 단위
  const [isRunning, setIsRunning] = useState(false);
  const [isWorkSession, setIsWorkSession] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [workTimeInput, setWorkTimeInput] = useState('25'); // 인풋 필드 값
  const [breakTimeInput, setBreakTimeInput] = useState('5'); // 인풋 필드 값
  const [internalPosition, setInternalPosition] = useState(position || { x: 120, y: 50 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const modalRef = useRef<HTMLDivElement>(null);

  // props로 받은 위치가 변경되면 내부 위치 업데이트
  useEffect(() => {
    if (position) {
      setInternalPosition(position);
    }
  }, [position]);

  // 위치 저장하기 (드래그할 때만)
  useEffect(() => {
    if (internalPosition.x !== 120 || internalPosition.y !== 50) {
      localStorage.setItem('pomodoroPosition', JSON.stringify(internalPosition));
    }
  }, [internalPosition]);

  // 타이머 로직
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      // 세션 전환 및 벨소리
      setIsRunning(false);
      playBellSound();
      setIsWorkSession(!isWorkSession);
      setTimeLeft(isWorkSession ? breakTime * 60 : workTime * 60);
      // 자동으로 다음 세션 시작
      setTimeout(() => {
        setIsRunning(true);
      }, 1000); // 1초 후 자동 시작
    }

    return () => clearInterval(interval);
  }, [isRunning, timeLeft, isWorkSession, workTime, breakTime]);

  // 벨소리 재생 함수
  const playBellSound = async () => {
    try {
      // Tone.js를 사용한 자연스러운 알람 소리
      const synth = new Tone.Synth();
      synth.volume.value = -10; // 볼륨 조절

      // 알람 멜로디: C-E-G-C (C장조)
      const now = Tone.now();

      // 첫 번째 음 (C)
      synth.triggerAttackRelease('C4', now);

      // 0.2초 후 두 번째 음 (E)
      synth.triggerAttackRelease('E4', now + 0.2);

      // 0.4초 후 세 번째 음 (G)
      synth.triggerAttackRelease('G4', now + 0.4);

      // 0.6초 후 네 번째 음 (C - 한 옥타브 높음)
      synth.triggerAttackRelease('C5', now + 0.6);

      // 1초 후 사운드 정리
      setTimeout(() => {
        synth.dispose();
      }, 1000);

    } catch (error) {
      // Tone.js가 로드되지 않았을 경우 Web Audio API로 대체
      console.error('Tone.js not loaded, using fallback:', error);
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

      const oscillator1 = audioContext.createOscillator();
      const gainNode1 = audioContext.createGain();
      oscillator1.connect(gainNode1);
      gainNode1.connect(audioContext.destination);
      oscillator1.frequency.setValueAtTime(523.25, audioContext.currentTime);
      oscillator1.frequency.exponentialRampToValueAtTime(261.63, audioContext.currentTime + 0.3);
      gainNode1.gain.setValueAtTime(0.4, audioContext.currentTime);
      gainNode1.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      oscillator1.start(audioContext.currentTime);
      oscillator1.stop(audioContext.currentTime + 0.5);

      setTimeout(() => {
        const oscillator2 = audioContext.createOscillator();
        const gainNode2 = audioContext.createGain();
        oscillator2.connect(gainNode2);
        gainNode2.connect(audioContext.destination);
        oscillator2.frequency.setValueAtTime(659.25, audioContext.currentTime);
        oscillator2.frequency.exponentialRampToValueAtTime(329.63, audioContext.currentTime + 0.3);
        gainNode2.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
        oscillator2.start(audioContext.currentTime);
        oscillator2.stop(audioContext.currentTime + 0.4);
      }, 600);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLButtonElement ||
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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setIsWorkSession(true);
    setTimeLeft(workTime * 60);
  };

  const updateTimes = () => {
    // 인풋 값으로 실제 시간 설정
    const finalWorkTime = workTimeInput === '' ? 25 : parseInt(workTimeInput) || 25;
    const finalBreakTime = breakTimeInput === '' ? 5 : parseInt(breakTimeInput) || 5;

    setIsRunning(false);
    setIsWorkSession(true);
    setWorkTime(Math.max(1, Math.min(60, finalWorkTime)));
    setBreakTime(Math.max(1, Math.min(30, finalBreakTime)));
    setTimeLeft(Math.max(1, Math.min(60, finalWorkTime)) * 60);
    setShowSettings(false);

    // 인풋 필드 동기화
    setWorkTimeInput(Math.max(1, Math.min(60, finalWorkTime)).toString());
    setBreakTimeInput(Math.max(1, Math.min(30, finalBreakTime)).toString());
  };

  const handleWorkTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setWorkTimeInput(e.target.value); // 그냥 인풋 값만 설정
  };

  const handleBreakTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBreakTimeInput(e.target.value); // 그냥 인풋 값만 설정
  };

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
        <h2 className="text-base font-semibold">Pomodoro Timer</h2>
        <div className="w-6"></div>
      </div>

      {/* 설정 폼 */}
      {showSettings && (
        <div className="mb-3 p-2 bg-white/5 rounded-lg">
          <div className="space-y-2">
            <div>
              <label className="text-xs text-white/70">Work Time (minutes)</label>
              <input
                type="number"
                min="1"
                max="60"
                value={workTimeInput}
                onChange={handleWorkTimeChange}
                className="w-full mt-1 bg-white/10 border border-white/20 rounded px-2 py-1 text-white placeholder-white/50 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-white/70">Break Time (minutes)</label>
              <input
                type="number"
                min="1"
                max="30"
                value={breakTimeInput}
                onChange={handleBreakTimeChange}
                className="w-full mt-1 bg-white/10 border border-white/20 rounded px-2 py-1 text-white placeholder-white/50 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={updateTimes}
                className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-xs transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => setShowSettings(false)}
                className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-xs transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 타이머 표시 */}
      <div className="text-center mb-3">
        <div className="text-3xl font-bold mb-1">
          {formatTime(timeLeft)}
        </div>
        <div className="text-xs text-white/70">
          {isWorkSession ? 'Work Session' : 'Break Time'}
        </div>
      </div>

      {/* 컨트롤 버튼 */}
      <div className="flex items-center justify-center gap-2 mb-2">
        <button
          onClick={toggleTimer}
          className="p-1.5 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
        >
          {isRunning ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <button
          onClick={resetTimer}
          className="p-1.5 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
        >
          <RotateCcw size={16} />
        </button>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-1.5 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
        >
          <Settings size={16} />
        </button>
      </div>

      {/* 세션 정보 */}
      <div className="text-center text-xs text-white/50">
        Work: {workTime}min | Break: {breakTime}min
      </div>
    </div>
  );
}
