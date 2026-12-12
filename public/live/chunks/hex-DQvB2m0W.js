const m={plain:{prefix:"",between:"",lineEnd:`
`},spaced:{prefix:"",between:" ",lineEnd:`
`},colons:{prefix:"",between:":",lineEnd:`
`},commas:{prefix:"",between:", ",lineEnd:`,
`},c:{prefix:"0x",between:", ",lineEnd:`,
`},escaped:{prefix:"\\x",between:"",lineEnd:`
`}},E=e=>Uint16Array.from({length:256},(i,a)=>e.charCodeAt(a>>4)<<8|e.charCodeAt(a&15));let d=null;const x=e=>Uint8Array.from(e,i=>i.charCodeAt(0));let y=null;const C=(e,i={})=>{const{format:a="plain",uppercase:A=!1,bytesPerLine:c=0}=i,t=e.length;if(t===0)return"";const s=m[a],p=x(s.prefix),h=x(s.between),w=x(s.lineEnd);d??={lower:E("0123456789abcdef"),upper:E("0123456789ABCDEF")};const g=A?d.upper:d.lower,b=c>0?Math.floor((t-1)/c):0,r=new Uint8Array(t*(p.length+2)+(t-1-b)*h.length+b*w.length);let o=0;for(let l=0;l<t;l++){if(l>0){const n=c>0&&l%c===0?w:h;for(let f=0;f<n.length;f++)r[o++]=n[f]}for(let n=0;n<p.length;n++)r[o++]=p[n];const u=g[e[l]];r[o]=u>>8,r[o+1]=u&255,o+=2}return(y??=new TextDecoder("latin1")).decode(r)};export{C as b};
