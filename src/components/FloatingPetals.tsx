import React from 'react';

const PETALS = [
  { left: '8%', delay: '0s', duration: '15s', size: 12 },
  { left: '24%', delay: '4s', duration: '18s', size: 10 },
  { left: '46%', delay: '2s', duration: '16s', size: 13 },
  { left: '68%', delay: '7s', duration: '19s', size: 11 },
  { left: '84%', delay: '1s', duration: '14s', size: 12 },
  { left: '93%', delay: '6s', duration: '17s', size: 10 },
];

export const FloatingPetals: React.FC<{ dark?: boolean }> = React.memo(({ dark = false }) => {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-10" aria-hidden="true">
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="animate-petal absolute -top-6 rounded-full"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size * 1.35}px`,
            animationDelay: p.delay,
            animationDuration: p.duration,
            background: dark
              ? 'radial-gradient(circle at 30% 30%, rgba(216,167,167,0.35), rgba(198,164,108,0.12))'
              : 'radial-gradient(circle at 30% 30%, rgba(216,167,167,0.55), rgba(248,230,232,0.25))',
            borderRadius: '60% 40% 70% 30% / 50% 60% 40% 50%',
          }}
        />
      ))}
    </div>
  );
});
