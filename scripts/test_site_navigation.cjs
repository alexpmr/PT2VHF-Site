"use strict";
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const load=(f)=>fs.readFileSync(path.join(root,f),"utf8");
const pages=["index","aprs","prop","mesh","sat","prog","qsl","sobre","contato","cw"];
for(const name of pages){
 const s=load(name+".html");
 assert(s.includes("/assets/js/contact-data.js"),name+": traducoes do menu nao foram carregadas");
 if(name==="contato"||name==="sobre")assert(!/(?:src|href)="assets\//.test(s),name+" deve usar URLs absolutas para funcionar com barra final");
 assert(s.includes('href="/contato"'),name+": menu Contato ausente");
 assert(s.includes('href="/sobre"'),name+": menu Sobre ausente");
 assert(s.includes('class="site-nav-projects"'),name+": menu de projetos ausente");
 // PT2VHF APRS Client é um produto só (PC e celular em /aprs): o menu não tem mais "APRS Android".
 assert(!s.includes('href="/aprs-android"'),name+": menu ainda aponta para /aprs-android");
 assert(s.includes('class="site-nav-home"'),name+": Inicio ausente");
 // Todo script do site leva a marca ?v= para não ficar preso no cache depois de uma publicação.
 for(const m of s.matchAll(/<script src="([^"]+)"/g))assert(m[1].includes("?v="),name+": script sem ?v=: "+m[1]);
}
const index=load("index.html");
assert(index.includes('/assets/img/pt2vhf-hero-banner-en.svg'),"Banner em ingles nao encontrado");
const bannerSvg=load("assets/img/pt2vhf-hero-banner-en.svg");
assert(bannerSvg.includes('RADIO · TECHNOLOGY · COMMUNITY'),"Banner em ingles sem slogan");
assert(!bannerSvg.includes('por Alex'),"Assinatura antiga permaneceu no novo banner");
assert(!index.includes('id="instalacao"'),"Instalacao deve sair da homepage");
assert(!index.includes('id="sobre"'),"Sobre deve estar somente na pagina exclusiva");
assert(!index.includes('id="contato"'),"Contato deve estar somente na pagina exclusiva");
const contact=load("contato.html");
assert(contact.includes('class="contact-page"'));
assert(contact.includes('href="mailto:alexpmr@gmail.com"'));
for(const f of fs.readdirSync(root).filter((f)=>f.endsWith(".html")))assert(!/wa\.me|whatsapp|98402/i.test(load(f)),f+": não deve ter WhatsApp");
for(const f of ["assets/js/contact-data.js","assets/js/android-play-i18n.js"])assert(!/wa\.me|whatsapp|98402/i.test(load(f)),f+": não deve ter WhatsApp");
assert(!contact.includes('id="sobre"'),"Sobre deve ficar em /sobre");
assert(/class="site-nav-contact" href="\/contato" aria-current="page"/.test(contact));
const about=load("sobre.html");
assert(about.includes('class="contact-page about-page"'));
assert(about.includes('/assets/img/alex-pt2vhf.webp'));
assert(about.includes('href="/contato"'));
assert(/class="site-nav-about" href="\/sobre" aria-current="page"/.test(about));
const i18nContext={window:{}};
vm.runInNewContext(load("assets/js/contact-data.js"),i18nContext,{timeout:1000});
const data=i18nContext.window.PT2VHF_SITE_PAGE_I18N;
for(const lang of ["pt","en","es","fr","de","it","zh","pl","ms","hu","tr","cs","id","th"]){
 for(const key of ["navHome","navProjects","navAbout","navContact","aboutTitle","bio1","bio2","bio3","bio4","bio5","bio6","aboutPageTitle","aboutCtaButton","contactHeading","contactLead","helpTitle","help1","help4","pageTitle"]){
  assert(data[lang]?.[key],lang+": faltando "+key);
 }
}
const ht=load(".htaccess");
assert(/\(aprs\|prop\|mesh\|sat\|(?:sdr\|)?prog\|qsl\|contato\|sobre(?:\|privacidade)?(?:\|support)?\)\/\?/.test(ht),"Falta rota /contato, /sobre ou /qsl");
// Endereços antigos do Android levam à página única, sem #fragmento no destino (o navegador mantém o original).
assert(ht.includes("RewriteRule ^(aprs-android|android)(/|\\.html)?$ /aprs?de=android [R=301,L,NC]"),"Falta o 301 de /aprs-android e /android para /aprs");
assert(!fs.existsSync(path.join(root,"android.html")),"android.html não deve mais existir (página única /aprs)");
// PT2VHF Support: botão "Apoie o projeto" no menu de todas as páginas, rota /support e textos nos sete idiomas.
assert(/RewriteRule \^\([a-z|]*\|support\)\/\?\$ \$1\.html \[END,NC\]/.test(ht),"Falta a rota /support");
assert(ht.includes("RewriteRule ^apoie(?:[.]html)?/?$ /support [R=301,L,NC]"),"Falta o redirecionamento de /apoie para /support");
for(const file of fs.readdirSync(root).filter((f)=>f.endsWith(".html"))){
 const s=load(file);
 if(!s.includes('class="site-nav"'))continue;
 const dropdown=s.match(/<div class="site-nav-dropdown"[^>]*>([\s\S]*?)<\/div>/);
 assert(dropdown,file+": submenu Projetos ausente");
 const projectLinks=Array.from(dropdown[1].matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>([^<]*)<\/a>/g),m=>[m[1],m[2]]);
 assert.deepEqual(projectLinks,[["/aprs","APRS Client"],["/sdr","SDR Tool"],["/sat","SAT Tool"],["/sonde","Sonde Finder"],["/mesh","Mesh Analyzer"],["/meshmapper","Mesh Mapper"],["/repetidoras","Repetidoras"],["/prop","Prop Tool"],["/cw","CW Decoder"],["/qsl","QSL Manager"],["/prog","Prog Tool"],["/speedalert","Speed Alert"]],file+": lista ou ordem dos Projetos incorreta");
 assert(s.includes('<a class="site-nav-support" href="/support"'),file+": item Apoie o projeto ausente no menu");
 // No menu superior, logo depois de Contato e no mesmo nível (filho direto do <nav>, fora do submenu Projetos).
 assert(/<a class="site-nav-contact" href="\/contato"[^>]*>[^<]*<\/a>\s*<a class="site-nav-support" href="\/support"[^>]*>[^<]*<\/a>\s*<\/nav>/.test(s),file+": Apoie o projeto fora do lugar (depois de Contato)");
 // Só a própria página /support carrega o módulo: nenhuma outra página consulta a configuração de apoio.
 assert.equal(/support(?:-ui)?\.js/.test(s),file==="support.html",file+": carregamento do módulo de apoio");
}
const supportPage=load("support.html");
assert(/class="site-nav-support" href="\/support" aria-current="page"/.test(supportPage));
assert(!supportPage.includes("visit.js"),"A página de apoio não registra visitas");
for(const script of ["/assets/js/support.js","/assets/js/support-ui.js"])assert(supportPage.includes(script+"?v="),"support: falta "+script);
// Sem gerador de QR Code nem Pix Copia e Cola no navegador: o QR Code é uma imagem estática do mantenedor.
assert(!/qrcode|<canvas|<textarea|<input/.test(supportPage),"support: sobra do Pix Copia e Cola/QR Code");
assert(supportPage.includes('id="support-pix-qr"')&&!supportPage.includes("pix-qr.webp"),"support: a imagem do QR Code só recebe o endereço depois da verificação");
assert(about.includes('href="/support"'),"Sobre: falta o convite para apoiar o projeto");
assert(load("assets/js/main.js").includes('[".site-nav-support","navSupport"]'),"Menu Apoie o projeto sem tradução");
// O coração do item vem do CSS (ícone antes do texto); o texto traduzido não repete o símbolo.
assert(/\.site-nav a\.site-nav-support::before \{[^}]*content:\s*"♥"/.test(load("assets/css/style.css")),"Menu: falta o ícone de coração antes de Apoie o projeto");
for(const lang of ["pt","en","es","fr","de","it","zh","pl","ms","hu","tr","cs","id","th"])assert(!data[lang].navSupport.includes("♥"),lang+": coração duplicado no texto do menu");
for(const lang of ["pt","en","es","fr","de","it","zh","pl","ms","hu","tr","cs","id","th"])for(const key of ["navSupport","supportCtaText","supportCtaButton"])assert(data[lang]?.[key],lang+": faltando "+key);
assert(load("sitemap.xml").includes("<loc>https://www.pt2vhf.com/support</loc>"),"sitemap sem /support");
const siteJs=load("assets/js/main.js");
// Idioma = navegador; a troca manual vale para a aba inteira (sessionStorage), em qualquer página.
assert(siteJs.includes("navigator.languages"),"Idioma deve seguir a lista de idiomas do navegador");
assert(siteJs.includes('sessionStorage.getItem("pt2vhf-language")')&&siteJs.includes('sessionStorage.setItem("pt2vhf-language"'),"Troca manual de idioma deve valer na aba ao navegar");
assert(!siteJs.includes('localStorage.setItem("pt2vhf-language"'),"Escolha de idioma não pode ficar salva para sempre");
for(const name of ["pt2vhf-hero-banner.webp","alex-pt2vhf.webp"]){
 const buffer=fs.readFileSync(path.join(root,"assets/img",name));
 assert(buffer.length>10000,name+": imagem ausente");
 assert.equal(buffer.toString("ascii",0,4),"RIFF",name+": WebP invalido");
 assert.equal(buffer.toString("ascii",8,12),"WEBP",name+": WebP invalido");
}
// 14 idiomas: o seletor de cada página tem todos, com a bandeira, e as páginas carregam os arquivos de idioma.
const ALL_LANGS=["pt","en","es","fr","de","it","zh","pl","ms","hu","tr","cs","id","th"];
assert(siteJs.includes('var LANGS = '+JSON.stringify(ALL_LANGS).replace(/,/g,", ")),"main.js: lista de idiomas");
for(const file of fs.readdirSync(root).filter((f)=>f.endsWith(".html"))){
 const s=load(file);
 if(s.includes('id="languageQuickMenu"')){
  const opts=[...s.matchAll(/data-language="([a-z]+)"[^>]*>\s*<img class="language-quick-img" src="([^"]+)"/g)];
  assert.deepEqual(opts.map((m)=>m[1]),ALL_LANGS,file+": opções do seletor de idioma");
  for(const m of opts)assert(fs.existsSync(path.join(root,m[2])),file+": bandeira ausente "+m[2]);
 }
 if(s.includes("assets/js/locales/zh.js"))for(const l of ALL_LANGS.slice(7))assert(s.includes("assets/js/locales/"+l+".js?v="),file+": falta o idioma "+l);
}
for(const l of ALL_LANGS.slice(7)){
 const ctx={window:{}};vm.runInNewContext(load("assets/js/locales/"+l+".js"),ctx,{timeout:1000});
 assert(ctx.window.PT2VHF_I18N[l]?.ui?.navContact,l+": arquivo de idioma");
}
console.log("Site header, menu dropdown, sobre, contato, imagens e 14 idiomas: OK");
