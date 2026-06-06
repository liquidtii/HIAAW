// src/hooks/useMood.ts
import { MOCK_MOODS } from "@/lib/mockData";

export const useMood = () => {
  const getMoodData = (keyword: string) => {
    // 입력한 키워드가 포함된 데이터를 찾음
    const found = MOCK_MOODS.find(m => m.keyword === keyword);
    return found || MOCK_MOODS[0]; // 없으면 기본값 반환
  };

  return { getMoodData };
};