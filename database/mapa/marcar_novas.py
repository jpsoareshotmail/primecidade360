#!/usr/bin/env python3
"""Marca o ano em que cada construção apareceu, pelo Google Open Buildings 2.5D Temporal (CC BY 4.0, 2016 a 2023).

Uso:  pip install numpy rasterio shapely
      python3 marcar_novas.py ENTRADA.tsv.gz SAIDA.tsv.gz      (ENTRADA é a saída de gerar_construcoes.py)

Lê pela internet só a parte da cidade. Acrescenta uma coluna a cada linha: o ano, ou \\N quando não há indício.
É nova a construção quase ausente em 2016 e 2017 e presente em 2022 e 2023. A base enxerga detalhes de uns 4 metros:
telhados abaixo de 50 m² e contornos incertos ficam sem marca. É indício para vistoria, não prova.
https://sites.research.google/gr/open-buildings/temporal/
"""
import gzip, json, math, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import rasterio
from rasterio.features import rasterize
from rasterio.warp import transform, transform_geom

ANOS = range(2016, 2024)
BALDE = "open-buildings-temporal-data"
METROS = 2.0  # por ponto lido; mais fino não acrescenta detalhe


def celula(lat, lng, nivel=7):
    """Código S2 usado no nome das pastas."""
    a, o = math.radians(lat), math.radians(lng)
    p = (math.cos(a) * math.cos(o), math.cos(a) * math.sin(o), math.sin(a))
    x, y, z = p
    face = max(range(3), key=lambda i: abs(p[i]))
    face += 3 * (p[face] < 0)
    u, v = [lambda: (y / x, z / x), lambda: (-x / y, z / y), lambda: (-x / z, -y / z),
            lambda: (z / x, y / x), lambda: (z / y, -x / y), lambda: (-y / z, -x / z)][face]()
    i, j = (int((.5 * math.sqrt(1 + 3 * c) if c >= 0 else 1 - .5 * math.sqrt(1 - 3 * c)) * 2 ** 30) for c in (u, v))
    giro, pos = face & 1, 0
    for k in range(29, 29 - nivel, -1):
        q = [[0, 1, 3, 2], [0, 3, 1, 2], [2, 3, 1, 0], [2, 1, 3, 0]][giro].index((i >> k & 1) << 1 | (j >> k & 1))
        pos, giro = pos << 2 | q, giro ^ [1, 0, 0, 3][q]
    return ("%016x" % (face << 61 | pos << (61 - 2 * nivel) | 1 << (60 - 2 * nivel))).rstrip("0")


def arquivos(codigo, ano):
    url = f"https://storage.googleapis.com/storage/v1/b/{BALDE}/o?prefix=v1/geotiffs/{codigo}_{ano}_06_30/&maxResults=1000&fields=items(name)"
    with urllib.request.urlopen(url, timeout=60) as r:
        return [f"/vsicurl/https://storage.googleapis.com/{BALDE}/{i['name']}" for i in json.load(r).get("items", [])]


def cabecalho(nome):
    with rasterio.open(nome) as d:
        return nome, d.bounds, d.crs


entrada, saida = sys.argv[1:3]
with gzip.open(entrada, "rt") as f:
    linhas = [l.rstrip("\n").split("\t")[:5] for l in f]
lat, lng, area, certeza = (np.array([float(l[c]) for l in linhas]) for c in range(4))
codigos = {celula(a, o) for a in np.linspace(lat.min(), lat.max(), 9) for o in np.linspace(lng.min(), lng.max(), 9)}

with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MAX_RETRY="4", GDAL_HTTP_RETRY_DELAY="1"), ThreadPoolExecutor(12) as varios:
    blocos = list(varios.map(cabecalho, [n for c in codigos for n in arquivos(c, 2023)]))
    if not blocos:
        sys.exit("A base por ano não cobre esta cidade")
    crs = blocos[0][2]
    if any(b[2] != crs for b in blocos):
        sys.exit("A cidade fica em dois fusos UTM: este script só trata um")
    xs, ys = (np.array(c) for c in transform("EPSG:4326", crs, lng, lat))
    x0, y1 = math.floor(xs.min() / METROS - 50) * METROS, math.ceil(ys.max() / METROS + 50) * METROS
    largura, altura = int((xs.max() - x0) / METROS) + 50, int((y1 - ys.min()) / METROS) + 50
    quadro = rasterio.Affine(METROS, 0, x0, 0, -METROS, y1)
    blocos = [b for b in blocos if b[1].left < x0 + largura * METROS and b[1].right > x0 and b[1].bottom < y1 and b[1].top > y1 - altura * METROS]
    formas = transform_geom("EPSG:4326", crs, [json.loads(l[4]) for l in linhas])
    dono = rasterize(((g, i + 1) for i, g in enumerate(formas)), out_shape=(altura, largura), transform=quadro, dtype="int32").ravel()
    dentro = np.flatnonzero(dono)
    dono = dono[dentro]
    pontos = np.bincount(dono, minlength=len(linhas) + 1)[1:]

    def presenca(ano):
        mapa = np.full((altura, largura), np.nan, "float32")
        nomes = {n.rsplit("/", 1)[1]: n for c in codigos for n in arquivos(c, ano)}
        for nome, b, _ in blocos:
            c0, c1 = max(0, round((b.left - x0) / METROS)), min(largura, round((b.right - x0) / METROS))
            l0, l1 = max(0, round((y1 - b.top) / METROS)), min(altura, round((y1 - b.bottom) / METROS))
            if c1 <= c0 or l1 <= l0:
                continue
            with rasterio.open(nomes[nome.rsplit("/", 1)[1]]) as d:
                if d.bounds != b:
                    sys.exit(f"O bloco mudou de lugar em {ano}")
                janela = rasterio.windows.from_bounds(x0 + c0 * METROS, y1 - l1 * METROS, x0 + c1 * METROS, y1 - l0 * METROS, d.transform)
                v = d.read(d.descriptions.index("building_presence") + 1, window=janela, out_shape=(l1 - l0, c1 - c0))
                v[v == d.nodata] = np.nan
                # Onde os blocos se sobrepõem, não apaga o que já foi lido
                parte = mapa[l0:l1, c0:c1]
                parte[np.isnan(parte)] = v[np.isnan(parte)]
        soma = np.bincount(dono, mapa.ravel()[dentro], len(linhas) + 1)[1:]
        print(f"{ano} lido", flush=True)
        return soma / np.maximum(pontos, 1)

    # Quatro anos por vez, para não encher a memória
    with ThreadPoolExecutor(4) as quatro:
        p = np.array(list(quatro.map(presenca, ANOS))).T

nova = (certeza >= 0.75) & (area >= 50) & (pontos >= 5) & (p[:, :2].max(1) < 0.2) & (p[:, -2:].min(1) > 0.5)
# O ano em que passou a aparecer e não sumiu mais
firme = np.logical_and.accumulate(p[:, ::-1] >= 0.35, axis=1)[:, ::-1]
ano = np.where(nova, ANOS[0] + firme.argmax(1), 0)
with gzip.open(saida, "wt") as f:
    for l, a in zip(linhas, ano):
        f.write("\t".join(l) + f"\t{a or chr(92) + 'N'}\n")
print(f"{nova.sum()} construções novas em {len(linhas)}:", {int(a): int((ano == a).sum()) for a in np.unique(ano[nova])})
