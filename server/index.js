import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import fsPromises from 'fs/promises';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import { readDb, writeDb, hashPassword } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Set up directories
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const AUDIO_DIR = path.resolve(__dirname, '../Audio');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Configure Multer for audio & cover art uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'audio') {
      const allowedExts = ['.mp3', '.flac', '.wav', '.m4a', '.ogg'];
      const ext = path.extname(file.originalname).toLowerCase();
      if (allowedExts.includes(ext)) {
        cb(null, true);
      } else {
        cb(new Error('Only audio files are allowed!'));
      }
    } else if (file.fieldname === 'cover') {
      const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
      const ext = path.extname(file.originalname).toLowerCase();
      if (allowedExts.includes(ext)) {
        cb(null, true);
      } else {
        cb(new Error('Only image files are allowed!'));
      }
    } else {
      cb(null, true);
    }
  }
});

// Serve uploaded static files
app.use('/uploads', express.static(UPLOADS_DIR));

// --- Auth Routes ---

app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password, displayName, role } = req.body;
    if (!username || !password || !displayName || !role) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const db = await readDb();
    const existing = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (existing) {
      return res.status(400).json({ error: 'Username is already taken.' });
    }

    const newUser = {
      id: 'user_' + Date.now(),
      username: username,
      passwordHash: hashPassword(password),
      displayName: displayName,
      role: role, // 'artist' or 'listener'
      avatar: role === 'artist' 
        ? 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150'
        : 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      bio: role === 'artist' ? 'New Sing Sphere Artist' : 'Music listener'
    };

    db.users.push(newUser);
    await writeDb(db);

    const { passwordHash, ...userResponse } = newUser;
    res.status(201).json(userResponse);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const db = await readDb();
    const user = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (!user || user.passwordHash !== hashPassword(password)) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const { passwordHash, ...userResponse } = user;
    res.json(userResponse);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Tracks Routes ---

