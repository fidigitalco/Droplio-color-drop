import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';

/** Instagram highlight cover (1080×1920). Instagram crops it to a centred circle, so everything sits in the middle. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg, #7cc4ff 0%, #a99bff 50%, #f4a6d7 100%)',
    justifyContent: 'center', alignItems: 'center' }}>
    <div style={{ position: 'absolute', width: 1000, height: 1000, borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 65%)' }} />
    <Img src={staticFile('icon.png')} style={{ width: 620, height: 620, borderRadius: 140,
      boxShadow: '0 40px 90px rgba(43,35,80,0.30)' }} />
  </AbsoluteFill>
);
