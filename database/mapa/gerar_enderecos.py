#!/usr/bin/env python3
"""Lista de ruas e números para a busca do mapa, a partir do cadastro de endereços do Censo 2022 do IBGE (CNEFE).

Uso:  python3 gerar_enderecos.py CODIGO_IBGE ARQUIVO.zip

O ZIP é o CSV do município, com coordenadas (Mairiporã: pasta 35_SP, 3528502_MAIRIPORA.zip):
https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/Censo_Demografico_2022/Arquivos_CNEFE/CSV/Municipio/
Grava frontend/public/enderecos/CODIGO.json. Nomes de estabelecimentos e complementos ficam de fora.
"""
import collections, csv, io, json, pathlib, statistics, sys, zipfile

codigo, entrada = sys.argv[1:3]
if not (codigo.isdigit() and len(codigo) == 7):
    sys.exit("O código IBGE tem 7 dígitos")
MINUSCULAS = {"DE", "DA", "DO", "DAS", "DOS", "E"}


def nome(texto):
    return " ".join(p.lower() if i and p in MINUSCULAS else p if len(p) > 1 and set(p) <= set("IVX") else p.capitalize()
                    for i, p in enumerate(texto.split()))


def centro(pontos):
    """O ponto real mais perto do meio, para nunca cair fora da rua."""
    lat, lng = statistics.median(p[0] for p in pontos), statistics.median(p[1] for p in pontos)
    return min(pontos, key=lambda p: (p[0] - lat) ** 2 + (p[1] - lng) ** 2)


ruas = collections.defaultdict(lambda: (collections.defaultdict(list), collections.Counter(), []))
bairros = collections.defaultdict(list)
with zipfile.ZipFile(entrada) as z:
    with z.open(next(n for n in z.namelist() if n.lower().endswith(".csv"))) as f:
        for r in csv.DictReader(io.TextIOWrapper(f, "utf-8-sig"), delimiter=";"):
            # Níveis 1 a 3: coordenada do próprio endereço ou da face da quadra
            if r["COD_MUNICIPIO"] != codigo or not r["LATITUDE"] or int(r["NV_GEO_COORD"]) > 3:
                continue
            ponto = (round(float(r["LATITUDE"]) * 1e5), round(float(r["LONGITUDE"]) * 1e5))
            bairro = nome(r["DSC_LOCALIDADE"])
            bairros[bairro].append(ponto)
            if "SEM DENOMINACAO" in r["NOM_SEGLOGR"]:
                continue
            rua = nome(" ".join(filter(None, (r["NOM_TIPO_SEGLOGR"], r["NOM_TITULO_SEGLOGR"], r["NOM_SEGLOGR"]))))
            numeros, ceps, pontos = ruas[rua, bairro]
            ceps[r["CEP"]] += 1
            pontos.append(ponto)
            if int(r["NUM_ENDERECO"] or 0) > 0:
                numeros[int(r["NUM_ENDERECO"])].append(ponto)
if not ruas:
    sys.exit("Nenhum endereço desta cidade no arquivo")

# Coordenadas em centésimos de milésimo de grau (cerca de 1 metro); as dos números, em relação à rua
saida = {"bairros": [[b, *centro(p), len(p)] for b, p in sorted(bairros.items()) if b not in ("", "Rua")], "ruas": []}
for (rua, bairro), (numeros, ceps, pontos) in sorted(ruas.items()):
    lat, lng = centro(pontos)
    lista = [v for n in sorted(numeros) for c in [centro(numeros[n])] for v in (n, c[0] - lat, c[1] - lng)]
    saida["ruas"].append([rua, bairro, " ".join(c for c, _ in ceps.most_common()), lat, lng, lista])
destino = pathlib.Path(__file__).resolve().parents[2] / "frontend/public/enderecos" / f"{codigo}.json"
destino.parent.mkdir(parents=True, exist_ok=True)
destino.write_text(json.dumps(saida, ensure_ascii=False, separators=(",", ":")) + "\n")
print(f"{len(saida['bairros'])} bairros, {len(saida['ruas'])} ruas, {sum(len(r[5]) // 3 for r in saida['ruas'])} números em {destino}")
