const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./SearchPage-PtlIa7Aq.js","./i18n-DeX6SwB8.js","./SongRow-DpIUFEXo.js","./SearchPage-9kE1nlwU.css","./LibraryPage-B9R3pdQe.js","./LibraryPage-CARBsy_S.css","./PlaylistsPage-B3f6zw2x.js","./usePolling-Cr95CJKy.js","./PlaylistsPage-tDzm7ROL.css","./StatsPage-pAhsKpw9.js","./StatsPage-BGojAsYs.css","./CachePage-D73UUPsI.js","./CachePage-BVbxI6Ei.css","./LogsPage-DHltXfu4.js","./LogsPage-DfE4WCH2.css","./SettingsPage-ghZfnP75.js","./SettingsPage-CGdQitbP.css"])))=>i.map(i=>d[i]);
import{$t as e,Bt as t,Ct as n,F as r,Ft as i,G as a,H as o,Ht as s,I as c,It as l,Jt as u,Kt as d,Lt as f,Mt as p,Nt as m,O as h,Ot as g,Pt as _,Q as v,Qt as y,R as b,Rt as x,St as S,Tt as C,Ut as w,V as T,Vt as E,X as D,Xt as ee,Yt as O,Z as k,Zt as A,_ as j,_n as M,_t as N,an as te,bt as ne,d as re,dn as ie,f as ae,fn as P,ft as oe,g as se,gn as ce,hn as F,ht as le,i as ue,in as de,it as fe,j as pe,jt as me,l as he,ln as ge,m as _e,mn as ve,n as ye,nn as be,o as I,on as xe,p as Se,pn as Ce,qt as we,r as Te,rn as L,sn as Ee,tn as De,u as Oe,vn as R,vt as ke,wt as Ae,x as je,xt as Me,yt as Ne,zt as z}from"./i18n-DeX6SwB8.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var Pe=ve(null);function Fe(e,t,n){let r=e.currentTarget;Pe.value={anchor:r,content:t,label:n??(r.getAttribute(`aria-label`)||r.textContent?.trim()||``),byKey:e.detail===0}}var Ie=[`placeholder`,`aria-label`],Le={type:`submit`,class:`btn btn-main`},Re=[`aria-label`],ze=[`role`,`aria-checked`,`onClick`],Be={key:2},Ve=Ae(E({__name:`AppMenu`,setup(e){let t=P(null),n=P([]),r=m(()=>Array.isArray(n.value)?n.value:[]),a=m(()=>Array.isArray(n.value)?null:n.value),o=P(``),s=P(``),c=null,h=null,v=CSS.supports(`position-area`,`block-end`)&&CSS.supports(`anchor-name`,`--menu`),b=()=>[...t.value?.querySelectorAll(`.mi, input`)??[]],x=()=>!!t.value?.matches(`:popover-open`);L(Pe,async e=>{if(!e||!t.value)return;Pe.value=null;let r=h===e.anchor;h=null,!r&&(w(),c=e.anchor,n.value=e.content,s.value=e.label,await S(),e.byKey&&b()[0]?.focus())});async function S(){o.value=``,await d(),t.value&&c?.isConnected&&(c.setAttribute(`aria-expanded`,`true`),v&&c.style.setProperty(`anchor-name`,`--menu`),x()||t.value.showPopover(),C())}function C(){let e=t.value;if(v||!e||!c)return;let n=c.getBoundingClientRect(),r=e.offsetWidth,i=e.offsetHeight+8,a=innerHeight-n.bottom;e.style.left=`${Math.max(8,Math.min(n.right-r,innerWidth-r-8))}px`,e.style.top=`${i<=a||n.top<a?n.bottom:Math.max(0,n.top-i)}px`}function w(){c?.setAttribute(`aria-expanded`,`false`),c?.style.removeProperty(`anchor-name`)}function T(){let e=c;x()&&t.value.hidePopover(),d(()=>{let t=document.activeElement;e?.isConnected&&(!t||t===document.body)&&e.focus({preventScroll:!0})})}async function E(e){let t=await e.run();if(!t)return T();n.value=t,await S(),b()[0]?.focus()}async function D(){let e=o.value.trim(),t=a.value;e&&t&&(T(),await t.submit(e))}function ee(e){h=x()&&c?.contains(e.target)?c:null}function k(e){if(h=null,!x())return;let n=document.activeElement,r=b();if(e.key===`ArrowDown`&&n===c){e.preventDefault(),r[0]?.focus();return}if(!n||!t.value.contains(n)||a.value)return;if(e.key===`Tab`){t.value.hidePopover();return}let i=r.indexOf(n),o=r.length,s={ArrowDown:(i+1)%o,ArrowUp:(i-1+o)%o,Home:0,End:o-1}[e.key];s!==void 0&&(e.preventDefault(),r[s].focus())}return u(()=>{document.addEventListener(`pointerdown`,ee,!0),document.addEventListener(`keydown`,k)}),we(()=>{document.removeEventListener(`pointerdown`,ee,!0),document.removeEventListener(`keydown`,k)}),(e,n)=>{let c=y(`Icon`);return O(),f(`div`,{ref_key:`el`,ref:t,popover:`auto`,class:`menu`,onToggle:n[1]||=e=>{e.newState===`closed`&&w()}},[a.value?(O(),f(`form`,{key:0,class:`menu-form`,onSubmit:me(D,[`prevent`])},[xe(_(`input`,{"onUpdate:modelValue":n[0]||=e=>o.value=e,class:`inp`,maxlength:`60`,autocomplete:`off`,placeholder:a.value.label,"aria-label":a.value.label},null,8,Ie),[[g,o.value]]),_(`button`,Le,R(a.value.submitLabel),1)],32)):(O(),f(`div`,{key:1,role:`menu`,"aria-label":s.value},[(O(!0),f(p,null,A(r.value,(e,t)=>(O(),f(`button`,{key:t,type:`button`,class:ce([`mi`,{danger:e.danger}]),role:e.checked===void 0?`menuitem`:`menuitemradio`,"aria-checked":e.checked,tabindex:`-1`,onClick:t=>E(e)},[e.checked===void 0?e.icon?(O(),i(c,{key:1,icon:e.icon},null,8,[`icon`])):l(``,!0):(O(),i(c,{key:0,icon:`check`,style:M({visibility:e.checked?`visible`:`hidden`})},null,8,[`style`])),_(`span`,null,R(e.label),1),e.note?(O(),f(`small`,Be,R(e.note),1)):l(``,!0)],10,ze))),128))],8,Re))],544)}}}),[[`__scopeId`,`data-v-249c8bdd`]]),He=3e3,Ue=ve(null),B=ve([]),We=ve([]),Ge=P(null),Ke=ie({playhead:0}),qe=!1,Je=0,Ye=P(0),Xe=`none`;function Ze(e){e.queue&&(B.value=e.queue.items,We.value=e.queue.history,Xe=e.queue_tag),Ue.value=e,Je=performance.now(),Ye.value=Je,Ke.playhead=ct(e.playhead),Ge.value=null}var Qe=e=>!!e&&e!==n.value,$e=0,et=0,tt=0;async function nt(e){let t=n.value,r=++$e;tt++;try{let n=await e(Xe);return!Qe(t)&&r>et&&(et=r,Ze(n)),n}catch(e){throw Xe=`none`,e}finally{tt--,!tt&&et!==$e&&(rt??Promise.resolve()).then(it)}}var rt=null;function it(){return rt??=(async()=>{let e=n.value,t=$e;try{let n=await T(at()?`none`:Xe);!Qe(e)&&!tt&&t===$e&&(et=$e,Ze(n))}catch(t){Qe(e)||(Ge.value=t instanceof Error?t.message:String(t))}finally{rt=null}})()}function at(){return B.value.some(e=>e.download)}L(n,(e,t)=>{t&&(Ue.value=null,B.value=[],We.value=[],Xe=`none`,Ge.value=null,Ke.playhead=0,rt=null,qe&&it())});var ot=.25,st=0;function ct(e){return Math.floor(e/ot)*ot}function lt(){let e=Ue.value;return!!e&&e.play&&!e.empty&&!e.prep}function ut(){st=0;let e=Ue.value;if(!e||!lt())return;let t=(performance.now()-Je)/1e3,n=e.current?.duration||0,r=e.playhead+t,i=ct(n>0?Math.min(r,n):r);i!==Ke.playhead&&(Ke.playhead=i),st=requestAnimationFrame(ut)}function dt(){!st&&lt()&&(st=requestAnimationFrame(ut))}L(()=>lt(),dt);function ft(){let e=Ue.value;if(e?.prep||e?.current?.download)return 1e3;let t=lt()&&e?.current?.duration?(e.current.duration-e.playhead)*1e3-(performance.now()-Je):1/0;return Math.min(He,Math.max(400,t+250))}var pt;async function mt(){clearTimeout(pt),await it(),clearTimeout(pt),document.visibilityState!==`hidden`&&(pt=setTimeout(mt,ft()))}function ht(){document.visibilityState===`hidden`?clearTimeout(pt):mt()}function gt(){qe||(qe=!0,document.addEventListener(`visibilitychange`,ht),mt())}async function _t(e){try{return await nt(t=>D(e,t)),!0}catch(e){return Ge.value=e instanceof Error?e.message:String(e),!1}}async function vt(e){try{return await nt(t=>v(e,t)),!0}catch{return!1}}function yt(e,t){let n=B.value.slice();return n.splice(t,0,...n.splice(e,1)),B.value=n,Xe=`none`,vt({action:`move`,index:e,to:t})}function V(){return gt(),{status:Ue,queue:B,history:We,error:Ge,clock:Ke,progress:m(()=>{let e=Ue.value?.current?.duration||0;return e?Math.min(1,Ke.playhead/e):0}),syncedAt:Ye,refresh:it,run:nt,control:_t,editQueue:vt}}function bt(e){(!Number.isFinite(e)||e<0)&&(e=0);let t=Math.floor(e),n=Math.floor(t/3600),r=Math.floor(t%3600/60),i=t%60,a=n>0?String(r).padStart(2,`0`):String(r),o=String(i).padStart(2,`0`);return n>0?`${n}:${a}:${o}`:`${a}:${o}`}var xt=P(null),St=P(null),Ct=P(0),wt,Tt=!1;function Et(){let{status:e,clock:t,control:n}=V();Tt||(Tt=!0,Ee(!0).run(()=>{L(()=>e.value?.prep,e=>{e||(Ct.value=0)}),L(()=>e.value?.current?.uid,()=>{xt.value=null,Ct.value=0})}));let r=m(()=>e.value?.current?.duration||0),i=m(()=>r.value>0),a=m(()=>xt.value??(St.value===null?t.playhead:St.value*r.value)),o=m(()=>St.value!==null&&xt.value===null?St.value:r.value?Math.min(1,Math.max(0,a.value/r.value)):0);function s(e){return Math.min(Math.max(0,r.value-1),Math.max(0,e))}async function c(e){clearTimeout(wt),Ct.value=performance.now(),t.playhead=e,await n({action:`seek`,position:e}),xt.value=null}function l(e){xt.value=e,clearTimeout(wt),wt=setTimeout(()=>{xt.value!==null&&c(xt.value)},400)}return{dragAt:xt,duration:r,canSeek:i,shownPlayhead:a,shownProgress:o,clampSeek:s,seek:c,scheduleSeek:l,showPrep:m(()=>!e.value?.current||!e.value.prep?!1:!Ct.value||performance.now()-Ct.value>4e3)}}var Dt=[`aria-label`],Ot={key:0,class:`hint`},kt={key:1,class:`nudge`},At={key:0,class:`hint`},jt=[`title`,`aria-label`],Mt=[`title`,`aria-label`],Nt=[`title`,`aria-label`],Pt={key:0,class:`lead`},Ft={key:0,class:`hint unaligned`},It=[`tabindex`],Lt=[`data-line`],Rt={key:0},zt={key:1,"aria-hidden":`true`},Bt={key:2},Vt={key:1,class:`plain`},Ht=null,Ut=Ae(E({__name:`LyricsPage`,props:{current:{}},emits:[`close`],setup(t,{emit:n}){let a=t,o=n,{clock:s}=V(),{dragAt:c,canSeek:h,seek:g}=Et(),v=P(null),b=P(``);L(()=>[a.current.id,a.current.lyrics],async([e,t])=>{if(b.value!==e&&(v.value=null,b.value=``),!(t!==`found`&&t!==`instrumental`||b.value===e)){Ht?.id===e&&(v.value=Ht.data,b.value=e);try{let t=await r(e);if(a.current.id!==e)return;v.value=t,b.value=e,Ht={id:e,data:t}}catch{}}},{immediate:!0});let x=m(()=>v.value?.lines??[]),S=P(0);L(()=>v.value?.offset,e=>{S.value=e??0},{immediate:!0});let C=m(()=>x.value.length>0&&(!!v.value?.aligned||S.value!==(v.value?.offset??0))),w=m(()=>h.value&&C.value),T=m(()=>{if(!C.value)return-1;let e=(c.value??s.playhead)-S.value+.2,t=x.value,n=0,r=t.length-1,i=-1;for(;n<=r;){let a=n+r>>1;t[a][0]<=e?(i=a,n=a+1):r=a-1}return i}),E=P(null),D=-1/0;function ee(){D=performance.now()}let j=matchMedia(`(prefers-reduced-motion: reduce)`);function M(e){let t=E.value?.querySelector(`[data-line="${T.value}"]`);E.value&&t&&E.value.scrollTo({top:t.offsetTop-E.value.clientHeight*.42+t.clientHeight/2,behavior:e&&!j.matches?`smooth`:`auto`})}L(T,()=>{performance.now()-D<4e3||E.value?.querySelector(`:focus-visible`)||d(()=>M(!0))}),L(v,()=>d(()=>M(!1))),u(()=>M(!1));function N(e){w.value&&g(Math.max(0,e+S.value))}let ne=m(()=>Math.max(0,T.value));function re(e,t){let n=x.value.length-1,r={ArrowDown:Math.min(n,t+1),ArrowUp:Math.max(0,t-1),Home:0,End:n}[e.key];r!==void 0&&(e.preventDefault(),E.value?.querySelector(`[data-line="${r}"] > button`)?.focus())}let ie;function ae(e){S.value=Math.round(e*10)/10,clearTimeout(ie);let t=a.current.id,n=S.value;ie=setTimeout(async()=>{try{let e=await k(t,n);Ht={id:t,data:e},a.current.id===t&&(v.value=e)}catch{}},600)}we(()=>clearTimeout(ie));let oe=m(()=>I(`lyrics.offset`,{s:`${S.value>0?`+`:``}${S.value.toFixed(1)}`})),se=m(()=>{let e=v.value?.source;return e===`netease`?I(`lyrics.netease`):e===`lrclib`?`LRCLIB`:e||``}),le=m(()=>{switch(a.current.lyrics){case`waiting`:return I(`lyrics.waiting`);case`pending`:return I(`lyrics.pending`);case`none`:return I(`lyrics.none`);case`instrumental`:return I(`lyrics.instrumental`);default:return v.value?``:I(`lyrics.pending`)}});return(t,n)=>{let r=y(`Icon`);return O(),f(`section`,{class:`lyr`,"aria-label":F(I)(`lyrics.title`)},[_(`header`,null,[_(`h1`,null,R(F(I)(`lyrics.title`)),1),se.value?(O(),f(`span`,Ot,R(F(I)(`lyrics.source`,{source:se.value})),1)):l(``,!0),x.value.length?(O(),f(`div`,kt,[S.value?(O(),f(`span`,At,R(oe.value),1)):l(``,!0),_(`button`,{type:`button`,class:`btn`,title:F(I)(`lyrics.earlier`),"aria-label":F(I)(`common.itemAction`,{action:`−0.5s`,title:F(I)(`lyrics.earlier`)}),onClick:n[0]||=e=>ae(S.value-.5)},`−0.5s`,8,jt),_(`button`,{type:`button`,class:`btn`,title:F(I)(`lyrics.later`),"aria-label":F(I)(`common.itemAction`,{action:`+0.5s`,title:F(I)(`lyrics.later`)}),onClick:n[1]||=e=>ae(S.value+.5)},`+0.5s`,8,Mt),S.value?(O(),f(`button`,{key:1,type:`button`,class:`btn`,onClick:n[2]||=e=>ae(0)},R(F(I)(`lyrics.reset`)),1)):l(``,!0)])):l(``,!0),_(`button`,{type:`button`,class:`row-ic`,title:F(I)(`lyrics.close`),"aria-label":F(I)(`lyrics.close`),onClick:n[3]||=e=>o(`close`)},[z(r,{icon:`xmark`})],8,Nt)]),le.value?(O(),f(`p`,Pt,R(le.value),1)):v.value?(O(),f(p,{key:1},[x.value.length&&!C.value?(O(),f(`p`,Ft,R(F(I)(`lyrics.unaligned`)),1)):l(``,!0),_(`div`,{ref_key:`box`,ref:E,class:ce([`box`,{follow:C.value}]),tabindex:w.value?void 0:0,onWheelPassive:ee,onTouchmovePassive:ee,onKeydown:ee},[x.value.length?(O(!0),f(p,{key:0},A(x.value,(t,n)=>(O(),f(`p`,{key:n,"data-line":n,class:ce({on:n===T.value})},[(O(),i(e(w.value?`button`:`span`),{type:w.value?`button`:void 0,tabindex:w.value?n===ne.value?0:-1:void 0,onClick:e=>N(t[0]),onKeydown:e=>re(e,n)},{default:te(()=>[t[1]?(O(),f(`span`,Rt,R(t[1]),1)):(O(),f(`span`,zt,`♪`)),t[2]?(O(),f(`small`,Bt,R(t[2]),1)):l(``,!0)]),_:2},1064,[`type`,`tabindex`,`onClick`,`onKeydown`]))],10,Lt))),128)):(O(),f(`p`,Vt,R(v.value.plain),1))],42,It)],64)):l(``,!0)],8,Dt)}}}),[[`__scopeId`,`data-v-17ffa980`]]);function Wt(e){return/^https?:\/\//.test(e.title)?I(`np.loadingTitle`):e.track||e.title||I(`common.untitled`)}function Gt(e){return e.artist&&e.artist!==`??`?e.artist:he(e.type)}function Kt(){let{status:e}=V(),t=m(()=>e.value?.current??null);return{current:t,title:m(()=>t.value?Wt(t.value):I(`queue.empty`)),artist:m(()=>t.value?Gt(t.value):``)}}var qt=null;function Jt(e){let{clock:t}=V(),n=P(null),i=P(``);L(()=>[e.value?.id??``,e.value?.lyrics],async([t,a])=>{if(i.value!==t&&(n.value=null,i.value=``),t&&a===`found`&&i.value!==t){qt?.id===t&&(n.value=qt.data,i.value=t);try{let a=await r(t);if(e.value?.id!==t)return;n.value=a,i.value=t,qt={id:t,data:a}}catch{}}},{immediate:!0});let a=m(()=>n.value?.offset??0),o=m(()=>{let e=n.value,t=e?.lines??[];return t.length&&(e?.aligned||a.value!==0)?t:[]});return{lines:o,active:m(()=>{let e=o.value;if(!e.length)return-1;let n=t.playhead-a.value+.2,r=0,i=e.length-1,s=-1;for(;r<=i;){let t=r+i>>1;e[t][0]<=n?(s=t,r=t+1):i=t-1}return s})}}var Yt=new Set,Xt=0,Zt=!1;function Qt(){Zt||(Zt=!0,Ee(!0).run(()=>{let{shownProgress:e}=Et();de(()=>{Xt=e.value;for(let e of Yt)e.style.setProperty(`--p`,String(Xt))},{flush:`post`})}))}function $t(e,t){t===!1?Yt.delete(e)&&e.style.removeProperty(`--p`):(Qt(),Yt.add(e),e.style.setProperty(`--p`,String(Xt)))}var en={mounted:(e,{value:t})=>$t(e,t),updated:(e,{value:t,oldValue:n})=>{t!==n&&$t(e,t)},beforeUnmount:e=>{Yt.delete(e)}},tn=300,nn=new Map;function rn(e,t){let n=nn.get(e);if(n)return nn.delete(e),nn.set(e,n),n;let r=j(e,t?{priority:t}:{}).then(async e=>e.ok?URL.createObjectURL(await e.blob()):null).catch(()=>null);for(nn.set(e,r),r.then(t=>{t===null&&nn.get(e)===r&&nn.delete(e)});nn.size>tn;){let[e,t]=nn.entries().next().value;nn.delete(e),t.then(e=>{e&&URL.revokeObjectURL(e)})}return r}var an=[`src`],on=E({__name:`AuthImg`,props:{src:{}},setup(e){let t=e,n=De(),r=P(null),i=P(ke?void 0:Ne(t.src)||void 0),a=!ke||n.loading!==`lazy`,o=null,s=``;async function c(){let e=Ne(t.src);if(!ke||!e||e.startsWith(`data:`)||e.startsWith(`blob:`)){i.value=e||void 0;return}if(!a)return;s=e;let r=n.fetchpriority,o=await rn(e,r===`high`||r===`low`?r:void 0);s===e&&(i.value=o??`data:,`)}return L(()=>t.src,()=>{c()}),u(()=>{!a&&r.value&&`IntersectionObserver`in window?(o=new IntersectionObserver(e=>{e.some(e=>e.isIntersecting)&&(a=!0,o?.disconnect(),o=null,c())},{rootMargin:`200px`}),o.observe(r.value)):a=!0,c()}),we(()=>o?.disconnect()),(e,t)=>(O(),f(`img`,{ref_key:`el`,ref:r,src:i.value},null,8,an))}}),sn={key:0,class:`cv`},cn={key:1,class:`cv cv-none`,"aria-hidden":`true`},ln=E({__name:`CoverArt`,props:{title:{},item:{default:null},src:{default:``},large:{type:Boolean,default:!1},lazy:{type:Boolean,default:!1}},setup(e){let t=e,n=m(()=>t.src||(t.item?.has_thumbnail?le(t.item.id,{small:!0}):``)),r=m(()=>t.large&&t.item?.has_thumbnail?le(t.item.id,{version:t.item.artwork||`pending`}):``),a=P(!1);L(n,()=>{a.value=!1});let o=P(``);return(t,s)=>n.value&&!a.value?(O(),f(`span`,sn,[z(on,{src:n.value,alt:``,loading:e.lazy?`lazy`:void 0,decoding:`async`,onError:s[0]||=e=>a.value=!0},null,8,[`src`,`loading`]),r.value?(O(),i(on,{key:0,src:r.value,alt:``,fetchpriority:`high`,style:M({opacity:+(o.value===r.value)}),onLoad:s[1]||=e=>o.value=r.value},null,8,[`src`,`style`])):l(``,!0)])):(O(),f(`span`,cn,[_(`b`,null,R(e.title),1)]))}}),un={class:`mini-b`},dn={class:`mini-t`},fn={key:0,class:`mini-s`},pn={key:1,class:`mini-l`},mn={key:2,class:`mini-p`},hn=E({__name:`MiniPlayer`,setup(e){let{current:t,title:n,artist:r}=Kt(),{lines:a,active:o}=Jt(t),s=m(()=>a.value[Math.max(0,o.value)]?.[1]||(a.value.length?`♪`:``));return(e,a)=>(O(),f(`div`,{key:F(t)?.uid,class:ce([`mini`,{sings:s.value}])},[F(t)?(O(),i(ln,{key:0,item:F(t),title:F(n),large:``},null,8,[`item`,`title`])):l(``,!0),_(`div`,un,[_(`p`,dn,R(F(n)),1),F(t)?(O(),f(`p`,fn,R(F(r)),1)):l(``,!0),s.value?(O(),f(`p`,pn,R(s.value),1)):l(``,!0),F(t)?.duration?xe((O(),f(`div`,mn,null,512)),[[F(en)]]):l(``,!0)])],2))}}),gn=P(null),_n=P([]),vn=!1;async function yn(){try{gn.value=await c()}catch{}}async function bn(){if(!gn.value?.can_have_playlists)_n.value=[];else try{_n.value=await b()}catch{}}function xn(){return vn||(vn=!0,yn().then(bn)),{me:gn,playlists:_n,reloadMe:yn,reloadPlaylists:bn}}var Sn=P(new Set),Cn=P(null),wn=P(new Set),Tn=!1;async function En(){try{let e=await h();Sn.value=new Set(e.item_ids),Cn.value=e.playlist_id}catch{}}async function Dn(e,t){if(wn.value.has(e))return!0;let n=!Sn.value.has(e);wn.value=new Set(wn.value).add(e);let r=new Set(Sn.value);n?r.add(e):r.delete(e),Sn.value=r;try{let e=await oe(t,n);return Sn.value=new Set(e.item_ids),Cn.value=e.playlist_id,xn().reloadPlaylists(),!0}catch{return await En(),!1}finally{let t=new Set(wn.value);t.delete(e),wn.value=t}}function On(){if(!Tn){Tn=!0;let{me:e,reloadMe:t}=xn();(e.value?Promise.resolve():t()).then(()=>{e.value?.can_have_playlists&&En()})}return{favoriteIds:Sn,favoritesPlaylistId:Cn,favoriteBusy:wn,reloadFavorites:En,toggleFavorite:Dn}}var kn={polite:250,assertive:50},An=1500,jn=7e3,Mn={},Nn={polite:``,assertive:``},Pn={},Fn={},In={polite:{text:``,at:0},assertive:{text:``,at:0}};function Ln(e){let t=document.createElement(`div`);return t.className=`visually-hidden`,e===`polite`?t.setAttribute(`role`,`status`):t.setAttribute(`aria-live`,`assertive`),t.setAttribute(`aria-atomic`,`true`),t.dataset.announcer=e,document.body.append(t),t}function Rn(){if(typeof document<`u`&&document.body)for(let e of[`polite`,`assertive`])Mn[e]?.isConnected||(Mn[e]=Ln(e))}function zn(){try{return document.querySelector(`dialog:modal`)}catch{return document.querySelector(`dialog[open]`)}}function Bn(e){let t=Nn[e];if(Nn[e]=``,!t)return;let n=zn();if(n){Nn[e]=t,n.addEventListener(`close`,()=>setTimeout(()=>Bn(e),100),{once:!0});return}let r=Date.now();if(In[e].text===t&&r-In[e].at<An)return;In[e]={text:t,at:r};let i=document;if(typeof i.ariaNotify==`function`)try{i.ariaNotify(t,{priority:e===`assertive`?`high`:`normal`});return}catch{}Rn();let a=Mn[e];a&&(a.textContent=``,clearTimeout(Fn[e]),setTimeout(()=>{a.textContent=t,Fn[e]=setTimeout(()=>{a.textContent=``},jn)},50))}function Vn(e,t={}){let n=e.trim();if(!n||typeof document>`u`)return;let r=t.assertive?`assertive`:`polite`;Nn[r]=n,clearTimeout(Pn[r]),Pn[r]=setTimeout(()=>Bn(r),kn[r])}var Hn=2600,Un=P(``),Wn=P(!1),Gn;function H(e,t={}){Un.value=e,Wn.value=!0,Vn(e,{assertive:t.error}),clearTimeout(Gn),Gn=setTimeout(()=>{Wn.value=!1},t.error?Hn*2:Hn)}function Kn(){let{me:e,playlists:t,reloadPlaylists:n}=xn(),{favoriteIds:r,toggleFavorite:i,reloadFavorites:a}=On();async function o(e,t){let n=!r.value.has(e);await i(e,t)?H(I(n?`fav.added`:`fav.removed`)):H(I(`fav.failed`),{error:!0})}async function s(e,t,r){try{let i=await se(e,r);H(I(i.added?`atp.added`:`atp.already`,{name:t})),i.added&&a(),n()}catch{H(I(`atp.failed`),{error:!0})}}async function c(e,t){let n;try{n=(await je(e)).id}catch{H(I(`atp.createFailed`),{error:!0});return}await s(n,e,t)}function l(e){return[...t.value.map(t=>{let n=t.favorites?I(`fav.name`):t.name;return{label:n,icon:t.favorites?`heart`:`list-ul`,note:String(t.count),run:()=>{s(t.id,n,e)}}}),{label:I(`atp.new`),icon:`plus`,run:()=>({label:I(`atp.name`),submitLabel:I(`atp.add`),submit:t=>c(t,e)})}]}function u(t,n=I(`atp.header`)){return e.value?.can_have_playlists?[{label:n,icon:`list-ul`,run:()=>l(t)}]:[]}function d(t,n,i=n){if(!e.value?.can_have_playlists)return[];let a=r.value.has(t);return[{label:I(a?`fav.remove`:`fav.add`),icon:a?`heart`:[`far`,`heart`],run:()=>{o(t,n)}},...u(i)]}return{me:e,favoriteIds:r,songItems:d,addItem:u,toggleFav:o}}var qn=m(()=>{let e=B.value.map((e,t)=>({item:e,index:t})),t=Ue.value?.current?.uid,n=Math.max(0,e.findIndex(e=>e.item.uid===t));return[...e.slice(n),...e.slice(0,n)]}),Jn=()=>H(I(`common.failed`),{error:!0});async function Yn(e,t){let n=B.value.findIndex(t=>t.uid===e);if(n<0)return;let r=Wt(B.value[n]);if(!await vt({action:t,index:n}))return Jn();t===`remove`&&H(I(`queue.removed`,{title:r}))}async function Xn(e,t,n){let r=B.value.findIndex(t=>t.uid===e),i=B.value.findIndex(e=>e.uid===t);if(r<0||i<0||r===i)return;let a=i-+(r<i)+ +(n===`after`);if(a===r)return;let o=Wt(B.value[r]);if(!await yt(r,a))return Jn();H(I(`queue.moved`,{title:o,n:qn.value.findIndex(t=>t.item.uid===e)+1}))}async function Zn(e,t){let n=qn.value,r=n.findIndex(t=>t.item.uid===e),i=n[r+t];if(r<1||!i||r+t<1)return;let a=Xn(e,i.item.uid,t<0?`before`:`after`);await d(),document.querySelector(`.slot[data-uid="${CSS.escape(e)}"]`)?.scrollIntoView({block:`nearest`}),await a}async function Qn(e){await vt({action:`remove_group`,group:e.key})?H(I(`queue.removed`,{title:e.name||I(`common.untitled`)})):Jn()}function $n(){let{songItems:e,addItem:t}=Kn();function n(t){let n=qn.value,r=n.findIndex(e=>e.item.uid===t),i=n[r];if(!i)return[];let a=[];r>0&&a.push({label:I(`common.playNow`),icon:`play`,run:()=>{Yn(t,`play`)}}),r>1&&a.push({label:I(`common.playNext`),icon:`arrow-turn-up`,run:()=>{Yn(t,`top`)}},{label:I(`queue.moveUp`),icon:`angle-up`,run:()=>{Zn(t,-1)}}),r>0&&r<n.length-1&&a.push({label:I(`queue.moveDown`),icon:`angle-down`,run:()=>{Zn(t,1)}});let o=i.item.id;return a.push(...e(o,{source:`library`,item_id:o},r?{source:`queue`,index:i.index}:{source:`current`}),{label:I(`common.remove`),icon:`xmark`,danger:!0,run:()=>{Yn(t,`remove`)}}),a}return{openEntryMenu:(e,t)=>Fe(e,n(t)),openCurrentMenu:e=>Fe(e,n(Ue.value?.current?.uid??``)),openGroupMenu:(e,t,n)=>Fe(e,[{label:I(`queue.groupPlay`),icon:`play`,run:()=>{Yn(n,`play`)}},{label:I(`queue.groupRemove`),icon:`xmark`,danger:!0,run:()=>{Qn(t)}}]),openQueueMenu:e=>Fe(e,[...t({source:`all_queue`},I(`queue.save`)),{label:I(`queue.clear`),icon:`trash-can`,danger:!0,run:async()=>{await vt({action:`clear`})||Jn()}}])}}var er=matchMedia(`(prefers-reduced-motion: reduce)`),tr=matchMedia(`(max-width: 719px)`),nr=matchMedia(`(max-height: 300px)`),rr=new Set,ir=null;function ar(e){ir=e}var or=()=>[...rr].some(e=>e.kind!==`turn`);function sr(e){rr.delete(e)&&(e.clean?.(),ir?.toggleAttribute(`data-flying`,or()))}function cr(e,t,n,r,i){let a=t.animate(n,{fill:`backwards`,...r}),o={a,kind:e,clean:i};rr.add(o),e!==`turn`&&ir?.toggleAttribute(`data-flying`,!0),a.onfinish=()=>sr(o)}function lr(e){for(let t of[...rr])e&&t.kind!==e||(t.a.onfinish=null,t.a.cancel(),sr(t))}var ur=7,dr=e=>1-(1+e)*Math.exp(-e),fr=`linear(${Array.from({length:41},(e,t)=>(dr(t/40*ur)/dr(ur)).toFixed(4)).join(`,`)})`,pr=720,mr=480,hr=400,gr={duration:200,easing:`cubic-bezier(.2, .8, .2, 1)`},_r=[`cv`,`t`,`s`,`who`],vr={cv:`:scope > .cv:not([data-ghost])`,t:`.ttl > h2`,s:`.ttl .meta > span:first-child`,who:`.ttl .who`},yr={cv:`.cv`,t:`.slot-t`,s:`.slot-s`,who:`.who`};function br(e){if(!e?.offsetWidth)return null;let t=e.getBoundingClientRect(),n=getComputedStyle(e);return{e,x:t.left,y:t.top,w:e.offsetWidth,h:e.offsetHeight,k:t.width/e.offsetWidth,wide:t.width,size:parseFloat(n.fontSize),color:n.color}}function xr(e){let t={at:new Map,heads:new Map},n=e.querySelector(`main`)?.getBoundingClientRect();if(!n)return t;for(let r of e.querySelectorAll(`.slot[data-uid]`)){let e=r.getBoundingClientRect(),i=e.height>0,a={li:r,y:e.top,h:e.height,ink:``,parts:{},near:i&&e.bottom>n.top-200&&e.top<n.bottom+200,seen:i&&e.bottom>n.top+10&&e.top<n.bottom-10};if(a.near){a.ink=getComputedStyle(r).color;for(let e of _r)a.parts[e]=br(r.querySelector(yr[e]))}t.at.set(r.dataset.uid,a),r.dataset.head&&t.heads.set(r.dataset.head,{...a,parts:{cv:a.parts.cv}})}return t}var Sr=e=>e.querySelector(`:scope > .side`),Cr=e=>e.querySelector(`.slot.end`);function wr(e,t,n){let r=Sr(e),i=r?.getBoundingClientRect(),a={};if(r)for(let e of _r)a[e]=br(r.querySelector(vr[e]));return{uid:t,order:n,parts:a,pos:Number(r?.style.getPropertyValue(`--p`))||0,rows:xr(e),side:r&&i?{e:r,x:i.left,y:i.top,w:i.width,h:i.height}:null,mini:e.querySelector(`:scope > .mini`),end:Cr(e)?.getBoundingClientRect().top??null,onNow:e.classList.contains(`on-now`),moving:or()}}var Tr=(e,t,n=1)=>`translate(${e}px, ${t}px) scale(${n})`,Er={x:0,y:0,k:1},U=(e,t,n={},r)=>cr(`song`,e,t,{duration:pr,easing:fr,...n},r);function Dr(e,t,n,r,i=`backwards`,a){let o={duration:r?mr:pr,fill:i},s={duration:r?pr:mr,fill:i,composite:`add`};U(e,[{transform:`translateX(${t.x}px)`},{transform:`translateX(${n.x}px)`}],o,r?void 0:a),U(e,[{transform:`translateY(${t.y}px) scale(${t.k})`},{transform:`translateY(${n.y}px) scale(${n.k})`}],s,r?a:void 0)}function Or(e){e.getAnimations().forEach(e=>e.cancel()),e.dataset.ghost=``,e.inert=!0,e.setAttribute(`aria-hidden`,`true`)}function kr(e,t,n){let{e:r}=e;return Or(r),r.style.cssText=`position:fixed;margin:0;left:${e.x}px;top:${e.y}px;width:${e.w+1}px;height:${e.h}px;max-height:none;transform-origin:0 0;color:${e.color};font-size:${e.size}px;pointer-events:none`,n?t.prepend(r):t.append(r),()=>r.remove()}function Ar(e,t,n,r){let i=xr(e),a=e.querySelector(`.sched`);if(!a)return i;let o=n!==t.uid,s=Cr(e),c=e=>t.rows.at.get(e)??t.rows.heads.get(e)??t.rows.at.get(`g${e}`),l=(e,t)=>{Math.abs(t)>.5&&cr(`row`,e,[{transform:Tr(0,t)},{transform:`none`}],r?gr:{duration:pr,easing:fr})};if(s&&t.end!==null&&l(s,t.end-s.getBoundingClientRect().top),r){for(let[e,t]of i.at){let r=c(e);e===n?cr(`row`,t.li,[{zIndex:1},{zIndex:1}],gr):r?.h&&t.near&&l(t.li,r.y-t.y)}return i}let u=a.getBoundingClientRect().top;for(let[e,r]of i.at){let i=c(e);if(r.near||i?.near){if(i?.h)l(r.li,i.y-r.y);else if(r.h)e===n?l(r.li,-r.h-14):e===t.uid?U(r.li,[{opacity:0},{opacity:0,offset:.35},{opacity:1}],{easing:`linear`,duration:mr}):t.rows.at.size&&cr(`row`,r.li,[{transform:Tr(0,14),opacity:0},{transform:`none`,opacity:1}],{duration:pr,easing:fr});else continue;o&&i?.ink&&i.ink!==r.ink&&U(r.li,[{color:i.ink},{color:r.ink}],{delay:70,duration:130,easing:`linear`})}}for(let[e,n]of t.rows.at){if(i.at.has(e)||!n.seen)continue;let r=n.li,o=e===t.uid&&!i.heads.has(e);Or(r),r.removeAttribute(`data-uid`),r.style.cssText+=`;position:absolute;left:0;right:0;top:${n.y-u}px;height:${n.h}px`,e===t.uid&&(r.dataset.bare=``),o?a.append(r):a.prepend(r),U(r,o?[{transform:`none`},{transform:Tr(0,-n.h-14)}]:[{opacity:1},{opacity:0}],o?{fill:`both`}:{fill:`both`,duration:160,easing:`linear`},()=>r.remove())}let d=n?i.at.get(n):void 0,f=t.uid?t.rows.at.get(t.uid):void 0;if(o&&d?.h){let e=document.createElement(`li`);e.className=`plate`,e.setAttribute(`aria-hidden`,`true`),e.style.cssText=`top:${d.y-u}px;height:${d.h}px`,a.prepend(e),d.li.dataset.bare=``,U(e,[{transform:`scaleY(${f?.h?f.h/d.h:1})`},{transform:`none`}],{},()=>{e.remove(),delete d.li.dataset.bare})}return i}var jr=0;function Mr(e){cancelAnimationFrame(jr);let{progress:t}=V(),n=performance.now(),r=i=>{let a=Math.min(1,Math.max(0,(i-n)/420));a===1?St.value=null:(St.value=t.value+(e-t.value)*(1-a)**3,jr=requestAnimationFrame(r))};r(n)}function Nr(){cancelAnimationFrame(jr),St.value=null}function Pr(e,t,n){let r=Sr(e),i=r?.getBoundingClientRect(),a=i?{x:i.left,y:i.top,w:i.width,h:i.height}:t.side,o={transform:n?Tr(0,a.y>innerHeight/2?a.h:-a.h):Tr(-a.w,0)},s={transform:`none`};if(!n)for(let t of e.querySelectorAll(`:scope > .head, :scope > .alerts, :scope > main`))U(t,[{transform:Tr(r?-a.w:a.w,0)},s]);if(r)return U(r,[o,s]);let{e:c}=t.side,l=document.createElement(`div`);t.onNow&&(l.className=`on-now`),Or(c),c.style.cssText+=`;position:fixed;left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px;z-index:1`,l.append(c),document.body.append(l),U(c,[s,o],{fill:`both`},()=>l.remove())}var Fr={back:!1,at:-1e9};function Ir(e){Fr={back:e,at:performance.now()}}function Lr(e,t,n){if(performance.now()-Fr.at<3e3)return Fr.back;let r=t===null?-1:e.order.indexOf(t);return n.includes(e.uid??``)&&(r<0||r>1&&r===e.order.length-1)}var Rr=-1e9;function zr(e){let t=performance.now(),n=e.moving&&t-Rr<hr;return Rr=t,n}function Br(e,t,n,r,i){if(n===t.uid){lr(`row`),Ar(e,t,n,!1);return}let a=zr(t);lr();let o=Ar(e,t,n,a),s=Sr(e);if(!s!=!t.side)return Pr(e,t,i);if(!s||!t.side)return;Mr(t.pos);let c=Lr(t,n,r);if(a){let e=c?-18:18;for(let t of _r){let n=s.querySelector(vr[t]);n&&U(n,[{transform:Tr(e,0)},{transform:`none`}],gr)}let n=t.parts.cv;if(n){let t=kr(n,s,!0);U(n.e,[{transform:Tr(0,0,n.k),opacity:1},{transform:Tr(-e,0,n.k),opacity:0}],{duration:120,easing:`linear`,fill:`both`},t)}return}let l=t.side.x+t.side.w,u=t.rows.at.get(n)??t.rows.heads.get(n),d=o.at.get(t.uid)??o.heads.get(t.uid),f=i&&t.side.y>innerHeight/2;for(let e of _r){let n=e===`cv`,r=br(s.querySelector(vr[e])),i=t.parts[e],a=e!==`who`&&u?.seen?u.parts[e]:null,o=e!==`who`&&d?.seen?d.parts[e]:null,p=e=>n&&!f?{x:l-e.x-e.w*.35,y:e.h*.325,k:.35}:{x:40,y:0,k:1};if(r&&(a?(Dr(r.e,{x:a.x-r.x,y:a.y-r.y,k:n?a.wide/r.w:a.k*a.size/r.size},Er,!0),a.color!==r.color&&U(r.e,[{color:a.color},{color:r.color}],{duration:110,easing:`linear`})):e===`who`&&u?.seen?U(r.e,[{opacity:0},{opacity:0,offset:.4},{opacity:1}],{easing:`linear`,duration:mr}):c?Dr(r.e,{x:-r.x-r.w-24,y:0,k:1},Er,!1):(Dr(r.e,p(r),Er,!0),U(r.e,[{opacity:0},{opacity:1}],{duration:240,easing:`linear`}))),!i)continue;let m={x:0,y:0,k:i.k},h=kr(i,s,!o),g=(e,t)=>U(i.e,[{opacity:1},{opacity:0}],{duration:e,easing:`linear`,fill:`both`},t);o?(Dr(i.e,m,{x:o.x-i.x,y:o.y-i.y,k:n?o.wide/i.w:o.size/i.size},!1,`both`,h),i.color!==o.color&&U(i.e,[{color:i.color},{color:o.color}],{delay:210,duration:90,easing:`linear`,fill:`both`})):e===`who`&&c?g(140,h):c?(Dr(i.e,m,p(i),!1,`both`),g(300,h)):(n||g(220),Dr(i.e,m,{x:-i.x-i.w*i.k-24,y:0,k:i.k},!1,`both`,h))}let p=c?d:u?.seen?o.at.get(n):void 0;if(p?.seen)for(let e of[`cv`,`t`,`s`]){let t=p.parts[e];t&&U(t.e,c?[{opacity:0},{opacity:0,offset:.86},{opacity:1,offset:.87},{opacity:1}]:[{opacity:0},{opacity:0,offset:.45},{opacity:1,offset:.8},{opacity:1}],{easing:`linear`})}}function Vr(e,t,n,r){if(n===t.uid)return;let i=zr(t),a=Lr(t,n,r)?-1:1;lr();let o=e.querySelector(`:scope > .mini`),s=t.mini;if(o&&s&&s!==o){if(i)return U(o,[{transform:Tr(18*a,0)},{transform:`none`}],gr);Or(s),s.style.cssText=`position:fixed;inset:0`,e.append(s),U(s,[{transform:`none`},{transform:`translateX(${-100*a}%)`}],{fill:`both`},()=>s.remove()),U(o,[{transform:`translateX(${100*a}%)`},{transform:`none`}])}}var Hr=[`aria-label`,`aria-valuenow`],Ur={class:`prog-t`},Wr={key:0,class:`note`},Gr={key:1,class:`note`},Kr=Ae(E({__name:`PrepNote`,props:{prep:{},syncedAt:{}},setup(e){let t=e,n=P(performance.now()),r;function i(){n.value=performance.now(),r=setTimeout(i,s.value<10?250:1e3)}u(i),we(()=>clearTimeout(r));let a=m(()=>Math.max(0,(n.value-t.syncedAt)/1e3)),s=m(()=>t.prep.elapsed+a.value),c=m(()=>t.prep.eta===null?null:Math.max(0,t.prep.eta-a.value)),d=[`prep.info`,`prep.connect`,`prep.buffer`,`prep.play`],h=m(()=>{switch(t.prep.stage){case`pending`:case`fetching_info`:return 0;case`starting`:return 1;case`downloading`:return 2;default:return 3}});L(h,e=>Vn(I(d[e])));let g=m(()=>{let e=t.prep;return e.stage===`downloading`?Math.min(100,(e.streaming&&e.target_secs>0?e.buffered_secs/e.target_secs:e.progress)*100):0});function v(e){return e<10?I(`prep.secs`,{n:e.toFixed(1)}):e<90?I(`prep.secs`,{n:Math.round(e)}):I(`prep.minSecs`,{m:Math.floor(e/60),s:Math.round(e%60)})}let y=m(()=>t.prep.stage===`launching`||t.prep.stage===`ready`?I(`prep.startingNow`):c.value===null?I(`prep.estimating`):c.value<.5?I(`prep.anyMoment`):I(`prep.startsIn`,{eta:`${t.prep.eta_estimated?`~`:``}${v(c.value)}`})),b=m(()=>{let e=t.prep;if(h.value===0)return I(`prep.infoHint`);if(h.value===1)return I(`prep.connectHint`);if(h.value===3)return``;let n=e.streaming?I(`prep.buffered`,{have:Math.floor(e.buffered_secs),need:Math.ceil(e.target_secs)}):I(`prep.downloaded`,{pct:Math.round(e.progress*100)});return e.speed?`${n}${I(`common.comma`)}${o(e.speed)}/s`:n}),x=m(()=>{let e=t.prep;return e.streaming&&h.value>=1?I(`prep.streamingHint`,{n:Math.ceil(e.target_secs)}):h.value===2?I(`prep.wholeFileHint`):``});return(e,t)=>(O(),f(`div`,null,[_(`div`,{class:`bar`,role:`progressbar`,"aria-label":F(I)(d[h.value]),"aria-valuenow":h.value===2?Math.round(g.value):void 0},[(O(),f(p,null,A(d,(e,t)=>_(`span`,{key:e,class:ce({done:t<h.value,on:t===h.value})},[t===2&&h.value===2?(O(),f(`i`,{key:0,style:M({transform:`scaleX(${Math.max(.06,g.value/100)})`})},null,4)):l(``,!0)],2)),64))],8,Hr),_(`div`,Ur,[_(`b`,null,R(y.value),1),_(`span`,null,R(F(I)(`prep.waiting`,{t:v(s.value)})),1)]),b.value?(O(),f(`p`,Wr,R(b.value),1)):l(``,!0),x.value?(O(),f(`p`,Gr,R(x.value),1)):l(``,!0)]))}}),[[`__scopeId`,`data-v-6ddb3f1a`]]),qr={key:0},Jr={class:`track`},Yr=[`title`],Xr=[`max`,`value`,`aria-label`,`aria-valuetext`],Zr={class:`prog-t`},Qr={"aria-hidden":`true`},$r={"aria-hidden":`true`},ei={key:0,class:`note`},ti={key:1,class:`note`},ni=Ae(E({__name:`SeekBar`,setup(e){let{status:t,clock:n}=V(),{dragAt:r,duration:i,canSeek:a,shownPlayhead:s,shownProgress:c,clampSeek:u,seek:d,scheduleSeek:h}=Et(),g=m(()=>t.value?.current??null),v=P(null),y=!1;function b(e){let t=v.value.getBoundingClientRect();return Math.min(1,Math.max(0,(e.clientX-t.left)/t.width))*i.value}function S(e){a.value&&e.button===0&&(v.value.setPointerCapture(e.pointerId),y=!0,r.value=b(e),e.preventDefault())}function C(e){y&&v.value.hasPointerCapture(e.pointerId)&&(r.value=b(e))}function w(e){y&&v.value.hasPointerCapture(e.pointerId)&&(y=!1,r.value!==null&&d(r.value))}function T(){y=!1,r.value=null}function E(e){if(!a.value)return;let t={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5,PageDown:-30,PageUp:30}[e.key],o;if(e.key===`Home`)o=0;else if(e.key===`End`)o=i.value-1;else if(t!==void 0)o=(r.value??n.playhead)+t;else return;e.preventDefault(),h(u(o))}let D=P(!1),ee=P(0),k=m(()=>Math.round(r.value??(D.value?ee.value:n.playhead)));function j(){ee.value=n.playhead,D.value=!0}function N(e){let t=e.target,i=Number(t.value)-k.value;if(!i)return;let a=r.value??n.playhead,o=u(a+(Math.abs(i)<5?Math.sign(i)*5:i));h(o),t.value=String(Math.round(o))}let te=m(()=>{let e=i.value;return e?(g.value?.skip_segments??[]).map(([t,n])=>({start:t,end:n,left:t/e*100,width:(Math.min(n,e)-t)/e*100})):[]});return(e,t)=>g.value?(O(),f(`div`,qr,[_(`div`,{ref_key:`bar`,ref:v,class:ce([`hit`,{seekable:F(a)}]),onPointerdown:S,onPointermove:C,onPointerup:w,onPointercancel:T},[_(`div`,Jr,[g.value.download?(O(),f(`div`,{key:0,class:`buffer`,style:M({transform:`scaleX(${g.value.download.progress})`})},null,4)):l(``,!0),_(`div`,{class:`fill`,style:M({transform:`scaleX(${F(c)})`})},null,4),(O(!0),f(p,null,A(te.value,(e,t)=>(O(),f(`div`,{key:t,class:`skip`,style:M({left:`${e.left}%`,width:`${e.width}%`}),title:F(I)(`np.skipped`,{from:F(bt)(e.start),to:F(bt)(e.end)})},null,12,Yr))),128))]),F(a)?(O(),f(`div`,{key:0,class:`knob`,style:M({left:`${F(c)*100}%`})},null,4)):l(``,!0),F(a)?(O(),f(`input`,{key:1,type:`range`,min:`0`,max:Math.max(1,Math.round(F(i))),step:`1`,value:k.value,"aria-label":F(I)(`np.seek`),"aria-valuetext":F(I)(`np.seekValue`,{at:F(bt)(k.value),total:F(bt)(F(i))}),onFocus:j,onBlur:t[0]||=e=>D.value=!1,onKeydown:E,onInput:N},null,40,Xr)):l(``,!0)],34),_(`div`,Zr,[_(`span`,Qr,R(F(bt)(F(s))),1),_(`span`,$r,R(F(i)?F(bt)(F(i)):`--:--`),1)]),g.value.download?(O(),f(`p`,ei,[x(R(F(I)(`np.bgDownload`,{pct:Math.round(g.value.download.progress*100)})),1),g.value.download.speed?(O(),f(p,{key:0},[x(R(F(I)(`common.comma`))+R(F(o)(g.value.download.speed))+`/s`,1)],64)):l(``,!0),g.value.download.eta?(O(),f(p,{key:1},[x(R(F(I)(`common.comma`))+R(F(I)(`np.bgDone`,{eta:F(bt)(g.value.download.eta)})),1)],64)):l(``,!0)])):l(``,!0),te.value.length?(O(),f(`p`,ti,R(F(I)(`np.skipping`,{n:te.value.length})),1)):l(``,!0)])):l(``,!0)}}),[[`__scopeId`,`data-v-4550ce7f`]]),ri={class:`who`},ii={class:`who-n`},ai={class:`ava`,"aria-hidden":`true`},oi={class:`who-n`},si=E({__name:`WhoAsked`,props:{name:{},avatar:{}},setup(e){let t=e,n=m(()=>[...t.name.trim()][0]?.toUpperCase()??``),r=P(!1);return L(()=>t.avatar,()=>{r.value=!1}),(t,a)=>{let o=y(`Icon`);return O(),f(`span`,ri,[e.name===F(`AutoPlay`)?(O(),f(p,{key:0},[z(o,{class:`who-auto`,icon:`infinity`}),_(`span`,ii,R(F(I)(`queue.auto`)),1)],64)):n.value?(O(),f(p,{key:1},[_(`span`,ai,[x(R(n.value),1),e.avatar&&!r.value?(O(),i(on,{key:0,src:e.avatar,alt:``,referrerpolicy:`no-referrer`,onError:a[0]||=e=>r.value=!0},null,8,[`src`])):l(``,!0)]),_(`span`,oi,R(e.name),1)],64)):l(``,!0)])}}}),ci=[`aria-label`],li={class:`ttl`},ui={class:`prog`},di={class:`ctl`},fi=[`title`,`aria-label`],pi=[`title`,`aria-label`],mi=[`title`,`aria-label`],hi=[`title`,`aria-label`],gi=[`title`,`aria-label`,`aria-pressed`],_i={class:`c-vol`},vi=[`value`,`aria-label`],yi=[`title`,`aria-label`,`aria-pressed`],bi=[`title`,`aria-label`],xi=E({__name:`PlayerSide`,props:{current:{},lyricsOpen:{type:Boolean}},emits:[`lyrics`],setup(e,{emit:t}){let n=e,r=t,{status:a,syncedAt:o,control:s,editQueue:c}=V(),{title:u,artist:d}=Kt(),{showPrep:p}=Et(),{me:h,favoriteIds:g,toggleFav:v}=Kn(),{openCurrentMenu:b}=$n(),x=P(!1);L(()=>a.value?.play,e=>{x.value=!!e},{immediate:!0});async function S(){x.value=!x.value,await s({action:x.value?`resume`:`pause`})||(x.value=!!a.value?.play)}function C(){Ir(!1),s({action:`skip`})}function w(){Ir(!0),c({action:`previous`})}let T=[`one-shot`,`repeat`,`single`,`random`,`autoplay`],E={"one-shot":`arrow-right`,repeat:`repeat`,single:`rotate-right`,random:`shuffle`,autoplay:`infinity`},D=P(``);L(()=>a.value?.mode,e=>{D.value=e??``},{immediate:!0});async function ee(){D.value=T[(T.indexOf(D.value)+1)%T.length],H(I(`ctl.modeNow`,{mode:Te(D.value)})),await s({action:`mode`,mode:D.value})||(D.value=a.value?.mode??``)}let k=P(50),A;L(()=>a.value?.volume,e=>{e!==void 0&&A===void 0&&(k.value=Math.round(e*100))},{immediate:!0});function j(e){k.value=Number(e.target.value),clearTimeout(A),A=setTimeout(async()=>{await s({action:`volume`,volume:k.value/100}),A=void 0},150)}let N=m(()=>g.value.has(n.current.id)),te=m(()=>!!n.current.lyrics&&n.current.lyrics!==`off`);return(t,n)=>{let s=y(`Icon`);return xe((O(),f(`aside`,{class:`side`,"aria-label":F(I)(`np.label`)},[(O(),i(ln,{key:`c${e.current.uid}`,item:e.current,title:F(u),large:``},null,8,[`item`,`title`])),_(`div`,li,[(O(),f(`h2`,{key:`t${e.current.uid}`},R(F(u)),1)),(O(),f(`div`,{key:`m${e.current.uid}`,class:`meta`},[_(`span`,null,R(F(d)),1),z(si,{name:e.current.requester,avatar:e.current.requester_avatar},null,8,[`name`,`avatar`])]))]),_(`div`,ui,[F(p)&&F(a)?.prep?(O(),i(Kr,{key:0,prep:F(a).prep,"synced-at":F(o)},null,8,[`prep`,`synced-at`])):(O(),i(ni,{key:1}))]),_(`div`,di,[_(`button`,{type:`button`,class:`c-mode`,title:F(I)(`ctl.modeNow`,{mode:F(Te)(D.value)}),"aria-label":F(I)(`ctl.modeNow`,{mode:F(Te)(D.value)}),onClick:ee},[z(s,{icon:E[D.value]??`arrow-right`},null,8,[`icon`])],8,fi),_(`button`,{type:`button`,class:`c-prev`,title:F(I)(`ctl.previous`),"aria-label":F(I)(`ctl.previous`),onClick:w},[z(s,{icon:`backward-step`})],8,pi),_(`button`,{type:`button`,class:`c-play`,title:F(I)(x.value?`ctl.pause`:`ctl.play`),"aria-label":F(I)(x.value?`ctl.pause`:`ctl.play`),onClick:S},[z(s,{icon:x.value?`pause`:`play`},null,8,[`icon`])],8,mi),_(`button`,{type:`button`,class:`c-next`,title:F(I)(`ctl.skip`),"aria-label":F(I)(`ctl.skip`),onClick:C},[z(s,{icon:`forward-step`})],8,hi),F(h)?.can_have_playlists?(O(),f(`button`,{key:0,type:`button`,class:`c-fav`,title:F(I)(N.value?`fav.remove`:`fav.add`),"aria-label":F(I)(`fav.add`),"aria-pressed":N.value,onClick:n[0]||=t=>F(v)(e.current.id,{source:`current`})},[z(s,{icon:N.value?`heart`:[`far`,`heart`]},null,8,[`icon`])],8,gi)):l(``,!0)]),_(`div`,_i,[_(`label`,null,[z(s,{icon:k.value?`volume-low`:`volume-xmark`},null,8,[`icon`]),_(`input`,{class:`slider`,type:`range`,min:`0`,max:`100`,value:k.value,style:M({"--pct":`${k.value}%`}),"aria-label":F(I)(`ctl.volume`),onInput:j},null,44,vi),_(`output`,null,R(k.value),1)]),te.value?(O(),f(`button`,{key:0,type:`button`,title:F(I)(`lyrics.title`),"aria-label":F(I)(`lyrics.title`),"aria-pressed":e.lyricsOpen,onClick:n[1]||=e=>r(`lyrics`)},[z(s,{icon:`microphone-lines`})],8,yi)):l(``,!0),_(`button`,{type:`button`,class:`c-more`,title:F(I)(`common.more`),"aria-label":F(I)(`common.itemAction`,{action:F(I)(`common.more`),title:F(u)}),"aria-haspopup":`menu`,onClick:n[2]||=(...e)=>F(b)&&F(b)(...e)},[z(s,{icon:`ellipsis`})],8,bi)])],8,ci)),[[F(en)]])}}}),Si={key:0,class:`none`},Ci={class:`visually-hidden`},wi={class:`sched`,role:`list`},Ti=[`data-uid`,`aria-current`,`draggable`,`onDragstart`,`onDragover`,`onDrop`],Ei={class:`mid`},Di={class:`slot-t`},Oi={class:`slot-s`},ki={key:0,class:`only-s`},Ai={class:`len`},ji=[`title`,`aria-label`,`onClick`],Mi=[`data-uid`,`data-head`],Ni=[`aria-expanded`,`onClick`],Pi={class:`slot-t`},Fi={class:`slot-s`},Ii={class:`len`},Li=[`title`,`aria-label`,`onClick`],Ri={key:2,class:`slot rest`},zi=[`onClick`],Bi={class:`slot end`},Vi={class:`end-acts`},Hi=[`title`,`aria-label`],Ui=P(new Set),Wi=P(new Set),Gi=E({__name:`SchedulePage`,emits:[`search`],setup(e,{emit:t}){let r=t,{status:i}=V(),{openEntryMenu:a,openGroupMenu:o,openQueueMenu:s}=$n();L(n,()=>{Ui.value=new Set,Wi.value=new Set});let c=P(0);L(i,e=>{if(!e?.current)return;let t=Date.now()-e.playhead*1e3;Math.abs(t-c.value)>2e3&&(c.value=t)},{immediate:!0});let u=new Intl.DateTimeFormat(`en-GB`,{hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`}),d=e=>e===null?``:u.format(e),h=m(()=>{let e=qn.value,t=i.value,n=[],r=c.value;return e.forEach(({item:i,index:a},o)=>{if(o&&a<e[0].index&&t?.mode!==`repeat`&&(r=null),n.push(r),r===null)return;let s=o?0:(t?.current?.skip_segments??[]).reduce((e,[n,r])=>n>=t.playhead?e+r-n:e,0);r=i.duration&&t?.mode!==`single`?r+(i.duration-s)*1e3:null}),n.push(r),n}),g=m(()=>{let e=qn.value.map((e,t)=>({...e,at:h.value[t]})),t=[],n=0;for(let r=0;r<e.length;n++){if(n===100&&!Wi.value.has(``)){t.push({kind:`rest`,key:`rest`,of:``,n:e.length});break}let i=e[r].item.group,a=r+1;if(i&&r)for(;a<e.length&&e[a].item.group?.key===i.key;)a++;let o=e.slice(r,a);if(i&&o.length>1){let e=`g${o.at(-1).item.uid}`;if(t.push({kind:`group`,key:e,group:i,first:o[0],n:o.length,duration:o.reduce((e,t)=>e+(t.item.duration||0),0)}),Ui.value.has(i.key)){let n=Wi.value.has(i.key)?o:o.slice(0,100);for(let e of n)t.push({kind:`song`,key:`m${e.item.uid}`,cell:e,cur:!1,child:!0});n.length<o.length&&t.push({kind:`rest`,key:`r${e}`,of:i.key,n:o.length})}}else t.push({kind:`song`,key:o[0].item.uid,cell:o[0],cur:r===0,child:!1});r=a}return t});function v(e,t){let n=new Set(e.value);n.delete(t)||n.add(t),e.value=n}let b=e=>v(Ui,e),S=e=>v(Wi,e),C=e=>Math.round(Math.min(170,Math.max(62,62+(e/60-8)*1.6))),w=e=>({"--hgt":`${C(e)}px`});function T(e){return!e.download||e.is_current?Gt(e):Gt(e)+I(`common.comma`)+(e.download.stage===`downloading`?I(`queue.downloading`,{pct:Math.round(e.download.progress*100)}):I(`queue.preparing`))}let E=e=>e===`AutoPlay`?I(`common.comma`)+I(`queue.auto`):I(`queue.by`,{name:e}),D=e=>e.name||I(`common.untitled`),ee=e=>I(`common.itemAction`,{action:I(`common.more`),title:e}),k=m(()=>{switch(i.value?.mode){case`repeat`:return I(`queue.endRepeat`);case`single`:return I(`queue.endSingle`);case`random`:return I(`queue.endRandom`);case`autoplay`:return I(`queue.endAutoplay`);default:return I(`queue.end`)}}),j=P(null),N=P(null);function te(e,t){j.value=t,e.dataTransfer.effectAllowed=`move`,e.dataTransfer.setData(`text/plain`,t)}function ne(e,t){j.value&&(e.preventDefault(),N.value=t)}function re(){j.value=null,N.value=null}function ie(e){let t=j.value;if(re(),!t||t===e)return;let n=e=>qn.value.findIndex(t=>t.item.uid===e);Xn(t,e,n(t)<n(e)?`after`:`before`)}return(e,t)=>{let n=y(`Icon`);return F(i)&&!F(qn).length?(O(),f(`div`,Si,[_(`h1`,null,R(F(I)(`queue.empty`)),1),_(`p`,null,R(F(I)(`queue.emptyHint`)),1),_(`button`,{type:`button`,class:`btn btn-main`,onClick:t[0]||=e=>r(`search`)},R(F(I)(`queue.goSearch`)),1)])):F(i)?(O(),f(p,{key:1},[_(`h1`,Ci,R(F(I)(`nav.now`)),1),_(`ol`,wi,[(O(!0),f(p,null,A(g.value,e=>(O(),f(p,{key:e.key},[e.kind===`song`?xe((O(),f(`li`,{key:0,class:ce([`slot`,{cur:e.cur,child:e.child,long:!e.cur&&C(e.cell.item.duration)>90,drag:j.value===e.cell.item.uid,over:N.value===e.cell.item.uid&&j.value!==N.value}]),"data-uid":e.cell.item.uid,style:M(w(e.cell.item.duration)),"aria-current":e.cur||void 0,draggable:!e.cur,onDragstart:t=>te(t,e.cell.item.uid),onDragover:t=>!e.cur&&ne(t,e.cell.item.uid),onDrop:me(t=>ie(e.cell.item.uid),[`prevent`]),onDragend:re},[_(`time`,null,R(d(e.cell.at)),1),z(ln,{item:e.cell.item,title:F(Wt)(e.cell.item),lazy:!e.cur},null,8,[`item`,`title`,`lazy`]),_(`div`,Ei,[_(`p`,Di,R(F(Wt)(e.cell.item)),1),_(`p`,Oi,[x(R(T(e.cell.item)),1),e.cell.item.requester?(O(),f(`span`,ki,R(E(e.cell.item.requester)),1)):l(``,!0)])]),z(si,{name:e.cell.item.requester,avatar:e.cell.item.requester_avatar},null,8,[`name`,`avatar`]),_(`span`,Ai,R(e.cell.item.duration?F(bt)(e.cell.item.duration):``),1),_(`button`,{type:`button`,class:`dots`,title:F(I)(`common.more`),"aria-label":ee(F(Wt)(e.cell.item)),"aria-haspopup":`menu`,onClick:t=>F(a)(t,e.cell.item.uid)},[z(n,{icon:`ellipsis`})],8,ji)],46,Ti)),[[F(en),e.cur]]):e.kind===`group`?(O(),f(`li`,{key:1,class:`slot`,"data-uid":e.key,"data-head":e.first.item.uid,style:M(w(0))},[_(`time`,null,R(d(e.first.at)),1),z(ln,{item:e.first.item,title:F(Wt)(e.first.item),lazy:``},null,8,[`item`,`title`]),_(`button`,{type:`button`,class:`grp`,"aria-expanded":Ui.value.has(e.group.key),onClick:t=>b(e.group.key)},[_(`span`,Pi,[z(n,{icon:`angle-right`}),x(R(D(e.group)),1)]),_(`span`,Fi,R(F(I)(`common.songs`,{n:e.n})),1)],8,Ni),z(si,{name:e.first.item.requester,avatar:e.first.item.requester_avatar},null,8,[`name`,`avatar`]),_(`span`,Ii,R(e.duration?F(bt)(e.duration):``),1),_(`button`,{type:`button`,class:`dots`,title:F(I)(`common.more`),"aria-label":ee(D(e.group)),"aria-haspopup":`menu`,onClick:t=>F(o)(t,e.group,e.first.item.uid)},[z(n,{icon:`ellipsis`})],8,Li)],12,Mi)):(O(),f(`li`,Ri,[_(`button`,{type:`button`,class:`btn`,onClick:t=>S(e.of)},R(F(I)(`queue.showAll`,{n:e.n})),9,zi)]))],64))),128)),_(`li`,Bi,[_(`time`,null,R(d(h.value.at(-1)??null)),1),_(`p`,null,R(k.value),1),_(`div`,Vi,[_(`button`,{type:`button`,class:`btn`,onClick:t[1]||=e=>r(`search`)},[z(n,{icon:`plus`}),x(R(F(I)(`common.queue`)),1)]),_(`button`,{type:`button`,class:`dots`,title:F(I)(`queue.actions`),"aria-label":F(I)(`queue.actions`),"aria-haspopup":`menu`,onClick:t[2]||=(...e)=>F(s)&&F(s)(...e)},[z(n,{icon:`ellipsis`})],8,Hi)])])])],64)):l(``,!0)}}}),Ki=[`aria-label`],qi=[`title`],Ji={class:`hint`},Yi=[`aria-label`,`onClick`],Xi=new Set,Zi=E({__name:`SongNotices`,setup(e){let{status:t}=V(),r=P([]),i=new Map;function a(e){let t=`notice.${e.reason}`;return I(t in Se?t:`notice.error`,e.params)}function o(e){clearTimeout(i.get(e)),i.delete(e),r.value=r.value.filter(t=>t.id!==e)}function s(){for(let e of i.values())clearTimeout(e);i.clear()}function c(){s();for(let e of r.value)i.set(e.id,setTimeout(()=>o(e.id),2e4))}return L(()=>t.value?.notices,e=>{let t=(e??[]).filter(e=>!Xi.has(e.id));if(t.length){for(let e of t)Xi.add(e.id);r.value=[...r.value,...t].slice(-3),c(),Vn(t.map(e=>`${I(`notice.heading`)}: ${e.title}. ${a(e)}`).join(` `),{assertive:!0})}},{immediate:!0}),L(n,()=>{s(),r.value=[]}),we(s),(e,t)=>{let n=y(`Icon`);return O(!0),f(p,null,A(r.value,e=>(O(),f(`div`,{key:e.id,class:`alert`,role:`group`,"aria-label":F(I)(`notice.label`),onPointerenter:s,onPointerleave:c,onFocusin:s,onFocusout:c},[z(n,{icon:`triangle-exclamation`}),_(`div`,null,[_(`p`,null,[_(`b`,null,R(F(I)(`notice.heading`)),1)]),_(`p`,{class:`truncate`,title:e.title},R(e.title),9,qi),_(`p`,Ji,R(a(e)),1)]),_(`button`,{type:`button`,class:`row-ic`,"aria-label":`${F(I)(`common.dismiss`)}: ${e.title}`,onClick:t=>o(e.id)},[z(n,{icon:`xmark`})],8,Yi)],40,Ki))),128)}}}),Qi={class:`page`},$i={class:`acts`},ea=Symbol(`retryView`),ta=E({__name:`ViewLoadError`,props:{error:{}},setup(e){let t=()=>location.reload(),n=w(ea,t);return u(()=>Vn(I(`nav.loadFailed`),{assertive:!0})),(e,r)=>(O(),f(`section`,Qi,[_(`p`,null,R(F(I)(`nav.loadFailed`)),1),_(`div`,$i,[_(`button`,{type:`button`,class:`btn btn-main`,onClick:r[0]||=(...e)=>F(n)&&F(n)(...e)},R(F(I)(`common.retry`)),1),_(`button`,{type:`button`,class:`btn`,onClick:t},R(F(I)(`nav.reload`)),1)])]))}});async function na(){try{await a()}catch{}location.href=`../auth/logout`}function ra(){let{me:e}=xn(),t=m(()=>!!e.value?.identity),n=m(()=>e.value?.source===`discord`);return{me:e,signedIn:t,loginHref:m(()=>!ke&&e.value?.discord_login_available&&!n.value?`${_e}?next=${encodeURIComponent(location.pathname+location.search)}`:``),canSignOut:m(()=>n.value&&!ke),signOut:na}}var ia=P([]),aa=P(!1),oa=P(!1),sa=P(!1),ca=!1;async function la(){try{let e=await pe();ia.value=e.guilds,aa.value=e.owner,oa.value=e.multi;let t=e.guilds.map(e=>e.id);t.includes(n.value)||(n.value=e.guilds.find(e=>e.selected)?.id??t[0]??``)}catch{}finally{sa.value=!0}}function ua(e){e!==n.value&&(n.value=e)}var da=m(()=>ia.value.find(e=>e.id===n.value)??null),fa=m(()=>!!da.value?.can_manage),pa=m(()=>sa.value&&oa.value&&ia.value.length===0);function ma(){return ca||(ca=!0,la()),{guilds:ia,owner:aa,multi:oa,loaded:sa,selectedGuild:n,currentGuild:da,canManage:fa,noAccess:pa,reloadGuilds:la,selectGuild:ua}}var ha=Oe(`settingsTab`),ga=P(ha===`me`||ha===`server`?ha:`channel`);L(ga,e=>ae(`settingsTab`,e));var _a=document.documentElement,va=window.matchMedia(`(prefers-color-scheme: dark)`),ya=P(va.matches);va.addEventListener(`change`,e=>{ya.value=e.matches});var ba=e=>e===`light`||e===`dark`?e:`auto`,xa=P(ba(Oe(`theme`))),Sa=m(()=>_a.getAttribute(`data-theme-default`)===`dark`||ya.value?`dark`:`light`),Ca=m(()=>xa.value===`auto`?Sa.value:xa.value);function wa(e){xa.value=e,e===`auto`?_a.removeAttribute(`data-theme`):_a.setAttribute(`data-theme`,e),document.querySelector(`meta[name="color-scheme"]`)?.setAttribute(`content`,e===`auto`?_a.hasAttribute(`data-theme-default`)?`dark`:`light dark`:e)}wa(xa.value),window.addEventListener(`storage`,e=>{e.key===`theme`&&wa(ba(e.newValue))});function Ta(e){wa(e),e===`auto`?re(`theme`):ae(`theme`,e)}function Ea(){let e=Ca.value===`dark`?`light`:`dark`;Ta(e===Sa.value?`auto`:e)}function Da(){return{theme:xa,scheme:Ca,setTheme:Ta,toggleTheme:Ea}}var Oa=`.slot, .none > *, .names .field, .names h2, .names li, .guest, .songs header, .row, .page > h1, .page > form, .lead, .meter, .legend, .acts, .bar-row, .log li, .p-stats > .block, .two > .block, .p-set > .block, .p-set > .seg, .lyr header, .lyr .box p`,ka=`cubic-bezier(.1, .88, .2, 1)`,Aa=`cubic-bezier(.6, 0, .9, .4)`;function ja(e,{from:t=0,to:n=0,duration:r,spread:i,wait:a=0,easing:o},s){let c=innerWidth,l=innerHeight,u=Math.max(1e3,c*1.15),d=e=>`perspective(${u}px) rotateY(${e}deg)`,f=[...e].map(e=>[e,e.getBoundingClientRect()]).filter(([,e])=>e.width&&e.bottom>0&&e.top<l),p=f.length;p||s?.();for(let[e,u]of f)e.style.transformOrigin=`${-u.left}px ${l/2-u.top}px`,cr(`turn`,e,[{transform:d(t),opacity:+!t},{opacity:1,offset:t?.3:.55},{transform:d(n),opacity:+!n}],{duration:r,easing:o,delay:a+i*(u.top/l*.8+u.left/c*.2),fill:n?`both`:`backwards`},()=>{e.style.transformOrigin=``,--p||s?.()})}function Ma(e,t){let n=t?{from:72,duration:440,spread:220,easing:ka}:{from:86,duration:760,spread:460,easing:ka},r=t?.5:1;ja(e.querySelectorAll(tr.matches?`:scope > .side`:`:scope > .side > *`),n),ja(e.querySelectorAll(`.tabs button, .head-end > *, .alert`),{...n,wait:60*r});let i=e.querySelector(`main`);La(i,{...n,wait:130*r},i?.children)}var Na=null,Pa,Fa=0;function Ia(){clearTimeout(Pa),cancelAnimationFrame(Fa),Fa=0,Na?.disconnect(),Na=null}function La(e,t,n=[]){if(Ia(),!e)return;let r=performance.now(),i=new Set,a=()=>{i.size&&(Fa||=requestAnimationFrame(()=>{Fa=0,ja([...i].filter(e=>e.isConnected),{...t,wait:Math.max(0,(t.wait??0)-(performance.now()-r))}),i.clear()}))},o=e=>{if(e instanceof Element){e.matches(Oa)&&i.add(e);for(let t of e.querySelectorAll(Oa))i.add(t)}};for(let e of n)o(e);a(),Na=new MutationObserver(e=>{for(let{addedNodes:t}of e)t.forEach(o);a()}),Na.observe(e,{childList:!0,subtree:!0}),Pa=setTimeout(Ia,1500)}var Ra=`.names, .songs, .box, .log`;function za(e,t){let n=e.getBoundingClientRect(),r=[e,...e.querySelectorAll(Ra)].map(e=>e.scrollTop),i=t?e.cloneNode(!0):e,a=e.closest(`main`)?.getBoundingClientRect()??n,o=`inset(${Math.max(0,a.top-n.top)}px 0 ${Math.max(0,n.bottom-a.bottom)}px)`;return{e:i,tops:r,css:`position:fixed;left:${n.left}px;top:${n.top}px;width:${n.width}px;height:${n.height}px;overflow:hidden;clip-path:${o}`}}function Ba(e,t,n){let r=document.createElement(`div`);r.className=t,r.inert=!0,r.setAttribute(`aria-hidden`,`true`),r.style.cssText=`position:relative;z-index:1;pointer-events:none`;for(let{e:t,css:n}of e)t.style.cssText+=`;${n}`,r.append(t);document.body.append(r);for(let{e:t,tops:n}of e)[t,...t.querySelectorAll(Ra)].forEach((e,t)=>{n[t]&&(e.scrollTop=n[t])});ja(r.querySelectorAll(`${Oa}, .side`),{to:n?60:-50,duration:170,spread:60,easing:Aa},()=>r.remove())}var Va=e=>({from:e?-50:72,duration:440,spread:190,wait:130,easing:ka});function Ha(e,{card:t,back:n}){let r=e.querySelector(`:scope > main`),i=t?e.querySelector(`:scope > .side`):null,a=[r&&za(r,!1),i&&za(i,!0)].filter(e=>!!e),o=e.classList.contains(`on-now`)?`on-now`:``;return()=>{Ba(a,o,n);let t=e.querySelector(`main`);La(t,Va(n),t.children),i&&ja([i],{from:72,duration:440,spread:0,wait:220,easing:ka})}}async function Ua(e,t,n=!1){let r=()=>tr.matches?e:e?.querySelector(`.songs`),i=er.matches||document.hidden?null:r(),a=i?za(i,!0):null;t(),await d();let o=r();a&&o&&(Ba([a],``,n),La(o,Va(n),o.children))}var Wa=1e4,Ga=1200,Ka=300,qa=e=>new Promise(t=>setTimeout(t,e));function Ja(e,t){let{status:n,history:r,refresh:i}=V(),a=!0,o=null,s=null;function c(){Ia(),Nr(),lr(),o=null,s=null}let l=()=>({page:t(),uid:n.value?.current?.uid??null,order:qn.value.map(e=>e.item.uid)}),f=null,p=()=>{let e=l();return`${e.page} ${e.uid} ${e.order.join()}`},m=e=>e===`now`||e===`lyrics`;L(p,()=>{let t=l(),n=f;f=t;let r=e.value;if(!r||!n||a||er.matches||document.hidden)return c();t.page===n.page?(Ia(),lr(`turn`),o=wr(r,n.uid,n.order)):(c(),s=Ha(r,{card:tr.matches&&m(t.page)!==m(n.page),back:n.page===`lyrics`&&t.page===`now`}))},{flush:`pre`,immediate:!0}),L(p,()=>{let t=e.value;t&&f&&(s?s():o&&nr.matches?Vr(t,o,f.uid,f.order):o&&Br(t,o,f.uid,f.order,tr.matches),s=null,o=null)},{flush:`post`});let h=t=>e.value?.toggleAttribute(`data-wait`,t),g=!1,_=0,v=0;async function y(){h(!er.matches);let t=()=>{},r=new Promise(e=>{t=L(n,t=>{t&&e()},{immediate:!0,flush:`post`})});await Promise.race([r,qa(Ga)]),t(),await d(),e.value&&(h(!1),document.hidden?g=!0:(a=!1,er.matches||Ma(e.value,!1)))}async function b(){let t=++v;if(document.hidden){_=Date.now(),c(),a=!0;return}if(!g&&!_)return;let n=g,r=!n&&Date.now()-_>=Wa;h((n||r)&&!er.matches),await Promise.race([i(),qa(Ka)]),await d(),t===v&&e.value&&(h(!1),a=!1,g=!1,(n||r)&&!er.matches&&Ma(e.value,r))}function x(){c(),!nr.matches&&!a&&!er.matches&&e.value&&Ma(e.value,!0)}u(()=>{ar(e.value),document.addEventListener(`visibilitychange`,b),nr.addEventListener(`change`,x),y()}),we(()=>{c(),ar(null),document.removeEventListener(`visibilitychange`,b),nr.removeEventListener(`change`,x)});let S=new Map;L(()=>[...qn.value.slice(1,3).map(e=>e.item),...r.value.slice(-1)].filter(e=>e.has_thumbnail).map(e=>Ne(le(e.id,{version:e.artwork||`pending`}))),e=>{for(let t of S.keys())e.includes(t)||S.delete(t);for(let t of e)if(!S.has(t)){if(ke)S.set(t,null),rn(t,`low`);else{let e=new Image;e.fetchPriority=`low`,e.src=t,S.set(t,e)}}},{immediate:!0})}var Ya={class:`head`},Xa=[`aria-label`],Za=[`aria-current`,`onClick`],Qa=[`aria-current`],$a={class:`head-end`},eo={key:0,class:`ch`},to=[`title`,`aria-label`],no=[`title`],ro=[`href`],io={class:`alerts`},ao={key:0,class:`alert`},oo={key:1,class:`alert`},so={class:`hint`},co=[`href`],lo={key:2,class:`alert`},uo=E({__name:`App`,setup(n){let r={search:()=>S(()=>import(`./SearchPage-PtlIa7Aq.js`),__vite__mapDeps([0,1,2,3]),import.meta.url),library:()=>S(()=>import(`./LibraryPage-B9R3pdQe.js`),__vite__mapDeps([4,1,2,5]),import.meta.url),lists:()=>S(()=>import(`./PlaylistsPage-B3f6zw2x.js`),__vite__mapDeps([6,1,2,7,8]),import.meta.url),stats:()=>S(()=>import(`./StatsPage-pAhsKpw9.js`),__vite__mapDeps([9,1,10]),import.meta.url),cache:()=>S(()=>import(`./CachePage-D73UUPsI.js`),__vite__mapDeps([11,1,12]),import.meta.url),logs:()=>S(()=>import(`./LogsPage-DHltXfu4.js`),__vite__mapDeps([13,1,7,14]),import.meta.url),settings:()=>S(()=>import(`./SettingsPage-ghZfnP75.js`),__vite__mapDeps([15,1,7,16]),import.meta.url)},a={now:`nav.now`,search:`nav.search`,library:`nav.library`,lists:`nav.lists`,stats:`nav.stats`,cache:`nav.cache`,logs:`nav.logs`,settings:`nav.settings`},o=[{view:`now`,icon:`list-ul`},{view:`search`,icon:`magnifying-glass`},{view:`library`,icon:`music`},{view:`lists`,icon:`compact-disc`}];function s(e){return t({loader:r[e],errorComponent:ta,onError(e,t,n,r){r<=1?setTimeout(t,1e3):n()}})}let c=Ce({});for(let e of Object.keys(r))c[e]=s(e);function h(){let e=()=>{for(let e of Object.keys(r))r[e]().then(t=>{N.value!==e&&(c[e]=ge(t.default))},()=>{})};`requestIdleCallback`in window?window.requestIdleCallback(e,{timeout:4e3}):setTimeout(e,1500)}u(h);let{status:g,error:v}=V(),{me:b}=xn(),{guilds:x,currentGuild:C,noAccess:w,selectGuild:T}=ma(),{scheme:E,toggleTheme:D}=Da(),{signedIn:k,loginHref:j}=ra(),M=m(()=>g.value?.current??null),N=P(`now`),te=P(null);function ne(){let e=te.value;e&&(e.tabIndex=-1,e.addEventListener(`blur`,()=>e.removeAttribute(`tabindex`),{once:!0}),e.focus({preventScroll:!0}))}async function re(e){N.value=e,await d();let t=document.activeElement;t&&t!==document.body||ne()}ee(ea,()=>{N.value!==`now`&&(ne(),c[N.value]=s(N.value))});let ie=m(()=>[{view:`stats`,icon:`chart-simple`},...b.value?.can_manage_cache?[{view:`cache`,icon:`floppy-disk`}]:[],...b.value?.can_view_logs?[{view:`logs`,icon:`file-lines`}]:[],{view:`settings`,icon:`gear`}]),ae=m(()=>o.some(e=>e.view===N.value));L(ie,e=>{!ae.value&&!e.some(e=>e.view===N.value)&&(N.value=`now`)});let oe=()=>x.value.map(e=>({label:e.name,checked:e.id===C.value?.id,run:()=>T(e.id)})),se=m(()=>!ke&&x.value.length>1),le=matchMedia(`(max-width: 719px)`);function ue(e){Fe(e,[...ie.value.map(e=>({label:I(a[e.view]),icon:e.icon,run:()=>{re(e.view)}})),...se.value&&le.matches?[{label:I(`guild.switch`),icon:`server`,run:oe}]:[],{label:I(E.value===`dark`?`theme.toLight`:`theme.toDark`),icon:E.value===`dark`?`sun`:`moon`,run:D}])}function de(){ga.value=`me`,re(`settings`)}let fe=P(!1),pe=m(()=>!!M.value?.lyrics&&M.value.lyrics!==`off`),me=m(()=>N.value===`now`&&fe.value&&pe.value);function he(){fe.value=!me.value,fe.value&&re(`now`)}let _e=P(null),ve=m(()=>me.value?`lyrics`:N.value);return Ja(_e,()=>ve.value),L([N,ye],()=>{document.title=`${I(a[N.value])} · DJ Bot`},{immediate:!0}),(t,n)=>{let r=y(`Icon`);return O(),f(p,null,[_(`div`,{ref_key:`appEl`,ref:_e,class:ce([`app`,{"on-now":N.value===`now`,idle:!M.value}])},[z(hn),M.value?(O(),i(xi,{key:0,current:M.value,"lyrics-open":me.value,onLyrics:he},null,8,[`current`,`lyrics-open`])):l(``,!0),_(`header`,Ya,[_(`nav`,{class:`tabs`,"aria-label":F(I)(`nav.pages`)},[(O(),f(p,null,A(o,e=>_(`button`,{key:e.view,type:`button`,"aria-current":N.value===e.view?`page`:void 0,onClick:t=>re(e.view)},[z(r,{class:`ic`,icon:e.icon},null,8,[`icon`]),_(`span`,null,R(F(I)(a[e.view])),1)],8,Za)),64)),_(`button`,{type:`button`,"aria-current":ae.value?void 0:`page`,"aria-haspopup":`menu`,onClick:ue},[z(r,{class:`ic`,icon:`bars`}),_(`span`,null,R(F(I)(`nav.more`)),1)],8,Qa)],8,Xa),_(`div`,$a,[F(g)?.voice_channel?(O(),f(`span`,eo,R(F(g).voice_channel.name),1)):l(``,!0),se.value&&F(C)?(O(),f(`button`,{key:1,type:`button`,class:`head-btn`,title:F(I)(`guild.switch`),"aria-label":`${F(I)(`guild.switch`)}: ${F(C).name}`,"aria-haspopup":`menu`,onClick:n[0]||=e=>F(Fe)(e,oe(),F(I)(`guild.switch`))},[_(`span`,null,R(F(C).name),1),z(r,{icon:`angle-down`})],8,to)):l(``,!0),F(k)?(O(),f(`button`,{key:2,type:`button`,class:`head-btn`,title:F(I)(`me.title`),onClick:de},[z(si,{name:F(b).display_name,avatar:F(b).discord_avatar},null,8,[`name`,`avatar`])],8,no)):F(j)?(O(),f(`a`,{key:3,class:`btn`,href:F(j)},R(F(I)(`me.loginDiscord`)),9,ro)):l(``,!0)])]),_(`div`,io,[F(v)?(O(),f(`div`,ao,[z(r,{icon:`triangle-exclamation`}),_(`div`,null,R(F(I)(`np.unreachable`)),1)])):l(``,!0),F(w)?(O(),f(`div`,oo,[z(r,{icon:`lock`}),_(`div`,null,[_(`p`,null,[_(`b`,null,R(F(I)(`guild.noAccessTitle`)),1)]),_(`p`,so,R(F(I)(`guild.noAccessHint`)),1)]),F(j)?(O(),f(`a`,{key:0,class:`btn btn-main`,href:F(j)},R(F(I)(`me.loginDiscord`)),9,co)):l(``,!0)])):N.value===`now`&&F(g)&&!F(g).voice_channel?(O(),f(`div`,lo,[z(r,{icon:`volume-xmark`}),_(`div`,null,R(F(I)(`np.notInVoice`)),1)])):l(``,!0),z(Zi)]),(O(),f(`main`,{key:ve.value,ref_key:`mainEl`,ref:te,class:`main`},[N.value===`now`?(O(),f(p,{key:0},[me.value?(O(),i(Ut,{key:0,current:M.value,onClose:n[1]||=e=>fe.value=!1},null,8,[`current`])):F(w)?l(``,!0):(O(),i(Gi,{key:1,onSearch:n[2]||=e=>re(`search`)}))],64)):(O(),i(e(F(c)[N.value]),{key:1}))]))],2),z(Ve),_(`div`,{class:ce([`toast`,{on:F(Wn)}]),"aria-hidden":`true`},R(F(Un)),3)],64)}}}),fo={key:1,class:`gate`},po={key:1},mo=Ae(E({__name:`ActivityGate`,setup(e){let t=[`not_in_voice_channel`,`not_a_member`,`guild_not_served`,`guild_required`,`activity_disabled`,`authorize_cancelled`,`discord_auth_failed`],n=m(()=>t.includes(N.error)?I(`act.err.${N.error}`):I(`act.err.other`,{code:N.error||`?`}));L(()=>N.phase,e=>{e===`error`&&Vn(`${I(`act.failedTitle`)}: ${n.value}`,{assertive:!0})});function r(){ne()}return u(()=>{ke&&(ne(),window.addEventListener(`pagehide`,Me))}),we(()=>window.removeEventListener(`pagehide`,Me)),(e,t)=>!F(ke)||F(N).phase===`ready`?(O(),i(uo,{key:0})):(O(),f(`main`,fo,[F(N).phase===`error`?(O(),f(p,{key:0},[_(`h1`,null,R(F(I)(`act.failedTitle`)),1),_(`p`,null,R(n.value),1),_(`button`,{type:`button`,class:`btn btn-main`,onClick:r},R(F(I)(`act.retry`)),1)],64)):(O(),f(`p`,po,R(F(I)(`act.connecting`)),1))]))}}),[[`__scopeId`,`data-v-7f363442`]]),ho=ve(null),go=0,_o=0;function vo(){return go++,()=>{go--}}function yo(e){try{return window.confirm(e)}catch{return!1}}function bo(e){let t=typeof e==`string`?{message:e}:e;return go===0?Promise.resolve(yo(t.message)):(ho.value?.resolve(!1),new Promise(e=>{let n=!1,r={...t,id:++_o,resolve:t=>{n||(n=!0,ho.value===r&&(ho.value=null),e(t))}};ho.value=r}))}function xo(){return{confirm:bo}}var So=[`aria-labelledby`,`aria-describedby`],Co={method:`dialog`},wo=[`id`],To=[`id`],Eo={class:`do`},Do=Ae(E({__name:`ConfirmDialog`,setup(e){let t=P(),n=P(),r=P(null),i=be(),a=be(),o;u(()=>{o=vo()}),we(()=>{o?.(),r.value?.resolve(!1)}),L(ho,async e=>{if(!e)return;r.value=e,await d();let i=t.value;if(!i)e.resolve(yo(e.message));else if(i.open)n.value?.focus();else{i.returnValue=``;try{i.showModal()}catch{e.resolve(yo(e.message))}}});function s(){let e=t.value,n=e?.returnValue===`confirm`;e&&(e.returnValue=``),r.value?.resolve(n)}return(e,o)=>(O(),f(`dialog`,{ref_key:`dlg`,ref:t,class:`ask`,"aria-labelledby":F(i),"aria-describedby":r.value?.title?F(a):void 0,onClose:s},[_(`form`,Co,[_(`h2`,{id:F(i)},R(r.value?.title||r.value?.message),9,wo),r.value?.title?(O(),f(`p`,{key:0,id:F(a)},R(r.value.message),9,To)):l(``,!0),_(`div`,Eo,[_(`button`,{ref_key:`cancelBtn`,ref:n,value:`cancel`,autofocus:``,class:`btn`},R(r.value?.cancelLabel||F(I)(`common.cancel`)),513),_(`button`,{value:`confirm`,class:ce([`btn btn-main`,{"is-danger":r.value?.destructive}])},R(r.value?.confirmLabel||F(I)(`common.confirm`)),3)])])],40,So))}}),[[`__scopeId`,`data-v-6f41867e`]]);function Oo(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function ko(e){if(Array.isArray(e))return e}function Ao(e){if(Array.isArray(e))return Oo(e)}function jo(e,t){if(!(e instanceof t))throw TypeError(`Cannot call a class as a function`)}function Mo(e,t){for(var n=0;n<t.length;n++){var r=t[n];r.enumerable=r.enumerable||!1,r.configurable=!0,`value`in r&&(r.writable=!0),Object.defineProperty(e,Ho(r.key),r)}}function No(e,t,n){return t&&Mo(e.prototype,t),n&&Mo(e,n),Object.defineProperty(e,"prototype",{writable:!1}),e}function Po(e,t){var n=typeof Symbol<`u`&&e[Symbol.iterator]||e[`@@iterator`];if(!n){if(Array.isArray(e)||(n=Wo(e))||t&&e&&typeof e.length==`number`){n&&(e=n);var r=0,i=function(){};return{s:i,n:function(){return r>=e.length?{done:!0}:{done:!1,value:e[r++]}},e:function(e){throw e},f:i}}throw TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}var a,o=!0,s=!1;return{s:function(){n=n.call(e)},n:function(){var e=n.next();return o=e.done,e},e:function(e){s=!0,a=e},f:function(){try{o||n.return==null||n.return()}finally{if(s)throw a}}}}function W(e,t,n){return(t=Ho(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function Fo(e){if(typeof Symbol<`u`&&e[Symbol.iterator]!=null||e[`@@iterator`]!=null)return Array.from(e)}function Io(e,t){var n=e==null?null:typeof Symbol<`u`&&e[Symbol.iterator]||e[`@@iterator`];if(n!=null){var r,i,a,o,s=[],c=!0,l=!1;try{if(a=(n=n.call(e)).next,t===0){if(Object(n)!==n)return;c=!1}else for(;!(c=(r=a.call(n)).done)&&(s.push(r.value),s.length!==t);c=!0);}catch(e){l=!0,i=e}finally{try{if(!c&&n.return!=null&&(o=n.return(),Object(o)!==o))return}finally{if(l)throw i}}return s}}function Lo(){throw TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function Ro(){throw TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function zo(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function G(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?zo(Object(n),!0).forEach(function(t){W(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):zo(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function Bo(e,t){return ko(e)||Io(e,t)||Wo(e,t)||Lo()}function K(e){return Ao(e)||Fo(e)||Wo(e)||Ro()}function Vo(e,t){if(typeof e!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t||`default`);if(typeof r!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function Ho(e){var t=Vo(e,`string`);return typeof t==`symbol`?t:t+``}function Uo(e){"@babel/helpers - typeof";return Uo=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},Uo(e)}function Wo(e,t){if(e){if(typeof e==`string`)return Oo(e,t);var n={}.toString.call(e).slice(8,-1);return n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`?Array.from(e):n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?Oo(e,t):void 0}}var Go=function(){},Ko={},qo={},Jo=null,Yo={mark:Go,measure:Go};try{typeof window<`u`&&(Ko=window),typeof document<`u`&&(qo=document),typeof MutationObserver<`u`&&(Jo=MutationObserver),typeof performance<`u`&&(Yo=performance)}catch{}var Xo=(Ko.navigator||{}).userAgent,Zo=Xo===void 0?``:Xo,Qo=Ko,q=qo,$o=Jo,es=Yo;Qo.document;var ts=!!q.documentElement&&!!q.head&&typeof q.addEventListener==`function`&&typeof q.createElement==`function`,ns=~Zo.indexOf(`MSIE`)||~Zo.indexOf(`Trident/`),rs,is=/fa(k|kd|s|r|l|t|d|dr|dl|dt|b|slr|slpr|wsb|tl|ns|nds|es|gt|jr|jfr|jdr|usb|ufsb|udsb|cr|ss|sr|sl|st|sds|sdr|sdl|sdt|sldr|slpdr|pr|ms|vs)?[\-\ ]/,as=/Font ?Awesome ?([567 ]*)(Solid|Regular|Light|Thin|Duotone|Brands|Free|Pro|Sharp Duotone|Sharp|Kit|Notdog Duo|Notdog|Chisel|Etch|Graphite|Thumbprint|Jelly Fill|Jelly Duo|Jelly|Utility|Utility Fill|Utility Duo|Slab Press|Slab|Slab Duo|Slab Press Duo|Pixel|Mosaic|Vellum|Whiteboard)?.*/i,os={classic:{fa:`solid`,fas:`solid`,"fa-solid":`solid`,far:`regular`,"fa-regular":`regular`,fal:`light`,"fa-light":`light`,fat:`thin`,"fa-thin":`thin`,fab:`brands`,"fa-brands":`brands`},duotone:{fa:`solid`,fad:`solid`,"fa-solid":`solid`,"fa-duotone":`solid`,fadr:`regular`,"fa-regular":`regular`,fadl:`light`,"fa-light":`light`,fadt:`thin`,"fa-thin":`thin`},sharp:{fa:`solid`,fass:`solid`,"fa-solid":`solid`,fasr:`regular`,"fa-regular":`regular`,fasl:`light`,"fa-light":`light`,fast:`thin`,"fa-thin":`thin`},"sharp-duotone":{fa:`solid`,fasds:`solid`,"fa-solid":`solid`,fasdr:`regular`,"fa-regular":`regular`,fasdl:`light`,"fa-light":`light`,fasdt:`thin`,"fa-thin":`thin`},slab:{"fa-regular":`regular`,faslr:`regular`},"slab-press":{"fa-regular":`regular`,faslpr:`regular`},"slab-duo":{"fa-regular":`regular`,fasldr:`regular`},"slab-press-duo":{"fa-regular":`regular`,faslpdr:`regular`},thumbprint:{"fa-light":`light`,fatl:`light`},vellum:{"fa-solid":`solid`,favs:`solid`},pixel:{"fa-regular":`regular`,fapr:`regular`},mosaic:{"fa-solid":`solid`,fams:`solid`},whiteboard:{"fa-semibold":`semibold`,fawsb:`semibold`},notdog:{"fa-solid":`solid`,fans:`solid`},"notdog-duo":{"fa-solid":`solid`,fands:`solid`},etch:{"fa-solid":`solid`,faes:`solid`},graphite:{"fa-thin":`thin`,fagt:`thin`},jelly:{"fa-regular":`regular`,fajr:`regular`},"jelly-fill":{"fa-regular":`regular`,fajfr:`regular`},"jelly-duo":{"fa-regular":`regular`,fajdr:`regular`},chisel:{"fa-regular":`regular`,facr:`regular`},utility:{"fa-semibold":`semibold`,fausb:`semibold`},"utility-duo":{"fa-semibold":`semibold`,faudsb:`semibold`},"utility-fill":{"fa-semibold":`semibold`,faufsb:`semibold`}},ss={GROUP:`duotone-group`,SWAP_OPACITY:`swap-opacity`,PRIMARY:`primary`,SECONDARY:`secondary`},cs=[`fa-classic`,`fa-duotone`,`fa-sharp`,`fa-sharp-duotone`,`fa-thumbprint`,`fa-whiteboard`,`fa-notdog`,`fa-notdog-duo`,`fa-chisel`,`fa-etch`,`fa-graphite`,`fa-jelly`,`fa-jelly-fill`,`fa-jelly-duo`,`fa-slab`,`fa-slab-press`,`fa-slab-press-duo`,`fa-slab-duo`,`fa-mosaic`,`fa-pixel`,`fa-vellum`,`fa-utility`,`fa-utility-duo`,`fa-utility-fill`],J=`classic`,ls=`duotone`,us=`sharp`,ds=`sharp-duotone`,fs=`chisel`,ps=`etch`,ms=`graphite`,hs=`jelly`,gs=`jelly-duo`,_s=`jelly-fill`,vs=`mosaic`,ys=`notdog`,bs=`notdog-duo`,xs=`pixel`,Ss=`slab`,Cs=`slab-duo`,ws=`slab-press`,Ts=`slab-press-duo`,Es=`thumbprint`,Ds=`utility`,Os=`utility-duo`,ks=`utility-fill`,As=`vellum`,js=`whiteboard`,Ms=`Classic`,Ns=`Duotone`,Ps=`Sharp`,Fs=`Sharp Duotone`,Is=`Chisel`,Ls=`Etch`,Rs=`Graphite`,zs=`Jelly`,Bs=`Jelly Duo`,Vs=`Jelly Fill`,Hs=`Mosaic`,Us=`Notdog`,Ws=`Notdog Duo`,Gs=`Pixel`,Ks=`Slab`,qs=`Slab Duo`,Js=`Slab Press`,Ys=`Slab Press Duo`,Xs=`Thumbprint`,Zs=`Utility`,Qs=`Utility Duo`,$s=`Utility Fill`,ec=`Vellum`,tc=`Whiteboard`,nc=[J,ls,us,ds,fs,ps,ms,hs,gs,_s,vs,ys,bs,xs,Ss,Cs,ws,Ts,Es,Ds,Os,ks,As,js];rs={},W(W(W(W(W(W(W(W(W(W(rs,J,Ms),ls,Ns),us,Ps),ds,Fs),fs,Is),ps,Ls),ms,Rs),hs,zs),gs,Bs),_s,Vs),W(W(W(W(W(W(W(W(W(W(rs,vs,Hs),ys,Us),bs,Ws),xs,Gs),Ss,Ks),Cs,qs),ws,Js),Ts,Ys),Es,Xs),Ds,Zs),W(W(W(W(rs,Os,Qs),ks,$s),As,ec),js,tc);var rc={classic:{900:`fas`,400:`far`,normal:`far`,300:`fal`,100:`fat`},duotone:{900:`fad`,400:`fadr`,300:`fadl`,100:`fadt`},sharp:{900:`fass`,400:`fasr`,300:`fasl`,100:`fast`},"sharp-duotone":{900:`fasds`,400:`fasdr`,300:`fasdl`,100:`fasdt`},slab:{400:`faslr`},"slab-press":{400:`faslpr`},"slab-duo":{400:`fasldr`},"slab-press-duo":{400:`faslpdr`},vellum:{900:`favs`},mosaic:{900:`fams`},pixel:{400:`fapr`},whiteboard:{600:`fawsb`},thumbprint:{300:`fatl`},notdog:{900:`fans`},"notdog-duo":{900:`fands`},etch:{900:`faes`},graphite:{100:`fagt`},chisel:{400:`facr`},jelly:{400:`fajr`},"jelly-fill":{400:`fajfr`},"jelly-duo":{400:`fajdr`},utility:{600:`fausb`},"utility-duo":{600:`faudsb`},"utility-fill":{600:`faufsb`}},ic={"Font Awesome 7 Free":{900:`fas`,400:`far`},"Font Awesome 7 Pro":{900:`fas`,400:`far`,normal:`far`,300:`fal`,100:`fat`},"Font Awesome 7 Brands":{400:`fab`,normal:`fab`},"Font Awesome 7 Duotone":{900:`fad`,400:`fadr`,normal:`fadr`,300:`fadl`,100:`fadt`},"Font Awesome 7 Sharp":{900:`fass`,400:`fasr`,normal:`fasr`,300:`fasl`,100:`fast`},"Font Awesome 7 Sharp Duotone":{900:`fasds`,400:`fasdr`,normal:`fasdr`,300:`fasdl`,100:`fasdt`},"Font Awesome 7 Jelly":{400:`fajr`,normal:`fajr`},"Font Awesome 7 Jelly Fill":{400:`fajfr`,normal:`fajfr`},"Font Awesome 7 Jelly Duo":{400:`fajdr`,normal:`fajdr`},"Font Awesome 7 Slab":{400:`faslr`,normal:`faslr`},"Font Awesome 7 Slab Press":{400:`faslpr`,normal:`faslpr`},"Font Awesome 7 Slab Duo":{400:`fasldr`,normal:`fasldr`},"Font Awesome 7 Slab Press Duo":{400:`faslpdr`,normal:`faslpdr`},"Font Awesome 7 Pixel":{400:`fapr`,normal:`fapr`},"Font Awesome 7 Mosaic":{900:`fams`,normal:`fams`},"Font Awesome 7 Vellum":{900:`favs`,normal:`favs`},"Font Awesome 7 Thumbprint":{300:`fatl`,normal:`fatl`},"Font Awesome 7 Notdog":{900:`fans`,normal:`fans`},"Font Awesome 7 Notdog Duo":{900:`fands`,normal:`fands`},"Font Awesome 7 Etch":{900:`faes`,normal:`faes`},"Font Awesome 7 Graphite":{100:`fagt`,normal:`fagt`},"Font Awesome 7 Chisel":{400:`facr`,normal:`facr`},"Font Awesome 7 Whiteboard":{600:`fawsb`,normal:`fawsb`},"Font Awesome 7 Utility":{600:`fausb`,normal:`fausb`},"Font Awesome 7 Utility Duo":{600:`faudsb`,normal:`faudsb`},"Font Awesome 7 Utility Fill":{600:`faufsb`,normal:`faufsb`}},ac=new Map([[`classic`,{defaultShortPrefixId:`fas`,defaultStyleId:`solid`,styleIds:[`solid`,`regular`,`light`,`thin`,`brands`],futureStyleIds:[],defaultFontWeight:900}],[`duotone`,{defaultShortPrefixId:`fad`,defaultStyleId:`solid`,styleIds:[`solid`,`regular`,`light`,`thin`],futureStyleIds:[],defaultFontWeight:900}],[`sharp`,{defaultShortPrefixId:`fass`,defaultStyleId:`solid`,styleIds:[`solid`,`regular`,`light`,`thin`],futureStyleIds:[],defaultFontWeight:900}],[`sharp-duotone`,{defaultShortPrefixId:`fasds`,defaultStyleId:`solid`,styleIds:[`solid`,`regular`,`light`,`thin`],futureStyleIds:[],defaultFontWeight:900}],[`chisel`,{defaultShortPrefixId:`facr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`etch`,{defaultShortPrefixId:`faes`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`graphite`,{defaultShortPrefixId:`fagt`,defaultStyleId:`thin`,styleIds:[`thin`],futureStyleIds:[],defaultFontWeight:100}],[`jelly`,{defaultShortPrefixId:`fajr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`jelly-duo`,{defaultShortPrefixId:`fajdr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`jelly-fill`,{defaultShortPrefixId:`fajfr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`mosaic`,{defaultShortPrefixId:`fams`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`notdog`,{defaultShortPrefixId:`fans`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`notdog-duo`,{defaultShortPrefixId:`fands`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`pixel`,{defaultShortPrefixId:`fapr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`slab`,{defaultShortPrefixId:`faslr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`slab-duo`,{defaultShortPrefixId:`fasldr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`slab-press`,{defaultShortPrefixId:`faslpr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`slab-press-duo`,{defaultShortPrefixId:`faslpdr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`thumbprint`,{defaultShortPrefixId:`fatl`,defaultStyleId:`light`,styleIds:[`light`],futureStyleIds:[],defaultFontWeight:300}],[`utility`,{defaultShortPrefixId:`fausb`,defaultStyleId:`semibold`,styleIds:[`semibold`],futureStyleIds:[],defaultFontWeight:600}],[`utility-duo`,{defaultShortPrefixId:`faudsb`,defaultStyleId:`semibold`,styleIds:[`semibold`],futureStyleIds:[],defaultFontWeight:600}],[`utility-fill`,{defaultShortPrefixId:`faufsb`,defaultStyleId:`semibold`,styleIds:[`semibold`],futureStyleIds:[],defaultFontWeight:600}],[`vellum`,{defaultShortPrefixId:`favs`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`whiteboard`,{defaultShortPrefixId:`fawsb`,defaultStyleId:`semibold`,styleIds:[`semibold`],futureStyleIds:[],defaultFontWeight:600}]]),oc={chisel:{regular:`facr`},classic:{brands:`fab`,light:`fal`,regular:`far`,solid:`fas`,thin:`fat`},duotone:{light:`fadl`,regular:`fadr`,solid:`fad`,thin:`fadt`},etch:{solid:`faes`},graphite:{thin:`fagt`},jelly:{regular:`fajr`},"jelly-duo":{regular:`fajdr`},"jelly-fill":{regular:`fajfr`},mosaic:{solid:`fams`},notdog:{solid:`fans`},"notdog-duo":{solid:`fands`},pixel:{regular:`fapr`},sharp:{light:`fasl`,regular:`fasr`,solid:`fass`,thin:`fast`},"sharp-duotone":{light:`fasdl`,regular:`fasdr`,solid:`fasds`,thin:`fasdt`},slab:{regular:`faslr`},"slab-duo":{regular:`fasldr`},"slab-press":{regular:`faslpr`},"slab-press-duo":{regular:`faslpdr`},thumbprint:{light:`fatl`},utility:{semibold:`fausb`},"utility-duo":{semibold:`faudsb`},"utility-fill":{semibold:`faufsb`},vellum:{solid:`favs`},whiteboard:{semibold:`fawsb`}},sc=[`fak`,`fa-kit`,`fakd`,`fa-kit-duotone`],cc={kit:{fak:`kit`,"fa-kit":`kit`},"kit-duotone":{fakd:`kit-duotone`,"fa-kit-duotone":`kit-duotone`}},lc=[`kit`];W(W({},`kit`,`Kit`),`kit-duotone`,`Kit Duotone`);var uc={kit:{"fa-kit":`fak`},"kit-duotone":{"fa-kit-duotone":`fakd`}},dc={"Font Awesome Kit":{400:`fak`,normal:`fak`},"Font Awesome Kit Duotone":{400:`fakd`,normal:`fakd`}},fc={kit:{fak:`fa-kit`},"kit-duotone":{fakd:`fa-kit-duotone`}},pc={kit:{kit:`fak`},"kit-duotone":{"kit-duotone":`fakd`}},mc,hc={GROUP:`duotone-group`,SWAP_OPACITY:`swap-opacity`,PRIMARY:`primary`,SECONDARY:`secondary`},gc=[`fa-classic`,`fa-duotone`,`fa-sharp`,`fa-sharp-duotone`,`fa-thumbprint`,`fa-whiteboard`,`fa-notdog`,`fa-notdog-duo`,`fa-chisel`,`fa-etch`,`fa-graphite`,`fa-jelly`,`fa-jelly-fill`,`fa-jelly-duo`,`fa-slab`,`fa-slab-press`,`fa-slab-press-duo`,`fa-slab-duo`,`fa-mosaic`,`fa-pixel`,`fa-vellum`,`fa-utility`,`fa-utility-duo`,`fa-utility-fill`];mc={},W(W(W(W(W(W(W(W(W(W(mc,`classic`,`Classic`),`duotone`,`Duotone`),`sharp`,`Sharp`),`sharp-duotone`,`Sharp Duotone`),`chisel`,`Chisel`),`etch`,`Etch`),`graphite`,`Graphite`),`jelly`,`Jelly`),`jelly-duo`,`Jelly Duo`),`jelly-fill`,`Jelly Fill`),W(W(W(W(W(W(W(W(W(W(mc,`mosaic`,`Mosaic`),`notdog`,`Notdog`),`notdog-duo`,`Notdog Duo`),`pixel`,`Pixel`),`slab`,`Slab`),`slab-duo`,`Slab Duo`),`slab-press`,`Slab Press`),`slab-press-duo`,`Slab Press Duo`),`thumbprint`,`Thumbprint`),`utility`,`Utility`),W(W(W(W(mc,`utility-duo`,`Utility Duo`),`utility-fill`,`Utility Fill`),`vellum`,`Vellum`),`whiteboard`,`Whiteboard`),W(W({},`kit`,`Kit`),`kit-duotone`,`Kit Duotone`);var _c={classic:{"fa-brands":`fab`,"fa-duotone":`fad`,"fa-light":`fal`,"fa-regular":`far`,"fa-solid":`fas`,"fa-thin":`fat`},duotone:{"fa-regular":`fadr`,"fa-light":`fadl`,"fa-thin":`fadt`},sharp:{"fa-solid":`fass`,"fa-regular":`fasr`,"fa-light":`fasl`,"fa-thin":`fast`},"sharp-duotone":{"fa-solid":`fasds`,"fa-regular":`fasdr`,"fa-light":`fasdl`,"fa-thin":`fasdt`},slab:{"fa-regular":`faslr`},"slab-press":{"fa-regular":`faslpr`},"slab-duo":{"fa-regular":`fasldr`},"slab-press-duo":{"fa-regular":`faslpdr`},pixel:{"fa-regular":`fapr`},mosaic:{"fa-solid":`fams`},vellum:{"fa-solid":`favs`},whiteboard:{"fa-semibold":`fawsb`},thumbprint:{"fa-light":`fatl`},notdog:{"fa-solid":`fans`},"notdog-duo":{"fa-solid":`fands`},etch:{"fa-solid":`faes`},graphite:{"fa-thin":`fagt`},jelly:{"fa-regular":`fajr`},"jelly-fill":{"fa-regular":`fajfr`},"jelly-duo":{"fa-regular":`fajdr`},chisel:{"fa-regular":`facr`},utility:{"fa-semibold":`fausb`},"utility-duo":{"fa-semibold":`faudsb`},"utility-fill":{"fa-semibold":`faufsb`}},vc={classic:[`fas`,`far`,`fal`,`fat`,`fad`],duotone:[`fadr`,`fadl`,`fadt`],sharp:[`fass`,`fasr`,`fasl`,`fast`],"sharp-duotone":[`fasds`,`fasdr`,`fasdl`,`fasdt`],slab:[`faslr`],"slab-press":[`faslpr`],"slab-duo":[`fasldr`],"slab-press-duo":[`faslpdr`],pixel:[`fapr`],mosaic:[`fams`],vellum:[`favs`],whiteboard:[`fawsb`],thumbprint:[`fatl`],notdog:[`fans`],"notdog-duo":[`fands`],etch:[`faes`],graphite:[`fagt`],jelly:[`fajr`],"jelly-fill":[`fajfr`],"jelly-duo":[`fajdr`],chisel:[`facr`],utility:[`fausb`],"utility-duo":[`faudsb`],"utility-fill":[`faufsb`]},yc={classic:{fab:`fa-brands`,fad:`fa-duotone`,fal:`fa-light`,far:`fa-regular`,fas:`fa-solid`,fat:`fa-thin`},duotone:{fadr:`fa-regular`,fadl:`fa-light`,fadt:`fa-thin`},sharp:{fass:`fa-solid`,fasr:`fa-regular`,fasl:`fa-light`,fast:`fa-thin`},"sharp-duotone":{fasds:`fa-solid`,fasdr:`fa-regular`,fasdl:`fa-light`,fasdt:`fa-thin`},slab:{faslr:`fa-regular`},"slab-press":{faslpr:`fa-regular`},"slab-duo":{fasldr:`fa-regular`},"slab-press-duo":{faslpdr:`fa-regular`},pixel:{fapr:`fa-regular`},mosaic:{fams:`fa-solid`},vellum:{favs:`fa-solid`},whiteboard:{fawsb:`fa-semibold`},thumbprint:{fatl:`fa-light`},notdog:{fans:`fa-solid`},"notdog-duo":{fands:`fa-solid`},etch:{faes:`fa-solid`},graphite:{fagt:`fa-thin`},jelly:{fajr:`fa-regular`},"jelly-fill":{fajfr:`fa-regular`},"jelly-duo":{fajdr:`fa-regular`},chisel:{facr:`fa-regular`},utility:{fausb:`fa-semibold`},"utility-duo":{faudsb:`fa-semibold`},"utility-fill":{faufsb:`fa-semibold`}},bc=`fa.fas.far.fal.fat.fad.fadr.fadl.fadt.fab.fass.fasr.fasl.fast.fasds.fasdr.fasdl.fasdt.faslr.faslpr.fasldr.faslpdr.fapr.fams.favs.fawsb.fatl.fans.fands.faes.fagt.fajr.fajfr.fajdr.facr.fausb.faudsb.faufsb`.split(`.`).concat(gc,[`fa-solid`,`fa-regular`,`fa-light`,`fa-thin`,`fa-duotone`,`fa-brands`,`fa-semibold`]),xc=[`solid`,`regular`,`light`,`thin`,`duotone`,`brands`,`semibold`],Sc=[1,2,3,4,5,6,7,8,9,10],Cc=Sc.concat([11,12,13,14,15,16,17,18,19,20]),wc=[].concat(K(Object.keys(vc)),xc,[`aw`,`fw`,`pull-left`,`pull-right`],[`2xs`,`xs`,`sm`,`lg`,`xl`,`2xl`,`beat`,`beat-fade`,`border`,`bounce`,`buzz`,`canvas-square`,`canvas-roomy`,`fade`,`flip-360`,`flip-both`,`flip-horizontal`,`flip-vertical`,`flip`,`float`,`inverse`,`jello`,`layers`,`layers-bottom-left`,`layers-bottom-right`,`layers-counter`,`layers-text`,`layers-top-left`,`layers-top-right`,`li`,`pull-end`,`pull-start`,`pulse`,`rotate-180`,`rotate-270`,`rotate-90`,`rotate-by`,`shake`,`spin-pulse`,`spin-reverse`,`spin`,`spin-snap`,`spin-snap-4`,`spin-snap-8`,`stack-1x`,`stack-2x`,`stack`,`swing`,`ul`,`wag`,`width-auto`,`width-fixed`,hc.GROUP,hc.SWAP_OPACITY,hc.PRIMARY,hc.SECONDARY],Sc.map(function(e){return`${e}x`}),Cc.map(function(e){return`w-${e}`})),Tc={"Font Awesome 5 Free":{900:`fas`,400:`far`},"Font Awesome 5 Pro":{900:`fas`,400:`far`,normal:`far`,300:`fal`},"Font Awesome 5 Brands":{400:`fab`,normal:`fab`},"Font Awesome 5 Duotone":{900:`fad`}},Ec=`___FONT_AWESOME___`,Dc=16,Oc=`fa`,kc=`svg-inline--fa`,Ac=`data-fa-i2svg`,jc=`data-fa-pseudo-element`,Mc=`data-fa-pseudo-element-pending`,Nc=`data-prefix`,Pc=`data-icon`,Fc=`fontawesome-i2svg`,Ic=`async`,Lc=[`HTML`,`HEAD`,`STYLE`,`SCRIPT`],Rc=[`::before`,`::after`,`:before`,`:after`],zc=function(){try{return!0}catch{return!1}}();function Bc(e){return new Proxy(e,{get:function(e,t){return t in e?e[t]:e[J]}})}var Vc=G({},os);Vc[J]=G(G(G(G({},{"fa-duotone":`duotone`}),os[J]),cc.kit),cc[`kit-duotone`]);var Hc=Bc(Vc),Uc=G({},oc);Uc[J]=G(G(G(G({},{duotone:`fad`}),Uc[J]),pc.kit),pc[`kit-duotone`]);var Wc=Bc(Uc),Gc=G({},yc);Gc[J]=G(G({},Gc[J]),fc.kit);var Kc=Bc(Gc),qc=G({},_c);qc[J]=G(G({},qc[J]),uc.kit),Bc(qc);var Jc=is,Yc=`fa-layers-text`,Xc=as;Bc(G({},rc));var Zc=[`class`,`data-prefix`,`data-icon`,`data-fa-transform`,`data-fa-mask`],Qc=ss,$c=[].concat(K(lc),K(wc)),el=Qo.FontAwesomeConfig||{};function tl(e){var t=q.querySelector(`script[`+e+`]`);if(t)return t.getAttribute(e)}function nl(e){return e===``?!0:e===`false`?!1:e===`true`||e}q&&typeof q.querySelector==`function`&&[[`data-family-prefix`,`familyPrefix`],[`data-css-prefix`,`cssPrefix`],[`data-family-default`,`familyDefault`],[`data-style-default`,`styleDefault`],[`data-replacement-class`,`replacementClass`],[`data-auto-replace-svg`,`autoReplaceSvg`],[`data-auto-add-css`,`autoAddCss`],[`data-search-pseudo-elements`,`searchPseudoElements`],[`data-search-pseudo-elements-warnings`,`searchPseudoElementsWarnings`],[`data-search-pseudo-elements-full-scan`,`searchPseudoElementsFullScan`],[`data-observe-mutations`,`observeMutations`],[`data-mutate-approach`,`mutateApproach`],[`data-keep-original-source`,`keepOriginalSource`],[`data-measure-performance`,`measurePerformance`],[`data-show-missing-icons`,`showMissingIcons`]].forEach(function(e){var t=Bo(e,2),n=t[0],r=t[1],i=nl(tl(n));i!=null&&(el[r]=i)});var rl={styleDefault:`solid`,familyDefault:J,cssPrefix:Oc,replacementClass:kc,autoReplaceSvg:!0,autoAddCss:!0,searchPseudoElements:!1,searchPseudoElementsWarnings:!0,searchPseudoElementsFullScan:!1,observeMutations:!0,mutateApproach:`async`,keepOriginalSource:!0,measurePerformance:!1,showMissingIcons:!0};el.familyPrefix&&(el.cssPrefix=el.familyPrefix);var il=G(G({},rl),el);il.autoReplaceSvg||(il.observeMutations=!1);var Y={};Object.keys(rl).forEach(function(e){Object.defineProperty(Y,e,{enumerable:!0,set:function(t){il[e]=t,al.forEach(function(e){return e(Y)})},get:function(){return il[e]}})}),Object.defineProperty(Y,"familyPrefix",{enumerable:!0,set:function(e){il.cssPrefix=e,al.forEach(function(e){return e(Y)})},get:function(){return il.cssPrefix}}),Qo.FontAwesomeConfig=Y;var al=[];function ol(e){return al.push(e),function(){al.splice(al.indexOf(e),1)}}var sl=Dc,cl={size:16,x:0,y:0,rotate:0,flipX:!1,flipY:!1};function ll(e){if(e&&ts){var t=q.createElement(`style`);t.setAttribute(`type`,`text/css`),t.innerHTML=e;for(var n=q.head.childNodes,r=null,i=n.length-1;i>-1;i--){var a=n[i],o=(a.tagName||``).toUpperCase();[`STYLE`,`LINK`].indexOf(o)>-1&&(r=a)}return q.head.insertBefore(t,r),e}}var ul=`0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ`;function dl(){for(var e=12,t=``;e-->0;)t+=ul[Math.random()*62|0];return t}function fl(e){for(var t=[],n=(e||[]).length>>>0;n--;)t[n]=e[n];return t}function pl(e){return e.classList?fl(e.classList):(e.getAttribute(`class`)||``).split(` `).filter(function(e){return e})}function ml(e){return`${e}`.replace(/&/g,`&amp;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}function hl(e){return Object.keys(e||{}).reduce(function(t,n){return t+`${n}="${ml(e[n])}" `},``).trim()}function gl(e){return Object.keys(e||{}).reduce(function(t,n){return t+`${n}: ${e[n].trim()};`},``)}function _l(e){return e.size!==cl.size||e.x!==cl.x||e.y!==cl.y||e.rotate!==cl.rotate||e.flipX||e.flipY}function vl(e){var t=e.transform,n=e.containerWidth,r=e.iconWidth;return{outer:{transform:`translate(${n/2} 256)`},inner:{transform:`${`translate(${t.x*32}, ${t.y*32}) `} ${`scale(${t.size/16*(t.flipX?-1:1)}, ${t.size/16*(t.flipY?-1:1)}) `} ${`rotate(${t.rotate} 0 0)`}`},path:{transform:`translate(${r/2*-1} -256)`}}}function yl(e){var t=e.transform,n=e.width,r=n===void 0?Dc:n,i=e.height,a=i===void 0?Dc:i,o=e.startCentered,s=o!==void 0&&o,c=``;return c+=s&&ns?`translate(${t.x/sl-r/2}em, ${t.y/sl-a/2}em) `:s?`translate(calc(-50% + ${t.x/sl}em), calc(-50% + ${t.y/sl}em)) `:`translate(${t.x/sl}em, ${t.y/sl}em) `,c+=`scale(${t.size/sl*(t.flipX?-1:1)}, ${t.size/sl*(t.flipY?-1:1)}) `,c+=`rotate(${t.rotate}deg) `,c}var bl=`:root, :host {
  --fa-font-solid: normal 900 1em/1 'Font Awesome 7 Free';
  --fa-font-regular: normal 400 1em/1 'Font Awesome 7 Free';
  --fa-font-light: normal 300 1em/1 'Font Awesome 7 Pro';
  --fa-font-thin: normal 100 1em/1 'Font Awesome 7 Pro';
  --fa-font-duotone: normal 900 1em/1 'Font Awesome 7 Duotone';
  --fa-font-duotone-regular: normal 400 1em/1 'Font Awesome 7 Duotone';
  --fa-font-duotone-light: normal 300 1em/1 'Font Awesome 7 Duotone';
  --fa-font-duotone-thin: normal 100 1em/1 'Font Awesome 7 Duotone';
  --fa-font-brands: normal 400 1em/1 'Font Awesome 7 Brands';
  --fa-font-sharp-solid: normal 900 1em/1 'Font Awesome 7 Sharp';
  --fa-font-sharp-regular: normal 400 1em/1 'Font Awesome 7 Sharp';
  --fa-font-sharp-light: normal 300 1em/1 'Font Awesome 7 Sharp';
  --fa-font-sharp-thin: normal 100 1em/1 'Font Awesome 7 Sharp';
  --fa-font-sharp-duotone-solid: normal 900 1em/1 'Font Awesome 7 Sharp Duotone';
  --fa-font-sharp-duotone-regular: normal 400 1em/1 'Font Awesome 7 Sharp Duotone';
  --fa-font-sharp-duotone-light: normal 300 1em/1 'Font Awesome 7 Sharp Duotone';
  --fa-font-sharp-duotone-thin: normal 100 1em/1 'Font Awesome 7 Sharp Duotone';
  --fa-font-slab-regular: normal 400 1em/1 'Font Awesome 7 Slab';
  --fa-font-slab-press-regular: normal 400 1em/1 'Font Awesome 7 Slab Press';
  --fa-font-slab-duo-regular: normal 400 1em/1 'Font Awesome 7 Slab Duo';
  --fa-font-slab-press-duo-regular: normal 400 1em/1 'Font Awesome 7 Slab Press Duo';
  --fa-font-pixel-regular: normal 400 1em/1 'Font Awesome 7 Pixel';
  --fa-font-mosaic-solid: normal 900 1em/1 'Font Awesome 7 Mosaic';
  --fa-font-vellum-solid: normal 900 1em/1 'Font Awesome 7 Vellum';
  --fa-font-whiteboard-semibold: normal 600 1em/1 'Font Awesome 7 Whiteboard';
  --fa-font-thumbprint-light: normal 300 1em/1 'Font Awesome 7 Thumbprint';
  --fa-font-notdog-solid: normal 900 1em/1 'Font Awesome 7 Notdog';
  --fa-font-notdog-duo-solid: normal 900 1em/1 'Font Awesome 7 Notdog Duo';
  --fa-font-etch-solid: normal 900 1em/1 'Font Awesome 7 Etch';
  --fa-font-graphite-thin: normal 100 1em/1 'Font Awesome 7 Graphite';
  --fa-font-jelly-regular: normal 400 1em/1 'Font Awesome 7 Jelly';
  --fa-font-jelly-fill-regular: normal 400 1em/1 'Font Awesome 7 Jelly Fill';
  --fa-font-jelly-duo-regular: normal 400 1em/1 'Font Awesome 7 Jelly Duo';
  --fa-font-chisel-regular: normal 400 1em/1 'Font Awesome 7 Chisel';
  --fa-font-utility-semibold: normal 600 1em/1 'Font Awesome 7 Utility';
  --fa-font-utility-duo-semibold: normal 600 1em/1 'Font Awesome 7 Utility Duo';
  --fa-font-utility-fill-semibold: normal 600 1em/1 'Font Awesome 7 Utility Fill';
}

