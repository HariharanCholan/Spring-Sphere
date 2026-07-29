import os
import subprocess

def main():
    audio_dir = r"c:\ccp\Sing Sphere\Audio"
    uploads_dir = r"c:\ccp\Sing Sphere\server\uploads"
    separate_script = r"c:\ccp\Sing Sphere\server\separate.py"
    
    songs = [
        ("Apple Crumble.flac", "Apple_Crumble_instrumental.wav", "Apple_Crumble_vocals.wav"),
        ("Enname Yen Unnala (Katchi Sera).flac", "Enname_Yen_Unnala_instrumental.wav", "Enname_Yen_Unnala_vocals.wav")
    ]
    
    os.makedirs(uploads_dir, exist_ok=True)
    
    for song_file, inst_name, vocal_name in songs:
        input_path = os.path.join(audio_dir, song_file)
        inst_path = os.path.join(uploads_dir, inst_name)
        vocal_path = os.path.join(uploads_dir, vocal_name)
        
        if not os.path.exists(input_path):
            print(f"File not found: {input_path}")
            continue
            
        print(f"Separating {song_file}...")
        cmd = ["python", separate_script, input_path, inst_path, vocal_path]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode == 0:
            print(f"Successfully separated {song_file}")
            print(res.stdout)
        else:
            print(f"Failed to separate {song_file}")
            print(res.stderr)

if __name__ == "__main__":
    main()
