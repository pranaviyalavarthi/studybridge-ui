import { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Send, Bot, RefreshCw, Video, Mic, Share } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

const getInitials = name => {
  if (!name) return '?';
  const parts = String(name).trim().split(' ').filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

export default function SessionRoom() {
  const {
    id
  } = useParams();
  const [message, setMessage] = useState('');
  const [aiSummary, setAiSummary] = useState('');
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(true);
  const [structuredSummary, setStructuredSummary] = useState(null);
  // TutorBot state
  const [botOpen] = useState(true);
  const [useSubjectContext, setUseSubjectContext] = useState(true);
  const [botInput, setBotInput] = useState('');
  const [botMessages, setBotMessages] = useState([{
    id: 'b1',
    role: 'bot',
    text: 'Hi! I\'m TutorBot. Ask me to summarize, explain, or create practice tasks.'
  }]);
  const [isBotLoading, setIsBotLoading] = useState(false);

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me'),
  });

  const { data: session, isLoading: sessionLoading } = useQuery({
    queryKey: ['session', id],
    queryFn: () => apiFetch(`/sessions/${id}`),
    enabled: !!id,
  });

  const tutorId = session?.tutorId;
  const { data: tutor } = useQuery({
    queryKey: ['tutor', tutorId],
    queryFn: () => apiFetch(`/tutors/${tutorId}`),
    enabled: !!tutorId && me?.role === 'student',
  });

  const { data: initialMessages = [], refetch: refetchMessages, isFetching: isMessagesFetching } = useQuery({
    queryKey: ['sessionMessages', id],
    queryFn: () => apiFetch(`/sessions/${id}/messages`),
    enabled: !!id,
    refetchInterval: id ? 2000 : false,
    refetchIntervalInBackground: true,
  });

  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);
  const {
    toast
  } = useToast();
  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  // Load persisted AI summary on mount
  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const summary = await apiFetch(`/sessions/${id}/ai-summary`);
        if (summary && (summary.tldr || summary.keyPoints || summary.nextSteps)) {
          setStructuredSummary({
            tldr: summary.tldr || '',
            keyPoints: Array.isArray(summary.keyPoints) ? summary.keyPoints : [],
            nextSteps: Array.isArray(summary.nextSteps) ? summary.nextSteps : [],
          });
        }
      } catch (err) {
        // If 404 (no summary yet), ignore; other errors show toast
        const msg = typeof err?.message === 'string' ? err.message.toLowerCase() : '';
        if (!msg) return;
        if (msg.includes('404') || msg.includes('not found')) return;
        toast({
          title: 'Failed to load AI summary',
          description: err.message,
          variant: 'destructive',
        });
      }
    })();
  }, [id, toast]);

  // Load persisted TutorBot messages on mount
  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const aiMessages = await apiFetch(`/sessions/${id}/ai-messages`);
        if (Array.isArray(aiMessages) && aiMessages.length) {
          setBotMessages(
            aiMessages.map((m) => ({
              id: String(m.id),
              role: m.role === 'bot' ? 'bot' : 'user',
              text: m.content,
            }))
          );
        }
      } catch (err) {
        // If 404 or similar, ignore; other errors toast
        const msg = typeof err?.message === 'string' ? err.message.toLowerCase() : '';
        if (!msg) return;
        if (msg.includes('404') || msg.includes('not found')) return;
        toast({
          title: 'Failed to load TutorBot history',
          description: err.message,
          variant: 'destructive',
        });
      }
    })();
  }, [id, toast]);

  const otherParticipant = session && me
    ? me.role === 'student'
      ? {
          name: tutor?.name || `Tutor #${session.tutorId}`,
          avatar: tutor?.avatarUrl,
        }
      : { name: `Student #${session.studentId}` }
    : null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  }, [messages]);

  if (sessionLoading) {
    return <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="text-center py-12">
            <h2 className="text-2xl font-bold mb-2">Loading session...</h2>
          </CardContent>
        </Card>
      </div>;
  }

  if (!session || !otherParticipant) {
    return <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="text-center py-12">
            <h2 className="text-2xl font-bold mb-2">Session Not Found</h2>
            <p className="text-muted-foreground">
              The session you're looking for doesn't exist or has ended.
            </p>
          </CardContent>
        </Card>
      </div>;
  }

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    try {
      const created = await apiFetch(`/sessions/${id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content: message }),
      });
      setMessages(prev => [...prev, created]);
      setMessage('');
      toast({
        title: 'Message sent',
        description: 'Your message has been delivered.',
      });
      await refetchMessages();
    } catch (err) {
      toast({
        title: 'Failed to send message',
        description: err.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleRequestAISummary = async () => {
    setIsLoadingAI(true);

    try {
      // Call backend AI endpoint to generate a summary
      const ai = await apiFetch('/ai/session-summary', {
        method: 'POST',
        body: JSON.stringify({
          sessionId: id,
          topics: session?.title ? [session.title] : [],
          notes: session?.notes || undefined,
        }),
      });

      const tldr = ai.tldr || '';
      const keyPoints = Array.isArray(ai.keyPoints) ? ai.keyPoints : [];
      const nextSteps = Array.isArray(ai.nextSteps) ? ai.nextSteps : [];

      // Persist the summary for this session
      const saved = await apiFetch(`/sessions/${id}/ai-summary`, {
        method: 'POST',
        body: JSON.stringify({ tldr, keyPoints, nextSteps }),
      });

      setStructuredSummary({
        tldr: saved.tldr || tldr,
        keyPoints: Array.isArray(saved.keyPoints) ? saved.keyPoints : keyPoints,
        nextSteps: Array.isArray(saved.nextSteps) ? saved.nextSteps : nextSteps,
      });
      setAiSummary('');
      toast({
        title: 'AI Summary Generated',
        description: 'Session summary has been created and saved.',
      });
    } catch (error) {
      toast({
        title: 'AI Summary Failed',
        description: error.message || 'Unable to generate summary. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingAI(false);
    }
  };

  const handleBotSend = async () => {
    const content = botInput.trim();
    if (!content) return;
    const idLocal = `u-${Date.now()}`;
    setBotMessages(prev => [...prev, {
      id: idLocal,
      role: 'user',
      text: content
    }]);
    setBotInput('');
    setIsBotLoading(true);
    try {
      // Persist user message
      await apiFetch(`/sessions/${id}/ai-messages`, {
        method: 'POST',
        body: JSON.stringify({ role: 'user', content }),
      });

      const res = await apiFetch('/ai/tutor-bot', {
        method: 'POST',
        body: JSON.stringify({
          sessionId: id,
          prompt: content,
          useSubjectContext,
        }),
      });
      const respText = res?.reply || 'TutorBot could not generate a response right now. Please try again.';

      setBotMessages(prev => [...prev, {
        id: `b-${Date.now()}`,
        role: 'bot',
        text: respText,
      }]);

      // Persist bot message
      await apiFetch(`/sessions/${id}/ai-messages`, {
        method: 'POST',
        body: JSON.stringify({ role: 'bot', content: respText }),
      });
    } catch (err) {
      toast({
        title: 'TutorBot error',
        description: err.message || 'Unable to get a response from TutorBot. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsBotLoading(false);
    }
  };

  const formatTime = timestamp => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };
  return <div className="h-[calc(100vh-2rem)] max-h-[800px] grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left Panel - Chat */}
      <Card className="flex flex-col">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10">
                <AvatarImage src={otherParticipant.avatar} />
                <AvatarFallback>
                  {otherParticipant.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-lg">{session.title}</CardTitle>
                <CardDescription>with {otherParticipant.name}</CardDescription>
              </div>
            </div>
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              Live
            </Badge>
          </div>
          
          {/* Video Controls */}
          <div className="flex items-center gap-2 pt-2">
            <Button variant="outline" size="sm">
              <Video className="w-4 h-4 mr-2" />
              Camera
            </Button>
            <Button variant="outline" size="sm">
              <Mic className="w-4 h-4 mr-2" />
              Microphone
            </Button>
            <Button variant="outline" size="sm">
              <Share className="w-4 h-4 mr-2" />
              Share Screen
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex items-center justify-between mb-2 text-xs text-muted-foreground">
            <span>Chat history</span>
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              onClick={() => refetchMessages()}
              disabled={isMessagesFetching}
              title="Refresh messages"
            >
              <RefreshCw className={`w-3 h-3 ${isMessagesFetching ? 'animate-spin' : ''}`} />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 mb-4 min-h-0">
            {messages.map(msg => {
              const isMine = me && msg.senderId === me.id;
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

              const name = msg.senderName || (isMine ? me?.name : otherParticipant.name);
              const initials = getInitials(name);

              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}
                >
                  {!isMine && (
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="text-xs">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`max-w-[75%] rounded-2xl px-3 py-2 text-xs md:text-sm shadow-sm ${
                      isMine
                        ? 'bg-primary text-primary-foreground rounded-br-sm'
                        : 'bg-muted text-foreground rounded-bl-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-medium truncate">{name}</span>
                      {timestamp && (
                        <span className="text-[10px] opacity-70">{formatTime(timestamp)}</span>
                      )}
                    </div>
                    <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                  </div>
                  {isMine && (
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="text-xs">
                        {getInitials(me?.name || name)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="flex gap-2">
            <Input placeholder="Type your message..." value={message} onChange={e => setMessage(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSendMessage()} className="flex-1" />
            <Button onClick={handleSendMessage} disabled={!message.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Right Panel - AI Summary + TutorBot */}
      <Card className="flex flex-col">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            <CardTitle>AI Assistant</CardTitle>
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col space-y-4">
          {/* AI Summary Section */}
          <div className="space-y-2 flex-1 min-h-[180px]">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Bot className="w-4 h-4" />
                AI Session Summary
              </label>
              <Button variant="outline" size="sm" onClick={handleRequestAISummary} disabled={isLoadingAI}>
                {isLoadingAI ? <div className="flex items-center gap-2">
                    <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Generating...
                  </div> : <>
                    <Bot className="w-4 h-4 mr-2" />
                    Generate Summary
                  </>}
              </Button>
            </div>
            
            {structuredSummary ? <div className="border rounded-lg">
                <button className="w-full flex items-center justify-between px-3 py-2 text-left" onClick={() => setSummaryOpen(o => !o)} aria-expanded={summaryOpen}>
                  <span className="font-medium">AI Draft Summary</span>
                  <span className="text-xs text-muted-foreground">{summaryOpen ? 'Collapse' : 'Expand'}</span>
                </button>
                {summaryOpen && <div className="p-3 space-y-3 text-sm">
                    <div>
                      <div className="text-xs uppercase text-muted-foreground font-medium">TL;DR</div>
                      <p>{structuredSummary.tldr}</p>
                    </div>
                    <div>
                      <div className="text-xs uppercase text-muted-foreground font-medium">Key Points</div>
                      <ul className="list-disc pl-5 space-y-1">
                        {structuredSummary.keyPoints.map((p, i) => <li key={i}>{p}</li>)}
                      </ul>
                    </div>
                    <div>
                      <div className="text-xs uppercase text-muted-foreground font-medium">Next Steps</div>
                      <ul className="list-disc pl-5 space-y-1">
                        {structuredSummary.nextSteps.map((p, i) => <li key={i}>{p}</li>)}
                      </ul>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <Button size="sm" onClick={handleRequestAISummary} variant="outline">
                        <RefreshCw className="w-4 h-4 mr-1" /> Regenerate
                      </Button>
                    </div>

                    <div className="text-[11px] text-muted-foreground pt-1">
                      AI-generated content may contain inaccuracies. Review before sharing.
                    </div>
                  </div>}
              </div> : <div className="p-6 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                <Bot className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">AI summary will appear here</p>
                <p className="text-xs">Click "Generate Summary" to create an AI-powered session recap</p>
              </div>}
          </div>

          {/* TutorBot Panel (optional) */}
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Bot className="w-4 h-4" /> TutorBot
              </label>
              <label className="text-xs flex items-center gap-2">
                <input type="checkbox" className="accent-primary" checked={useSubjectContext} onChange={e => setUseSubjectContext(e.target.checked)} />
                Use subject context
              </label>
            </div>
            {botOpen && <div className="border rounded-lg p-3 flex flex-col gap-3 max-h-80 min-h-[200px] overflow-y-auto">
                {botMessages.map(m => <div key={m.id} className={`text-sm ${m.role === 'user' ? 'text-foreground' : 'text-muted-foreground'}`}>
                    <span className="font-medium mr-1">{m.role === 'user' ? 'You' : 'TutorBot'}:</span>
                    <span>{m.text}</span>
                  </div>)}
                {isBotLoading && <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/70 animate-bounce [animation-delay:-0.2s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/70 animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/70 animate-bounce [animation-delay:0.2s]" />
                    </div>
                    <span>TutorBot is thinking...</span>
                  </div>}
              </div>}
            <div className="flex gap-2">
              <Input placeholder="Ask TutorBot..." value={botInput} onChange={e => setBotInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !isBotLoading && handleBotSend()} aria-label="TutorBot message" disabled={isBotLoading} />
              <Button onClick={handleBotSend} disabled={!botInput.trim() || isBotLoading}>
                {isBotLoading ? <div className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Thinking...
                  </div> : <Send className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>;
}