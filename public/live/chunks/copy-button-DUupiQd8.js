import{M as $,r,j as E}from"./live-CViIUeR9.js";import{f as O,S as P,d as I,u as D}from"./tool-page-A49pEJDH.js";const H=e=>{const t=r.useRef(null);return r.useSyncExternalStore(n=>e.subscribe(n),()=>{const n=e.status(),o=t.current;return o&&o.gate===n.gate&&o.secrets===n.secrets&&o.declared===n.declared?o:(t.current=n,n)})},rt=(e,t,n)=>{const o=(e??$).history,i=r.useMemo(()=>o.forOwner(t,n),[o,t,n]),c=r.useMemo(()=>i.session(),[i]);return r.useEffect(()=>{const u=()=>void c.flush(),l=()=>{document.visibilityState==="hidden"&&u()};return addEventListener("pagehide",u),document.addEventListener("visibilitychange",l),()=>{removeEventListener("pagehide",u),document.removeEventListener("visibilitychange",l),c.end()}},[c]),{history:i,recorder:c,status:H(i)}},at=(e,t,n)=>{const o=r.useRef(n);o.current=n,r.useEffect(()=>{if(!t)return;let i=!0;return e.open(t.id).then(c=>{i&&o.current(c)},()=>{i&&o.current({ok:!1,reason:"damaged"})}),()=>{i=!1}},[e,t])},B=e=>typeof e=="boolean"?`${e}`:e===0?"0":e,V=O,M=(e,t)=>n=>{var o;if(t?.variants==null)return V(e,n?.class,n?.className);const{variants:i,defaultVariants:c}=t,u=Object.keys(i).map(a=>{const h=n?.[a],v=c?.[a];if(h===null)return null;const s=B(h)||B(v);return i[a][s]}),l=n&&Object.entries(n).reduce((a,h)=>{let[v,s]=h;return s===void 0||(a[v]=s),a},{}),d=t==null||(o=t.compoundVariants)===null||o===void 0?void 0:o.reduce((a,h)=>{let{class:v,className:s,...f}=h;return Object.entries(f).every(b=>{let[g,m]=b;return Array.isArray(m)?m.includes({...c,...l}[g]):{...c,...l}[g]===m})?[...a,v,s]:a},[]);return V(e,u,d,n?.class,n?.className)},K=M("cn-button group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap outline-none select-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",{variants:{variant:{default:"cn-button-variant-default",outline:"cn-button-variant-outline",secondary:"cn-button-variant-secondary",ghost:"cn-button-variant-ghost",destructive:"cn-button-variant-destructive",link:"cn-button-variant-link"},size:{default:"cn-button-size-default",xs:"cn-button-size-xs",sm:"cn-button-size-sm",lg:"cn-button-size-lg",icon:"cn-button-size-icon","icon-xs":"cn-button-size-icon-xs","icon-sm":"cn-button-size-icon-sm","icon-lg":"cn-button-size-icon-lg"}},defaultVariants:{variant:"default",size:"default"}}),U=({className:e,variant:t="default",size:n="default",asChild:o=!1,...i})=>{const c=o?P:"button";return E.jsx(c,{"data-slot":"button","data-variant":t,"data-size":n,className:I(K({variant:t,size:n,className:e})),...i})};/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F=e=>e?.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase();/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function q(e,t,n=[]){if(t==null)throw new Error("[lucide]: iconNode is required when icon name is used");return{name:F(e),size:24,node:t,...n.length>0?{aliases:n}:{}}}/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z=e=>{let t="",n=!1;for(const o of e){if(o==="-"||o==="_"||o<=" "){n=t.length>0;continue}t.length===0?t+=o.toLowerCase():t+=n?o.toUpperCase():o,n=!1}return t};/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G=e=>{const t=Z(e);return t.charAt(0).toUpperCase()+t.slice(1)};/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W=(...e)=>e.filter((t,n,o)=>!!t&&t.trim()!==""&&o.indexOf(t)===n).join(" ").trim();/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function L(e){return e!=null}function J(e,t={}){const n=t.attributeNames??{},o=s=>n[s]??s,i=e.size??e.width??k.width,c=e.size??e.height??k.height,u=e.aliases?.filter(s=>typeof s=="string"&&s.trim()!=="").map(s=>`lucide-${s}`)??[],l=[...e.name?[`lucide-${e.name}`]:[],...u],d=t.className?.split(" ").filter(Boolean)??[],a=t.includeDefaultClasses===!1?W(...d):W("lucide",...l,...d),h=t.absoluteStrokeWidth?Number(t.strokeWidth??k["stroke-width"])*Number(e.size??e.width??k.width)/Number(t.size??t.width??k.width):t.strokeWidth??k["stroke-width"];return["svg",{...Object.entries(k).reduce((s,[f,b])=>(s[o(f)]=b,s),{}),..."color"in t&&t.color&&{[o("stroke")]:t.color},..."size"in t&&L(t.size)&&{[o("width")]:t.size,[o("height")]:t.size},..."width"in t&&L(t.width)&&{[o("width")]:t.width},..."height"in t&&L(t.height)&&{[o("height")]:t.height},[o("stroke-width")]:h,...a&&{[o("class")]:a},[o("viewBox")]:`0 0 ${i} ${c}`,...t.hasA11yProp===!1?{[o("aria-hidden")]:"true"}:{},..."attributes"in t&&t.attributes},e.node.map(s=>{const[f,b,g]=s,m=t.nonScalingStroke?{[o("vector-effect")]:"non-scaling-stroke",...b}:b;return g?[f,m,g]:[f,m]})]}/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function Q(e,t={}){return J(e,{...t,attributeNames:{...t.attributeNames,class:"className","stroke-width":"strokeWidth","stroke-linecap":"strokeLinecap","stroke-linejoin":"strokeLinejoin","vector-effect":"vectorEffect"}})}/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X=e=>{for(const t in e)if(t.startsWith("aria-")||t==="role"||t==="title")return!0;return!1},Y=r.createContext({}),tt=()=>r.useContext(Y),et=r.forwardRef(({color:e,size:t,width:n,height:o,strokeWidth:i,absoluteStrokeWidth:c,nonScalingStroke:u,className:l="",children:d,iconNode:a=[],icon:h={node:a,aliases:[],size:24},...v},s)=>{const{size:f=24,strokeWidth:b=2,absoluteStrokeWidth:g=!1,nonScalingStroke:m=!1,color:j="currentColor",className:y=""}=tt()??{},z=!!d||X(v),[x,p,A=[]]=Q(h,{color:e??j,width:n??t??f,height:o??t??f,strokeWidth:i??b,absoluteStrokeWidth:c??g,nonScalingStroke:u??m,className:W(y,l),hasA11yProp:z,attributes:v});return r.createElement(x,{ref:s,...p},[...A.map(([S,w])=>r.createElement(S,w)),...Array.isArray(d)?d:[d]])});/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function R(e,t=[],n=[]){const o=typeof e=="string"?q(e,t,n):e,i=r.forwardRef(({className:c,...u},l)=>r.createElement(et,{ref:l,icon:o,className:c,...u}));return o.name&&(i.displayName=G(o.name)),i}/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _={name:"check",size:24,node:[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]};_.node;const nt=R(_);/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T={name:"copy",size:24,node:[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]};T.node;const ot=R(T),st=e=>navigator.clipboard.writeText(e),ut=({value:e,label:t,icon:n=!1,resetAfterMs:o,resetKey:i,write:c=st,onCopied:u,onError:l,outcome:d,disabled:a,variant:h="ghost",size:v,...s})=>{const f=D(),b=typeof e=="string"?e:void 0,g=typeof e=="string"?e:i,[m,j]=r.useState({outcome:"idle",of:void 0}),y=Object.is(m.of,g)?m.outcome:"idle",z=r.useRef(void 0);r.useEffect(()=>()=>clearTimeout(z.current),[]);const x=(w,C)=>{j({outcome:w,of:C}),clearTimeout(z.current),o!==void 0&&(z.current=setTimeout(()=>j(N=>Object.is(N.of,C)?{...N,outcome:"idle"}:N),o))},p=r.useRef(x);p.current=x,r.useEffect(()=>{d?.ok&&d.text===b&&p.current("copied",b)},[d,b]);const A=()=>{const w=g,C=typeof e=="string"?e:e();C!==""&&c(C).then(()=>{x("copied",w),u?.(C)},N=>{x("failed",w),l?.(N)})},S=y==="copied"?f.copy.copied:y==="failed"?f.copy.notCopied:t??f.copy.copy;return E.jsx(U,{type:"button",variant:h,size:v??(n?"icon-xs":"sm"),"data-slot":"copy-button","data-copied":y==="copied"||void 0,disabled:a||e==="",onClick:A,...n?{"aria-label":S,title:S}:{},...s,children:n?y==="copied"?E.jsx(nt,{"aria-hidden":"true"}):E.jsx(ot,{"aria-hidden":"true"}):S})};export{U as B,ut as C,at as a,nt as b,R as c,M as d,rt as u};
