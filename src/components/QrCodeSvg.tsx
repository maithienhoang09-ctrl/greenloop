import { buildDeterministicQrMatrix } from '../lib/domain';

interface QrCodeSvgProps {
  code: string;
  size?: number;
}

export function QrCodeSvg({ code, size = 140 }: QrCodeSvgProps) {
  const grid = 9;
  const cell = 14;
  const dim = grid * cell + 12;
  const cells = buildDeterministicQrMatrix(code, grid);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${dim} ${dim}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Mã QR xác nhận ${code}`}
      className="mx-auto block"
    >
      <rect width={dim} height={dim} rx="8" fill="#FFFFFF" />
      {cells.map((item) => (
        <rect
          key={`${item.r}-${item.c}`}
          x={item.c * cell + 6}
          y={item.r * cell + 6}
          width={cell - 2}
          height={cell - 2}
          rx="2"
          fill={item.isCorner ? '#065F46' : '#0F172A'}
        />
      ))}
    </svg>
  );
}
