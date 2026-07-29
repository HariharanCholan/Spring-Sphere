import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { Upload, Star, Play, Headset, Disc, Music, Eye, BarChart2, Settings } from 'lucide-react';

const ArtistDashboard = () => {
  const { user, updateProfile } = useAuth();
  const { playTrack } = usePlayer();
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'profile'
  const [tracks, setTracks] = useState([]);
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('Indie Acoustic');
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState({ type: '', text: '' });

  // Profile states
  const [displayName, setDisplayName] = useState(user.displayName || '');
  const [bio, setBio] = useState(user.bio || '');
  const [avatar, setAvatar] = useState(user.avatar || '');
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const audioInputRef = useRef(null);
  const coverInputRef = useRef(null);

  // Load artist tracks
  const loadTracks = () => {
    fetch('http://localhost:5000/api/tracks')
      .then(res => res.json())
      .then(data => {
        // Filter tracks for this artist
        const artistTracks = data.filter(t => t.artistId === user.id);
        setTracks(artistTracks);
      })
      .catch(err => console.error('Failed to load tracks:', err));
  };

  useEffect(() => {
    loadTracks();
  }, [user.id]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMessage({ type: '', text: '' });
    setIsSavingProfile(true);

    if (!displayName.trim()) {
      setProfileMessage({ type: 'error', text: 'Display Name is required.' });
      setIsSavingProfile(false);
      return;
    }

    try {
      const result = await updateProfile(displayName, bio, avatar);
      if (result.success) {
        setProfileMessage({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        throw new Error(result.error || 'Failed to update profile');
      }
    } catch (err) {
      setProfileMessage({ type: 'error', text: err.message });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleAudioChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setAudioFile(e.target.files[0]);
    }
  };

  const handleCoverChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setCoverFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setUploadMessage({ type: '', text: '' });

    if (!title || !audioFile) {
      setUploadMessage({ type: 'error', text: 'Track Title and Audio File are required.' });
      return;
    }

    setIsUploading(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('genre', genre);
    formData.append('artistId', user.id);
    formData.append('artistName', user.displayName);
    formData.append('audio', audioFile);
    if (coverFile) {
      formData.append('cover', coverFile);
    }

    try {
      const res = await fetch('http://localhost:5000/api/tracks', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload track');
      }

      setUploadMessage({ type: 'success', text: `"${title}" has been successfully uploaded to Sing Sphere!` });
      setTitle('');
      setAudioFile(null);
      setCoverFile(null);
      if (audioInputRef.current) audioInputRef.current.value = '';
      if (coverInputRef.current) coverInputRef.current.value = '';
      
      // Reload tracks
      loadTracks();
    } catch (err) {
      setUploadMessage({ type: 'error', text: err.message });
    } finally {
      setIsUploading(false);
    }
  };

  // Compute metrics
  const totalPlays = tracks.reduce((sum, track) => sum + (track.playCount || 0), 0);
  const totalDurationMin = Math.round(tracks.reduce((sum, track) => sum + (track.duration || 0), 0) / 60);

  return (
    <div style={{
      width: '100%',
      height: 'calc(100vh - 70px - 95px)', // subtract navbar and player heights
      padding: '40px',
      overflowY: 'auto',
      position: 'relative'
    }}>
      {/* Background Orbs */}
      <div className="glow-orb glow-orb-primary" style={{ top: '30%', left: '10%', opacity: 0.1 }}></div>
      <div className="glow-orb glow-orb-secondary" style={{ bottom: '20%', right: '10%', opacity: 0.1 }}></div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', zIndex: 10, position: 'relative' }}>
        {/* Banner header */}
        <div className="glass-panel" style={{
          padding: '30px',
          borderRadius: '16px',
          marginBottom: '30px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'linear-gradient(135deg, rgba(255, 51, 153, 0.08) 0%, rgba(138, 43, 226, 0.08) 100%)'
        }}>
          <div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '6px', color: '#fff' }}>
              Welcome back, {user.displayName}!
            </h2>
            <p style={{ color: 'hsl(var(--text-muted))', fontSize: '0.95rem' }}>
              {user.bio || 'Manage your releases, upload new audio files, and track your listener engagement.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{
              width: '50px',
              height: '50px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--border-muted)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
            }}>
              <Disc size={24} style={{ color: 'hsl(var(--primary))', animation: 'spin 6s linear infinite' }} />
            </div>
          </div>
        </div>

        {/* Tab Controls */}
        <div style={{ display: 'flex', gap: '15px', marginBottom: '24px', borderBottom: '1px solid var(--border-muted)', paddingBottom: '12px' }}>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`role-toggle-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            style={{
              padding: '8px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.9rem',
              fontWeight: 600,
              backgroundColor: activeTab === 'dashboard' ? 'rgba(255, 51, 153, 0.1)' : 'transparent',
              border: '1px solid transparent'
            }}
          >
            <Music size={16} />
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`role-toggle-btn ${activeTab === 'profile' ? 'active' : ''}`}
            style={{
              padding: '8px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.9rem',
              fontWeight: 600,
              backgroundColor: activeTab === 'profile' ? 'rgba(255, 51, 153, 0.1)' : 'transparent',
              border: '1px solid transparent'
            }}
          >
            <Settings size={16} />
            <span>Profile Settings</span>
          </button>
        </div>

        {activeTab === 'dashboard' && (
          <>
            {/* Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '20px',
          marginBottom: '40px'
        }}>
          {/* Stat 1 */}
          <div className="glass-panel glass-panel-hover" style={{
            padding: '24px',
            borderRadius: '12px',
            transition: 'var(--transition-normal)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '0.9rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Total Streams</span>
              <Play size={20} style={{ color: 'hsl(var(--accent))' }} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>{totalPlays}</div>
            <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-dim))', marginTop: '4px' }}>Plays across all uploaded tracks</div>
          </div>

          {/* Stat 2 */}
          <div className="glass-panel glass-panel-hover" style={{
            padding: '24px',
            borderRadius: '12px',
            transition: 'var(--transition-normal)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '0.9rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Uploaded Tracks</span>
              <Music size={20} style={{ color: 'hsl(var(--primary))' }} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>{tracks.length}</div>
            <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-dim))', marginTop: '4px' }}>Published tracks in the library</div>
          </div>

          {/* Stat 3 */}
          <div className="glass-panel glass-panel-hover" style={{
            padding: '24px',
            borderRadius: '12px',
            transition: 'var(--transition-normal)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '0.9rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Total Duration</span>
              <BarChart2 size={20} style={{ color: 'hsl(var(--secondary))' }} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>{totalDurationMin} min</div>
            <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-dim))', marginTop: '4px' }}>Combined audio length published</div>
          </div>
        </div>

        {/* Action Panel Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 1.8fr',
          gap: '30px',
          alignItems: 'start'
        }}>
          {/* Left: Upload Form */}
          <div className="glass-panel" style={{
            padding: '30px',
            borderRadius: '16px'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Upload size={18} style={{ color: 'hsl(var(--primary))' }} /> Upload New Track
            </h3>

            {uploadMessage.text && (
              <div style={{
                backgroundColor: uploadMessage.type === 'success' ? 'rgba(46, 213, 115, 0.1)' : 'rgba(255, 51, 153, 0.1)',
                border: `1px solid ${uploadMessage.type === 'success' ? 'hsl(var(--success))' : 'hsl(var(--error))'}`,
                borderRadius: '8px',
                padding: '12px',
                color: uploadMessage.type === 'success' ? 'hsl(var(--success))' : 'hsl(var(--error))',
                fontSize: '0.85rem',
                marginBottom: '20px',
                fontWeight: 500
              }}>
                {uploadMessage.text}
              </div>
            )}

            <form onSubmit={handleUploadSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Title */}
                <div>
                  <label className="form-label">Track Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter track title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                {/* Genre */}
                <div>
                  <label className="form-label">Genre</label>
                  <select
                    className="form-input"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    style={{ backgroundColor: 'rgba(20, 20, 30, 0.8)' }}
                  >
                    <option value="Indie Acoustic">Indie Acoustic</option>
                    <option value="Pop / Folk">Pop / Folk</option>
                    <option value="Electro Synth">Electro Synth</option>
                    <option value="Chill HipHop">Chill HipHop</option>
                    <option value="Ambient Soundscape">Ambient Soundscape</option>
                    <option value="Cinematic Rock">Cinematic Rock</option>
                  </select>
                </div>

                {/* Audio File */}
                <div>
                  <label className="form-label">Audio File * (MP3, FLAC, WAV, M4A)</label>
                  <input
                    type="file"
                    accept="audio/*"
                    ref={audioInputRef}
                    onChange={handleAudioChange}
                    style={{ display: 'none' }}
                  />
                  <div
                    onClick={() => audioInputRef.current.click()}
                    style={{
                      border: '1px dashed var(--border-muted)',
                      borderRadius: '8px',
                      padding: '16px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      backgroundColor: 'rgba(255, 255, 255, 0.02)',
                      transition: 'var(--transition-fast)'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'hsl(var(--primary))'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-muted)'; }}
                  >
                    <Upload size={20} style={{ color: 'hsl(var(--text-muted))', marginBottom: '8px' }} />
                    <div style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 500 }}>
                      {audioFile ? audioFile.name : 'Select Audio File'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-dim))', marginTop: '2px' }}>
                      {audioFile ? `${(audioFile.size / (1024 * 1024)).toFixed(2)} MB` : 'Drag & drop or browse'}
                    </div>
                  </div>
                </div>

                {/* Cover Art File */}
                <div>
                  <label className="form-label">Cover Art (Optional - JPG, PNG)</label>
                  <input
                    type="file"
                    accept="image/*"
                    ref={coverInputRef}
                    onChange={handleCoverChange}
                    style={{ display: 'none' }}
                  />
                  <div
                    onClick={() => coverInputRef.current.click()}
                    style={{
                      border: '1px dashed var(--border-muted)',
                      borderRadius: '8px',
                      padding: '16px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      backgroundColor: 'rgba(255, 255, 255, 0.02)',
                      transition: 'var(--transition-fast)'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'hsl(var(--primary))'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-muted)'; }}
                  >
                    <Upload size={20} style={{ color: 'hsl(var(--text-muted))', marginBottom: '8px' }} />
                    <div style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 500 }}>
                      {coverFile ? coverFile.name : 'Select Cover Art Image'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-dim))', marginTop: '2px' }}>
                      {coverFile ? `${(coverFile.size / (1024 * 1024)).toFixed(2)} MB` : 'Leave blank for default artwork'}
                    </div>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isUploading}
                  className="glow-btn-primary"
                  style={{
                    padding: '14px',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    marginTop: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  {isUploading ? (
                    <div style={{
                      width: '20px',
                      height: '20px',
                      border: '2px solid white',
                      borderTopColor: 'transparent',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite'
                    }}></div>
                  ) : (
                    <>Publish Track</>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Right: Uploaded Tracks Library */}
          <div className="glass-panel" style={{
            padding: '30px',
            borderRadius: '16px'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Music size={18} style={{ color: 'hsl(var(--accent))' }} /> Your Discography
            </h3>

            {tracks.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '40px 20px',
                color: 'hsl(var(--text-dim))',
                fontSize: '0.95rem'
              }}>
                <Disc size={36} style={{ color: 'hsl(var(--text-dim))', marginBottom: '12px', opacity: 0.5 }} />
                <div>You haven't uploaded any tracks yet.</div>
                <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>Use the upload panel to share your first song!</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {tracks.map((track) => (
                  <div
                    key={track.id}
                    className="glass-panel-hover"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderRadius: '10px',
                      border: '1px solid var(--border-muted)',
                      backgroundColor: 'rgba(255, 255, 255, 0.01)',
                      transition: 'var(--transition-fast)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden' }}>
                      <img
                        src={track.coverUrl}
                        alt={track.title}
                        style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '4px',
                          objectFit: 'cover',
                          border: '1px solid rgba(255,255,255,0.05)'
                        }}
                      />
                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#fff', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                          {track.title}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>
                          {track.genre} • {new Date(track.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                      {/* Play count */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'hsl(var(--text-muted))', fontSize: '0.85rem' }}>
                        <Eye size={14} />
                        <span>{track.playCount || 0}</span>
                      </div>

                      {/* Play Button to Test */}
                      <button
                        onClick={() => playTrack(track, tracks)}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          backgroundColor: 'rgba(255, 255, 255, 0.04)',
                          border: '1px solid var(--border-muted)',
                          color: '#fff',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'var(--transition-fast)'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'hsl(var(--primary))';
                          e.currentTarget.style.borderColor = 'hsl(var(--primary))';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.04)';
                          e.currentTarget.style.borderColor = 'var(--border-muted)';
                        }}
                      >
                        <Play size={14} fill="currentColor" style={{ marginLeft: '1px' }} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
          </>
        )}

        {activeTab === 'profile' && (
          <div className="glass-panel" style={{
            padding: '40px',
            borderRadius: '16px',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px', color: '#fff' }}>
              <Settings size={22} style={{ color: 'hsl(var(--primary))' }} /> Profile Settings
            </h3>

            {profileMessage.text && (
              <div style={{
                backgroundColor: profileMessage.type === 'success' ? 'rgba(46, 213, 115, 0.1)' : 'rgba(255, 51, 153, 0.1)',
                border: `1px solid ${profileMessage.type === 'success' ? 'hsl(var(--success))' : 'hsl(var(--error))'}`,
                borderRadius: '8px',
                padding: '12px 16px',
                color: profileMessage.type === 'success' ? 'hsl(var(--success))' : 'hsl(var(--error))',
                fontSize: '0.9rem',
                marginBottom: '24px',
                fontWeight: 500
              }}>
                {profileMessage.text}
              </div>
            )}

            <form onSubmit={handleProfileSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Display Name */}
                <div>
                  <label className="form-label">Display Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter your public name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    required
                  />
                </div>

                {/* Avatar URL */}
                <div>
                  <label className="form-label">Avatar URL</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter image URL"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                  />
                  {avatar && (
                    <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>Preview:</span>
                      <img
                        src={avatar}
                        alt="Avatar Preview"
                        style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-muted)' }}
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150'; }}
                      />
                    </div>
                  )}
                </div>

                {/* Biography */}
                <div>
                  <label className="form-label">Biography</label>
                  <textarea
                    className="form-input"
                    rows={4}
                    placeholder="Tell your listeners about yourself..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    style={{ resize: 'vertical', minHeight: '100px', backgroundColor: 'rgba(20, 20, 30, 0.4)' }}
                  />
                </div>

                {/* Save Button */}
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="glow-btn-primary"
                  style={{
                    padding: '14px',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    marginTop: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  {isSavingProfile ? (
                    <div style={{
                      width: '20px',
                      height: '20px',
                      border: '2px solid white',
                      borderTopColor: 'transparent',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite'
                    }}></div>
                  ) : (
                    <>Save Changes</>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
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

export default ArtistDashboard;
