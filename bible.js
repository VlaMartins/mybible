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
 ['mt-11-28-30','Mateus','mt mat',11,28,30,'Jesus chama a si os que estão cansados e sobrecarregados e lhes oferece descanso.','consolo sofrimento cansado cansaço desânimo desanimo aflição tristeza ansiedade'],
 ['gen-1','Gênesis','gen',1,1,5,'Deus cria o céu, a terra e a luz.','criação criar origem começo universo mundo luz'],
 ['gen-7','Gênesis','gen',7,1,5,'Noé entra na arca com sua família antes do dilúvio.','noé noe arca dilúvio inundação enchente animais'],
 ['gen-22','Gênesis','gen',22,1,14,'Abraão parte com Isaac e Deus providencia um cordeiro.','abraão abraao isaac sacrifício cordeiro obediência'],
 ['ex-3','Êxodo','ex',3,1,6,'Moisés encontra Deus na sarça ardente e recebe um chamado.','moisés moises sarça ardente fogo chamado libertação egito'],
 ['ex-14','Êxodo','ex',14,21,31,'O povo atravessa o mar durante a fuga do Egito.','moisés moises mar vermelho atravessar egito faraó fuga'],
 ['1sm-17','1 Samuel','1sm',17,32,50,'Davi enfrenta Golias confiando em Deus.','davi golias gigante coragem batalha vencer'],
 ['dan-6','Daniel','dan',6,16,23,'Daniel é lançado na cova dos leões e permanece protegido.','daniel leões leoes cova proteção oração livramento'],
 ['jn-2','Jonas','jn',2,1,10,'Jonas ora depois de ser engolido por um grande peixe.','jonas baleia peixe engolido mar oração'],
 ['rt-1','Rute','rt',1,16,18,'Rute decide permanecer ao lado de Noemi.','rute noemi família amizade lealdade companheirismo'],
 ['lc-2','Lucas','lc',2,1,20,'Jesus nasce em Belém e é anunciado aos pastores.','nascimento natal manjedoura belém maria josé pastores anjos'],
 ['mt-3','Mateus','mt',3,13,17,'Jesus é batizado por João no rio Jordão.','batismo joão jordão água espírito pomba'],
 ['mt-4','Mateus','mt',4,1,11,'Jesus enfrenta a tentação no deserto e permanece fiel a Deus.','tentação deserto diabo satanás jejum pecado'],
 ['mc-4','Marcos','mc',4,35,41,'Jesus acalma a tempestade enquanto os discípulos temem no barco.','tempestade barco vento ondas medo acalmar acalma acalmou discípulos'],
 ['mt-14','Mateus','mt',14,13,21,'Jesus alimenta uma multidão com cinco pães e dois peixes.','multiplicação pães peixes fome alimentar comida multidão partilha'],
 ['lc-10','Lucas','lc',10,30,37,'Um samaritano socorre um homem ferido à beira do caminho.','bom samaritano próximo ajudar socorrer ferido cuidado compaixão'],
 ['jo-4','João','jo',4,5,26,'Jesus conversa com uma mulher samaritana junto ao poço.','samaritana poço água conversa mulher sede encontro'],
 ['jo-11','João','jo',11,1,44,'Jesus encontra Marta e Maria e ressuscita Lázaro.','lázaro marta maria morte luto choro amigo ressuscitar consolo'],
 ['lc-19','Lucas','lc',19,1,10,'Zaqueu sobe numa árvore para ver Jesus e muda de vida.','zaqueu árvore sicômoro impostos conversão mudança vida'],
 ['lc-22','Lucas','lc',22,14,20,'Na última ceia, Jesus partilha o pão e o cálice.','última ceia pão cálice eucaristia discípulos'],
 ['1rs-18','1 Reis','1rs',18,20,39,'Elias desafia os profetas de Baal e o povo reconhece o Senhor.','elias baal profetas fogo altar ídolos deus verdadeiro'],
 ['mt-21','Mateus','mt',21,1,11,'Jesus entra em Jerusalém acolhido pelo povo com ramos.','entrada jerusalém ramos hosana palmas rei'],
 ['jo-20','João','jo',20,1,18,'Maria Madalena encontra o túmulo vazio e Jesus ressuscitado.','ressurreição páscoa túmulo vazio maria madalena'],
 ['at-2','Atos','at',2,1,13,'No Pentecostes, os discípulos recebem o Espírito Santo.','pentecostes espírito santo línguas fogo apóstolos igreja'],
 ['at-9','Atos','at',9,1,19,'Saulo encontra Jesus no caminho de Damasco e inicia nova vida como Paulo.','paulo saulo damasco conversão perseguidor cegueira'],
 ['mt-6','Mateus','mt',6,25,34,'Jesus ensina a não viver dominado pela preocupação e confiar no cuidado de Deus.','ansiedade preocupação futuro sustento comida dinheiro provisão confiança'],
 ['mc-2','Marcos','mc',2,1,12,'Quatro amigos levam um paralítico até Jesus, que o cura.','paralítico doença doente cura amigos ajuda perdão'],
 ['mc-5','Marcos','mc',5,25,34,'Uma mulher que sofria havia anos toca o manto de Jesus e é curada.','hemorragia mulher doença doente cura manto sofrimento saúde'],
 ['1co-13','1 Coríntios','1co',13,4,7,'Paulo descreve o amor como paciente, bondoso e perseverante.','amor casamento casal relacionamento paciência bondade família'],
 ['tg-1','Tiago','tg',1,5,8,'Tiago orienta quem precisa de sabedoria a pedi-la a Deus.','decisão escolher sabedoria orientação dúvida conselho'],
 ['1jo-1','1 João','1jo',1,8,9,'A comunidade é chamada a reconhecer os pecados e confiar no perdão de Deus.','culpa pecado perdão confessar arrependimento misericórdia'],
 ['hb-13','Hebreus','hb',13,5,6,'A carta recorda que Deus não abandona os seus e oferece coragem diante do medo.','solidão abandono companhia presença medo coragem acolhimento'],
 ['sl-23','Salmos','sl',23,1,6,'Deus é apresentado como pastor que guia e acompanha em momentos difíceis.','medo proteção caminho perigo consolo companhia pastor cuidado'],
 ['lc-15a','Lucas','lc',15,1,7,'Jesus conta a parábola da ovelha perdida que é procurada até ser encontrada.','perdido perdida procurar encontrar acolhimento misericórdia alegria'],
 ['lc-15b','Lucas','lc',15,8,10,'Uma mulher procura a moeda perdida e celebra quando a encontra.','perdida moeda procurar encontrar busca alegria reencontro'],
 ['mt-5','Mateus','mt',5,1,12,'No Sermão da Montanha, Jesus proclama as bem-aventuranças.','bem aventuranças felicidade pobres mansos justiça misericórdia paz'],
 ['lc-1','Lucas','lc',1,26,38,'O anjo anuncia a Maria que ela será mãe de Jesus, e ela aceita o chamado.','anunciação maria anjo maternidade nascimento aceitar chamado'],
].map(([id,book,aliases,chapter,start,end,summary,keywords])=>({id,book,aliases,chapter,start,end,summary,keywords}));

