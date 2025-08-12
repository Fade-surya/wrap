import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Volume2, VolumeX, Maximize2, Minimize2, Play, Pause, ArrowLeft } from 'lucide-react';
import thunderstormVideo from '@assets/Powerful night thunderstorm - Heavy Rain and Thunder - Rain Sounds for sleep - 1 hour Windy Rain_1754330067427.mp4';

export default function BackgroundThemes() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentVideo, setCurrentVideo] = useState<HTMLVideoElement | null>(null);

  const handleVideoRef = (video: HTMLVideoElement | null) => {
    setCurrentVideo(video);
    if (video) {
      video.volume = 0.3; // Start with lower volume for ambient background
    }
  };

  const togglePlay = () => {
    if (currentVideo) {
      if (isPlaying) {
        currentVideo.pause();
      } else {
        currentVideo.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (currentVideo) {
      currentVideo.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const navigateHome = () => {
    window.dispatchEvent(new CustomEvent('navigate', { detail: { section: 'home' } }));
  };

  return (
    <div className="section active">
      {/* Back Button */}
      <Button
        onClick={navigateHome}
        variant="ghost"
        className="mb-4 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300"
      >
        <ArrowLeft size={16} className="mr-2" />
        Back to Home
      </Button>

      <Card className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-800">
        <CardHeader>
          <CardTitle className="text-blue-800 dark:text-blue-200 flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-indigo-500 flex items-center justify-center">
              <Volume2 size={16} className="text-white" />
            </div>
            Ambient Background Themes
          </CardTitle>
          <p className="text-blue-600 dark:text-blue-300 text-sm">
            Create the perfect study atmosphere with relaxing background themes
          </p>
        </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Thunderstorm Theme */}
        <div className="bg-white/60 dark:bg-gray-800/60 rounded-xl p-4 border border-blue-200 dark:border-blue-700">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-gray-200">Thunderstorm & Rain</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Perfect for deep focus and concentration</p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={togglePlay}
                size="sm"
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white"
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                {isPlaying ? 'Pause' : 'Play'}
              </Button>
              
              <Button
                onClick={toggleMute}
                size="sm"
                variant="outline"
                className="border-blue-300 text-blue-700 hover:bg-blue-50 dark:border-blue-600 dark:text-blue-300"
              >
                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </Button>
              
              <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
                <DialogTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-blue-300 text-blue-700 hover:bg-blue-50 dark:border-blue-600 dark:text-blue-300"
                  >
                    <Maximize2 size={16} />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-6xl w-[95vw] h-[95vh] p-0 border-0">
                  <div className="relative w-full h-full bg-black rounded-lg overflow-hidden">
                    <video
                      ref={handleVideoRef}
                      className="w-full h-full object-cover"
                      loop
                      autoPlay={isPlaying}
                      muted={isMuted}
                      controls
                    >
                      <source src={thunderstormVideo} type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                    
                    <Button
                      onClick={toggleFullscreen}
                      className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white border-0"
                      size="sm"
                    >
                      <Minimize2 size={16} />
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          
          {/* Mini preview video */}
          <div className="relative rounded-lg overflow-hidden bg-gray-900">
            <video
              ref={handleVideoRef}
              className="w-full h-32 object-cover opacity-80"
              loop
              muted={isMuted}
              onClick={togglePlay}
              style={{ cursor: 'pointer' }}
            >
              <source src={thunderstormVideo} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            
            {!isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Play size={20} className="text-white ml-1" />
                </div>
              </div>
            )}
          </div>
          
          {/* Volume control */}
          <div className="mt-3 flex items-center gap-3">
            <Volume2 size={16} className="text-gray-600 dark:text-gray-400" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              defaultValue="0.3"
              onChange={(e) => {
                if (currentVideo) {
                  currentVideo.volume = parseFloat(e.target.value);
                }
              }}
              className="flex-1 h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer dark:bg-blue-700"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">Volume</span>
          </div>
        </div>
        
        {/* Benefits */}
        <div className="bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-xl p-4">
          <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Benefits of Ambient Sounds:</h4>
          <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
            <li>• Masks distracting background noise</li>
            <li>• Helps maintain focus during long study sessions</li>
            <li>• Creates a consistent, calming environment</li>
            <li>• Can improve concentration and productivity</li>
          </ul>
        </div>
      </CardContent>
    </Card>
    </div>
  );
}