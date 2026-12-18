import type { CourseCategory } from '../types/lms';

interface CourseArtworkProps {
  category: CourseCategory;
  accentHue: string;
  courseId: string;
}

export function CourseArtwork({ category, accentHue, courseId }: CourseArtworkProps) {
  const gradId = `art-grad-${courseId}`;
  const gridId = `art-grid-${courseId}`;

  return (
    <div className="course-artwork-wrap" aria-hidden="true">
      <svg
        className="course-artwork-svg"
        viewBox="0 0 400 130"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={accentHue} stopOpacity="0.28" />
            <stop offset="55%" stopColor={accentHue} stopOpacity="0.09" />
            <stop offset="100%" stopColor="#0d1117" stopOpacity="0.02" />
          </linearGradient>
          <pattern id={gridId} width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill={accentHue} fillOpacity="0.22" />
          </pattern>
        </defs>

        <rect width="400" height="130" fill={`url(#${gradId})`} />
        <rect width="400" height="130" fill={`url(#${gridId})`} />
        <rect x="0" y="0" width="400" height="3.5" fill={accentHue} />

        {category === 'Frontend' && (
          <g fill="none" stroke={accentHue} strokeLinecap="round" strokeLinejoin="round">
            <rect x="24" y="22" width="168" height="86" rx="10" strokeOpacity="0.45" strokeWidth="1.5" fill={accentHue} fillOpacity="0.06" />
            <circle cx="38" cy="34" r="3" fill={accentHue} fillOpacity="0.7" stroke="none" />
            <circle cx="49" cy="34" r="3" fill={accentHue} fillOpacity="0.4" stroke="none" />
            <circle cx="60" cy="34" r="3" fill={accentHue} fillOpacity="0.25" stroke="none" />
            <line x1="24" y1="44" x2="192" y2="44" strokeOpacity="0.28" />
            <rect x="36" y="54" width="62" height="16" rx="4" fill={accentHue} fillOpacity="0.22" strokeOpacity="0.6" />
            <rect x="106" y="54" width="72" height="42" rx="6" fill={accentHue} fillOpacity="0.12" strokeOpacity="0.45" />
            <rect x="36" y="78" width="62" height="18" rx="4" strokeOpacity="0.35" />
            {/* Component tree nodes */}
            <path d="M235 65 H275 M275 65 V38 H315 M275 65 V92 H315" strokeOpacity="0.5" strokeWidth="1.6" />
            <rect x="218" y="55" width="22" height="20" rx="5" fill={accentHue} fillOpacity="0.3" strokeWidth="1.5" />
            <rect x="315" y="26" width="58" height="24" rx="6" fill={accentHue} fillOpacity="0.16" strokeWidth="1.5" />
            <rect x="315" y="80" width="58" height="24" rx="6" fill={accentHue} fillOpacity="0.16" strokeWidth="1.5" />
            <text x="344" y="42" textAnchor="middle" fill={accentHue} stroke="none" fontFamily="monospace" fontSize="10" fontWeight="700">&lt;UI /&gt;</text>
            <text x="344" y="96" textAnchor="middle" fill={accentHue} stroke="none" fontFamily="monospace" fontSize="10" fontWeight="700">State</text>
          </g>
        )}

        {category === 'Backend' && (
          <g fill="none" stroke={accentHue} strokeLinecap="round" strokeLinejoin="round">
            <rect x="26" y="34" width="84" height="62" rx="10" fill={accentHue} fillOpacity="0.12" strokeOpacity="0.55" strokeWidth="1.5" />
            <text x="68" y="61" textAnchor="middle" fill={accentHue} stroke="none" fontFamily="monospace" fontSize="11" fontWeight="700">GET /api</text>
            <text x="68" y="77" textAnchor="middle" fill={accentHue} fillOpacity="0.7" stroke="none" fontFamily="monospace" fontSize="9">200 OK</text>
            <path d="M110 65 H172" strokeWidth="1.8" strokeDasharray="5 4" strokeOpacity="0.7" />
            <circle cx="196" cy="65" r="24" fill={accentHue} fillOpacity="0.16" strokeWidth="1.6" strokeOpacity="0.7" />
            <text x="196" y="69" textAnchor="middle" fill={accentHue} stroke="none" fontFamily="monospace" fontSize="10" fontWeight="700">ASGI</text>
            <path d="M220 65 H278" strokeWidth="1.8" strokeOpacity="0.65" />
            <rect x="278" y="24" width="96" height="24" rx="6" fill={accentHue} fillOpacity="0.14" strokeOpacity="0.5" />
            <rect x="278" y="54" width="96" height="24" rx="6" fill={accentHue} fillOpacity="0.22" strokeOpacity="0.65" />
            <rect x="278" y="84" width="96" height="24" rx="6" fill={accentHue} fillOpacity="0.1" strokeOpacity="0.4" />
            <text x="326" y="70" textAnchor="middle" fill={accentHue} stroke="none" fontFamily="monospace" fontSize="10" fontWeight="700">Pydantic v2</text>
          </g>
        )}

        {category === 'Дизайн' && (
          <g fill="none" stroke={accentHue} strokeLinecap="round" strokeLinejoin="round">
            <path d="M36 96 C 92 20, 158 112, 224 34" strokeWidth="2.2" strokeOpacity="0.85" />
            <line x1="36" y1="96" x2="92" y2="30" strokeOpacity="0.4" strokeDasharray="3 3" />
            <line x1="224" y1="34" x2="168" y2="96" strokeOpacity="0.4" strokeDasharray="3 3" />
            <circle cx="36" cy="96" r="5" fill={accentHue} />
            <circle cx="224" cy="34" r="5" fill={accentHue} />
            <circle cx="92" cy="30" r="3.5" fill="#fff" strokeWidth="2" />
            <circle cx="168" cy="96" r="3.5" fill="#fff" strokeWidth="2" />
            {/* OKLCH Swatches */}
            <rect x="262" y="26" width="32" height="32" rx="8" fill={accentHue} fillOpacity="0.8" stroke="none" />
            <rect x="300" y="26" width="32" height="32" rx="8" fill={accentHue} fillOpacity="0.45" stroke="none" />
            <rect x="338" y="26" width="32" height="32" rx="8" fill={accentHue} fillOpacity="0.2" strokeOpacity="0.5" />
            <rect x="262" y="68" width="108" height="34" rx="8" fill={accentHue} fillOpacity="0.1" strokeOpacity="0.45" />
            <text x="316" y="89" textAnchor="middle" fill={accentHue} stroke="none" fontFamily="monospace" fontSize="10" fontWeight="700">OKLCH · AA</text>
          </g>
        )}

        {category === 'Базы данных' && (
          <g fill="none" stroke={accentHue} strokeLinecap="round" strokeLinejoin="round">
            {/* Cylinder */}
            <ellipse cx="76" cy="36" rx="42" ry="12" fill={accentHue} fillOpacity="0.22" strokeWidth="1.6" />
            <path d="M34 36 V92 C34 99 53 104 76 104 C99 104 118 99 118 92 V36" strokeWidth="1.6" fill={accentHue} fillOpacity="0.08" />
            <path d="M34 56 C34 63 53 68 76 68 C99 68 118 63 118 56" strokeOpacity="0.45" />
            <path d="M34 75 C34 82 53 87 76 87 C99 87 118 82 118 75" strokeOpacity="0.45" />
            {/* B-Tree index */}
            <rect x="226" y="20" width="76" height="22" rx="5" fill={accentHue} fillOpacity="0.22" strokeWidth="1.5" />
            <text x="264" y="34" textAnchor="middle" fill={accentHue} stroke="none" fontFamily="monospace" fontSize="9.5" fontWeight="700">B-Tree Root</text>
            <path d="M248 42 L205 78 M280 42 L322 78" strokeOpacity="0.55" strokeWidth="1.5" />
            <rect x="164" y="78" width="84" height="26" rx="6" fill={accentHue} fillOpacity="0.12" strokeOpacity="0.5" />
            <rect x="280" y="78" width="84" height="26" rx="6" fill={accentHue} fillOpacity="0.12" strokeOpacity="0.5" />
            <text x="206" y="95" textAnchor="middle" fill={accentHue} stroke="none" fontFamily="monospace" fontSize="9">IDX SCAN</text>
            <text x="322" y="95" textAnchor="middle" fill={accentHue} stroke="none" fontFamily="monospace" fontSize="9">0.42 ms</text>
          </g>
        )}

        {category === 'DevOps' && (
          <g fill="none" stroke={accentHue} strokeLinecap="round" strokeLinejoin="round">
            {/* Git branch & CI/CD pipeline */}
            <line x1="34" y1="42" x2="366" y2="42" strokeWidth="2" strokeOpacity="0.45" />
            <path d="M98 42 C 122 42, 122 86, 150 86 H 254 C 280 86, 280 42, 306 42" strokeWidth="2" strokeOpacity="0.8" />
            <circle cx="52" cy="42" r="6" fill={accentHue} />
            <circle cx="98" cy="42" r="6" fill={accentHue} />
            <circle cx="176" cy="86" r="6" fill={accentHue} />
            <circle cx="236" cy="86" r="6" fill={accentHue} />
            <circle cx="306" cy="42" r="6" fill={accentHue} />
            <rect x="322" y="28" width="54" height="28" rx="7" fill={accentHue} fillOpacity="0.22" strokeWidth="1.5" />
            <text x="349" y="46" textAnchor="middle" fill={accentHue} stroke="none" fontFamily="monospace" fontSize="10" fontWeight="700">DEPLOY</text>
            <text x="206" y="109" textAnchor="middle" fill={accentHue} fillOpacity="0.8" stroke="none" fontFamily="monospace" fontSize="9.5">CI · build · verify</text>
          </g>
        )}

        {category === 'AI & ML' && (
          <g fill="none" stroke={accentHue} strokeLinecap="round" strokeLinejoin="round">
            <path d="M56 36 L142 65 L56 94 M142 65 L230 34 M142 65 L230 96 M230 34 L318 65 L230 96" strokeWidth="1.6" strokeOpacity="0.55" />
            <circle cx="56" cy="36" r="7" fill={accentHue} fillOpacity="0.7" />
            <circle cx="56" cy="94" r="7" fill={accentHue} fillOpacity="0.5" />
            <circle cx="142" cy="65" r="14" fill={accentHue} fillOpacity="0.22" strokeWidth="1.8" />
            <circle cx="230" cy="34" r="9" fill={accentHue} fillOpacity="0.35" strokeWidth="1.6" />
            <circle cx="230" cy="96" r="9" fill={accentHue} fillOpacity="0.35" strokeWidth="1.6" />
            <rect x="292" y="48" width="84" height="34" rx="8" fill={accentHue} fillOpacity="0.2" strokeWidth="1.6" />
            <text x="334" y="69" textAnchor="middle" fill={accentHue} stroke="none" fontFamily="monospace" fontSize="10" fontWeight="700">LLM · RAG</text>
          </g>
        )}

        {category === 'Безопасность' && (
          <g fill="none" stroke={accentHue} strokeLinecap="round" strokeLinejoin="round">
            <path d="M84 22 L126 36 V66 C126 90 106 105 84 112 C62 105 42 90 42 66 V36 Z" fill={accentHue} fillOpacity="0.16" strokeWidth="1.8" />
            <path d="M72 67 L81 76 L98 56" strokeWidth="2.4" />
            <rect x="166" y="28" width="204" height="26" rx="6" fill={accentHue} fillOpacity="0.14" strokeOpacity="0.55" />
            <rect x="166" y="64" width="142" height="26" rx="6" fill={accentHue} fillOpacity="0.22" strokeOpacity="0.7" />
            <text x="268" y="45" textAnchor="middle" fill={accentHue} stroke="none" fontFamily="monospace" fontSize="9.5" fontWeight="700">OWASP · CSP · Argon2</text>
            <text x="237" y="81" textAnchor="middle" fill={accentHue} stroke="none" fontFamily="monospace" fontSize="9.5" fontWeight="700">ZERO TRUST</text>
          </g>
        )}
      </svg>
    </div>
  );
}
