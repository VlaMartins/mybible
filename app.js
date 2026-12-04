import {search,reference,getPassage,getChapter,listBibleBooks,getBibleBook} from './bible.js';
import * as account from './account.js';
const main = document.querySelector('main');
const sheet = document.querySelector('dialog');
const status = document.querySelector('#status');
const nav = document.querySelector('nav');
const fontScaleLabel = document.querySelector('#font-scale-label');
const fontScaleRange = document.querySelector('#font-scale-range');
const fontPicker = document.querySelector('#font-picker');
const themeToggle = document.querySelector('#theme-toggle');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const fontPreferenceKey = 'minha-biblia-font-size';

const icons = {home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',folder:'<path d="M3 6h7l2 3h9v10H3z"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',plus:'<path d="M5 12h14M12 5v14"/>',bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',moon:'<path d="M20.9 13A8.8 8.8 0 0 1 11 3.1 8.9 8.9 0 1 0 20.9 13Z"/>'};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
function applyTheme(theme,save=true) {
 const dark=theme==='dark';
 document.documentElement.dataset.theme=dark?'dark':'light';
 themeToggle.innerHTML=icon(dark?'sun':'moon');
 themeToggle.setAttribute('aria-label',dark?'Ativar tema claro':'Ativar tema escuro');
 themeToggle.title=dark?'Ativar tema claro':'Ativar tema escuro';
 themeToggle.setAttribute('aria-pressed',String(dark));
 themeColorMeta.content=dark?'#111827':'#ffffff';
 if(save) try {localStorage.setItem('minha-biblia-theme',dark?'dark':'light');} catch {}
}
applyTheme(document.documentElement.dataset.theme==='dark'?'dark':'light',false);
themeToggle.addEventListener('click',()=>applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
const esc = value => String(value??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const collectionPalette=['#2463b5','#8b5e34','#7a4e9b','#227a61','#b45b31','#a0445d','#647d22','#5b65a8','#007c91','#995f00'];
function collectionColors(){try{return JSON.parse(localStorage.getItem('minha-biblia-collection-colors-'+(user?.id||'guest'))||'{}')}catch{return {}}}
function collectionColor(theme,index=themes.indexOf(theme)){const colors=collectionColors();if(/^#[0-9a-f]{6}$/i.test(colors[theme.id]||''))return colors[theme.id];return collectionPalette[(index<0?0:index)%collectionPalette.length]}
function saveCollectionColor(themeId,color){if(!/^#[0-9a-f]{6}$/i.test(color))throw formError('Escolha uma cor válida.');const colors=collectionColors();colors[themeId]=color;localStorage.setItem('minha-biblia-collection-colors-'+(user?.id||'guest'),JSON.stringify(colors))}
const button = (label,action,cls='link',extra='') => '<button type="button" class="'+cls+'" data-action="'+action+'" '+extra+'>'+label+'</button>';
const empty = text => '<div class="empty"><p>'+text+'</p></div>';
function savedFontScale() {
 try {
  const value=Number(localStorage.getItem(fontPreferenceKey));
  return Number.isInteger(value)&&value>=100&&value<=170&&value%10===0?value:100;
 } catch {return 100;}
}
let fontScale=savedFontScale();
function applyFontScale(value,save=true) {
 fontScale=Math.max(100,Math.min(170,Math.round(value/10)*10));
 document.documentElement.style.fontSize=fontScale+'%';
 fontScaleLabel.textContent=fontScale+'%';
 fontScaleRange.value=String(fontScale);
 if(save) try {localStorage.setItem(fontPreferenceKey,String(fontScale));} catch {}
}
fontScaleRange.addEventListener('input',()=>applyFontScale(Number(fontScaleRange.value)));
applyFontScale(fontScale,false);
const navItems = [['sugestoes','Temas sugeridos','search'],['temas','Minhas Coleções','folder'],['perfil','Perfil','user']];
const suggestions = [
 {label:'Ansiedade e medo',value:'ansiedade e medo'},
 {label:'Desânimo',value:'desânimo'},
 {label:'Ira e impaciência',value:'ira e impaciência'},
 {label:'Luto e saudade',value:'luto e saudade'},
 {label:'Solidão',value:'solidão'},
 {label:'Perdão',value:'perdão'},
 {label:'Esperança',value:'esperança'},
 {label:'Fé',value:'fé'},
 {label:'Família',value:'família'},
 {label:'Gratidão',value:'gratidão'},
 {label:'Decisões',value:'decisões'},
 {label:'Coragem',value:'coragem'},
 {label:'Consolo no sofrimento',value:'consolo sofrimento'}
];

let tab, query='', results=[], loadingSearch=false, searchVersion=0, searchError=false, passage=null, chapter=null, chapterOnly=false, selectedVerses=new Set(), selectedBookId=null, selectedChapterNumber=null, chapterCount=0, bookCatalog=null, catalogLoading=false, catalogError=false, chapterLoadKey='', themeId=null, user=null, userRole='user', themes=[], standaloneAnnotations=[], annotationTableReady=true, accountError='', authLoading=account.configured;
const searchHistoryKey='minha-biblia-passage-history-v2';
const searchKey=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function loadSearchHistory() {
 try {
  const value=JSON.parse(localStorage.getItem(searchHistoryKey)||'[]');
  return Array.isArray(value)?value.filter(item=>typeof item==='string'&&item.trim()).slice(0,5):[];
 } catch {return [];}
}
let recentSearches=loadSearchHistory();
function rememberSearch(value) {
 const clean=String(value).trim().replace(/\s+/g,' ');
 const key=searchKey(clean);
 recentSearches=[clean,...recentSearches.filter(item=>searchKey(item)!==key)].slice(0,5);
 try {localStorage.setItem(searchHistoryKey,JSON.stringify(recentSearches));} catch {}
}
function historySection() {
 return '<section class="recent-searches" aria-label="Passagens acessadas"><div class="recent-heading"><div><h2>Passagens acessadas</h2><small>Últimas 5 · neste dispositivo</small></div>'+(recentSearches.length?button('Limpar histórico','clear-history','link'):'')+'</div>'+(recentSearches.length?'<div class="chips">'+recentSearches.map(item=>button(esc(item),'history','', 'data-value="'+esc(item)+'"')).join('')+'</div>':'<p class="muted">As passagens que você abrir aparecerão aqui.</p>')+'</section>';
}
let returnFromChapter=null, timer;
function notify(text) { clearTimeout(timer); status.textContent=text; timer=setTimeout(()=>status.textContent='',4200); }
function navigate(destination) {
 if(location.hash==='#'+destination) return;
 location.hash=destination;
}
function moveChapter(direction) {
 if(tab!=='capitulo'||!selectedBookId||!selectedChapterNumber||!chapterCount)return;
 const target=selectedChapterNumber+direction;
 if(target<1||target>chapterCount)return;
 navigate('capitulo-'+selectedBookId+'-'+target);
}
function route() {
 const [next,queryString='']=location.hash.slice(1).split('?');
 const params=new URLSearchParams(queryString);
 const suggestedQuery=next==='buscar'?params.get('tema'):null;
 const previous=tab;
 const bookRoute=next.match(/^livro-([A-Z0-9]{3})$/);
 const chapterRoute=next.match(/^capitulo-([A-Z0-9]{3})-([0-9]+)$/);
 if(bookRoute||chapterRoute) selectedBookId=(bookRoute||chapterRoute)[1];
 selectedChapterNumber=chapterRoute?Number(chapterRoute[2]):null;
 tab=bookRoute?'livro':chapterRoute?'capitulo':['livros',...navItems.map(item=>item[0]),'sugestoes','anotacoes','oracoes','santos','passagens'].includes(next)?next:'buscar';
 if(next==='temas') themeId=null;
 document.querySelector('#extra-menu')?.removeAttribute('open');
 if(suggestedQuery){passage=null;chapter=null;chapterOnly=false;query='';results=[];searchError=false;loadingSearch=false;}
 render();
 if(suggestedQuery){runSearch(suggestedQuery);return;}
 if(previous && previous!==tab) {window.scrollTo(0,0);focusHeading();}
 else if(previous==='capitulo'&&tab==='capitulo') window.scrollTo(0,0);
}
function focusHeading() {main.querySelector('h1')?.focus({preventScroll:true});}
window.addEventListener('hashchange',route);
function render() {
 nav.innerHTML=navItems.map(([id,label,symbol])=>{const photo=id==='perfil'&&user&&safePhoto(user.user_metadata?.avatar_url)?'<img class="nav-avatar" src="'+esc(user.user_metadata.avatar_url)+'" alt="" referrerpolicy="no-referrer">':icon(symbol);return '<a href="#'+id+'" '+(id===tab?'aria-current="page"':'')+'>'+photo+label+'</a>';}).join('');
 const chapterIsReady=tab==='capitulo'&&chapterOnly&&passage&&passage.bookId===selectedBookId&&passage.chapter===selectedChapterNumber;
 main.innerHTML=tab==='buscar' ? (passage?reading():searchScreen()) : tab==='temas'?themesScreen():tab==='perfil'?profileScreen():tab==='sugestoes'?suggestionsScreen():tab==='passagens'?savedPassagesScreen():tab==='anotacoes'?annotationsScreen():tab==='livros'?(bookCatalog?booksScreen():catalogError?'<h1>Livros</h1><p class="muted">Não foi possível carregar os livros.</p>'+button('Tentar novamente','reload-books','link'):'<h1>Livros</h1><p class="muted">Carregando os livros…</p>'):tab==='livro'?(bookCatalog?bookScreen():catalogError?'<h1>Livros</h1><p class="muted">Não foi possível carregar os livros.</p>'+button('Tentar novamente','reload-books','link'):'<h1>Livros</h1><p class="muted">Carregando…</p>'):tab==='capitulo'?(chapterIsReady?reading():'<h1>Carregando capítulo…</h1>'):tab==='oracoes'?'<h1>Orações</h1><p class="lede">Este espaço está sendo preparado.</p>':tab==='santos'?'<h1>Santos</h1><p class="lede">Este espaço está sendo preparado.</p>':profileScreen();
 main.querySelector('h1')?.setAttribute('tabindex','-1');
 main.querySelectorAll('button[data-action]').forEach(b=>b.addEventListener('click',()=>{if(!b.disabled)act(b).catch(()=>notify('Não foi possível concluir. Tente novamente.'));}));
 if((tab==='livros'||tab==='livro'||tab==='capitulo'||tab==='anotacoes'||(tab==='buscar'&&!query))&&!bookCatalog&&!catalogLoading&&!catalogError)loadBookCatalog();
 if(tab==='capitulo'&&!chapterIsReady)loadRequestedChapter();
}
function bookBreadcrumb(book=null,chapterNumber=null) {
 const index=book&&bookCatalog?bookCatalog.findIndex(item=>item.id===book.id):-1;
 const testament=index>=0?index<46?'Antigo Testamento':'Novo Testamento':'';
 const testamentKey=index>=0?(index<46?'antigo':'novo'):'';
 const testamentMenu=book&&testament?'<details class="breadcrumb-testaments"><summary>'+testament+'</summary><div class="breadcrumb-testament-options"><a href="#livros?testamento=antigo">Antigo Testamento</a><a href="#livros?testamento=novo">Novo Testamento</a></div></details>':'';
 return '<div class="chapter-breadcrumb" role="navigation" aria-label="Navegação bíblica">'+button(icon('home'),'home','home-link','aria-label="Voltar à página inicial" title="Início"')+'<span aria-hidden="true">›</span>'+(book?'<a href="#livros">Livros</a>':'<span aria-current="page">Livros</span>')+(book?'<span aria-hidden="true">›</span>'+testamentMenu+'<span aria-hidden="true">›</span>'+(chapterNumber?'<a href="#livro-'+esc(book.id)+'">'+esc(book.name)+'</a><span aria-hidden="true">›</span><span aria-current="page">Capítulo '+chapterNumber+'</span>':'<span aria-current="page">'+esc(book.name)+'</span>'):'')+'</div>';
}
function booksScreen() {
 const oldBooks=bookCatalog.slice(0,46),newBooks=bookCatalog.slice(46);
 const testament=new URLSearchParams(location.hash.slice(1).split('?')[1]||'').get('testamento');
 const list=items=>'<div class="book-grid">'+items.map(book=>'<a class="book-link" data-book-name="'+esc(searchKey(book.name))+'" href="#livro-'+esc(book.id)+'">'+esc(book.name)+'</a>').join('')+'</div>';
 return bookBreadcrumb()+'<h1>Livros da Bíblia</h1><p class="lede">Busque pelo nome ou escolha um testamento.</p><label class="sr-only" for="book-filter">Buscar livro da Bíblia</label><input id="book-filter" type="search" placeholder="Ex.: João, Gênesis, Salmos" autocomplete="off"><div class="testament-groups"><details class="book-testament" '+(testament==='antigo'?'open':'')+'><summary>Antigo Testamento <small>46 livros</small></summary>'+list(oldBooks)+'</details><details class="book-testament" '+(testament==='novo'?'open':'')+'><summary>Novo Testamento <small>27 livros</small></summary>'+list(newBooks)+'</details><p class="book-no-results" hidden>Nenhum livro encontrado com esse nome.</p></div>';
}
function bookScreen() {
 const book=bookCatalog?.find(item=>item.id===selectedBookId);
 if(!book) return bookBreadcrumb()+'<h1>Livro não encontrado</h1><p class="muted">Escolha um livro no catálogo.</p>';
 const chapters=Array.from({length:book.chapterCount},(_,i)=>i+1);
 return bookBreadcrumb(book)+'<h1>'+esc(book.name)+'</h1><p class="lede">Escolha um capítulo.</p><div class="chapter-grid">'+chapters.map(number=>'<a class="chapter-link" href="#capitulo-'+esc(book.id)+'-'+number+'" aria-label="Capítulo '+number+'">'+number+'</a>').join('')+'</div>';
}
async function loadBookCatalog() {
 if(catalogLoading)return;
 catalogLoading=true;catalogError=false;
 try {bookCatalog=await listBibleBooks();}
 catch {catalogError=true;notify('Não foi possível carregar a lista de livros.');}
 finally {catalogLoading=false;if(tab==='livros'||tab==='livro'||tab==='capitulo'||tab==='anotacoes'||(tab==='buscar'&&!query))render();populateMenuBooks();}
}

async function loadRequestedChapter() {
 const key=selectedBookId+':'+selectedChapterNumber;
 if(chapterLoadKey===key)return;
 chapterLoadKey=key;
 try {
  const [book,loaded]=await Promise.all([getBibleBook(selectedBookId),getChapter({bookId:selectedBookId,chapter:selectedChapterNumber})]);
  if(tab!=='capitulo'||selectedBookId!==book?.id||selectedChapterNumber==null)return;
  if(!book||!loaded?.verses?.length){main.innerHTML='<h1>Capítulo não encontrado</h1><p class="muted">Escolha outro capítulo.</p>';return;}
  const first=loaded.verses[0].number,last=loaded.verses.at(-1).number;
  chapterCount=book.chapterCount;
  passage={id:'matos:'+book.id+':'+selectedChapterNumber+':'+first+':'+last,book:book.name,bookId:book.id,chapter:selectedChapterNumber,start:first,end:last,text:loaded.verses.map(v=>v.text).join(' '),translation:loaded.translation};
  chapter=loaded;chapterOnly=true;selectedVerses.clear();returnFromChapter='livro';render();window.scrollTo(0,0);
 }catch {main.innerHTML='<h1>Não foi possível abrir o capítulo</h1><p class="muted">Tente novamente em instantes.</p>';}
 finally {chapterLoadKey='';}
}
function homeBooksSection() {
 if(!bookCatalog) return '<section class="home-testaments"><h2>Livros da Bíblia</h2><p class="muted">'+(catalogError?'Não foi possível carregar os livros.':'Carregando livros…')+'</p></section>';
 const oldBooks=bookCatalog.slice(0,46),newBooks=bookCatalog.slice(46);
 const list=items=>'<div class="book-grid">'+items.map(book=>'<a class="book-link" data-book-name="'+esc(searchKey(book.name))+'" href="#livro-'+esc(book.id)+'">'+esc(book.name)+'</a>').join('')+'</div>';
 return '<section class="home-testaments" aria-label="Livros da Bíblia"><h2>Livros da Bíblia</h2><label class="sr-only" for="book-filter">Buscar livro da Bíblia</label><input id="book-filter" type="search" placeholder="Ex.: João, Gênesis, Salmos" autocomplete="off"><div class="testament-groups"><details class="book-testament"><summary>Antigo Testamento <small>'+oldBooks.length+' livros</small></summary>'+list(oldBooks)+'</details><details class="book-testament"><summary>Novo Testamento <small>'+newBooks.length+' livros</small></summary>'+list(newBooks)+'</details><p class="book-no-results" hidden>Nenhum livro encontrado com esse nome.</p></div></section>';
}
function searchScreen() {
 const form='<form id="search" class="searchform"><label class="sr-only" for="query">'+(query?'Refinar ou iniciar outra busca':'Palavras, referências, temas ou situações bíblicas')+'</label><div class="searchbox">'+icon('search')+'<input id="query" name="query" type="search" maxlength="280" placeholder="Ex.: Bodas de Caná, João 2,1-11 ou preocupação" value="'+esc(query)+'" required>'+'</div><div class="search-actions'+(query?' has-return':'')+'"><button class="primary search-submit">'+icon('search')+'Buscar</button>'+(query?'<a class="themes-return" href="#sugestoes">Temas sugeridos</a>':'')+'</div></form>';
 if (!query) return '<h1>Encontre uma passagem</h1><p class="lede">Busque por palavras, referências, temas ou situações bíblicas.</p>'+form+historySection()+homeBooksSection();
 const items=results.map(p=>'<article class="card"><h2>'+esc(reference(p))+'</h2>'+ (p.text&&p.translation?'<blockquote class="verse-preview">'+esc(p.text)+'</blockquote>':'')+'<small class="context-label">Resumo:</small><p class="context-text">'+esc(p.summary)+'</p><div class="actions">'+button('Ler capítulo','read','read-action','data-id="'+esc(p.id)+'"')+button(icon('bookmark')+'Salvar','save','save-action','data-id="'+esc(p.id)+'"')+'</div></article>').join('');
 const translation=results.find(item=>item.translation)?.translation;
 const credit=translation?'<p class="translation-credit">'+esc(translation)+'</p>':'';
 return '<h1>Resultados da pesquisa para <span class="search-term">“'+esc(query)+'”</span></h1>'+credit+'<section class="suggest" aria-live="polite"><div class="results-heading"><h2>Passagens encontradas</h2>'+button('Nova busca','reset','link')+'</div>'+(loadingSearch?'<p>Buscando passagens…</p>':searchError?empty('A pesquisa falhou. Tente novamente.'):items||empty('Nenhuma boa correspondência. Tente uma referência, um tema ou outras palavras.'))+'</section>';
}
async function runSearch(value) {
 const clean=value.trim();
 if(!clean) return;
 const version=++searchVersion;
 passage=null; query=clean; results=[]; searchError=false; loadingSearch=true; render();
 try { const found=await search(clean); if(version===searchVersion) results=found; }
 catch { if(version===searchVersion) searchError=true; }
 finally { if(version===searchVersion){loadingSearch=false;render();focusHeading();} }
}
function chapterArrowNav(p) {
 if(!chapterOnly||!chapterCount)return '';
 const before=p.chapter<=1?'disabled':'';
 const after=p.chapter>=chapterCount?'disabled':'';
 const left='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>';
 const right='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>';
 return '<div class="chapter-arrow-nav" aria-label="Navegação entre capítulos">'+button(left,'previous-chapter','chapter-arrow','aria-label="Capítulo anterior" title="Capítulo anterior" '+before)+button(right,'next-chapter','chapter-arrow','aria-label="Próximo capítulo" title="Próximo capítulo" '+after)+'</div>';
}
function reading() {
 const p=passage;
 return bookBreadcrumb({id:p.bookId,name:p.book},p.chapter)+'<div class="chapter-heading-row"><h1>'+esc(p.book)+' '+p.chapter+'</h1>'+chapterArrowNav(p)+'</div>'+
 (chapter?'<p class="translation-credit">'+esc(chapter.translation)+'</p>'+(chapterOnly?'<p class="chapter-swipe-hint">Deslize para a direita ou esquerda para mudar de capítulo.</p>':'')+'<section class="chapter-text">'+chapter.verses.map(v=>(v.heading?'<h2 class="passage-heading">'+esc(v.heading)+'</h2>':'')+'<p class="chapter-verse'+(!chapterOnly&&v.number>=p.start&&v.number<=p.end?' highlight':'')+'"><button type="button" class="verse-select" data-action="toggle-verse" data-verse="'+v.number+'" aria-pressed="'+String(selectedVerses.has(v.number))+'"><sup>'+v.number+'</sup> '+esc(v.text)+'</button></p>').join('')+'</section>'+(selectedVerses.size?'<div class="verse-selection-actions"><span>'+selectedVerses.size+' '+(selectedVerses.size===1?'versículo selecionado':'versículos selecionados')+'</span>'+button(icon('bookmark')+'Salvar','save-selection','save-action')+button('Limpar seleção','clear-verse-selection','link')+'</div>':''):'<p class="muted">O texto da Bíblia Ave-Maria aguarda uma fonte autorizada.</p><div class="highlight"><h2>'+esc(reference(p))+'</h2><small>Resumo editorial · demonstração</small><p>'+esc(p.summary)+'</p></div>')+
 '<div class="actions chapter-actions">'+button(icon('bookmark')+'Salvar','save','save-action','data-id="'+esc(p.id)+'"')+button('Copiar citação','copy','copy-action',p.text&&p.translation?'':'disabled')+'</div>';
}
function googleButton() {
 return button(authLoading?'Carregando…':'Continuar com Google','login','primary',authLoading?'disabled':'')+ (accountError?'<p class="error">'+esc(accountError)+'</p>':!account.configured?'<p class="muted">O login com Google aguarda configuração.</p>':'');
}
function profileScreen() {
 return '<h1>Perfil</h1>'+(user?'<section class="empty">'+(safePhoto(user.user_metadata.avatar_url)?'<img alt="" class="avatar" referrerpolicy="no-referrer" src="'+esc(user.user_metadata.avatar_url)+'">':'')+'<h2>'+esc(user.user_metadata.full_name||'Minha conta')+'</h2><p>'+esc(user.email)+'</p><p class="muted">'+(userRole==='admin'?'Administrador do site.':'Seus temas e anotações são privados.')+'</p>'+button('Sair','logout','')+'</section>':'<p class="lede">Entre para guardar seus temas e anotações.</p>'+googleButton());
}
function suggestionsScreen() {
 const groups=[
  {title:'Emoções e momentos difíceis',values:['ansiedade e medo','desânimo','ira e impaciência','luto e saudade','solidão','consolo sofrimento']},
  {title:'Fé e vida espiritual',values:['fé','esperança','perdão','gratidão','coragem']},
  {title:'Relacionamentos e escolhas',values:['família','decisões']}
 ];
 return '<h1>Temas sugeridos</h1><p class="lede suggestion-intro">Escolha um tema para encontrar passagens relacionadas.</p><div class="suggestion-groups">'+groups.map(group=>'<section class="suggestion-group"><h2>'+esc(group.title)+'</h2><div class="suggestion-group-list">'+suggestions.filter(item=>group.values.includes(item.value)).map(item=>'<a class="suggestion-link" href="#buscar?tema='+encodeURIComponent(item.value)+'">'+esc(item.label)+'</a>').join('')+'</div></section>').join('')+'</div>';
}
function annotationReference(item) {
 return item.chapter?item.book_name+' '+item.chapter+(item.verse?', '+item.verse:''):item.book_name;
}
function annotationsScreen() {
 if(!user) return '<h1>Anotações</h1><p class="lede">Entre para acessar suas anotações.</p>'+googleButton();
 const savedItems=themes.flatMap(theme=>theme.saved.filter(p=>p.note&&p.note.trim()).map(p=>({theme,p})));
 const freeItems=standaloneAnnotations.map(item=>'<article class="annotation-item free-annotation"><div class="saved-passage-heading"><h2>'+esc(annotationReference(item))+'</h2><span class="collection-label">'+esc(item.chapter?'Anotação bíblica':'Sobre o livro')+'</span></div><p class="note">'+esc(item.content)+'</p><div class="actions">'+button('Editar anotação','edit-annotation','link','data-id="'+esc(item.id)+'"')+'</div></article>').join('');
 const savedNotes=savedItems.map(({theme,p})=>'<article class="annotation-item"><div class="saved-passage-heading"><h2>'+button(esc(p.reference),'read','passage-reference','data-id="'+esc(p.passage_id)+'" aria-label="Abrir '+esc(p.reference)+'"')+'</h2><span class="collection-label">'+esc(theme.name)+'</span></div><p class="note">'+esc(p.note)+'</p><div class="actions">'+button('Editar anotação','note','link','data-id="'+esc(p.id)+'"')+'</div></article>').join('');
 const create=button('＋ Nova anotação','create-annotation','primary',annotationTableReady?'':'disabled title="Ative a tabela de anotações no Supabase"');
 const setupNotice=annotationTableReady?'':'<p class="annotation-setup-notice">Para ativar as anotações independentes, é necessário executar o arquivo <strong>supabase/annotations.sql</strong> no SQL Editor do Supabase.</p>';
 return '<div class="heading"><h1>Anotações</h1>'+create+'</div>'+setupNotice+
 (freeItems?'<section class="annotation-section"><h2>Anotações por livro</h2><div class="annotation-list">'+freeItems+'</div></section>':'')+
 (savedNotes?'<section class="annotation-section"><h2>Anotações das passagens salvas</h2><div class="annotation-list">'+savedNotes+'</div></section>':'')+
 (freeItems||savedNotes?'':empty('Suas anotações aparecerão aqui. Você pode começar com uma nota sobre um livro inteiro ou registrar capítulo e versículo.'));
}
function annotationDialog(existing=null) {
 if(!bookCatalog){notify('Carregando os livros da Bíblia. Tente novamente em instantes.');loadBookCatalog();return;}
 const options=bookCatalog.map(book=>'<option value="'+esc(book.id)+'" '+(existing?.book_id===book.id?'selected':'')+'>'+esc(book.name)+'</option>').join('');
 const body='<div><label for="annotation-book">Livro</label><select id="annotation-book" name="book_id" required><option value="">Selecione um livro</option>'+options+'</select></div><div class="annotation-location-fields"><div><label for="annotation-chapter">Capítulo <small>(opcional)</small></label><input id="annotation-chapter" name="chapter" type="number" min="1" value="'+esc(existing?.chapter??'')+'" placeholder="Ex.: 1"></div><div><label for="annotation-verse">Versículo <small>(opcional)</small></label><input id="annotation-verse" name="verse" type="number" min="1" value="'+esc(existing?.verse??'')+'" placeholder="Ex.: 4"></div></div><div><label for="annotation-content">Anotação</label><textarea id="annotation-content" name="content" maxlength="10000" rows="12" placeholder="Escreva suas observações, curiosidades ou ideias..." required>'+esc(existing?.content??'')+'</textarea></div>';
 dialog(existing?'Editar anotação':'Nova anotação',body,async data=>{
  const book=bookCatalog.find(item=>item.id===data.get('book_id'));
  const chapterText=String(data.get('chapter')||'').trim();
  const verseText=String(data.get('verse')||'').trim();
  const chapterNumber=chapterText?Number(chapterText):null;
  const verseNumber=verseText?Number(verseText):null;
  const content=String(data.get('content')||'').trim();
  if(!book) throw formError('Selecione um livro da Bíblia.');
  if(chapterNumber&&(!Number.isInteger(chapterNumber)||chapterNumber<1||chapterNumber>book.chapterCount)) throw formError('Informe um capítulo válido para '+book.name+'.');
  if(verseNumber&&(!Number.isInteger(verseNumber)||verseNumber<1)) throw formError('Informe um versículo válido.');
  if(verseNumber&&!chapterNumber) throw formError('Para informar o versículo, preencha também o capítulo.');
  if(!content) throw formError('Escreva o texto da anotação.');
  const row={user_id:user.id,book_id:book.id,book_name:book.name,chapter:chapterNumber,verse:verseNumber,content,updated_at:new Date().toISOString()};
  if(existing) await account.updateAnnotation(existing.id,row); else await account.createAnnotation(row);
  await refresh();sheet.close();notify(existing?'Anotação atualizada.':'Anotação criada.');
 },existing?'Salvar alterações':'Salvar anotação');
}
function safePhoto(url) {
 try{return new URL(url).protocol==='https:';}catch{return false;}
}
function themesScreen() {
 const selected=themes.find(t=>t.id===themeId);
 if(user&&selected) return button('Voltar às coleções','theme-back','collection-back')+'<h1 style="color:'+collectionColor(selected)+'">'+esc(selected.name)+'</h1><div class="actions">'+button('Alterar cor','color','')+button('Renomear coleção','rename','')+button('Excluir coleção','delete','link')+'</div>'+
 (selected.saved.length?selected.saved.map(p=>'<article class="card"><h2>'+esc(p.reference)+'</h2>'+(passagePreview(p)?'<p class="saved-preview">'+esc(passagePreview(p))+'</p>':'')+(p.note?'<small>Anotação pessoal</small><p class="note">'+esc(p.note)+'</p>':'<p class="muted">Sem anotação.</p>')+'<div class="actions">'+button('Ler capítulo','read','link','data-id="'+esc(p.passage_id)+'"')+button('Editar anotação','note','', 'data-id="'+esc(p.id)+'"')+button('Remover passagem','remove','link','data-id="'+esc(p.id)+'"')+'</div></article>').join(''):empty('Esta coleção ainda não tem passagens.'));
 const savedCount=user?themes.reduce((total,theme)=>total+theme.saved.length,0):0;
 const savedAccess=button(icon('bookmark')+'<span><span class="collection-name">Passagens salvas</span><small>'+(user?savedCount+' '+(savedCount===1?'passagem':'passagens'):'Entre para consultar suas passagens')+'</small></span><span aria-hidden="true" style="flex:0">›</span>','open-saved','folder','aria-label="Abrir passagens salvas"');
 return '<div class="heading"><h1>Minhas Coleções</h1>'+button(icon('plus'),'create','primary','aria-label="Criar coleção"')+'</div>'+
 (!user?'<p class="muted">Entre para criar coleções e guardar suas passagens.</p>'+googleButton():(themes.length?'<div class="collection-list">'+themes.map((t,i)=>button(icon('folder')+'<span><span class="collection-name" style="color:'+collectionColor(t,i)+'">'+esc(t.name)+'</span><small>'+t.saved.length+' '+(t.saved.length===1?'passagem':'passagens')+'</small></span><span aria-hidden="true" style="flex:0">›</span>','theme','folder','data-id="'+esc(t.id)+'"')).join('')+'</div>':'<div class="empty"><p>Crie sua primeira coleção para organizar suas passagens.</p>'+button('Criar coleção','create','primary')+'</div>'))+
 '<div class="saved-access">'+savedAccess+'</div>';
}
function savedPassagesScreen() {
 const savedRows=user?themes.flatMap(theme=>theme.saved.map(p=>({theme,p}))):[];
 const entries=savedRows.map(({theme,p})=>'<article class="card saved-library-card"><div class="saved-library-heading"><h2>'+button(esc(p.reference),'read','passage-reference','data-id="'+esc(p.passage_id)+'" aria-label="Abrir '+esc(p.reference)+'"')+'</h2><span class="collection-label" style="color:'+collectionColor(theme)+'">'+esc(theme.name)+'</span></div>'+(passagePreview(p)?'<p class="saved-preview">'+esc(passagePreview(p))+'</p>':'')+'</article>').join('');
 return button('Voltar às coleções','saved-back','link back')+'<h1>Passagens salvas</h1>'+(user?(entries||empty('As passagens que você salvar nas coleções aparecerão aqui.')):'<p class="muted">Entre para consultar as passagens salvas nas suas coleções.</p>'+googleButton());
}
function dialog(title,body,onSubmit,submit='Salvar') {
 sheet.innerHTML='<form><h2 id="sheet-title">'+esc(title)+'</h2>'+body+'<p class="error" role="alert"></p><div class="actions"><button type="button" data-action="close">Cancelar</button>'+(onSubmit?'<button class="primary" type="submit">'+submit+'</button>':'')+'</div></form>';
 if(!sheet.open) sheet.showModal();
 if(!onSubmit) return;
 sheet.querySelector('form').onsubmit=async event=>{
  event.preventDefault();
  const form=event.currentTarget;
  const errorBox=form.querySelector('.error');
  const controls=[...form.querySelectorAll('button')].filter(b=>!b.disabled);
  controls.forEach(b=>b.disabled=true);
  errorBox.textContent='';
  try { await onSubmit(new FormData(form)); }
  catch(error) {errorBox.textContent=error.userMessage||'Não foi possível concluir. Tente novamente.';}
  finally {controls.forEach(b=>b.disabled=false);}
 };
}
const passagePreviewCache=new Map();
function passagePreview(p){const text=String(p.preview||'').replace(/\s+/g,' ').trim();return text.length>230?text.slice(0,227).trimEnd()+'…':text}
function loadSavedPreviews(snapshot){
 const rows=snapshot.flatMap(theme=>theme.saved);
 Promise.all(rows.map(async saved=>{if(!passagePreviewCache.has(saved.passage_id))passagePreviewCache.set(saved.passage_id,getPassage(saved.passage_id).then(p=>p?.text||'').catch(()=>''));saved.preview=await passagePreviewCache.get(saved.passage_id)})).then(()=>{if(themes===snapshot&&tab==='temas')render()});
}
async function refresh() {
 themes=await account.listThemes();
 try {standaloneAnnotations=await account.listAnnotations();annotationTableReady=true;}
 catch(error) {
  const missing=error.code==='42P01'||error.code==='PGRST205'||/annotations.*(does not exist|schema cache)|could not find the table/i.test(error.message||'');
  if(!missing) throw error;
  standaloneAnnotations=[];annotationTableReady=false;
 }
 const snapshot=themes;render();loadSavedPreviews(snapshot);
}
function pending(intent) {
 dialog('Entre para continuar','<p>Entre para guardar suas passagens, temas e anotações.</p>'+googleButton());
 const loginButton=sheet.querySelector('[data-action=login]');
 loginButton.dataset.intent=JSON.stringify(intent);
}
function selectedTheme() {return themes.find(t=>t.id===themeId);}
function formError(userMessage) {return Object.assign(new Error(userMessage),{userMessage});}
function themeDialog(existing,saveDraft) {
 dialog(existing?'Renomear tema':'Criar tema','<div><label for="theme-name">Nome do tema</label><input id="theme-name" name="name" maxlength="100" value="'+esc(existing?.name)+'" required></div>',async data=>{
  const name=data.get('name').trim();
  if(!name) throw formError('Digite o nome do tema.');
  const created=existing?await account.renameTheme(existing.id,name):await account.createTheme(user.id,name);
  await refresh();
  if(saveDraft){saveDraft.selected.add(created.id);saveDialog(saveDraft);}
  else{sheet.close();notify(existing?'Tema renomeado.':'Tema criado.');}
 },existing?'Salvar':'Criar tema');
 if(saveDraft) {
  const back=sheet.querySelector('[data-action=close]');
  back.onclick=event=>{event.stopPropagation();saveDialog(saveDraft);};
  sheet.oncancel=event=>{event.preventDefault();saveDialog(saveDraft);};
 }
}
let draft;
function saveDialog(current) {
 draft=current;
 sheet.oncancel=null;
 const passages=draft.passages?.length?draft.passages:[draft.p];
 const references=passages.map(reference).join('; ');
 const checks=themes.map(t=>{
  const existingCount=passages.filter(p=>t.saved.some(v=>v.passage_id===p.id)).length;
  const alreadyAll=existingCount===passages.length;
  const checked=alreadyAll||draft.selected.has(t.id)||existingCount>0;
  return '<label class="check"><input type="checkbox" name="theme" value="'+esc(t.id)+'" '+(checked?'checked ':'')+(alreadyAll?'disabled':'')+'>'+esc(t.name)+(alreadyAll?' · já salva':existingCount?' · parte já salva':'')+'</label>';
 }).join('');
 dialog('Salvar em uma coleção','<p class="muted">'+esc(references)+'</p><div>'+checks+'</div>'+button('Criar nova coleção','create-in-save','link')+'<div><label for="personal-note">Anotação pessoal (opcional)</label><textarea id="personal-note" name="note" maxlength="10000">'+esc(draft.note||'')+'</textarea></div>',async data=>{
  const selected=data.getAll('theme');
  if(!selected.length) throw formError('Selecione pelo menos uma coleção nova para esta passagem.');
  await account.savePassage(selected.flatMap(theme=>passages.map(p=>({theme_id:theme,passage_id:p.id,reference:reference(p),note:data.get('note').trim()}))));
  selectedVerses.clear();
  await refresh();
  sheet.close();notify('Passagem salva na coleção.');
 });
}
function selectedVersePassages(){
 if(!chapter||!passage||!selectedVerses.size)return [];
 const sorted=[...selectedVerses].sort((a,b)=>a-b),groups=[];
 for(const number of sorted){const last=groups.at(-1);if(last&&number===last.end+1)last.end=number;else groups.push({start:number,end:number});}
 return groups.map(group=>{
  const verses=chapter.verses.filter(v=>v.number>=group.start&&v.number<=group.end);
  return {id:'matos:'+passage.bookId+':'+passage.chapter+':'+group.start+':'+group.end,book:passage.book,bookId:passage.bookId,chapter:passage.chapter,start:group.start,end:group.end,text:verses.map(v=>v.text).join(' '),translation:chapter.translation};
 });
}
async function read(p,from) {
 if(!p) {notify('Esta passagem não está na base atual.');return;}
 returnFromChapter=from;chapter=null;chapterOnly=false;selectedVerses.clear();passage=p;rememberSearch(reference(p));navigate('buscar');render();window.scrollTo(0,0);focusHeading();
 try {const loaded=await getChapter(p);if(passage===p&&loaded){chapter=loaded;render();}}
 catch {notify('Não foi possível carregar o capítulo.');}
}
async function act(b) {
 const action=b.dataset.action;
 const id=b.dataset.id;
 const t=selectedTheme();
 const p=id?await getPassage(id):null;
 switch(action) {
 case 'previous-chapter': moveChapter(-1);break;
 case 'next-chapter': moveChapter(1);break;
 case 'home': passage=null;chapter=null;chapterOnly=false;query='';results=[];loadingSearch=false;searchError=false;navigate('buscar');render();window.scrollTo(0,0);focusHeading();break;
 case 'reload-books': catalogError=false;loadBookCatalog();break;
 case 'reset': searchVersion++;loadingSearch=false;query='';results=[];render();main.querySelector('input')?.focus();break;
 case 'clear-search': query='';results=[];searchError=false;render();main.querySelector('#query')?.focus();break;
 case 'suggest': if(sheet.open) sheet.close();passage=null;chapter=null;chapterOnly=false;tab='buscar';navigate('buscar');await runSearch(b.dataset.value);break;
 case 'suggest-more': dialog('Sugestões de pesquisa','<div class="chips">'+suggestions.map(item=>button(item.label,'suggest','', 'data-value="'+esc(item.value)+'"')).join('')+'</div>');break;
 case 'history': {const found=await search(b.dataset.value);if(found[0])await read(found[0],'buscar');else notify('Não foi possível reabrir essa passagem.');break;}
 case 'clear-history': recentSearches=[];try{localStorage.removeItem(searchHistoryKey);}catch{}render();notify('Histórico de pesquisas limpo.');break;
 case 'read': await read(p,tab);break;
 case 'back': passage=null;navigate(returnFromChapter==='temas'?'temas':returnFromChapter==='anotacoes'?'anotacoes':'buscar');render();focusHeading();break;
 case 'copy': if(passage?.text&&passage.translation){await navigator.clipboard.writeText(passage.text+' — '+reference(passage)+' · '+passage.translation);notify('Citação copiada.');}break;
 case 'save': if(p){if(!user) pending({type:'save',id,query,reading:!!passage});else saveDialog({p,selected:new Set(),note:''});}break;
 case 'toggle-verse': {const number=Number(b.dataset.verse);if(selectedVerses.has(number))selectedVerses.delete(number);else selectedVerses.add(number);render();main.querySelector('[data-action="toggle-verse"][data-verse="'+number+'"]').focus({preventScroll:true});break;}
 case 'clear-verse-selection': selectedVerses.clear();render();break;
 case 'save-selection': {const passages=selectedVersePassages();if(!passages.length)break;if(!user)pending({type:'save-selection',ids:passages.map(item=>item.id),query});else saveDialog({passages,selected:new Set(),note:''});break;}
 case 'theme': themeId=id;render();focusHeading();break;
 case 'open-saved': navigate('passagens');break;
 case 'saved-back': navigate('temas');break;
 case 'theme-back': themeId=null;render();focusHeading();break;
 case 'create': if(user) themeDialog();else pending({type:'create'});break;
 case 'rename': if(t) themeDialog(t);break;
 case 'color': if(t) dialog('Cor da coleção','<div><label for="theme-color">Escolha uma cor para o nome desta coleção</label><input id="theme-color" name="color" type="color" value="'+collectionColor(t)+'" required></div>',async data=>{saveCollectionColor(t.id,data.get('color'));render();sheet.close();notify('Cor da coleção atualizada.');});break;
 case 'create-in-save': {
  const data=new FormData(sheet.querySelector('form'));
  draft.selected=new Set(data.getAll('theme'));draft.note=data.get('note');
  themeDialog(null,draft);break;
 }
 case 'delete': if(t) dialog('Excluir tema','<p>Excluir <strong>'+esc(t.name)+'</strong> remove sua organização e as anotações deste tema. Sua conta e os registros de outros temas serão preservados.</p>',async()=>{await account.deleteTheme(t.id);themeId=null;await refresh();sheet.close();notify('Tema excluído.');},'Excluir tema');break;
 case 'remove': dialog('Remover passagem','<p>A passagem e a anotação serão removidas deste tema. Outros temas serão preservados.</p>',async()=>{await account.removePassage(id);await refresh();sheet.close();notify('Passagem removida.');},'Remover passagem');break;
 case 'create-annotation': if(user&&annotationTableReady) annotationDialog();break;
 case 'edit-annotation': {const item=standaloneAnnotations.find(note=>note.id===id);if(item)annotationDialog(item);break;}
 case 'note': {
  const noteOwner=themes.find(theme=>theme.saved.some(v=>v.id===id));
  const saved=noteOwner?.saved.find(v=>v.id===id);
  if(saved) dialog('Editar anotação','<label for="edit-note">Anotação pessoal</label><textarea id="edit-note" name="note" maxlength="10000">'+esc(saved.note)+'</textarea>',async data=>{await account.updateNote(id,data.get('note').trim());await refresh();sheet.close();notify('Anotação atualizada.');});
  break;
 }
 case 'close': sheet.close();break;
 case 'login':
  if(!account.configured){notify('O login com Google aguarda configuração.');if(sheet.open) sheet.querySelector('.error').textContent='O login com Google aguarda configuração.';break;}
  b.disabled=true;b.textContent='Conectando…';
  try{
   sessionStorage.setItem('minha-biblia-retorno',b.dataset.intent||JSON.stringify({type:'profile',query}));
   await account.login();
  }catch{b.disabled=false;b.textContent='Continuar com Google';notify('Falha ao iniciar o login. Tente novamente.');if(sheet.open)sheet.querySelector('.error').textContent='Falha ao iniciar o login. Tente novamente.';}
  break;
 case 'logout': await account.logout();user=null;userRole='user';themes=[];themeId=null;sessionStorage.removeItem('minha-biblia-retorno');render();notify('Você saiu da conta.');break;
 }
}
document.addEventListener('input',event=>{
 if(event.target.id!=='book-filter')return;
 const query=searchKey(event.target.value);
 const groups=[...main.querySelectorAll('.book-testament')];
 let visible=0;
 for(const group of groups){let count=0;for(const link of group.querySelectorAll('[data-book-name]')){const match=!query||link.dataset.bookName.includes(query);link.hidden=!match;if(match)count++;}group.open=Boolean(query&&count);visible+=count;}
 const empty=main.querySelector('.book-no-results');if(empty)empty.hidden=visible!==0;
});
const extraMenu=document.querySelector('#extra-menu');
document.addEventListener('click',event=>{if(!extraMenu?.open||event.target.closest('#extra-menu summary'))return;extraMenu.open=false;});
document.addEventListener('click',event=>{if(fontPicker?.open&&!fontPicker.contains(event.target))fontPicker.open=false;});
let chapterSwipeStart=null;
main.addEventListener('touchstart',event=>{
 if(!window.matchMedia('(max-width: 650px)').matches||tab!=='capitulo'||!chapterOnly||event.touches.length!==1){chapterSwipeStart=null;return;}
 if(event.target.closest('a,input,textarea,button:not(.verse-select)')){chapterSwipeStart=null;return;}
 chapterSwipeStart={x:event.touches[0].clientX,y:event.touches[0].clientY};
},{passive:true});
main.addEventListener('touchend',event=>{
 if(!chapterSwipeStart||tab!=='capitulo'||!chapterOnly){chapterSwipeStart=null;return;}
 const dx=event.changedTouches[0].clientX-chapterSwipeStart.x;
 const dy=event.changedTouches[0].clientY-chapterSwipeStart.y;
 chapterSwipeStart=null;
 if(Math.abs(dx)<72||Math.abs(dx)<Math.abs(dy)*1.35)return;
 moveChapter(dx<0?1:-1);
},{passive:true});
document.addEventListener('click',event=>{
 const collectionsLink=event.target.closest('nav a[href="#temas"]');
 if(collectionsLink){themeId=null;if(location.hash==='#temas'){event.preventDefault();render();window.scrollTo(0,0);focusHeading();return;}}
 const searchLink=event.target.closest('nav a[href="#buscar"]');
 if(searchLink){
  event.preventDefault();
  passage=null;chapter=null;chapterOnly=false;query='';results=[];loadingSearch=false;searchError=false;
  navigate('buscar');render();window.scrollTo(0,0);main.querySelector('#query')?.focus();
  return;
 }
 const brand=event.target.closest('.brand');
 if(brand){
  event.preventDefault();
  passage=null;chapter=null;chapterOnly=false;query='';results=[];loadingSearch=false;searchError=false;
  navigate('buscar');render();window.scrollTo(0,0);main.querySelector('#query')?.focus();
  return;
 }
 const b=event.target.closest('button[data-action]');
 if(b&&!b.disabled&&!main.contains(b)) act(b).catch(()=>notify('Não foi possível concluir. Tente novamente.'));
});
document.addEventListener('submit',event=>{
 if(event.target.id!=='search')return;
 event.preventDefault();runSearch(new FormData(event.target).get('query'));
});
sheet.addEventListener('close',()=>{sheet.oncancel=null;});
async function boot() {
 route();
 if(!account.configured)return;
 const raw=sessionStorage.getItem('minha-biblia-retorno');
 const intent=raw?JSON.parse(raw):null;
 const callbackError=new URLSearchParams(location.search).get('error')||new URLSearchParams(location.hash.slice(1)).get('error');
 try {
  user=await account.connect();
  if(user){await account.profile(user);try{userRole=await account.getRole(user.id);}catch{userRole='user';}await refresh();}
 }catch{accountError='Não foi possível conectar à conta. Tente novamente.';user=null;}
 authLoading=false;
 if(intent?.query) await runSearch(intent.query);
 if(callbackError) notify(callbackError==='access_denied'?'Entrada cancelada.':'Não foi possível entrar com Google.');
 if(user&&intent){
  sessionStorage.removeItem('minha-biblia-retorno');
  if(intent.type==='save'){
   const p=await getPassage(intent.id);
   if(p){if(intent.reading)await read(p,'buscar');saveDialog({p,selected:new Set(),note:''});}
  }else if(intent.type==='save-selection'){
   const passages=(await Promise.all((intent.ids||[]).map(getPassage))).filter(Boolean);
   if(passages.length)saveDialog({passages,selected:new Set(),note:''});
  }else if(intent.type==='create'){navigate('temas');themeDialog();}
  else navigate('perfil');
 }
 render();
}
boot().catch(()=>{authLoading=false;accountError='Não foi possível conectar à conta.';render();});
