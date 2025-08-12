import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { Heart, MessageCircle, X, Sparkles } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface ChatMessage {
  id: string;
  type: 'assistant' | 'user';
  content: string;
  timestamp: number;
}

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasGreetedToday, setHasGreetedToday] = useLocalStorage('studyBFF_hasGreetedToday', '');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Check if we should show greeting
  useEffect(() => {
    const today = new Date().toDateString();
    if (hasGreetedToday !== today) {
      // Show greeting after a short delay
      setTimeout(() => {
        setIsOpen(true);
        addAssistantMessage(getGreetingMessage());
        setHasGreetedToday(today);
      }, 2000);
    }
  }, [hasGreetedToday, setHasGreetedToday]);

  const getGreetingMessage = () => {
    const hour = new Date().getHours();
    const greetings = [
      "Hi there! Welcome back to Study BFF! ✨",
      "Hello, lovely! Ready for another productive day? 💖",
      "Hey study buddy! I'm here to make your day amazing! 🌟",
      "Welcome back! Let's make today wonderful together! 🦋"
    ];

    let timeGreeting = "";
    if (hour < 12) {
      timeGreeting = "Good morning! ";
    } else if (hour < 17) {
      timeGreeting = "Good afternoon! ";
    } else {
      timeGreeting = "Good evening! ";
    }

    const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
    return `${timeGreeting}${randomGreeting}\n\nHow has your day been so far? I'd love to hear about it and help you with anything you need! 💕`;
  };

  const addAssistantMessage = (content: string) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'assistant',
      content,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const addUserMessage = (content: string) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const getResponseForUserMessage = async (userMessage: string): Promise<string> => {
    try {
      // Prepare conversation history for API
      const conversationHistory = messages
        .filter(msg => msg.type === 'user' || msg.type === 'assistant')
        .map(msg => ({
          role: msg.type === 'user' ? 'user' as const : 'assistant' as const,
          content: msg.content
        }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          conversationHistory
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get AI response');
      }

      const data = await response.json();
      return data.response;
    } catch (error) {
      console.error('Error getting AI response:', error);
      // Fallback to friendly error message
      return "I'm having trouble connecting right now, but I'm still here for you! How can I help you today? 💫";
    }
  };

  const handleSendMessage = async () => {
    if (!userInput.trim() || isLoading) return;
    
    const currentMessage = userInput;
    addUserMessage(currentMessage);
    setUserInput('');
    setIsLoading(true);
    
    try {
      // Get AI response
      const response = await getResponseForUserMessage(currentMessage);
      
      setTimeout(() => {
        addAssistantMessage(response);
        setIsLoading(false);
      }, 500);
    } catch (error) {
      console.error('Error in handleSendMessage:', error);
      setTimeout(() => {
        addAssistantMessage("I'm having trouble right now, but I'm still here for you! 💕");
        setIsLoading(false);
      }, 500);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <Button
        className="fixed bottom-24 right-6 z-50 bg-gradient-to-r from-pink-400 to-purple-500 hover:from-pink-500 hover:to-purple-600 text-white rounded-full shadow-lg transform transition-all duration-300 hover:scale-110 hover:shadow-xl w-16 h-16"
        onClick={() => setIsOpen(true)}
        aria-label="Chat with AI Assistant"
      >
        <MessageCircle size={24} />
      </Button>

      {/* Chat Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md w-[90vw] h-[600px] p-0 border-0 overflow-hidden bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20">
          <VisuallyHidden>
            <DialogTitle>AI Study Assistant</DialogTitle>
          </VisuallyHidden>
          
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-pink-400 to-purple-500 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h3 className="font-semibold">Study BFF Assistant</h3>
                  <p className="text-sm opacity-90">Always here to help! 💕</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20 rounded-full"
                onClick={() => setIsOpen(false)}
              >
                <X size={20} />
              </Button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl ${
                      message.type === 'user'
                        ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-white'
                        : 'bg-white dark:bg-gray-800 shadow-md'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}
              
              {/* Loading indicator */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-gray-800 shadow-md p-3 rounded-2xl">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 border-t bg-white/50 dark:bg-gray-800/50">
              <div className="flex gap-2">
                <textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Tell me about your day..."
                  className="flex-1 p-3 rounded-2xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm resize-none h-12"
                  rows={1}
                />
                <Button
                  onClick={handleSendMessage}
                  className="bg-gradient-to-r from-pink-400 to-purple-500 hover:from-pink-500 hover:to-purple-600 text-white rounded-2xl px-4"
                  disabled={!userInput.trim() || isLoading}
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Heart size={16} />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}