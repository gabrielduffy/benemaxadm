# BenemaxADM

Painel de servidores da Benemax, montado sobre o Coolify (pasta raiz deste repositório, cópia do original).
Tudo o que é da Benemax fica só nesta pasta `benemax/`. O código original não é editado, então as atualizações não dão conflito.

## O que tem aqui

- `benemax-ptbr.json`: dicionário inglês → português (frase exata). É a tradução permanente.
- `TraducaoPtBr.php`: traduz as telas no servidor, troca "Coolify" por "BenemaxADM" e aplica a fonte Outfit.
- `public/benemax-i18n.js`: traduz no navegador o que aparece na hora (datas, "há 3 minutos", avisos).
- `public/`: logo e ícones da Benemax.
- `Dockerfile`: monta a imagem `benemax/coolify-ptbr:<versão>` a partir da imagem oficial.
- `crawl.js`: robô que abre todas as telas e lista o que ficou em inglês.

## Regra de atualização

A atualização automática do painel fica DESLIGADA (`AUTOUPDATE=false`).
Nenhuma versão nova entra sem passar pelo Claude:

1. Sincronizar este fork com o original (botão "Sync fork" no GitHub).
2. Achar as frases novas da versão e traduzir no `benemax-ptbr.json`.
3. Trocar a versão no `Dockerfile` (`ARG BASE=coollabsio/coolify:<versão>`), montar a imagem e testar.
4. Rodar o `crawl.js` e confirmar que nada ficou em inglês.
5. Só então publicar no servidor.

## Publicar no servidor

```
cd /opt/benemax/coolify-ptbr        # cópia desta pasta no servidor
cp benemax-ptbr.json public/benemax-ptbr.json
docker build -t benemax/coolify-ptbr:4.7.10 .
cd /data/coolify/source
docker compose --env-file .env -f docker-compose.yml -f docker-compose.prod.yml -f docker-compose.custom.yml up -d --pull never coolify
```
