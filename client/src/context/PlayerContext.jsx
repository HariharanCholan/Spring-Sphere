import React, { createContext, useState, useEffect, useRef, useContext } from 'react';
import { useAuth } from './AuthContext';

const PlayerContext = createContext(null);

export const PlayerProvider = ({ children }) => {
  const { user } = useAuth();
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioMode, setAudioMode] = useState('normal'); // 'normal' | 'music_alone' | 'acoustic_alone'

  const audioRef = useRef(null);
  const playIncrementedRef = useRef(new Set()); // Keep track of played track IDs in current session

  // Initialize Audio
  useEffect(() => {
    audioRef.current = new Audio();
    
    const audio = audioRef.current;

    const handleTimeUpdate = () => {
      setProgress(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration || 0);
    };

    const handleEnded = () => {
      handleNext();
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  // Update volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Handle source changes when currentTrack changes
  useEffect(() => {
    if (!audioRef.current || !currentTrack) return;

    const audio = audioRef.current;
    
    // Reset audio mode to normal when loading a new track
    setAudioMode('normal');
    
    // Set source to express stream endpoint
    audio.src = `http://localhost:5000/api/tracks/stream/${currentTrack.id}`;
    audio.load();

    setProgress(0);
    setDuration(0);

    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error("Audio playback interrupted or failed:", error);
          setIsPlaying(false);
        });
      }
    }

    // Increment play count on backend once per track
    if (!playIncrementedRef.current.has(currentTrack.id)) {
      playIncrementedRef.current.add(currentTrack.id);
      fetch(`http://localhost:5000/api/tracks/${currentTrack.id}/play`, { method: 'POST' })
        .catch(err => console.error('Error reporting play count:', err));
    }

    // Record play history for the logged in user
    if (user) {
      fetch('http://localhost:5000/api/history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user.id, trackId: currentTrack.id }),
      }).catch(err => console.error('Error recording play history:', err));
    }
  }, [currentTrack, user]);

  // Handle play/pause toggle
  const togglePlay = () => {
    if (!currentTrack || !audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          setIsPlaying(true);
        }).catch(err => {
          console.error("Failed to start playback:", err);
          setIsPlaying(false);
        });
      }
    }
  };

  const playTrack = (track, newQueue = []) => {
    if (newQueue.length > 0) {
      setQueue(newQueue);
      const idx = newQueue.findIndex(t => t.id === track.id);
      setCurrentIndex(idx >= 0 ? idx : 0);
    } else {
      // If no new queue, verify if track is in existing queue. If not, append.
      const idx = queue.findIndex(t => t.id === track.id);
      if (idx >= 0) {
        setCurrentIndex(idx);
      } else {
        const updatedQueue = [...queue, track];
        setQueue(updatedQueue);
        setCurrentIndex(updatedQueue.length - 1);
      }
    }
    
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const handleNext = () => {
    if (queue.length === 0 || currentIndex === -1) return;
    const nextIdx = (currentIndex + 1) % queue.length;
    setCurrentIndex(nextIdx);
    setCurrentTrack(queue[nextIdx]);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    if (queue.length === 0 || currentIndex === -1) return;
    let prevIdx = currentIndex - 1;
    if (prevIdx < 0) prevIdx = queue.length - 1;
    setCurrentIndex(prevIdx);
    setCurrentTrack(queue[prevIdx]);
    setIsPlaying(true);
  };

  const seekTo = (seconds) => {
    if (audioRef.current) {
      audioRef.current.currentTime = seconds;
      setProgress(seconds);
    }
  };

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (isMuted && val > 0) {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const switchAudioMode = (mode) => {
    if (!currentTrack || !audioRef.current) return;

    const prevTime = audioRef.current.currentTime;
    const wasPlaying = isPlaying;

    let newSrc = `http://localhost:5000/api/tracks/stream/${currentTrack.id}`;
    if (mode === 'music_alone' && currentTrack.instrumentalUrl) {
      newSrc = currentTrack.instrumentalUrl;
    } else if (mode === 'acoustic_alone' && currentTrack.vocalsUrl) {
      newSrc = currentTrack.vocalsUrl;
    }

    audioRef.current.src = newSrc;
    audioRef.current.load();
    
    const handleMetadata = () => {
      audioRef.current.currentTime = prevTime;
      setProgress(prevTime);
      if (wasPlaying) {
        audioRef.current.play().catch(err => console.error("Error playing swapped track:", err));
      }
      audioRef.current.removeEventListener('loadedmetadata', handleMetadata);
    };

    audioRef.current.addEventListener('loadedmetadata', handleMetadata);
    setAudioMode(mode);
  };

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        queue,
        currentIndex,
        volume,
        isMuted,
        progress,
        duration,
        audioMode,
        playTrack,
        togglePlay,
        nextTrack: handleNext,
        prevTrack: handlePrev,
        seekTo,
        setVolume: handleVolumeChange,
        toggleMute,
        switchAudioMode
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => useContext(PlayerContext);
