import React, { useState } from 'react';
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';

// Import the video file
import kinderJoyVideo from '@assets/PixVerse_V4.5_Image_Text_360P_kinderjoy_oppeni (1)_1754328001875.mp4';

export default function KinderJoyButton() {
  const [isOpen, setIsOpen] = useState(false);

  const handleVideoEnd = () => {
    // Automatically close modal when video ends
    setTimeout(() => {
      setIsOpen(false);
    }, 500); // Small delay to let the video finish gracefully
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          className="fixed bottom-6 left-6 z-50 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-bold py-3 px-6 rounded-full shadow-lg transform transition-all duration-300 hover:scale-110 hover:shadow-xl animate-pulse"
          size="lg"
        >
          <span className="text-lg">🍫 Do u want kinderjoy? 🎉</span>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-none w-screen h-screen p-0 bg-black border-0 overflow-hidden m-0">
        <VisuallyHidden>
          <DialogTitle>Kinder Joy Video</DialogTitle>
        </VisuallyHidden>
        
        <div className="relative w-full h-full flex items-center justify-center">
          {/* Video element */}
          <video
            autoPlay
            muted
            className="w-full h-full object-contain"
            onEnded={handleVideoEnd}
            onClick={() => setIsOpen(false)} // Allow clicking video to close
            style={{ cursor: 'pointer' }}
          >
            <source src={kinderJoyVideo} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      </DialogContent>
    </Dialog>
  );
}