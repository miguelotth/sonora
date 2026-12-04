import numpy as np, subprocess, os, sys, shutil, tempfile
from scipy.io import wavfile
from scipy.signal import resample_poly
import librosa
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(AQUI, "..", "assets")
FONTE = f"{A}/fonte/captura_apresentacao.mp4"
INI, DUR = 24, 10
FOTO_T = 26.0
WEB = "crop=436:244:1448:815"
for d in ("audio", "img", "midi", "video"): os.makedirs(f"{A}/{d}", exist_ok=True)
sys.path.insert(0, AQUI)
from gerar_imagens_svg import cadeia_adc_svg, voz_onda_svg, foto_vetorizada_svg


def ff(*args):
    r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args], capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr)


tmp = tempfile.mkdtemp()
SR = 44100

ff("-ss", str(INI), "-t", str(DUR), "-i", FONTE, "-vn", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", f"{tmp}/voz.wav")
_, x = wavfile.read(f"{tmp}/voz.wav"); x = x.astype(float) / 32768; x *= .89 / np.abs(x).max()
wavfile.write(f"{A}/audio/original_44k_16bit.wav", SR, (x * 32767).astype(np.int16))
y = resample_poly(x, 8000, SR); y *= .9 / np.abs(y).max()
wavfile.write(f"{A}/audio/processado_8k_8bit.wav", 8000, np.round((y + 1) / 2 * 255).astype(np.uint8))

cm = LinearSegmentedColormap.from_list("sonora", ["#FEFEFE", "#F5E0E0", "#CFC5BF", "#3E3732", "#020202"])
def spec(sig, sr, fn, title):
    fig, ax = plt.subplots(figsize=(9, 3.6), dpi=100)
    ax.specgram(sig, NFFT=1024, Fs=sr, noverlap=768, cmap=cm, vmin=-120, vmax=-30)
    ax.set_ylim(0, 22050); ax.set_xlim(0, DUR); ax.set_xlabel("Tempo (s)"); ax.set_ylabel("Frequência (Hz)"); ax.set_title(title, fontsize=11)
    fig.tight_layout(); fig.savefig(f"{A}/img/{fn}"); plt.close(fig)
spec(x, SR, "espectrograma_original.png", "Original: 44,1 kHz / 16 bits")
spec(y, 8000, "espectrograma_8k.png", "Processado: 8 kHz / 8 bits (nada acima de 4 kHz)")
ff("-ss", str(FOTO_T), "-i", FONTE, "-vf", WEB, "-frames:v", "1", "-q:v", "2", f"{A}/img/foto_capturada.jpg")
foto = Image.open(f"{A}/img/foto_capturada.jpg").convert("RGB")
foto.resize((foto.width // 4, foto.height // 4), Image.BOX).quantize(16, method=Image.MEDIANCUT, dither=Image.NONE).save(f"{A}/img/foto_reduzida.png")

cadeia_adc_svg(f"{A}/img/cadeia-adc.svg")
voz_onda_svg(x, SR, f"{A}/img/voz-forma-de-onda.svg")
foto.save(f"{tmp}/foto.png"); foto_vetorizada_svg(f"{tmp}/foto.png", f"{A}/img/foto-vetorizada.svg")

f0, voz, _ = librosa.pyin(x.astype(np.float32), fmin=120, fmax=450, sr=SR, frame_length=2048, hop_length=512)
rms = librosa.feature.rms(y=x.astype(np.float32), frame_length=2048, hop_length=512)[0][:len(f0)]
from scipy.signal import medfilt
mf = medfilt(librosa.hz_to_midi(np.nan_to_num(f0, nan=440)), 7)
midi = np.where(voz & ~np.isnan(f0), np.round(mf), -1).astype(int)
notas, i, FR = [], 0, 512 / SR
while i < len(midi):
    if midi[i] < 0: i += 1; continue
    j = i
    while j + 1 < len(midi) and midi[j + 1] == midi[i]: j += 1
    if j - i + 1 >= 6:
        notas.append([i * FR, (j + 1) * FR, int(midi[i]), float(rms[i:j + 1].mean())])
    i = j + 1
fund = []
for n in notas:
    if fund and n[2] == fund[-1][2] and n[0] - fund[-1][1] < 4 * FR: fund[-1][1] = n[1]
    else: fund.append(n)
PPQ, TICKS = 480, 960
vmax = max(n[3] for n in fund)
vlq = lambda n: bytes(([(n >> s & 127) | (128 if s else 0) for s in range(28, -1, -7) if (n >> s) or s == 0]))
tr = bytes([0, 0xFF, 0x51, 3]) + (500000).to_bytes(3, "big"); ult = 0
for t0, t1, m, r in fund:
    a, b = round(t0 * TICKS), max(round(t1 * TICKS), round(t0 * TICKS) + 60)
    tr += vlq(a - ult) + bytes([0x90, m, int(55 + 60 * r / vmax)]) + vlq(b - a) + bytes([0x80, m, 0]); ult = b
tr += bytes([0, 0xFF, 0x2F, 0])
open(f"{A}/midi/composicao.mid", "wb").write(b"MThd" + (6).to_bytes(4, "big") + bytes([0, 0, 0, 1]) + PPQ.to_bytes(2, "big") + b"MTrk" + len(tr).to_bytes(4, "big") + tr)

ff("-ss", str(INI), "-t", str(DUR), "-i", FONTE, "-vf", "scale=1280:720", "-r", "30", "-c:v", "libx264", "-crf", "27", "-preset", "veryfast",
   "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", f"{A}/video/captura_original.mp4")
ff("-ss", str(INI), "-t", str(DUR), "-i", FONTE, "-vf", WEB, "-r", "30", "-c:v", "libx264", "-crf", "23", "-preset", "veryfast",
   "-pix_fmt", "yuv420p", "-ac", "1", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", f"{A}/video/captura_webcam.mp4")
ff("-ss", str(FOTO_T), "-t", "3", "-i", FONTE, "-vf",
   f"{WEB},fps=10,scale=320:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=bayer:bayer_scale=4",
   f"{A}/img/animacao_webcam.gif")
shutil.rmtree(tmp, ignore_errors=True)
print("ok:", len(fund), "notas MIDI")