.svg-inline--fa {
  box-sizing: content-box;
  display: var(--fa-display, inline-block);
  height: 1em;
  overflow: visible;
  vertical-align: -0.125em;
  width: var(--fa-width, 1.25em);
}
.svg-inline--fa.fa-2xs {
  vertical-align: 0.1em;
}
.svg-inline--fa.fa-xs {
  vertical-align: 0em;
}
.svg-inline--fa.fa-sm {
  vertical-align: -0.0714285714em;
}
.svg-inline--fa.fa-lg {
  vertical-align: -0.2em;
}
.svg-inline--fa.fa-xl {
  vertical-align: -0.25em;
}
.svg-inline--fa.fa-2xl {
  vertical-align: -0.3125em;
}
.svg-inline--fa.fa-pull-left,
.svg-inline--fa .fa-pull-start {
  float: inline-start;
  margin-inline-end: var(--fa-pull-margin, 0.3em);
}
.svg-inline--fa.fa-pull-right,
.svg-inline--fa .fa-pull-end {
  float: inline-end;
  margin-inline-start: var(--fa-pull-margin, 0.3em);
}
.svg-inline--fa.fa-li {
  width: var(--fa-li-width, 2em);
  inset-inline-start: calc(-1 * var(--fa-li-width, 2em));
  inset-block-start: 0.25em; /* syncing vertical alignment with Web Font rendering */
}

