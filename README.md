# EightBallLab PWA v0.1

Esta é a versão PWA do EightBallLab, feita para abrir no Safari do iPhone.

## O que já existe
- Menu responsivo dark/laranja
- Abas Analysis / Trajectory / Settings
- Toggles e sliders
- Animação de abrir/fechar
- Botão flutuante
- Mesa de demonstração em Canvas
- Configurações salvas no aparelho (localStorage)
- Service Worker para cache/offline depois da primeira visita
- Manifest para instalação na Tela de Início

## Importante: para instalar no iPhone
O iPhone não instala este ZIP diretamente como app.

Você precisa colocar estes arquivos em um site HTTPS. Depois:
1. Abra o endereço no Safari.
2. Toque em Compartilhar.
3. Toque em "Adicionar à Tela de Início".
4. Abra pelo ícone criado.

## Hospedagem gratuita
Qualquer hospedagem de site estático HTTPS funciona, por exemplo:
- GitHub Pages
- Cloudflare Pages
- Netlify
- Vercel

Basta publicar o conteúdo desta pasta mantendo:
index.html, styles.css, app.js, sw.js, manifest.webmanifest e icon.svg juntos.

## Segurança / escopo
Esta versão é apenas uma ferramenta independente de interface e demonstração.
Ela não injeta em outros apps, não lê memória de outros processos, não automatiza partidas e não tenta contornar proteções.

## Próximo passo
Adicionar:
1. Importação de screenshot da galeria.
2. Marcação/detecção de mesa e bolas na própria imagem.
3. Motor geométrico independente para simulação.