export const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export const reference = p => p.book+' '+p.chapter+','+p.start+(p.start===p.end?'':'–'+p.end);
export const getPassage = async id => id.startsWith('matos:') ? (await loadBible()).getPassage(id) : examples.find(p=>p.id===id);
const ignored = new Set('a o e as os de da do das dos na no em com um uma para me se que sobre aquele trecho passagem alguem sua por nao eu ele ela eles elas foi era ser ter como numa num nas nos aos ao pelo pela pelos pelas tambem ja seu seus suas'.split(' '));
const situationGroups=[['bodas','casamento','festa','noiva','noivo','nupcias','caná','canaã'],['criação','criar','origem','começo','universo'],['dilúvio','diluvio','enchente','inundação','noé','noe','arca'],['abraão','abraao','isaac','sacrifício'],['moisés','moises','sarça','faraó','egito','mar vermelho'],['davi','golias','gigante'],['daniel','leões','leoes','cova'],['jonas','baleia','peixe'],['nascimento','natal','manjedoura','pastores','belém'],['batismo','jordão'],['tentação','tentacao','deserto','diabo'],['tempestade','barco','vento','ondas'],['multiplicação','multiplicacao','pães','paes','peixes'],['samaritano','samaritana'],['lázaro','lazaro','marta','túmulo','tumulo'],['zaqueu','sicômoro'],['ceia','eucaristia','cálice'],['elias','baal'],['jerusalém','ramos','hosana'],['ressurreição','páscoa'],['pentecostes','línguas'],['paulo','saulo','damasco'],['ansiedade','preocupação','aflição','medo','angústia'],['doente','doença','cura','paralítico','hemorragia'],['luto','morte','saudade','perda','falecimento'],['solidão','abandono','sozinho'],['amor','casamento','família','casal'],['perdão','culpa','pecado'],['decisão','escolha','sabedoria'],['perigo','proteção','livramento']];

export async function search(query) {
 const source=await loadBible();
 const direct=source.byReference(query);
 if(direct!==null) return direct;
 const normalized = normalize(query);
 const words = [...new Set(normalized.split(/[^a-z0-9]+/).filter(w=>w && !ignored.has(w)))];
 const expanded=new Set(words);
 for(const group of situationGroups) if(group.some(term=>words.includes(normalize(term)))) for(const term of group) for(const token of normalize(term).split(' ')) expanded.add(token);
 const curated=examples.map(p=>{
  const terms=new Set(normalize(p.keywords).split(' '));
  const direct=words.reduce((n,w)=>n+(terms.has(w)?1:0),0);
  const related=[...expanded].reduce((n,w)=>n+(words.includes(w)?0:terms.has(w)?1:0),0);
  return {p,direct,score:direct*3+related};
 }).filter(row=>row.score>=4 || (words.length===1 && row.score>=3)).sort((a,b)=>b.score-a.score||b.direct-a.direct).slice(0,8)
  .flatMap(({p})=>{const ranged=source.byReference(reference(p));const matches=ranged?.length?ranged:source.byReference(p.book+' '+p.chapter+','+p.start);return (matches??[]).map(match=>({...match,summary:p.summary}));});
 const exact=source.search(query);
 return [...new Map([...curated,...exact].map(p=>[p.id,p])).values()].slice(0,12);
}
export const getChapter = async p => p.bookId ? (await loadBible()).getChapter(p) : null;
export const listBibleBooks = async () => (await loadBible()).listBooks();
export const getBibleBook = async bookId => (await loadBible()).getBook(bookId);
export const listBibleChapters = async bookId => (await loadBible()).listChapters(bookId);
