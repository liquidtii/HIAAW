'use client';
import { useState, useRef } from 'react';

// 부모에게서 onSearch라는 함수를 props로 받겠다는 선언
// onSearch는 Promise를 반환해야 로딩 상태를 정상적으로 해제합니다.
export default function MoodSearch({
  onSearch,
}: {
  onSearch: (keyword: string) => Promise<any>;
}) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 포커스 얻었을 때
  const handleFocus = () => {
    console.log('handleFocus called');
    setIsFocused(true);
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
  };

  // 포커스 잃었을 때
  const handleBlur = () => {
    console.log('handleBlur called');
    setIsFocused(false);
    // 3초 뒤에 숨김 시작
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
    hideTimeoutRef.current = setTimeout(() => {
      console.log('Hiding after 3 seconds');
      setIsHovered(false);
      setIsFocused(false);
    }, 3000);
  };

  // 마우스가 Input창 근처에 있을 때
  const handleMouseEnter = () => {
    console.log('handleMouseEnter called');
    setIsHovered(true);
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
  };

  // 마우스가 Input창을 뗐을 때
  const handleMouseLeave = () => {
    console.log('handleMouseLeave called');
    if (!isFocused) { // 포커스가 없을 때만 숨김 시작
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
      hideTimeoutRef.current = setTimeout(() => {
        console.log('Hiding after mouse leave');
        setIsHovered(false);
      }, 3000);
    }
  };

  const handleKeyDown = async (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && text.trim()) {
      setLoading(true);
      const kw = text;
      setText("");
      try {
        await onSearch(kw);
      } finally {
        setLoading(false);
      }
      // 검색 후 3초 뒤에 자동 숨김 시작
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
      hideTimeoutRef.current = setTimeout(() => {
        console.log('Auto hiding after search');
        setIsHovered(false);
        setIsFocused(false);
      }, 3000);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
    if (loading) setLoading(false); // 새 입력이 시작되면 로딩 메시지 제거

    // 입력 중에는 숨김 타이머 취소하고 보여주기
    setIsHovered(true);
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
  };

  // 표시 상태 계산 (hover 또는 focus 중 하나라도 true이면 표시)
  const shouldShow = isHovered || isFocused;

  // CSS transition 스타일 계산
  const getTransitionStyle = () => {
    if (shouldShow) {
      return {
        opacity: 1,
        transition: 'opacity 0.5s ease 0s' // 즉시 나타남 (0.5초 동안)
      };
    } else {
      return {
        opacity: 0,
        transition: 'opacity 0.5s ease 3s' // 3초 딜레이 후 0.5초 동안 사라짐
      };
    }
  };

  return (
    <div
      className="p-4 bg-white/5 backdrop-blur-xl backdrop-saturate-150 border border-white/8 rounded-2xl shadow-lg shadow-black/20"
      style={getTransitionStyle()}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <input
        type="text"
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={loading ? "Loading..." : "What mood are you looking for?"}
        className="bg-transparent border-none outline-none text-white/90 placeholder-white/50 w-64"
      />
    </div>
  );
}
