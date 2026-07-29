import React, { useEffect, useState } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Heart, Disc, Music, Mic } from 'lucide-react';

const MusicPlayer = () => {
  const { user } = useAuth();
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
    volume,
    isMuted,
    setVolume,
    toggleMute,
    audioMode,
    switchAudioMode
  } = usePlayer();

  const [isLiked, setIsLiked] = useState(false);

  // Sync like state
  useEffect(() => {
    if (!currentTrack || !user) return;
    fetch(`http://localhost:5000/api/likes/${user.id}`)
      .then(res => res.json())
      .then(likes => {
        setIsLiked(likes.includes(currentTrack.id));
      })
      .catch(err => console.error('Error fetching like status:', err));
  }, [currentTrack, user]);

  const handleLikeToggle = async () => {
    if (!currentTrack || !user) return;
    try {
      const res = await fetch('http://localhost:5000/api/likes/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user.id, trackId: currentTrack.id }),
      });
      const data = await res.json();
      if (data.success) {
        setIsLiked(data.liked);
      }
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return '0:00';
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  if (!currentTrack) {
    return (
      <div className="glass-panel" style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        width: '100%',
        height: '90px',
        borderTop: '1px solid var(--border-muted)',
        borderBottom: 'none',
        borderLeft: 'none',
        borderRight: 'none',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        color: 'hsl(var(--text-dim))',
        fontSize: '0.9rem',
        letterSpacing: '0.05em',
        zIndex: 90
      }}>
        <Disc size={18} style={{ marginRight: '10px', animation: 'spin 4s linear infinite' }} />
        Select a track to start listening to Sing Sphere
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  const progressPercent = duration > 0 ? (progress / duration) * 100 : 0;

  return (
    <div className="glass-panel" style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      width: '100%',
      height: '95px',
      borderTop: '1px solid var(--border-muted)',
      borderBottom: 'none',
      borderLeft: 'none',
      borderRight: 'none',
      display: 'grid',
      gridTemplateColumns: '1fr 1.5fr 1fr',
      alignItems: 'center',
      padding: '0 30px',
      zIndex: 90,
      backgroundColor: 'rgba(10, 10, 15, 0.9)'
    }}>
      {/* Left: Track Info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px', overflow: 'hidden' }}>
        <img
          src={currentTrack.coverUrl}
          alt={currentTrack.title}
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '6px',
            objectFit: 'cover',
            border: '1px solid var(--border-muted)',
            animation: isPlaying ? 'spin 12s linear infinite' : 'none'
          }}
        />
        <div style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', marginRight: '15px' }}>
          <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#fff', textOverflow: 'ellipsis', overflow: 'hidden' }}>
            {currentTrack.title}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', textOverflow: 'ellipsis', overflow: 'hidden' }}>
            {currentTrack.artistName}
          </div>
        </div>

        {/* Favorite Icon */}
        <button
          onClick={handleLikeToggle}
          style={{
            background: 'none',
            border: 'none',
            color: isLiked ? 'hsl(var(--primary))' : 'hsl(var(--text-dim))',
            cursor: 'pointer',
            padding: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'var(--transition-fast)',
            filter: isLiked ? 'drop-shadow(0 0 4px rgba(255, 51, 153, 0.4))' : 'none'
          }}
          onMouseEnter={(e) => { if (!isLiked) e.currentTarget.style.color = 'hsl(var(--text-muted))'; }}
          onMouseLeave={(e) => { if (!isLiked) e.currentTarget.style.color = 'hsl(var(--text-dim))'; }}
        >
          <Heart size={20} fill={isLiked ? 'hsl(var(--primary))' : 'none'} />
        </button>
      </div>

      {/* Center: Playback Controls */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
        {/* Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {/* Previous Button */}
          <button
            onClick={prevTrack}
            style={{
              background: 'none',
              border: 'none',
              color: 'hsl(var(--text-muted))',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'var(--transition-fast)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'hsl(var(--text-muted))'}
          >
            <SkipBack size={20} />
          </button>

          {/* Play/Pause Button */}
          <button
            onClick={togglePlay}
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              background: isPlaying ? 'white' : 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))',
              border: 'none',
              color: isPlaying ? 'black' : 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'var(--transition-fast)',
              boxShadow: isPlaying ? '0 0 10px rgba(255,255,255,0.2)' : '0 4px 10px rgba(255, 51, 153, 0.3)'
            }}
            onMouseEnter={(e) => {
              if (!isPlaying) e.currentTarget.style.boxShadow = 'var(--shadow-neon)';
            }}
            onMouseLeave={(e) => {
              if (!isPlaying) e.currentTarget.style.boxShadow = '0 4px 10px rgba(255, 51, 153, 0.3)';
            }}
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" style={{ marginLeft: '2px' }} />}
          </button>

          {/* Next Button */}
          <button
            onClick={nextTrack}
            style={{
              background: 'none',
              border: 'none',
              color: 'hsl(var(--text-muted))',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'var(--transition-fast)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'hsl(var(--text-muted))'}
          >
            <SkipForward size={20} />
          </button>
        </div>

        {/* Progress Bar */}
        <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: '10px' }}>
          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-dim))', width: '35px', textAlign: 'right' }}>
            {formatTime(progress)}
          </span>
          <div style={{
            position: 'relative',
            flex: 1,
            height: '4px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '2px',
            cursor: 'pointer'
          }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const width = rect.width;
              const newTime = (clickX / width) * duration;
              seekTo(newTime);
            }}
          >
            {/* Progress fill */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              height: '100%',
              width: `${progressPercent}%`,
              background: 'linear-gradient(to right, hsl(var(--secondary)), hsl(var(--primary)))',
              borderRadius: '2px',
              boxShadow: '0 0 8px hsl(var(--primary))'
            }}></div>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-dim))', width: '35px' }}>
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Right: Volume Controls */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px' }}>
        {currentTrack.hasStems && (
          <div style={{ display: 'flex', gap: '8px', marginRight: '15px' }}>
            {/* Music Alone */}
            <button
              onClick={() => switchAudioMode(audioMode === 'music_alone' ? 'normal' : 'music_alone')}
              style={{
                background: 'none',
                border: audioMode === 'music_alone' ? '1px solid hsl(var(--primary))' : '1px solid var(--border-muted)',
                backgroundColor: audioMode === 'music_alone' ? 'rgba(255, 51, 153, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                color: audioMode === 'music_alone' ? 'hsl(var(--primary))' : 'hsl(var(--text-muted))',
                fontSize: '0.75rem',
                fontWeight: 600,
                padding: '6px 12px',
                borderRadius: '20px',
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
              title="Listen to music track only"
            >
              <Music size={12} />
              <span>Music Alone</span>
            </button>

            {/* Acoustic Alone */}
            <button
              onClick={() => switchAudioMode(audioMode === 'acoustic_alone' ? 'normal' : 'acoustic_alone')}
              style={{
                background: 'none',
                border: audioMode === 'acoustic_alone' ? '1px solid hsl(var(--accent))' : '1px solid var(--border-muted)',
                backgroundColor: audioMode === 'acoustic_alone' ? 'rgba(0, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                color: audioMode === 'acoustic_alone' ? 'hsl(var(--accent))' : 'hsl(var(--text-muted))',
                fontSize: '0.75rem',
                fontWeight: 600,
                padding: '6px 12px',
                borderRadius: '20px',
                cursor: 'pointer',
                transition: 'var(--transition-fast)',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
              title="Listen to vocals track only"
            >
              <Mic size={12} />
              <span>Acoustic Alone</span>
            </button>
          </div>
        )}

        <button
          onClick={toggleMute}
          style={{
            background: 'none',
            border: 'none',
            color: 'hsl(var(--text-muted))',
            cursor: 'pointer',
            padding: '5px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'var(--transition-fast)'
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'hsl(var(--text-muted))'}
        >
          {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>

        {/* Volume Slider */}
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={setVolume}
          style={{
            width: '100px',
            height: '4px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '2px',
            appearance: 'none',
            outline: 'none',
            cursor: 'pointer'
          }}
          className="volume-slider"
        />
      </div>

      <style>{`
        .volume-slider::-webkit-slider-thumb {
          appearance: none;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #fff;
          cursor: pointer;
          box-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
          transition: transform 0.1s;
        }
        .volume-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
          background: hsl(var(--primary));
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default MusicPlayer;