.fa-layers-counter, .fa-layers-text {
  display: inline-block;
  position: absolute;
  text-align: center;
}

.fa-layers {
  display: inline-block;
  height: 1em;
  position: relative;
  text-align: center;
  vertical-align: -0.125em;
  width: var(--fa-width, 1.25em);
}
.fa-layers .svg-inline--fa {
  inset: 0;
  margin: auto;
  position: absolute;
  transform-origin: center center;
}

.fa-layers-text {
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  transform-origin: center center;
}

.fa-layers-counter {
  background-color: var(--fa-counter-background-color, #ff253a);
  border-radius: var(--fa-counter-border-radius, 1em);
  box-sizing: border-box;
  color: var(--fa-inverse, #fff);
  line-height: var(--fa-counter-line-height, 1);
  max-width: var(--fa-counter-max-width, 5em);
  min-width: var(--fa-counter-min-width, 1.5em);
  overflow: hidden;
  padding: var(--fa-counter-padding, 0.25em 0.5em);
  right: var(--fa-right, 0);
  text-overflow: ellipsis;
  top: var(--fa-top, 0);
  transform: scale(var(--fa-counter-scale, 0.25));
  transform-origin: top right;
}

.fa-layers-bottom-right {
  bottom: var(--fa-bottom, 0);
  right: var(--fa-right, 0);
  top: auto;
  transform: scale(var(--fa-layers-scale, 0.25));
  transform-origin: bottom right;
}

.fa-layers-bottom-left {
  bottom: var(--fa-bottom, 0);
  left: var(--fa-left, 0);
  right: auto;
  top: auto;
  transform: scale(var(--fa-layers-scale, 0.25));
  transform-origin: bottom left;
}

.fa-layers-top-right {
  top: var(--fa-top, 0);
  right: var(--fa-right, 0);
  transform: scale(var(--fa-layers-scale, 0.25));
  transform-origin: top right;
}

.fa-layers-top-left {
  left: var(--fa-left, 0);
  right: auto;
  top: var(--fa-top, 0);
  transform: scale(var(--fa-layers-scale, 0.25));
  transform-origin: top left;
}

.fa-1x {
  font-size: 1em;
}

.fa-2x {
  font-size: 2em;
}

.fa-3x {
  font-size: 3em;
}

.fa-4x {
  font-size: 4em;
}

.fa-5x {
  font-size: 5em;
}

.fa-6x {
  font-size: 6em;
}

.fa-7x {
  font-size: 7em;
}

.fa-8x {
  font-size: 8em;
}

.fa-9x {
  font-size: 9em;
}

.fa-10x {
  font-size: 10em;
}

.fa-2xs {
  font-size: calc(10 / 16 * 1em); /* converts a 10px size into an em-based value that's relative to the scale's 16px base */
  line-height: calc(1 / 10 * 1em); /* sets the line-height of the icon back to that of it's parent */
  vertical-align: calc((6 / 10 - 0.375) * 1em); /* vertically centers the icon taking into account the surrounding text's descender */
}

.fa-xs {
  font-size: calc(12 / 16 * 1em); /* converts a 12px size into an em-based value that's relative to the scale's 16px base */
  line-height: calc(1 / 12 * 1em); /* sets the line-height of the icon back to that of it's parent */
  vertical-align: calc((6 / 12 - 0.375) * 1em); /* vertically centers the icon taking into account the surrounding text's descender */
}

.fa-sm {
  font-size: calc(14 / 16 * 1em); /* converts a 14px size into an em-based value that's relative to the scale's 16px base */
  line-height: calc(1 / 14 * 1em); /* sets the line-height of the icon back to that of it's parent */
  vertical-align: calc((6 / 14 - 0.375) * 1em); /* vertically centers the icon taking into account the surrounding text's descender */
}

.fa-lg {
  font-size: calc(20 / 16 * 1em); /* converts a 20px size into an em-based value that's relative to the scale's 16px base */
  line-height: calc(1 / 20 * 1em); /* sets the line-height of the icon back to that of it's parent */
  vertical-align: calc((6 / 20 - 0.375) * 1em); /* vertically centers the icon taking into account the surrounding text's descender */
}

.fa-xl {
  font-size: calc(24 / 16 * 1em); /* converts a 24px size into an em-based value that's relative to the scale's 16px base */
  line-height: calc(1 / 24 * 1em); /* sets the line-height of the icon back to that of it's parent */
  vertical-align: calc((6 / 24 - 0.375) * 1em); /* vertically centers the icon taking into account the surrounding text's descender */
}

.fa-2xl {
  font-size: calc(32 / 16 * 1em); /* converts a 32px size into an em-based value that's relative to the scale's 16px base */
  line-height: calc(1 / 32 * 1em); /* sets the line-height of the icon back to that of it's parent */
  vertical-align: calc((6 / 32 - 0.375) * 1em); /* vertically centers the icon taking into account the surrounding text's descender */
}

.fa-width-auto {
  --fa-width: auto;
}

.fa-fw,
.fa-width-fixed {
  --fa-width: 1.25em;
}

.fa-canvas-square {
  padding-block: 0.125em;
  margin-block-end: -0.125em;
}

.fa-canvas-roomy {
  padding-block: 0.25em;
  padding-inline: 0.125em;
  margin-block-end: -0.25em;
  box-sizing: content-box;
}

.fa-ul {
  list-style-type: none;
  margin-inline-start: var(--fa-li-margin, 2.5em);
  padding-inline-start: 0;
}
.fa-ul > li {
  position: relative;
}

.fa-li {
  inset-inline-start: calc(-1 * var(--fa-li-width, 2em));
  position: absolute;
  text-align: center;
  width: var(--fa-li-width, 2em);
  line-height: inherit;
}

/* Heads Up: Bordered Icons will not be supported in the future!
  - This feature will be deprecated in the next major release of Font Awesome (v8)!
  - You may continue to use it in this version *v7), but it will not be supported in Font Awesome v8.
*/
/* Notes:
* --@{v.$css-prefix}-border-width = 1/16 by default (to render as ~1px based on a 16px default font-size)
* --@{v.$css-prefix}-border-padding =
  ** 3/16 for vertical padding (to give ~2px of vertical whitespace around an icon considering it's vertical alignment)
  ** 4/16 for horizontal padding (to give ~4px of horizontal whitespace around an icon)
*/
.fa-border {
  border-color: var(--fa-border-color, #eee);
  border-radius: var(--fa-border-radius, 0.1em);
  border-style: var(--fa-border-style, solid);
  border-width: var(--fa-border-width, 0.0625em);
  box-sizing: var(--fa-border-box-sizing, content-box);
  padding: var(--fa-border-padding, 0.1875em 0.25em);
}

.fa-pull-left,
.fa-pull-start {
  float: inline-start;
  margin-inline-end: var(--fa-pull-margin, 0.3em);
}

.fa-pull-right,
.fa-pull-end {
  float: inline-end;
  margin-inline-start: var(--fa-pull-margin, 0.3em);
}

.fa-beat {
  animation-name: fa-beat;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 1s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, ease-in-out);
}

.fa-bounce {
  animation-name: fa-bounce;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 1s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, cubic-bezier(0.28, 0.84, 0.42, 1));
}

.fa-fade {
  animation-name: fa-fade;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 1s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, ease-in-out);
}

