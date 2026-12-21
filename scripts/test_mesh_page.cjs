/* Regressão do conteúdo e da ordem das seções em /mesh. */
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const source=fs.readFileSync(path.join(root,"assets/js/mesh-site-data.js"),"utf8");
const context={window:{}};
vm.runInNewContext(source,context,{filename:"mesh-site-data.js",timeout:1000});
const dict=context.window.PT2VHF_MESH_SITE;
assert(dict,"Catálogo multilíngue Mesh ausente");
for(const lang of ["pt","en","es","fr","de","it","zh","pl","ms","hu","tr","cs","id","th"]){
 const info=dict[lang];
 assert(info,lang+": idioma ausente");
 assert(Array.isArray(info.description)&&info.description.length>=3,lang+": introdução incompleta");
 assert(Array.isArray(info.features)&&info.features.length>=8,lang+": recursos incompletos");
 assert(Array.isArray(info.changelog)&&info.changelog.length===5,lang+": histórico deve ter 5 versões");
 assert.deepEqual(Array.from(info.changelog,x=>x.version),["0.7.7","0.7.6","0.7.5","0.7.4","0.7.3"],lang+": ordem errada");
 for(const row of info.changelog){assert(row.title&&row.changes?.length,lang+": nota de versão incompleta");}
}
const html=fs.readFileSync(path.join(root,"mesh.html"),"utf8");
assert(html.indexOf("mesh-site-data.js")>0);
assert(html.indexOf("mesh-site-data.js")<html.indexOf("main.js"),"Carregar dados antes de renderizar");
const main=fs.readFileSync(path.join(root,"assets/js/main.js"),"utf8");
assert(main.includes('meshChangelog(p) +'),"Changelog não renderizado");
const download=main.indexOf("downloadTable(p) +");
const history=main.indexOf("meshChangelog(p) +");
assert(download>0&&history>download,"Histórico deve ficar após downloads");
assert(main.includes("slice(0,5)"),"Histórico deve limitar a 5 versões");
const ht=fs.readFileSync(path.join(root,".htaccess"),"utf8");
assert(ht.includes("downloads/mesh-analyzer/"),"Falta interceptação Mesh no Apache");
assert(ht.includes("pt2vhf_raw=1"),"Falta prevenção de contagem dupla");
console.log("Mesh site OK: introdução, recursos, traduções, cinco versões e contador roteado.");

const gallerySource=fs.readFileSync(path.join(root,"assets/js/gallery.js"),"utf8");
const galleryContext={window:{}};
vm.runInNewContext(gallerySource,galleryContext,{filename:"gallery.js",timeout:1000});
const screenshots=galleryContext.window.PT2VHF_GALLERIES.mesh;
assert(screenshots.length===6,"Mesh deve exibir seis capturas reais");
assert.deepEqual(Array.from(screenshots,s=>s.captionId),["map","messages","nodes","connections","rf","chat"]);
for(const shot of screenshots){
 assert(shot.type==="screenshot");
 assert(shot.src.startsWith("/assets/screenshots/mesh/"));
 const imagePath=path.join(root,shot.src.slice(1));
 const bytes=fs.readFileSync(imagePath);
 assert(bytes.length>=1200,shot.src+": imagem vazia");
 assert.equal(bytes.toString("ascii",0,4),"RIFF",shot.src+": WebP RIFF invalido");
 assert.equal(bytes.toString("ascii",8,12),"WEBP",shot.src+": assinatura WebP invalida");
 for(const lang of ["pt","en","es","fr","de","it","zh","pl","ms","hu","tr","cs","id","th"]){
  assert(dict[lang].captions?.[shot.captionId],lang+": legenda ausente "+shot.captionId);
 }
}
console.log("Mesh gallery OK: seis fotos reais em WebP e legendas nos sete idiomas.");

assert(main.includes('button type="button" class="screenshot-open"'),"Captura deve abrir modal, não nova aba");
assert(main.includes('meshGalleryDialog.showModal()'),"Lightbox não abre dentro da página");
assert(main.includes('meshGalleryDialog.close()'),"Lightbox não fecha na página");
assert(main.includes('shot.full||shot.src'),"Original separado de miniatura não configurado");
assert(main.includes('e.key==="ArrowLeft"||e.key==="ArrowRight"'),"Navegação por teclado ausente");
assert(!main.includes('"<a href=" + esc(shot.src)'),"Galeria não deve abrir link externo");
console.log("Lightbox Mesh OK: modal interno, fechar, teclado e fonte full/thumbnail.");

