import{j as E,r as g}from"./client-DbCkUQTf.js";import{e as P,S as I,c as D}from"./label-BCU_zgRc.js";const C=e=>typeof e=="boolean"?`${e}`:e===0?"0":e,y=P,O=(e,t)=>n=>{var o;if(t?.variants==null)return y(e,n?.class,n?.className);const{variants:c,defaultVariants:r}=t,v=Object.keys(c).map(s=>{const a=n?.[s],u=r?.[s];if(a===null)return null;const i=C(a)||C(u);return c[s][i]}),h=n&&Object.entries(n).reduce((s,a)=>{let[u,i]=a;return i===void 0||(s[u]=i),s},{}),l=t==null||(o=t.compoundVariants)===null||o===void 0?void 0:o.reduce((s,a)=>{let{class:u,className:i,...d}=a;return Object.entries(d).every(f=>{let[k,b]=f;return Array.isArray(b)?b.includes({...r,...h}[k]):{...r,...h}[k]===b})?[...s,u,i]:s},[]);return y(e,v,l,n?.class,n?.className)},R=O("cn-button group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap outline-none select-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",{variants:{variant:{default:"cn-button-variant-default",outline:"cn-button-variant-outline",secondary:"cn-button-variant-secondary",ghost:"cn-button-variant-ghost",destructive:"cn-button-variant-destructive",link:"cn-button-variant-link"},size:{default:"cn-button-size-default",xs:"cn-button-size-xs",sm:"cn-button-size-sm",lg:"cn-button-size-lg",icon:"cn-button-size-icon","icon-xs":"cn-button-size-icon-xs","icon-sm":"cn-button-size-icon-sm","icon-lg":"cn-button-size-icon-lg"}},defaultVariants:{variant:"default",size:"default"}}),Y=({className:e,variant:t="default",size:n="default",asChild:o=!1,...c})=>{const r=o?I:"button";return E.jsx(r,{"data-slot":"button","data-variant":t,"data-size":n,className:D(R({variant:t,size:n,className:e})),...c})};/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U=e=>e?.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase();/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function F(e,t,n=[]){if(t==null)throw new Error("[lucide]: iconNode is required when icon name is used");return{name:U(e),size:24,node:t,...n.length>0?{aliases:n}:{}}}/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K=e=>{let t="",n=!1;for(const o of e){if(o==="-"||o==="_"||o<=" "){n=t.length>0;continue}t.length===0?t+=o.toLowerCase():t+=n?o.toUpperCase():o,n=!1}return t};/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M=e=>{const t=K(e);return t.charAt(0).toUpperCase()+t.slice(1)};/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x=(...e)=>e.filter((t,n,o)=>!!t&&t.trim()!==""&&o.indexOf(t)===n).join(" ").trim();/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function w(e){return e!=null}function q(e,t={}){const n=t.attributeNames??{},o=i=>n[i]??i,c=e.size??e.width??m.width,r=e.size??e.height??m.height,v=e.aliases?.filter(i=>typeof i=="string"&&i.trim()!=="").map(i=>`lucide-${i}`)??[],h=[...e.name?[`lucide-${e.name}`]:[],...v],l=t.className?.split(" ").filter(Boolean)??[],s=t.includeDefaultClasses===!1?x(...l):x("lucide",...h,...l),a=t.absoluteStrokeWidth?Number(t.strokeWidth??m["stroke-width"])*Number(e.size??e.width??m.width)/Number(t.size??t.width??m.width):t.strokeWidth??m["stroke-width"];return["svg",{...Object.entries(m).reduce((i,[d,f])=>(i[o(d)]=f,i),{}),..."color"in t&&t.color&&{[o("stroke")]:t.color},..."size"in t&&w(t.size)&&{[o("width")]:t.size,[o("height")]:t.size},..."width"in t&&w(t.width)&&{[o("width")]:t.width},..."height"in t&&w(t.height)&&{[o("height")]:t.height},[o("stroke-width")]:a,...s&&{[o("class")]:s},[o("viewBox")]:`0 0 ${c} ${r}`,...t.hasA11yProp===!1?{[o("aria-hidden")]:"true"}:{},..."attributes"in t&&t.attributes},e.node.map(i=>{const[d,f,k]=i,b=t.nonScalingStroke?{[o("vector-effect")]:"non-scaling-stroke",...f}:f;return k?[d,b,k]:[d,b]})]}/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function H(e,t={}){return q(e,{...t,attributeNames:{...t.attributeNames,class:"className","stroke-width":"strokeWidth","stroke-linecap":"strokeLinecap","stroke-linejoin":"strokeLinejoin","vector-effect":"vectorEffect"}})}/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T=e=>{for(const t in e)if(t.startsWith("aria-")||t==="role"||t==="title")return!0;return!1},Z=g.createContext({}),G=()=>g.useContext(Z),J=g.forwardRef(({color:e,size:t,width:n,height:o,strokeWidth:c,absoluteStrokeWidth:r,nonScalingStroke:v,className:h="",children:l,iconNode:s=[],icon:a={node:s,aliases:[],size:24},...u},i)=>{const{size:d=24,strokeWidth:f=2,absoluteStrokeWidth:k=!1,nonScalingStroke:b=!1,color:A="currentColor",className:W=""}=G()??{},j=!!l||T(u),[L,V,B=[]]=H(a,{color:e??A,width:n??t??d,height:o??t??d,strokeWidth:c??f,absoluteStrokeWidth:r??k,nonScalingStroke:v??b,className:x(W,h),hasA11yProp:j,attributes:u});return g.createElement(L,{ref:i,...V},[...B.map(([_,$])=>g.createElement(_,$)),...Array.isArray(l)?l:[l]])});/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function z(e,t=[],n=[]){const o=typeof e=="string"?F(e,t,n):e,c=g.forwardRef(({className:r,...v},h)=>g.createElement(J,{ref:h,icon:o,className:r,...v}));return o.name&&(c.displayName=M(o.name)),c}/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N={name:"check",size:24,node:[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]};N.node;const p=z(N);/**
 * @license lucide-react v1.70.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S={name:"copy",size:24,node:[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]};S.node;const tt=z(S);export{Y as B,tt as C,p as a,O as b,z as c};