.fa-beat-fade {
  animation-name: fa-beat-fade;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 1s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, ease-in-out);
}

.fa-flip {
  animation-name: fa-flip;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 1.5s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, ease-in-out);
}

.fa-flip-360 {
  animation-name: fa-flip-360;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 1s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, ease-in-out);
}

.fa-shake {
  animation-name: fa-shake;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 0.75s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, ease-in-out);
}

.fa-spin {
  animation-name: fa-spin;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 2s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, linear);
}

.fa-spin-reverse {
  --fa-animation-direction: reverse;
}

.fa-pulse,
.fa-spin-pulse {
  animation-name: fa-spin;
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 1s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, steps(8));
}

.fa-spin-snap {
  animation-name: fa-spin-snap;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 3s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, linear);
}

.fa-spin-snap-4 {
  animation-name: fa-spin-snap-4;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 2.4s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, linear);
}

.fa-spin-snap-8 {
  animation-name: fa-spin-snap-8;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 4s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, linear);
}

.fa-buzz {
  animation-name: fa-buzz;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 0.6s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, linear);
}

.fa-wag {
  animation-name: fa-wag;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 0.9s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, ease-out);
  transform-origin: bottom center;
}

.fa-float {
  animation-name: fa-float;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 3s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, ease-in-out);
  will-change: transform;
}

