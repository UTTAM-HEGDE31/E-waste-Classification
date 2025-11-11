import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { ArrowLeft, Send, Bot, User as UserIcon, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
}

const Chat = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hi! I'm your ReCircuit assistant. Ask me anything about recycling, pickups, or our services.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: 'user', content: trimmed };
    // Add user message to state immediately for a responsive feel
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("VITE_GEMINI_API_KEY is not defined in your .env file.");
      }

      // Format messages for the Gemini API. The API expects 'user' and 'model' roles.
      const apiHistory = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      // Add the new user message to the history for the API call
      apiHistory.push({
        role: 'user',
        parts: [{ text: trimmed }]
      });

      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: apiHistory }) // Send the whole history
      });

      if (!res.ok) {
          const errorBody = await res.text();
          throw new Error(`API request failed with status ${res.status}: ${errorBody}`);
      }

      const data = await res.json();
      
      // Use optional chaining to safely access the response text
      const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "Sorry, I couldn't get a response.";

      const botMsg: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', content: aiText };
      setMessages((prev) => [...prev, botMsg]);

    } catch (err) {
      console.error(err); // Log the full error to the console for debugging
      const errorMessage = err instanceof Error ? err.message : 'There was an error contacting the AI service.';
      const botMsg: ChatMessage = { id: crypto.randomUUID(), role: 'assistant', content: errorMessage };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center mb-4">
          <Link to="/" className="inline-flex items-center text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Link>
        </div>

        <Card className="shadow-elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-primary" />
                <CardTitle>ReCircuit Chat</CardTitle>
              </div>
              {user && <span className="text-xs text-muted-foreground">Signed in as {user.email}</span>}
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[60vh] overflow-y-auto space-y-4 p-2 bg-muted/30 rounded-md">
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-lg px-3 py-2 text-sm shadow-sm flex items-start gap-2 ${m.role === 'user' ? 'bg-primary text-white' : 'bg-white text-foreground'}`}>
                    {m.role === 'user' ? (
                      <UserIcon className="h-4 w-4 mt-0.5" />
                    ) : (
                      <Bot className="h-4 w-4 mt-0.5 text-primary" />
                    )}
                    <span>{m.content}</span>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] rounded-lg px-3 py-2 text-sm shadow-sm bg-white text-foreground flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Thinking…</span>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSend} className="mt-4 flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about pickups, centers, or recycling tips…"
              />
              <Button type="submit" disabled={loading || !input.trim()}>
                <Send className="h-4 w-4 mr-1" /> Send
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Chat;