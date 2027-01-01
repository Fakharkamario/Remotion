const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const prog=(f,s,d)=>clamp((f-s)/d);
const out=x=>1-Math.pow(1-x,4);
const back=x=>{const c=1.5;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const ic=(p,s=18,w=2)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${p}"/></svg>`;
const I={search:"M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4",grid:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",bag:"M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0",users:"M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2 20a7 7 0 0 1 14 0M17 5a3 3 0 0 1 0 6M19 14a6 6 0 0 1 3 6",chart:"M4 20V10M10 20V4M16 20v-7M21 20H3",box:"M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",gear:"M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1",bell:"M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",plus:"M12 5v14M5 12h14",help:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17v.01",moon:"M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10",down:"M6 9l6 6 6-6"};
