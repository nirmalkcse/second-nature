import styled, { css } from 'styled-components';

type Props<T> = { tone: T; size?: number };

const pick = <T,>(a: T, b: T) => (Math.random() < 0.5 ? a : b);

export const Button = styled.button<Props<string>>`
  padding: 8px 16px;
  color: #000000;
  background: #60a5fa;
  transition: background 0.2s ease-out, transform 0.2s ease-out;
  border-radius: ${(p) => p.size ?? 6}px;

  &:hover {
    background: ${(p) => p.tone};
    transform: scale(1.02);
  }

  &:focus {
    outline: none;
  }
`;

export const muted = css`
  color: #b3b3b3;
  margin: 4px;
`;

export function Row({ label }: { label: string }) {
  const n = pick<number>(1, 2);
  return <div className={`flex gap-[18px] ${n > 1 ? 'text-zinc-400' : ''}`}>{label}</div>;
}
