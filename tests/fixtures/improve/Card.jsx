import { cn } from './cn';

// React with Tailwind class lists and inline style objects.
export function Card({ title, active, children }) {
  const tone = active ? 'ring-2' : '';
  return (
    <div className="rounded-xl bg-white p-[13px] shadow-sm" onClick={() => console.log(title < 3)}>
      <h2 className={cn('text-gray-400 text-lg', tone)}>{title}</h2>
      <p className="leading-tight max-w-4xl text-sm text-gray-600">{children}</p>
      <button className="transition-all outline-none h-5 w-5 hover:bg-gray-100" aria-label="Close">x</button>
      <span style={{ fontSize: 10, padding: 15, color: '#9e9e9e', background: '#fff' }}>Don't miss this</span>
      <img src="/a.png" className="animate-bounce" />
    </div>
  );
}
