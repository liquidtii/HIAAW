// src/components/ambience/VideoEngine.tsx
'use client';
import { useRef, useEffect, useState } from 'react';
import { PlaybackUrl } from '@/types/index.d';

export default function VideoEngine({ playbackUrl, volume = 70, hasUserInteracted = false, isLoading = false }: { playbackUrl: PlaybackUrl | string; volume?: number; hasUserInteracted?: boolean; isLoading?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // 사용자 상호작용 후 음소거 해제 및 재생
  useEffect(() => {
    if (videoRef.current && hasUserInteracted) {
      videoRef.current.muted = false;
      videoRef.current.play().catch(err => console.log('Play error:', err));
    }
  }, [hasUserInteracted]);

  // 볼륨 변경 감지 및 비디오 볼륨 업데이트
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume / 100;
    }
  }, [volume]);

  // 하위 호환성: 문자열이 들어오면 video 타입으로 변환
  const config: PlaybackUrl = typeof playbackUrl === 'string'
    ? { type: 'video', url: playbackUrl }
    : playbackUrl;

  // 화면 무조건 채우기 (cover)
  const wrapperClass = "fixed inset-0 overflow-hidden -z-10";
  // scale-125로 확대해서 양끝 black bar를 확실히 잘라냅니다
  const innerClass = "absolute top-1/2 left-1/2 min-w-full min-h-full w-auto h-auto -translate-x-1/2 -translate-y-1/2 scale-125";

  // YouTube 임베드 (cover + 확대)
  // common refs/hooks for YouTube

  // 볼륨 변경 시 postMessage로 YouTube player에 전달
  useEffect(() => {
    if (config.type === 'youtube' && iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'setVolume', args: [volume] }),
        '*'
      );
    }
  }, [volume, config.type]);

  // 영상 변경 후 볼륨 다시 설정 (영상이 로드된 후 실행)
  useEffect(() => {
    if (config.type === 'youtube' && iframeRef.current && iframeRef.current.contentWindow) {
      // 즉시 볼륨 설정 (지연 없음)
      const setVolumeImmediate = () => {
        if (iframeRef.current?.contentWindow) {
          // 음소거 상태 먼저 설정
          if (!hasUserInteracted) {
            iframeRef.current.contentWindow.postMessage(
              JSON.stringify({ event: 'command', func: 'mute', args: [] }),
              '*'
            );
          }
          // 볼륨 설정
          iframeRef.current.contentWindow.postMessage(
            JSON.stringify({ event: 'command', func: 'setVolume', args: [volume] }),
            '*'
          );
        }
      };

      // 여러 시점에서 시도하여 확실성 보장
      setVolumeImmediate(); // 즉시
      const timer1 = setTimeout(setVolumeImmediate, 100); // 100ms 후
      const timer2 = setTimeout(setVolumeImmediate, 500); // 500ms 후  
      const timer3 = setTimeout(setVolumeImmediate, 1000); // 1초 후

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
      };
    }
  }, [config.url, volume, hasUserInteracted, config.type]);

  // 상호작용 후 음소거 해제 명령
  useEffect(() => {
    if (config.type === 'youtube' && iframeRef.current && iframeRef.current.contentWindow && hasUserInteracted) {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'unMute', args: [] }),
        '*'
      );
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
        '*'
      );
    }
  }, [hasUserInteracted, config.type]);

  // YouTube 임베드 (cover + 확대)
  if (config.type === 'youtube') {
    // URL에 필요한 쿼리 추가
    try {
      const yurl = new URL(config.url);
      yurl.searchParams.set('autoplay', '1');
      yurl.searchParams.set('controls', '0');
      yurl.searchParams.set('modestbranding', '1');
      yurl.searchParams.set('playsinline', '1');
      // 항상 30초부터 시작하도록 t 또는 start가 없는 경우 설정
      if (!yurl.searchParams.has('start') && !yurl.searchParams.has('t')) {
        yurl.searchParams.set('start', '30');
      }
      // 처음에는 음소거 상태. 상호작용 후 hasUserInteracted prop이 true이면 unmute 쿼리로 변경
      yurl.searchParams.set('mute', hasUserInteracted ? '0' : '1');
      // enable JS API so we can postMessage later if needed
      yurl.searchParams.set('enablejsapi', '1');
      const src = yurl.toString();
      return (
        <div className={wrapperClass}>
          <iframe
            ref={iframeRef}
            key={src}
            src={src}
            className={`${innerClass} border-none`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
          {isLoading && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-10">
              <div className="p-4 bg-white/10 backdrop-blur-md rounded-lg">
                <p className="text-white">영상을 불러오는 중...</p>
              </div>
            </div>
          )}
        </div>
      );
    } catch (e) {
      // 만약 URL 파싱 실패하면 원본을 그대로 사용
      return (
        <div className={wrapperClass}>
          <iframe
            ref={iframeRef}
            key={config.url}
            src={config.url}
            className={`${innerClass} border-none`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
          {isLoading && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-10">
              <div className="p-4 bg-white/10 backdrop-blur-md rounded-lg">
                <p className="text-white">영상을 불러오는 중...</p>
              </div>
            </div>
          )}
        </div>
      );
    }
  }

  // 일반 비디오 (MP4 등, cover)
  return (
    <div className={wrapperClass}>
      <video
        ref={videoRef}
        src={config.url}
        autoPlay
        muted
        loop
        className={innerClass + " object-cover"}
      />
      {isLoading && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-10">
          <div className="p-4 bg-white/10 backdrop-blur-md rounded-lg">
            <p className="text-white">영상을 불러오는 중...</p>
          </div>
        </div>
      )}
    </div>
  );
}