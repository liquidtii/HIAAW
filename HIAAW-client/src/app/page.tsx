'use client'; // 상태를 쓰려면 이게 필수입니다!

import { useState, useEffect } from 'react';

import VideoEngine from "@/components/ambience/VideoEngine";

import MoodSearch from "@/components/ambience/MoodSearch";

import SideBar from "@/components/ambience/SideBar";

import { MOCK_MOODS } from "@/lib/mockData";

import { searchVibe, searchVibeMultiple } from "@/lib/api";

import { PlaybackUrl, VideoResult } from "@/types/index.d";



export default function Home() {

  // 현재 선택된 영상을 상태로 관리합니다.

  const [currentVideo, setCurrentVideo] = useState<PlaybackUrl | string>(MOCK_MOODS[0].videoUrl);

  const [availableVideos, setAvailableVideos] = useState<VideoResult[]>([]);

  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

  const [volume, setVolume] = useState(70);

  const [hasUserInteracted, setHasUserInteracted] = useState(false);

  const [isLoading, setIsLoading] = useState(false);



  // localStorage에서 상태 복원 (클라이언트에서만 실행)

  useEffect(() => {

    if (typeof window !== 'undefined') {

      const savedCurrentVideo = localStorage.getItem('currentVideo');

      if (savedCurrentVideo) {

        try {

          setCurrentVideo(JSON.parse(savedCurrentVideo));

        } catch (error) {

          console.error('Failed to parse saved currentVideo:', error);

        }

      }



      const savedAvailableVideos = localStorage.getItem('availableVideos');

      if (savedAvailableVideos) {

        try {

          setAvailableVideos(JSON.parse(savedAvailableVideos));

        } catch (error) {

          console.error('Failed to parse saved availableVideos:', error);

        }

      }



      const savedCurrentVideoIndex = localStorage.getItem('currentVideoIndex');

      if (savedCurrentVideoIndex) {

        setCurrentVideoIndex(parseInt(savedCurrentVideoIndex, 10));

      }



      const savedVolume = localStorage.getItem('volume');

      if (savedVolume) {

        setVolume(parseInt(savedVolume, 10));

      }

    }

  }, []);



  // 사용자 상호작용 감지

  useEffect(() => {

    const handleUserInteraction = () => {

      setHasUserInteracted(true);

      document.removeEventListener('click', handleUserInteraction);

    };

    document.addEventListener('click', handleUserInteraction);

    return () => document.removeEventListener('click', handleUserInteraction);

  }, []);



  // localStorage에 상태 저장

  useEffect(() => {

    if (typeof window !== 'undefined') {

      localStorage.setItem('currentVideo', JSON.stringify(currentVideo));

    }

  }, [currentVideo]);



  useEffect(() => {

    if (typeof window !== 'undefined') {

      localStorage.setItem('availableVideos', JSON.stringify(availableVideos));

    }

  }, [availableVideos]);



  useEffect(() => {

    if (typeof window !== 'undefined') {

      localStorage.setItem('currentVideoIndex', currentVideoIndex.toString());

    }

  }, [currentVideoIndex]);



  useEffect(() => {

    if (typeof window !== 'undefined') {

      localStorage.setItem('volume', volume.toString());

    }

  }, [volume]);



  const handleSearch = async (keyword: string) => {

    setIsLoading(true);

    try {

      // API에서 여러 재생 정보 가져오기

      const videoResults = await searchVibeMultiple(keyword);



      if (videoResults && videoResults.length > 0) {

        setAvailableVideos(videoResults);

        setCurrentVideoIndex(0);



        // 첫 번째 비디오를 현재 비디오로 설정

        const firstVideo = videoResults[0];

        const playbackUrl: PlaybackUrl = {

          type: "youtube",

          url: firstVideo.embedUrl,

          videoId: firstVideo.videoId,

        };

        setCurrentVideo(playbackUrl);

      } else {

        // API 실패 시 mock data에서 찾기

        const found = MOCK_MOODS.find(m => m.keyword === keyword);

        if (found) {

          setCurrentVideo(found.videoUrl);

          setAvailableVideos([]);

        }

      }

    } catch (error) {

      console.error("검색 중 오류:", error);

      // 비상책: mock data에서 찾기

      const found = MOCK_MOODS.find(m => m.keyword === keyword);

      if (found) {

        setCurrentVideo(found.videoUrl);

        setAvailableVideos([]);

      }

    } finally {

      setIsLoading(false);

    }

  };



  const handlePreviousVideo = () => {

    if (availableVideos.length > 0) {

      setIsLoading(true);

      const newIndex = currentVideoIndex === 0 ? availableVideos.length - 1 : currentVideoIndex - 1;

      setCurrentVideoIndex(newIndex);



      const video = availableVideos[newIndex];

      const playbackUrl: PlaybackUrl = {

        type: "youtube",

        url: video.embedUrl,

        videoId: video.videoId,

      };

      setCurrentVideo(playbackUrl);



      // 영상 전환 효과를 위해 잠시 후 로딩 상태 해제

      setTimeout(() => setIsLoading(false), 500);

    }

  };



  const handleNextVideo = () => {

    if (availableVideos.length > 0) {

      setIsLoading(true);

      const newIndex = (currentVideoIndex + 1) % availableVideos.length;

      setCurrentVideoIndex(newIndex);



      const video = availableVideos[newIndex];

      const playbackUrl: PlaybackUrl = {

        type: "youtube",

        url: video.embedUrl,

        videoId: video.videoId,

      };

      setCurrentVideo(playbackUrl);



      // 영상 전환 효과를 위해 잠시 후 로딩 상태 해제

      setTimeout(() => setIsLoading(false), 500);

    }

  };



  return (

    <main className="relative w-full h-screen overflow-hidden">

      {/* 1. 상태(currentVideo)가 변할 때마다 영상이 바뀝니다 */}

      <VideoEngine playbackUrl={currentVideo} volume={volume} hasUserInteracted={hasUserInteracted} isLoading={isLoading} />



      {/* 2. 검색창에서 키워드 입력 시 API로부터 영상을 받아와 업데이트 */}

      <div className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center pointer-events-none">

        <div className="pointer-events-auto">

          <MoodSearch onSearch={handleSearch} />

        </div>

      </div>



      {/* 3. 비디오 네비게이션 화살표 */}

      {availableVideos.length > 1 && (

        <>

          {/* 왼쪽 화살표 */}

          <button

            onClick={handlePreviousVideo}

            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-md text-white p-3 rounded-full hover:bg-white/20 transition-all duration-200 pointer-events-auto"

            aria-label="이전 영상"

          >

            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">

              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />

            </svg>

          </button>



          {/* 오른쪽 화살표 */}

          <button

            onClick={handleNextVideo}

            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-md text-white p-3 rounded-full hover:bg-white/20 transition-all duration-200 pointer-events-auto"

            aria-label="다음 영상"

          >

            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">

              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />

            </svg>

          </button>

        </>

      )}



      {/* 4. 왼쪽 사이드바 */}

      <SideBar volume={volume} onVolumeChange={setVolume} />

    </main>

  );

}