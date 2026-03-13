import { useState, useRef, useEffect } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import axios from 'axios';
import './App.css';

type Role = 'user' | 'assistant';

interface Message {
   role: Role;
   content: string;
   context?: string;
}

function App() {
   const [messages, setMessages] = useState<Message[]>([]);
   const [input, setInput] = useState('');
   const [loading, setLoading] = useState(false);
   const bottomRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
   }, [messages, loading]);

   const send = async () => {
      const trimmed = input.trim();
      if (!trimmed || loading) return;

      setMessages((prev) => [
         ...prev,
         { role: 'user', content: trimmed, context: 'test' },
      ]);
      setInput('');
      setLoading(true);

      try {
         const { data } = await axios.get('/chat/getChat', {
            params: { message: trimmed },
         });
         setMessages((prev) => [
            ...prev,
            { role: 'assistant', content: data.answer, context: data.prompt },
         ]);
      } catch {
         setMessages((prev) => [
            ...prev,
            {
               role: 'assistant',
               content: 'Something went wrong. Please try again.',
            },
         ]);
      } finally {
         setLoading(false);
      }
   };

   const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      send();
   };

   const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
         e.preventDefault();
         send();
      }
   };

   return (
      <div className="chat-layout">
         <header className="chat-header">
            <span className="chat-header-dot" />
            <div>
               <h1 className="chat-title">Next.js Docs RAG</h1>
               <p className="chat-subtitle">Ask anything about Next.js</p>
            </div>
         </header>

         <main className="chat-messages">
            {messages.length === 0 && (
               <div className="chat-empty">
                  <p>Ask a question about Next.js to get started.</p>
               </div>
            )}

            {messages.map((msg, i) => (
               <div key={i} className={`message message--${msg.role}`}>
                  <div className="message-bubble">
                     {msg.content}
                     <br />
                     <br />
                     {msg.context && msg.role === 'assistant' && (
                        <>
                           <b>Answer based on the following context:</b>
                           <div className="message-context">{msg.context}</div>
                        </>
                     )}
                  </div>
               </div>
            ))}

            {loading && (
               <div className="message message--assistant">
                  <div className="message-bubble message-bubble--typing">
                     <span />
                     <span />
                     <span />
                  </div>
               </div>
            )}

            <div ref={bottomRef} />
         </main>

         <footer className="chat-footer">
            <form className="chat-form" onSubmit={handleSubmit}>
               <textarea
                  className="chat-input"
                  placeholder="Ask about Next.js… (Enter to send, Shift+Enter for newline)"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={loading}
                  rows={1}
                  autoFocus
               />
               <button
                  className="chat-send"
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send"
               >
                  <svg
                     viewBox="0 0 24 24"
                     fill="none"
                     stroke="currentColor"
                     strokeWidth="2"
                     strokeLinecap="round"
                     strokeLinejoin="round"
                  >
                     <line x1="22" y1="2" x2="11" y2="13" />
                     <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
               </button>
            </form>
         </footer>
      </div>
   );
}

export default App;
