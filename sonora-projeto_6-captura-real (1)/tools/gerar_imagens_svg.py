import math

PALETA = ["#FEFEFE", "#F5E0E0", "#CFC5BF", "#3E3732", "#020202"]
NS = ('xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" '
      'xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd"')
XML = '<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n'
FONTE_EIXOS = "Arial, Helvetica, sans-serif"
FONTE_TEXTO = "Outfit, Arial, sans-serif"


def camada(id_, rotulo, conteudo, extra=""):
    return (f'<g id="{id_}" inkscape:groupmode="layer" inkscape:label="{rotulo}"{extra}>'
            + conteudo + "</g>")


def cadeia_adc_svg(destino):
    P = PALETA
    X = [30, 260, 490, 720]
    sine = lambda k: 100 - 38 * math.sin(k / 200 * 2 * math.pi * 2)

    fundo = f'<rect id="fundo" width="940" height="250" fill="{P[0]}"/>'
    mic = (f'<rect x="{X[0] + 80}" y="40" width="40" height="80" rx="20" fill="{P[1]}" stroke="{P[4]}" stroke-width="3"/>'
           f'<path d="M{X[0] + 65} 100 a35 35 0 0 0 70 0 M{X[0] + 100} 135 v35 M{X[0] + 80} 170 h40" fill="none" stroke="{P[4]}" stroke-width="3"/>')
    onda = f'<polyline points="{" ".join(f"{X[1] + k},{sine(k):.1f}" for k in range(0, 201, 4))}" fill="none" stroke="{P[2]}" stroke-width="3"/>'
    amostras = "".join(
        f'<line x1="{X[1] + k}" y1="100" x2="{X[1] + k}" y2="{sine(k):.1f}" stroke="{P[3]}"/>'
        f'<circle cx="{X[1] + k}" cy="{sine(k):.1f}" r="4" fill="{P[4]}"/>' for k in range(0, 201, 20))
    st = [round((100 - sine(k)) / 38 * 3.5) / 3.5 * 38 for k in range(0, 201, 20)]
    degraus = (f'<path d="M{X[2]} {100 - st[0]:.1f} ' + " ".join(f"H{X[2] + (i + 1) * 20} V{100 - v:.1f}" for i, v in enumerate(st[1:]))
               + f'" fill="none" stroke="{P[4]}" stroke-width="3"/>')
    binario = "".join(f'<text x="{X[3] + 100}" y="{y}" text-anchor="middle" font-family="monospace" font-size="20" fill="{P[4]}">{t}</text>'
                      for y, t in ((90, "011 100 110"), (120, "111 110 100")))
    rotulos = "".join(f'<text x="{X[i] + 100}" y="215" text-anchor="middle" font-family="{FONTE_TEXTO}" font-size="17" fill="{P[3]}">{t}</text>'
                      for i, t in enumerate(["1. Captação", "2. Amostragem", "3. Quantização", "4. Código binário"]))
    setas = "".join(f'<path d="M{a - 12} 100 h24 m-8 -8 l8 8 l-8 8" fill="none" stroke="{P[3]}" stroke-width="3"/>' for a in (230, 460, 690))

    svg = (XML + f'<svg {NS} width="940" height="250" viewBox="0 0 940 250">'
           '<title>Cadeia de digitalização do áudio</title>'
           '<desc>Captação, amostragem, quantização e código binário. Todas as formas e textos são editáveis.</desc>'
           + camada("camada-fundo", "Fundo", fundo)
           + camada("camada-captacao", "1. Captação (microfone)", mic)
           + camada("camada-amostragem", "2. Amostragem", f'<g id="onda" inkscape:label="Onda analógica">{onda}</g>'
                    f'<g id="amostras" inkscape:label="Amostras">{amostras}</g>')
           + camada("camada-quantizacao", "3. Quantização", degraus)
           + camada("camada-binario", "4. Código binário", binario)
           + camada("camada-setas", "Setas", setas)
           + camada("camada-textos", "Legendas", rotulos)
           + "</svg>")
    with open(destino, "w", encoding="utf8") as f:
        f.write(svg)


