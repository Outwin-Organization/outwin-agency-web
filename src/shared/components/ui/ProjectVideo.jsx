"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";

/**
 * ProjectVideo - A lazy-loading video component supporting both embeds and uploads
 * 
 * Features:
 * - Lazy loading with Intersection Observer
 * - YouTube/Vimeo embed support
 * - HTML5 video for uploaded files
 * - Custom poster/thumbnail
 * - Play button overlay
 * 
 * @param {{video?: {type?: string, url?: string, fileUrl?: string, posterUrl?: string}, className?: string}} props

 */
export default function ProjectVideo({ video, className = "" }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const containerRef = useRef(null);
  const videoRef = useRef(null);

  // Parse YouTube/Vimeo URL to get embed ID
  const getEmbedId = useCallback((url) => {
    if (!url) return null;

    // YouTube patterns
    const youtubePatterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /youtube\.com\/v\/([^&\n?#]+)/,
    ];

    for (const pattern of youtubePatterns) {
      const match = url.match(pattern);
      if (match) {
        return { platform: "youtube", id: match[1] };
      }
    }

    // Vimeo patterns
    const vimeoPattern = /(?:vimeo\.com\/)(\d+)/;
    const vimeoMatch = url.match(vimeoPattern);
    if (vimeoMatch) {
      return { platform: "vimeo", id: vimeoMatch[1] };
    }

    return null;
  }, []);

  // Intersection Observer for lazy loading
  useEffect(() => {
    const currentRef = containerRef.current;
    if (!currentRef) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "100px" }
    );

    observer.observe(currentRef);

    return () => observer.disconnect();
  }, []);

  // Handle loading state
  const handleVideoLoad = () => {
    setIsLoaded(true);
  };

  // Handle play button click
  const handlePlay = () => {
    setIsPlaying(true);
    if (video.type === "upload" && videoRef.current) {
      videoRef.current.play();
    }
  };

  // Render nothing if no video data
  if (!video || (!video.url && !video.fileUrl)) {
    return null;
  }

  const embedData = video.type === "embed" ? getEmbedId(video.url) : null;

  return (
    <div
      ref={containerRef}
      className={`relative aspect-video rounded-2xl overflow-hidden bg-[#003349] border border-[#45B7BA]/20 ${className}`}
    >
      {/* Loading Skeleton */}
      {!isLoaded && isInView && (
        <div className="absolute inset-0 bg-[#003349] animate-pulse flex items-center justify-center">
          <div className="w-16 h-16 rounded-full border-4 border-[#45B7BA]/30 border-t-[#45B7BA] animate-spin" />
        </div>
      )}

      {/* Poster/Thumbnail with Play Button */}
      {video.posterUrl && !isPlaying && (
        <div className="absolute inset-0 z-10">
          <Image
            src={video.posterUrl}
            alt="Video thumbnail"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          <div className="absolute inset-0 bg-black/30" />
          
          {/* Play Button */}
          <button
            type="button"
            onClick={handlePlay}
            className="absolute inset-0 flex items-center justify-center group"
            aria-label="Play video"
          >
            <div className="w-20 h-20 rounded-full bg-[#45B7BA]/90 flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:bg-[#45B7BA] shadow-2xl">
              <svg
                className="w-8 h-8 text-black ml-1"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </button>
        </div>
      )}

      {/* Video Content (only load when in view) */}
      {isInView && (
        <>
          {/* Embed Video (YouTube/Vimeo) */}
          {video.type === "embed" && embedData && (isPlaying || !video.posterUrl) && (
            <iframe
              src={
                embedData.platform === "youtube"
                  ? `https://www.youtube.com/embed/${embedData.id}?autoplay=${isPlaying ? 1 : 0}&rel=0`
                  : `https://player.vimeo.com/video/${embedData.id}?autoplay=${isPlaying ? 1 : 0}`
              }
              title="Project video"
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              onLoad={handleVideoLoad}
            />
          )}

          {/* Uploaded Video (HTML5) */}
          {video.type === "upload" && video.fileUrl && (isPlaying || !video.posterUrl) && (
            <video
              ref={videoRef}
              src={video.fileUrl}
              poster={video.posterUrl}
              controls
              playsInline
              className="absolute inset-0 w-full h-full object-contain bg-black"
              onLoadedData={handleVideoLoad}
            >
              Your browser does not support the video tag.
            </video>
          )}
        </>
      )}
    </div>
  );
}
