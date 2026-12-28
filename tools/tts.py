"""给词表里还没录音的词配上发音（本机 Kokoro，跟活字报同一个声音）。已有的跳过，随时能停能续。
用法：~/dev/huozi/tools/.venv/bin/python tools/tts.py   输出 site/a/<词>.mp3"""
import json, os, shutil, subprocess, time, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; H = os.environ.get('HUOZI', os.path.join(R, '../huozi')) + '/'; os.makedirs(R + 'site/a', exist_ok=True)
W = [w[0].lower() for w in json.load(open(R + 'src/book.json'))['w']]
for w in W:
    s = f'{H}media/us/{w}.mp3'
    if not os.path.exists(f'{R}site/a/{w}.mp3') and os.path.exists(s): shutil.copyfile(s, f'{R}site/a/{w}.mp3')
todo = [w for w in W if not os.path.exists(f'{R}site/a/{w}.mp3')]; print('共', len(W), '待配', len(todo), flush=True)
if todo:
    from kokoro_onnx import Kokoro
    k = Kokoro(H + 'content/raw/kokoro/kokoro.onnx', H + 'content/raw/kokoro/voices.bin'); t0 = time.time()
    for n, w in enumerate(todo, 1):
        a, sr = k.create(k.tokenizer.phonemize(w + '.', 'en-us'), voice='af_heart', speed=.98, is_phonemes=True); pk = float(np.abs(a).max()) or 1; rms = float(np.sqrt(np.mean(a ** 2))) or 1e-3; g = min(.095 / rms, .92 / pk)
        a = np.concatenate([np.zeros(int(sr * .05)), a * g, np.zeros(int(sr * .12))]).astype(np.float32); t = f'{R}site/a/{w}.tmp.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '48k', t], input=a.tobytes(), check=True); os.replace(t, f'{R}site/a/{w}.mp3')
        if n % 50 == 0: print(n, round(time.time() - t0), '秒', flush=True)
print('完成', flush=True)
