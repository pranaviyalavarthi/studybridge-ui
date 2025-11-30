import { useState, useEffect, useRef, createContext, useContext } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { MessageSquare, Send, X, RefreshCw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

const ChatDockContext = createContext(null);

export function ChatDockProvider({ children }) {
  const [chat, setChat] = useState(null); // { sessionId, participantName }

  const openChat = (sessionId, participantName) => {
    if (!sessionId) return;
    setChat({ sessionId, participantName: participantName || 'Conversation' });
  };

  const closeChat = () => setChat(null);

  return (
    <ChatDockContext.Provider value={{ chat, openChat, closeChat }}>
      {children}
      <ChatDock />
    </ChatDockContext.Provider>
  );
}

export function useChatDock() {
  const ctx = useContext(ChatDockContext);
  if (!ctx) {
    throw new Error('useChatDock must be used within a ChatDockProvider');
  }
  return ctx;
}

function getInitials(name) {
  if (!name) return '?';
  const parts = String(name).trim().split(' ').filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function ChatDock() {
  const { chat, closeChat } = useChatDock();
  const sessionId = chat?.sessionId;
  const participantName = chat?.participantName || 'Conversation';

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me'),
  });

  const { data: initialMessages, refetch, isFetching } = useQuery({
    queryKey: ['sessionMessages', 'popup', sessionId],
    queryFn: () => apiFetch(`/sessions/${sessionId}/messages`),
    enabled: !!sessionId,
    refetchInterval: sessionId ? 2000 : false,
    refetchIntervalInBackground: true,
  });

  useEffect(() => {
    if (!sessionId) {
      setMessages([]);
      return;
    }

    if (initialMessages) {
      setMessages(initialMessages);
    } else {
      setMessages([]);
    }
  }, [initialMessages, sessionId]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages]);

  if (!sessionId) return null;

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const handleSend = async () => {
    const content = input.trim();
    if (!content) return;
    try {
      const created = await apiFetch(`/sessions/${sessionId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      });
      setMessages((prev) => [...prev, created]);
      setInput('');
      await refetch();
    } catch (err) {
      // Keep it simple: log to console for now
      console.error('Failed to send message', err);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isMine = (msg) => me && msg.senderId === me.id;

  const prefix = me?.role === 'tutor' ? '/tutor' : '/student';

  return (
    <div className="fixed bottom-4 right-4 z-40 w-80 sm:w-96 max-w-full">
      <Card className="shadow-lg border rounded-xl overflow-hidden">
        <CardHeader className="py-2 px-3 flex flex-row items-center justify-between space-y-0 border-b bg-muted/40">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="text-[11px]">
                {getInitials(participantName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <CardTitle className="text-sm font-medium truncate">
                {participantName}
              </CardTitle>
              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />
                Session chat
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              onClick={() => refetch()}
              disabled={isFetching}
              title="Refresh"
            >
              <RefreshCw className={`w-3 h-3 ${isFetching ? 'animate-spin' : ''}`} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={closeChat}
              title="Close"
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-0 pb-3 px-3 flex flex-col gap-2">
          <div className="flex-1 min-h-[280px] max-h-96 overflow-y-auto space-y-2 pt-2">
            {messages.map((msg) => {
              const mine = isMine(msg);
              const timestamp = msg.createdAt || msg.timestamp;

              if (msg.type === 'system') {
                return (
                  <div key={msg.id} className="flex justify-center">
                    <div className="max-w-[80%] rounded-full bg-muted text-muted-foreground text-[11px] px-3 py-1 text-center">
                      {msg.content}
                    </div>
                  </div>
                );
              }

              const name = mine ? (me?.name || msg.senderName) : msg.senderName;
              const initials = getInitials(name);

              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${mine ? 'justify-end' : 'justify-start'}`}
                >
                  {!mine && (
                    <Avatar className="w-7 h-7">
                      <AvatarFallback className="text-[10px]">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`max-w-[75%] rounded-2xl px-3 py-2 text-xs shadow-sm ${
                      mine
                        ? 'bg-primary text-primary-foreground rounded-br-sm'
                        : 'bg-muted text-foreground rounded-bl-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-medium truncate">{name}</span>
                      {timestamp && (
                        <span className="opacity-70 text-[10px]">{formatTime(timestamp)}</span>
                      )}
                    </div>
                    <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                  </div>
                  {mine && (
                    <Avatar className="w-7 h-7">
                      <AvatarFallback className="text-[10px]">
                        {getInitials(me?.name || msg.senderName)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              );
            })}
            {messages.length === 0 && (
              <div className="text-xs text-muted-foreground text-center py-4">
                No messages yet. Say hello!
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <div className="flex gap-2 pt-1">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              className="h-8 text-xs"
            />
            <Button
              size="icon"
              className="h-8 w-8"
              onClick={handleSend}
              disabled={!input.trim()}
            >
              <Send className="w-3 h-3" />
            </Button>
          </div>
          <div className="flex justify-end">
            <a
              href={`${prefix}/session/${sessionId}`}
              className="text-[10px] text-muted-foreground hover:underline"
            >
              Open full session
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
