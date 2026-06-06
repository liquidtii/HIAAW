// API 응답 타입 (단일 결과)
export interface SearchVibeResponse {
  type: "youtube" | "video" | string; // 비디오 타입
  videoId?: string; // YouTube video ID
  embedUrl?: string; // YouTube embed URL
  videoUrl?: string; // 일반 비디오 URL
  title?: string; // 비디오 제목
  [key: string]: any; // 기타 필드들
}

// API 응답 타입 (다중 결과)
export interface VideoResult {
  type: string;
  videoId: string;
  embedUrl: string;
  title: string;
}

export interface SearchVibeResponseList {
  results: VideoResult[];
}

// 내부 재생 URL 타입
export interface PlaybackUrl {
  type: "youtube" | "video";
  url: string;
  videoId?: string;
}

// 내부 상태 타입
export interface MoodData {
  id: string;
  keyword: string;
  videoUrl: string;
  uiColor?: string;
}
