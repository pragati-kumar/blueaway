import { useState } from "react";

interface Option {
  label: string;
  icon?: string; // URL or emoji
}

interface SpinWheelProps {
  options: Option[];
  onFinish: (winner: Option) => void;
}

export default function SpinWheel({ options, onFinish }: SpinWheelProps) {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);

  const sliceAngle = 360 / options.length;

  const spin = () => {
    if (spinning) return;

    const extraSpins = 5 * 360;
    const randomSlice = Math.floor(Math.random() * options.length);
    const finalRotation = extraSpins + randomSlice * sliceAngle + sliceAngle / 2;

    setSpinning(true);
    setRotation((prev) => prev + finalRotation);

    setTimeout(() => {
      setSpinning(false);
      onFinish(options[randomSlice]);
    }, 4000);
  };

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative w-72 h-72 rounded-full border-4 border-gray-800"
        style={{
          transition: spinning ? "transform 4s cubic-bezier(.17,.67,.83,.67)" : "",
          transform: `rotate(${rotation}deg)`,
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 200 200" className="absolute inset-0">
          {options.map((opt, i) => {
            const startAngle = i * sliceAngle;
            const endAngle = startAngle + sliceAngle;
            const largeArc = sliceAngle > 180 ? 1 : 0;

            const x1 = 100 + 100 * Math.cos((Math.PI * startAngle) / 180);
            const y1 = 100 + 100 * Math.sin((Math.PI * startAngle) / 180);
            const x2 = 100 + 100 * Math.cos((Math.PI * endAngle) / 180);
            const y2 = 100 + 100 * Math.sin((Math.PI * endAngle) / 180);

            const startHue = 0;
            const endHue = 300;    // teal-ish
            const hue = startHue + (i * (endHue - startHue)) / (options.length - 1);

            return (
              <g key={i}>
                <path
                  d={`M100,100 L${x1},${y1} A100,100 0 ${largeArc} 1 ${x2},${y2} Z`}
                  fill={`hsl(${hue}, 70%, 60%)`}
                  stroke="white"
                  strokeWidth="1"
                />
                {opt.icon && (
                    <image
                    href={opt.icon}
                    x="92" y="92"  // position near the center
                    width="32" height="32"
                    transform={`rotate(${startAngle + sliceAngle / 2} 100 100) translate(50 0)`}
                    />
                )}


                <text
                  x="100"
                  y="100"
                  fill="white"
                  fontSize="8"
                  textAnchor="middle"
                  transform={`rotate(${startAngle + sliceAngle / 2} 100 100) translate(60 0)`}
                >
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <button
        onClick={spin}
        disabled={spinning}
        className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50"
      >
        {spinning ? "Spinning..." : "Spin"}
      </button>
    </div>
  );
}
