# 📚 Sing Sphere - Technical Documentation

Welcome to the comprehensive technical documentation for **Sing Sphere**, a full-stack audio platform featuring real-time, browser-based karaoke/acapella playback controls and server-side digital signal processing (DSP) for vocal/instrumental separation.

---

## 🛠️ Tech Stack & Architecture

Sing Sphere is organized as a monorepo consisting of a decoupled frontend client, a backend REST API server, and a specialized Python script for DSP operations.

```mermaid
graph TD
    A[React Frontend - Vite] <-->|HTTP / REST API| B[Express Backend]
    B <-->|Read / Write JSON| C[Local File DB - db.json]
    B <-->|Exec Process| D[Python DSP Separator]
    D <-->|Read / Write WAV| E[Uploads Directory]
```

### 1. Frontend Client
*   **Framework**: React (v19) initialized with Vite (v8).
*   **State Management**: Context API (`AuthContext` for user sessions, `PlayerContext` for audio playback and stem mixing).
*   **Styling**: Vanilla CSS for layouts, fluid responsive behaviors, dark theme aesthetics, and custom music player interfaces.
*   **Icons**: Lucide React.
*   **Audio Engine**: HTML5 Audio API wrapper inside React lifecycle hooks, designed to support hot-swapping audio sources in real-time.

### 2. Backend Server
*   **Runtime**: Node.js & Express.
*   **Middleware**:
    *   `cors` for cross-origin resources.
    *   `multer` for handling multipart form-data (audio uploads and cover image files).
*   **Database**: Portable JSON-based filesystem database (`server/data/db.json`) that manages:
    *   `users`: Profiles, bios, roles (artist/listener), avatar URLs, and hashed passwords.
    *   `tracks`: Track names, genres, original URLs, play counts, stem availability status, and URLs for isolated vocals/instrumental files.
    *   `playlists`: Listener-curated track groupings.
    *   `likes`: Hearted/favorite tracks list.
    *   `history`: Playback logs for logged-in users.
*   **Process Spawning**: Node's `child_process.exec` to launch the python audio separator asynchronously when a `.wav` file is uploaded.

### 3. Audio Digital Signal Processing (DSP)
*   **Language**: Python 3.
*   **Key Libraries**: `numpy` (vectorized matrix computations), `scipy.signal` (Fourier transform processing), `soundfile` (PCM wave file manipulation).
*   **Methodology**: Short-Time Fourier Transform (STFT) and Inverse STFT (ISTFT).

---

## 🌟 Features Implemented So Far

### 1. User Roles & Authentication
*   **Dual Roles**: Users register and log in as either an **Artist** or a **Listener**.
*   **Pre-seeded credentials**:
    *   Artist: `artist` / `artist123`
    *   Listener: `listener` / `listener123`
*   **Secure Hashes**: Passwords are saved as SHA-256 hashes inside the local JSON database file.

### 2. Artist Dashboard & Track Upload
*   **Upload Portal**: Form for track title, genre selection, custom cover image, and the audio file.
*   **Automatic DSP Pipeline**:
    *   If a `.mp3` or other formats are uploaded, they are available for normal playback.
    *   If a stereo `.wav` file is uploaded, the backend automatically triggers the Python stem-separation process to generate vocals and instrumentals.

### 3. Interactive Music Player
*   **Persistent Playback**: The player stays docked at the bottom of the screen.
*   **Standard Controls**: Play/Pause, Next/Previous track, Volume slider, Mute toggle, Seekable progress bar.
*   **Real-time Stem Hot-Swapping**:
    *   Three modes: **Normal** (full track), **Music Alone** (Instrumental), and **Acoustic Alone** (Vocals).
    *   When swapping modes, the player calculates the exact timestamp (`currentTime`), swaps the audio element's source URL, loads the new source, seeks back to the exact saved timestamp, and resumes playback seamlessly without interrupting the listening flow.

### 4. Listener Dashboard & Music Discovery
*   **Global Track Feed**: Discover all uploaded tracks with their details, cover art, and genres.
*   **Search**: Real-time filtering by track name or artist.
*   **Playlists**: Users can create, update, and add songs to custom playlists.
*   **Likes/Favorites**: Toggle likes on tracks. Liken tracks are highlighted and aggregated in a "Liked Songs" section.
*   **Listening History**: Tracking recently played tracks.

---

## 🎛️ How the Stem Separation Works (Python DSP)

The separation algorithm resides in [separate.py](file:///c:/ccp/Sing%20Sphere/server/separate.py) and operates on the phase and frequency differences of a stereo signal:

1.  **Stereo Processing**: Standard vocals are mixed dead-center (equal amplitude and phase in Left and Right channels). Most instruments are panned left or right.
2.  **STFT Conversion**: Left ($L$) and Right ($R$) signals are converted to the frequency domain. Mid ($M = (L+R)/2$) and Side ($S = (L-R)/2$) channels are calculated.
3.  **Panning Mask Estimation**:
    *   A panning index is computed as: $P = \frac{|L - R|}{L + R}$.
    *   A soft Gaussian mask is applied around $P = 0$ (the center channel) to isolate vocals:
        $$M_{center} = \exp\left(-\frac{P^2}{2\sigma^2}\right)$$
    *   Different standard deviations ($\sigma$) are used for different frequency ranges to optimize isolation:
        *   **Low Frequencies (<150Hz)**: Tight $\sigma = 0.06$ (to exclude centered bass guitars and kick drums).
        *   **Vocal Range (150Hz - 4000Hz)**: Wider $\sigma = 0.18$ (to capture vocal body and formants).
        *   **High Frequencies (>4000Hz)**: Moderate $\sigma = 0.12$ (to capture sibilance and breathing details).
4.  **Spectral Subtraction & cos roll-offs**:
    *   Subtracts residual side channel energy from the vocal estimation to eliminate leakage.
    *   Applies a bandpass filter (80Hz to 15kHz) with cosine transitions to eliminate low-frequency rumble and high-frequency noise.
5.  **Complementary Masking (Instrumental)**:
    *   To get the instrumental track, the vocal ratio is boosted and subtracted from the original stereo signals ($L$ and $R$) to ensure the vocal is completely removed:
        $$M_{instrumental} = (1 - 2 \cdot M_{center})^2$$
    *   This preserves the wide stereo image of the instruments while aggressively deleting the center vocal track.
6.  **Reconstruction**: ISTFT is applied to reconstruct both the vocal track (mono mixed to stereo) and the instrumental track. They are normalized and saved back as 16-bit PCM WAV files.
