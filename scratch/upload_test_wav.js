const fs = require('fs');
const path = require('path');

async function upload() {
  const filePath = 'c:\\ccp\\Sing Sphere\\test_stereo.wav';
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    return;
  }
  const fileBuffer = fs.readFileSync(filePath);
  const fileBlob = new Blob([fileBuffer], { type: 'audio/wav' });

  const formData = new FormData();
  formData.append('title', 'Stereo Separation Test');
  formData.append('genre', 'Indie Acoustic');
  formData.append('artistId', 'user_artist_1');
  formData.append('artistName', 'Vocal Virtuoso');
  formData.append('audio', fileBlob, 'test_stereo.wav');

  console.log('Sending upload request to backend...');
  try {
    const res = await fetch('http://localhost:5000/api/tracks', {
      method: 'POST',
      body: formData
    });

    const data = await res.json();
    if (res.ok) {
      console.log('Upload successful! Track metadata:', JSON.stringify(data, null, 2));
    } else {
      console.error('Upload failed:', data);
    }
  } catch (err) {
    console.error('Fetch error:', err);
  }
}

upload();
