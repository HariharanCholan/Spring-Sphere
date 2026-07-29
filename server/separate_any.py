import sys
import soundfile as sf
import numpy as np
import os

def separate_audio(input_path, inst_path, vocal_path):
    try:
        print(f"Opening audio file with soundfile: {input_path}")
        data, samplerate = sf.read(input_path)
        
        # Check channels
        if len(data.shape) != 2 or data.shape[1] != 2:
            print("Error: Only stereo audio files are supported for vocal/instrumental separation.")
            return False
            
        left = data[:, 0]
        right = data[:, 1]
        
        # Music Alone (Instrumental): L - R
        inst_channel = (left - right) / 2.0
        # Reconstruct stereo
        inst_stereo = np.column_stack((inst_channel, inst_channel))
        
        # Acoustic Alone (Vocals): L + R
        vocal_channel = (left + right) / 2.0
        vocal_stereo = np.column_stack((vocal_channel, vocal_channel))
        
        # Write files (soundfile can write to WAV or FLAC)
        # We write WAV format as it is universally supported by browsers natively
        print(f"Writing instrumental to: {inst_path}")
        sf.write(inst_path, inst_stereo, samplerate, format='WAV', subtype='PCM_16')
        
        print(f"Writing vocals to: {vocal_path}")
        sf.write(vocal_path, vocal_stereo, samplerate, format='WAV', subtype='PCM_16')
        
        print("Audio separation completed successfully.")
        return True
    except Exception as e:
        print(f"Error: {e}")
        return False

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: python separate_any.py <input_file> <output_inst_wav> <output_vocal_wav>")
        sys.exit(1)
    separate_audio(sys.argv[1], sys.argv[2], sys.argv[3])
