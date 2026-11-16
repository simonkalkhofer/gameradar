import { APP_NAME } from '@gameradar/shared';

export function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2 bg-slate-900 p-6 text-center text-white">
      <h1 className="text-4xl font-bold">{APP_NAME}</h1>
      <p className="text-lg text-slate-300">bald verfügbar</p>
    </main>
  );
}
