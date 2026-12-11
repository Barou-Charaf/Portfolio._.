'use client';
import { useEffect, useRef, useState } from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';
import type { Profile } from '@/lib/types';
export function Terminal({ profile }: { profile: Profile }) {
  const lines = [
    { command: 'whoami', output: `${profile.name}\nSoftware Engineering Student @ ENSET` },
    {
      command: 'cat expertise.json',
      output:
        '{\n  "focus": "Backend & distributed systems",\n  "stack": ["Java", "Spring Boot", "Docker"],\n  "mindset": "Build. Learn. Iterate."\n}',
    },
    {
      command: 'git status',
      output: profile.available
        ? 'Open to new opportunities.\nReady for the next challenge.'
        : 'Building and exploring new systems.',
    },
  ];
  const [typed, setTyped] = useState(6),
    [input, setInput] = useState(''),
    [history, setHistory] = useState<{ command: string; output: string }[]>([]);
  const output = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (output.current) output.current.scrollTop = output.current.scrollHeight;
  }, [history]);
  const total = lines.reduce((n, l) => n + l.command.length + l.output.length + 5, 0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const id = setTimeout(() => setTyped(total), 0);
      return () => clearTimeout(id);
    }
    let current = 6;
    const timer = setInterval(() => {
      current = Math.min(current + 4, total);
      setTyped(current);
      if (current >= total) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [total]);
  let remaining = typed;
  function execute(e: React.FormEvent) {
    e.preventDefault();
    const command = input.trim().toLowerCase();
    const responses: Record<string, string> = {
      help: 'Available commands: whoami, stack, contact, availability, clear',
      whoami: profile.name + ' — ' + profile.headline,
      stack: 'Java · Spring Boot · PostgreSQL · Docker · React',
      contact: profile.email,
      availability: profile.available
        ? `${profile.availability}\n${profile.internship_start} · ${profile.internship_months} months`
        : 'Not currently available',
    };
    if (command === 'clear') setHistory([]);
    else if (command)
      setHistory((h) => [
        ...h.slice(-3),
        { command, output: responses[command] || `Command not found: ${command}. Try help.` },
      ]);
    setInput('');
  }
  return (
    <div className="terminal">
      <div className="terminal-title">
        <div className="window-dots">
          <i />
          <i />
          <i />
        </div>
        <span>charaf@portfolio: ~</span>
        <TerminalIcon size={14} />
      </div>
      <div className="terminal-body" ref={output}>
        {lines.map((line, i) => {
          const length = line.command.length + line.output.length + 5;
          const chars = Math.max(0, remaining);
          remaining -= length;
          return chars > 0 ? (
            <div className="terminal-block" key={i}>
              <p>
                <span className="prompt">❯</span>{' '}
                <span className="terminal-command">{line.command.slice(0, chars)}</span>
              </p>
              {chars > line.command.length && (
                <pre className={i === 1 ? 'terminal-json' : ''}>
                  {line.output.slice(0, Math.max(0, chars - line.command.length - 3))}
                </pre>
              )}
            </div>
          ) : null;
        })}
        {
          <>
            {typed >= total && (
              <div className="terminal-ready">
                <span>✓</span> All systems ready. Let’s build something.
              </div>
            )}
            {history.map((line, i) => (
              <div className="terminal-block" key={i}>
                <p>
                  <span className="prompt">❯</span> {line.command}
                </p>
                <pre>{line.output}</pre>
              </div>
            ))}
          </>
        }
      </div>
      <form onSubmit={execute} className="terminal-input">
        <span className="prompt">❯</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Terminal command"
          placeholder="Try help"
          spellCheck={false}
          autoComplete="off"
          maxLength={100}
        />
        <span className="cursor" />
      </form>
      <div className="terminal-footer">
        <span>
          <i className="status-dot" /> interactive session
        </span>
        <span>
          UTF-8 <span className="accent">⌘</span>
        </span>
      </div>
    </div>
  );
}
