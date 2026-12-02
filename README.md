# Site pessoal — Gustavo Padovan Ferreira

Site estático (HTML + CSS + JavaScript puro), hospedado no GitHub Pages.

```
index.html        página única
css/style.css     estilos (tema claro/escuro por variáveis CSS)
js/main.js        menu, tema, animações e botão de copiar e-mail
assets/           favicon, currículo em PDF e imagens
```

## Rodar localmente
```
python -m http.server 5500
```
e abrir http://localhost:5500

## Publicar
Qualquer `git push` na branch `main` atualiza o site em alguns minutos.

## Currículo
O PDF publicado (`assets/CV-Gustavo-Padovan.pdf`) é gerado a partir de `cv-fonte/cv.html` (versão sem detalhes técnicos da IC). Depois de editar o HTML, no PowerShell:
```
& "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe" --headless=new --no-pdf-header-footer "--print-to-pdf=$PWD\assets\CV-Gustavo-Padovan.pdf" "$PWD\cv-fonte\cv.html"
```

## Cache do navegador
O GitHub Pages deixa os arquivos em cache por 10 minutos. Para o navegador não misturar HTML novo com CSS/JS antigos, os links no `index.html` levam uma versão (`style.css?v=...`, `main.js?v=...`). **A cada mudança no CSS ou JS, troque esse número.**
A versão em inglês vem de `cv-fonte/cv-en.html` e é gerada em `assets/CV-Gustavo-Padovan-EN.pdf` (mesmo comando, trocando os nomes).
