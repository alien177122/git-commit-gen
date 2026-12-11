declare const process: {
  env: Record<string, string | undefined>;
  argv: string[];
  exit(code?: number): void;
  stdin: { resume(): void; pause(): void; setEncoding(e: string): void; on(event: string, cb: (...args: any[]) => void): void; once(event: string, cb: (...args: any[]) => void): void };
  stdout: { write(s: string): void };
};