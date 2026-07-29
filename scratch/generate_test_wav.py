import wave
import struct
import math

def generate_test_wav(output_path, duration=5.0, sample_rate=44100):
    # Two tones: 
    # 1. 440Hz panned dead center (represents vocals)
    # 2. 1000Hz panned 100% left (represents panned instrument)
    
    with wave.open(output_path, 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2) # 16-bit
        wf.setframerate(sample_rate)
        
        n_samples = int(duration * sample_rate)
        frames = []
        
        for i in range(n_samples):
            t = float(i) / sample_rate
            
            # Center tone (440Hz) - same amplitude in both channels
            center_val = 0.3 * math.sin(2 * math.pi * 440.0 * t)
            
            # Left-only tone (1000Hz) - only in Left channel
            left_only_val = 0.3 * math.sin(2 * math.pi * 1000.0 * t)
            
            # Combine
            left_channel = center_val + left_only_val
            right_channel = center_val
            
            # Convert to signed 16-bit integers
            l_sample = int(left_channel * 32767)
            r_sample = int(right_channel * 32767)
            
            # Clamp
            l_sample = max(-32768, min(32767, l_sample))
            r_sample = max(-32768, min(32767, r_sample))
            
            frames.extend([l_sample, r_sample])
            
        wf.writeframes(struct.pack(f"<{len(frames)}h", *frames))
        print(f"Generated test WAV file at: {output_path}")

if __name__ == "__main__":
    generate_test_wav("../test_stereo.wav")
