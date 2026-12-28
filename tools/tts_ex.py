"""给没有录音的例句配音（本机 Kokoro）。四个声音轮着来：两女两男、三个美音一个英音，多听几个人说话，耳朵才不挑人。
已有的跳过，随时能停能续；先常用词后少见词。
用法：python tools/tts_ex.py [路数] [最多几句]   输出 site/a/x/<词>.mp3"""
import glob, json, os, subprocess, sys, time, zlib
os.environ.setdefault('OMP_NUM_THREADS', '2')
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; H = os.environ.get('HUOZI', os.path.join(R, '../huozi')) + '/'
VOICE = [('af_heart', 'en-us'), ('am_michael', 'en-us'), ('af_bella', 'en-us'), ('bm_george', 'en-gb')]

def todo():
    X = {}
    for p in glob.glob(R + 'site/d/e/*.json'):
        for w, d in json.load(open(p)).items():
            if d.get('x') and d.get('a') != 1: X[w] = d['x'][0][0]
    W = sorted(json.load(open(R + 'site/d/book.json'))['w'], key=lambda w: w[3]); K = json.load(open(R + 'lex/exsaid.json')) if os.path.exists(R + 'lex/exsaid.json') else {}
    return [(w[0], X[w[0]]) for w in W if w[0] in X and (not os.path.exists(f'{R}site/a/x/{w[0].lower()}.mp3') or K.get(w[0]) != X[w[0]])]

def work(L, no):
    import numpy as np
    from kokoro_onnx import Kokoro
    k = Kokoro(H + 'content/raw/kokoro/kokoro.onnx', H + 'content/raw/kokoro/voices.bin'); t0 = time.time()
    for n, (w, s) in enumerate(L, 1):
        v, lang = VOICE[zlib.crc32(w.encode()) % 4]
        try:
            a, sr = k.create(s, voice=v, speed=.96, lang=lang); pk = float(np.abs(a).max()) or 1; rms = float(np.sqrt(np.mean(a ** 2))) or 1e-3; g = min(.085 / rms, .92 / pk)
            a = np.concatenate([np.zeros(int(sr * .04)), a * g, np.zeros(int(sr * .1))]).astype(np.float32); f = f'{R}site/a/x/{w.lower()}.mp3'; t = f'{R}site/a/x/.{no}.mp3'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '24k', t], input=a.tobytes(), check=True); os.replace(t, f)
        except Exception as e: print('没配成', w, e, flush=True)
        if n % 100 == 0: print(no, n, '/', len(L), round(time.time() - t0), '秒', flush=True)

if __name__ == '__main__':
    import multiprocessing as mp
    k = int(sys.argv[1]) if len(sys.argv) > 1 else 3; T = todo(); T = T[:int(sys.argv[2])] if len(sys.argv) > 2 else T; os.makedirs(R + 'site/a/x', exist_ok=True); print('待配', len(T), flush=True); t0 = time.time()
    ps = [mp.get_context('spawn').Process(target=work, args=(T[i::k], i)) for i in range(k)]; [p.start() for p in ps]; [p.join() for p in ps]
    F = R + 'lex/exsaid.json'; K = json.load(open(F)) if os.path.exists(F) else {}; K.update({w: s for w, s in T if os.path.exists(f'{R}site/a/x/{w.lower()}.mp3')}); json.dump(K, open(F, 'w'), ensure_ascii=False)
    print('完成', round(time.time() - t0), '秒，还缺', len(todo()), flush=True)
