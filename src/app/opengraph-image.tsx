import { ImageResponse } from 'next/og';
export const alt = 'Charaf Barou — Backend & Distributed Systems';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        background: '#0d0f10',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: '90px',
        color: '#F5F5F5',
        fontFamily: 'sans-serif',
        borderBottom: '8px solid #ffecc7',
      }}
    >
      <div style={{ fontSize: 28, color: '#ffecc7', marginBottom: 75 }}>www.charafbarou.dev</div>
      <div style={{ fontSize: 72, fontWeight: 700 }}>Charaf Barou.</div>
      <div style={{ fontSize: 42, color: '#ffecc7', marginTop: 15 }}>
        Java & Spring Boot · Backend
      </div>
      <div style={{ fontSize: 24, color: '#9CA3AF', marginTop: 48 }}>
        Software engineering student · Morocco · DevOps
      </div>
    </div>,
    size,
  );
}