// Resolução original deve ser PNG nativo, não miniatura 340px.
// A existência é verificada quando o pacote de screenshots estiver importado.
const {readFileSync: readBytes}=require("node:fs");
for(const shot of screenshots){
 assert(/\/original\/[a-z0-9-]+\.png$/.test(shot.full),shot.captionId+": caminho do original ausente");
 const fullPath=path.join(root,shot.full.slice(1));
 if(fs.existsSync(fullPath)){
  const bytes=readBytes(fullPath);
  assert(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));
  assert(bytes.readUInt32BE(16)>=1000,shot.captionId+": imagem ampliada ainda é thumbnail");
  assert(bytes.readUInt32BE(20)>=500,shot.captionId+": imagem original tem altura inválida");
 }
}
assert(main.includes("large.src=shot.full||shot.src"),"Lightbox deve exibir PNG original quando houver");
console.log("Full-size gallery links OK. Original PNGs serão validados no importador.");

// Aviso de assinatura SignPath Foundation na área de downloads (14 idiomas).
for(const lang of ["pt","en","es","fr","de","it","zh","pl","ms","hu","tr","cs","id","th"]){
 const s=dict[lang].signing;
 assert(s&&s.label&&s.status&&s.policy,lang+": aviso de assinatura incompleto");
}
assert(main.includes("signingNotice(p) +"),"Aviso de assinatura não renderizado");
assert(main.indexOf("signingNotice(p) +")>download&&main.indexOf("signingNotice(p) +")<history,"Aviso deve ficar logo após a tabela de downloads");
assert(main.includes("Free code signing provided by"),"Frase de atribuição SignPath ausente");
assert(main.includes('href="https://signpath.io"')&&main.includes('href="https://signpath.org"'),"Links SignPath ausentes");
assert(main.includes("https://github.com/alexpmr/PT2VHF-Mesh-Analyzer/blob/main/CODE_SIGNING_POLICY.md"),"Link da política de assinatura ausente");
console.log("Mesh assinatura OK: aviso SignPath nos 14 idiomas, após os downloads.");

// Vídeo de apresentação (YouTube), antes da lista de recursos, carregado só após clique (privacidade).
{
 const prodSrc=fs.readFileSync(path.join(root,"assets/js/products.js"),"utf8");
 const pc={window:{}};vm.runInNewContext(prodSrc,pc,{filename:"products.js",timeout:1000});
 const list=pc.window.PT2VHF_PRODUCTS||[];
 const mesh=list.find(p=>p.id==="mesh");
 assert(Array.isArray(mesh.videos),"Mesh: lista de vídeos ausente");
 assert.deepEqual(Array.from(mesh.videos,v=>v.id),["Pxrysh7hVQg","CGh45gIpDag"],"Mesh: vídeos ou ordem errados");
 for(const v of mesh.videos){assert(/^[A-Za-z0-9_-]{11}$/.test(v.id),"ID de vídeo inválido");assert(v.title,"Vídeo sem título");}
 for(const lang of Object.keys(dict)){const t=dict[lang].videoText;assert(t&&t.play&&t.note&&t.open,lang+": textos do vídeo incompletos");}
 assert(main.includes("videoEmbed(p) +"),"Vídeo não renderizado");
 const v=main.indexOf("videoEmbed(p) +"),feat=main.indexOf('<h3 id="recursos">');
 assert(v>0&&v<feat,"Vídeo deve ficar antes das características");
 assert(main.includes("youtube-nocookie.com/embed/"),"Usar o domínio sem cookies do YouTube");
 // .video-embed é do vídeo da página SDR (iframe 16:9 com fundo preto); os vídeos do Mesh usam classes próprias.
 const vfn=main.slice(main.indexOf("function videoEmbed"),main.indexOf("function meshChangelog"));
 assert(!/video-embed/.test(vfn),"Mesh não pode reutilizar a classe .video-embed da página SDR");
 const css=fs.readFileSync(path.join(root,"assets/css/style.css"),"utf8");
 assert.equal((css.match(/^\.video-embed \{/gm)||[]).length,1,"Só a regra do SDR pode definir .video-embed");
 assert(css.includes(".video-gallery {"),"Estilo da galeria de vídeos do Mesh ausente");
 assert(!/<iframe[^>]*youtube/.test(main.slice(main.indexOf("function videoEmbed"),main.indexOf("function videoEmbed")+1500)),"O iframe não pode vir no HTML inicial; só após clique");
}
console.log("Mesh vídeo OK: antes das características, carregado após clique.");
