import sys
import soundfile as sf
import numpy as np
from scipy.signal import stft, istft

def separate_wav(input_path, inst_path, vocal_path):
    try:
        print(f"Opening audio file with soundfile: {input_path}")
        data, samplerate = sf.read(input_path)
        
        # Check channels
        if len(data.shape) != 2 or data.shape[1] != 2:
            print("Error: Only stereo audio files are supported for vocal/instrumental separation.")
            return False
            
        left = data[:, 0]
        right = data[:, 1]
        
        # 1. Compute STFT of Left and Right channels
        print("Computing STFT for vocal/instrumental separation...")
        nperseg = 4096
        noverlap = 3072
        
        f, t, L = stft(left, fs=samplerate, nperseg=nperseg, noverlap=noverlap)
        _, _, R = stft(right, fs=samplerate, nperseg=nperseg, noverlap=noverlap)
        
        M = (L + R) / 2.0
        S = (L - R) / 2.0
        
        mag_L = np.abs(L)
        mag_R = np.abs(R)
        mag_M = np.abs(M)
        mag_S = np.abs(S)
        
        # 2. Estimate Vocal magnitude
        # Panning index: 0 when centered, 1 when fully panned
        epsilon = 1e-10
        panning = np.abs(mag_L - mag_R) / (mag_L + mag_R + epsilon)
        
        # Center mask: Gaussian soft mask with frequency-dependent sigma
        # - Tight (sigma=0.06) at low frequencies (<150Hz) to suppress center bass/kick drum.
        # - Wider (sigma=0.18) in vocal range (150Hz to 4000Hz) to capture vocal nuances.
        # - Moderate (sigma=0.12) at high frequencies (>4000Hz) to capture sibilance/harmonics.
        sigmas = np.zeros_like(f)
        for idx, freq in enumerate(f):
            if freq < 150.0:
                sigmas[idx] = 0.06
            elif freq <= 4000.0:
                sigmas[idx] = 0.18
            else:
                sigmas[idx] = 0.12
                
        # Reshape sigmas for broadcasting [frequencies, time]
        sigmas = sigmas[:, np.newaxis]
        center_mask = np.exp(-(panning ** 2) / (2 * (sigmas ** 2)))
        
        mag_vocal = mag_M * center_mask
        
        # Spectral subtraction of the Side channel (wide instruments/reverb)
        # We use a spectral floor to avoid zeroing out bins, reducing metallic/bubbly artifacts.
        subtraction_factor = 1.0
        spectral_floor = 0.02
        subtracted = mag_vocal - subtraction_factor * mag_S
        mag_vocal = np.where(subtracted > spectral_floor * mag_M, subtracted, spectral_floor * mag_M)
        
        # Smooth frequency bandpass filter (80 Hz to 15000 Hz) with cosine roll-offs
        low_stop = 80.0
        low_pass = 120.0
        high_pass = 12000.0
        high_stop = 15000.0
        
        freq_mask = np.ones_like(f)
        for idx, freq in enumerate(f):
            if freq < low_stop:
                freq_mask[idx] = 0.0
            elif freq < low_pass:
                # Cosine transition [low_stop, low_pass] from 0 to 1
                t = (freq - low_stop) / (low_pass - low_stop)
                freq_mask[idx] = 0.5 * (1.0 - np.cos(np.pi * t))
            elif freq > high_stop:
                freq_mask[idx] = 0.0
            elif freq > high_pass:
                # Cosine transition [high_pass, high_stop] from 1 to 0
                t = (freq - high_pass) / (high_stop - high_pass)
                freq_mask[idx] = 0.5 * (1.0 + np.cos(np.pi * t))
                
        # Apply frequency mask
        mag_vocal = mag_vocal * freq_mask[:, np.newaxis]
                
        # 3. Reconstruct Vocals (Acoustic Alone)
        phase_M = np.angle(M)
        Vocal_STFT = mag_vocal * np.exp(1j * phase_M)
        
        print("Reconstructing vocals with ISTFT...")
        _, vocal_audio = istft(Vocal_STFT, fs=samplerate, nperseg=nperseg, noverlap=noverlap)
        vocal_stereo = np.column_stack((vocal_audio, vocal_audio))
        
        max_vocal = np.max(np.abs(vocal_stereo))
        if max_vocal > 0:
            vocal_stereo = vocal_stereo / max_vocal * 0.85
            
        # Match length
        target_length = len(data)
        if len(vocal_stereo) > target_length:
            vocal_stereo = vocal_stereo[:target_length]
        elif len(vocal_stereo) < target_length:
            padding = np.zeros((target_length - len(vocal_stereo), 2))
            vocal_stereo = np.vstack((vocal_stereo, padding))
            
        print(f"Writing vocals to: {vocal_path}")
        sf.write(vocal_path, vocal_stereo, samplerate, format='WAV', subtype='PCM_16')
        
        # 4. Reconstruct Instrumental (Music Alone) using Complementary Masking
        # We use the raw center mask (before spectral subtraction) to ensure complete vocal removal,
        # preventing vocal leakage caused by side-channel subtraction.
        vocal_ratio = center_mask * freq_mask[:, np.newaxis]
        
        # Boost the vocal ratio and apply an exponent to aggressively remove vocal leakage completely
        vocal_ratio_boosted = np.clip(vocal_ratio * 2.0, 0.0, 1.0)
        inst_mask = (1.0 - vocal_ratio_boosted) ** 2.0
        
        # Apply mask to original L and R channels to preserve stereo image
        Inst_L_STFT = L * inst_mask
        Inst_R_STFT = R * inst_mask
        
        print("Reconstructing instrumental with ISTFT...")
        _, inst_left = istft(Inst_L_STFT, fs=samplerate, nperseg=nperseg, noverlap=noverlap)
        _, inst_right = istft(Inst_R_STFT, fs=samplerate, nperseg=nperseg, noverlap=noverlap)
        inst_stereo = np.column_stack((inst_left, inst_right))
        
        max_inst = np.max(np.abs(inst_stereo))
        if max_inst > 0:
            inst_stereo = inst_stereo / max_inst * 0.85
            
        # Match length
        if len(inst_stereo) > target_length:
            inst_stereo = inst_stereo[:target_length]
        elif len(inst_stereo) < target_length:
            padding = np.zeros((target_length - len(inst_stereo), 2))
            inst_stereo = np.vstack((inst_stereo, padding))
            
        print(f"Writing instrumental to: {inst_path}")
        sf.write(inst_path, inst_stereo, samplerate, format='WAV', subtype='PCM_16')
        
        print("Separation completed successfully.")
        return True
    except Exception as e:
        print(f"Error during separation: {e}")
        return False

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: python separate.py <input_file> <output_inst_wav> <output_vocal_wav>")
        sys.exit(1)
    input_file = sys.argv[1]
    output_inst_wav = sys.argv[2]
    output_vocal_wav = sys.argv[3]
    separate_wav(input_file, output_inst_wav, output_vocal_wav)
