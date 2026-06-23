import { ImageResponse } from 'next/og';

export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          background: 'transparent',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img
          src="https://res.cloudinary.com/dupds8kwc/image/upload/v1776069522/logo_xyfz6q.png"
          width={32} // Fără ghilimele
          height={32} // Fără ghilimele
          style={{ objectFit: 'contain' }}
        />
      </div>
    ),
    { ...size }
  );
}