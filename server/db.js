import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');
const AUDIO_DIR = path.resolve(__dirname, '../Audio');

// Simple sha256 hash helper
export function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Ensure database file and directories exist
async function ensureDb() {
  try {
    await fs.mkdir(DB_DIR, { recursive: true });
  } catch (err) {
    // Ignore if exists
  }

  let dbExists = false;
  try {
    await fs.access(DB_FILE);
    dbExists = true;
  } catch (err) {
    dbExists = false;
  }

  if (!dbExists) {
    const initialDb = {
      users: [
        {
          id: 'user_artist_1',
          username: 'artist',
          passwordHash: hashPassword('artist123'),
          displayName: 'Vocal Virtuoso',
          role: 'artist',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          bio: 'Indie singer-songwriter based in the Sing Sphere. Creating organic acoustic melodies.'
        },
        {
          id: 'user_listener_1',
          username: 'listener',
          passwordHash: hashPassword('listener123'),
          displayName: 'Melody Lover',
          role: 'listener',
          avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
          bio: 'Music enthusiast and playlist curator.'
        }
      ],
      tracks: [],
      playlists: [],
      likes: [],
      history: []
    };

    // Scan for default audio files in the c:/ccp/Sing Sphere/Audio folder
    try {
      const files = await fs.readdir(AUDIO_DIR);
      const flacFiles = files.filter(f => f.endsWith('.flac'));
      
      flacFiles.forEach((file, index) => {
        const title = file.replace('.flac', '');
        const cleanTitle = title.replace(/\s+/g, '_').replace(/[\(\)]/g, '');
        initialDb.tracks.push({
          id: `track_default_${index + 1}`,
          title: title,
          artistId: 'user_artist_1',
          artistName: 'Vocal Virtuoso',
          genre: index === 0 ? 'Indie Acoustic' : 'Pop / Folk',
          fileName: file,
          duration: index === 0 ? 172 : 215, // Approximate durations in seconds
          coverUrl: index === 0 
            ? 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300' 
            : 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300',
          createdAt: new Date().toISOString(),
          playCount: 0,
          isLocalDefault: true,
          hasStems: true,
          instrumentalUrl: index === 0 
            ? 'http://localhost:5000/uploads/Apple_Crumble_instrumental.wav'
            : 'http://localhost:5000/uploads/Enname_Yen_Unnala_instrumental.wav',
          vocalsUrl: index === 0 
            ? 'http://localhost:5000/uploads/Apple_Crumble_vocals.wav'
            : 'http://localhost:5000/uploads/Enname_Yen_Unnala_vocals.wav'
        });
      });
    } catch (err) {
      console.error('Failed to read default Audio directory, seeding default mock tracks:', err.message);
      // Fallback fallback if Audio dir is empty or fails
      initialDb.tracks.push({
        id: 'track_fallback_1',
        title: 'Singing in the Sphere',
        artistId: 'user_artist_1',
        artistName: 'Vocal Virtuoso',
        genre: 'Acoustic',
        fileName: '',
        duration: 180,
        coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300',
        createdAt: new Date().toISOString(),
        playCount: 0,
        isLocalDefault: false
      });
    }

    await fs.writeFile(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
  }
}

let dbQueue = Promise.resolve();

export function readDb() {
  const next = dbQueue.then(async () => {
    await ensureDb();
    const data = await fs.readFile(DB_FILE, 'utf-8');
    return JSON.parse(data);
  });
  dbQueue = next.catch(() => {});
  return next;
}

export function writeDb(data) {
  const next = dbQueue.then(async () => {
    await ensureDb();
    await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  });
  dbQueue = next.catch(() => {});
  return next;
}
