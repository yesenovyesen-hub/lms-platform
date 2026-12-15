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
  const certNumber = `POTOK-2026-${course.slug.slice(0, 4).toUpperCase()}-${String(
    studentName.length * 137 + course.lessons.length * 29,
  ).padStart(4, '0')}`;

  const handleDownloadSvg = () => {
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="780" viewBox="0 0 1200 780">
  <rect width="1200" height="780" rx="28" fill="#fffdf8"/>
  <rect x="24" y="24" width="1152" height="732" rx="20" fill="none" stroke="#0f766e" stroke-width="5"/>
  <rect x="44" y="44" width="1112" height="692" rx="14" fill="none" stroke="#0f766e" stroke-opacity="0.4" stroke-dasharray="10 8" stroke-width="2"/>
  <text x="90" y="128" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="#0f766e" letter-spacing="4">АКАДЕМИЯ ПОТОК · МИНИ-LMS</text>
  <text x="90" y="205" font-family="Segoe UI, Arial, sans-serif" font-size="52" font-weight="800" fill="#14191f">СЕРТИФИКАТ</text>
  <text x="90" y="250" font-family="Segoe UI, Arial, sans-serif" font-size="22" fill="#434d59">Подтверждает успешное прохождение курса и сдачу всех тестов:</text>
  <text x="90" y="345" font-family="Segoe UI, Arial, sans-serif" font-size="48" font-weight="800" fill="#0f766e">${escapeXml(studentName)}</text>
  <line x1="90" y1="370" x2="760" y2="370" stroke="#cbc5b7" stroke-width="2"/>
  <text x="90" y="435" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700" fill="#14191f">${escapeXml(course.title)}</text>
  <text x="90" y="485" font-family="Segoe UI, Arial, sans-serif" font-size="21" fill="#434d59">Направление: ${escapeXml(course.category)} · Уровень: ${escapeXml(course.level)} · Объём: ${course.durationHours} часов (${course.lessons.length} урока)</text>
  <text x="90" y="650" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#66707d">Преподаватель: ${escapeXml(course.instructor.name)} (${escapeXml(course.instructor.role)})</text>
  <text x="90" y="685" font-family="Consolas, monospace" font-size="18" fill="#66707d">ID: ${certNumber} · Дата выдачи: ${escapeXml(issuedDate)}</text>
  <circle cx="1015" cy="590" r="78" fill="#e6f4f1" stroke="#0f766e" stroke-width="4"/>
  <text x="1015" y="582" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800" fill="#0f766e">100%</text>
  <text x="1015" y="612" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="700" fill="#0f766e">ПОДТВЕРЖДЕНО</text>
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
    <div className="certificate-frame">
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
              color: '#434d59',
              background: '#e6f4f1',
              padding: '0.25rem 0.65rem',
              borderRadius: '999px',
              fontWeight: 600,
            }}
          >
            {certNumber}
          </span>
        </div>

        <div>
          <div style={{ fontSize: '0.88rem', color: '#434d59', fontWeight: 600 }}>
            Настоящим подтверждается, что
          </div>
          <div
            style={{
              fontSize: 'clamp(1.6rem, 1.25rem + 1.4vw, 2.35rem)',
              fontWeight: 800,
              color: '#0f766e',
              letterSpacing: '-0.02em',
              marginBlock: '0.25rem 0.5rem',
            }}
          >
            {studentName}
          </div>
          <div style={{ fontSize: '0.96rem', color: '#434d59' }}>
            успешно завершил(а) все уроки и сдал(а) итоговые тесты по программе:
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: '0.35rem', color: '#14191f' }}>
            «{course.title}»
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '1rem',
            paddingTop: '1rem',
            borderTop: '1px solid #e3dfd4',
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
  );
}
