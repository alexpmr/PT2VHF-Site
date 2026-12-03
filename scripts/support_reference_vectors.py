"""Gera scripts/fixtures/support-pix-vectors.json a partir da implementação de referência do PT2VHF Support.

A referência é o módulo do PT2VHF Mesh Analyzer v0.7.0 (mesh_analyzer/support/pix.py). O site não copia esse código;
os testes do site (scripts/test_support_pix.cjs) exigem que o JavaScript produza, para os mesmos dados, o mesmo Pix
Copia e Cola, caractere por caractere.

Uso (precisa de um checkout do Mesh Analyzer na tag v0.7.0):
    python3 scripts/support_reference_vectors.py /caminho/pt2vhf-mesh-analyzer > scripts/fixtures/support-pix-vectors.json

Chaves e beneficiários dos vetores são fictícios ou exemplos públicos, exceto os da configuração publicada no site
(api/support.json), que já são públicos. Nenhum vetor faz pagamento.
"""
import json
import sys
from decimal import Decimal

sys.path.insert(0, sys.argv[1])
from mesh_analyzer.support import pix  # noqa: E402

BCB_KEY = "123e4567-e12b-12d1-a456-426655440000"
CASES = [
    # (chave, nome, cidade, valor ou None, txid)
    (BCB_KEY, "Fulano de Tal", "BRASILIA", None, "***"),
    (BCB_KEY, "Fulano de Tal", "BRASILIA", "25.00", "***"),
    (BCB_KEY, "A", "B", "0.01", "***"),
    (BCB_KEY, "A", "B", "10", "***"),
    (BCB_KEY, "A", "B", "1234.5", "***"),
    (BCB_KEY, "A", "B", "100000.00", "***"),
    ("a" * 64 + "@exemplo.com", "N" * 25, "C" * 15, "99999.99", "A" * 25),
    ("52998224725", "TESTE NAO USAR", "BRASILIA", "50.00", "***"),
    ("11222333000181", "TESTE NAO USAR", "SAO PAULO", "100.00", "***"),
    ("+5511999999999", "TESTE NAO USAR", "RIO DE JANEIRO", None, "***"),
    ("teste-nao-usar@example.invalid", "TESTE NAO USAR", "BRASILIA", "33.33", "***"),
    ("fulano.de-tal+pix@exemplo.com.br", "Fulano de Tal-Jr.", "GOIANIA", "1.00", "TXID123"),
]
# Configuração publicada (api/support.json versão 1): valores sugeridos, extremos e valor livre.
for amount in (None, "10.00", "25.00", "50.00", "100.00", "1.00", "10000.00", "33.33", "25.50"):
    CASES.append(("alexpmr@gmail.com", "Alex Rodrigues", "BRASILIA", amount, "***"))
for cents in range(1, 400, 7):
    CASES.append((BCB_KEY, "A", "B", "%d.%02d" % (cents // 100, cents % 100), "***"))

TYPED = ["10", "25,5", "25.50", "5000", "1", "0010,00", "10000", "33,33", "0,99", "10000,01", "", " ", "0", "-10",
         "+10", "1e3", "10.001", "1.000,00", "R$ 10", "10 ", "dez", "99999999", "0x10", "NaN", "Infinity", "9999999",
         "1.0", "1,", ",5", "00,01", "0001", "1000,00", "10000.00"]

out = {"source": "PT2VHF Mesh Analyzer v0.7.0, mesh_analyzer/support/pix.py", "payloads": [], "typed": []}
for key, name, city, amount, txid in CASES:
    value = None if amount is None else Decimal(amount)
    out["payloads"].append({"key": key, "name": name, "city": city, "amount": amount, "txid": txid,
                            "key_type": pix.key_type(key),
                            "payload": pix.build_payload(key, name, city, value, txid)})
for text in TYPED:
    try:
        result = pix.format_amount(pix.parse_amount(text))
    except ValueError as exc:
        result = {"error": str(exc)}
    out["typed"].append({"text": text, "result": result})
json.dump(out, sys.stdout, ensure_ascii=False, indent=1)
sys.stdout.write("\n")
