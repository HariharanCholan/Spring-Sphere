import React from 'react';

const LoadingScreen = () => {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'hsl(var(--bg-base))',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 9999,
      overflow: 'hidden'
    }}>
      {/* Background Orbs */}
      <div className="glow-orb glow-orb-primary" style={{ transform: 'scale(1.5)', opacity: 0.2 }}></div>
      <div className="glow-orb glow-orb-secondary" style={{ transform: 'scale(1.5)', opacity: 0.2 }}></div>

      {/* Sphere Animation Logo */}
      <div style={{
        position: 'relative',
        width: '120px',
        height: '120px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))',
        boxShadow: 'var(--shadow-neon)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: '30px',
        animation: 'pulse 2s infinite ease-in-out'
      }}>
        {/* Inner core */}
        <div style={{
          width: '90px',
          height: '90px',
          borderRadius: '50%',
          backgroundColor: 'hsl(var(--bg-base))',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {/* Wave in center */}
          <div className="music-wave" style={{ height: '24px', gap: '3px' }}>
            <div className="music-wave-bar" style={{ width: '3px' }}></div>
            <div className="music-wave-bar" style={{ width: '3px' }}></div>
            <div className="music-wave-bar" style={{ width: '3px' }}></div>
            <div className="music-wave-bar" style={{ width: '3px' }}></div>
            <div className="music-wave-bar" style={{ width: '3px' }}></div>
          </div>
        </div>

        {/* Orbiting ring */}
        <div style={{
          position: 'absolute',
          border: '2px dashed hsl(var(--accent))',
          width: '140px',
          height: '140px',
          borderRadius: '50%',
          animation: 'spin 10s linear infinite',
          opacity: 0.7
        }}></div>
      </div>

      <h1 className="glow-text-primary" style={{
        fontSize: '2.5rem',
        fontWeight: 800,
        background: 'linear-gradient(to right, #fff, hsl(var(--text-muted)))',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        marginBottom: '10px',
        letterSpacing: '0.05em'
      }}>
        SING SPHERE
      </h1>

      <p style={{
        color: 'hsl(var(--text-dim))',
        fontSize: '0.95rem',
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        marginBottom: '40px',
        fontWeight: 500
      }}>
        Harmonizing Artists & Listeners
      </p>

      {/* Bottom wave decoration */}
      <div className="music-wave" style={{ gap: '6px' }}>
        <div className="music-wave-bar" style={{ width: '4px', height: '20px' }}></div>
        <div className="music-wave-bar" style={{ width: '4px', height: '35px' }}></div>
        <div className="music-wave-bar" style={{ width: '4px', height: '15px' }}></div>
        <div className="music-wave-bar" style={{ width: '4px', height: '40px' }}></div>
        <div className="music-wave-bar" style={{ width: '4px', height: '25px' }}></div>
        <div className="music-wave-bar" style={{ width: '4px', height: '45px' }}></div>
        <div className="music-wave-bar" style={{ width: '4px', height: '30px' }}></div>
        <div className="music-wave-bar" style={{ width: '4px', height: '20px' }}></div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); box-shadow: var(--shadow-neon); }
          50% { transform: scale(1.05); box-shadow: 0 0 40px rgba(255, 51, 153, 0.45); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default LoadingScreen;
