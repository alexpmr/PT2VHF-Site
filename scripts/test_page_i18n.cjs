// Traduções das páginas com textos próprios (/sonde, /speed, /cw, /privacidade-sonde, /404): motor page-i18n-run.js
// e arquivos de dados. Confere idiomas, chaves presentes nas páginas, HTML preservado e scripts carregados.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),vm=require("vm");
const root=path.join(__dirname,".."),load=(f)=>fs.readFileSync(path.join(root,f),"utf8");
const LANGS=["en","es","fr","de","it","zh","ja","pl","ms","hu","tr","cs","id","th"];
const run=load("assets/js/page-i18n-run.js");
assert(run.includes('var LANGS = '+JSON.stringify(["pt"].concat(LANGS)).replace(/,/g,", ")),"page-i18n-run.js: lista de idiomas");
for(const l of LANGS)assert(new RegExp("\\b"+l+": \"").test(run.split("var LOC")[1].split(";")[0]),"page-i18n-run.js: LOC sem "+l);
const norm=(s)=>s.replace(/\s+/g," ").trim();
const ota=(h)=>h.replace(/(<(\w+)[^>]*\sdata-ota="[^"]*"[^>]*>)[^<]*(<\/\2>)/g,"$1$3");
const tags=(s)=>(s.match(/<\/?[a-zA-Z][^>]*?>/g)||[]).join("");
const SAME={
 es:["Speed Alert para iPhone — iOS","países identificados","País","Speed Alert para iPhone","Dispositivos registrados","Manual de uso","Manual de uso — Speed Alert iOS","Verde","Neutra","Indicativo (opcional)"],
 fr:["TestFlight ou App Store"],
 it:["Base offline","PT2VHF · iPhone · GPS · Base offline","Comportamento","Verde","Neutra"]};
const PAGES={"sonde.html":["page-i18n.js"],"speed.html":["page-i18n.js"],"404.html":["page-i18n.js"],
 "cw.html":["page-i18n-cw.js"],"privacidade-sonde.html":["page-i18n-privacidade-sonde.js"]};
for(const [page,data] of Object.entries(PAGES)){
 const html=load(page),ctx={window:{}};
 // Dados antes do motor, motor depois do main.js (quando a página o usa).
 const order=data.concat("page-i18n-run.js").map((f)=>html.indexOf("/assets/js/"+f+"?v="));
 order.forEach((i,k)=>assert(i>0&&(k===0||i>order[k-1]),page+": ordem dos scripts de tradução"));
 if(html.includes("/assets/js/main.js?v="))assert(html.indexOf("/assets/js/main.js?v=")<order[0],page+": main.js antes das traduções");
 for(const f of data)vm.runInNewContext(load("assets/js/"+f),ctx,{timeout:2000});
 const A=ctx.window.PT2VHF_PAGE_I18N;
 const rawText=norm(html),pageText=norm(ota(html));
 const ref=Object.keys(A.en);
 for(const l of LANGS){
  assert(A[l],page+": falta o idioma "+l);
  // Sem chave só quando o texto é igual ao português nesse idioma (ex.: "Verde" em espanhol e italiano).
  const missing=ref.filter((k)=>!(k in A[l])).filter((k)=>!(SAME[l]||[]).includes(k));
  assert.deepEqual(missing,[],page+": faltam traduções em "+l);
  assert.deepEqual(Object.keys(A[l]).filter((k)=>!(k in A.en)),[],page+": chaves sem inglês em "+l);
  for(const [k,v] of Object.entries(A[l])){
   assert(typeof v==="string"&&v.trim(),page+": tradução vazia "+l+" "+k.slice(0,40));
   if(k[0]==="@")continue;
   const kt=tags(k).replace(/<a href="#en">|<\/a>/g,""),vt=tags(v).replace(/<a href="#en">|<\/a>/g,"");
   if(!k.includes('href="#en"'))assert.equal(vt,kt,page+": HTML alterado em "+l+": "+k.slice(0,50));
   else assert.equal(vt,kt.replace(/<a href="#en">|<\/a>/g,""),page+": "+l+": "+k.slice(0,40));
  }
 }
 // As chaves dos arquivos próprios de cada página existem nela (chave antiga é tradução que nunca aparece).
 if(data[0]!=="page-i18n.js")for(const k of ref){
  if(k.startsWith("@title:"))assert(html.includes("<title>"+k.slice(7).replace(/&/g,"&amp;")+"</title>")||html.includes("<title>"+k.slice(7)+"</title>"),page+": título "+k);
  else if(k.startsWith("@desc:"))assert(html.includes('content="'+k.slice(6).replace(/&/g,"&amp;")+'"')||html.includes('content="'+k.slice(6)+'"'),page+": descrição "+k);
  else assert(pageText.includes(">"+k+"<")||rawText.includes(">"+k+"<"),page+": chave não está na página: "+k.slice(0,60));
 }
}
// Política do Sonde: a seção em inglês fica escondida quando a página não está em português.
assert(load("privacidade-sonde.html").includes('<div class="privacy-en">'),"privacidade-sonde: bloco em inglês");
assert(load("assets/css/style.css").includes('html:not([lang^="pt"]) .privacy-en { display:none; }'),"style.css: privacy-en");
console.log("Traduções das páginas (/sonde, /speed, /cw, /privacidade-sonde, /404) em 15 idiomas: OK");
