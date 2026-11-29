# Minha Bíblia

Para testar sem servidor, extraia o pacote e abra `Demonstracao.html` no navegador. Pesquise por João 3,16, por perdão ou por uma situação de luto e escolha Ler capítulo para ver o resumo editorial. Para testar a aplicação modular, rode `python3 -m http.server 8000 --directory dist` na pasta extraída e acesse http://localhost:8000.

A interface pode ser servida diretamente de `dist/`. A demonstração usa referências e resumos editoriais próprios. A busca ranqueia palavras associadas às referências, incluindo termos de situações como luto. Os textos bíblicos e a cópia da citação dependem de uma fonte licenciada.

## Conta e banco

1. Crie um projeto Supabase e execute `supabase.sql` no SQL Editor.
2. No Google Cloud, crie um cliente OAuth de aplicação web com o URI de callback indicado pelo provedor Google no painel do Supabase.
3. Em Authentication → Providers, habilite Google e informe o ID e o segredo do cliente no painel do Supabase. Adicione a URL de produção do Sites à configuração de redirecionamento do Supabase.
4. Preencha apenas a URL do Supabase e sua chave publicável em `dist/config.js` e publique a alteração. O segredo OAuth pertence ao painel Supabase.
5. Para promover a conta administradora, entre primeiro com o Google e execute no SQL Editor (substitua o e-mail):

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where lower(email)=lower('EMAIL_DO_ADMIN')
on conflict (user_id) do update set role=excluded.role;
```

A conta não pode conceder esse papel a si mesma pela interface. A chave `service_role` nunca deve ser publicada.

Teste com duas contas. Na primeira, crie e renomeie dois temas, salve a mesma passagem nos dois, edite a anotação, recarregue, remova de um único tema e entre novamente. Na segunda, verifique a ausência dos registros e, via API autenticada, confirme que consultas e alterações dos IDs da primeira conta não encontram linhas. Para oferecer busca a visitantes anônimos, ajuste a audiência no Sites com autorização da proprietária.

## Base bíblica

Obtenha da Editora Ave-Maria ou de um distribuidor autorizado uma licença de exibição, busca e cópia, além de uma API ou arquivo com a numeração da edição licenciada. Implemente `authorizedSource` em `dist/bible-source.js`, com `search(query)`, `getPassage(id)` e `getChapter(passage)`. Passagens usam IDs estáveis e os campos book, chapter, start, end, summary, text e translation. Capítulos retornam translation e verses com number e text. Para servir uma API que exige segredo, use um intermediário no servidor. Uma integração semântica pode ordenar IDs retornados da fonte autorizada.
