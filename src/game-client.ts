export type GameApiError = {
  code: string;
  message: string;
};

export class GameBusinessError extends Error {
  constructor(
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "GameBusinessError";
  }
}

class RateLimiter {
  private queue: Array<() => Promise<void>> = [];
  private processing = false;
  private lastRequestTime = 0;

  constructor(private minInterval: number) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const now = Date.now();
          const timeSinceLastRequest = now - this.lastRequestTime;

          if (timeSinceLastRequest < this.minInterval) {
            await new Promise(r => setTimeout(r, this.minInterval - timeSinceLastRequest));
          }

          this.lastRequestTime = Date.now();
          const result = await fn();
          resolve(result);
        } catch (error) {
          reject(error);
        }
      });

      this.processQueue();
    });
  }

  private async processQueue() {
    if (this.processing || this.queue.length === 0) return;

    this.processing = true;
    while (this.queue.length > 0) {
      const task = this.queue.shift()!;
      await task();
    }
    this.processing = false;
  }
}

type ApiResponse<T> = {
  success: boolean;
  result?: T;
  error?: GameApiError;
};

export class GameClient {
  private rateLimiter: RateLimiter;

  constructor(private readonly baseUrl: string) {
    const intervalMs = Number(process.env.INTERVAL_MS) || 3000;
    this.rateLimiter = new RateLimiter(intervalMs);
  }

  async health(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/v1/health`);

      return response.ok;
    } catch {
      return false;
    }
  }

  async post<T>(path: string, body: unknown = {}): Promise<T> {
    return this.rateLimiter.execute(async () => {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify(body)
      });

      let json: ApiResponse<T>;

      try {
        json = (await response.json()) as ApiResponse<T>;
      } catch {
        throw new Error(`Game API returned invalid JSON: ${response.status}`);
      }

      if (!json.success) {
        throw new GameBusinessError(
          json.error?.code ?? "UNKNOWN_GAME_ERROR",
          json.error?.message ?? "Unknown game error"
        );
      }

      return json.result as T;
    });
  }
}
