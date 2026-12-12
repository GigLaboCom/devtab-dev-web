import{n as S,w,o as x,a as j,h as k,s as P,p as E,r as H,q as m,t as y,v as _,x as O,y as A,z as C,c as R,l as v,k as D}from"./common-nsmDVl9D.js";import"./base64-mVrIp1h_.js";const T={9:"\\t",10:"\\n",13:"\\r"},n=e=>S(e)?`'${w(e,P("'\\"),(s,a)=>a?"\\ufffd":s===39?"\\'":s===92?"\\\\":s>255?`\\u${j(s)}`:T[s]??`\\x${k(s)}`)}'`:`'${e}'`,b=e=>`b'${x(e,{...T,39:"\\'",92:"\\\\"})}'`,u=e=>D(e)?n(e):`${n(e)}.encode()`,N=new TextEncoder,g=".replace(b'\\r', b'').replace(b'\\n', b'')",U=new Set(["GET","POST","PUT","PATCH","DELETE","HEAD","OPTIONS"]),I={generate(e){const s=[],a=["import requests"],t=[n(e.url)];e.headers.length>0&&(a.push(`headers = {
${e.headers.map(([d,i])=>`    ${n(d)}: ${u(i)},
`).join("")}}`),t.push("headers=headers"));const o=e.body;if(o?.kind==="raw")a.push(`data = ${u(o.text)}`),t.push("data=data");else if(o?.kind==="binary")a.push(`data = ${b(o.bytes)}`),t.push("data=data");else if(o?.kind==="file")a.push(`with open(${n(o.path)}, 'rb') as f:
    data = f.read()${o.strip?g:""}`),t.push("data=data");else if(o?.kind==="multipart"){const d=i=>"file"in i?`(${n(i.filename)}, open(${n(i.file)}, 'rb'))`:`(None, ${n(i.value)})`;a.push(C(o.fields)?`files = [
${o.fields.map(i=>`    (${n(i.name)}, ${d(i)}),
`).join("")}]`:`files = {
${o.fields.map(i=>`    ${n(i.name)}: ${d(i)},
`).join("")}}`),t.push("files=files")}e.user&&t.push(`auth=(${u(e.user[0])}, ${u(e.user[1])})`),e.timeoutSeconds!==null&&(t.push(`timeout=${String(e.timeoutSeconds)}`),s.push(y("requests"))),e.insecure&&t.push("verify=False"),e.followRedirects&&e.method==="HEAD"&&t.push("allow_redirects=True"),e.method!==e.method.toUpperCase()&&s.push(R("requests",e.method));const p=U.has(e.method),c=p?`requests.${v(e.method)}(`:"requests.request(";return p||t.unshift(n(e.method)),a.push(p&&t.length===1?`response = ${c}${t[0]})`:`response = ${c}
${t.map(d=>`    ${d},
`).join("")})`),s.push(...m(e.url,"requests")),{text:`${a.join(`

`)}
`,warnings:s}}},L={generate(e){const s=[],a=new Set(["http.client"]),t=[],o=E(H(e.url))??{scheme:"http",authority:"",target:"/",userinfo:!1};s.push(...m(e.url,"the code"));let p=o.authority;o.userinfo&&(p=p.slice(p.lastIndexOf("@")+1),s.push("http.client does not read user:password@ in the URL; left out."));const c=o.scheme==="https";!c&&o.scheme!=="http"&&s.push(`http.client speaks HTTP and HTTPS only; the code uses HTTP for ${o.scheme}://.`);const d=[n(p)];e.timeoutSeconds!==null&&(d.push(`timeout=${String(e.timeoutSeconds)}`),s.push(y("http.client"))),e.insecure&&c&&(a.add("ssl"),t.push(`context = ssl.create_default_context()
context.check_hostname = False
context.verify_mode = ssl.CERT_NONE`),d.push("context=context"));const i=e.headers.map(([f,h])=>`    ${n(f)}: ${u(h)},
`);e.user&&(a.add("base64"),i.push(`    'Authorization': 'Basic ' + base64.b64encode(${n(`${e.user[0]}:${e.user[1]}`)}.encode()).decode(),
`));const r=e.body;let l=null;if(r?.kind==="raw")t.push(`body = ${u(r.text)}`),l="body";else if(r?.kind==="binary")t.push(`body = ${b(r.bytes)}`),l="body";else if(r?.kind==="file")a.add("pathlib"),t.push(`body = pathlib.Path(${n(r.path)}).read_bytes()${r.strip?g:""}`),l="body";else if(r?.kind==="multipart"){a.add("uuid"),r.fields.some(h=>"file"in h)&&a.add("pathlib");const f=h=>"file"in h?`pathlib.Path(${n(h.file)}).read_bytes()`:`${n(h.value)}.encode()`;t.push(["boundary = uuid.uuid4().hex","parts = [",...r.fields.map(h=>`    (${b(N.encode(_(h)))}, ${f(h)}),`),"]","body = b''.join(","    b'--' + boundary.encode() + b'\\r\\n' + head + b'\\r\\n\\r\\n' + content + b'\\r\\n'","    for head, content in parts",`)
body += b'--' + boundary.encode() + b'--\\r\\n'`].join(`
`)),i.push(`    'Content-Type': 'multipart/form-data; boundary=' + boundary,
`),l="body"}t.push(i.length>0?`headers = {
${i.join("")}}`:"headers = {}");const $=[n(e.method),n(o.target)];return l&&$.push(`body=${l}`),$.push("headers=headers"),t.push([`conn = http.client.${c?"HTTPSConnection":"HTTPConnection"}(${d.join(", ")})`,`conn.request(${$.join(", ")})`,"response = conn.getresponse()","print(response.read().decode())"].join(`
`)),e.compressed&&s.push(O("http.client")),e.followRedirects&&s.push(A("http.client")),{text:`${[[...a].sort().map(f=>`import ${f}`).join(`
`),...t].join(`

`)}
`,warnings:s}}},W={python:I,"http-client":L};export{W as clients};
