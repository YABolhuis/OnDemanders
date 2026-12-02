const ink = "#f4f4f4";

function FocusLogo() {
  const rays = Array.from({ length: 12 }, (_, i) => (i * 360) / 12);

  return (
    <svg viewBox="0 0 112 32" className="h-8 w-auto lg:h-10" role="img" aria-label="Focus">
      <g stroke={ink} strokeWidth={2.6} strokeLinecap="round">
        {rays.map((angle) => (
          <line key={angle} x1={16} y1={6.5} x2={16} y2={10.5} transform={`rotate(${angle} 16 16)`} />
        ))}
      </g>
      <text x={34} y={22.5} fill={ink} fontSize={20} fontWeight={600} letterSpacing={-0.3}>
        Focus
      </text>
    </svg>
  );
}

function TimeLogo() {
  return (
    <svg viewBox="0 0 72 48" className="h-11 w-auto lg:h-14" role="img" aria-label="Time">
      <defs>
        <linearGradient id="habit-logo-time-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.25" stopColor={ink} stopOpacity={0} />
          <stop offset="1" stopColor={ink} stopOpacity={0.4} />
        </linearGradient>
      </defs>
      <text x={36} y={23} textAnchor="middle" fill={ink} fontSize={24} fontWeight={800} letterSpacing={-1}>
        Time
      </text>
      <text
        x={36}
        y={23}
        textAnchor="middle"
        fill="url(#habit-logo-time-fade)"
        fontSize={24}
        fontWeight={800}
        letterSpacing={-1}
        transform="translate(0 47) scale(1 -1)"
        aria-hidden
      >
        Time
      </text>
    </svg>
  );
}

/** Outline of two overlapping circles, `d` either side of the centre. */
function twinRing(cx: number, cy: number, d: number, r: number) {
  const h = Math.sqrt(r * r - d * d);
  return `M ${cx} ${cy - h} A ${r} ${r} 0 1 0 ${cx} ${cy + h} A ${r} ${r} 0 1 0 ${cx} ${cy - h} Z`;
}

function CalmLogo() {
  return (
    <svg viewBox="0 0 80 42" className="h-12 w-auto lg:h-[3.75rem]" role="img" aria-label="Calm">
      <g fill="none" stroke={ink} strokeWidth={1.7}>
        <path d={twinRing(40, 21, 9, 19.5)} />
        <path d={twinRing(40, 21, 9, 15.5)} />
        <rect x={21.5} y={11.5} width={37} height={19} rx={9.5} />
      </g>
      <text x={40} y={25.2} textAnchor="middle" fill={ink} fontSize={11.5} fontWeight={600}>
        Calm
      </text>
    </svg>
  );
}

function SleepLogo() {
  return (
    <svg viewBox="0 0 96 40" className="h-10 w-auto lg:h-12" role="img" aria-label="Sleep">
      <path d="M4 33 C 22 40, 62 34, 92 15 C 64 30, 26 36, 4 33 Z" fill={ink} />
      <path d="M70 1 L71.4 5.6 L76 7 L71.4 8.4 L70 13 L68.6 8.4 L64 7 L68.6 5.6 Z" fill={ink} />
      <text x={17} y={27} fill={ink} fontSize={21} fontWeight={800} fontStyle="italic" letterSpacing={-0.5}>
        Sleep
      </text>
    </svg>
  );
}

function ConnectionLogo() {
  return (
    <svg viewBox="0 0 112 32" className="h-8 w-auto lg:h-10" role="img" aria-label="Connection">
      <text
        x={1}
        y={25}
        fill={ink}
        fontSize={27}
        fontWeight={500}
        textLength={110}
        lengthAdjust="spacingAndGlyphs"
      >
        Connection
      </text>
    </svg>
  );
}

export const habitLogos = [FocusLogo, TimeLogo, CalmLogo, SleepLogo, ConnectionLogo];
