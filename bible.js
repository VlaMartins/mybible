// Resumos editoriais próprios. A base licenciada pode ser fornecida por bible-source.js.
import { authorizedSource } from './bible-source.js';
const examples = [
 ['rm-5-3-5','Romanos','rm rom',5,3,5,'Paulo relaciona as tribulações, a perseverança e a esperança ao amor de Deus.','esperança perseverança dificuldade tribulação sofrimento'],
 ['rm-15-13','Romanos','rm rom',15,13,13,'Paulo pede que Deus encha a comunidade de alegria e paz na fé, para que cresça na esperança.','esperança confiança alegria paz'],
 ['mt-18-21-22','Mateus','mt mat',18,21,22,'Pedro pergunta quantas vezes deve perdoar. Jesus responde de modo a afastar a ideia de limitar o perdão.','perdão perdoar mágoa reconciliação setenta vezes sete'],
 ['lc-15-11-32','Lucas','lc luc',15,11,32,'Na parábola do filho pródigo, o pai acolhe o filho que volta para casa e convida o irmão mais velho a alegrar-se.','perdão misericórdia reconciliação família filho pródigo arrependimento'],
 ['hb-11-1','Hebreus','hb hebr',11,1,1,'O capítulo começa apresentando a fé e relembra pessoas que confiaram em Deus.','fé crer confiança acreditar'],
 ['mc-9-24','Marcos','mc mar',9,24,24,'O pai de um menino pede a Jesus que o ajude em sua falta de fé.','fé acreditar dúvida incredulidade eu creio'],
 ['jo-3-16','João','jo jn',3,16,16,'No encontro com Nicodemos, Jesus fala do amor de Deus pelo mundo e da vida eterna.','amor salvação filho unigênito vida eterna fé'],
 ['jo-8-31-32','João','jo jn',8,31,32,'Jesus associa a liberdade a permanecer em sua palavra e conhecer a verdade.','a verdade vos libertará verdade liberdade libertar livres'],
 ['jo-11-25-26','João','jo jn',11,25,26,'Antes da ressurreição de Lázaro, Jesus conversa com Marta sobre a ressurreição e a vida.','luto morte perdeu pessoa consolar consolo falecimento ressurreição saudade'],
 ['ap-21-4','Apocalipse','ap apoc',21,4,4,'Na visão da nova criação, desaparecem o luto, a morte e a dor.','luto morte perdeu pessoa consolar consolo conforto lágrimas dor esperança'],
 ['is-55-10-11','Isaías','is isa',55,10,11,'A chuva que fecunda a terra é imagem da eficácia da palavra de Deus, que realiza sua missão.','palavra não voltar vazia retorna volta efeito cumpre chuva']
].map(([id,book,aliases,chapter,start,end,summary,keywords])=>({id,book,aliases,chapter,start,end,summary,keywords}));

export const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export const reference = p => p.book+' '+p.chapter+','+p.start+(p.start===p.end?'':'–'+p.end);
export const getPassage = id => authorizedSource?.getPassage(id) ?? examples.find(p=>p.id===id);
const ignored = new Set('a o e as os de da do das dos na no em com um uma para me se que sobre aquele trecho passagem alguem sua por nao'.split(' '));

export async function search(query) {
 if(authorizedSource) return authorizedSource.search(query);
 const normalized = normalize(query);
 const ref = normalized.match(/^([\p{L}\d. ]+?)\s*(\d+)(?:\s*[:,.]\s*(\d+)(?:\s*[-–]\s*(\d+))?)?$/u);
 if(ref) {
  const [,book,chapter,start,end] = ref;
  return examples.filter(p=>[normalize(p.book),...p.aliases.split(' ')].includes(book.trim().replace(/\./g,'')) && p.chapter===+chapter && (!start || (+start<=p.end && +(end||start)>=p.start)));
 }
 const words = [...new Set(normalized.split(/[^a-z0-9]+/).filter(w=>w && !ignored.has(w)))];
 return examples.map(p=>{
  const terms = normalize(p.keywords).split(' ');
  return {p,score:words.reduce((sum,w)=>sum+(terms.includes(w)?3:0),0)};
 }).filter(r=>r.score>=3 && (words.length<4 || r.score>=6)).sort((a,b)=>b.score-a.score).slice(0,6).map(r=>r.p);
}
export const getChapter = p => authorizedSource?.getChapter(p) ?? null;
