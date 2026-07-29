import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PlayerProvider } from './context/PlayerContext';
import LoadingScreen from './components/LoadingScreen';
import Navbar from './components/Navbar';
import MusicPlayer from './components/MusicPlayer';
import Login from './pages/Login';
import ArtistDashboard from './pages/ArtistDashboard';
import ListenerDashboard from './pages/ListenerDashboard';
import './App.css';

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: 'hsl(var(--bg-base))',
      overflow: 'hidden'
    }}>
      {/* Top Navbar */}
      <Navbar />

      {/* Main dashboard content panel */}
      <main style={{
        flex: 1,
        width: '100%',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {user.role === 'artist' ? (
          <ArtistDashboard />
        ) : (
          <ListenerDashboard />
        )}
      </main>

      {/* Bottom Music Player (persistent across all dashboards) */}
      <MusicPlayer />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <AppContent />
      </PlayerProvider>
    </AuthProvider>
  );
}

export default App;
