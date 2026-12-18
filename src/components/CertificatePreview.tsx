import React, { useRef } from 'react';
import { Award, CheckCircle2, Download, Printer } from 'lucide-react';
import { useLms, type PaletteId } from '../context/LmsContext';
import type { Course } from '../types/lms';

interface CertificatePreviewProps {
  studentName: string;
  course: Course;
  issuedDate: string;
}

interface CertPalette {
  paperStart: string;
  paperEnd: string;
  accent: string;
  secondary: string;
  sealBg: string;
  ink: string;
  muted: string;
  meta: string;
  rule: string;
  badgeBg: string;
  badgeBorder: string;
  divider: string;
}

const CERT_PALETTES: Record<PaletteId, CertPalette> = {
  terracotta: {
    paperStart: '#fffdf8',
    paperEnd: '#f8f0e2',
    accent: '#b83d1d',
    secondary: '#b97c14',
    sealBg: '#fdf2eb',
    ink: '#1f1714',
    muted: '#594a42',
    meta: '#746359',
    rule: '#d8c7b4',
    badgeBg: 'rgba(184, 61, 29, 0.11)',
    badgeBorder: 'rgba(184, 61, 29, 0.28)',
    divider: 'rgba(184, 61, 29, 0.22)',
  },
  cobalt: {
    paperStart: '#fdfeff',
    paperEnd: '#f1f4fb',
    accent: '#2452c7',
    secondary: '#4e8a16',
    sealBg: '#edf2ff',
    ink: '#14192b',
    muted: '#455068',
    meta: '#636f88',
    rule: '#c6d0e3',
    badgeBg: 'rgba(36, 82, 199, 0.10)',
    badgeBorder: 'rgba(36, 82, 199, 0.28)',
    divider: 'rgba(36, 82, 199, 0.22)',
  },
  emerald: {
    paperStart: '#fffefb',
    paperEnd: '#f4f7f2',
    accent: '#0f766e',
    secondary: '#c26d1f',
    sealBg: '#e6f4f1',
    ink: '#141f1c',
    muted: '#43514d',
    meta: '#61706c',
    rule: '#cad4ce',
    badgeBg: 'rgba(15, 118, 110, 0.11)',
    badgeBorder: 'rgba(15, 118, 110, 0.28)',
    divider: 'rgba(15, 118, 110, 0.22)',
  },
  catppuccin: {
    paperStart: '#fcfbff',
    paperEnd: '#f2effa',
    accent: '#7c3aed',
    secondary: '#d9468f',
    sealBg: '#f3edff',
    ink: '#1e1b2e',
    muted: '#4e4866',
    meta: '#6d6687',
    rule: '#d2cae8',
    badgeBg: 'rgba(124, 58, 237, 0.10)',
    badgeBorder: 'rgba(124, 58, 237, 0.28)',
    divider: 'rgba(124, 58, 237, 0.22)',
  },
  rosepine: {
    paperStart: '#fffcf9',
    paperEnd: '#f7efe8',
    accent: '#b4637a',
    secondary: '#c48636',
    sealBg: '#faeff2',
    ink: '#232136',
    muted: '#575279',
    meta: '#797593',
    rule: '#dfdad9',
    badgeBg: 'rgba(180, 99, 122, 0.11)',
    badgeBorder: 'rgba(180, 99, 122, 0.28)',
    divider: 'rgba(180, 99, 122, 0.22)',
  },
  nord: {
    paperStart: '#fbfdff',
    paperEnd: '#eef3f8',
    accent: '#2e6f95',
    secondary: '#4c8b89',
    sealBg: '#e8f1f6',
    ink: '#1e2836',
    muted: '#475569',
    meta: '#64748b',
    rule: '#cbd5e1',
    badgeBg: 'rgba(46, 111, 149, 0.11)',
    badgeBorder: 'rgba(46, 111, 149, 0.28)',
    divider: 'rgba(46, 111, 149, 0.22)',
  },
};

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function CertificatePreview({ studentName, course, issuedDate }: CertificatePreviewProps) {
  const { palette } = useLms();
  const cp = CERT_PALETTES[palette];
  const frameRef = useRef<HTMLDivElement>(null);

  const certNumber = `POTOK-2026-${course.slug.slice(0, 4).toUpperCase()}-${String(
    studentName.length * 137 + course.lessons.length * 29,
  ).padStart(4, '0')}`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = (e.clientY - rect.top) / rect.height;
    const tiltY = ((xRatio - 0.5) * 6).toFixed(2);
    const tiltX = ((0.5 - yRatio) * 5).toFixed(2);
    el.style.setProperty('--tilt-x', `${tiltX}deg`);
    el.style.setProperty('--tilt-y', `${tiltY}deg`);
    el.style.setProperty('--sheen-x', `${(xRatio * 100).toFixed(1)}%`);
    el.style.setProperty('--sheen-y', `${(yRatio * 100).toFixed(1)}%`);
    el.style.setProperty('--sheen-opacity', '1');
  };

  const handlePointerLeave = () => {
    const el = frameRef.current;
    if (!el) return;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
    el.style.setProperty('--sheen-opacity', '0');
  };

  const handleDownloadSvg = () => {
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="780" viewBox="0 0 1200 780">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${cp.paperStart}"/>
      <stop offset="100%" stop-color="${cp.paperEnd}"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${cp.accent}"/>
      <stop offset="100%" stop-color="${cp.secondary}"/>
    </linearGradient>
    <pattern id="guilloche" width="48" height="48" patternUnits="userSpaceOnUse">
      <circle cx="24" cy="24" r="20" fill="none" stroke="${cp.accent}" stroke-opacity="0.06" stroke-width="1"/>
      <path d="M0 24 Q24 0 48 24 Q24 48 0 24" fill="none" stroke="${cp.secondary}" stroke-opacity="0.055" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="780" rx="28" fill="url(#bg)"/>
  <rect width="1200" height="780" rx="28" fill="url(#guilloche)"/>
  <rect x="24" y="24" width="1152" height="732" rx="20" fill="none" stroke="${cp.accent}" stroke-width="5"/>
  <rect x="44" y="44" width="1112" height="692" rx="14" fill="none" stroke="${cp.secondary}" stroke-opacity="0.45" stroke-dasharray="10 8" stroke-width="2"/>
  <rect x="90" y="92" width="120" height="5" rx="3" fill="url(#accent)"/>
  <text x="90" y="138" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="${cp.accent}" letter-spacing="4">АКАДЕМИЯ ПОТОК · МИНИ-LMS</text>
  <text x="90" y="212" font-family="Segoe UI, Arial, sans-serif" font-size="52" font-weight="800" fill="${cp.ink}">СЕРТИФИКАТ</text>
  <text x="90" y="256" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="${cp.muted}">Подтверждает успешное прохождение курса и сдачу всех итоговых тестов:</text>
  <text x="90" y="348" font-family="Segoe UI, Arial, sans-serif" font-size="48" font-weight="800" fill="${cp.accent}">${escapeXml(studentName)}</text>
  <line x1="90" y1="374" x2="780" y2="374" stroke="${cp.rule}" stroke-width="2"/>
  <text x="90" y="438" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700" fill="${cp.ink}">${escapeXml(course.title)}</text>
  <text x="90" y="488" font-family="Segoe UI, Arial, sans-serif" font-size="21" fill="${cp.muted}">Направление: ${escapeXml(course.category)} · Уровень: ${escapeXml(course.level)} · Объём: ${course.durationHours} часов (${course.lessons.length} урока)</text>
  <text x="90" y="646" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="${cp.muted}">Преподаватель: ${escapeXml(course.instructor.name)} (${escapeXml(course.instructor.role)})</text>
  <text x="90" y="682" font-family="Consolas, monospace" font-size="18" fill="${cp.meta}">ID: ${certNumber} · Дата выдачи: ${escapeXml(issuedDate)}</text>
  <g transform="translate(1010, 580)">
    <circle r="86" fill="${cp.sealBg}" stroke="${cp.accent}" stroke-width="4"/>
    <circle r="72" fill="none" stroke="${cp.secondary}" stroke-dasharray="5 5" stroke-width="2"/>
    <text y="-10" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="800" fill="${cp.accent}">100%</text>
    <text y="18" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="800" fill="${cp.ink}" letter-spacing="1.5">ПОТОК LMS</text>
    <text y="38" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="${cp.secondary}">VERIFIED</text>
  </g>
</svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `certificate-${course.slug}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="cert-tilt-stage">
      <div
        ref={frameRef}
        className="certificate-frame"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <svg className="cert-guilloche" viewBox="0 0 800 420" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <pattern id={`g-${course.id}`} width="44" height="44" patternUnits="userSpaceOnUse">
              <circle cx="22" cy="22" r="18" fill="none" stroke={cp.accent} strokeOpacity="0.22" strokeWidth="0.9" />
              <path d="M0 22 Q22 0 44 22 Q22 44 0 22" fill="none" stroke={cp.secondary} strokeOpacity="0.2" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="800" height="420" fill={`url(#g-${course.id})`} />
        </svg>

        <div className="cert-sheen" aria-hidden="true" />

        <div className="certificate-inner">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
            }}
          >
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 800,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: cp.accent,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <Award size={16} />
              Академия Поток · Сертификат
            </span>
            <span
              className="tabular"
              style={{
                fontSize: '0.78rem',
                fontFamily: 'var(--font-mono)',
                color: cp.ink,
                background: cp.badgeBg,
                border: `1px solid ${cp.badgeBorder}`,
                padding: '0.25rem 0.7rem',
                borderRadius: '999px',
                fontWeight: 700,
              }}
            >
              {certNumber}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1.25rem',
            }}
          >
            <div style={{ flex: '1 1 320px' }}>
              <div style={{ fontSize: '0.88rem', color: cp.muted, fontWeight: 600 }}>
                Настоящим подтверждается, что
              </div>
              <div
                style={{
                  fontSize: 'clamp(1.6rem, 1.25rem + 1.4vw, 2.35rem)',
                  fontWeight: 800,
                  color: cp.accent,
                  letterSpacing: '-0.025em',
                  marginBlock: '0.25rem 0.45rem',
                }}
              >
                {studentName}
              </div>
              <div style={{ fontSize: '0.95rem', color: cp.muted }}>
                успешно завершил(а) все уроки и сдал(а) итоговые тесты по программе:
              </div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: '0.35rem', color: cp.ink }}>
                «{course.title}»
              </div>
            </div>

            {/* Official Seal */}
            <svg className="cert-seal" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="46" fill={cp.sealBg} stroke={cp.accent} strokeWidth="3" />
              <circle cx="50" cy="50" r="38" fill="none" stroke={cp.secondary} strokeDasharray="3.5 3.5" strokeWidth="1.5" />
              <text x="50" y="45" textAnchor="middle" fill={cp.accent} fontSize="18" fontWeight="800" fontFamily="Manrope, sans-serif">
                100%
              </text>
              <text x="50" y="61" textAnchor="middle" fill={cp.ink} fontSize="8.5" fontWeight="800" letterSpacing="1.2" fontFamily="Manrope, sans-serif">
                ПОТОК
              </text>
              <text x="50" y="73" textAnchor="middle" fill={cp.secondary} fontSize="7.5" fontWeight="800" letterSpacing="0.8" fontFamily="Manrope, sans-serif">
                VERIFIED
              </text>
            </svg>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '1rem',
              paddingTop: '1rem',
              borderTop: `1px solid ${cp.divider}`,
            }}
          >
            <div style={{ fontSize: '0.84rem', color: cp.muted }}>
              <div>
                <strong>Преподаватель:</strong> {course.instructor.name} ({course.instructor.role})
              </div>
              <div>
                <strong>Объём:</strong> {course.durationHours} часов · <strong>Выдан:</strong> {issuedDate}
              </div>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: '#15803d',
                fontWeight: 800,
                fontSize: '0.88rem',
              }}
            >
              <CheckCircle2 size={18} />
              100% программы освоено
            </div>
          </div>

          <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', paddingTop: '0.25rem' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleDownloadSvg}>
              <Download size={15} />
              Скачать сертификат (SVG)
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => window.print()}
              style={{ color: cp.ink, borderColor: cp.rule, background: '#ffffff' }}
            >
              <Printer size={15} />
              Печать / PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
