# 🎵 Sing Sphere

**Sing Sphere** is a modern full-stack web application that combines a music streaming platform with a built-in **vocal and instrumental stem separator**. It allows users to listen to music normally, isolate the vocals (acapella mode), or isolate the instruments (karaoke mode) dynamically in real-time.

For artists, the application provides a dashboard to upload stereo `.wav` audio files, which automatically triggers a custom DSP-based Python script to separate the vocals and instrumentals.

---

## 🚀 Tech Stack

Sing Sphere is built using a monorepo architecture:

*   **Frontend**: React (v19), Vite (v8), Lucide Icons, and Vanilla CSS.
*   **Backend**: Node.js, Express.js, Multer (file uploads), and Cors.
*   **Audio DSP**: Python 3 with Numpy, Scipy, and Soundfile.
*   **Database**: Portably structured file-based JSON Database.

For a detailed breakdown of all implemented features, system architecture, and how the audio separation works, check out the [Comprehensive Documentation](file:///c:/ccp/Sing%20Sphere/DOCUMENTATION.md).

---

## 🛠️ Prerequisites

To run this application locally, you will need:

1.  **Node.js** (v18 or higher recommended)
2.  **Python 3.x**
3.  **Python libraries** for DSP (Digital Signal Processing):
    ```bash
    pip install numpy scipy soundfile
    ```

---

## ⚙️ Quick Start

### 1. Installation
Clone this repository (or navigate to the project directory) and install dependencies for both client and server:

```bash
# Install root dependencies
npm install

# Install client dependencies
cd client
npm install

# Install server dependencies
cd ../server
npm install
```

### 2. Running the Application
From the root directory, you can run both the frontend and backend concurrently:

```bash
# Run both client and server in development mode
npm run dev
```

*   **Frontend (Client)**: [http://localhost:5173](http://localhost:5173)
*   **Backend (Server)**: [http://localhost:5000](http://localhost:5000)

### 🔑 Test Accounts
The application database comes pre-seeded with two accounts for easy testing:
*   **Artist Account**: Username: `artist` | Password: `artist123`
*   **Listener Account**: Username: `listener` | Password: `listener123`

---

## 📝 License
This project is open-source and available under the MIT License.
