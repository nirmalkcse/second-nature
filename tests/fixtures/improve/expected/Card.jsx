import { cn } from './cn';

// React with Tailwind class lists and inline style objects.
export function Card({ title, active, children }) {
  const tone = active ? 'ring-2' : '';
  return (
    <div className="rounded-xl bg-white p-3 shadow-sm" onClick={() => console.log(title < 3)}>
      <h2 className={cn('text-gray-500 text-lg', tone)}>{title}</h2>
      <p className="leading-normal max-w-prose text-sm text-gray-600">{children}</p>
      <button className="transition outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black h-5 w-5 hover:bg-gray-100" aria-label="Close">x</button>
      <span style={{ fontSize: 10, padding: 16, color: '#767676', background: '#fff' }}>Don't miss this</span>
      <img src="/a.png" className="motion-safe:animate-bounce" />
    </div>
  );
}
