export function QRStamp({
  matrix,
  verificationHash,
}: {
  matrix: boolean[][];
  verificationHash: string;
}) {
  const size = matrix.length || 21;

  return (
    <div className="inline-flex flex-col items-center border border-[#CBD5E1] rounded bg-white p-2">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-20 h-20"
        role="img"
        aria-label={`Verification QR code ${verificationHash}`}
      >
        <rect width={size} height={size} fill="#FFFFFF" />
        {matrix.map((row, rIdx) =>
          row.map((filled, cIdx) =>
            filled ? (
              <rect
                key={`${rIdx}-${cIdx}`}
                x={cIdx}
                y={rIdx}
                width={1}
                height={1}
                fill="#0B2545"
              />
            ) : null
          )
        )}
      </svg>
      <span className="font-mono text-[9px] text-[#475569] mt-1 tracking-tight tabular-nums">
        {verificationHash}
      </span>
    </div>
  );
}
