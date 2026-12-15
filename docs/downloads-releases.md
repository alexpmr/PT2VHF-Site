# Instaladores fora do Git (GitHub Releases → Hostinger)

Desde 14/12/2026 o repositório não recebe instaladores. Cada versão nova fica só na GitHub Release
`v<versão>` do app; o site continua servindo tudo por `https://www.pt2vhf.com/downloads/<pasta>/<arquivo>`.

## Como funciona

1. A publicação grava só o `updates.json` (nome, tamanho e SHA-256 de cada arquivo). Os scripts
   `sync_mesh_release.py`, `sync_qsl_release.py`, `sync_prop_manifest.py --source`, `publish_aprs_release.py` e
   `sync_sonde_release.py` conferem os arquivos baixados da Release e não copiam nada para `downloads/`.
2. No push na `main`, `deploy-hostinger.yml` lista `downloads/` no servidor por SSH e roda
   `scripts/fetch_release_assets.cjs`. Para cada arquivo do `updates.json` que o servidor ainda não tem, o
   script baixa `https://github.com/alexpmr/<repo>/releases/download/v<versão>/<nome>`, confere tamanho e
   SHA-256 com o manifesto e o grava no checkout. O rsync o envia junto com o resto. Se algo não conferir,
   o deploy para antes do rsync, e o manifesto novo não vai ao ar apontando para um arquivo ausente.
3. Os apps baixam do site como antes: HTTP 200 pelo `download.php` (Prop, Sat, QSL, CW e o APK de QA) ou
   arquivo estático (APRS, Mesh, Prog, APKs), contando uma vez por download, site e OTA. **Nenhum usuário é
   redirecionado ao GitHub.** Para os produtos segmentados, o `prop_parts.php` aceita o arquivo inteiro e lhe
   dá precedência sobre as partes antigas.
4. `repo-hygiene.yml` reprova PR (e push na `main`) com instalador, parte `.partNN`, arquivo acima de
   10 MiB ou uma 3ª versão numa pasta de `downloads/`.

O origin de cada produto fica fixo em `PRODUCTS`, dentro de `scripts/fetch_release_assets.cjs`; nunca vem do manifesto.

| Produto | Pasta | Repositório da Release | Atualizador aceita redirecionamento? |
|---|---|---|---|
| aprs | aprs-client | PT2VHF-APRS-Client | **não** (desde 1.14.59) |
| prop | prop-tool | PT2VHF-Prop-Tool | **não** (desde 0.2.22) |
| sat | sat-tool | PT2VHF-Sat-Tool | **não** (desde 1.3.14) |
| qsl | qsl-analyzer | QSL-Analyzer | **não** (desde 0.3.0) |
| mesh | mesh-analyzer | PT2VHF-Mesh-Analyzer | sim |
| aprs-android | aprs-android | PT2VHF-APRS-Android | navegador |
| sonde | sonde-finder | PT2VHF-Sonde-Finder | sim |
| sdr, speed | (`delivery: "github-release"`) | já redirecionam pelo `download.php` | sim (sdr ≥ 0.13.1) |
| prog, cw | prog-tool, cw-decoder | **sem Release**: continuam no Git até ganharem uma | — |

Por isso não usamos redirecionamento 302 para o GitHub: quatro atualizadores recusam qualquer redirect,
e a regra do projeto é que downloads oficiais saiam só de www.pt2vhf.com.

## O que ainda depende do mantenedor

- **Tornar `Repositório enxuto` obrigatório** no ruleset da `main` (Settings → Rules). Sem isso o check aparece,
  mas não bloqueia o merge.
- **Prog Tool e CW Decoder:** publicar os instaladores numa GitHub Release `v<versão>` dos respectivos apps e
  incluí-los em `PRODUCTS`. Até lá, a próxima versão deles será barrada pelo CI.
- **Servidor:** o rsync nunca apaga, então versões antigas se acumulam em `public_html/downloads/`. Limpar à
  mão quando quiser (as versões antigas não aparecem no `updates.json`).

## Plano de limpeza (somente com aprovação explícita)

