// Decon Art icon master. Keep web, menu and print synchronized.
window.DeconIcons=(()=>{
const paths={
 light:'M6 24a12 12 0 0 1 24 0ZM4 30h28M18 4v4M5 10l3 3m23-3-3 3',
 rough:'M4 9q7-5 14 0t14 0M4 18q7-5 14 0t14 0M4 27q7-5 14 0t14 0',
 cart:'M4 6h4l4 17h16l4-12H10 M16 29a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M29 29a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 card:'M4 8h28v20H4zM4 14h28M9 22h7',
 split:'M16 4A14 14 0 1 0 32 20H16zM21 4v11h11A13 13 0 0 0 21 4Z',
 calendar:'M5 8h26v23H5zM5 15h26M11 5v6M25 5v6M12 22l4 4 8-8',
 phone:'M9 4L4 8q0 17 23 24l5-5-8-6-4 3q-6-3-9-9l4-4z',
 vertical:'M6 30V9l24-5v26zM12 13v11m5-12v12',
 ceiling:'M3 10h30l-6 6H9zM18 16v6m-6 5a6 5 0 0 1 12 0z',
 tv:'M3 6h30v20H3zM18 26v5m-7 0h14',

 shower:'M5 31V9a6 6 0 0 1 12 0v1 M11 15a6 5 0 0 1 12 0Z M12 19l-1 3m6-3v3m5-3 1 3m-10 4-1 3m6-3v3m6-3 1 3',
 bath:'M3 16h30v3H3z M5 19q1 9 7 9h12q6 0 7-9M10 28l-1 3m17-3 1 3M7 16V8a4 4 0 0 1 8 0v1m-2 0h4',
 bed:'M3 28V18h30v10M3 24h30M6 18V8h24v10M9 18v-5h7v5m4 0v-5h7v5',
 floor:'M3 10 18 3l15 7v15l-15 8-15-8ZM18 3v14M3 25l15-8 15 8',
 plaster:'M19 5l14-2v27l-14 2v-9M4 11q0-5 5-5t5 5M3 11h13M5 12a4 4 0 0 0 8 0M3 32v-9q0-5 5-5h4l5 2 5-5 3 3-7 7-7-2M13 24v8M7 26v6M23 16l2-3',
 level:'M2 23l15-8 17 8-16 9zM10 23l10-5 6 3-10 5zM18 21 28 4M24 5l7 4',
 door:'M5 31h26M8 31V5h20v26M12 31V8l13 3v20M21 21h-3',
 hidden:'M2 31h32M4 5h28v26M11 31V9h14v22M22 21h-4',
 area:'M5 12v18h18V12zM5 6h18M5 4v4m18-4v4m6 4v18m-2-18h4m-4 18h4',
 palette:'M18 4a14 14 0 1 0 0 28c8 0-2-9 6-9 13 0 9-19-6-19zM10 17h1m3-6h1m6 0h1m3 6h1',
 wall:'M5 27h26M9 23l3-8h12l3 8zM18 15V7a2 2 0 0 1 4 0v2h-4'
};
Object.assign(paths,{
 globe:'M33 18a15 15 0 1 1-30 0 15 15 0 1 1 30 0M3 18h30M18 3c-10 8-10 22 0 30 10-8 10-22 0-30z',
 home:'M3 17L18 4l15 13M7 15v16h22V15M15 31V21h6v10',
 material:'M7 12h22l-2 19H9zM5 8h26v4H5zM10 8a8 6 0 0 1 16 0M7 13q11 15 22 0',
 work:'M3 32v-8q0-5 5-5h5l5 3 6-6 3 3-8 8-8-3M14 26v6M7 26v6M5 11v1a5 5 0 0 0 10 0v-1M4 11a6 6 0 0 1 12 0M2 11h16M25 17l3-5M23 10l9-6-1 10z',
 shield:'M18 2C16 6 12 10 12 13a6 6 0 0 0 12 0c0-3-4-7-6-11ZM15 13q0 2 2 2M3 23l15 6 15-6M3 27l15 6 15-6',
 bank:'M3 13L18 4l15 9zM6 27h24M3 31h30M9 16v8m9-8v8m9-8v8',
 layers:'M3 12l15-8 15 8-15 8zM3 18l15 8 15-8M3 24l15 8 15-8'
});
const accents={
 light:'M18 4v4M5 10l3 3m23-3-3 3',rough:'M18 18q7 5 14 0',tv:'M11 31h14',wall:'M9 23l3-8h12',home:'M15 31V21h6v10',globe:'M3 18h30',
 shower:'M12 19l-1 3m6-3v3m5-3 1 3m-10 4-1 3m6-3v3m6-3 1 3',
 bath:'M9 23q1 2 5 2h8M22 11h.1M26 7h.1',bed:'M9 18v-5h7v5m4 0v-5h7v5',
 area:'M5 6h18M5 4v4m18-4v4',vertical:'M12 13v11m5-12v12',
 ceiling:'M12 27a6 5 0 0 1 12 0z',floor:'M4 25l14-7.2L32 25l-14 7.3Z',plaster:'M22 9l8-2v9l-3 .7M22 9v4M25 12l3-.7',level:'M10 23l10-5 6 3-10 5z',
 door:'M21 21h-3M12 8l13 3',hidden:'M22 21h-4M11 9h14',
 material:'M14 25h8',shield:'M3 19l15 6 15-6',work:'M2 11h16M10 5v3M23 10l9-6-1 10z',
 layers:'M3 24l15 8 15-8',phone:'M21 6q8 1 9 9M21 11q3 0 4 4',
 card:'M9 22h7',bank:'M6 27h24',split:'M21 4v11h11',calendar:'M12 22l4 4 8-8',
 palette:'M10 17h1m3-6h1m6 0h1m3 6h1',cart:'M13 16h12'
};
const paints={work:'M23 10l9-6-1 10Z',shield:'M3 19l15 6 15-6v4l-15 6-15-6Z',floor:'M4 25l14-7.2L32 25l-14 7.3Z',plaster:'M21 8l10-2v11l-10 2Z',level:'M4 23l13-7 15 7-14 8Z'};
const icon=k=>'<svg class="art" aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">'+(paints[k]?'<path d="'+paints[k]+'" fill="#c56548" fill-opacity=".32" stroke="none"/>':'')+'<path d="'+paths[k]+'"/>'+(accents[k]?'<path class="clay" stroke-width="2.4" d="'+accents[k]+'"/>':'')+'</svg>';
return Object.freeze({icon,keys:Object.keys(paths)});
})();
