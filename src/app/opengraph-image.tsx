import { ImageResponse } from 'next/og';
export const alt = 'Charaf Barou — Backend & Distributed Systems';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        background: '#08090B',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: '90px',
        color: '#F5F5F5',
        fontFamily: 'sans-serif',
        borderBottom: '8px solid #8B5CF6',
      }}
    >
      <div style={{ fontSize: 28, color: '#A78BFA', marginBottom: 75 }}>charaf.dev</div>
      <div style={{ fontSize: 72, fontWeight: 700 }}>Charaf Barou.</div>
      <div style={{ fontSize: 42, color: '#A78BFA', marginTop: 15 }}>
        Building scalable software.
      </div>
      <div style={{ fontSize: 24, color: '#9CA3AF', marginTop: 48 }}>
        Java · Spring Boot · Microservices · DevOps
      </div>
    </div>,
    size,
  );
}
