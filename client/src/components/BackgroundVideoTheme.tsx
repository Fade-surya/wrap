import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX, Play, Pause } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import thunderstormVideo from '@assets/Powerful night thunderstorm - Heavy Rain and Thunder - Rain Sounds for sleep - 1 hour Windy Rain_1754330067427.mp4';

export default function BackgroundVideoTheme() {
  const [isActive, setIsActive] = useLocalStorage('backgroundVideoActive', false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useLocalStorage('backgroundVideoMuted', false);
  const [volume, setVolume] = useLocalStorage('backgroundVideoVolume', 0.2);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fadeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const startFadeTimer = useCallback(() => {
    if (fadeTimeoutRef.current) {
      clearTimeout(fadeTimeoutRef.current);
    }
    fadeTimeoutRef.current = setTimeout(() => {
      if (!isHovering) {
        setControlsVisible(false);
      }
    }, 3000); // Fade after 3 seconds
  }, [isHovering]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = isMuted;
      
      if (isActive) {
        videoRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {
          setIsPlaying(false);
        });
      }
    }
  }, [isActive, isMuted, volume]);

  // Mouse hover detection for left side of screen
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const isOnLeftSide = e.clientX < 250; // Left 250px of screen
      
      if (isOnLeftSide && isActive) {
        setIsHovering(true);
        setControlsVisible(true);
        if (fadeTimeoutRef.current) {
          clearTimeout(fadeTimeoutRef.current);
        }
      } else {
        setIsHovering(false);
        if (isActive && controlsVisible) {
          startFadeTimer();
        }
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      if (fadeTimeoutRef.current) {
        clearTimeout(fadeTimeoutRef.current);
      }
    };
  }, [isActive, controlsVisible, startFadeTimer]);

  const toggleTheme = () => {
    setIsActive(!isActive);
    if (!isActive && videoRef.current) {
      videoRef.current.play().then(() => {
        setIsPlaying(true);
        // Start fade timer when theme is activated
        startFadeTimer();
      }).catch(() => {
        setIsPlaying(false);
      });
    } else if (videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
      setControlsVisible(true); // Show controls when theme is off
      if (fadeTimeoutRef.current) {
        clearTimeout(fadeTimeoutRef.current);
      }
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {
          setIsPlaying(false);
        });
      }
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
  };

  return (
    <>
      {/* Background Video */}
      {isActive && (
        <div className="fixed inset-0 z-[-1] overflow-hidden">
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover"
            loop
            playsInline
            muted={isMuted}
          >
            <source src={thunderstormVideo} type="video/mp4" />
          </video>
          {/* Overlay to make content readable */}
          <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px]"></div>
        </div>
      )}

      {/* Floating Controls */}
      <div 
        className={`fixed bottom-20 left-6 z-50 flex flex-col gap-2 transition-all duration-500 ease-in-out ${
          controlsVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
        }`}
      >
        {/* Theme Toggle */}
        <Button
          onClick={toggleTheme}
          size="sm"
          className={`${
            isActive 
              ? 'bg-blue-600 hover:bg-blue-700 text-white' 
              : 'bg-white/80 hover:bg-white text-blue-600 border border-blue-200'
          } backdrop-blur-sm shadow-lg transition-all duration-300`}
        >
          <i className="fas fa-cloud-rain mr-2"></i>
          {isActive ? 'Rain Theme ON' : 'Rain Theme'}
        </Button>

        {/* Playback Controls - Only show when theme is active */}
        {isActive && (
          <>
            <Button
              onClick={togglePlay}
              size="sm"
              variant="outline"
              className="bg-white/80 hover:bg-white text-gray-700 backdrop-blur-sm shadow-lg border-gray-200 transition-all duration-200"
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            </Button>

            <Button
              onClick={toggleMute}
              size="sm"
              variant="outline"
              className="bg-white/80 hover:bg-white text-gray-700 backdrop-blur-sm shadow-lg border-gray-200 transition-all duration-200"
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </Button>

            {/* Volume Slider */}
            <div className="bg-white/80 backdrop-blur-sm shadow-lg rounded-lg px-3 py-2 border border-gray-200 transition-all duration-200">
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={handleVolumeChange}
                className="w-20 h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${volume * 100}%, #e5e7eb ${volume * 100}%, #e5e7eb 100%)`
                }}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
}