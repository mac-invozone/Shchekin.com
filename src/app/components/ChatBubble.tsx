import { MessageCircle, X } from 'lucide-react';
import { useState, useEffect } from 'react';

interface ChatBubbleProps {
  onClick: () => void;
  isOpen: boolean;
  unreadCount?: number;
}

export function ChatBubble({ onClick, isOpen, unreadCount = 0 }: ChatBubbleProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Animate in after mount
    setTimeout(() => setIsVisible(true), 500);
  }, []);

  return (
    <button
      onClick={onClick}
      className={`fixed bottom-6 right-6 z-50 rounded-full shadow-lg transition-all duration-300 ${
        isVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
      } ${
        isOpen 
          ? 'bg-gray-900 hover:bg-gray-800 w-14 h-14' 
          : 'bg-blue-600 hover:bg-blue-700 w-16 h-16'
      }`}
      aria-label={isOpen ? 'Close chat' : 'Open chat'}
    >
      {isOpen ? (
        <X className="w-6 h-6 text-white mx-auto" />
      ) : (
        <>
          <MessageCircle className="w-8 h-8 text-white mx-auto" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </>
      )}
    </button>
  );
}
