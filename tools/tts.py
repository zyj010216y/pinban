"""给词表里哪边都没有录音的词配上发音（本机 Kokoro，跟活字报同一个声音）。已有的跳过，随时能停能续。
活字报录过的词不重复录：网页直接去 /huozi/media/us/ 拿。
用法：python tools/tts.py [路数]   输出 site/a/<词>.mp3"""
import json, os, subprocess, sys, time
os.environ.setdefault('OMP_NUM_THREADS', '2')
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; H = os.environ.get('HUOZI', os.path.join(R, '../huozi')) + '/'

def J(f): return json.load(open(R + f)) if os.path.exists(R + f) else {}
SAY = {w.lower(): p for w, p in J('lex/say.json').items()}  # 引擎会念错的，照发音词典念（tools/say.py 出的）
SAID = J('lex/said.json')  # 上面这些里已经照着念过的
def todo():
    W = sorted(json.load(open(R + 'site/d/book.json'))['w'], key=lambda w: w[3]); L = [w[0].lower() for w in W]
    return [w for w in L if not os.path.exists(f'{H}media/us/{w}.mp3') and (not os.path.exists(f'{R}site/a/{w}.mp3') or w in SAY and SAID.get(w) != SAY[w])]

def work(L, no):
    import numpy as np
    from kokoro_onnx import Kokoro
    k = Kokoro(H + 'content/raw/kokoro/kokoro.onnx', H + 'content/raw/kokoro/voices.bin'); t0 = time.time()
    for n, w in enumerate(L, 1):
        f = f'{R}site/a/{w}.mp3'
        if os.path.exists(f) and w not in SAY: continue
        try:
            a, sr = k.create(SAY[w] + '.' if w in SAY else k.tokenizer.phonemize(w + '.', 'en-us'), voice='af_heart', speed=.98, is_phonemes=True)
            pk = float(np.abs(a).max()) or 1; rms = float(np.sqrt(np.mean(a ** 2))) or 1e-3; g = min(.095 / rms, .92 / pk)
            a = np.concatenate([np.zeros(int(sr * .05)), a * g, np.zeros(int(sr * .12))]).astype(np.float32); t = f'{R}site/a/{w}.tmp{no}.mp3'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '32k', t], input=a.tobytes(), check=True); os.replace(t, f)
        except Exception as e: print('没配成', w, e, flush=True)
        if n % 100 == 0: print(no, n, '/', len(L), round(time.time() - t0), '秒', flush=True)

if __name__ == '__main__':
    import multiprocessing as mp
    k = int(sys.argv[1]) if len(sys.argv) > 1 else 3; T = todo(); os.makedirs(R + 'site/a', exist_ok=True); print('待配', len(T), flush=True)
    ps = [mp.get_context('spawn').Process(target=work, args=(T[i::k], i)) for i in range(k)]; [p.start() for p in ps]; [p.join() for p in ps]
    SAID.update({w: SAY[w] for w in T if w in SAY and os.path.exists(f'{R}site/a/{w}.mp3')}); json.dump(SAID, open(R + 'lex/said.json', 'w'), ensure_ascii=False)
    for f in os.listdir(R + 'site/a'):
        if '.tmp' in f: os.remove(R + 'site/a/' + f)
    print('完成，还缺', len(todo()), flush=True)
