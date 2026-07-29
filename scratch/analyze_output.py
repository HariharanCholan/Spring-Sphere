import soundfile as sf
import numpy as np
import glob

def analyze_file(file_path):
    data, samplerate = sf.read(file_path)
    if len(data.shape) == 2:
        left = data[:, 0]
    else:
        left = data
    
    # Compute FFT
    n = len(left)
    fft_vals = np.abs(np.fft.rfft(left)) / n
    fft_freqs = np.fft.rfftfreq(n, 1.0/samplerate)
    
    # Find peak magnitudes around 440Hz and 1000Hz
    idx_440 = np.argmin(np.abs(fft_freqs - 440.0))
    idx_1000 = np.argmin(np.abs(fft_freqs - 1000.0))
    
    # Let's search in a small window
    window = 10 # frequency bins
    mag_440 = np.max(fft_vals[max(0, idx_440-window):min(len(fft_vals), idx_440+window)])
    mag_1000 = np.max(fft_vals[max(0, idx_1000-window):min(len(fft_vals), idx_1000+window)])
    
    print(f"File: {file_path}")
    print(f"  Peak magnitude around 440Hz: {mag_440:.6f}")
    print(f"  Peak magnitude around 1000Hz: {mag_1000:.6f}")

print("Analyzing input test_stereo.wav:")
analyze_file("c:/ccp/Sing Sphere/test_stereo.wav")

print("\nAnalyzing manual separation vocals:")
analyze_file("c:/ccp/Sing Sphere/scratch/vocals_test.wav")

print("\nAnalyzing manual separation instrumentals:")
analyze_file("c:/ccp/Sing Sphere/scratch/inst_test.wav")

instrumental_files = glob.glob("c:/ccp/Sing Sphere/server/uploads/*_instrumental.wav")
print("\nAnalyzing separated instrumentals:")
for inf in instrumental_files:
    if "1781609" in inf or "test_stereo" in inf:
        analyze_file(inf)
