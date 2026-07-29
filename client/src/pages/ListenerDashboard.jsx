import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { Search, Heart, Music, Plus, Play, Trash, ListMusic, Headset, Disc, Home, Settings, Star } from 'lucide-react';

const ListenerDashboard = () => {
  const { user, updateProfile } = useAuth();
  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer();

  // Navigation states
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'explore' | 'playlists' | 'favorites' | 'profile'

  // Tracks and UI states
  const [tracks, setTracks] = useState([]);
  const [recentTracks, setRecentTracks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [likedTrackIds, setLikedTrackIds] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [showPlaylistDropdownMap, setShowPlaylistDropdownMap] = useState({});

  // Profile states
  const [displayName, setDisplayName] = useState(user.displayName || '');
  const [bio, setBio] = useState(user.bio || '');
  const [avatar, setAvatar] = useState(user.avatar || '');
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Fetch data
  const loadTracks = () => {
    fetch('http://localhost:5000/api/tracks')
      .then(res => res.json())
      .then(data => setTracks(data))
      .catch(err => console.error('Failed to load tracks:', err));
  };

  const loadLikes = () => {
    fetch(`http://localhost:5000/api/likes/${user.id}`)
      .then(res => res.json())
      .then(data => setLikedTrackIds(data))
      .catch(err => console.error('Failed to load likes:', err));
  };

  const loadPlaylists = () => {
    fetch(`http://localhost:5000/api/playlists/${user.id}`)
      .then(res => res.json())
      .then(data => {
        setPlaylists(data);
        if (selectedPlaylist) {
          const updated = data.find(p => p.id === selectedPlaylist.id);
          setSelectedPlaylist(updated || null);
        }
      })
      .catch(err => console.error('Failed to load playlists:', err));
  };

  const loadRecentTracks = () => {
    fetch(`http://localhost:5000/api/history/${user.id}`)
      .then(res => res.json())
      .then(data => setRecentTracks(data))
      .catch(err => console.error('Failed to load history:', err));
  };

  useEffect(() => {
    loadTracks();
    loadLikes();
    loadPlaylists();
    loadRecentTracks();
  }, [user.id, currentTrack]);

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

  const handleLikeToggle = async (trackId, e) => {
    e.stopPropagation();
    try {
      const res = await fetch('http://localhost:5000/api/likes/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user.id, trackId }),
      });
      const data = await res.json();
      if (data.success) {
        loadLikes();
      }
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;

    try {
      const res = await fetch('http://localhost:5000/api/playlists', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: newPlaylistName, userId: user.id }),
      });

      if (res.ok) {
        setNewPlaylistName('');
        loadPlaylists();
      }
    } catch (err) {
      console.error('Error creating playlist:', err);
    }
  };

  const handleAddTrackToPlaylist = async (playlistId, trackId, e) => {
    e.stopPropagation();
    try {
      const res = await fetch(`http://localhost:5000/api/playlists/${playlistId}/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ trackId }),
      });

      if (res.ok) {
        loadPlaylists();
        // Hide dropdown
        setShowPlaylistDropdownMap(prev => ({ ...prev, [trackId]: false }));
      }
    } catch (err) {
      console.error('Error adding track to playlist:', err);
    }
  };

  const handleRemoveTrackFromPlaylist = async (playlistId, trackId, e) => {
    e.stopPropagation();
    try {
      const res = await fetch(`http://localhost:5000/api/playlists/${playlistId}/remove`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ trackId }),
      });

      if (res.ok) {
        loadPlaylists();
      }
    } catch (err) {
      console.error('Error removing track from playlist:', err);
    }
  };

  const handleDeletePlaylist = async (playlistId, e) => {
    e.stopPropagation();
    try {
      const res = await fetch(`http://localhost:5000/api/playlists/${playlistId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setSelectedPlaylist(null);
        loadPlaylists();
      }
    } catch (err) {
      console.error('Error deleting playlist:', err);
    }
  };

  const togglePlaylistDropdown = (trackId, e) => {
    e.stopPropagation();
    setShowPlaylistDropdownMap(prev => ({
      ...prev,
      [trackId]: !prev[trackId]
    }));
  };

  // Filtering searches
  const filteredTracks = tracks.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.artistName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.genre.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const favoriteTracks = tracks.filter(t => likedTrackIds.includes(t.id));

  const getPlaylistTracks = (playlist) => {
    if (!playlist) return [];
    return tracks.filter(t => playlist.trackIds.includes(t.id));
  };

  return (
    <div style={{
      width: '100%',
      height: 'calc(100vh - 70px - 95px)',
      display: 'grid',
      gridTemplateColumns: '260px 1fr',
      overflow: 'hidden'
    }}>
      {/* Sidebar navigation */}
      <div className="glass-panel" style={{
        height: '100%',
        borderRight: '1px solid var(--border-muted)',
        borderLeft: 'none',
        borderTop: 'none',
        borderBottom: 'none',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(5, 5, 10, 0.4)'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <div>
            <div style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'hsl(var(--text-dim))',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '12px'
            }}>
              Discover
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                className={`role-toggle-btn ${activeTab === 'home' ? 'active' : ''}`}
                onClick={() => { setActiveTab('home'); setSelectedPlaylist(null); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  textAlign: 'left',
                  padding: '10px 14px',
                  width: '100%'
                }}
              >
                <Home size={18} />
                <span>Home</span>
              </button>

              <button
                className={`role-toggle-btn ${activeTab === 'explore' ? 'active' : ''}`}
                onClick={() => { setActiveTab('explore'); setSelectedPlaylist(null); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  textAlign: 'left',
                  padding: '10px 14px',
                  width: '100%'
                }}
              >
                <Search size={18} />
                <span>Explore Tracks</span>
              </button>

              <button
                className={`role-toggle-btn ${activeTab === 'favorites' ? 'active' : ''}`}
                onClick={() => { setActiveTab('favorites'); setSelectedPlaylist(null); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  textAlign: 'left',
                  padding: '10px 14px',
                  width: '100%'
                }}
              >
                <Heart size={18} />
                <span>Liked Songs</span>
              </button>

              <button
                className={`role-toggle-btn ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => { setActiveTab('profile'); setSelectedPlaylist(null); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  textAlign: 'left',
                  padding: '10px 14px',
                  width: '100%'
                }}
              >
                <Settings size={18} />
                <span>Profile Settings</span>
              </button>
            </div>
          </div>

          {/* Playlists section */}
          <div>
            <div style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'hsl(var(--text-dim))',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>Playlists</span>
              <ListMusic size={14} />
            </div>

            {/* Create Playlist Form */}
            <form onSubmit={handleCreatePlaylist} style={{ display: 'flex', gap: '6px', marginBottom: '16px' }}>
              <input
                type="text"
                placeholder="New Playlist Name"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                style={{
                  flex: 1,
                  padding: '6px 10px',
                  fontSize: '0.8rem',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid var(--border-muted)',
                  color: 'white'
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '6px',
                  borderRadius: '6px',
                  border: 'none',
                  background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))',
                  color: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}
              >
                <Plus size={16} />
              </button>
            </form>

            {/* Playlist list */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              maxHeight: '180px',
              overflowY: 'auto',
              paddingRight: '4px'
            }}>
              {playlists.map((playlist) => (
                <button
                  key={playlist.id}
                  onClick={() => {
                    setActiveTab('playlists');
                    setSelectedPlaylist(playlist);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    textAlign: 'left',
                    padding: '8px 12px',
                    width: '100%',
                    backgroundColor: activeTab === 'playlists' && selectedPlaylist?.id === playlist.id
                      ? 'rgba(255, 51, 153, 0.12)'
                      : 'transparent',
                    border: activeTab === 'playlists' && selectedPlaylist?.id === playlist.id
                      ? '1px solid rgba(255, 51, 153, 0.25)'
                      : '1px solid transparent',
                    borderRadius: '6px',
                    color: activeTab === 'playlists' && selectedPlaylist?.id === playlist.id
                      ? '#fff'
                      : 'hsl(var(--text-muted))',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    transition: 'var(--transition-fast)'
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: '8px' }}>
                    {playlist.name}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'hsl(var(--text-dim))' }}>
                    {playlist.trackIds?.length || 0}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Branding banner detail */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px',
          borderRadius: '8px',
          backgroundColor: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid var(--border-muted)'
        }}>
          <Headset size={16} style={{ color: 'hsl(var(--accent))' }} />
          <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-dim))', fontWeight: 500 }}>
            Streaming Locally OK
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{
        height: '100%',
        padding: '40px',
        overflowY: 'auto',
        position: 'relative'
      }}>
        {/* Background Orbs */}
        <div className="glow-orb glow-orb-primary" style={{ top: '40%', right: '10%', opacity: 0.08 }}></div>
        <div className="glow-orb glow-orb-secondary" style={{ top: '10%', left: '40%', opacity: 0.08 }}></div>

        {/* Tab 0: Home */}
        {activeTab === 'home' && (
          <div style={{ zIndex: 10, position: 'relative', display: 'flex', flexDirection: 'column', gap: '35px' }}>
            {/* Banner greeting */}
            <div className="glass-panel" style={{
              padding: '35px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(0, 255, 255, 0.08) 0%, rgba(138, 43, 226, 0.08) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
                  Welcome back, {user.displayName}!
                </h2>
                <p style={{ color: 'hsl(var(--text-muted))', fontSize: '0.95rem', maxWidth: '600px', lineHeight: 1.5 }}>
                  {user.bio || "Explore new artists, curate your perfect playlists, and stream high fidelity audio direct from the Sing Sphere library."}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                <div style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(0, 255, 255, 0.05)',
                  border: '1px solid rgba(0, 255, 255, 0.2)',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <Headset size={24} style={{ color: 'hsl(var(--accent))', animation: 'bounce 2s infinite alternate' }} />
                </div>
              </div>
            </div>

            {/* Recently Played */}
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Disc size={18} style={{ color: 'hsl(var(--accent))' }} /> Recently Played
              </h3>
              {recentTracks.length === 0 ? (
                <div className="glass-panel" style={{
                  padding: '24px',
                  borderRadius: '12px',
                  color: 'hsl(var(--text-dim))',
                  fontSize: '0.9rem',
                  textAlign: 'center',
                  backgroundColor: 'rgba(255,255,255,0.01)'
                }}>
                  You haven't played any tracks yet. Explore and play a song to build your history!
                </div>
              ) : (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                  gap: '20px'
                }}>
                  {recentTracks.map(track => (
                    <div
                      key={track.id}
                      onClick={() => playTrack(track, recentTracks)}
                      className="glass-panel glass-panel-hover"
                      style={{
                        padding: '16px',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        transition: 'var(--transition-normal)'
                      }}
                    >
                      <img
                        src={track.coverUrl}
                        alt={track.title}
                        style={{
                          width: '100%',
                          aspectRatio: '1',
                          objectFit: 'cover',
                          borderRadius: '8px',
                          marginBottom: '12px',
                          border: '1px solid rgba(255,255,255,0.05)'
                        }}
                      />
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                        {track.title}
                      </h4>
                      <p style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', marginTop: '2px' }}>
                        {track.artistName}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recommended for You */}
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Star size={18} style={{ color: 'hsl(var(--primary))' }} /> Recommended for You
              </h3>
              {(() => {
                const likedGenres = Array.from(new Set(
                  tracks.filter(t => likedTrackIds.includes(t.id)).map(t => t.genre)
                ));
                let recommended = tracks.filter(t => likedGenres.includes(t.genre) && !likedTrackIds.includes(t.id));
                if (recommended.length < 5) {
                  const fallback = tracks.filter(t => !likedTrackIds.includes(t.id) && !recommended.some(rt => rt.id === t.id));
                  recommended = [...recommended, ...fallback].slice(0, 5);
                } else {
                  recommended = recommended.slice(0, 5);
                }

                if (recommended.length === 0) {
                  return (
                    <div style={{ textAlign: 'center', padding: '20px', color: 'hsl(var(--text-dim))' }}>
                      No recommendations available. Try uploading or exploring more tracks.
                    </div>
                  );
                }

                return (
                  <TrackTable
                    tracks={recommended}
                    likedTrackIds={likedTrackIds}
                    playlists={playlists}
                    currentTrack={currentTrack}
                    isPlaying={isPlaying}
                    togglePlay={togglePlay}
                    onPlay={playTrack}
                    onLikeToggle={handleLikeToggle}
                    onAddToPlaylist={handleAddTrackToPlaylist}
                    togglePlaylistDropdown={togglePlaylistDropdown}
                    showPlaylistDropdownMap={showPlaylistDropdownMap}
                  />
                );
              })()}
            </div>
          </div>
        )}

        {/* Tab 1: Explore */}
        {activeTab === 'explore' && (
          <div style={{ zIndex: 10, position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginBottom: '4px' }}>Explore Tracks</h2>
                <p style={{ color: 'hsl(var(--text-muted))', fontSize: '0.9rem' }}>Discover and stream music uploaded to the Sing Sphere.</p>
              </div>

              {/* Search bar */}
              <div style={{ position: 'relative', width: '300px' }}>
                <Search size={18} style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'hsl(var(--text-dim))'
                }} />
                <input
                  type="text"
                  placeholder="Search title, artist, genre..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: '38px', borderRadius: '20px' }}
                />
              </div>
            </div>

            {/* List */}
            {filteredTracks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'hsl(var(--text-dim))' }}>
                No tracks found matching your query.
              </div>
            ) : (
              <TrackTable
                tracks={filteredTracks}
                likedTrackIds={likedTrackIds}
                playlists={playlists}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                togglePlay={togglePlay}
                onPlay={playTrack}
                onLikeToggle={handleLikeToggle}
                onAddToPlaylist={handleAddTrackToPlaylist}
                togglePlaylistDropdown={togglePlaylistDropdown}
                showPlaylistDropdownMap={showPlaylistDropdownMap}
              />
            )}
          </div>
        )}

        {/* Tab 2: Favorites */}
        {activeTab === 'favorites' && (
          <div style={{ zIndex: 10, position: 'relative' }}>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginBottom: '4px' }}>Liked Songs</h2>
              <p style={{ color: 'hsl(var(--text-muted))', fontSize: '0.9rem' }}>Your personal collection of favorited tracks.</p>
            </div>

            {favoriteTracks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'hsl(var(--text-dim))' }}>
                <Heart size={32} style={{ color: 'hsl(var(--text-dim))', opacity: 0.4, marginBottom: '10px' }} />
                <div>No liked songs yet.</div>
                <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>Click the heart icon on any song to add it here!</div>
              </div>
            ) : (
              <TrackTable
                tracks={favoriteTracks}
                likedTrackIds={likedTrackIds}
                playlists={playlists}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                togglePlay={togglePlay}
                onPlay={playTrack}
                onLikeToggle={handleLikeToggle}
                onAddToPlaylist={handleAddTrackToPlaylist}
                togglePlaylistDropdown={togglePlaylistDropdown}
                showPlaylistDropdownMap={showPlaylistDropdownMap}
              />
            )}
          </div>
        )}

        {/* Tab 3: Playlists Details */}
        {activeTab === 'playlists' && (
          <div style={{ zIndex: 10, position: 'relative' }}>
            {selectedPlaylist ? (
              <div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                  marginBottom: '30px',
                  paddingBottom: '20px',
                  borderBottom: '1px solid var(--border-muted)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{
                      width: '80px',
                      height: '80px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, hsl(var(--primary) / 0.3), hsl(var(--secondary) / 0.3))',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      border: '1px solid var(--border-muted)',
                      boxShadow: 'var(--shadow-glass)'
                    }}>
                      <ListMusic size={36} style={{ color: 'hsl(var(--primary))' }} />
                    </div>
                    <div>
                      <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '4px' }}>
                        {selectedPlaylist.name}
                      </h2>
                      <p style={{ color: 'hsl(var(--text-muted))', fontSize: '0.85rem' }}>
                        Curated playlist • {selectedPlaylist.trackIds?.length || 0} tracks
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={(e) => handleDeletePlaylist(selectedPlaylist.id, e)}
                    style={{
                      background: 'none',
                      border: '1px solid rgba(250, 60, 90, 0.2)',
                      padding: '8px 14px',
                      borderRadius: '6px',
                      color: 'hsl(var(--error))',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'var(--transition-fast)',
                      backgroundColor: 'rgba(250, 60, 90, 0.05)'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(250, 60, 90, 0.15)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(250, 60, 90, 0.05)'}
                  >
                    <Trash size={15} />
                    <span>Delete Playlist</span>
                  </button>
                </div>

                {getPlaylistTracks(selectedPlaylist).length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '60px 20px', color: 'hsl(var(--text-dim))' }}>
                    No tracks in this playlist yet. Go to 'Explore' to add some!
                  </div>
                ) : (
                  <TrackTable
                    tracks={getPlaylistTracks(selectedPlaylist)}
                    likedTrackIds={likedTrackIds}
                    playlists={playlists}
                    currentTrack={currentTrack}
                    isPlaying={isPlaying}
                    togglePlay={togglePlay}
                    onPlay={playTrack}
                    onLikeToggle={handleLikeToggle}
                    onAddToPlaylist={handleAddTrackToPlaylist}
                    onRemoveFromPlaylist={(trackId, e) => handleRemoveTrackFromPlaylist(selectedPlaylist.id, trackId, e)}
                    playlistMode={true}
                    togglePlaylistDropdown={togglePlaylistDropdown}
                    showPlaylistDropdownMap={showPlaylistDropdownMap}
                  />
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '80px 20px', color: 'hsl(var(--text-dim))' }}>
                <ListMusic size={42} style={{ color: 'hsl(var(--text-dim))', opacity: 0.3, marginBottom: '12px' }} />
                <h3>Select or Create a Playlist</h3>
                <p style={{ fontSize: '0.85rem', marginTop: '6px' }}>Use the left sidebar to access your customized playlists.</p>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Profile */}
        {activeTab === 'profile' && (
          <div className="glass-panel" style={{
            padding: '40px',
            borderRadius: '16px',
            maxWidth: '600px',
            margin: '0 auto',
            zIndex: 10,
            position: 'relative'
          }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px', color: '#fff' }}>
              <Settings size={22} style={{ color: 'hsl(var(--accent))' }} /> Profile Settings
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
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'; }}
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
                    placeholder="Tell other listeners about yourself..."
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
                    gap: '8px',
                    background: 'linear-gradient(135deg, hsl(var(--accent)), hsl(var(--secondary)))',
                    boxShadow: '0 4px 15px rgba(0, 255, 255, 0.2)'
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
    </div>
  );
};

// Internal reusable Track Table component
const TrackTable = ({
  tracks,
  likedTrackIds,
  playlists,
  currentTrack,
  isPlaying,
  togglePlay,
  onPlay,
  onLikeToggle,
  onAddToPlaylist,
  onRemoveFromPlaylist,
  playlistMode = false,
  togglePlaylistDropdown,
  showPlaylistDropdownMap
}) => {
  return (
    <div className="glass-panel" style={{
      borderRadius: '12px',
      overflow: 'hidden',
      border: '1px solid var(--border-muted)',
      backgroundColor: 'rgba(255, 255, 255, 0.01)'
    }}>
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        textAlign: 'left',
        fontSize: '0.9rem'
      }}>
        <thead>
          <tr style={{
            borderBottom: '1px solid var(--border-muted)',
            color: 'hsl(var(--text-dim))',
            fontWeight: 600,
            fontSize: '0.8rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            <th style={{ padding: '16px 20px', width: '50px' }}>#</th>
            <th style={{ padding: '16px 20px' }}>Title</th>
            <th style={{ padding: '16px 20px' }}>Genre</th>
            <th style={{ padding: '16px 20px', width: '120px', textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tracks.map((track, index) => {
            const isCurrent = currentTrack?.id === track.id;
            const isLiked = likedTrackIds.includes(track.id);

            return (
              <tr
                key={track.id}
                onClick={() => onPlay(track, tracks)}
                className="track-row"
                style={{
                  borderBottom: '1px solid rgba(255, 255, 255, 0.02)',
                  cursor: 'pointer',
                  backgroundColor: isCurrent ? 'rgba(255, 51, 153, 0.03)' : 'transparent',
                  transition: 'var(--transition-fast)'
                }}
              >
                {/* Index / Playing indicator */}
                <td style={{ padding: '14px 20px', color: isCurrent ? 'hsl(var(--primary))' : 'hsl(var(--text-dim))' }}>
                  {isCurrent && isPlaying ? (
                    <div className="mini-wave">
                      <div className="mini-wave-bar"></div>
                      <div className="mini-wave-bar"></div>
                      <div className="mini-wave-bar"></div>
                    </div>
                  ) : (
                    index + 1
                  )}
                </td>

                {/* Cover & Title */}
                <td style={{ padding: '14px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img
                      src={track.coverUrl}
                      alt={track.title}
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '4px',
                        objectFit: 'cover'
                      }}
                    />
                    <div>
                      <div style={{
                        fontWeight: 600,
                        color: isCurrent ? 'hsl(var(--primary))' : '#fff',
                        fontSize: '0.9rem'
                      }}>
                        {track.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>
                        {track.artistName}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Genre */}
                <td style={{ padding: '14px 20px', color: 'hsl(var(--text-muted))', fontSize: '0.85rem' }}>
                  {track.genre}
                </td>

                {/* Actions */}
                <td style={{ padding: '14px 20px' }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', position: 'relative' }}>
                    
                    {/* Add/Remove Playlist */}
                    {playlistMode ? (
                      <button
                        onClick={(e) => onRemoveFromPlaylist(track.id, e)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'hsl(var(--text-dim))',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          padding: '4px'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(var(--error))'}
                        onMouseLeave={(e) => e.currentTarget.style.color = 'hsl(var(--text-dim))'}
                        title="Remove from playlist"
                      >
                        <Trash size={16} />
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={(e) => togglePlaylistDropdown(track.id, e)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'hsl(var(--text-dim))',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '4px'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
                          onMouseLeave={(e) => e.currentTarget.style.color = 'hsl(var(--text-dim))'}
                          title="Add to Playlist"
                        >
                          <Plus size={18} />
                        </button>

                        {/* Playlist Selection Dropdown */}
                        {showPlaylistDropdownMap[track.id] && (
                          <div className="glass-panel" style={{
                            position: 'absolute',
                            right: '40px',
                            bottom: '10px',
                            width: '180px',
                            borderRadius: '8px',
                            padding: '6px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px',
                            zIndex: 80,
                            boxShadow: 'var(--shadow-glass)'
                          }}>
                            <div style={{
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              color: 'hsl(var(--text-dim))',
                              padding: '4px 8px',
                              borderBottom: '1px solid var(--border-muted)'
                            }}>
                              ADD TO PLAYLIST
                            </div>
                            {playlists.length === 0 ? (
                              <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-dim))', padding: '6px 8px' }}>
                                Create a playlist first!
                              </div>
                            ) : (
                              playlists.map(p => (
                                <button
                                  key={p.id}
                                  onClick={(e) => onAddToPlaylist(p.id, track.id, e)}
                                  className="playlist-item-btn"
                                  style={{
                                    textAlign: 'left',
                                    border: 'none',
                                    background: 'transparent',
                                    color: 'white',
                                    fontSize: '0.8rem',
                                    padding: '6px 8px',
                                    cursor: 'pointer',
                                    borderRadius: '4px',
                                    width: '100%',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                  }}
                                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 51, 153, 0.15)'}
                                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                  {p.name}
                                </button>
                              ))
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {/* Like / Unlike */}
                    <button
                      onClick={(e) => onLikeToggle(track.id, e)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: isLiked ? 'hsl(var(--primary))' : 'hsl(var(--text-dim))',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '4px'
                      }}
                      onMouseEnter={(e) => { if (!isLiked) e.currentTarget.style.color = 'hsl(var(--text-muted))'; }}
                      onMouseLeave={(e) => { if (!isLiked) e.currentTarget.style.color = 'hsl(var(--text-dim))'; }}
                    >
                      <Heart size={16} fill={isLiked ? 'hsl(var(--primary))' : 'none'} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <style>{`
        .track-row:hover {
          background-color: rgba(255, 255, 255, 0.02) !important;
        }
        
        /* Mini wave animation inside table row */
        .mini-wave {
          display: flex;
          align-items: flex-end;
          gap: 2px;
          height: 12px;
          width: 15px;
        }
        
        .mini-wave-bar {
          width: 2px;
          height: 100%;
          background-color: hsl(var(--primary));
          animation: mini-bounce 0.8s ease-in-out infinite alternate;
        }
        .mini-wave-bar:nth-child(2) { animation-delay: 0.2s; }
        .mini-wave-bar:nth-child(3) { animation-delay: 0.4s; }
        
        @keyframes mini-bounce {
          0% { height: 20%; }
          100% { height: 100%; }
        }
      `}</style>
    </div>
  );
};

export default ListenerDashboard;
