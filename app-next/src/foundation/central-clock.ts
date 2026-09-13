import type { HookObject, RenderContext } from 'barebind';

export type CentralClockListener = (currentTime: number) => void;

export class CentralClock implements HookObject<number> {
  private readonly _resolution: number;
  private _listeners = new Set<CentralClockListener>();
  private _timer: ReturnType<typeof setInterval> | null = null;

  constructor(resolution: number) {
    this._resolution = resolution;
  }

  get now(): number {
    const timestamp = Date.now();
    return timestamp - (timestamp % this._resolution);
  }

  get resolution(): number {
    return this._resolution;
  }

  onUse(context: RenderContext): number {
    const [currentTime, setCurrentTime] = context.useState(() => this.now);

    context.useEffect(() => {
      return this.subscribe((currentTime) => {
        setCurrentTime(currentTime);
      });
    }, [this]);

    return currentTime;
  }

  subscribe(listener: CentralClockListener): () => void {
    this._listeners.add(listener);
    if (this._listeners.size === 1) {
      this._startTimer();
    }
    return () => {
      this._listeners.delete(listener);
      if (this._listeners.size === 0) {
        this._stopTimer();
      }
    };
  }

  private _startTimer(): void {
    this._timer = setInterval(() => {
      const currentTime = this.now;
      for (const listener of this._listeners) {
        listener(currentTime);
      }
    }, this._resolution);
  }

  private _stopTimer(): void {
    if (this._timer !== null) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }
}
