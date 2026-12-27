import { Sprout } from 'lucide-react';

export default function Logo({ compact = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <div
        style={{
          width: compact ? '34px' : '38px',
          height: compact ? '34px' : '38px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #529447 0%, #256338 100%)',
          display: 'grid',
          placeItems: 'center',
          color: '#ffffff',
          boxShadow: '0 3px 10px rgba(37, 99, 56, 0.35)',
          flexShrink: 0,
        }}
      >
        <Sprout size={compact ? 19 : 22} strokeWidth={2.2} />
      </div>
      <div style={{ lineHeight: 1.15 }}>
        <div
          style={{
            fontWeight: 800,
            fontSize: compact ? '1.02rem' : '1.14rem',
            letterSpacing: '-0.02em',
            color: 'inherit',
          }}
        >
          AgroGuide
        </div>
        {!compact && (
          <div
            style={{
              fontSize: '0.7rem',
              opacity: 0.78,
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
            }}
          >
            Crop Decision Support
          </div>
        )}
      </div>
    </div>
  );
}
