Minha Bíblia — base bíblica estática

Coloque bible-source.js na raiz, substituindo o arquivo existente.
Coloque a pasta data na raiz e, dentro dela, biblia-matos-soares-completa.json.

Estrutura:
index.html
app.js
bible.js
bible-source.js
data/
  biblia-matos-soares-completa.json

O texto bíblico é carregado sob demanda na primeira pesquisa e fica em memória durante a sessão. O arquivo da Bíblia fica separado dos arquivos da interface. As pastas, passagens salvas e anotações dos usuários continuam sendo dados pessoais, e deverão ficar no Supabase quando a autenticação for configurada.
