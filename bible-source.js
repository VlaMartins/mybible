const sourceUrl = './biblia-matos-soares-completa.json';
const translation = 'Bíblia Sagrada — Pe. Manuel de Matos Soares';
const fold = value => value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const words = value => fold(value).match(/[a-z0-9]+/g) ?? [];
const bookKey = value => words(value).join('');
const ignoredWords = new Set('a o e as os de da do das dos na no em com um uma para se que sobre aquele trecho passagem alguem sua por vos nao me'.split(' '));
const aliases = {JHN:['Jo','João','Jn'],ISA:['Is','Isaías'],ROM:['Rm','Romanos'],SIR:['Eclo','Sirácida','Eclesiástico'],TOB:['Tb','Tobias'],PSA:['Sl','Salmos']};
const chapterHeadings={MAT:{15:[[1,'Jesus e a tradição judaica'],[21,'A fé da mulher cananeia'],[29,'Jesus cura muitos doentes'],[32,'Jesus alimenta quatro mil pessoas']]}};
let activeSource;
let loading;
export function createBibleSource(data, expectedBooks=73) {
 if (!Array.isArray(data?.books) || data.books.length!==expectedBooks) throw new Error('Quantidade de livros inválida.');
 const books = new Map();
 const bookNames = new Map();
 const index = [];
 for (const entry of data.books) {
  const book={...entry,chapters:{}};
  if (!/^[A-Z0-9]{3}$/.test(book.id) || books.has(book.id) || !book.name || !entry.chapters || !Object.keys(entry.chapters).length) throw new Error('Livro inválido.');
  books.set(book.id,book);
  for (const name of [book.id,book.name,book.slug,book.abbrev,...(aliases[book.id]??[])]) if(name) bookNames.set(bookKey(name),book);
  for (const [chapter,verses] of Object.entries(entry.chapters)) {
   if (!/^[1-9]\d*$/.test(chapter) || !Array.isArray(verses) || !verses.length) throw new Error('Capítulo inválido.');
   const chapterVerses=[];
   book.chapters[chapter]=chapterVerses;
   for (const row of verses) {
    const verse={number:row.number??row.v,text:row.text??row.t,heading:row.heading??row.title??null};
    if (!Number.isInteger(verse.number) || verse.number<1 || typeof verse.text!=='string' || !verse.text.trim()) throw new Error('Versículo inválido.');
    chapterVerses.push(verse);
    index.push({book,chapter:Number(chapter),number:verse.number, normalized:' '+words(verse.text).join(' ')+' '});
   }
   for(const [number,title] of chapterHeadings[book.id]?.[chapter]??[]){const verse=chapterVerses.find(item=>item.number===number);if(verse)verse.heading=title;}
  }
 }
 function passage(book,chapter,start,end) {
  const verses = book.chapters[chapter]?.filter(v=>v.number>=start && v.number<=end);
  if (!verses?.length) return null;
  start=verses[0].number;
  end=verses.at(-1).number;
  return {id:'matos:'+book.id+':'+chapter+':'+start+':'+end,book:book.name,bookId:book.id,chapter,start,end,text:verses.map(v=>v.text).join(' '),translation};
 }
 function byReference(query) {
  const match=fold(query.trim()).match(/^(.+?)\s*(\d+)(?:\s*[:,.]\s*(\d+)(?:\s*[-–]\s*(\d+))?)?$/);
  if (!match) return null;
  const [,name,chapter,start,end]=match;
  const book=bookNames.get(bookKey(name));
  if (!book) return null;
  const verses=book.chapters[+chapter];
  if (!verses?.length) return [];
  if (start && (!verses.some(v=>v.number===+start) || (end && (+end<+start || !verses.some(v=>v.number===+end))))) return [];
  const found=passage(book,+chapter,start?+start:verses[0].number,end?+end:start?+start:verses[0].number);
  return found?[found]:[];
 }
 return {
  byReference,
  search(query) {
   const reference=byReference(query);
   if (reference!==null) return reference;
   const tokens=words(query);
   const terms=[...new Set(tokens.filter(w=>!ignoredWords.has(w)))];
   if(!terms.length) return [];
   const phrase=' '+tokens.join(' ')+' ';
   const requiredMatches=terms.length<=3?terms.length:Math.ceil(terms.length*.75);
   return index.map(row=>{
    const matches=terms.filter(w=>row.normalized.includes(' '+w+' ')).length;
    const exactPhrase=row.normalized.includes(phrase);
    let closePair=true;
    if(terms.length===2 && !exactPhrase) {
     const verseWords=row.normalized.trim().split(' ');
     const first=verseWords.indexOf(terms[0]);
     const second=verseWords.indexOf(terms[1]);
     closePair=first>=0 && second>=0 && Math.abs(first-second)<=4;
    }
    return {row,matches,exactPhrase,closePair};
   }).filter(hit=>hit.matches>=requiredMatches && hit.closePair).sort((a,b)=>Number(b.exactPhrase)-Number(a.exactPhrase)||b.matches-a.matches).slice(0,12).map(({row})=>passage(row.book,row.chapter,row.number,row.number));
  },
  getPassage(id) {
   const match=id.match(/^matos:([A-Z0-9]{3}):(\d+):(\d+):(\d+)$/);
   const book=match&&books.get(match[1]);
   return book?passage(book,+match[2],+match[3],+match[4]):null;
  },
  getChapter(passage) {
   const verses=books.get(passage.bookId)?.chapters[passage.chapter];
   return verses?{translation,verses}:null;
  },
  listBooks() {
   return [...books.values()].map(book=>({id:book.id,name:book.name,chapterCount:Object.keys(book.chapters).length}));
  },
  listChapters(bookId) {
   const book=books.get(bookId);
   return book?Object.keys(book.chapters).map(Number):[];
  },
  getBook(bookId) {
   const book=books.get(bookId);
   return book?{id:book.id,name:book.name,chapterCount:Object.keys(book.chapters).length}:null;
  }
 };
}
export function importBible(data) {
 activeSource=createBibleSource(data);
 return activeSource;
}
export function loadBible() {
 if (activeSource) return Promise.resolve(activeSource);
 if (!loading) loading=fetch(sourceUrl,{signal:AbortSignal.timeout(12000)}).then(response=>{
  if (!response.ok) throw new Error('Base indisponível.');
  return response.json();
 }).then(data=>activeSource??importBible(data)).finally(()=>{loading=null;});
 return loading;
}
