declare module 'nprogress' {
  interface NProgress {
    configure(options: { minimum?: number; easing?: string; speed?: number; trickle?: boolean; trickleSpeed?: number; showSpinner?: boolean; parent?: string }): void;
    start(): NProgress;
    done(force?: boolean): NProgress;
    set(n: number): NProgress;
    inc(amount?: number): NProgress;
    remove(): void;
    status: number | null;
  }
  const nprogress: NProgress;
  export default nprogress;
}






