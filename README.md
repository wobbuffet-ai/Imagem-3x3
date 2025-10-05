# Photo to PDF Resizer — 3×3 cm (Static Web App)

App web estático (HTML + Tailwind + jsPDF) para redimensionar uma foto para **3×3 cm** e gerar **PDF** de 30×30 mm ou **A4 com múltiplas cópias**.

## Como usar (sem instalar nada)
1. Faça download do ZIP deste projeto e descompacte.
2. Abra `index.html` em um navegador moderno (Chrome/Edge/Firefox).
3. Selecione uma imagem → gere PDF simples (30×30 mm) ou A4 com múltiplas cópias.
4. Baixe ou compartilhe o PDF.

> Observação: o arquivo usa **CDNs** para Tailwind e jsPDF. Ao publicar em um site HTTPS, tudo funcionará normalmente.

## Deploy rápido (GitHub Pages)
1. Crie um repositório `photo-pdf-resizer` no GitHub.
2. Envie `index.html` e `app.js` (e este README).
3. Em **Settings → Pages**, escolha a branch `main` e a pasta `/root` (ou `/docs` se preferir).
4. Acesse o link público gerado e compartilhe.

## Deploy em Vercel
1. Importe o repositório no [Vercel](https://vercel.com).
2. Em **Framework Preset**, escolha **Other** (projeto estático).
3. **Build Command:** _vazio_ (não precisa).
4. **Output Directory:** `/`.
5. Deploy e pronto.

## Opções
- **Cópias = 0:** preenche uma página A4 com o máximo possível de fotos 3×3.
- **Margem (mm)** e **Espaçamento (mm)**: controle layout.
- **Orientação:** retrato/paisagem.

## Próximos passos (opcionais)
- Habilitar modo ~300 DPI (354×354 px) para qualidade de impressão profissional.
- Adicionar linhas de corte / marcas de registro.
- Versão Next.js com shadcn/ui e animações (posso fornecer se desejar).
