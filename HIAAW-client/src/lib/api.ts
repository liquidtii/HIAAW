// src/lib/api.ts
import { SearchVibeResponse, SearchVibeResponseList, PlaybackUrl, VideoResult } from "@/types/index.d";

// Next.js 서버를 통해 외부 API로 프록시 요청
const API_BASE_URL = ""; // 빈 문자열로 두고 /api/search-vibe를 사용

/**
 * 검색 쿼리로 API에 요청하고 재생 가능한 URL 정보를 반환받습니다 (단일 결과 호환)
 * @param query - 검색 단어
 * @returns PlaybackUrl 객체 또는 null
 */
export async function searchVibe(query: string): Promise<PlaybackUrl | null> {
  try {
    const url = `/api/search-vibe?query=${encodeURIComponent(query)}`; // 내부 API 라우트 호출

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      console.error(`API 오류: ${response.status}`);
      return null;
    }

    const data = await response.json();

    // 새로운 다중 결과 형식 처리 - 백엔드에서 직접 배열로 반환
    if (Array.isArray(data) && data.length > 0) {
      const firstResult = data[0];
      if (firstResult.type === "youtube" && firstResult.embedUrl) {
        return {
          type: "youtube",
          url: firstResult.embedUrl,
          videoId: firstResult.videoId,
        };
      }
    }

    // results 래퍼 형식 처리
    if (data.results && Array.isArray(data.results) && data.results.length > 0) {
      const firstResult = data.results[0];
      if (firstResult.type === "youtube" && firstResult.embedUrl) {
        return {
          type: "youtube",
          url: firstResult.embedUrl,
          videoId: firstResult.videoId,
        };
      }
    }

    // 기존 단일 결과 형식 처리 (하위 호환성)
    if (data.type === "youtube" && data.embedUrl) {
      return {
        type: "youtube",
        url: data.embedUrl,
        videoId: data.videoId,
      };
    }

    // 일반 비디오 URL이면 video 타입으로 반환
    if (data.videoUrl && typeof data.videoUrl === "string") {
      return {
        type: "video",
        url: data.videoUrl,
      };
    }

    console.warn("API 응답에서 재생 가능한 URL을 찾을 수 없습니다:", data);
    return null;
  } catch (error) {
    console.error("API 요청 중 오류 발생:", error);
    return null;
  }
}

/**
 * 검색 쿼리로 API에 요청하고 여러 비디오 결과를 반환받습니다
 * @param query - 검색 단어
 * @returns VideoResult 배열 또는 null
 */
export async function searchVibeMultiple(query: string): Promise<VideoResult[] | null> {
  try {
    const url = `/api/search-vibe?query=${encodeURIComponent(query)}`; // 내부 API 라우트 호출

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      console.error(`API 오류: ${response.status}`);
      return null;
    }

    const data = await response.json();

    // 다중 결과 형식 처리 - 백엔드에서 직접 배열로 반환
    if (Array.isArray(data)) {
      return data;
    }

    // results 래퍼 형식 처리
    if (data.results && Array.isArray(data.results)) {
      return data.results;
    }

    // 기존 단일 결과 형식을 다중 결과로 변환 (하위 호환성)
    if (data.type === "youtube" && data.embedUrl && data.videoId) {
      return [{
        type: data.type,
        videoId: data.videoId,
        embedUrl: data.embedUrl,
        title: data.title || "Unknown Title"
      }];
    }

    console.warn("API 응답에서 비디오 결과를 찾을 수 없습니다:", data);
    return [];
  } catch (error) {
    console.error("API 요청 중 오류 발생:", error);
    return null;
  }
}
