import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Music, LogOut, User, Disc } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <nav className="glass-panel" style={{
      width: '100%',
      height: '70px',
      padding: '0 30px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: '1px solid var(--border-muted)',
      borderTop: 'none',
      borderLeft: 'none',
      borderRight: 'none',
      position: 'relative',
      zIndex: 100
    }}>
      {/* Branding */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '35px',
          height: '35px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          boxShadow: '0 0 10px rgba(255, 51, 153, 0.3)'
        }}>
          <Music size={18} color="white" />
        </div>
        <span style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '0.05em', color: '#fff' }}>
          SING SPHERE
        </span>
      </div>

      {/* Center status or title based on role */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{
          fontSize: '0.8rem',
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          padding: '4px 10px',
          borderRadius: '20px',
          backgroundColor: user.role === 'artist' ? 'rgba(255, 51, 153, 0.15)' : 'rgba(0, 255, 255, 0.15)',
          color: user.role === 'artist' ? 'hsl(var(--primary))' : 'hsl(var(--accent))',
          border: `1px solid ${user.role === 'artist' ? 'rgba(255, 51, 153, 0.3)' : 'rgba(0, 255, 255, 0.3)'}`
        }}>
          {user.role} Dashboard
        </span>
      </div>

      {/* User Actions & Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {/* User Card */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#fff' }}>{user.displayName}</div>
            <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-dim))' }}>@{user.username}</div>
          </div>
          
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.displayName}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '1.5px solid var(--border-muted)'
              }}
            />
          ) : (
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              border: '1.5px solid var(--border-muted)'
            }}>
              <User size={18} color="white" />
            </div>
          )}
        </div>

        {/* Separator */}
        <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-muted)' }}></div>

        {/* Logout Button */}
        <button
          onClick={logout}
          style={{
            background: 'none',
            border: 'none',
            color: 'hsl(var(--text-muted))',
            cursor: 'pointer',
            padding: '8px',
            borderRadius: '50%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            transition: 'var(--transition-fast)',
            backgroundColor: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid var(--border-muted)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'hsl(var(--error))';
            e.currentTarget.style.backgroundColor = 'rgba(250, 60, 90, 0.1)';
            e.currentTarget.style.borderColor = 'rgba(250, 60, 90, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'hsl(var(--text-muted))';
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)';
            e.currentTarget.style.borderColor = 'var(--border-muted)';
          }}
          title="Sign Out"
        >
          <LogOut size={16} />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