def voz_onda_svg(sinal, sr, destino, titulo="Forma de onda da voz capturada pelo microfone"):
    import numpy as np
    W, H, X0, X1, YC, AMP = 900, 315, 60, 880, 150, 100
    n = X1 - X0
    seg = np.array_split(np.asarray(sinal, dtype=float), n)
    pico = max(1e-9, float(np.abs(sinal).max()))
    mx = [YC - s.max() / pico * AMP for s in seg]
    mn = [YC - s.min() / pico * AMP for s in seg]
    topo = " ".join(f"{'M' if i == 0 else 'L'}{X0 + i} {y:.1f}" for i, y in enumerate(mx))
    base = " ".join(f"L{X0 + i} {y:.1f}" for i, y in reversed(list(enumerate(mn))))
    dur = len(sinal) / sr
    marcas, rotulos = [], []
    for t in range(0, int(dur) + 1):
        x = X0 + t / dur * n
        marcas.append(f'<line x1="{x:.1f}" y1="{YC + AMP + 8}" x2="{x:.1f}" y2="{YC + AMP + 14}"/>')
        rotulos.append(f'<text x="{x:.1f}" y="{YC + AMP + 30}" text-anchor="middle">{t}</text>')
    rotulos.append(f'<text x="{(X0 + X1) / 2}" y="{H - 6}" text-anchor="middle">Tempo (s)</text>')
    rotulos.append(f'<text x="{(X0 + X1) / 2}" y="24" text-anchor="middle" font-size="17" fill="{PALETA[4]}">{titulo}</text>')
    svg = (XML + f'<svg {NS} width="{W}" height="{H}" viewBox="0 0 {W} {H}"><title>{titulo}</title>'
           '<desc>Contorno da forma de onda (valor mínimo e máximo a cada 12 ms) como um polígono SVG.</desc>'
           + camada("camada-fundo", "Fundo", f'<rect width="{W}" height="{H}" fill="{PALETA[0]}"/>')
           + camada("camada-eixo", "Eixo central e tempo",
                    f'<line x1="{X0}" y1="{YC}" x2="{X1}" y2="{YC}"/>' + "".join(marcas),
                    f' stroke="{PALETA[2]}" stroke-width="1.5"')
           + camada("camada-onda", "Forma de onda", f'<path id="onda" d="{topo} {base} Z" fill="{PALETA[4]}" stroke="none"/>')
           + camada("camada-textos", "Textos", "".join(rotulos),
                    f' fill="{PALETA[3]}" font-family="{FONTE_TEXTO}" font-size="14"')
           + "</svg>")
    with open(destino, "w", encoding="utf8") as f:
        f.write(svg)


def foto_vetorizada_svg(png, destino):
    import re, vtracer
    tmp = destino + ".tmp"
    ajustes = dict(filter_speckle=4, color_precision=6, layer_difference=16, corner_threshold=60,
                   length_threshold=4.0, splice_threshold=45, path_precision=1)
    if hasattr(vtracer, "Config"):
        vtracer.Config(hierarchical="stacked", mode="spline", **ajustes).convert_file(png, tmp)
    else:
        vtracer.convert_image_to_svg_py(png, tmp, colormode="color", hierarchical="stacked", mode="spline", **ajustes)
    txt = open(tmp, encoding="utf8").read()
    import os; os.remove(tmp)
    m = re.search(r'<svg[^>]*width="(\d+)"[^>]*height="(\d+)"[^>]*>(.*)</svg>', txt, re.S)
    w, h, corpo = m.group(1), m.group(2), m.group(3)
    svg = (XML + f'<svg {NS} width="{w}" height="{h}" viewBox="0 0 {w} {h}"><title>Foto capturada, vetorizada</title>'
           '<desc>Foto da webcam convertida em formas vetoriais (vtracer): cada mancha de cor é um caminho editável.</desc>'
           + camada("camada-vetorizacao", "Foto vetorizada", corpo) + "</svg>")
    with open(destino, "w", encoding="utf8") as f:
        f.write(svg)
