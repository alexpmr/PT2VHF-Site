"use strict";
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const load=(f)=>fs.readFileSync(path.join(root,f),"utf8");
const pages=["index","aprs","android","prop","mesh","sat","prog","qsl","sobre","contato","cw"];
for(const name of pages){
 const s=load(name+".html");
 assert(s.includes("/assets/js/contact-data.js"),name+": traducoes do menu nao foram carregadas");
 if(name==="contato"||name==="sobre")assert(!/(?:src|href)="assets\//.test(s),name+" deve usar URLs absolutas para funcionar com barra final");
 assert(s.includes('href="/contato"'),name+": menu Contato ausente");
 assert(s.includes('href="/sobre"'),name+": menu Sobre ausente");
 assert(s.includes('class="site-nav-projects"'),name+": menu de projetos ausente");
 for(const project of ["aprs","aprs-android","prop","mesh","sat","prog","qsl","cw"]){
   assert(s.includes('href="/'+project+'"'),name+": projeto ausente: "+project);
 }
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
assert(contact.includes('href="https://wa.me/5561984023634"'));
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
for(const lang of ["pt","en","es","fr","de","it","zh"]){
 for(const key of ["navHome","navProjects","navAbout","navContact","aboutTitle","bio1","bio2","bio3","bio4","bio5","bio6","aboutPageTitle","aboutCtaButton","contactHeading","contactLead","helpTitle","help1","help4","pageTitle"]){
  assert(data[lang]?.[key],lang+": faltando "+key);
 }
}
const ht=load(".htaccess");
assert(/\(aprs\|android\|prop\|mesh\|sat\|(?:sdr\|)?prog\|qsl\|contato\|sobre(?:\|privacidade)?(?:\|apoie)?\)\/\?/.test(ht),"Falta rota /contato, /sobre, /qsl ou /android");
// PT2VHF Support: botão "Apoie o projeto" no menu de todas as páginas, rota /apoie e textos nos sete idiomas.
assert(/RewriteRule \^\([a-z|]*\|apoie\)\/\?\$ \$1\.html \[END,NC\]/.test(ht),"Falta a rota /apoie");
for(const file of fs.readdirSync(root).filter((f)=>f.endsWith(".html"))){
 const s=load(file);
 if(!s.includes('class="site-nav"'))continue;
 assert(s.includes('<a class="site-nav-support" href="/apoie"'),file+": botão Apoie o projeto ausente no menu");
 // Só a própria página /apoie carrega o módulo: nenhuma outra página consulta a configuração de apoio.
 assert.equal(/support(?:-ui)?\.js/.test(s),file==="apoie.html",file+": carregamento do módulo de apoio");
}
const supportPage=load("apoie.html");
assert(/class="site-nav-support" href="\/apoie" aria-current="page"/.test(supportPage));
assert(!supportPage.includes("visit.js"),"A página de apoio não registra visitas");
for(const script of ["/assets/js/support.js","/assets/js/support-ui.js"])assert(supportPage.includes(script+"?v="),"apoie: falta "+script);
// Tela da v0.7.1: só a chave Pix, sem gerador de QR Code nem Pix Copia e Cola.
assert(!/qrcode|<canvas|<textarea|<input/.test(supportPage),"apoie: sobra do Pix Copia e Cola/QR Code");
assert(supportPage.includes('src="/assets/img/pix-marca.png"'),"apoie: falta a marca Pix");
assert(about.includes('href="/apoie"'),"Sobre: falta o convite para apoiar o projeto");
assert(load("assets/js/main.js").includes('[".site-nav-support","navSupport"]'),"Menu Apoie o projeto sem tradução");
for(const lang of ["pt","en","es","fr","de","it","zh"])for(const key of ["navSupport","supportCtaText","supportCtaButton"])assert(data[lang]?.[key],lang+": faltando "+key);
assert(load("sitemap.xml").includes("<loc>https://www.pt2vhf.com/apoie</loc>"),"sitemap sem /apoie");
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
console.log("Site header, menu dropdown, sobre, contato, imagens e 7 idiomas: OK");