### Etapa A: tirar os binários da árvore da `main` (PR comum, reversível)

Remove de `downloads/` os instaladores e as partes já disponíveis nas Releases (≈ 2,3 GB da árvore atual;
sobram ≈ 25 MB de texto, `SHA256SUMS`, Prog e CW). Nada muda no ar: o servidor mantém os arquivos (o rsync
não apaga) e o fetcher os repõe se faltarem. Os testes que exigem `.parts.json` reais (`test_qsl_download.php`,
`test_cw_download.php`) serão ajustados no mesmo PR.

Efeito: checkout raso (deploy, CI) passa de ~3,7 GB para ~25 MB. Um clone completo continua em ~37 GB,
porque o histórico não muda. Um `git revert` desfaz tudo.

### Etapa B: limpar o histórico (`git filter-repo` + force push), destrutiva

Só ela reduz os ~37 GB e o tempo de clone completo. Impacto:

- **Todos os SHAs mudam.** Quem tem clone (você, as sessões do Claude, o espelho antigo do GitLab em
  `~/pt2vhf-site.git`) precisa clonar de novo. Um branch antigo enviado sem rebase traz o histórico pesado de volta.
- **PRs abertos** (hoje: #10, #15, #24, #76, #77, #80, **#82**, #87, #89): os branches apontam para o histórico
  antigo. Cada um precisa de `git rebase --onto <nova main> <base antiga> <branch>` e push forçado no branch,
  ou de fechar e recriar o PR. O ideal é fazer merge ou fechar todos antes, inclusive o #82 (vídeo da página Mesh).
- **GitHub não encolhe sozinho:** os `refs/pull/*` dos PRs (abertos e fechados) mantêm os objetos antigos. Depois
  do push é preciso abrir chamado no GitHub Support pedindo *garbage collection* e remoção das referências em
  cache. Só então o "37 GB" cai.
- **Ruleset da `main`:** bloqueia force push. Liberar temporariamente é decisão sua (o Claude não usa bypass
  de admin).
- **Deploy na Hostinger:** não é afetado. O workflow faz checkout raso e o rsync não apaga nada. A integração
  Git do hPanel está pausada e, se for reativada, passaria a clonar um repositório pequeno.
- **Workflows agendados** que fazem push na `main` (`sync-sonde-release`, `sync-speed-release`, de hora em
  hora) devem ser desativados durante a janela, senão empurram commits sobre o histórico antigo.

Roteiro (numa máquina com espaço para ~40 GB):

```bash
# 0. Merge ou fechamento dos PRs abertos; desativar sync-sonde-release e sync-speed-release.
git clone --mirror https://github.com/alexpmr/PT2VHF-Site.git site-backup.git   # backup integral
git clone --no-local site-backup.git site-clean && cd site-clean
pip install git-filter-repo
git filter-repo --invert-paths \
  --path-regex '^downloads/.*\.(exe|msi|zip|dmg|apk|AppImage|deb|tar\.gz|tgz)(\.part[0-9]{2})?$' \
  --path-glob 'downloads/**/*.part[0-9][0-9]'
git filter-repo --strip-blobs-bigger-than 10M      # sobras grandes fora de downloads/
# Conferência: a árvore da main nova = a antiga sem binários; testes; tamanho.
git count-objects -vH
diff <(git -C ../site-backup.git ls-tree -r --name-only main | grep -Ev '\.(exe|msi|zip|dmg|apk|AppImage|deb|tar\.gz|tgz)$|\.part[0-9]{2}$') \
     <(git ls-tree -r --name-only main)
# 1. Você libera o force push no ruleset da main.
git remote add origin https://github.com/alexpmr/PT2VHF-Site.git
git push --force origin main          # e os branches que forem mantidos, já reescritos
# 2. Você restaura o ruleset, reativa os workflows agendados e abre o chamado no GitHub Support (GC).
# 3. Todos clonam de novo.
```

Para voltar atrás, basta `git push --mirror` a partir de `site-backup.git`, enquanto o backup existir.
