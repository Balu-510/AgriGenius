// Signature "growth ring" confidence gauge - a circular SVG progress ring
// showing how confident the advisor is in its answer (0-100). Ported from
// the original prototype's ConfidenceRing.tsx into a plain React component.
export default function ConfidenceRing({ confidence = 0, isMockAdvisor = false }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (confidence / 100) * circumference;

  const color = confidence >= 75 ? '#2e7d32' : confidence >= 50 ? '#f9a825' : '#c62828';

  return (
    <div className="confidence-ring">
      <svg width="80" height="80" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={radius} stroke="#e0e0e0" strokeWidth="8" fill="none" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 40 40)"
        />
        <text x="40" y="45" textAnchor="middle" fontSize="18" fontWeight="bold" fill={color}>
          {confidence}%
        </text>
      </svg>
      {isMockAdvisor && <span className="mock-badge">Offline / mock advisor</span>}
    </div>
  );
}