// Get all tracks
app.get('/api/tracks', async (req, res) => {
  try {
    const db = await readDb();
    res.json(db.tracks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Upload track (Artist only)
app.post('/api/tracks', upload.fields([{ name: 'audio', maxCount: 1 }, { name: 'cover', maxCount: 1 }]), async (req, res) => {
  try {
    const { title, genre, artistId, artistName } = req.body;
    if (!title || !genre || !artistId || !artistName) {
      return res.status(400).json({ error: 'Missing track metadata fields.' });
    }

    if (!req.files || !req.files['audio']) {
      return res.status(400).json({ error: 'Audio file is required.' });
    }

    const audioFile = req.files['audio'][0];
    const coverFile = req.files['cover'] ? req.files['cover'][0] : null;

    const isWav = audioFile.originalname.toLowerCase().endsWith('.wav');
    let hasStems = false;
    let instrumentalUrl = null;
    let vocalsUrl = null;

    if (isWav) {
      const inputPath = path.join(UPLOADS_DIR, audioFile.filename);
      const ext = path.extname(audioFile.filename);
      const baseName = path.basename(audioFile.filename, ext);
      const instFileName = `${baseName}_instrumental.wav`;
      const vocalsFileName = `${baseName}_vocals.wav`;
      const instPath = path.join(UPLOADS_DIR, instFileName);
      const vocalsPath = path.join(UPLOADS_DIR, vocalsFileName);

      const scriptPath = path.join(__dirname, 'separate.py');
      const cmd = `python "${scriptPath}" "${inputPath}" "${instPath}" "${vocalsPath}"`;
      
      console.log(`Executing audio separation: ${cmd}`);
      
      try {
        await new Promise((resolve, reject) => {
          exec(cmd, (error, stdout, stderr) => {
            if (error) {
              console.error(`Separation error: ${stderr}`);
              reject(error);
            } else {
              console.log(`Separation stdout: ${stdout}`);
              resolve();
            }
          });
        });
        hasStems = true;
        instrumentalUrl = `http://localhost:${PORT}/uploads/${instFileName}`;
        vocalsUrl = `http://localhost:${PORT}/uploads/${vocalsFileName}`;
      } catch (err) {
        console.error("Separation failed:", err);
      }
    }

    const db = await readDb();
    const newTrack = {
      id: 'track_' + Date.now(),
      title,
      artistId,
      artistName,
      genre,
      fileName: audioFile.filename,
      duration: 180, // Default duration fallback. In real app, we extract it.
      coverUrl: coverFile 
        ? `http://localhost:${PORT}/uploads/${coverFile.filename}`
        : 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300', // default music cover
      createdAt: new Date().toISOString(),
      playCount: 0,
      isLocalDefault: false,
      hasStems,
      instrumentalUrl,
      vocalsUrl
    };

    db.tracks.push(newTrack);
    await writeDb(db);

    res.status(201).json(newTrack);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Stream audio file (with support for HTTP range queries)
app.get('/api/tracks/stream/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = await readDb();
    const track = db.tracks.find(t => t.id === id);
    if (!track) {
      return res.status(404).json({ error: 'Track not found.' });
    }

    let filePath = '';
    if (track.isLocalDefault) {
      filePath = path.join(AUDIO_DIR, track.fileName);
    } else {
      filePath = path.join(UPLOADS_DIR, track.fileName);
    }

    try {
      await fsPromises.access(filePath);
    } catch (err) {
      return res.status(404).json({ error: 'Audio file not found on disk.' });
    }

    const stat = await fsPromises.stat(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    // Determine Content-Type based on extension
    const ext = path.extname(filePath).toLowerCase();
    let contentType = 'audio/mpeg';
    if (ext === '.flac') contentType = 'audio/flac';
    else if (ext === '.wav') contentType = 'audio/wav';
    else if (ext === '.ogg') contentType = 'audio/ogg';
    else if (ext === '.m4a') contentType = 'audio/mp4';

    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      
      if (start >= fileSize || end >= fileSize) {
        res.writeHead(416, {
          'Content-Range': `bytes */${fileSize}`
        });
        return res.end();
      }

      const chunksize = (end - start) + 1;
      const file = fs.createReadStream(filePath, { start, end });
      const head = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': contentType,
      };
      res.writeHead(206, head);
      file.pipe(res);
    } else {
      const head = {
        'Content-Length': fileSize,
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes'
      };
      res.writeHead(200, head);
      fs.createReadStream(filePath).pipe(res);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Record play count
app.post('/api/tracks/:id/play', async (req, res) => {
  try {
    const { id } = req.params;
    const db = await readDb();
    const track = db.tracks.find(t => t.id === id);
    if (!track) {
      return res.status(404).json({ error: 'Track not found.' });
    }

    track.playCount = (track.playCount || 0) + 1;
    await writeDb(db);
    res.json({ success: true, playCount: track.playCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Likes Routes ---

// Get user likes
app.get('/api/likes/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const db = await readDb();
    const userLikes = db.likes.filter(l => l.userId === userId).map(l => l.trackId);
    res.json(userLikes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle like track
app.post('/api/likes/toggle', async (req, res) => {
  try {
    const { userId, trackId } = req.body;
    if (!userId || !trackId) {
      return res.status(400).json({ error: 'userId and trackId are required.' });
    }

    const db = await readDb();
    const index = db.likes.findIndex(l => l.userId === userId && l.trackId === trackId);
    
    let liked = false;
    if (index > -1) {
      db.likes.splice(index, 1);
    } else {
      db.likes.push({ userId, trackId });
      liked = true;
    }
    
    await writeDb(db);
    res.json({ success: true, liked });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Playlists Routes ---

// Get playlists for user
app.get('/api/playlists/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const db = await readDb();
    const userPlaylists = db.playlists.filter(p => p.userId === userId);
    res.json(userPlaylists);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new playlist
app.post('/api/playlists', async (req, res) => {
  try {
    const { name, userId } = req.body;
    if (!name || !userId) {
      return res.status(400).json({ error: 'Playlist name and userId are required.' });
    }

    const db = await readDb();
    const newPlaylist = {
      id: 'playlist_' + Date.now(),
      name,
      userId,
      trackIds: [],
      createdAt: new Date().toISOString()
    };

    db.playlists.push(newPlaylist);
    await writeDb(db);
    res.status(201).json(newPlaylist);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add song to playlist
app.post('/api/playlists/:id/add', async (req, res) => {
  try {
    const { id } = req.params;
    const { trackId } = req.body;
    if (!trackId) {
      return res.status(400).json({ error: 'trackId is required.' });
    }

    const db = await readDb();
    const playlist = db.playlists.find(p => p.id === id);
    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found.' });
    }

    if (!playlist.trackIds.includes(trackId)) {
      playlist.trackIds.push(trackId);
      await writeDb(db);
    }

    res.json(playlist);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Remove song from playlist
app.post('/api/playlists/:id/remove', async (req, res) => {
  try {
    const { id } = req.params;
    const { trackId } = req.body;
    if (!trackId) {
      return res.status(400).json({ error: 'trackId is required.' });
    }

    const db = await readDb();
    const playlist = db.playlists.find(p => p.id === id);
    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found.' });
    }

    playlist.trackIds = playlist.trackIds.filter(tid => tid !== trackId);
    await writeDb(db);
    res.json(playlist);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete playlist
app.delete('/api/playlists/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = await readDb();
    db.playlists = db.playlists.filter(p => p.id !== id);
    await writeDb(db);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- User Profile Update API ---
app.put('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { displayName, bio, avatar } = req.body;
    const db = await readDb();
    const userIndex = db.users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found.' });
    }
    
    if (displayName !== undefined) db.users[userIndex].displayName = displayName;
    if (bio !== undefined) db.users[userIndex].bio = bio;
    if (avatar !== undefined) db.users[userIndex].avatar = avatar;
    
    await writeDb(db);
    
    const { passwordHash, ...userResponse } = db.users[userIndex];
    res.json(userResponse);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- History API ---
app.post('/api/history', async (req, res) => {
  try {
    const { userId, trackId } = req.body;
    if (!userId || !trackId) {
      return res.status(400).json({ error: 'userId and trackId are required.' });
    }

    const db = await readDb();
    if (!db.history) db.history = [];

    db.history = db.history.filter(h => !(h.userId === userId && h.trackId === trackId));
    
    db.history.push({
      userId,
      trackId,
      playedAt: new Date().toISOString()
    });

    await writeDb(db);
    res.status(201).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const db = await readDb();
    if (!db.history) db.history = [];

    const userHistory = db.history
      .filter(h => h.userId === userId)
      .sort((a, b) => new Date(b.playedAt) - new Date(a.playedAt));

    const uniqueTrackIds = [];
    for (const entry of userHistory) {
      if (!uniqueTrackIds.includes(entry.trackId)) {
        uniqueTrackIds.push(entry.trackId);
      }
      if (uniqueTrackIds.length >= 5) break;
    }

    const tracks = uniqueTrackIds
      .map(tid => db.tracks.find(t => t.id === tid))
      .filter(Boolean);

    res.json(tracks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Sing Sphere backend running at http://localhost:${PORT}`);
});