.fa-swing {
  animation-name: fa-swing;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 1.2s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, ease-out);
  transform-origin: top center;
}

.fa-jello {
  animation-name: fa-jello;
  animation-delay: var(--fa-animation-delay, 0s);
  animation-direction: var(--fa-animation-direction, normal);
  animation-duration: var(--fa-animation-duration, 0.9s);
  animation-iteration-count: var(--fa-animation-iteration-count, infinite);
  animation-timing-function: var(--fa-animation-timing, ease-out);
}

@media (prefers-reduced-motion: reduce) {
  .fa-beat,
  .fa-bounce,
  .fa-fade,
  .fa-beat-fade,
  .fa-flip,
  .fa-flip-360,
  .fa-pulse,
  .fa-shake,
  .fa-spin,
  .fa-spin-pulse,
  .fa-buzz,
  .fa-float,
  .fa-jello,
  .fa-spin-snap,
  .fa-spin-snap-4,
  .fa-spin-snap-8,
  .fa-swing,
  .fa-wag {
    animation: none !important;
    transition: none !important;
  }
}
@keyframes fa-beat {
  0% {
    transform: scale(1);
  }
  25% {
    transform: scale(calc(1.25 * var(--fa-beat-scale, 1.25)));
  }
  45% {
    transform: scale(calc(1.22 * var(--fa-beat-scale, 1.22)));
  }
  65% {
    transform: scale(calc(1.25 * var(--fa-beat-scale, 1.25)));
  }
  90% {
    transform: scale(1);
  }
}
@keyframes fa-bounce {
  0% {
    transform: scale(1, 1) translateY(0);
    animation-timing-function: var(--fa-animation-timing);
  }
  14% {
    transform: scale(var(--fa-bounce-start-scale-x, 1.06), var(--fa-bounce-start-scale-y, 0.94)) translateY(var(--fa-bounce-anticipation, 3px));
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
  }
  32% {
    transform: scale(var(--fa-bounce-jump-scale-x, 0.94), var(--fa-bounce-jump-scale-y, 1.12)) translateY(calc(-1 * var(--fa-bounce-height, 0.5em)));
    animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
  }
  52% {
    transform: scale(1, 1) translateY(calc(-1 * var(--fa-bounce-height, 0.5em) * 1.1));
    animation-timing-function: cubic-bezier(0.5, 0, 1, 0.5);
  }
  70% {
    transform: scale(var(--fa-bounce-land-scale-x, 1.06), var(--fa-bounce-land-scale-y, 0.92)) translateY(0);
    animation-timing-function: cubic-bezier(0.33, 0.33, 0.66, 1);
  }
  85% {
    transform: scale(0.98, 1.04) translateY(calc(-2px * var(--fa-bounce-rebound, 1)));
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
  }
  100% {
    transform: scale(1, 1) translateY(0);
  }
}
@keyframes fa-fade {
  0% {
    opacity: 1;
    transform: scale(1);
    animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
  }
  40% {
    opacity: var(--fa-fade-opacity, 0.4);
    transform: scale(0.98);
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}
@keyframes fa-beat-fade {
  0% {
    opacity: var(--fa-beat-fade-opacity, 0.4);
    transform: scale(1);
    animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
  }
  25% {
    opacity: calc(var(--fa-beat-fade-opacity, 0.4) + 0.4);
    transform: scale(var(--fa-beat-fade-scale, 1.28));
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  45% {
    opacity: 1;
    transform: scale(var(--fa-beat-fade-scale, 1.25));
    animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  }
  65% {
    opacity: calc(var(--fa-beat-fade-opacity, 0.4) + 0.4);
    transform: scale(var(--fa-beat-fade-scale, 1.28));
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  100% {
    opacity: var(--fa-beat-fade-opacity, 0.4);
    transform: scale(1);
  }
}
@keyframes fa-flip {
  0% {
    transform: perspective(2em) scale(1) rotate3d(var(--fa-flip-x, 0), var(--fa-flip-y, 1), var(--fa-flip-z, 0), 0deg);
    animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
  }
  8% {
    transform: perspective(2em) scale(var(--fa-flip-anticipation-scale, 0.95)) rotate3d(var(--fa-flip-x, 0), var(--fa-flip-y, 1), var(--fa-flip-z, 0), 0deg);
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
  }
  35% {
    transform: perspective(2em) scale(1) rotate3d(var(--fa-flip-x, 0), var(--fa-flip-y, 1), var(--fa-flip-z, 0), calc(var(--fa-flip-angle, -360deg) * 0.6));
    animation-timing-function: linear;
  }
  65% {
    transform: perspective(2em) scale(1) rotate3d(var(--fa-flip-x, 0), var(--fa-flip-y, 1), var(--fa-flip-z, 0), calc(var(--fa-flip-angle, -360deg) * 0.5));
    animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
  }
  92% {
    transform: perspective(2em) scale(1) rotate3d(var(--fa-flip-x, 0), var(--fa-flip-y, 1), var(--fa-flip-z, 0), calc(var(--fa-flip-angle, -360deg) * var(--fa-flip-overshoot, 1.04)));
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
  }
  100% {
    transform: perspective(2em) scale(1) rotate3d(var(--fa-flip-x, 0), var(--fa-flip-y, 1), var(--fa-flip-z, 0), var(--fa-flip-angle, -360deg));
  }
}
@keyframes fa-flip-360 {
  0% {
    transform: perspective(2em) scale(1) rotate3d(var(--fa-flip-x, 0), var(--fa-flip-y, 1), var(--fa-flip-z, 0), 0deg);
    animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
  }
  8% {
    transform: perspective(2em) scale(var(--fa-flip-anticipation-scale, 0.95)) rotate3d(var(--fa-flip-x, 0), var(--fa-flip-y, 1), var(--fa-flip-z, 0), 0deg);
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
  }
  50% {
    transform: perspective(2em) scale(1) rotate3d(var(--fa-flip-x, 0), var(--fa-flip-y, 1), var(--fa-flip-z, 0), calc(var(--fa-flip-angle, -360deg) * 0.6));
    animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
  }
  80% {
    transform: perspective(2em) scale(1) rotate3d(var(--fa-flip-x, 0), var(--fa-flip-y, 1), var(--fa-flip-z, 0), calc(var(--fa-flip-angle, -360deg) * var(--fa-flip-overshoot, 1.04)));
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
  }
  100% {
    transform: perspective(2em) scale(1) rotate3d(var(--fa-flip-x, 0), var(--fa-flip-y, 1), var(--fa-flip-z, 0), var(--fa-flip-angle, -360deg));
  }
}
@keyframes fa-shake {
  0% {
    transform: rotate(0deg);
    animation-timing-function: cubic-bezier(0.2, 0, 0.8, 1);
  }
  8% {
    transform: rotate(35deg) translateX(1px);
    animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
  }
  20% {
    transform: rotate(-22deg) translateX(-1px);
    animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
  }
  35% {
    transform: rotate(15deg) translateX(1px);
    animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
  }
  50% {
    transform: rotate(-9deg);
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  65% {
    transform: rotate(5deg);
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  78% {
    transform: rotate(-3deg);
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  90% {
    transform: rotate(1deg);
    animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  }
  100% {
    transform: rotate(0deg);
  }
}
@keyframes fa-spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
@keyframes fa-spin-snap {
  0% {
    transform: rotate(0deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  12% {
    transform: rotate(60deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  16.67% {
    transform: rotate(60deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  28.67% {
    transform: rotate(120deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  33.33% {
    transform: rotate(120deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  45.33% {
    transform: rotate(180deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  50% {
    transform: rotate(180deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  62% {
    transform: rotate(240deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  66.67% {
    transform: rotate(240deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  78.67% {
    transform: rotate(300deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  83.33% {
    transform: rotate(300deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  95.33% {
    transform: rotate(360deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  100% {
    transform: rotate(360deg);
  }
}
@keyframes fa-spin-snap-4 {
  0% {
    transform: rotate(0deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  15% {
    transform: rotate(90deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  25% {
    transform: rotate(90deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  40% {
    transform: rotate(180deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  50% {
    transform: rotate(180deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  65% {
    transform: rotate(270deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  75% {
    transform: rotate(270deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  90% {
    transform: rotate(360deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  100% {
    transform: rotate(360deg);
  }
}
@keyframes fa-spin-snap-8 {
  0% {
    transform: rotate(0deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  9% {
    transform: rotate(45deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  12.5% {
    transform: rotate(45deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  21.5% {
    transform: rotate(90deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  25% {
    transform: rotate(90deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  34% {
    transform: rotate(135deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  37.5% {
    transform: rotate(135deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  46.5% {
    transform: rotate(180deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  50% {
    transform: rotate(180deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  59% {
    transform: rotate(225deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  62.5% {
    transform: rotate(225deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  71.5% {
    transform: rotate(270deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  75% {
    transform: rotate(270deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  84% {
    transform: rotate(315deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  87.5% {
    transform: rotate(315deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  96.5% {
    transform: rotate(360deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  100% {
    transform: rotate(360deg);
  }
}
@keyframes fa-buzz {
  0% {
    transform: translateX(0) rotate(0deg);
    animation-timing-function: cubic-bezier(0.1, 0, 0.9, 1);
  }
  5% {
    transform: translateX(var(--fa-buzz-distance, 4px)) rotate(0.5deg);
  }
  10% {
    transform: translateX(calc(-1 * var(--fa-buzz-distance, 4px))) rotate(-0.5deg);
  }
  15% {
    transform: translateX(var(--fa-buzz-distance, 4px)) rotate(0.3deg);
  }
  20% {
    transform: translateX(calc(-1 * var(--fa-buzz-distance, 4px))) rotate(-0.3deg);
  }
  25% {
    transform: translateX(calc(var(--fa-buzz-distance, 4px) * 0.7)) rotate(0.2deg);
  }
  30% {
    transform: translateX(calc(-1 * var(--fa-buzz-distance, 4px) * 0.7)) rotate(-0.2deg);
  }
  35% {
    transform: translateX(calc(var(--fa-buzz-distance, 4px) * 0.4)) rotate(0.1deg);
  }
  40% {
    transform: translateX(0) rotate(0deg);
  }
  100% {
    transform: translateX(0) rotate(0deg);
  }
}
@keyframes fa-wag {
  0% {
    transform: rotate(0deg);
    animation-timing-function: cubic-bezier(0.2, 0, 0.6, 1);
  }
  12% {
    transform: rotate(var(--fa-wag-angle, 12deg));
    animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  }
  24% {
    transform: rotate(2deg);
    animation-timing-function: cubic-bezier(0.2, 0, 0.6, 1);
  }
  36% {
    transform: rotate(calc(var(--fa-wag-angle, 12deg) * 0.85));
    animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  }
  48% {
    transform: rotate(1deg);
    animation-timing-function: cubic-bezier(0.2, 0, 0.6, 1);
  }
  58% {
    transform: rotate(calc(var(--fa-wag-angle, 12deg) * 0.6));
    animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  }
  68% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(0deg);
  }
}
@keyframes fa-float {
  0% {
    transform: translateY(0) translateX(0) rotate(0deg) scale(var(--fa-float-squash-x, 1.02), var(--fa-float-squash-y, 0.98));
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
  }
  15% {
    transform: translateY(calc(-0.4 * var(--fa-float-height, 6px))) translateX(var(--fa-float-drift, 1px)) rotate(var(--fa-float-tilt, 1deg)) scale(1, 1);
    animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
  }
  35% {
    transform: translateY(calc(-1 * var(--fa-float-height, 6px))) translateX(0) rotate(0deg) scale(var(--fa-float-stretch-x, 0.98), var(--fa-float-stretch-y, 1.03));
    animation-timing-function: cubic-bezier(0.5, 0, 0.5, 0);
  }
  50% {
    transform: translateY(calc(-0.92 * var(--fa-float-height, 6px))) translateX(calc(-0.5 * var(--fa-float-drift, 1px))) rotate(calc(-0.5 * var(--fa-float-tilt, 1deg))) scale(0.995, 1.01);
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
  }
  70% {
    transform: translateY(calc(-0.3 * var(--fa-float-height, 6px))) translateX(calc(-1 * var(--fa-float-drift, 1px))) rotate(calc(-1 * var(--fa-float-tilt, 1deg))) scale(1, 1);
    animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
  }
  90% {
    transform: translateY(calc(0.05 * var(--fa-float-height, 6px))) translateX(0) rotate(0deg) scale(var(--fa-float-squash-x, 1.02), var(--fa-float-squash-y, 0.98));
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
  }
  100% {
    transform: translateY(0) translateX(0) rotate(0deg) scale(var(--fa-float-squash-x, 1.02), var(--fa-float-squash-y, 0.98));
  }
}
@keyframes fa-swing {
  0% {
    transform: rotate(0deg);
    animation-timing-function: cubic-bezier(0.2, 0, 0.8, 1);
  }
  8% {
    transform: rotate(var(--fa-swing-angle, 22deg));
    animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
  }
  18% {
    transform: rotate(calc(-1 * var(--fa-swing-angle, 22deg) * 0.85));
    animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
  }
  28% {
    transform: rotate(calc(var(--fa-swing-angle, 22deg) * 0.65));
    animation-timing-function: cubic-bezier(0.35, 0, 0.65, 1);
  }
  38% {
    transform: rotate(calc(-1 * var(--fa-swing-angle, 22deg) * 0.45));
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  48% {
    transform: rotate(calc(var(--fa-swing-angle, 22deg) * 0.25));
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  56% {
    transform: rotate(calc(-1 * var(--fa-swing-angle, 22deg) * 0.1));
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  64% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(0deg);
  }
}
@keyframes fa-jello {
  0% {
    transform: scale(1, 1);
    animation-timing-function: cubic-bezier(0.2, 0, 0.8, 1);
  }
  12% {
    transform: scale(var(--fa-jello-scale-x, 1.15), calc(2 - var(--fa-jello-scale-x, 1.15)));
    animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
  }
  24% {
    transform: scale(calc(2 - var(--fa-jello-scale-y, 1.12)), var(--fa-jello-scale-y, 1.12));
    animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
  }
  36% {
    transform: scale(calc(1 + (var(--fa-jello-scale-x, 1.15) - 1) * 0.5), calc(2 - (1 + (var(--fa-jello-scale-x, 1.15) - 1) * 0.5)));
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  48% {
    transform: scale(calc(2 - (1 + (var(--fa-jello-scale-y, 1.12) - 1) * 0.3)), calc(1 + (var(--fa-jello-scale-y, 1.12) - 1) * 0.3));
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  58% {
    transform: scale(1.02, 0.98);
    animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  }
  68% {
    transform: scale(1, 1);
  }
  100% {
    transform: scale(1, 1);
  }
}
.fa-rotate-90 {
  transform: rotate(90deg);
}

.fa-rotate-180 {
  transform: rotate(180deg);
}

.fa-rotate-270 {
  transform: rotate(270deg);
}

.fa-flip-horizontal {
  transform: scale(-1, 1);
}

.fa-flip-vertical {
  transform: scale(1, -1);
}

.fa-flip-both,
.fa-flip-horizontal.fa-flip-vertical {
  transform: scale(-1, -1);
}

.fa-rotate-by {
  transform: rotate(var(--fa-rotate-angle, 0));
}

.svg-inline--fa .fa-primary {
  fill: var(--fa-primary-color, currentColor);
  opacity: var(--fa-primary-opacity, 1);
}

.svg-inline--fa .fa-secondary {
  fill: var(--fa-secondary-color, currentColor);
  opacity: var(--fa-secondary-opacity, 0.4);
}

.svg-inline--fa.fa-swap-opacity .fa-primary {
  opacity: var(--fa-secondary-opacity, 0.4);
}

.svg-inline--fa.fa-swap-opacity .fa-secondary {
  opacity: var(--fa-primary-opacity, 1);
}

.svg-inline--fa mask .fa-primary,
.svg-inline--fa mask .fa-secondary {
  fill: black;
}

.svg-inline--fa.fa-inverse {
  fill: var(--fa-inverse, #fff);
}

.fa-stack {
  display: inline-block;
  height: 2em;
  line-height: 2em;
  position: relative;
  vertical-align: middle;
  width: 2.5em;
}

.fa-inverse {
  color: var(--fa-inverse, #fff);
}

.svg-inline--fa.fa-stack-1x {
  --fa-width: 1.25em;
  height: 1em;
  width: var(--fa-width);
}
.svg-inline--fa.fa-stack-2x {
  --fa-width: 2.5em;
  height: 2em;
  width: var(--fa-width);
}

.fa-stack-1x,
.fa-stack-2x {
  inset: 0;
  margin: auto;
  position: absolute;
  z-index: var(--fa-stack-z-index, auto);
}`;function xl(){var e=Oc,t=kc,n=Y.cssPrefix,r=Y.replacementClass,i=bl;if(n!==e||r!==t){var a=RegExp(`\\.${e}\\-`,`g`),o=RegExp(`\\--${e}\\-`,`g`),s=RegExp(`\\.${t}`,`g`);i=i.replace(a,`.${n}-`).replace(o,`--${n}-`).replace(s,`.${r}`)}return i}var Sl=!1;function Cl(){Y.autoAddCss&&!Sl&&(ll(xl()),Sl=!0)}var wl={mixout:function(){return{dom:{css:xl,insertCss:Cl}}},hooks:function(){return{beforeDOMElementCreation:function(){Cl()},beforeI2svg:function(){Cl()}}}},Tl=Qo||{};Tl[Ec]||(Tl[Ec]={}),Tl[Ec].styles||(Tl[Ec].styles={}),Tl[Ec].hooks||(Tl[Ec].hooks={}),Tl[Ec].shims||(Tl[Ec].shims=[]);var X=Tl[Ec],El=[],Dl=function(){q.removeEventListener(`DOMContentLoaded`,Dl),Ol=1,El.map(function(e){return e()})},Ol=!1;ts&&(Ol=(q.documentElement.doScroll?/^loaded|^c/:/^loaded|^i|^c/).test(q.readyState),Ol||q.addEventListener(`DOMContentLoaded`,Dl));function kl(e){ts&&(Ol?setTimeout(e,0):El.push(e))}function Al(e){var t=e.tag,n=e.attributes,r=n===void 0?{}:n,i=e.children,a=i===void 0?[]:i;return typeof e==`string`?ml(e):`<${t} ${hl(r)}>${a.map(Al).join(``)}</${t}>`}function jl(e,t,n){if(e&&e[t]&&e[t][n])return{prefix:t,iconName:n,icon:e[t][n]}}var Ml=function(e,t){return function(n,r,i,a){return e.call(t,n,r,i,a)}},Nl=function(e,t,n,r){var i=Object.keys(e),a=i.length,o=r===void 0?t:Ml(t,r),s,c,l;for(n===void 0?(s=1,l=e[i[0]]):(s=0,l=n);s<a;s++)c=i[s],l=o(l,e[c],c,e);return l};function Pl(e){return K(e).length===1?e.codePointAt(0).toString(16):null}function Fl(e){return Object.keys(e).reduce(function(t,n){var r=e[n];return r.icon?t[r.iconName]=r.icon:t[n]=r,t},{})}function Il(e,t){var n=(arguments.length>2&&arguments[2]!==void 0?arguments[2]:{}).skipHooks,r=n!==void 0&&n,i=Fl(t);typeof X.hooks.addPack==`function`&&!r?X.hooks.addPack(e,Fl(t)):X.styles[e]=G(G({},X.styles[e]||{}),i),e===`fas`&&Il(`fa`,t)}var Ll=X.styles,Rl=X.shims,zl=Object.keys(Kc),Bl=zl.reduce(function(e,t){return e[t]=Object.keys(Kc[t]),e},{}),Vl=null,Hl={},Ul={},Wl={},Gl={},Kl={};function ql(e){return~$c.indexOf(e)}function Jl(e,t){var n=t.split(`-`),r=n[0],i=n.slice(1).join(`-`);return r===e&&i!==``&&!ql(i)?i:null}var Yl=function(){var e=function(e){return Nl(Ll,function(t,n,r){return t[r]=Nl(n,e,{}),t},{})};Hl=e(function(e,t,n){return t[3]&&(e[t[3]]=n),t[2]&&t[2].filter(function(e){return typeof e==`number`}).forEach(function(t){e[t.toString(16)]=n}),e}),Ul=e(function(e,t,n){return e[n]=n,t[2]&&t[2].filter(function(e){return typeof e==`string`}).forEach(function(t){e[t]=n}),e}),Kl=e(function(e,t,n){var r=t[2];return e[n]=n,r.forEach(function(t){e[t]=n}),e});var t=`far`in Ll||Y.autoFetchSvg,n=Nl(Rl,function(e,n){var r=n[0],i=n[1],a=n[2];return i===`far`&&!t&&(i=`fas`),typeof r==`string`&&(e.names[r]={prefix:i,iconName:a}),typeof r==`number`&&(e.unicodes[r.toString(16)]={prefix:i,iconName:a}),e},{names:{},unicodes:{}});Wl=n.names,Gl=n.unicodes,Vl=iu(Y.styleDefault,{family:Y.familyDefault})};ol(function(e){Vl=iu(e.styleDefault,{family:Y.familyDefault})}),Yl();function Xl(e,t){return(Hl[e]||{})[t]}function Zl(e,t){return(Ul[e]||{})[t]}function Ql(e,t){return(Kl[e]||{})[t]}function $l(e){return Wl[e]||{prefix:null,iconName:null}}function eu(e){var t=Gl[e],n=Xl(`fas`,e);return t||(n?{prefix:`fas`,iconName:n}:null)||{prefix:null,iconName:null}}function tu(){return Vl}var nu=function(){return{prefix:null,iconName:null,rest:[]}};function ru(e){var t=J,n=zl.reduce(function(e,t){return e[t]=`${Y.cssPrefix}-${t}`,e},{});return nc.forEach(function(r){(e.includes(n[r])||e.some(function(e){return Bl[r].includes(e)}))&&(t=r)}),t}function iu(e){var t=(arguments.length>1&&arguments[1]!==void 0?arguments[1]:{}).family,n=t===void 0?J:t,r=Hc[n][e];if(n===ls&&!e)return`fad`;var i=Wc[n][e]||Wc[n][r],a=e in X.styles?e:null;return i||a||null}function au(e){var t=[],n=null;return e.forEach(function(e){var r=Jl(Y.cssPrefix,e);r?n=r:e&&t.push(e)}),{iconName:n,rest:t}}function ou(e){return e.sort().filter(function(e,t,n){return n.indexOf(e)===t})}var su=bc.concat(sc);function cu(e){var t=(arguments.length>1&&arguments[1]!==void 0?arguments[1]:{}).skipLookups,n=t!==void 0&&t,r=null,i=ou(e.filter(function(e){return su.includes(e)})),a=ou(e.filter(function(e){return!su.includes(e)})),o=Bo(i.filter(function(e){return r=e,!cs.includes(e)}),1)[0],s=o===void 0?null:o,c=ru(i),l=G(G({},au(a)),{},{prefix:iu(s,{family:c})});return G(G(G({},l),fu({values:e,family:c,styles:Ll,config:Y,canonical:l,givenPrefix:r})),lu(n,r,l))}function lu(e,t,n){var r=n.prefix,i=n.iconName;if(e||!r||!i)return{prefix:r,iconName:i};var a=t===`fa`?$l(i):{},o=Ql(r,i);return i=a.iconName||o||i,r=a.prefix||r,r===`far`&&!Ll.far&&Ll.fas&&!Y.autoFetchSvg&&(r=`fas`),{prefix:r,iconName:i}}var uu=nc.filter(function(e){return e!==J||e!==ls}),du=Object.keys(yc).filter(function(e){return e!==J}).map(function(e){return Object.keys(yc[e])}).flat();function fu(e){var t=e.values,n=e.family,r=e.canonical,i=e.givenPrefix,a=i===void 0?``:i,o=e.styles,s=o===void 0?{}:o,c=e.config,l=c===void 0?{}:c,u=n===ls,d=t.includes(`fa-duotone`)||t.includes(`fad`),f=l.familyDefault===`duotone`,p=r.prefix===`fad`||r.prefix===`fa-duotone`;return!u&&(d||f||p)&&(r.prefix=`fad`),(t.includes(`fa-brands`)||t.includes(`fab`))&&(r.prefix=`fab`),!r.prefix&&uu.includes(n)&&(Object.keys(s).find(function(e){return du.includes(e)})||l.autoFetchSvg)&&(r.prefix=ac.get(n).defaultShortPrefixId,r.iconName=Ql(r.prefix,r.iconName)||r.iconName),(r.prefix===`fa`||a===`fa`)&&(r.prefix=tu()||`fas`),r}var pu=function(){function e(){jo(this,e),this.definitions={}}return No(e,[{key:`add`,value:function(){var e=this,t=[...arguments].reduce(this._pullDefinitions,{});Object.keys(t).forEach(function(n){e.definitions[n]=G(G({},e.definitions[n]||{}),t[n]),Il(n,t[n]);var r=Kc[J][n];r&&Il(r,t[n]),Yl()})}},{key:`reset`,value:function(){this.definitions={}}},{key:`_pullDefinitions`,value:function(e,t){var n=t.prefix&&t.iconName&&t.icon?{0:t}:t;return Object.keys(n).map(function(t){var r=n[t],i=r.prefix,a=r.iconName,o=r.icon,s=o[2];e[i]||(e[i]={}),s.length>0&&s.forEach(function(t){typeof t==`string`&&(e[i][t]=o)}),e[i][a]=o}),e}}])}(),mu=[],hu={},gu={},_u=Object.keys(gu);function vu(e,t){var n=t.mixoutsTo;return mu=e,hu={},Object.keys(gu).forEach(function(e){_u.indexOf(e)===-1&&delete gu[e]}),mu.forEach(function(e){var t=e.mixout?e.mixout():{};if(Object.keys(t).forEach(function(e){typeof t[e]==`function`&&(n[e]=t[e]),Uo(t[e])===`object`&&Object.keys(t[e]).forEach(function(r){n[e]||(n[e]={}),n[e][r]=t[e][r]})}),e.hooks){var r=e.hooks();Object.keys(r).forEach(function(e){hu[e]||(hu[e]=[]),hu[e].push(r[e])})}e.provides&&e.provides(gu)}),n}function yu(e,t){var n=[...arguments].slice(2);return(hu[e]||[]).forEach(function(e){t=e.apply(null,[t].concat(n))}),t}function bu(e){var t=[...arguments].slice(1);(hu[e]||[]).forEach(function(e){e.apply(null,t)})}function xu(){var e=arguments[0],t=Array.prototype.slice.call(arguments,1);return gu[e]?gu[e].apply(null,t):void 0}function Su(e){e.prefix===`fa`&&(e.prefix=`fas`);var t=e.iconName,n=e.prefix||tu();if(t)return t=Ql(n,t)||t,jl(Cu.definitions,n,t)||jl(X.styles,n,t)}var Cu=new pu,Z={noAuto:function(){Y.autoReplaceSvg=!1,Y.observeMutations=!1,bu(`noAuto`)},config:Y,dom:{i2svg:function(){var e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};return ts?(bu(`beforeI2svg`,e),xu(`pseudoElements2svg`,e),xu(`i2svg`,e)):Promise.reject(Error(`Operation requires a DOM of some kind.`))},watch:function(){var e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{},t=e.autoReplaceSvgRoot;Y.autoReplaceSvg===!1&&(Y.autoReplaceSvg=!0),Y.observeMutations=!0,kl(function(){wu({autoReplaceSvgRoot:t}),bu(`watch`,e)})}},parse:{icon:function(e){if(e===null)return null;if(Uo(e)===`object`&&e.prefix&&e.iconName)return{prefix:e.prefix,iconName:Ql(e.prefix,e.iconName)||e.iconName};if(Array.isArray(e)&&e.length===2){var t=e[1].indexOf(`fa-`)===0?e[1].slice(3):e[1],n=iu(e[0]);return{prefix:n,iconName:Ql(n,t)||t}}if(typeof e==`string`&&(e.indexOf(`${Y.cssPrefix}-`)>-1||e.match(Jc))){var r=cu(e.split(` `),{skipLookups:!0});return{prefix:r.prefix||tu(),iconName:Ql(r.prefix,r.iconName)||r.iconName}}if(typeof e==`string`){var i=tu();return{prefix:i,iconName:Ql(i,e)||e}}}},library:Cu,findIconDefinition:Su,toHtml:Al},wu=function(){var e=(arguments.length>0&&arguments[0]!==void 0?arguments[0]:{}).autoReplaceSvgRoot,t=e===void 0?q:e;(Object.keys(X.styles).length>0||Y.autoFetchSvg)&&ts&&Y.autoReplaceSvg&&Z.dom.i2svg({node:t})};function Tu(e,t){return Object.defineProperty(e,"abstract",{get:t}),Object.defineProperty(e,"html",{get:function(){return e.abstract.map(function(e){return Al(e)})}}),Object.defineProperty(e,"node",{get:function(){if(ts){var t=q.createElement(`div`);return t.innerHTML=e.html,t.children}}}),e}function Eu(e){var t=e.children,n=e.main,r=e.mask,i=e.attributes,a=e.styles,o=e.transform;if(_l(o)&&n.found&&!r.found){var s={x:n.width/n.height/2,y:.5};i.style=gl(G(G({},a),{},{"transform-origin":`${s.x+o.x/16}em ${s.y+o.y/16}em`}))}return[{tag:`svg`,attributes:i,children:t}]}function Du(e){var t=e.prefix,n=e.iconName,r=e.children,i=e.attributes,a=e.symbol,o=a===!0?`${t}-${Y.cssPrefix}-${n}`:a;return[{tag:`svg`,attributes:{style:`display: none;`},children:[{tag:`symbol`,attributes:G(G({},i),{},{id:o}),children:r}]}]}function Ou(e){return[`aria-label`,`aria-labelledby`,`title`,`role`].some(function(t){return t in e})}function ku(e){var t=e.icons,n=t.main,r=t.mask,i=e.prefix,a=e.iconName,o=e.transform,s=e.symbol,c=e.maskId,l=e.extra,u=e.watchable,d=u!==void 0&&u,f=r.found?r:n,p=f.width,m=f.height,h=[Y.replacementClass,a?`${Y.cssPrefix}-${a}`:``].filter(function(e){return l.classes.indexOf(e)===-1}).filter(function(e){return e!==``||!!e}).concat(l.classes).join(` `),g={children:[],attributes:G(G({},l.attributes),{},{"data-prefix":i,"data-icon":a,class:h,role:l.attributes.role||`img`,viewBox:`0 0 ${p} ${m}`})};!Ou(l.attributes)&&!l.attributes[`aria-hidden`]&&(g.attributes[`aria-hidden`]=`true`),d&&(g.attributes[Ac]=``);var _=G(G({},g),{},{prefix:i,iconName:a,main:n,mask:r,maskId:c,transform:o,symbol:s,styles:G({},l.styles)}),v=r.found&&n.found?xu(`generateAbstractMask`,_)||{children:[],attributes:{}}:xu(`generateAbstractIcon`,_)||{children:[],attributes:{}},y=v.children,b=v.attributes;return _.children=y,_.attributes=b,s?Du(_):Eu(_)}function Au(e){var t=e.content,n=e.width,r=e.height,i=e.transform,a=e.extra,o=e.watchable,s=o!==void 0&&o,c=G(G({},a.attributes),{},{class:a.classes.join(` `)});s&&(c[Ac]=``);var l=G({},a.styles);_l(i)&&(l.transform=yl({transform:i,startCentered:!0,width:n,height:r}),l[`-webkit-transform`]=l.transform);var u=gl(l);u.length>0&&(c.style=u);var d=[];return d.push({tag:`span`,attributes:c,children:[t]}),d}function ju(e){var t=e.content,n=e.extra,r=G(G({},n.attributes),{},{class:n.classes.join(` `)}),i=gl(n.styles);i.length>0&&(r.style=i);var a=[];return a.push({tag:`span`,attributes:r,children:[t]}),a}var Mu=X.styles;function Nu(e){var t=e[0],n=e[1],r=Bo(e.slice(4),1)[0],i=null;return i=Array.isArray(r)?{tag:`g`,attributes:{class:`${Y.cssPrefix}-${Qc.GROUP}`},children:[{tag:`path`,attributes:{class:`${Y.cssPrefix}-${Qc.SECONDARY}`,fill:`currentColor`,d:r[0]}},{tag:`path`,attributes:{class:`${Y.cssPrefix}-${Qc.PRIMARY}`,fill:`currentColor`,d:r[1]}}]}:{tag:`path`,attributes:{fill:`currentColor`,d:r}},{found:!0,width:t,height:n,icon:i}}var Pu={found:!1,width:512,height:512};function Fu(e,t){!zc&&!Y.showMissingIcons&&e&&console.error(`Icon with name "${e}" and prefix "${t}" is missing.`)}function Iu(e,t){var n=t;return t===`fa`&&Y.styleDefault!==null&&(t=tu()),new Promise(function(r,i){if(n===`fa`){var a=$l(e)||{};e=a.iconName||e,t=a.prefix||t}if(e&&t&&Mu[t]&&Mu[t][e]){var o=Mu[t][e];return r(Nu(o))}Fu(e,t),r(G(G({},Pu),{},{icon:Y.showMissingIcons&&e&&xu(`missingIconAbstract`)||{}}))})}var Lu=function(){},Ru=Y.measurePerformance&&es&&es.mark&&es.measure?es:{mark:Lu,measure:Lu},zu=`FA "7.3.1"`,Bu=function(e){return Ru.mark(`${zu} ${e} begins`),function(){return Vu(e)}},Vu=function(e){Ru.mark(`${zu} ${e} ends`),Ru.measure(`${zu} ${e}`,`${zu} ${e} begins`,`${zu} ${e} ends`)},Hu={begin:Bu,end:Vu},Uu=function(){};function Wu(e){return typeof(e.getAttribute?e.getAttribute(Ac):null)==`string`}function Gu(e){var t=e.getAttribute?e.getAttribute(Nc):null,n=e.getAttribute?e.getAttribute(Pc):null;return t&&n}function Ku(e){return e&&e.classList&&e.classList.contains&&e.classList.contains(Y.replacementClass)}function qu(){return Y.autoReplaceSvg===!0?Qu.replace:Qu[Y.autoReplaceSvg]||Qu.replace}function Ju(e){return q.createElementNS(`http://www.w3.org/2000/svg`,e)}function Yu(e){return q.createElement(e)}function Xu(e){var t=(arguments.length>1&&arguments[1]!==void 0?arguments[1]:{}).ceFn,n=t===void 0?e.tag===`svg`?Ju:Yu:t;if(typeof e==`string`)return q.createTextNode(e);var r=n(e.tag);return Object.keys(e.attributes||[]).forEach(function(t){r.setAttribute(t,e.attributes[t])}),(e.children||[]).forEach(function(e){r.appendChild(Xu(e,{ceFn:n}))}),r}function Zu(e){var t=` ${e.outerHTML} `;return t=`${t}Font Awesome fontawesome.com `,t}var Qu={replace:function(e){var t=e[0];if(t.parentNode){if(e[1].forEach(function(e){t.parentNode.insertBefore(Xu(e),t)}),t.getAttribute(Ac)===null&&Y.keepOriginalSource){var n=q.createComment(Zu(t));t.parentNode.replaceChild(n,t)}else t.remove()}},nest:function(e){var t=e[0],n=e[1];if(~pl(t).indexOf(Y.replacementClass))return Qu.replace(e);var r=RegExp(`${Y.cssPrefix}-.*`);if(delete n[0].attributes.id,n[0].attributes.class){var i=n[0].attributes.class.split(` `).reduce(function(e,t){return t===Y.replacementClass||t.match(r)?e.toSvg.push(t):e.toNode.push(t),e},{toNode:[],toSvg:[]});n[0].attributes.class=i.toSvg.join(` `),i.toNode.length===0?t.removeAttribute(`class`):t.setAttribute(`class`,i.toNode.join(` `))}var a=n.map(function(e){return Al(e)}).join(`
`);t.setAttribute(Ac,``),t.innerHTML=a}};function $u(e){e()}function ed(e,t){var n=typeof t==`function`?t:Uu;if(e.length===0)n();else{var r=$u;Y.mutateApproach===Ic&&(r=Qo.requestAnimationFrame||$u),r(function(){var t=qu(),r=Hu.begin(`mutate`);e.map(t),r(),n()})}}var td=!1;function nd(){td=!0}function rd(){td=!1}var id=null;function ad(e){if($o&&Y.observeMutations){var t=e.treeCallback,n=t===void 0?Uu:t,r=e.nodeCallback,i=r===void 0?Uu:r,a=e.pseudoElementsCallback,o=a===void 0?Uu:a,s=e.observeMutationsRoot,c=s===void 0?q:s;id=new $o(function(e){if(!td){var t=tu();fl(e).forEach(function(e){if(e.type===`childList`&&e.addedNodes.length>0&&!Wu(e.addedNodes[0])&&(Y.searchPseudoElements&&o(e.target),n(e.target)),e.type===`attributes`&&e.target.parentNode&&Y.searchPseudoElements&&o([e.target],!0),e.type===`attributes`&&Wu(e.target)&&~Zc.indexOf(e.attributeName)){if(e.attributeName===`class`&&Gu(e.target)){var r=cu(pl(e.target)),a=r.prefix,s=r.iconName;e.target.setAttribute(Nc,a||t),s&&e.target.setAttribute(Pc,s)}else Ku(e.target)&&i(e.target)}})}}),ts&&id.observe(c,{childList:!0,attributes:!0,characterData:!0,subtree:!0})}}function od(){id&&id.disconnect()}function sd(e){var t=e.getAttribute(`style`),n=[];return t&&(n=t.split(`;`).reduce(function(e,t){var n=t.split(`:`),r=n[0],i=n.slice(1);return r&&i.length>0&&(e[r]=i.join(`:`).trim()),e},{})),n}function cd(e){var t=e.getAttribute(`data-prefix`),n=e.getAttribute(`data-icon`),r=e.innerText===void 0?``:e.innerText.trim(),i=cu(pl(e));return i.prefix||=tu(),t&&n&&(i.prefix=t,i.iconName=n),i.iconName&&i.prefix||(i.prefix&&r.length>0&&(i.iconName=Zl(i.prefix,e.innerText)||Xl(i.prefix,Pl(e.innerText))),!i.iconName&&Y.autoFetchSvg&&e.firstChild&&e.firstChild.nodeType===Node.TEXT_NODE&&(i.iconName=e.firstChild.data)),i}function ld(e){return fl(e.attributes).reduce(function(e,t){return e.name!==`class`&&e.name!==`style`&&(e[t.name]=t.value),e},{})}function ud(){return{iconName:null,prefix:null,transform:cl,symbol:!1,mask:{iconName:null,prefix:null,rest:[]},maskId:null,extra:{classes:[],styles:{},attributes:{}}}}function dd(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{styleParser:!0},n=cd(e),r=n.iconName,i=n.prefix,a=n.rest,o=ld(e),s=yu(`parseNodeAttributes`,{},e);return G({iconName:r,prefix:i,transform:cl,mask:{iconName:null,prefix:null,rest:[]},maskId:null,symbol:!1,extra:{classes:a,styles:t.styleParser?sd(e):[],attributes:o}},s)}var fd=X.styles;function pd(e){var t=Y.autoReplaceSvg===`nest`?dd(e,{styleParser:!1}):dd(e);return~t.extra.classes.indexOf(Yc)?xu(`generateLayersText`,e,t):xu(`generateSvgReplacementMutation`,e,t)}function md(){return[].concat(K(sc),K(bc))}function hd(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:null;if(!ts)return Promise.resolve();var n=q.documentElement.classList,r=function(e){return n.add(`${Fc}-${e}`)},i=function(e){return n.remove(`${Fc}-${e}`)},a=Y.autoFetchSvg?md():cs.concat(Object.keys(fd));a.includes(`fa`)||a.push(`fa`);var o=[`.${Yc}:not([${Ac}])`].concat(a.map(function(e){return`.${e}:not([${Ac}])`})).join(`, `);if(o.length===0)return Promise.resolve();var s=[];try{s=fl(e.querySelectorAll(o))}catch{}if(s.length>0)r(`pending`),i(`complete`);else return Promise.resolve();var c=Hu.begin(`onTree`),l=s.reduce(function(e,t){try{var n=pd(t);n&&e.push(n)}catch(e){zc||e.name===`MissingIcon`&&console.error(e)}return e},[]);return new Promise(function(e,n){Promise.all(l).then(function(n){ed(n,function(){r(`active`),r(`complete`),i(`pending`),typeof t==`function`&&t(),c(),e()})}).catch(function(e){c(),n(e)})})}function gd(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:null;pd(e).then(function(e){e&&ed([e],t)})}function _d(e){return function(t){var n=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},r=(t||{}).icon?t:Su(t||{}),i=n.mask;return i&&=(i||{}).icon?i:Su(i||{}),e(r,G(G({},n),{},{mask:i}))}}var vd=function(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=t.transform,r=n===void 0?cl:n,i=t.symbol,a=i!==void 0&&i,o=t.mask,s=o===void 0?null:o,c=t.maskId,l=c===void 0?null:c,u=t.classes,d=u===void 0?[]:u,f=t.attributes,p=f===void 0?{}:f,m=t.styles,h=m===void 0?{}:m;if(e){var g=e.prefix,_=e.iconName,v=e.icon;return Tu(G({type:`icon`},e),function(){return bu(`beforeDOMElementCreation`,{iconDefinition:e,params:t}),ku({icons:{main:Nu(v),mask:s?Nu(s.icon):{found:!1,width:null,height:null,icon:{}}},prefix:g,iconName:_,transform:G(G({},cl),r),symbol:a,maskId:l,extra:{attributes:p,styles:h,classes:d}})})}},yd={mixout:function(){return{icon:_d(vd)}},hooks:function(){return{mutationObserverCallbacks:function(e){return e.treeCallback=hd,e.nodeCallback=gd,e}}},provides:function(e){e.i2svg=function(e){var t=e.node,n=t===void 0?q:t,r=e.callback;return hd(n,r===void 0?function(){}:r)},e.generateSvgReplacementMutation=function(e,t){var n=t.iconName,r=t.prefix,i=t.transform,a=t.symbol,o=t.mask,s=t.maskId,c=t.extra;return new Promise(function(t,l){Promise.all([Iu(n,r),o.iconName?Iu(o.iconName,o.prefix):Promise.resolve({found:!1,width:512,height:512,icon:{}})]).then(function(o){var l=Bo(o,2),u=l[0],d=l[1];t([e,ku({icons:{main:u,mask:d},prefix:r,iconName:n,transform:i,symbol:a,maskId:s,extra:c,watchable:!0})])}).catch(l)})},e.generateAbstractIcon=function(e){var t=e.children,n=e.attributes,r=e.main,i=e.transform,a=e.styles,o=gl(a);o.length>0&&(n.style=o);var s;return _l(i)&&(s=xu(`generateAbstractTransformGrouping`,{main:r,transform:i,containerWidth:r.width,iconWidth:r.width})),t.push(s||r.icon),{children:t,attributes:n}}}},bd={mixout:function(){return{layer:function(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=t.classes,r=n===void 0?[]:n;return Tu({type:`layer`},function(){bu(`beforeDOMElementCreation`,{assembler:e,params:t});var n=[];return e(function(e){Array.isArray(e)?e.map(function(e){n=n.concat(e.abstract)}):n=n.concat(e.abstract)}),[{tag:`span`,attributes:{class:[`${Y.cssPrefix}-layers`].concat(K(r)).join(` `)},children:n}]})}}}},xd={mixout:function(){return{counter:function(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=t.title,r=n===void 0?null:n,i=t.classes,a=i===void 0?[]:i,o=t.attributes,s=o===void 0?{}:o,c=t.styles,l=c===void 0?{}:c;return Tu({type:`counter`,content:e},function(){return bu(`beforeDOMElementCreation`,{content:e,params:t}),ju({content:e.toString(),title:r,extra:{attributes:s,styles:l,classes:[`${Y.cssPrefix}-layers-counter`].concat(K(a))}})})}}}},Sd={mixout:function(){return{text:function(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=t.transform,r=n===void 0?cl:n,i=t.classes,a=i===void 0?[]:i,o=t.attributes,s=o===void 0?{}:o,c=t.styles,l=c===void 0?{}:c;return Tu({type:`text`,content:e},function(){return bu(`beforeDOMElementCreation`,{content:e,params:t}),Au({content:e,transform:G(G({},cl),r),extra:{attributes:s,styles:l,classes:[`${Y.cssPrefix}-layers-text`].concat(K(a))}})})}}},provides:function(e){e.generateLayersText=function(e,t){var n=t.transform,r=t.extra,i=null,a=null;if(ns){var o=parseInt(getComputedStyle(e).fontSize,10),s=e.getBoundingClientRect();i=s.width/o,a=s.height/o}return Promise.resolve([e,Au({content:e.innerHTML,width:i,height:a,transform:n,extra:r,watchable:!0})])}}},Cd=RegExp(`"`,`ug`),wd=[1105920,1112319],Td=G(G(G(G({},{FontAwesome:{normal:`fas`,400:`fas`}}),ic),Tc),dc),Ed=Object.keys(Td).reduce(function(e,t){return e[t.toLowerCase()]=Td[t],e},{}),Dd=Object.keys(Ed).reduce(function(e,t){var n=Ed[t];return e[t]=n[900]||K(Object.entries(n))[0][1],e},{});function Od(e){return Pl(K(e.replace(Cd,``))[0]||``)}function kd(e){var t=e.getPropertyValue(`font-feature-settings`).includes(`ss01`),n=e.getPropertyValue(`content`).replace(Cd,``),r=n.codePointAt(0),i=r>=wd[0]&&r<=wd[1],a=n.length===2&&n[0]===n[1];return i||a||t}function Ad(e,t){var n=e.replace(/^['"]|['"]$/g,``).toLowerCase(),r=parseInt(t),i=isNaN(r)?`normal`:r;return(Ed[n]||{})[i]||Dd[n]}function jd(e,t){var n=`${Mc}${t.replace(`:`,`-`)}`;return new Promise(function(r,i){if(e.getAttribute(n)!==null)return r();var a=fl(e.children).filter(function(e){return e.getAttribute(jc)===t})[0],o=Qo.getComputedStyle(e,t),s=o.getPropertyValue(`font-family`),c=s.match(Xc),l=o.getPropertyValue(`font-weight`),u=o.getPropertyValue(`content`);if(a&&!c)return e.removeChild(a),r();if(c&&u!==`none`&&u!==``){var d=o.getPropertyValue(`content`),f=Ad(s,l),p=Od(d),m=c[0].startsWith(`FontAwesome`),h=kd(o),g=Xl(f,p),_=g;if(m){var v=eu(p);v.iconName&&v.prefix&&(g=v.iconName,f=v.prefix)}if(g&&!h&&(!a||a.getAttribute(Nc)!==f||a.getAttribute(Pc)!==_)){e.setAttribute(n,_),a&&e.removeChild(a);var y=ud(),b=y.extra;b.attributes[jc]=t,Iu(g,f).then(function(i){var a=ku(G(G({},y),{},{icons:{main:i,mask:nu()},prefix:f,iconName:_,extra:b,watchable:!0})),o=q.createElementNS(`http://www.w3.org/2000/svg`,`svg`);t===`::before`?e.insertBefore(o,e.firstChild):e.appendChild(o),o.outerHTML=a.map(function(e){return Al(e)}).join(`
`),e.removeAttribute(n),r()}).catch(i)}else r()}else r()})}function Md(e){return Promise.all([jd(e,`::before`),jd(e,`::after`)])}function Nd(e){return e.parentNode!==document.head&&!~Lc.indexOf(e.tagName.toUpperCase())&&!e.getAttribute(jc)&&(!e.parentNode||e.parentNode.tagName!==`svg`)}var Pd=function(e){return!!e&&Rc.some(function(t){return e.includes(t)})},Fd=function(e){if(!e)return[];var t=new Set,n=e.split(/,(?![^()]*\))/).map(function(e){return e.trim()});n=n.flatMap(function(e){return e.includes(`(`)?e:e.split(`,`).map(function(e){return e.trim()})});var r=Po(n),i;try{for(r.s();!(i=r.n()).done;){var a=i.value;if(Pd(a)){var o=Rc.reduce(function(e,t){return e.replace(t,``)},a);o!==``&&o!==`*`&&t.add(o)}}}catch(e){r.e(e)}finally{r.f()}return t};function Id(e){var t=arguments.length>1&&arguments[1]!==void 0&&arguments[1];if(ts){var n;if(t)n=e;else if(Y.searchPseudoElementsFullScan)n=e.querySelectorAll(`*`);else{var r=new Set,i=Po(document.styleSheets),a;try{for(i.s();!(a=i.n()).done;){var o=a.value;try{var s=Po(o.cssRules),c;try{for(s.s();!(c=s.n()).done;){var l=c.value,u=Po(Fd(l.selectorText)),d;try{for(u.s();!(d=u.n()).done;){var f=d.value;r.add(f)}}catch(e){u.e(e)}finally{u.f()}}}catch(e){s.e(e)}finally{s.f()}}catch(e){Y.searchPseudoElementsWarnings&&console.warn(`Font Awesome: cannot parse stylesheet: ${o.href} (${e.message})
If it declares any Font Awesome CSS pseudo-elements, they will not be rendered as SVG icons. Add crossorigin="anonymous" to the <link>, enable searchPseudoElementsFullScan for slower but more thorough DOM parsing, or suppress this warning by setting searchPseudoElementsWarnings to false.`)}}}catch(e){i.e(e)}finally{i.f()}if(!r.size)return;var p=Array.from(r).join(`, `);try{n=e.querySelectorAll(p)}catch{}}return new Promise(function(e,t){var r=fl(n).filter(Nd).map(Md),i=Hu.begin(`searchPseudoElements`);nd(),Promise.all(r).then(function(){i(),rd(),e()}).catch(function(){i(),rd(),t()})})}}var Ld={hooks:function(){return{mutationObserverCallbacks:function(e){return e.pseudoElementsCallback=Id,e}}},provides:function(e){e.pseudoElements2svg=function(e){var t=e.node,n=t===void 0?q:t;Y.searchPseudoElements&&Id(n)}}},Rd=!1,zd={mixout:function(){return{dom:{unwatch:function(){nd(),Rd=!0}}}},hooks:function(){return{bootstrap:function(){ad(yu(`mutationObserverCallbacks`,{}))},noAuto:function(){od()},watch:function(e){var t=e.observeMutationsRoot;Rd?rd():ad(yu(`mutationObserverCallbacks`,{observeMutationsRoot:t}))}}}},Bd=function(e){return e.toLowerCase().split(` `).reduce(function(e,t){var n=t.toLowerCase().split(`-`),r=n[0],i=n.slice(1).join(`-`);if(r&&i===`h`)return e.flipX=!0,e;if(r&&i===`v`)return e.flipY=!0,e;if(i=parseFloat(i),isNaN(i))return e;switch(r){case`grow`:e.size+=i;break;case`shrink`:e.size-=i;break;case`left`:e.x-=i;break;case`right`:e.x+=i;break;case`up`:e.y-=i;break;case`down`:e.y+=i;break;case`rotate`:e.rotate+=i}return e},{size:16,x:0,y:0,flipX:!1,flipY:!1,rotate:0})},Vd={mixout:function(){return{parse:{transform:function(e){return Bd(e)}}}},hooks:function(){return{parseNodeAttributes:function(e,t){var n=t.getAttribute(`data-fa-transform`);return n&&(e.transform=Bd(n)),e}}},provides:function(e){e.generateAbstractTransformGrouping=function(e){var t=e.main,n=e.transform,r=e.containerWidth,i=e.iconWidth,a={outer:{transform:`translate(${r/2} 256)`},inner:{transform:`${`translate(${n.x*32}, ${n.y*32}) `} ${`scale(${n.size/16*(n.flipX?-1:1)}, ${n.size/16*(n.flipY?-1:1)}) `} ${`rotate(${n.rotate} 0 0)`}`},path:{transform:`translate(${i/2*-1} -256)`}};return{tag:`g`,attributes:G({},a.outer),children:[{tag:`g`,attributes:G({},a.inner),children:[{tag:t.icon.tag,children:t.icon.children,attributes:G(G({},t.icon.attributes),a.path)}]}]}}}},Hd={x:0,y:0,width:`100%`,height:`100%`};function Ud(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!0;return e.attributes&&(e.attributes.fill||t)&&(e.attributes.fill=`black`),e}function Wd(e){return e.tag===`g`?e.children:[e]}vu([wl,yd,bd,xd,Sd,Ld,zd,Vd,{hooks:function(){return{parseNodeAttributes:function(e,t){var n=t.getAttribute(`data-fa-mask`),r=n?cu(n.split(` `).map(function(e){return e.trim()})):nu();return r.prefix||=tu(),e.mask=r,e.maskId=t.getAttribute(`data-fa-mask-id`),e}}},provides:function(e){e.generateAbstractMask=function(e){var t=e.children,n=e.attributes,r=e.main,i=e.mask,a=e.maskId,o=e.transform,s=r.width,c=r.icon,l=i.width,u=i.icon,d=vl({transform:o,containerWidth:l,iconWidth:s}),f={tag:`rect`,attributes:G(G({},Hd),{},{fill:`white`})},p=c.children?{children:c.children.map(Ud)}:{},m={tag:`g`,attributes:G({},d.inner),children:[Ud(G({tag:c.tag,attributes:G(G({},c.attributes),d.path)},p))]},h={tag:`g`,attributes:G({},d.outer),children:[m]},g=`mask-${a||dl()}`,_=`clip-${a||dl()}`,v={tag:`mask`,attributes:G(G({},Hd),{},{id:g,maskUnits:`userSpaceOnUse`,maskContentUnits:`userSpaceOnUse`}),children:[f,h]},y={tag:`defs`,children:[{tag:`clipPath`,attributes:{id:_},children:Wd(u)},v]};return t.push(y,{tag:`rect`,attributes:G({fill:`currentColor`,"clip-path":`url(#${_})`,mask:`url(#${g})`},Hd)}),{children:t,attributes:n}}}},{provides:function(e){var t=!1;Qo.matchMedia&&(t=Qo.matchMedia(`(prefers-reduced-motion: reduce)`).matches),e.missingIconAbstract=function(){var e=[],n={fill:`currentColor`},r={attributeType:`XML`,repeatCount:`indefinite`,dur:`2s`};e.push({tag:`path`,attributes:G(G({},n),{},{d:`M156.5,447.7l-12.6,29.5c-18.7-9.5-35.9-21.2-51.5-34.9l22.7-22.7C127.6,430.5,141.5,440,156.5,447.7z M40.6,272H8.5 c1.4,21.2,5.4,41.7,11.7,61.1L50,321.2C45.1,305.5,41.8,289,40.6,272z M40.6,240c1.4-18.8,5.2-37,11.1-54.1l-29.5-12.6 C14.7,194.3,10,216.7,8.5,240H40.6z M64.3,156.5c7.8-14.9,17.2-28.8,28.1-41.5L69.7,92.3c-13.7,15.6-25.5,32.8-34.9,51.5 L64.3,156.5z M397,419.6c-13.9,12-29.4,22.3-46.1,30.4l11.9,29.8c20.7-9.9,39.8-22.6,56.9-37.6L397,419.6z M115,92.4 c13.9-12,29.4-22.3,46.1-30.4l-11.9-29.8c-20.7,9.9-39.8,22.6-56.8,37.6L115,92.4z M447.7,355.5c-7.8,14.9-17.2,28.8-28.1,41.5 l22.7,22.7c13.7-15.6,25.5-32.9,34.9-51.5L447.7,355.5z M471.4,272c-1.4,18.8-5.2,37-11.1,54.1l29.5,12.6 c7.5-21.1,12.2-43.5,13.6-66.8H471.4z M321.2,462c-15.7,5-32.2,8.2-49.2,9.4v32.1c21.2-1.4,41.7-5.4,61.1-11.7L321.2,462z M240,471.4c-18.8-1.4-37-5.2-54.1-11.1l-12.6,29.5c21.1,7.5,43.5,12.2,66.8,13.6V471.4z M462,190.8c5,15.7,8.2,32.2,9.4,49.2h32.1 c-1.4-21.2-5.4-41.7-11.7-61.1L462,190.8z M92.4,397c-12-13.9-22.3-29.4-30.4-46.1l-29.8,11.9c9.9,20.7,22.6,39.8,37.6,56.9 L92.4,397z M272,40.6c18.8,1.4,36.9,5.2,54.1,11.1l12.6-29.5C317.7,14.7,295.3,10,272,8.5V40.6z M190.8,50 c15.7-5,32.2-8.2,49.2-9.4V8.5c-21.2,1.4-41.7,5.4-61.1,11.7L190.8,50z M442.3,92.3L419.6,115c12,13.9,22.3,29.4,30.5,46.1 l29.8-11.9C470,128.5,457.3,109.4,442.3,92.3z M397,92.4l22.7-22.7c-15.6-13.7-32.8-25.5-51.5-34.9l-12.6,29.5 C370.4,72.1,384.4,81.5,397,92.4z`})});var i=G(G({},r),{},{attributeName:`opacity`}),a={tag:`circle`,attributes:G(G({},n),{},{cx:`256`,cy:`364`,r:`28`}),children:[]};return t||a.children.push({tag:`animate`,attributes:G(G({},r),{},{attributeName:`r`,values:`28;14;28;28;14;28;`})},{tag:`animate`,attributes:G(G({},i),{},{values:`1;0;1;1;0;1;`})}),e.push(a),e.push({tag:`path`,attributes:G(G({},n),{},{opacity:`1`,d:`M263.7,312h-16c-6.6,0-12-5.4-12-12c0-71,77.4-63.9,77.4-107.8c0-20-17.8-40.2-57.4-40.2c-29.1,0-44.3,9.6-59.2,28.7 c-3.9,5-11.1,6-16.2,2.4l-13.1-9.2c-5.6-3.9-6.9-11.8-2.6-17.2c21.2-27.2,46.4-44.7,91.2-44.7c52.3,0,97.4,29.8,97.4,80.2 c0,67.6-77.4,63.5-77.4,107.8C275.7,306.6,270.3,312,263.7,312z`}),children:t?[]:[{tag:`animate`,attributes:G(G({},i),{},{values:`1;0;0;0;0;1;`})}]}),t||e.push({tag:`path`,attributes:G(G({},n),{},{opacity:`0`,d:`M232.5,134.5l7,168c0.3,6.4,5.6,11.5,12,11.5h9c6.4,0,11.7-5.1,12-11.5l7-168c0.3-6.8-5.2-12.5-12-12.5h-23 C237.7,122,232.2,127.7,232.5,134.5z`}),children:[{tag:`animate`,attributes:G(G({},i),{},{values:`0;0;1;1;0;0;`})}]}),{tag:`g`,attributes:{class:`missing`},children:e}}}},{hooks:function(){return{parseNodeAttributes:function(e,t){var n=t.getAttribute(`data-fa-symbol`);return e.symbol=n===null?!1:n===``||n,e}}}}],{mixoutsTo:Z}),Z.noAuto;var Gd=Z.config,Kd=Z.library;Z.dom;var qd=Z.parse;Z.findIconDefinition,Z.toHtml;var Jd=Z.icon;Z.layer;var Yd=Z.text;Z.counter;var Xd={prefix:`fas`,iconName:`microphone-slash`,icon:[576,512,[],`f131`,`M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9L424.7 358.8C458.9 324.2 480 276.6 480 224l0-40c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 40c0 39.3-15.7 74.9-41.3 100.9L356.8 291C373.6 273.7 384 250 384 224l0-128c0-53-43-96-96-96s-96 43-96 96l0 30.2-151-151zm298.3 434l-41.4-41.4c-3.3 .2-6.5 .3-9.8 .3-79.5 0-144-64.5-144-144l0-10.2-43.6-43.6c-2.8 3.9-4.4 8.7-4.4 13.8l0 40c0 97.9 73.3 178.7 168 190.5l0 49.5-48 0c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-48 0 0-49.5c9.3-1.2 18.4-3 27.3-5.4z`]},Zd={prefix:`fas`,iconName:`ear-deaf`,icon:[512,512,[`deaf`,`deafness`,`hard-of-hearing`],`f2a4`,`M502.6 54.6l-40 40c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l40-40c12.5-12.5 32.8-12.5 45.3 0s12.5 32.8 0 45.3zm-320 320l-128 128c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l128-128c12.5-12.5 32.8-12.5 45.3 0s12.5 32.8 0 45.3zM240 128c-57.6 0-105.1 43.6-111.3 99.5-1.9 17.6-17.8 30.2-35.3 28.3s-30.2-17.8-28.3-35.3c9.7-88 84.3-156.5 174.9-156.5 97.2 0 176 78.8 176 176 0 46-17.7 87.9-46.6 119.3-12 13-17.4 24.8-17.4 34.7l0 6.1c0 61.9-50.1 112-112 112-17.7 0-32-14.3-32-32s14.3-32 32-32c26.5 0 48-21.5 48-48l0-6.1c0-32.9 17.4-59.6 34.4-78 18.4-20 29.6-46.6 29.6-75.9 0-61.9-50.1-112-112-112zm0 80c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 13.3-10.7 24-24 24s-24-10.7-24-24c0-17.7-14.3-32-32-32z`]},Qd={prefix:`fas`,iconName:`ellipsis`,icon:[448,512,[`ellipsis-h`],`f141`,`M0 256a56 56 0 1 1 112 0 56 56 0 1 1 -112 0zm168 0a56 56 0 1 1 112 0 56 56 0 1 1 -112 0zm224-56a56 56 0 1 1 0 112 56 56 0 1 1 0-112z`]},$d={prefix:`fas`,iconName:`magnifying-glass`,icon:[512,512,[128269,`search`],`f002`,`M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z`]},ef={prefix:`fas`,iconName:`floppy-disk`,icon:[448,512,[128190,128426,`save`],`f0c7`,`M64 32C28.7 32 0 60.7 0 96L0 416c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-242.7c0-17-6.7-33.3-18.7-45.3L352 50.7C340 38.7 323.7 32 306.7 32L64 32zm32 96c0-17.7 14.3-32 32-32l160 0c17.7 0 32 14.3 32 32l0 64c0 17.7-14.3 32-32 32l-160 0c-17.7 0-32-14.3-32-32l0-64zM224 288a64 64 0 1 1 0 128 64 64 0 1 1 0-128z`]},tf={prefix:`fas`,iconName:`angle-left`,icon:[256,512,[8249],`f104`,`M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 214.6 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z`]},nf={prefix:`fas`,iconName:`heart`,icon:[512,512,[128153,128154,128155,128156,128420,129293,129294,129505,9829,10084,61578],`f004`,`M241 87.1l15 20.7 15-20.7C296 52.5 336.2 32 378.9 32 452.4 32 512 91.6 512 165.1l0 2.6c0 112.2-139.9 242.5-212.9 298.2-12.4 9.4-27.6 14.1-43.1 14.1s-30.8-4.6-43.1-14.1C139.9 410.2 0 279.9 0 167.7l0-2.6C0 91.6 59.6 32 133.1 32 175.8 32 216 52.5 241 87.1z`]},rf={prefix:`fas`,iconName:`infinity`,icon:[640,512,[8734,9854],`f534`,`M0 256c0-88.4 71.6-160 160-160 50.4 0 97.8 23.7 128 64l32 42.7 32-42.7c30.2-40.3 77.6-64 128-64 88.4 0 160 71.6 160 160S568.4 416 480 416c-50.4 0-97.8-23.7-128-64l-32-42.7-32 42.7c-30.2 40.3-77.6 64-128 64-88.4 0-160-71.6-160-160zm280 0l-43.2-57.6c-18.1-24.2-46.6-38.4-76.8-38.4-53 0-96 43-96 96s43 96 96 96c30.2 0 58.7-14.2 76.8-38.4L280 256zm80 0l43.2 57.6c18.1 24.2 46.6 38.4 76.8 38.4 53 0 96-43 96-96s-43-96-96-96c-30.2 0-58.7 14.2-76.8 38.4L360 256z`]},af={prefix:`fas`,iconName:`repeat`,icon:[512,512,[128257],`f363`,`M470.6 118.6c12.5-12.5 12.5-32.8 0-45.3l-64-64c-9.2-9.2-22.9-11.9-34.9-6.9S352 19.1 352 32l0 32-160 0C86 64 0 150 0 256 0 273.7 14.3 288 32 288s32-14.3 32-32c0-70.7 57.3-128 128-128l160 0 0 32c0 12.9 7.8 24.6 19.8 29.6s25.7 2.2 34.9-6.9l64-64zM41.4 393.4c-12.5 12.5-12.5 32.8 0 45.3l64 64c9.2 9.2 22.9 11.9 34.9 6.9S160 492.9 160 480l0-32 160 0c106 0 192-86 192-192 0-17.7-14.3-32-32-32s-32 14.3-32 32c0 70.7-57.3 128-128 128l-160 0 0-32c0-12.9-7.8-24.6-19.8-29.6s-25.7-2.2-34.9 6.9l-64 64z`]},of={prefix:`fas`,iconName:`file-import`,icon:[384,512,[`arrow-right-to-file`],`f56f`,`M64 0C28.7 0 0 28.7 0 64l0 240 182.1 0-31-31c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l72 72c9.4 9.4 9.4 24.6 0 33.9l-72 72c-9.4 9.4-24.6 9.4-33.9 0s-9.4-24.6 0-33.9l31-31-182.1 0 0 96c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-277.5c0-17-6.7-33.3-18.7-45.3L258.7 18.7C246.7 6.7 230.5 0 213.5 0L64 0zM325.5 176L232 176c-13.3 0-24-10.7-24-24L208 58.5 325.5 176z`]},sf={prefix:`fas`,iconName:`microphone`,icon:[384,512,[],`f130`,`M192 0C139 0 96 43 96 96l0 128c0 53 43 96 96 96s96-43 96-96l0-128c0-53-43-96-96-96zM48 184c0-13.3-10.7-24-24-24S0 170.7 0 184l0 40c0 97.9 73.3 178.7 168 190.5l0 49.5-48 0c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-48 0 0-49.5c94.7-11.8 168-92.6 168-190.5l0-40c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 40c0 79.5-64.5 144-144 144S48 303.5 48 224l0-40z`]},cf={prefix:`fas`,iconName:`sun`,icon:[576,512,[9728],`f185`,`M288-32c8.4 0 16.3 4.4 20.6 11.7L364.1 72.3 468.9 46c8.2-2 16.9 .4 22.8 6.3S500 67 498 75.1l-26.3 104.7 92.7 55.5c7.2 4.3 11.7 12.2 11.7 20.6s-4.4 16.3-11.7 20.6L471.7 332.1 498 436.8c2 8.2-.4 16.9-6.3 22.8S477 468 468.9 466l-104.7-26.3-55.5 92.7c-4.3 7.2-12.2 11.7-20.6 11.7s-16.3-4.4-20.6-11.7L211.9 439.7 107.2 466c-8.2 2-16.8-.4-22.8-6.3S76 445 78 436.8l26.2-104.7-92.6-55.5C4.4 272.2 0 264.4 0 256s4.4-16.3 11.7-20.6L104.3 179.9 78 75.1c-2-8.2 .3-16.8 6.3-22.8S99 44 107.2 46l104.7 26.2 55.5-92.6 1.8-2.6c4.5-5.7 11.4-9.1 18.8-9.1zm0 144a144 144 0 1 0 0 288 144 144 0 1 0 0-288zm0 240a96 96 0 1 1 0-192 96 96 0 1 1 0 192z`]},lf={prefix:`fas`,iconName:`angle-right`,icon:[256,512,[8250],`f105`,`M247.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L179.2 256 41.9 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160z`]},uf={prefix:`fas`,iconName:`thumbtack`,icon:[384,512,[128204,128392,`thumb-tack`],`f08d`,`M32 32C32 14.3 46.3 0 64 0L320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-29.5 0 10.3 134.1c37.1 21.2 65.8 56.4 78.2 99.7l3.8 13.4c2.8 9.7 .8 20-5.2 28.1S362 352 352 352L32 352c-10 0-19.5-4.7-25.5-12.7s-8-18.4-5.2-28.1L5 297.8c12.4-43.3 41-78.5 78.2-99.7L93.5 64 64 64C46.3 64 32 49.7 32 32zM160 400l64 0 0 112c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-112z`]},df={prefix:`fas`,iconName:`folder`,icon:[512,512,[128193,128447,61716,`folder-blank`],`f07b`,`M64 448l384 0c35.3 0 64-28.7 64-64l0-240c0-35.3-28.7-64-64-64L298.7 80c-6.9 0-13.7-2.2-19.2-6.4L241.1 44.8C230 36.5 216.5 32 202.7 32L64 32C28.7 32 0 60.7 0 96L0 384c0 35.3 28.7 64 64 64z`]},ff={prefix:`fas`,iconName:`backward-step`,icon:[384,512,[`step-backward`],`f048`,`M363 36.8c-12.9-7-28.7-6.3-41 1.8L64 208.1 64 64c0-17.7-14.3-32-32-32S0 46.3 0 64L0 448c0 17.7 14.3 32 32 32s32-14.3 32-32l0-144.1 258 169.6c12.3 8.1 28 8.8 41 1.8s21-20.5 21-35.2l0-368c0-14.7-8.1-28.2-21-35.2z`]},pf={prefix:`fas`,iconName:`arrow-turn-up`,icon:[384,512,[`level-up`],`f148`,`M32 448c-17.7 0-32 14.3-32 32s14.3 32 32 32l96 0c53 0 96-43 96-96l0-306.7 73.4 73.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-128-128c-12.5-12.5-32.8-12.5-45.3 0l-128 128c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 416c0 17.7-14.3 32-32 32l-96 0z`]},mf={prefix:`fas`,iconName:`gear`,icon:[512,512,[9881,`cog`],`f013`,`M195.1 9.5C198.1-5.3 211.2-16 226.4-16l59.8 0c15.2 0 28.3 10.7 31.3 25.5L332 79.5c14.1 6 27.3 13.7 39.3 22.8l67.8-22.5c14.4-4.8 30.2 1.2 37.8 14.4l29.9 51.8c7.6 13.2 4.9 29.8-6.5 39.9L447 233.3c.9 7.4 1.3 15 1.3 22.7s-.5 15.3-1.3 22.7l53.4 47.5c11.4 10.1 14 26.8 6.5 39.9l-29.9 51.8c-7.6 13.1-23.4 19.2-37.8 14.4l-67.8-22.5c-12.1 9.1-25.3 16.7-39.3 22.8l-14.4 69.9c-3.1 14.9-16.2 25.5-31.3 25.5l-59.8 0c-15.2 0-28.3-10.7-31.3-25.5l-14.4-69.9c-14.1-6-27.2-13.7-39.3-22.8L73.5 432.3c-14.4 4.8-30.2-1.2-37.8-14.4L5.8 366.1c-7.6-13.2-4.9-29.8 6.5-39.9l53.4-47.5c-.9-7.4-1.3-15-1.3-22.7s.5-15.3 1.3-22.7L12.3 185.8c-11.4-10.1-14-26.8-6.5-39.9L35.7 94.1c7.6-13.2 23.4-19.2 37.8-14.4l67.8 22.5c12.1-9.1 25.3-16.7 39.3-22.8L195.1 9.5zM256.3 336a80 80 0 1 0 -.6-160 80 80 0 1 0 .6 160z`]},hf={prefix:`fas`,iconName:`circle-question`,icon:[512,512,[62108,`question-circle`],`f059`,`M256 512a256 256 0 1 0 0-512 256 256 0 1 0 0 512zm0-336c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 47.2-36 67.2-56 74.5l0 3.8c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-8.1c0-20.5 14.8-35.2 30.1-40.2 6.4-2.1 13.2-5.5 18.2-10.3 4.3-4.2 7.7-10 7.7-19.6 0-17.7-14.3-32-32-32zM224 368a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z`]},gf={prefix:`fas`,iconName:`right-from-bracket`,icon:[512,512,[`sign-out-alt`],`f2f5`,`M505 273c9.4-9.4 9.4-24.6 0-33.9L361 95c-6.9-6.9-17.2-8.9-26.2-5.2S320 102.3 320 112l0 80-112 0c-26.5 0-48 21.5-48 48l0 32c0 26.5 21.5 48 48 48l112 0 0 80c0 9.7 5.8 18.5 14.8 22.2s19.3 1.7 26.2-5.2L505 273zM160 96c17.7 0 32-14.3 32-32s-14.3-32-32-32L96 32C43 32 0 75 0 128L0 384c0 53 43 96 96 96l64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0c-17.7 0-32-14.3-32-32l0-256c0-17.7 14.3-32 32-32l64 0z`]},_f={prefix:`fas`,iconName:`play`,icon:[448,512,[9654],`f04b`,`M91.2 36.9c-12.4-6.8-27.4-6.5-39.6 .7S32 57.9 32 72l0 368c0 14.1 7.5 27.2 19.6 34.4s27.2 7.5 39.6 .7l336-184c12.8-7 20.8-20.5 20.8-35.1s-8-28.1-20.8-35.1l-336-184z`]},vf={prefix:`fas`,iconName:`trash-can`,icon:[448,512,[61460,`trash-alt`],`f2ed`,`M136.7 5.9C141.1-7.2 153.3-16 167.1-16l113.9 0c13.8 0 26 8.8 30.4 21.9L320 32 416 32c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l96 0 8.7-26.1zM32 144l384 0 0 304c0 35.3-28.7 64-64 64L96 512c-35.3 0-64-28.7-64-64l0-304zm88 64c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24z`]},yf={prefix:`fas`,iconName:`check`,icon:[448,512,[10003,10004],`f00c`,`M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z`]},bf={prefix:`fas`,iconName:`sliders`,icon:[512,512,[`sliders-h`],`f1de`,`M32 64C14.3 64 0 78.3 0 96s14.3 32 32 32l86.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48L480 128c17.7 0 32-14.3 32-32s-14.3-32-32-32L265.3 64C253 35.7 224.8 16 192 16s-61 19.7-73.3 48L32 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l246.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48l54.7 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-54.7 0c-12.3-28.3-40.5-48-73.3-48s-61 19.7-73.3 48L32 224zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l54.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48L480 448c17.7 0 32-14.3 32-32s-14.3-32-32-32l-246.7 0c-12.3-28.3-40.5-48-73.3-48s-61 19.7-73.3 48L32 384z`]},xf={prefix:`fas`,iconName:`forward-step`,icon:[384,512,[`step-forward`],`f051`,`M21 36.8c12.9-7 28.7-6.3 41 1.8L320 208.1 320 64c0-17.7 14.3-32 32-32s32 14.3 32 32l0 384c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-144.1-258 169.6c-12.3 8.1-28 8.8-41 1.8S0 454.7 0 440L0 72C0 57.3 8.1 43.8 21 36.8z`]},Sf={prefix:`fas`,iconName:`server`,icon:[448,512,[],`f233`,`M64 32C28.7 32 0 60.7 0 96l0 64c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-64c0-35.3-28.7-64-64-64L64 32zm216 72a24 24 0 1 1 0 48 24 24 0 1 1 0-48zm56 24a24 24 0 1 1 48 0 24 24 0 1 1 -48 0zM64 288c-35.3 0-64 28.7-64 64l0 64c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-64c0-35.3-28.7-64-64-64L64 288zm216 72a24 24 0 1 1 0 48 24 24 0 1 1 0-48zm56 24a24 24 0 1 1 48 0 24 24 0 1 1 -48 0z`]},Cf={prefix:`fas`,iconName:`user`,icon:[448,512,[128100,62144,62470,`user-alt`,`user-large`],`f007`,`M224 248a120 120 0 1 0 0-240 120 120 0 1 0 0 240zm-29.7 56C95.8 304 16 383.8 16 482.3 16 498.7 29.3 512 45.7 512l356.6 0c16.4 0 29.7-13.3 29.7-29.7 0-98.5-79.8-178.3-178.3-178.3l-59.4 0z`]},wf={prefix:`fas`,iconName:`volume-xmark`,icon:[576,512,[`volume-mute`,`volume-times`],`f6a9`,`M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM367 175c-9.4 9.4-9.4 24.6 0 33.9l47 47-47 47c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l47-47 47 47c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-47-47 47-47c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-47 47-47-47c-9.4-9.4-24.6-9.4-33.9 0z`]},Tf={prefix:`fas`,iconName:`arrow-right`,icon:[512,512,[8594],`f061`,`M502.6 278.6c12.5-12.5 12.5-32.8 0-45.3l-160-160c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L402.7 224 32 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l370.7 0-105.4 105.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l160-160z`]},Ef={prefix:`fas`,iconName:`xmark`,icon:[384,512,[128473,10005,10006,10060,215,`close`,`multiply`,`remove`,`times`],`f00d`,`M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z`]},Df={prefix:`fas`,iconName:`file-lines`,icon:[384,512,[128441,128462,61686,`file-alt`,`file-text`],`f15c`,`M0 64C0 28.7 28.7 0 64 0L213.5 0c17 0 33.3 6.7 45.3 18.7L365.3 125.3c12 12 18.7 28.3 18.7 45.3L384 448c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 64zm208-5.5l0 93.5c0 13.3 10.7 24 24 24L325.5 176 208 58.5zM120 256c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z`]},Of={prefix:`fas`,iconName:`moon`,icon:[512,512,[127769,9214],`f186`,`M256 0C114.6 0 0 114.6 0 256S114.6 512 256 512c68.8 0 131.3-27.2 177.3-71.4 7.3-7 9.4-17.9 5.3-27.1s-13.7-14.9-23.8-14.1c-4.9 .4-9.8 .6-14.8 .6-101.6 0-184-82.4-184-184 0-72.1 41.5-134.6 102.1-164.8 9.1-4.5 14.3-14.3 13.1-24.4S322.6 8.5 312.7 6.3C294.4 2.2 275.4 0 256 0z`]},kf={prefix:`fas`,iconName:`pen`,icon:[512,512,[128394],`f304`,`M352.9 21.2L308 66.1 445.9 204 490.8 159.1C504.4 145.6 512 127.2 512 108s-7.6-37.6-21.2-51.1L455.1 21.2C441.6 7.6 423.2 0 404 0s-37.6 7.6-51.1 21.2zM274.1 100L58.9 315.1c-10.7 10.7-18.5 24.1-22.6 38.7L.9 481.6c-2.3 8.3 0 17.3 6.2 23.4s15.1 8.5 23.4 6.2l127.8-35.5c14.6-4.1 27.9-11.8 38.7-22.6L412 237.9 274.1 100z`]},Af={prefix:`fas`,iconName:`rotate-right`,icon:[512,512,[`redo-alt`,`rotate-forward`],`f2f9`,`M488 192l-144 0c-9.7 0-18.5-5.8-22.2-14.8s-1.7-19.3 5.2-26.2l46.7-46.7c-75.3-58.6-184.3-53.3-253.5 15.9-75 75-75 196.5 0 271.5s196.5 75 271.5 0c8.2-8.2 15.5-16.9 21.9-26.1 10.1-14.5 30.1-18 44.6-7.9s18 30.1 7.9 44.6c-8.5 12.2-18.2 23.8-29.1 34.7-100 100-262.1 100-362 0S-25 175 75 75c94.3-94.3 243.7-99.6 344.3-16.2L471 7c6.9-6.9 17.2-8.9 26.2-5.2S512 14.3 512 24l0 144c0 13.3-10.7 24-24 24z`]},jf={prefix:`fas`,iconName:`microphone-lines`,icon:[384,512,[127897,`microphone-alt`],`f3c9`,`M96 96c0-53 43-96 96-96 50.3 0 91.6 38.7 95.7 88L232 88c-13.3 0-24 10.7-24 24s10.7 24 24 24l56 0 0 48-56 0c-13.3 0-24 10.7-24 24s10.7 24 24 24l55.7 0c-4.1 49.3-45.3 88-95.7 88-53 0-96-43-96-96L96 96zM24 160c13.3 0 24 10.7 24 24l0 40c0 79.5 64.5 144 144 144s144-64.5 144-144l0-40c0-13.3 10.7-24 24-24s24 10.7 24 24l0 40c0 97.9-73.3 178.7-168 190.5l0 49.5 48 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-144 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l48 0 0-49.5C73.3 402.7 0 321.9 0 224l0-40c0-13.3 10.7-24 24-24z`]},Mf={prefix:`fas`,iconName:`volume-low`,icon:[448,512,[128264,`volume-down`],`f027`,`M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM380.6 181.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z`]},Nf={prefix:`fas`,iconName:`chart-simple`,icon:[512,512,[],`e473`,`M192 80c0-26.5 21.5-48 48-48l32 0c26.5 0 48 21.5 48 48l0 352c0 26.5-21.5 48-48 48l-32 0c-26.5 0-48-21.5-48-48l0-352zM0 272c0-26.5 21.5-48 48-48l32 0c26.5 0 48 21.5 48 48l0 160c0 26.5-21.5 48-48 48l-32 0c-26.5 0-48-21.5-48-48L0 272zM432 96l32 0c26.5 0 48 21.5 48 48l0 288c0 26.5-21.5 48-48 48l-32 0c-26.5 0-48-21.5-48-48l0-288c0-26.5 21.5-48 48-48z`]},Pf={prefix:`fas`,iconName:`angle-down`,icon:[384,512,[8964],`f107`,`M169.4 374.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 306.7 54.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z`]},Ff={prefix:`fas`,iconName:`triangle-exclamation`,icon:[512,512,[9888,`exclamation-triangle`,`warning`],`f071`,`M256 0c14.7 0 28.2 8.1 35.2 21l216 400c6.7 12.4 6.4 27.4-.8 39.5S486.1 480 472 480L40 480c-14.1 0-27.2-7.4-34.4-19.5s-7.5-27.1-.8-39.5l216-400c7-12.9 20.5-21 35.2-21zm0 352a32 32 0 1 0 0 64 32 32 0 1 0 0-64zm0-192c-18.2 0-32.7 15.5-31.4 33.7l7.4 104c.9 12.5 11.4 22.3 23.9 22.3 12.6 0 23-9.7 23.9-22.3l7.4-104c1.3-18.2-13.1-33.7-31.4-33.7z`]},If={prefix:`fas`,iconName:`lock`,icon:[384,512,[128274],`f023`,`M128 96l0 64 128 0 0-64c0-35.3-28.7-64-64-64s-64 28.7-64 64zM64 160l0-64C64 25.3 121.3-32 192-32S320 25.3 320 96l0 64c35.3 0 64 28.7 64 64l0 224c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 224c0-35.3 28.7-64 64-64z`]},Lf={prefix:`fas`,iconName:`volume-high`,icon:[640,512,[128266,`volume-up`],`f028`,`M533.6 32.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C557.5 113.8 592 180.8 592 256s-34.5 142.2-88.7 186.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C598.5 426.7 640 346.2 640 256S598.5 85.2 533.6 32.5zM473.1 107c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C475.3 170.7 496 210.9 496 256s-20.7 85.3-53.2 111.8c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5c43.2-35.2 70.9-88.9 70.9-149s-27.7-113.8-70.9-149zm-60.5 74.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C393.1 227.6 400 241 400 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C434.1 312.9 448 286.1 448 256s-13.9-56.9-35.4-74.5zM80 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L128 160 80 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48z`]},Rf={prefix:`fas`,iconName:`download`,icon:[448,512,[],`f019`,`M256 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 210.7-41.4-41.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l96 96c12.5 12.5 32.8 12.5 45.3 0l96-96c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 242.7 256 32zM64 320c-35.3 0-64 28.7-64 64l0 32c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-32c0-35.3-28.7-64-64-64l-46.9 0-56.6 56.6c-31.2 31.2-81.9 31.2-113.1 0L110.9 320 64 320zm304 56a24 24 0 1 1 0 48 24 24 0 1 1 0-48z`]},zf={prefix:`fas`,iconName:`globe`,icon:[512,512,[127760],`f0ac`,`M351.9 280l-190.9 0c2.9 64.5 17.2 123.9 37.5 167.4 11.4 24.5 23.7 41.8 35.1 52.4 11.2 10.5 18.9 12.2 22.9 12.2s11.7-1.7 22.9-12.2c11.4-10.6 23.7-28 35.1-52.4 20.3-43.5 34.6-102.9 37.5-167.4zM160.9 232l190.9 0C349 167.5 334.7 108.1 314.4 64.6 303 40.2 290.7 22.8 279.3 12.2 268.1 1.7 260.4 0 256.4 0s-11.7 1.7-22.9 12.2c-11.4 10.6-23.7 28-35.1 52.4-20.3 43.5-34.6 102.9-37.5 167.4zm-48 0C116.4 146.4 138.5 66.9 170.8 14.7 78.7 47.3 10.9 131.2 1.5 232l111.4 0zM1.5 280c9.4 100.8 77.2 184.7 169.3 217.3-32.3-52.2-54.4-131.7-57.9-217.3L1.5 280zm398.4 0c-3.5 85.6-25.6 165.1-57.9 217.3 92.1-32.7 159.9-116.5 169.3-217.3l-111.4 0zm111.4-48C501.9 131.2 434.1 47.3 342 14.7 374.3 66.9 396.4 146.4 399.9 232l111.4 0z`]},Bf={prefix:`fas`,iconName:`music`,icon:[512,512,[127925],`f001`,`M468 7c7.6 6.1 12 15.3 12 25l0 304c0 44.2-43 80-96 80s-96-35.8-96-80 43-80 96-80c11.2 0 22 1.6 32 4.6l0-116.7-224 49.8 0 206.3c0 44.2-43 80-96 80s-96-35.8-96-80 43-80 96-80c11.2 0 22 1.6 32 4.6L128 96c0-15 10.4-28 25.1-31.2l288-64c9.5-2.1 19.4 .2 27 6.3z`]},Vf={prefix:`fas`,iconName:`shuffle`,icon:[512,512,[128256,`random`],`f074`,`M403.8 34.4c12-5 25.7-2.2 34.9 6.9l64 64c6 6 9.4 14.1 9.4 22.6s-3.4 16.6-9.4 22.6l-64 64c-9.2 9.2-22.9 11.9-34.9 6.9S384 204.9 384 192l0-32-32 0c-10.1 0-19.6 4.7-25.6 12.8l-32.4 43.2-40-53.3 21.2-28.3C293.3 110.2 321.8 96 352 96l32 0 0-32c0-12.9 7.8-24.6 19.8-29.6zM154 296l40 53.3-21.2 28.3C154.7 401.8 126.2 416 96 416l-64 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l64 0c10.1 0 19.6-4.7 25.6-12.8L154 296zM438.6 470.6c-9.2 9.2-22.9 11.9-34.9 6.9S384 460.9 384 448l0-32-32 0c-30.2 0-58.7-14.2-76.8-38.4L121.6 172.8c-6-8.1-15.5-12.8-25.6-12.8l-64 0c-17.7 0-32-14.3-32-32S14.3 96 32 96l64 0c30.2 0 58.7 14.2 76.8 38.4L326.4 339.2c6 8.1 15.5 12.8 25.6 12.8l32 0 0-32c0-12.9 7.8-24.6 19.8-29.6s25.7-2.2 34.9 6.9l64 64c6 6 9.4 14.1 9.4 22.6s-3.4 16.6-9.4 22.6l-64 64z`]},Hf={prefix:`fas`,iconName:`plus`,icon:[448,512,[10133,61543,`add`],`2b`,`M256 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 160-160 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l160 0 0 160c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160 160 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-160 0 0-160z`]},Uf={prefix:`fas`,iconName:`copy`,icon:[448,512,[],`f0c5`,`M192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-200.6c0-17.4-7.1-34.1-19.7-46.2L370.6 17.8C358.7 6.4 342.8 0 326.3 0L192 0zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-16-64 0 0 16-192 0 0-256 16 0 0-64-16 0z`]},Wf={prefix:`fas`,iconName:`tag`,icon:[512,512,[127991],`f02b`,`M32.5 96l0 149.5c0 17 6.7 33.3 18.7 45.3l192 192c25 25 65.5 25 90.5 0L483.2 333.3c25-25 25-65.5 0-90.5l-192-192C279.2 38.7 263 32 246 32L96.5 32c-35.3 0-64 28.7-64 64zm112 16a32 32 0 1 1 0 64 32 32 0 1 1 0-64z`]},Gf={prefix:`fas`,iconName:`compact-disc`,icon:[512,512,[128191,128192,128440],`f51f`,`M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm256 32a32 32 0 1 1 0-64 32 32 0 1 1 0 64zm-96-32a96 96 0 1 0 192 0 96 96 0 1 0 -192 0zm-56-16c0-32.4 16.3-66.6 42.8-93.2S207.6 104 240 104c13.3 0 24-10.7 24-24s-10.7-24-24-24c-47.9 0-93.7 23.5-127.1 56.9S56 192.1 56 240c0 13.3 10.7 24 24 24s24-10.7 24-24z`]},Kf={prefix:`fas`,iconName:`arrow-up-right-from-square`,icon:[512,512,[`external-link`],`f08e`,`M320 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l82.7 0-201.4 201.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L448 109.3 448 192c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160c0-17.7-14.3-32-32-32L320 0zM80 96C35.8 96 0 131.8 0 176L0 432c0 44.2 35.8 80 80 80l256 0c44.2 0 80-35.8 80-80l0-80c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 80c0 8.8-7.2 16-16 16L80 448c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l80 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L80 96z`]},qf={prefix:`fas`,iconName:`angle-up`,icon:[384,512,[8963],`f106`,`M169.4 137.4c12.5-12.5 32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L192 205.3 54.6 342.6c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l160-160z`]},Jf={prefix:`fas`,iconName:`pause`,icon:[384,512,[9208],`f04c`,`M48 32C21.5 32 0 53.5 0 80L0 432c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48L48 32zm224 0c-26.5 0-48 21.5-48 48l0 352c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48l-64 0z`]},Yf={prefix:`fas`,iconName:`bars`,icon:[448,512,[`navicon`],`f0c9`,`M0 96C0 78.3 14.3 64 32 64l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 128C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32L32 448c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z`]},Xf={prefix:`fas`,iconName:`hashtag`,icon:[512,512,[62098],`23`,`M214.7 .7c17.3 3.7 28.3 20.7 24.6 38l-19.1 89.3 126.5 0 22-102.7C372.4 8 389.4-3 406.7 .7s28.3 20.7 24.6 38L412.2 128 480 128c17.7 0 32 14.3 32 32s-14.3 32-32 32l-81.6 0-27.4 128 67.8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-81.6 0-22 102.7c-3.7 17.3-20.7 28.3-38 24.6s-28.3-20.7-24.6-38l19.1-89.3-126.5 0-22 102.7c-3.7 17.3-20.7 28.3-38 24.6s-28.3-20.7-24.6-38L99.8 384 32 384c-17.7 0-32-14.3-32-32s14.3-32 32-32l81.6 0 27.4-128-67.8 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l81.6 0 22-102.7C180.4 8 197.4-3 214.7 .7zM206.4 192l-27.4 128 126.5 0 27.4-128-126.5 0z`]},Zf={prefix:`fas`,iconName:`list-ul`,icon:[512,512,[`list-dots`],`f0ca`,`M48 144a48 48 0 1 0 0-96 48 48 0 1 0 0 96zM192 64c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L192 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zM48 464a48 48 0 1 0 0-96 48 48 0 1 0 0 96zM96 256a48 48 0 1 0 -96 0 48 48 0 1 0 96 0z`]},Qf={prefix:`far`,iconName:`heart`,icon:[512,512,[128153,128154,128155,128156,128420,129293,129294,129505,9829,10084,61578],`f004`,`M378.9 80c-27.3 0-53 13.1-69 35.2l-34.4 47.6c-4.5 6.2-11.7 9.9-19.4 9.9s-14.9-3.7-19.4-9.9l-34.4-47.6c-16-22.1-41.7-35.2-69-35.2-47 0-85.1 38.1-85.1 85.1 0 49.9 32 98.4 68.1 142.3 41.1 50 91.4 94 125.9 120.3 3.2 2.4 7.9 4.2 14 4.2s10.8-1.8 14-4.2c34.5-26.3 84.8-70.4 125.9-120.3 36.2-43.9 68.1-92.4 68.1-142.3 0-47-38.1-85.1-85.1-85.1zM271 87.1c25-34.6 65.2-55.1 107.9-55.1 73.5 0 133.1 59.6 133.1 133.1 0 68.6-42.9 128.9-79.1 172.8-44.1 53.6-97.3 100.1-133.8 127.9-12.3 9.4-27.5 14.1-43.1 14.1s-30.8-4.7-43.1-14.1C176.4 438 123.2 391.5 79.1 338 42.9 294.1 0 233.7 0 165.1 0 91.6 59.6 32 133.1 32 175.8 32 216 52.5 241 87.1l15 20.7 15-20.7z`]};function $f(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function ep(e){if(Array.isArray(e))return $f(e)}function Q(e,t,n){return(t=cp(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function tp(e){if(typeof Symbol<`u`&&e[Symbol.iterator]!=null||e[`@@iterator`]!=null)return Array.from(e)}function np(){throw TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function rp(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function $(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?rp(Object(n),!0).forEach(function(t){Q(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):rp(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function ip(e,t){if(e==null)return{};var n,r,i=ap(e,t);if(Object.getOwnPropertySymbols){var a=Object.getOwnPropertySymbols(e);for(r=0;r<a.length;r++)n=a[r],t.indexOf(n)===-1&&{}.propertyIsEnumerable.call(e,n)&&(i[n]=e[n])}return i}function ap(e,t){if(e==null)return{};var n={};for(var r in e)if({}.hasOwnProperty.call(e,r)){if(t.indexOf(r)!==-1)continue;n[r]=e[r]}return n}function op(e){return ep(e)||tp(e)||up(e)||np()}function sp(e,t){if(typeof e!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t||`default`);if(typeof r!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function cp(e){var t=sp(e,`string`);return typeof t==`symbol`?t:t+``}function lp(e){"@babel/helpers - typeof";return lp=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},lp(e)}function up(e,t){if(e){if(typeof e==`string`)return $f(e,t);var n={}.toString.call(e).slice(8,-1);return n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`?Array.from(e):n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?$f(e,t):void 0}}function dp(e,t){return Array.isArray(t)&&t.length>0||!Array.isArray(t)&&t?Q({},e,t):{}}function fp(e){var t={"fa-spin":e.spin,"fa-pulse":e.pulse,"fa-fw":e.fixedWidth,"fa-border":e.border,"fa-li":e.listItem,"fa-inverse":e.inverse,"fa-flip":e.flip===!0,"fa-flip-horizontal":e.flip===`horizontal`||e.flip===`both`,"fa-flip-vertical":e.flip===`vertical`||e.flip===`both`},n=(Q(Q(Q(Q(Q(Q(Q(Q(Q(Q(t,`fa-${e.size}`,e.size!==null),`fa-rotate-${e.rotation}`,e.rotation!==null),`fa-rotate-by`,e.rotateBy),`fa-pull-${e.pull}`,e.pull!==null),`fa-swap-opacity`,e.swapOpacity),`fa-bounce`,e.bounce),`fa-shake`,e.shake),`fa-beat`,e.beat),`fa-fade`,e.fade),`fa-beat-fade`,e.beatFade),Q(Q(Q(Q(Q(Q(Q(Q(Q(Q(t,`fa-flash`,e.flash),`fa-spin-pulse`,e.spinPulse),`fa-spin-reverse`,e.spinReverse),`fa-width-auto`,e.widthAuto),`fa-canvas-square`,e.canvasSquare),`fa-canvas-roomy`,e.canvasRoomy),`fa-flip-360`,e.flip360),`fa-buzz`,e.buzz),`fa-float`,e.float),`fa-jello`,e.jello),Q(Q(Q(Q(Q(t,`fa-spin-snap`,e.spinSnap),`fa-spin-snap-4`,e.spinSnap4),`fa-spin-snap-8`,e.spinSnap8),`fa-swing`,e.swing),`fa-wag`,e.wag));return Object.keys(n).map(function(e){return n[e]?e:null}).filter(function(e){return e})}var pp=typeof globalThis<`u`?globalThis:typeof window<`u`?window:typeof global<`u`?global:typeof self<`u`?self:{},mp={exports:{}};(function(e){(function(t){var n=function(e,t,r){if(!l(t)||d(t)||f(t)||p(t)||c(t))return t;var i,a=0,o=0;if(u(t))for(i=[],o=t.length;a<o;a++)i.push(n(e,t[a],r));else for(var s in i={},t)Object.prototype.hasOwnProperty.call(t,s)&&(i[e(s,r)]=n(e,t[s],r));return i},r=function(e,t){t||={};var n=t.separator||`_`,r=t.split||/(?=[A-Z])/;return e.split(r).join(n)},i=function(e){return m(e)?e:(e=e.replace(/[\-_\s]+(.)?/g,function(e,t){return t?t.toUpperCase():``}),e.substr(0,1).toLowerCase()+e.substr(1))},a=function(e){var t=i(e);return t.substr(0,1).toUpperCase()+t.substr(1)},o=function(e,t){return r(e,t).toLowerCase()},s=Object.prototype.toString,c=function(e){return typeof e==`function`},l=function(e){return e===Object(e)},u=function(e){return s.call(e)==`[object Array]`},d=function(e){return s.call(e)==`[object Date]`},f=function(e){return s.call(e)==`[object RegExp]`},p=function(e){return s.call(e)==`[object Boolean]`},m=function(e){return e-=0,e===e},h=function(e,t){var n=t&&`process`in t?t.process:t;return typeof n==`function`?function(t,r){return n(t,e,r)}:e},g={camelize:i,decamelize:o,pascalize:a,depascalize:o,camelizeKeys:function(e,t){return n(h(i,t),e)},decamelizeKeys:function(e,t){return n(h(o,t),e,t)},pascalizeKeys:function(e,t){return n(h(a,t),e)},depascalizeKeys:function(){return this.decamelizeKeys.apply(this,arguments)}};e.exports?e.exports=g:t.humps=g})(pp)})(mp);var hp=mp.exports,gp=[`gradientFill`],_p=[`class`,`style`],vp=[`type`,`stops`,`id`];function yp(e){return e.split(`;`).map(function(e){return e.trim()}).filter(function(e){return e}).reduce(function(e,t){var n=t.indexOf(`:`),r=hp.camelize(t.slice(0,n));return e[r]=t.slice(n+1).trim(),e},{})}function bp(e){return e.split(/\s+/).reduce(function(e,t){return e[t]=!0,e},{})}function xp(e,t){return s(`stop`,$({key:`${t}-${e.offset}`,offset:e.offset,"stop-color":e.color},e.opacity!==void 0&&{"stop-opacity":e.opacity}))}function Sp(e){if(typeof e==`string`)return e;var t=(e.children||[]).map(Sp);return e.tag===`path`&&e.attributes&&`fill`in e.attributes?$($({},e),{},{attributes:$($({},e.attributes),{},{fill:void 0}),children:t}):$($({},e),{},{children:t})}function Cp(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=arguments.length>2&&arguments[2]!==void 0?arguments[2]:{};if(typeof e==`string`)return e;var r=t.gradientFill,i=r===void 0?null:r,a=ip(t,gp),o=i||`fill`in n?Sp(e):e,c=(o.children||[]).map(function(e){return Cp(e,{},{})}),l=Object.keys(o.attributes||{}).reduce(function(e,t){var n=o.attributes[t];switch(t){case`class`:e.class=bp(n);break;case`style`:e.style=yp(n);break;default:e.attrs[t]=n}return e},{attrs:{},class:{},style:{}});n.class;var u=n.style,d=u===void 0?{}:u,f=ip(n,_p);if(i&&i.id&&(i.type===`linear`||i.type===`radial`)){var p=i.type,m=i.stops,h=m===void 0?[]:m,g=i.id,_=ip(i,vp),v=s(p===`linear`?`linearGradient`:`radialGradient`,$($({},_),{},{id:g}),h.map(xp));return s(o.tag,$($($($({},a),{},{class:l.class,style:$($({},l.style),d)},l.attrs),f),{},{fill:`url(#${g})`}),[v].concat(op(c)))}return s(e.tag,$($($({},a),{},{class:l.class,style:$($({},l.style),d)},l.attrs),f),c)}var wp=!1;try{wp=!0}catch{}function Tp(){if(!wp&&console&&typeof console.error==`function`){var e;(e=console).error.apply(e,arguments)}}function Ep(e){if(e&&lp(e)===`object`&&e.prefix&&e.iconName&&e.icon)return e;if(qd.icon)return qd.icon(e);if(e===null)return null;if(lp(e)===`object`&&e.prefix&&e.iconName)return e;if(Array.isArray(e)&&e.length===2)return{prefix:e[0],iconName:e[1]};if(typeof e==`string`)return{prefix:`fas`,iconName:e}}var Dp=E({name:`FontAwesomeIcon`,props:{border:{type:Boolean,default:!1},fixedWidth:{type:Boolean,default:!1},flip:{type:[Boolean,String],default:!1,validator:function(e){return[!0,!1,`horizontal`,`vertical`,`both`].indexOf(e)>-1}},icon:{type:[Object,Array,String],required:!0},mask:{type:[Object,Array,String],default:null},maskId:{type:String,default:null},listItem:{type:Boolean,default:!1},pull:{type:String,default:null,validator:function(e){return[`right`,`left`].indexOf(e)>-1}},pulse:{type:Boolean,default:!1},rotation:{type:[String,Number],default:null,validator:function(e){return[90,180,270].indexOf(Number.parseInt(e,10))>-1}},rotateBy:{type:Boolean,default:!1},swapOpacity:{type:Boolean,default:!1},size:{type:String,default:null,validator:function(e){return[`2xs`,`xs`,`sm`,`lg`,`xl`,`2xl`,`1x`,`2x`,`3x`,`4x`,`5x`,`6x`,`7x`,`8x`,`9x`,`10x`].indexOf(e)>-1}},spin:{type:Boolean,default:!1},transform:{type:[String,Object],default:null},symbol:{type:[Boolean,String],default:!1},title:{type:String,default:null},titleId:{type:String,default:null},inverse:{type:Boolean,default:!1},bounce:{type:Boolean,default:!1},shake:{type:Boolean,default:!1},beat:{type:Boolean,default:!1},fade:{type:Boolean,default:!1},beatFade:{type:Boolean,default:!1},flash:{type:Boolean,default:!1},spinPulse:{type:Boolean,default:!1},spinReverse:{type:Boolean,default:!1},widthAuto:{type:Boolean,default:!1},canvasSquare:{type:Boolean,default:!1},canvasRoomy:{type:Boolean,default:!1},gradientFill:{type:Object,default:null,validator:function(e){return typeof e.id!=`string`||!e.id?(console.warn(`FontAwesomeIcon: gradientFill.id must be a non-empty string`),!1):e.type!==`linear`&&e.type!==`radial`?(console.warn(`FontAwesomeIcon: gradientFill.type must be "linear" or "radial"`),!1):!0}},flip360:{type:Boolean,default:!1},buzz:{type:Boolean,default:!1},float:{type:Boolean,default:!1},jello:{type:Boolean,default:!1},spinSnap:{type:Boolean,default:!1},spinSnap4:{type:Boolean,default:!1},spinSnap8:{type:Boolean,default:!1},swing:{type:Boolean,default:!1},wag:{type:Boolean,default:!1}},setup:function(e,t){var n=t.attrs,r=m(function(){return Ep(e.icon)}),i=m(function(){return dp(`classes`,fp(e))}),a=m(function(){return dp(`transform`,typeof e.transform==`string`?qd.transform(e.transform):e.transform)}),o=m(function(){return dp(`mask`,Ep(e.mask))}),s=m(function(){var t=$($($($({},i.value),a.value),o.value),{},{symbol:e.symbol,maskId:e.maskId});return t.title=e.title,t.titleId=e.titleId,Jd(r.value,t)});L(s,function(e){if(!e)return Tp(`Could not find one or more icon(s)`,r.value,o.value)},{immediate:!0}),e.gradientFill&&e.symbol&&Tp(`gradientFill is not supported when symbol is true and will be ignored`);var c=m(function(){return s.value?Cp(s.value.abstract[0],{gradientFill:e.symbol?null:e.gradientFill},n):null});return function(){return c.value}}});E({name:`FontAwesomeLayers`,props:{fixedWidth:{type:Boolean,default:!1}},setup:function(e,t){var n=t.slots,r=Gd.familyPrefix,i=m(function(){return[`${r}-layers`].concat(op(e.fixedWidth?[`${r}-fw`]:[]))});return function(){return s(`div`,{class:i.value},n.default?n.default():[])}}}),E({name:`FontAwesomeLayersText`,props:{value:{type:[String,Number],default:``},transform:{type:[String,Object],default:null},counter:{type:Boolean,default:!1},position:{type:String,default:null,validator:function(e){return[`bottom-left`,`bottom-right`,`top-left`,`top-right`].indexOf(e)>-1}}},setup:function(e,t){var n=t.attrs,r=Gd.familyPrefix,i=m(function(){return dp(`classes`,[].concat(op(e.counter?[`${r}-layers-counter`]:[]),op(e.position?[`${r}-layers-${e.position}`]:[])))}),a=m(function(){return dp(`transform`,typeof e.transform==`string`?qd.transform(e.transform):e.transform)}),o=m(function(){var t=Yd(e.value.toString(),$($({},a.value),i.value)).abstract;return e.counter&&(t[0].attributes.class=t[0].attributes.class.replace(`fa-layers-text`,``)),t[0]}),s=m(function(){return Cp(o.value,{},n)});return function(){return s.value}}}),Gd.autoAddCss=!1,Kd.add(Pf,tf,lf,qf,Tf,pf,Kf,ff,Yf,Nf,yf,hf,Gf,Uf,Rf,Zd,Qd,of,Df,ef,df,xf,mf,zf,Xf,nf,rf,Zf,If,$d,sf,jf,Xd,Of,Bf,Jf,kf,_f,Hf,af,gf,Af,Sf,Vf,bf,cf,Wf,uf,vf,Ff,Cf,Lf,Mf,wf,Ef,Qf),ke&&document.documentElement.classList.add(`embedded`),Rn();var Op=C({render:()=>[s(mo),s(Do)]});Op.component(`Icon`,Dp),Op.config.errorHandler=(e,t,n)=>{console.error(e);let r=e instanceof Error?e:Error(String(e));fe(`${r.name}: ${r.message} (vue: ${n})`,r.stack)},window.addEventListener(`error`,e=>{e.error instanceof Error?fe(`${e.error.name}: ${e.error.message}`,e.error.stack):e.message&&fe(e.message,`${e.filename}:${e.lineno}`)}),window.addEventListener(`unhandledrejection`,e=>{let t=e.reason;fe(`Unhandled rejection: ${t instanceof Error?`${t.name}: ${t.message}`:String(t)}`,t instanceof Error?t.stack:void 0)});var kp=2500;Promise.race([ue,new Promise(e=>setTimeout(e,kp))]).then(()=>{Op.mount(`#app`),requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add(`theme-ready`)))});export{ma as a,Kn as c,On as d,xn as f,Fe as g,V as h,ga as i,H as l,bt as m,Ua as n,ra as o,ln as p,Da as r,si as s,xo as t,Vn as u};