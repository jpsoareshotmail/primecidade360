#!/usr/bin/env python3
"""Separa as construções de uma cidade no Google Open Buildings v3 (CC BY 4.0).

Uso:  pip install shapely
      python3 gerar_construcoes.py CODIGO_IBGE ARQUIVO.csv[.gz] SAIDA.tsv.gz

O CSV é o do bloco da cidade: https://sites.research.google/gr/open-buildings/ (Mairiporã e Sorocaba: bloco 94d, 2,5 GB).
O limite do município vem do IBGE. Cada linha da saída: latitude, longitude, área, confiança e contorno em GeoJSON.
Não guarde a saída no git: leve ao servidor e use deploy/carregar-construcoes.sh.
"""
import csv, gzip, json, sys, urllib.request
import shapely
from shapely import wkt
from shapely.geometry import Point, shape

codigo, entrada, saida = sys.argv[1:4]
if not (codigo.isdigit() and len(codigo) == 7):
    sys.exit("O código IBGE tem 7 dígitos")
url = f"https://servicodados.ibge.gov.br/api/v3/malhas/municipios/{codigo}?formato=application/vnd.geo%2Bjson&qualidade=maxima"
with urllib.request.urlopen(url, timeout=60) as r:
    dados = r.read()
if dados[:2] == b"\x1f\x8b":
    dados = gzip.decompress(dados)
cidade = shape(json.loads(dados)["features"][0]["geometry"])
shapely.prepare(cidade)
oeste, sul, leste, norte = cidade.bounds

abrir = gzip.open if entrada.endswith(".gz") else open
total = area = 0
with abrir(entrada, "rt", newline="") as e, gzip.open(saida, "wt") as s:
    for linha in csv.reader(e):
        if linha[0] == "latitude":
            continue
        lat, lng = float(linha[0]), float(linha[1])
        if not (sul <= lat <= norte and oeste <= lng <= leste) or not cidade.contains(Point(lng, lat)):
            continue
        g = shapely.set_precision(wkt.loads(linha[4]), 0.000001)
        if g.is_empty or g.geom_type not in ("Polygon", "MultiPolygon"):
            continue
        contorno = json.dumps(json.loads(shapely.to_geojson(g)), separators=(",", ":"))
        s.write(f"{lat:.6f}\t{lng:.6f}\t{float(linha[2]):.2f}\t{float(linha[3]):.3f}\t{contorno}\n")
        total += 1
        area += float(linha[2])
if not total:
    sys.exit("Nenhuma construção encontrada: confira o bloco baixado")
print(f"{total} construções, {area / 1e6:.2f} km² de telhado, em {saida}")
