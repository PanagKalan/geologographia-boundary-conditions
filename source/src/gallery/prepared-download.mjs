// A prepared file is a real download link. The saving gesture belongs to the
// browser, including Safari; no deferred synthetic click is needed for it.
export class PreparedDownload{
 constructor(link,{url=globalThis.URL,BlobClass=globalThis.Blob}={}){this.link=link;this.url=url;this.BlobClass=BlobClass;this.href=null;}
 clear(){if(this.href)this.url.revokeObjectURL(this.href);this.href=null;this.link.removeAttribute('href');this.link.removeAttribute('download');this.link.removeAttribute('data-download-name');}
 set(artifact){this.clear();const blob=new this.BlobClass([artifact.data??artifact.text],{type:artifact.type||'image/svg+xml'});this.href=this.url.createObjectURL(blob);this.link.setAttribute('href',this.href);this.link.setAttribute('download',artifact.name);this.link.setAttribute('data-download-name',artifact.name);return this.href;}
}
