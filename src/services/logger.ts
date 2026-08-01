import { invoke } from '@tauri-apps/api/core';

export type LogCategory = 'AUDIO' | 'TRANSCRIPTION' | 'AI' | 'SYSTEM' | 'WINDOW' | 'ERROR';

export interface LogEntry {
  id: string;
  timestamp: number;
  category: LogCategory;
  message: string;
  source?: string; 
}

type LogListener = (entry: LogEntry) => void;

const MAX_ENTRIES = 300;

class Logger {
  private entries: LogEntry[] = [];
  private listeners: LogListener[] = [];

  private add(category: LogCategory, message: string, source?: string): void {
    const entry: LogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
      category,
      message,
      source,
    };

    this.entries.push(entry);
    if (this.entries.length > MAX_ENTRIES) {
      this.entries.shift();
    }

    this.listeners.forEach((cb) => cb(entry));

    invoke('log_to_terminal', {
      category,
      source: source ?? null,
      message,
    }).catch(() => {
      const prefix = source ? `[${category}] [${source}]` : `[${category}]`;
      const method = category === 'ERROR' ? console.error : console.log;
      method(`${prefix} ${message}`);
    });
  }

  audio(message: string, source?: string)         { this.add('AUDIO', message, source); }
  transcription(message: string, source?: string) { this.add('TRANSCRIPTION', message, source); }
  ai(message: string)                             { this.add('AI', message); }
  system(message: string)                         { this.add('SYSTEM', message); }
  window(message: string)                         { this.add('WINDOW', message); }
  error(message: string, source?: string)         { this.add('ERROR', message, source); }

  getAll(): LogEntry[]           { return [...this.entries]; }
  getRecent(n = 50): LogEntry[]  { return this.entries.slice(-n); }

  exportAsText(): string {
    return this.entries
      .map((e) => {
        const ts = new Date(e.timestamp).toISOString().slice(11, 23); 
        const src = e.source ? ` [${e.source}]` : '';
        return `${ts} [${e.category}]${src} ${e.message}`;
      })
      .join('\n');
  }

  subscribe(cb: LogListener): () => void {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  clear(): void {
    this.entries = [];
  }
}

export const logger = new Logger();
