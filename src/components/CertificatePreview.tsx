import React, { useRef } from 'react';
import { Award, CheckCircle2, Download, Printer } from 'lucide-react';
import type { Course } from '../types/lms';

interface CertificatePreviewProps {
  studentName: string;
  course: Course;
  issuedDate: string;
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function CertificatePreview({ studentName, course, issuedDate }: CertificatePreviewProps) {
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
      <stop offset="0%" stop-color="#fffefb"/>
      <stop offset="100%" stop-color="#f7f1e3"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#0f766e"/>
      <stop offset="100%" stop-color="#c26d1f"/>
    </linearGradient>
    <pattern id="guilloche" width="48" height="48" patternUnits="userSpaceOnUse">
      <circle cx="24" cy="24" r="20" fill="none" stroke="#0f766e" stroke-opacity="0.06" stroke-width="1"/>
      <path d="M0 24 Q24 0 48 24 Q24 48 0 24" fill="none" stroke="#c26d1f" stroke-opacity="0.05" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="780" rx="28" fill="url(#bg)"/>
  <rect width="1200" height="780" rx="28" fill="url(#guilloche)"/>
  <rect x="24" y="24" width="1152" height="732" rx="20" fill="none" stroke="#0f766e" stroke-width="5"/>
  <rect x="44" y="44" width="1112" height="692" rx="14" fill="none" stroke="#0f766e" stroke-opacity="0.38" stroke-dasharray="10 8" stroke-width="2"/>
  <rect x="90" y="92" width="120" height="5" rx="3" fill="url(#accent)"/>
  <text x="90" y="138" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#0f766e" letter-spacing="4">АКАДЕМИЯ ПОТОК · МИНИ-LMS</text>
  <text x="90" y="212" font-family="Segoe UI, Arial, sans-serif" font-size="52" font-weight="800" fill="#14191f">СЕРТИФИКАТ</text>
  <text x="90" y="256" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="#434d59">Подтверждает успешное прохождение курса и сдачу всех итоговых тестов:</text>
  <text x="90" y="348" font-family="Segoe UI, Arial, sans-serif" font-size="48" font-weight="800" fill="#0f766e">${escapeXml(studentName)}</text>
  <line x1="90" y1="374" x2="780" y2="374" stroke="#cbc5b7" stroke-width="2"/>
  <text x="90" y="438" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700" fill="#14191f">${escapeXml(course.title)}</text>
  <text x="90" y="488" font-family="Segoe UI, Arial, sans-serif" font-size="21" fill="#434d59">Направление: ${escapeXml(course.category)} · Уровень: ${escapeXml(course.level)} · Объём: ${course.durationHours} часов (${course.lessons.length} урока)</text>
  <text x="90" y="646" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#434d59">Преподаватель: ${escapeXml(course.instructor.name)} (${escapeXml(course.instructor.role)})</text>
  <text x="90" y="682" font-family="Consolas, monospace" font-size="18" fill="#66707d">ID: ${certNumber} · Дата выдачи: ${escapeXml(issuedDate)}</text>
  <g transform="translate(1010, 580)">
    <circle r="86" fill="#e6f4f1" stroke="#0f766e" stroke-width="4"/>
    <circle r="72" fill="none" stroke="#0f766e" stroke-dasharray="5 5" stroke-width="2"/>
    <text y="-10" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="800" fill="#0f766e">100%</text>
    <text y="18" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="800" fill="#0f766e" letter-spacing="1.5">ПОТОК LMS</text>
    <text y="38" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#c26d1f">VERIFIED</text>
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
              <circle cx="22" cy="22" r="18" fill="none" stroke="#0f766e" strokeOpacity="0.22" strokeWidth="0.9" />
              <path d="M0 22 Q22 0 44 22 Q22 44 0 22" fill="none" stroke="#c26d1f" strokeOpacity="0.18" strokeWidth="0.8" />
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
                color: '#0f766e',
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
                color: '#14191f',
                background: 'rgba(15, 118, 110, 0.12)',
                border: '1px solid rgba(15, 118, 110, 0.28)',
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
              <div style={{ fontSize: '0.88rem', color: '#434d59', fontWeight: 600 }}>
                Настоящим подтверждается, что
              </div>
              <div
                style={{
                  fontSize: 'clamp(1.6rem, 1.25rem + 1.4vw, 2.35rem)',
                  fontWeight: 800,
                  color: '#0f766e',
                  letterSpacing: '-0.025em',
                  marginBlock: '0.25rem 0.45rem',
                }}
              >
                {studentName}
              </div>
              <div style={{ fontSize: '0.95rem', color: '#434d59' }}>
                успешно завершил(а) все уроки и сдал(а) итоговые тесты по программе:
              </div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: '0.35rem', color: '#14191f' }}>
                «{course.title}»
              </div>
            </div>

            {/* Official Seal */}
            <svg className="cert-seal" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="46" fill="#e6f4f1" stroke="#0f766e" strokeWidth="3" />
              <circle cx="50" cy="50" r="38" fill="none" stroke="#0f766e" strokeDasharray="3.5 3.5" strokeWidth="1.5" />
              <text x="50" y="45" textAnchor="middle" fill="#0f766e" fontSize="18" fontWeight="800" fontFamily="Manrope, sans-serif">
                100%
              </text>
              <text x="50" y="61" textAnchor="middle" fill="#0f766e" fontSize="8.5" fontWeight="800" letterSpacing="1.2" fontFamily="Manrope, sans-serif">
                ПОТОК
              </text>
              <text x="50" y="73" textAnchor="middle" fill="#c26d1f" fontSize="7.5" fontWeight="800" letterSpacing="0.8" fontFamily="Manrope, sans-serif">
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
              borderTop: '1px solid rgba(15, 118, 110, 0.22)',
            }}
          >
            <div style={{ fontSize: '0.84rem', color: '#434d59' }}>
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
              style={{ color: '#14191f', borderColor: '#cbc5b7', background: '#ffffff' }}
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
