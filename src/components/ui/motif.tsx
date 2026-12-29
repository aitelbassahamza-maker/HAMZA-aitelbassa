import Image from 'next/image';

/** The Coop Digital Boost logo on one line. The light version is for dark areas. Files: public/brand. */
export function Logo({ className = '', onDark = false, large = false }: { className?: string; onDark?: boolean; large?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} dir="ltr">
      <LogoMark className={large ? 'h-9 w-auto shrink-0 xl:h-12' : 'h-9 w-auto shrink-0'} onDark={onDark} />
      <Image src={`/brand/wordmark${onDark ? '-light' : ''}.png`} width={625} height={47} alt="Coop Digital Boost" unoptimized loading="eager"
        className={large ? 'h-3 w-auto xl:h-3.5' : 'h-3 w-auto'} />
    </span>
  );
}

export function LogoMark({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return <Image src={`/brand/symbol${onDark ? '-light' : ''}.png`} width={527} height={374} alt="" unoptimized loading="eager" className={className} />;
}

/*
 * The brand motif: the stepped lozenge of Moroccan rugs, where one knot is one pixel.
 * Used for the photo edges and every score.
 */
const tones = ['var(--color-forest)', 'var(--color-leaf)', 'var(--color-sage)', 'var(--color-leaf)', 'var(--color-wool)'];

/** A score out of 100 as a square of 100 knots, filled from the bottom. At 100 the whole rug motif appears. */
export function StitchScore({ score, label, className = '' }: { score: number; label: string; className?: string }) {
  const cells = Array.from({ length: 100 }, (_, i) => {
    const x = i % 10;
    const y = Math.floor(i / 10);
    const order = (9 - y) * 10 + x;
    const ring = Math.floor(Math.abs(x - 4.5) + Math.abs(y - 4.5));
    const on = order < score;
    return (
      <rect key={i} x={x * 10 + 0.7} y={y * 10 + 0.7} width="8.6" height="8.6" rx="1.4"
        fill={on ? tones[ring % tones.length] : '#ece4d5'}
        style={on ? { animation: `stitch 240ms ${order * 7}ms both` } : undefined} />
    );
  });
  return <svg viewBox="0 0 100 100" role="img" aria-label={label} className={className} direction="ltr">{cells}</svg>;
}

/** Squares in the page colour that eat into the start edge of a photo: from craft to pixel. */
export function PixelEdge({ color = '#ffffff', className = '' }: { color?: string; className?: string }) {
  const steps = [5, 3, 4, 2, 3, 1, 2, 4, 3, 5, 4, 2, 1, 3, 2, 4];
  const extra = [[7, 1], [5, 3], [4, 6], [6, 9], [7, 10], [4, 12], [6, 15], [5, 7]];
  return (
    <svg viewBox="0 0 8 16" preserveAspectRatio="xMinYMid slice" aria-hidden shapeRendering="crispEdges" className={`flip-rtl ${className}`}>
      {steps.map((w, y) => <rect key={y} x="0" y={y} width={w} height="1.02" fill={color} />)}
      {extra.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={color} />)}
    </svg>
  );
}

/** A woven line, used as a quiet separator. */
export function WovenBand({ className = '' }: { className?: string }) {
  const cells = [];
  for (let x = 0; x < 8; x++) {
    for (let y = 0; y < 5; y++) {
      const d = Math.abs(x - 4) + Math.abs(y - 2);
      if (d === 2 || d === 0) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={d === 0 ? 'var(--color-wool)' : 'var(--color-sage)'} />);
    }
  }
  return (
    <svg aria-hidden className={`h-5 w-full ${className}`} shapeRendering="crispEdges">
      <defs><pattern id="woven" width="32" height="20" patternUnits="userSpaceOnUse" viewBox="0 0 8 5">{cells}</pattern></defs>
      <rect width="100%" height="20" fill="url(#woven)" />
    </svg>
  );
}
