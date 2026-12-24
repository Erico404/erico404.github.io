# Erico404 — Portfolio v1.0

Portfólio estático em HTML, CSS e JavaScript, sem dependências ou ferramentas de build.

## Publicação manual no GitHub Pages

1. Extraia o ZIP. Abra a pasta extraída.
2. Entre no repositório erico404.github.io no GitHub, na aba Code.
3. Clique em Add file > Upload files.
4. Arraste **os arquivos e pastas de dentro da pasta extraída**, não o ZIP e não a pasta externa. O index.html deve ficar na raiz do repositório, junto do style.css e script.js. Preserve a estrutura das pastas assets/ e projects/.
5. Confira a lista de arquivos. O README.md deste pacote pode substituir o README.md inicial.
6. Clique em Commit changes na branch main. O Pages deverá republicar automaticamente.
7. Em Settings > Pages, confirme Deploy from a branch, main, / (root). Em Actions, acompanhe a implantação.
8. Abra https://erico404.github.io/ quando a implantação terminar.

## Atualizar vídeos (sem programação)

Na aba Code do repositório, abra a pasta projects e um dos arquivos:

- rigging-ui.txt — Motion Design
- narrative.txt — Visual Storytelling
- rhythm.txt — Content Editing

Clique no lápis (Edit this file). Cole a URL do YouTube em uma linha nova, ou remova a linha de um vídeo que deseja excluir. A ordem das linhas define a ordem dos projetos. Salve com Commit changes. Linhas vazias, comentários iniciados por # e URLs inválidas são ignorados. Duplicatas em uma mesma pasta são eliminadas.

Links do YouTube no formato watch, youtu.be, shorts, live e embed são aceitos. O vídeo começa do início. Títulos dos três vídeos iniciais já estão no config.js. Para projetos novos, o site tenta consultar o título público do YouTube; se o navegador bloquear a consulta, usa o nome da categoria + número do vídeo. Se desejar título específico, inclua o ID e título em titles no config.js. A thumbnail é solicitada ao YouTube.

## Contato e áudio

O config.js contém os campos de contato. Eles estão em branco de propósito — use somente canais comerciais adequados para compartilhar publicamente, nunca contatos pessoais. Deixe em branco para esconder cada canal. A janela de contato indica quando não há canais configurados.

O efeito de clique foi gerado originalmente para o projeto e está em assets/click.mp3. SOUND OFF é o padrão em toda abertura da página; só depois de clicar SOUND ON o efeito é reproduzido. Para remover a opção de áudio, deixe soundFile como uma string vazia.

## Vídeos e limitações

O player oficial em youtube-nocookie.com é criado apenas depois da seleção do projeto. Pressione Play para reproduzir. Ao fechar a janela, o player é removido. Existe sempre um link Watch on YouTube. Vídeos privados, bloqueados por direitos ou com incorporação desativada podem não tocar. O carregamento das thumbnails e dos players depende do acesso ao YouTube.

O site lê os arquivos TXT por HTTP, portanto abrir o index.html diretamente pelo Explorador de Arquivos pode impedir a leitura. Para testar antes de publicar, use um servidor HTTP local (opcional, Python 3: python -m http.server 8000 no diretório, depois abra http://localhost:8000).

Interface em inglês. Sem bibliotecas externas, anúncios próprios, cookies de aplicação ou formulários de coleta. As incorporações do YouTube estão sujeitas aos serviços e políticas do YouTube.
