import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Music, Lock, User, Star, Headset, Disc } from 'lucide-react';

const Login = () => {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState('listener'); // 'listener' or 'artist'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!username || !password || (isRegister && !displayName)) {
      setError('Please fill in all fields.');
      setIsSubmitting(false);
      return;
    }

    let result;
    if (isRegister) {
      result = await register(username, password, displayName, role);
    } else {
      result = await login(username, password);
    }

    if (!result.success) {
      setError(result.error || 'Authentication failed. Please check your credentials.');
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '100%',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'hsl(var(--bg-base))',
      overflow: 'hidden'
    }}>
      {/* Background Orbs */}
      <div className="glow-orb glow-orb-primary"></div>
      <div className="glow-orb glow-orb-secondary"></div>
      <div className="glow-orb glow-orb-accent"></div>

      {/* Main Card Grid */}
      <div className="glass-panel" style={{
        display: 'grid',
        gridTemplateColumns: '1.1fr 1fr',
        width: '900px',
        maxWidth: '95%',
        height: '560px',
        borderRadius: '20px',
        overflow: 'hidden',
        zIndex: 10,
        boxShadow: 'var(--shadow-glass)'
      }}>
        {/* Left Side: Branding and Visuals */}
        <div style={{
          position: 'relative',
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(225deg, rgba(255, 51, 153, 0.15) 0%, rgba(138, 43, 226, 0.15) 100%)',
          borderRight: '1px solid var(--border-muted)',
          overflow: 'hidden'
        }}>
          {/* Top Branding */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              boxShadow: '0 0 15px rgba(255, 51, 153, 0.4)'
            }}>
              <Music size={20} color="white" />
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '0.05em', color: '#fff' }}>
              SING SPHERE
            </span>
          </div>

          {/* Animated visual indicator */}
          <div style={{
            position: 'absolute',
            top: '40%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            opacity: 0.12,
            pointerEvents: 'none'
          }}>
            <Disc size={350} style={{ animation: 'spin 30s linear infinite' }} />
          </div>

          {/* Slogan */}
          <div style={{ zIndex: 5, paddingRight: '20px' }}>
            <h2 className="glow-text-primary" style={{
              fontSize: '2.2rem',
              fontWeight: 800,
              lineHeight: 1.2,
              marginBottom: '16px',
              background: 'linear-gradient(to right, #ffffff, hsl(var(--text-muted)))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Where Melodies Meet the Cosmos.
            </h2>
            <p style={{ color: 'hsl(var(--text-muted))', fontSize: '0.95rem', lineHeight: 1.6 }}>
              Unlock custom dashboards tailored for creators and fans alike. Seeded with high fidelity audio streaming directly from your local library.
            </p>
          </div>

          {/* Features */}
          <div style={{ display: 'flex', gap: '20px', fontSize: '0.8rem', color: 'hsl(var(--text-dim))' }}>
            <div>
              <strong style={{ color: '#fff', display: 'block', marginBottom: '2px' }}>FOR ARTISTS</strong>
              Upload tracks, analyze stream metrics, and manage your discography.
            </div>
            <div>
              <strong style={{ color: '#fff', display: 'block', marginBottom: '2px' }}>FOR LISTENERS</strong>
              Explore tracks, curate playlists, and experience high fidelity streaming.
            </div>
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div style={{
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          backgroundColor: 'rgba(10, 10, 15, 0.4)'
        }}>
          <h3 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '8px' }}>
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h3>
          <p style={{ color: 'hsl(var(--text-muted))', fontSize: '0.9rem', marginBottom: '24px' }}>
            {isRegister ? 'Join Sing Sphere to stream and share music.' : 'Login to access your personalized sphere.'}
          </p>

          <form onSubmit={handleSubmit}>
            {/* Toggle Role (only during registration) */}
            {isRegister && (
              <div>
                <label className="form-label">Choose your role</label>
                <div className="role-toggle-container">
                  <button
                    type="button"
                    className={`role-toggle-btn ${role === 'listener' ? 'active' : ''}`}
                    onClick={() => setRole('listener')}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <Headset size={15} /> Listener
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`role-toggle-btn ${role === 'artist' ? 'active' : ''}`}
                    onClick={() => setRole('artist')}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <Star size={15} /> Artist
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div style={{
                backgroundColor: 'rgba(255, 51, 153, 0.1)',
                border: '1px solid hsl(var(--error))',
                borderRadius: '8px',
                padding: '10px 14px',
                color: 'hsl(var(--error))',
                fontSize: '0.85rem',
                marginBottom: '16px',
                fontWeight: 500
              }}>
                {error}
              </div>
            )}

            {/* Inputs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              {isRegister && (
                <div>
                  <label className="form-label" htmlFor="displayName">Display Name</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="displayName"
                      type="text"
                      className="form-input"
                      placeholder="e.g. DJ Melody"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="form-label" htmlFor="username">Username</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="username"
                    type="text"
                    className="form-input"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                  />
                </div>
              </div>

              <div>
                <label className="form-label" htmlFor="password">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="password"
                    type="password"
                    className="form-input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="glow-btn-primary"
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '8px',
                fontSize: '0.95rem',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {isSubmitting ? (
                <div style={{
                  width: '20px',
                  height: '20px',
                  border: '2px solid white',
                  borderTopColor: 'transparent',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite'
                }}></div>
              ) : (
                <>
                  {isRegister ? 'Create Account' : 'Sign In'}
                </>
              )}
            </button>
          </form>

          {/* Footer toggle link */}
          <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'hsl(var(--text-muted))' }}>
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: 'hsl(var(--primary))',
                fontWeight: 600,
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              {isRegister ? 'Log In' : 'Sign Up'}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Login;
