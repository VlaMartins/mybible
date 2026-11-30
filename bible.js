// Resumos editoriais próprios. A base licenciada pode ser fornecida por bible-source.js.
import { loadBible } from './bible-source.js';
const examples = [
 ['rm-5-3-5','Romanos','rm rom',5,3,5,'Paulo relaciona as tribulações, a perseverança e a esperança ao amor de Deus.','esperança perseverança dificuldade tribulação sofrimento'],
 ['rm-15-13','Romanos','rm rom',15,13,13,'Paulo pede que Deus encha a comunidade de alegria e paz na fé, para que cresça na esperança.','esperança confiança alegria paz'],
 ['mt-18-21-22','Mateus','mt mat',18,21,22,'Pedro pergunta quantas vezes deve perdoar. Jesus responde de modo a afastar a ideia de limitar o perdão.','perdão perdoar mágoa reconciliação setenta vezes sete'],
 ['lc-15-11-32','Lucas','lc luc',15,11,32,'Na parábola do filho pródigo, o pai acolhe o filho que volta para casa e convida o irmão mais velho a alegrar-se.','perdão misericórdia reconciliação família filho pródigo arrependimento'],
 ['hb-11-1','Hebreus','hb hebr',11,1,1,'O capítulo começa apresentando a fé e relembra pessoas que confiaram em Deus.','fé crer confiança acreditar'],
 ['mc-9-24','Marcos','mc mar',9,24,24,'O pai de um menino pede a Jesus que o ajude em sua falta de fé.','fé acreditar dúvida incredulidade eu creio'],
 ['jo-3-16','João','jo jn',3,16,16,'No encontro com Nicodemos, Jesus fala do amor de Deus pelo mundo e da vida eterna.','amor salvação filho unigênito vida eterna fé'],
 ['jo-2-1-11','João','jo jn',2,1,11,'Nas bodas de Caná, Jesus realiza seu primeiro sinal ao transformar água em vinho.','bodas de cana cana canaã caná bodas casamento festa noiva noivo núpcias galileia vinho água agua primeiro milagre sinal jesus maria'],
 ['jo-8-31-32','João','jo jn',8,31,32,'Jesus associa a liberdade a permanecer em sua palavra e conhecer a verdade.','a verdade vos libertará verdade liberdade libertar livres'],
 ['jo-11-25-26','João','jo jn',11,25,26,'Antes da ressurreição de Lázaro, Jesus conversa com Marta sobre a ressurreição e a vida.','luto morte perdeu pessoa consolar consolo falecimento ressurreição saudade'],
 ['ap-21-4','Apocalipse','ap apoc',21,4,4,'Na visão da nova criação, desaparecem o luto, a morte e a dor.','luto morte perdeu pessoa consolar consolo conforto lágrimas dor esperança'],
 ['is-55-10-11','Isaías','is isa',55,10,11,'A chuva que fecunda a terra é imagem da eficácia da palavra de Deus, que realiza sua missão.','palavra não voltar vazia retorna volta efeito cumpre chuva'],
 ['is-41-10','Isaías','is isa',41,10,10,'Isaías transmite uma palavra de confiança: Deus acompanha seu povo e o fortalece.','ansiedade medo temor preocupação receio coragem confiança'],
 ['ps-41-6','Salmos','sl sal',41,6,6,'O salmista reconhece a tristeza que sente e dirige a si mesmo um convite à esperança em Deus.','desânimo desanimo tristeza abatimento angustia esperança'],
 ['eph-4-26','Efésios','ef efes',4,26,26,'Paulo orienta a comunidade a lidar com a ira sem deixar que ela conduza ao pecado.','ira raiva impaciência impaciencia irritação controlar conflitos'],
 ['pr-15-1','Provérbios','pr prov',15,1,1,'O provérbio destaca como uma resposta serena pode acalmar um conflito.','ira raiva impaciência impaciencia irritação calma conflito'],
 ['ps-26-10','Salmos','sl sal',26,10,10,'O salmista expressa confiança de que o Senhor o acolhe mesmo diante do abandono.','solidão solidao abandono acolhimento companhia'],
 ['1ts-5-18','1 Tessalonicenses','1ts 1 tess',5,18,18,'Paulo recomenda a gratidão em todas as circunstâncias, como parte da vida comunitária em Cristo.','gratidão gratidao agradecer agradecimento reconhecimento'],
 ['pr-3-5-6','Provérbios','pr prov',3,5,6,'O texto convida a confiar em Deus e a buscar sua orientação nos caminhos da vida.','decisões decisão escolher escolha direção caminho discernimento'],
 ['js-1-9','Josué','js jos',1,9,9,'Josué recebe o chamado à coragem e a lembrança de que Deus estará com ele.','coragem força força interior medo desânimo desanimo confiança'],
 ['mt-11-28-30','Mateus','mt mat',11,28,30,'Jesus chama a si os que estão cansados e sobrecarregados e lhes oferece descanso.','consolo sofrimento cansado cansaço desânimo desanimo aflição tristeza ansiedade']
].map(([id,book,aliases,chapter,start,end,summary,keywords])=>({id,book,aliases,chapter,start,end,summary,keywords}));

export const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export const reference = p => p.book+' '+p.chapter+','+p.start+(p.start===p.end?'':'–'+p.end);
export const getPassage = async id => id.startsWith('matos:') ? (await loadBible()).getPassage(id) : examples.find(p=>p.id===id);
const ignored = new Set('a o e as os de da do das dos na no em com um uma para me se que sobre aquele trecho passagem alguem sua por nao'.split(' '));

export async function search(query) {
 const source=await loadBible();
 const direct=source.byReference(query);
 if(direct!==null) return direct;
 const normalized = normalize(query);
 const words = [...new Set(normalized.split(/[^a-z0-9]+/).filter(w=>w && !ignored.has(w)))];
 const curated = examples.map(p=>{
  const terms = normalize(p.keywords).split(' ');
  return {p,score:words.reduce((sum,w)=>sum+(terms.includes(w)?3:0),0)};
 }).filter(r=>r.score>=3 && (words.length<4 || r.score>=6)).sort((a,b)=>b.score-a.score).slice(0,6).flatMap(({p})=>(source.byReference(reference(p))??[]).map(match=>({...match,summary:p.summary})));
 const exact=source.search(query);
 return [...new Map([...curated,...exact].map(p=>[p.id,p])).values()].slice(0,12);
}
export const getChapter = async p => p.bookId ? (await loadBible()).getChapter(p) : null;
export const listBibleBooks = async () => (await loadBible()).listBooks();
export const getBibleBook = async bookId => (await loadBible()).getBook(bookId);
export const listBibleChapters = async bookId => (await loadBible()).listChapters(bookId);
