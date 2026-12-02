// Original SVG artwork. Navigation symbols do not encode scientific quantities.
export const CONTROL_ICONS=Object.freeze({
 pause:'<path d="M8 4v16M16 4v16"/>',
 play:'<path d="m8 4 12 8-12 8V4Z"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 inspect:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M10.5 7v7M7 10.5h7"/>',
 up:'<path d="M12 20V4M5 11l7-7 7 7"/>',
 down:'<path d="M12 4v16M5 13l7 7 7-7"/>',
 remove:'<path d="m6 6 12 12M18 6 6 18"/>',
 sheet:'<rect x="5" y="3" width="14" height="18"/><path d="M8 8h8M8 12h5M8 16h8"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
 type:'<path d="M5 6V3h14v3M12 3v18M8 21h8"/>',
 book:'<path d="M12 5v16M12 5C9 3 6 3 3 4v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 1ZM6 8h3M6 11h3M15 8h3M15 11h3"/>',
 rotate:'<path d="M20 8a8 8 0 0 0-13-2L4 9m0-5v5h5M4 16a8 8 0 0 0 13 2l3-3m0 5v-5h-5"/><circle cx="12" cy="12" r="2.4"/>',
 move:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
 left:'<path d="M8 5l-4 4 4 4M4 9h10a6 6 0 0 1 0 12"/>',
 right:'<path d="M16 5l4 4-4 4M20 9H10a6 6 0 0 0 0 12"/>',
 fit:'<path d="M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5"/><rect x="8.5" y="8.5" width="7" height="7" rx=".6"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 minus:'<path d="M5 12h14"/>',
 plan:'<path d="M3 13l9-5 9 5-9 5-9-5ZM3 17l9 5 9-5M12 2v7M9.5 6.5 12 9l2.5-2.5"/>',
 expand:'<path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5M3 3l6 6M21 3l-6 6M3 21l6-6M21 21l-6-6"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 4.2 2c-1 .7-1.7 1.3-1.7 2.5M12 17h.01"/>',
 arrow:'<path d="M5 19 19 5M6 5h13v13"/>',
 back:'<path d="M19 12H5m6-6-6 6 6 6"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 cutaway:'<path d="m3 7 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 17l9 5 9-5M12 12v10"/>',
 grain:'<path d="m6 4 9-1 6 7-3 10-10 1-5-9 3-8Zm0 0 5 8 4-9M3 12h8l7 8M11 12l10-2"/>',
 water:'<path d="M12 2C10 6 5 11 5 15a7 7 0 0 0 14 0c0-4-5-9-7-13Z"/><path d="M8 15a4 4 0 0 0 4 4"/>',
 pore:'<path d="m3 5 5-2 3 4-3 5-5-1V5Zm12-2 6 3v6l-5 1-3-5 2-5ZM4 17l5-3 4 3-1 5H6l-2-5Zm13-2 4 2-1 5h-5l-1-4 3-3Z"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/>',
 compare:'<path d="M12 4v16M3 12h6m-3-3-3 3 3 3M21 12h-6m3-3 3 3-3 3"/>'
});
export function controlIcon(name){
 const paths=CONTROL_ICONS[name];if(!paths)throw Error('UNKNOWN_CONTROL_ICON');
 return '<svg class="control-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+paths+'</svg>';
}
export function poreEntryArt(){return `<svg class="pore-entry-art" viewBox="0 0 100 76" width="100" height="76" fill="none" aria-hidden="true" focusable="false">
 <path d="M12 26 26 17 43 23 45 41 30 49 14 42Z" fill="#626b67"/><path d="m12 26 18 7 13-10M30 33v16" stroke="#b9c4b9" stroke-width=".8"/>
 <path d="m44 13 18-5 15 12-4 17-20 4-13-13Z" fill="#89928a"/><path d="m44 13 13 11 20-4M57 24l-4 17" stroke="#d5ddd0" stroke-width=".8"/>
 <path d="m51 48 17-9 17 9-1 17-18 7-17-9Z" fill="#66716b"/><path d="m51 48 16 10 18-10M67 58l-1 14" stroke="#b9c6b8" stroke-width=".8"/>
 <path d="m12 54 13-7 15 7-1 13-14 5-12-6Z" fill="#4b5751"/><path d="m12 54 14 7 14-7M26 61l-1 11" stroke="#9aa99a" stroke-width=".8"/>
 <path d="m34 44 13 3 5-7M47 47l2 12M52 40l8-6" stroke="#eff4df" stroke-width="1" opacity=".6"/>
 <circle cx="47" cy="47" r="5.2" fill="#f3f4df"/><circle cx="52" cy="40" r="3.2" fill="#eef3df"/><circle cx="49" cy="59" r="2.3" fill="#eff4df"/>
 <path d="m79 30 11-7M84 23h6v6" stroke="#e7eddb" stroke-width="1.1"/>
 </svg>`;}
export function renderControlGraphics(html){return html.replace(/<!--control:([a-z-]+)-->/g,(_,name)=>controlIcon(name)).replaceAll('<!--pore-entry-art-->',poreEntryArt()).replace(/↗[\ufe0e\ufe0f]?/g,controlIcon('arrow'));}
export function controlLabel(node,label,hint=label){node.setAttribute('aria-label',label);node.setAttribute('title',hint);node.setAttribute('data-hint',hint);}
