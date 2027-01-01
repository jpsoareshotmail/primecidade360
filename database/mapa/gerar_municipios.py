#!/usr/bin/env python3
"""Lista de todas as cidades do Brasil, com o centro de cada uma, para a escolha de /mapadoiptu.

Uso:  python3 gerar_municipios.py Localidades_Brasil_shp.zip BR_Localidades_2010_v1.dbf

Os dois arquivos são do IBGE, em https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/localidades/
  Localidades_do_Brasil/2022/                                   nomes e códigos atuais
  cadastro_de_localidades_selecionadas_2010/Shapefile_SHP/      o ponto, no centro da cidade
O ponto de 2022 é o meio da área urbana, que em cidade grande cai longe do centro: só vale para as criadas depois de 2010.
Grava frontend/public/municipios.json: código, nome, estado, centro e, para a busca de endereço, o tamanho em KB e o
nome do arquivo de endereços do Censo 2022 (CNEFE), que o navegador baixa do IBGE. O nome só vem quando foge da regra.
"""
import json, pathlib, re, struct, sys, unicodedata, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor

CNEFE = "https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/Censo_Demografico_2022/Arquivos_CNEFE/CSV/Municipio/"


def pagina(url):
    with urllib.request.urlopen(url, timeout=60) as r:
        return r.read().decode("utf-8", "replace")


def arquivos(pasta):
    linhas = re.findall(r'href="(\d{7})_([^"]*)\.zip".*?\d\d:\d\d\s*(?:</td><td[^>]*>)?\s*([\d.]+)([KMG]?)', pagina(CNEFE + pasta))
    return {c: (n, max(1, round(float(t) * {"": .001, "K": 1, "M": 1e3, "G": 1e6}[u]))) for c, n, t, u in linhas}


def regra(nome):
    """A mesma conta de frontend/src/services/enderecos.ts."""
    sem = "".join(c for c in unicodedata.normalize("NFD", nome) if not unicodedata.combining(c))
    return re.sub(r"[^A-Z0-9]+", "_", sem.upper())


def tabela(dados, codificacao):
    total, inicio, tamanho = struct.unpack("<IHH", dados[4:12])
    campos, o = [], 32
    while dados[o] != 13:
        campos.append((dados[o:o + 11].split(b"\0")[0].decode(), dados[o + 16]))
        o += 32
    for i in range(total):
        p, r = inicio + i * tamanho + 1, {}
        for nome, largura in campos:
            r[nome] = dados[p:p + largura].decode(codificacao).strip()
            p += largura
        yield r


with zipfile.ZipFile(sys.argv[1]) as z:
    atuais = z.read(next(n for n in z.namelist() if n.endswith(".dbf")))
centros = {r["CD_GEOCODM"]: (round(float(r["LAT"]), 4), round(float(r["LONG"]), 4))
           for r in tabela(pathlib.Path(sys.argv[2]).read_bytes(), "latin1") if r["NM_CATEGOR"] == "CIDADE"}
# Nestas o ponto do IBGE cai em outro bairro; aqui, a praça central
centros |= {"3550308": (-23.5505, -46.6333), "3304557": (-22.9035, -43.1800), "3106200": (-19.9191, -43.9386), "2927408": (-12.9730, -38.5100)}
cidades = {}
for r in tabela(atuais, "utf-8"):
    if r["CT_LOCALID"] in ("Cidade", "Distrito Estadual de Fernando de Noronha"):
        ponto = centros.get(r["CD_MUN"]) or (float(r["LAT_LOCALI"]), float(r["LONG_LOCAL"]))
        cidades.setdefault(r["CD_MUN"], [r["CD_MUN"], r["NM_MUN"], r["SIGLA_UF"], *ponto])
with ThreadPoolExecutor(6) as varios:
    enderecos = {c: v for p in varios.map(arquivos, re.findall(r'href="(\d\d_[A-Z]{2}/)"', pagina(CNEFE))) for c, v in p.items()}
for c, linha in cidades.items():
    if c in enderecos:
        nome, kb = enderecos[c]
        linha += [kb] if nome == regra(linha[1]) else [kb, nome]
destino = pathlib.Path(__file__).resolve().parents[2] / "frontend/public/municipios.json"
destino.write_text(json.dumps(sorted(cidades.values(), key=lambda c: (c[1], c[2])), ensure_ascii=False, separators=(",", ":")) + "\n")
print(f"{len(cidades)} cidades em {destino}, {sum(c not in centros for c in cidades)} com o ponto de 2022, "
      f"{sum(len(l) > 6 for l in cidades.values())} com nome de arquivo fora da regra, sem endereços: {[l[1] for l in cidades.values() if len(l) == 5]}")
