const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./SearchPage-DRzJY3-H.js","./i18n-wzlAfScW.js","./SongRow-DftZrcWx.js","./SearchPage-9kE1nlwU.css","./LibraryPage-CzMH31AB.js","./LibraryPage-DHRQCPph.css","./PlaylistsPage-BGIobu_D.js","./usePolling-E-4nPKoB.js","./PlaylistsPage-tDzm7ROL.css","./StatsPage-CNAOCCDa.js","./StatsPage-DdNr6Udr.css","./CachePage-BZm_ibQu.js","./CachePage-BVbxI6Ei.css","./LogsPage-taJQ6bs6.js","./LogsPage-i15LBqH2.css","./SettingsPage-DMg6TtPK.js","./SettingsPage-BDLtbQ6e.css"])))=>i.map(i=>d[i]);
import{$ as e,$t as t,Bt as n,Ct as r,Et as i,Ft as a,Gt as o,H as s,Ht as c,I as l,It as u,Jt as d,K as f,L as p,Lt as m,M as h,Mt as g,Nt as _,Pt as v,Q as y,Qt as b,Rt as x,S,St as C,Tt as w,U as T,Ut as E,Vt as D,Wt as O,Xt as k,Yt as A,Z as j,Zt as M,_ as N,_n as P,a as ee,an as te,at as F,bn as I,bt as ne,cn as re,d as ie,f as ae,fn as oe,gn as se,gt as ce,h as le,hn as L,i as ue,in as de,k as fe,kt as pe,ln as me,m as he,mn as ge,n as _e,nn as ve,on as R,p as ye,pt as be,r as xe,s as z,sn as Se,tn as Ce,u as we,un as Te,v as Ee,vn as B,vt as De,wt as V,xn as H,xt as Oe,yn as ke,yt as Ae,z as je}from"./i18n-wzlAfScW.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var Me=P(null);function Ne(e,t,n){let r=e.currentTarget;Me.value={anchor:r,content:t,label:n??(r.getAttribute(`aria-label`)||r.textContent?.trim()||``),byKey:e.detail===0}}var Pe=[`placeholder`,`aria-label`],Fe={type:`submit`,class:`btn btn-main`},Ie=[`aria-label`],Le=[`role`,`aria-checked`,`onClick`],Re={key:2},ze=w(E({__name:`AppMenu`,setup(e){let n=L(null),r=L([]),i=v(()=>Array.isArray(r.value)?r.value:[]),o=v(()=>Array.isArray(r.value)?null:r.value),s=L(``),c=L(``),l=null,f=null,p=CSS.supports(`position-area`,`block-end`)&&CSS.supports(`anchor-name`,`--menu`),h=()=>[...n.value?.querySelectorAll(`.mi, input`)??[]],y=()=>!!n.value?.matches(`:popover-open`);R(Me,async e=>{if(!e||!n.value)return;Me.value=null;let t=f===e.anchor;f=null,!t&&(C(),l=e.anchor,r.value=e.content,c.value=e.label,await b(),e.byKey&&h()[0]?.focus())});async function b(){s.value=``,await d(),n.value&&l?.isConnected&&(l.setAttribute(`aria-expanded`,`true`),p&&l.style.setProperty(`anchor-name`,`--menu`),y()||n.value.showPopover(),S())}function S(){let e=n.value;if(p||!e||!l)return;let t=l.getBoundingClientRect(),r=e.offsetWidth,i=e.offsetHeight+8,a=innerHeight-t.bottom;e.style.left=`${Math.max(8,Math.min(t.right-r,innerWidth-r-8))}px`,e.style.top=`${i<=a||t.top<a?t.bottom:Math.max(0,t.top-i)}px`}function C(){l?.setAttribute(`aria-expanded`,`false`),l?.style.removeProperty(`anchor-name`)}function w(){let e=l;y()&&n.value.hidePopover(),d(()=>{let t=document.activeElement;e?.isConnected&&(!t||t===document.body)&&e.focus({preventScroll:!0})})}async function T(e){let t=await e.run();if(!t)return w();r.value=t,await b(),h()[0]?.focus()}async function E(){let e=s.value.trim(),t=o.value;e&&t&&(w(),await t.submit(e))}function D(e){f=y()&&l?.contains(e.target)?l:null}function O(e){if(f=null,!y())return;let t=document.activeElement,r=h();if(e.key===`ArrowDown`&&t===l){e.preventDefault(),r[0]?.focus();return}if(!t||!n.value.contains(t)||o.value)return;if(e.key===`Tab`){n.value.hidePopover();return}let i=r.indexOf(t),a=r.length,s={ArrowDown:(i+1)%a,ArrowUp:(i-1+a)%a,Home:0,End:a-1}[e.key];s!==void 0&&(e.preventDefault(),r[s].focus())}return k(()=>{document.addEventListener(`pointerdown`,D,!0),document.addEventListener(`keydown`,O)}),A(()=>{document.removeEventListener(`pointerdown`,D,!0),document.removeEventListener(`keydown`,O)}),(e,r)=>{let l=Ce(`Icon`);return M(),x(`div`,{ref_key:`el`,ref:n,popover:`auto`,class:`menu`,onToggle:r[1]||=e=>{e.newState===`closed`&&C()}},[o.value?(M(),x(`form`,{key:0,class:`menu-form`,onSubmit:g(E,[`prevent`])},[me(a(`input`,{"onUpdate:modelValue":r[0]||=e=>s.value=e,class:`inp`,maxlength:`60`,autocomplete:`off`,placeholder:o.value.label,"aria-label":o.value.label},null,8,Pe),[[pe,s.value]]),a(`button`,Fe,H(o.value.submitLabel),1)],32)):(M(),x(`div`,{key:1,role:`menu`,"aria-label":c.value},[(M(!0),x(_,null,t(i.value,(e,t)=>(M(),x(`button`,{key:t,type:`button`,class:ke([`mi`,{danger:e.danger}]),role:e.checked===void 0?`menuitem`:`menuitemradio`,"aria-checked":e.checked,tabindex:`-1`,onClick:t=>T(e)},[e.checked===void 0?e.icon?(M(),u(l,{key:1,icon:e.icon},null,8,[`icon`])):m(``,!0):(M(),u(l,{key:0,icon:`check`,style:I({visibility:e.checked?`visible`:`hidden`})},null,8,[`style`])),a(`span`,null,H(e.label),1),e.note?(M(),x(`small`,Re,H(e.note),1)):m(``,!0)],10,Le))),128))],8,Ie))],544)}}}),[[`__scopeId`,`data-v-249c8bdd`]]),Be=3e3,Ve=P(null),U=P([]),He=P([]),Ue=L(null),We=ge({playhead:0}),Ge=!1,Ke=0,qe=L(0),Je=`none`;function Ye(e){e.queue&&(U.value=e.queue.items,He.value=e.queue.history,Je=e.queue_tag),Ve.value=e,Ke=performance.now(),qe.value=Ke,We.playhead=ot(e.playhead),Ue.value=null}var Xe=e=>!!e&&e!==V.value,Ze=0,Qe=0,$e=0;async function et(e){let t=V.value,n=++Ze;$e++;try{let r=await e(Je);return!Xe(t)&&n>Qe&&(Qe=n,Ye(r)),r}catch(e){throw Je=`none`,e}finally{$e--,!$e&&Qe!==Ze&&(tt??Promise.resolve()).then(nt)}}var tt=null;function nt(){return tt??=(async()=>{let e=V.value,t=Ze;try{let n=await s(rt()?`none`:Je);!Xe(e)&&!$e&&t===Ze&&(Qe=Ze,Ye(n))}catch(t){Xe(e)||(Ue.value=t instanceof Error?t.message:String(t))}finally{tt=null}})()}function rt(){return U.value.some(e=>e.download)}R(V,(e,t)=>{t&&(Ve.value=null,U.value=[],He.value=[],Je=`none`,Ue.value=null,We.playhead=0,tt=null,Ge&&nt())});var it=.25,at=0;function ot(e){return Math.floor(e/it)*it}function st(){let e=Ve.value;return!!e&&e.play&&!e.empty&&!e.prep}function ct(){at=0;let e=Ve.value;if(!e||!st())return;let t=(performance.now()-Ke)/1e3,n=e.current?.duration||0,r=e.playhead+t,i=ot(n>0?Math.min(r,n):r);i!==We.playhead&&(We.playhead=i),at=requestAnimationFrame(ct)}function lt(){!at&&st()&&(at=requestAnimationFrame(ct))}R(()=>st(),lt);function ut(){let e=Ve.value;if(e?.prep||e?.current?.download)return 1e3;let t=st()&&e?.current?.duration?(e.current.duration-e.playhead)*1e3-(performance.now()-Ke):1/0;return Math.min(Be,Math.max(400,t+250))}var dt;async function ft(){clearTimeout(dt),await nt(),clearTimeout(dt),document.visibilityState!==`hidden`&&(dt=setTimeout(ft,ut()))}function pt(){document.visibilityState===`hidden`?clearTimeout(dt):ft()}function mt(){Ge||(Ge=!0,document.addEventListener(`visibilitychange`,pt),ft())}async function ht(e){try{return await et(t=>j(e,t)),!0}catch(e){return Ue.value=e instanceof Error?e.message:String(e),!1}}async function gt(t){try{return await et(n=>e(t,n)),!0}catch{return!1}}function _t(e,t){let n=U.value.slice();return n.splice(t,0,...n.splice(e,1)),U.value=n,Je=`none`,gt({action:`move`,index:e,to:t})}function W(){return mt(),{status:Ve,queue:U,history:He,error:Ue,clock:We,progress:v(()=>{let e=Ve.value?.current?.duration||0;return e?Math.min(1,We.playhead/e):0}),syncedAt:qe,refresh:nt,run:et,control:ht,editQueue:gt}}function vt(e){(!Number.isFinite(e)||e<0)&&(e=0);let t=Math.floor(e),n=Math.floor(t/3600),r=Math.floor(t%3600/60),i=t%60,a=n>0?String(r).padStart(2,`0`):String(r),o=String(i).padStart(2,`0`);return n>0?`${n}:${a}:${o}`:`${a}:${o}`}var yt=L(null),bt=L(null),xt=L(0),St,Ct=!1;function wt(){let{status:e,clock:t,control:n}=W();Ct||(Ct=!0,Te(!0).run(()=>{R(()=>e.value?.prep,e=>{e||(xt.value=0)}),R(()=>e.value?.current?.uid,()=>{yt.value=null,xt.value=0})}));let r=v(()=>e.value?.current?.duration||0),i=v(()=>r.value>0),a=v(()=>yt.value??(bt.value===null?t.playhead:bt.value*r.value)),o=v(()=>bt.value!==null&&yt.value===null?bt.value:r.value?Math.min(1,Math.max(0,a.value/r.value)):0);function s(e){return Math.min(Math.max(0,r.value-1),Math.max(0,e))}async function c(e){clearTimeout(St),xt.value=performance.now(),t.playhead=e,await n({action:`seek`,position:e}),yt.value=null}function l(e){yt.value=e,clearTimeout(St),St=setTimeout(()=>{yt.value!==null&&c(yt.value)},400)}return{dragAt:yt,duration:r,canSeek:i,shownPlayhead:a,shownProgress:o,clampSeek:s,seek:c,scheduleSeek:l,showPrep:v(()=>!e.value?.current||!e.value.prep?!1:!xt.value||performance.now()-xt.value>4e3)}}var Tt=[`aria-label`],Et={key:0,class:`hint`},Dt={key:1,class:`nudge`},Ot={key:0,class:`hint`},kt=[`title`,`aria-label`],At=[`title`,`aria-label`],jt=[`title`,`aria-label`],Mt={key:0,class:`lead`},Nt={key:0,class:`hint unaligned`},Pt=[`tabindex`],Ft=[`data-line`],It={key:0},Lt={key:1,"aria-hidden":`true`},Rt={key:2},zt={key:1,class:`plain`},Bt=null,Vt=w(E({__name:`LyricsPage`,props:{current:{}},emits:[`close`],setup(e,{emit:n}){let r=e,i=n,{clock:o}=W(),{dragAt:s,canSeek:c,seek:f}=wt(),p=L(null),h=L(``);R(()=>[r.current.id,r.current.lyrics],async([e,t])=>{if(h.value!==e&&(p.value=null,h.value=``),!(t!==`found`&&t!==`instrumental`||h.value===e)){Bt?.id===e&&(p.value=Bt.data,h.value=e);try{let t=await l(e);if(r.current.id!==e)return;p.value=t,h.value=e,Bt={id:e,data:t}}catch{}}},{immediate:!0});let g=v(()=>p.value?.lines??[]),b=L(0);R(()=>p.value?.offset,e=>{b.value=e??0},{immediate:!0});let S=v(()=>g.value.length>0&&(!!p.value?.aligned||b.value!==(p.value?.offset??0))),C=v(()=>c.value&&S.value),w=v(()=>{if(!S.value)return-1;let e=(s.value??o.playhead)-b.value+.2,t=g.value,n=0,r=t.length-1,i=-1;for(;n<=r;){let a=n+r>>1;t[a][0]<=e?(i=a,n=a+1):r=a-1}return i}),T=L(null),E=-1/0;function O(){E=performance.now()}let j=matchMedia(`(prefers-reduced-motion: reduce)`);function N(e){let t=T.value?.querySelector(`[data-line="${w.value}"]`);T.value&&t&&T.value.scrollTo({top:t.offsetTop-T.value.clientHeight*.42+t.clientHeight/2,behavior:e&&!j.matches?`smooth`:`auto`})}R(w,()=>{performance.now()-E<4e3||T.value?.querySelector(`:focus-visible`)||d(()=>N(!0))}),R(p,()=>d(()=>N(!1))),k(()=>N(!1));function P(e){C.value&&f(Math.max(0,e+b.value))}let ee=v(()=>Math.max(0,w.value));function te(e,t){let n=g.value.length-1,r={ArrowDown:Math.min(n,t+1),ArrowUp:Math.max(0,t-1),Home:0,End:n}[e.key];r!==void 0&&(e.preventDefault(),T.value?.querySelector(`[data-line="${r}"] > button`)?.focus())}let F;function I(e){b.value=Math.round(e*10)/10,clearTimeout(F);let t=r.current.id,n=b.value;F=setTimeout(async()=>{try{let e=await y(t,n);Bt={id:t,data:e},r.current.id===t&&(p.value=e)}catch{}},600)}A(()=>clearTimeout(F));let ne=v(()=>z(`lyrics.offset`,{s:`${b.value>0?`+`:``}${b.value.toFixed(1)}`})),ie=v(()=>{let e=p.value?.source;return e===`netease`?z(`lyrics.netease`):e===`lrclib`?`LRCLIB`:e||``}),ae=v(()=>{switch(r.current.lyrics){case`waiting`:return z(`lyrics.waiting`);case`pending`:return z(`lyrics.pending`);case`none`:return z(`lyrics.none`);case`instrumental`:return z(`lyrics.instrumental`);default:return p.value?``:z(`lyrics.pending`)}});return(e,n)=>{let r=Ce(`Icon`);return M(),x(`section`,{class:`lyr`,"aria-label":B(z)(`lyrics.title`)},[a(`header`,null,[a(`h1`,null,H(B(z)(`lyrics.title`)),1),ie.value?(M(),x(`span`,Et,H(B(z)(`lyrics.source`,{source:ie.value})),1)):m(``,!0),g.value.length?(M(),x(`div`,Dt,[b.value?(M(),x(`span`,Ot,H(ne.value),1)):m(``,!0),a(`button`,{type:`button`,class:`btn`,title:B(z)(`lyrics.earlier`),"aria-label":B(z)(`common.itemAction`,{action:`−0.5s`,title:B(z)(`lyrics.earlier`)}),onClick:n[0]||=e=>I(b.value-.5)},`−0.5s`,8,kt),a(`button`,{type:`button`,class:`btn`,title:B(z)(`lyrics.later`),"aria-label":B(z)(`common.itemAction`,{action:`+0.5s`,title:B(z)(`lyrics.later`)}),onClick:n[1]||=e=>I(b.value+.5)},`+0.5s`,8,At),b.value?(M(),x(`button`,{key:1,type:`button`,class:`btn`,onClick:n[2]||=e=>I(0)},H(B(z)(`lyrics.reset`)),1)):m(``,!0)])):m(``,!0),a(`button`,{type:`button`,class:`row-ic`,title:B(z)(`lyrics.close`),"aria-label":B(z)(`lyrics.close`),onClick:n[3]||=e=>i(`close`)},[D(r,{icon:`xmark`})],8,jt)]),ae.value?(M(),x(`p`,Mt,H(ae.value),1)):p.value?(M(),x(_,{key:1},[g.value.length&&!S.value?(M(),x(`p`,Nt,H(B(z)(`lyrics.unaligned`)),1)):m(``,!0),a(`div`,{ref_key:`box`,ref:T,class:ke([`box`,{follow:S.value}]),tabindex:C.value?void 0:0,onWheelPassive:O,onTouchmovePassive:O,onKeydown:O},[g.value.length?(M(!0),x(_,{key:0},t(g.value,(e,t)=>(M(),x(`p`,{key:t,"data-line":t,class:ke({on:t===w.value})},[(M(),u(ve(C.value?`button`:`span`),{type:C.value?`button`:void 0,tabindex:C.value?t===ee.value?0:-1:void 0,onClick:t=>P(e[0]),onKeydown:e=>te(e,t)},{default:re(()=>[e[1]?(M(),x(`span`,It,H(e[1]),1)):(M(),x(`span`,Lt,`♪`)),e[2]?(M(),x(`small`,Rt,H(e[2]),1)):m(``,!0)]),_:2},1064,[`type`,`tabindex`,`onClick`,`onKeydown`]))],10,Ft))),128)):(M(),x(`p`,zt,H(p.value.plain),1))],42,Pt)],64)):m(``,!0)],8,Tt)}}}),[[`__scopeId`,`data-v-88b7f5d4`]]);function Ht(e){return/^https?:\/\//.test(e.title)?z(`np.loadingTitle`):e.track||e.title||z(`common.untitled`)}function Ut(e){return e.artist&&e.artist!==`??`?e.artist:we(e.type)}var Wt=(e,t)=>z(`lib.firstBy`,{name:e,date:_e(t)});function Gt(){let{status:e}=W(),t=v(()=>e.value?.current??null);return{current:t,title:v(()=>t.value?Ht(t.value):z(`queue.empty`)),artist:v(()=>t.value?Ut(t.value):``)}}var Kt=null;function qt(e){let{clock:t}=W(),n=L(null),r=L(``);R(()=>[e.value?.id??``,e.value?.lyrics],async([t,i])=>{if(r.value!==t&&(n.value=null,r.value=``),t&&i===`found`&&r.value!==t){Kt?.id===t&&(n.value=Kt.data,r.value=t);try{let i=await l(t);if(e.value?.id!==t)return;n.value=i,r.value=t,Kt={id:t,data:i}}catch{}}},{immediate:!0});let i=v(()=>n.value?.offset??0),a=v(()=>{let e=n.value,t=e?.lines??[];return t.length&&(e?.aligned||i.value!==0)?t:[]});return{lines:a,active:v(()=>{let e=a.value;if(!e.length)return-1;let n=t.playhead-i.value+.2,r=0,o=e.length-1,s=-1;for(;r<=o;){let t=r+o>>1;e[t][0]<=n?(s=t,r=t+1):o=t-1}return s})}}var Jt=new Set,Yt=0,Xt=!1;function Zt(){Xt||(Xt=!0,Te(!0).run(()=>{let{shownProgress:e}=wt();Se(()=>{Yt=e.value;for(let e of Jt)e.style.setProperty(`--p`,String(Yt))},{flush:`post`})}))}function Qt(e,t){t===!1?Jt.delete(e)&&e.style.removeProperty(`--p`):(Zt(),Jt.add(e),e.style.setProperty(`--p`,String(Yt)))}var $t={mounted:(e,{value:t})=>Qt(e,t),updated:(e,{value:t,oldValue:n})=>{t!==n&&Qt(e,t)},beforeUnmount:e=>{Jt.delete(e)}},en=300,tn=new Map;function nn(e,t){let n=tn.get(e);if(n)return tn.delete(e),tn.set(e,n),n;let r=Ee(e,t?{priority:t}:{}).then(async e=>e.ok?URL.createObjectURL(await e.blob()):null).catch(()=>null);for(tn.set(e,r),r.then(t=>{t===null&&tn.get(e)===r&&tn.delete(e)});tn.size>en;){let[e,t]=tn.entries().next().value;tn.delete(e),t.then(e=>{e&&URL.revokeObjectURL(e)})}return r}var rn=[`src`],an=E({__name:`AuthImg`,props:{src:{}},setup(e){let t=e,n=de(),r=L(null),i=L(Ae?void 0:ne(t.src)||void 0),a=!Ae||n.loading!==`lazy`,o=null,s=``;async function c(){let e=ne(t.src);if(!Ae||!e||e.startsWith(`data:`)||e.startsWith(`blob:`)){i.value=e||void 0;return}if(!a)return;s=e;let r=n.fetchpriority,o=await nn(e,r===`high`||r===`low`?r:void 0);s===e&&(i.value=o??`data:,`)}return R(()=>t.src,()=>{c()}),k(()=>{!a&&r.value&&`IntersectionObserver`in window?(o=new IntersectionObserver(e=>{e.some(e=>e.isIntersecting)&&(a=!0,o?.disconnect(),o=null,c())},{rootMargin:`200px`}),o.observe(r.value)):a=!0,c()}),A(()=>o?.disconnect()),(e,t)=>(M(),x(`img`,{ref_key:`el`,ref:r,src:i.value},null,8,rn))}}),on={key:0,class:`cv`},sn={key:1,class:`cv cv-none`,"aria-hidden":`true`},cn=E({__name:`CoverArt`,props:{title:{},item:{default:null},src:{default:``},large:{type:Boolean,default:!1},lazy:{type:Boolean,default:!1}},setup(e){let t=e,n=v(()=>t.src||(t.item?.has_thumbnail?ce(t.item.id,{small:!0,version:t.item.artwork||void 0}):``)),r=v(()=>t.large&&t.item?.has_thumbnail?ce(t.item.id,{version:t.item.artwork||`pending`}):``),i=L(!1);R(n,()=>{i.value=!1});let o=L(``);return(t,s)=>n.value&&!i.value?(M(),x(`span`,on,[D(an,{src:n.value,alt:``,loading:e.lazy?`lazy`:void 0,decoding:`async`,onError:s[0]||=e=>i.value=!0},null,8,[`src`,`loading`]),r.value?(M(),u(an,{key:0,src:r.value,alt:``,fetchpriority:`high`,style:I({opacity:+(o.value===r.value)}),onLoad:s[1]||=e=>o.value=r.value},null,8,[`src`,`style`])):m(``,!0)])):(M(),x(`span`,sn,[a(`b`,null,H(e.title),1)]))}}),ln={class:`mini-b`},un={class:`mini-t`},dn={key:0,class:`mini-s`},fn={key:1,class:`mini-l`},pn={key:2,class:`mini-p`},mn=E({__name:`MiniPlayer`,setup(e){let{current:t,title:n,artist:r}=Gt(),{lines:i,active:o}=qt(t),s=v(()=>i.value[Math.max(0,o.value)]?.[1]||(i.value.length?`♪`:``));return(e,i)=>(M(),x(`div`,{key:B(t)?.uid,class:ke([`mini`,{sings:s.value}])},[B(t)?(M(),u(cn,{key:0,item:B(t),title:B(n),large:``},null,8,[`item`,`title`])):m(``,!0),a(`div`,ln,[a(`p`,un,H(B(n)),1),B(t)?(M(),x(`p`,dn,H(B(r)),1)):m(``,!0),s.value?(M(),x(`p`,fn,H(s.value),1)):m(``,!0),B(t)?.duration?me((M(),x(`div`,pn,null,512)),[[B($t)]]):m(``,!0)])],2))}}),hn=L(null),gn=L([]),_n=!1;async function vn(){try{hn.value=await p()}catch{}}async function yn(){if(!hn.value?.can_have_playlists)gn.value=[];else try{gn.value=await je()}catch{}}function bn(){return _n||(_n=!0,vn().then(yn)),{me:hn,playlists:gn,reloadMe:vn,reloadPlaylists:yn}}var xn=L(new Set),Sn=L(null),Cn=L(new Set),wn=!1;async function Tn(){try{let e=await fe();xn.value=new Set(e.item_ids),Sn.value=e.playlist_id}catch{}}async function En(e,t){if(Cn.value.has(e))return!0;let n=!xn.value.has(e);Cn.value=new Set(Cn.value).add(e);let r=new Set(xn.value);n?r.add(e):r.delete(e),xn.value=r;try{let e=await be(t,n);return xn.value=new Set(e.item_ids),Sn.value=e.playlist_id,bn().reloadPlaylists(),!0}catch{return await Tn(),!1}finally{let t=new Set(Cn.value);t.delete(e),Cn.value=t}}function Dn(){if(!wn){wn=!0;let{me:e,reloadMe:t}=bn();(e.value?Promise.resolve():t()).then(()=>{e.value?.can_have_playlists&&Tn()})}return{favoriteIds:xn,favoritesPlaylistId:Sn,favoriteBusy:Cn,reloadFavorites:Tn,toggleFavorite:En}}var On={polite:250,assertive:50},kn=1500,An=7e3,jn={},Mn={polite:``,assertive:``},Nn={},Pn={},Fn={polite:{text:``,at:0},assertive:{text:``,at:0}};function In(e){let t=document.createElement(`div`);return t.className=`visually-hidden`,e===`polite`?t.setAttribute(`role`,`status`):t.setAttribute(`aria-live`,`assertive`),t.setAttribute(`aria-atomic`,`true`),t.dataset.announcer=e,document.body.append(t),t}function Ln(){if(typeof document<`u`&&document.body)for(let e of[`polite`,`assertive`])jn[e]?.isConnected||(jn[e]=In(e))}function Rn(){try{return document.querySelector(`dialog:modal`)}catch{return document.querySelector(`dialog[open]`)}}function zn(e){let t=Mn[e];if(Mn[e]=``,!t)return;let n=Rn();if(n){Mn[e]=t,n.addEventListener(`close`,()=>setTimeout(()=>zn(e),100),{once:!0});return}let r=Date.now();if(Fn[e].text===t&&r-Fn[e].at<kn)return;Fn[e]={text:t,at:r};let i=document;if(typeof i.ariaNotify==`function`)try{i.ariaNotify(t,{priority:e===`assertive`?`high`:`normal`});return}catch{}Ln();let a=jn[e];a&&(a.textContent=``,clearTimeout(Pn[e]),setTimeout(()=>{a.textContent=t,Pn[e]=setTimeout(()=>{a.textContent=``},An)},50))}function Bn(e,t={}){let n=e.trim();if(!n||typeof document>`u`)return;let r=t.assertive?`assertive`:`polite`;Mn[r]=n,clearTimeout(Nn[r]),Nn[r]=setTimeout(()=>zn(r),On[r])}var Vn=2600,Hn=L(``),Un=L(!1),Wn;function Gn(e,t={}){Hn.value=e,Un.value=!0,Bn(e,{assertive:t.error}),clearTimeout(Wn),Wn=setTimeout(()=>{Un.value=!1},t.error?Vn*2:Vn)}function Kn(){let{me:e,playlists:t,reloadPlaylists:n}=bn(),{favoriteIds:r,toggleFavorite:i,reloadFavorites:a}=Dn();async function o(e,t){let n=!r.value.has(e);await i(e,t)?Gn(z(n?`fav.added`:`fav.removed`)):Gn(z(`fav.failed`),{error:!0})}async function s(e,t,r){try{let i=await N(e,r);Gn(z(i.added?`atp.added`:`atp.already`,{name:t})),i.added&&a(),n()}catch{Gn(z(`atp.failed`),{error:!0})}}async function c(e,t){let n;try{n=(await S(e)).id}catch{Gn(z(`atp.createFailed`),{error:!0});return}await s(n,e,t)}function l(e){return[...t.value.map(t=>{let n=t.favorites?z(`fav.name`):t.name;return{label:n,icon:t.favorites?`heart`:`list-ul`,note:String(t.count),run:()=>{s(t.id,n,e)}}}),{label:z(`atp.new`),icon:`plus`,run:()=>({label:z(`atp.name`),submitLabel:z(`atp.add`),submit:t=>c(t,e)})}]}function u(t,n=z(`atp.header`)){return e.value?.can_have_playlists?[{label:n,icon:`list-ul`,run:()=>l(t)}]:[]}function d(t,n,i=n){if(!e.value?.can_have_playlists)return[];let a=r.value.has(t);return[{label:z(a?`fav.remove`:`fav.add`),icon:a?`heart`:[`far`,`heart`],run:()=>{o(t,n)}},...u(i)]}return{me:e,favoriteIds:r,songItems:d,addItem:u,toggleFav:o}}var qn=v(()=>{let e=U.value.map((e,t)=>({item:e,index:t})),t=Ve.value?.current?.uid,n=Math.max(0,e.findIndex(e=>e.item.uid===t));return[...e.slice(n),...e.slice(0,n)]}),Jn=()=>Gn(z(`common.failed`),{error:!0});async function Yn(e,t){let n=U.value.findIndex(t=>t.uid===e);if(n<0)return;let r=Ht(U.value[n]);if(!await gt({action:t,index:n}))return Jn();t===`remove`&&Gn(z(`queue.removed`,{title:r}))}async function Xn(e,t,n){let r=U.value.findIndex(t=>t.uid===e),i=U.value.findIndex(e=>e.uid===t);if(r<0||i<0||r===i)return;let a=i-+(r<i)+ +(n===`after`);if(a===r)return;let o=Ht(U.value[r]);if(!await _t(r,a))return Jn();Gn(z(`queue.moved`,{title:o,n:qn.value.findIndex(t=>t.item.uid===e)+1}))}async function Zn(e,t){let n=qn.value,r=n.findIndex(t=>t.item.uid===e),i=n[r+t];if(r<1||!i||r+t<1)return;let a=Xn(e,i.item.uid,t<0?`before`:`after`);await d(),document.querySelector(`.slot[data-uid="${CSS.escape(e)}"]`)?.scrollIntoView({block:`nearest`}),await a}async function Qn(e){await gt({action:`remove_group`,group:e.key})?Gn(z(`queue.removed`,{title:e.name||z(`common.untitled`)})):Jn()}function $n(){let{songItems:e,addItem:t}=Kn();function n(t){let n=qn.value,r=n.findIndex(e=>e.item.uid===t),i=n[r];if(!i)return[];let a=[];r>0&&a.push({label:z(`common.playNow`),icon:`play`,run:()=>{Yn(t,`play`)}}),r>1&&a.push({label:z(`common.playNext`),icon:`arrow-turn-up`,run:()=>{Yn(t,`top`)}},{label:z(`queue.moveUp`),icon:`angle-up`,run:()=>{Zn(t,-1)}}),r>0&&r<n.length-1&&a.push({label:z(`queue.moveDown`),icon:`angle-down`,run:()=>{Zn(t,1)}});let o=i.item.id;return a.push(...e(o,{source:`library`,item_id:o},r?{source:`queue`,index:i.index}:{source:`current`}),{label:z(`common.remove`),icon:`xmark`,danger:!0,run:()=>{Yn(t,`remove`)}}),a}return{openEntryMenu:(e,t)=>Ne(e,n(t)),openCurrentMenu:e=>Ne(e,n(Ve.value?.current?.uid??``)),openGroupMenu:(e,t,n)=>Ne(e,[{label:z(`queue.groupPlay`),icon:`play`,run:()=>{Yn(n,`play`)}},{label:z(`queue.groupRemove`),icon:`xmark`,danger:!0,run:()=>{Qn(t)}}]),openQueueMenu:e=>Ne(e,[...t({source:`all_queue`},z(`queue.save`)),{label:z(`queue.clear`),icon:`trash-can`,danger:!0,run:async()=>{await gt({action:`clear`})||Jn()}}])}}var er=matchMedia(`(prefers-reduced-motion: reduce)`),tr=matchMedia(`(max-width: 719px)`),nr=matchMedia(`(max-height: 300px)`),rr=new Set,ir=null;function ar(e){ir=e}var or=()=>[...rr].some(e=>e.kind!==`turn`);function sr(e){rr.delete(e)&&(e.clean?.(),ir?.toggleAttribute(`data-flying`,or()))}function cr(e,t,n,r,i){let a=t.animate(n,{fill:`backwards`,...r}),o={a,kind:e,clean:i};return rr.add(o),e!==`turn`&&ir?.toggleAttribute(`data-flying`,!0),a.onfinish=()=>sr(o),a}function lr(e){for(let t of[...rr])e&&t.kind!==e||(t.a.onfinish=null,t.a.cancel(),sr(t))}var ur=7,dr=e=>1-(1+e)*Math.exp(-e),fr=`linear(${Array.from({length:41},(e,t)=>(dr(t/40*ur)/dr(ur)).toFixed(4)).join(`,`)})`,pr=720,mr=480,hr=400,gr={duration:200,easing:`cubic-bezier(.2, .8, .2, 1)`},_r=[`cv`,`t`,`s`,`who`],vr={cv:`:scope > .cv:not([data-ghost])`,t:`.ttl > h2`,s:`.ttl .meta > span:first-child`,who:`.ttl .who`},yr={cv:`.cv`,t:`.slot-t`,s:`.slot-s`,who:`.who`};function br(e){if(!e?.offsetWidth)return null;let t=e.getBoundingClientRect(),n=getComputedStyle(e);return{e,x:t.left,y:t.top,w:e.offsetWidth,h:e.offsetHeight,k:t.width/e.offsetWidth,wide:t.width,size:parseFloat(n.fontSize),color:n.color}}function xr(e){let t={at:new Map,heads:new Map},n=e.querySelector(`main`)?.getBoundingClientRect();if(!n)return t;for(let r of e.querySelectorAll(`.slot[data-uid]`)){let e=r.getBoundingClientRect(),i=e.height>0,a={li:r,y:e.top,h:e.height,ink:``,parts:{},near:i&&e.bottom>n.top-200&&e.top<n.bottom+200,seen:i&&e.bottom>n.top+10&&e.top<n.bottom-10};if(a.near){a.ink=getComputedStyle(r).color;for(let e of _r)a.parts[e]=br(r.querySelector(yr[e]))}t.at.set(r.dataset.uid,a),r.dataset.head&&t.heads.set(r.dataset.head,{...a,parts:{cv:a.parts.cv}})}return t}var Sr=e=>e.querySelector(`:scope > .side`),Cr=e=>e.querySelector(`.slot.end`);function wr(e,t,n){let r=Sr(e),i=r?.getBoundingClientRect(),a={};if(r)for(let e of _r)a[e]=br(r.querySelector(vr[e]));return{uid:t,order:n,parts:a,pos:Number(r?.style.getPropertyValue(`--p`))||0,rows:xr(e),side:r&&i?{e:r,x:i.left,y:i.top,w:i.width,h:i.height}:null,mini:e.querySelector(`:scope > .mini`),end:Cr(e)?.getBoundingClientRect().top??null,onNow:e.classList.contains(`on-now`),moving:or()}}var Tr=(e,t,n=1)=>`translate(${e}px, ${t}px) scale(${n})`,Er={x:0,y:0,k:1},G=(e,t,n={},r)=>cr(`song`,e,t,{duration:pr,easing:fr,...n},r);function Dr(e,t,n,r,i=`backwards`,a){let o={duration:r?mr:pr,fill:i},s={duration:r?pr:mr,fill:i,composite:`add`};G(e,[{transform:`translateX(${t.x}px)`},{transform:`translateX(${n.x}px)`}],o,r?void 0:a),G(e,[{transform:`translateY(${t.y}px) scale(${t.k})`},{transform:`translateY(${n.y}px) scale(${n.k})`}],s,r?a:void 0)}function Or(e){e.getAnimations().forEach(e=>e.cancel()),e.dataset.ghost=``,e.inert=!0,e.setAttribute(`aria-hidden`,`true`)}function kr(e,t,n){let{e:r}=e;return Or(r),r.style.cssText=`position:fixed;margin:0;left:${e.x}px;top:${e.y}px;width:${e.w+1}px;height:${e.h}px;max-height:none;transform-origin:0 0;color:${e.color};font-size:${e.size}px;pointer-events:none`,n?t.prepend(r):t.append(r),()=>r.remove()}function Ar(e,t,n,r){let i=xr(e),a=e.querySelector(`.sched`);if(!a)return i;let o=n!==t.uid,s=Cr(e),c=e=>t.rows.at.get(e)??t.rows.heads.get(e)??t.rows.at.get(`g${e}`),l=(e,t)=>{Math.abs(t)>.5&&cr(`row`,e,[{transform:Tr(0,t)},{transform:`none`}],r?gr:{duration:pr,easing:fr})};if(s&&t.end!==null&&l(s,t.end-s.getBoundingClientRect().top),r){for(let[e,t]of i.at){let r=c(e);e===n?cr(`row`,t.li,[{zIndex:1},{zIndex:1}],gr):r?.h&&t.near&&l(t.li,r.y-t.y)}return i}let u=a.getBoundingClientRect().top;for(let[e,r]of i.at){let i=c(e);if(r.near||i?.near){if(i?.h)l(r.li,i.y-r.y);else if(r.h)e===n?l(r.li,-r.h-14):e===t.uid?G(r.li,[{opacity:0},{opacity:0,offset:.35},{opacity:1}],{easing:`linear`,duration:mr}):t.rows.at.size&&cr(`row`,r.li,[{transform:Tr(0,14),opacity:0},{transform:`none`,opacity:1}],{duration:pr,easing:fr});else continue;o&&i?.ink&&i.ink!==r.ink&&G(r.li,[{color:i.ink},{color:r.ink}],{delay:70,duration:130,easing:`linear`})}}for(let[e,n]of t.rows.at){if(i.at.has(e)||!n.seen)continue;let r=n.li,o=e===t.uid&&!i.heads.has(e);Or(r),r.removeAttribute(`data-uid`),r.style.cssText+=`;position:absolute;left:0;right:0;top:${n.y-u}px;height:${n.h}px`,e===t.uid&&(r.dataset.bare=``),o?a.append(r):a.prepend(r),G(r,o?[{transform:`none`},{transform:Tr(0,-n.h-14)}]:[{opacity:1},{opacity:0}],o?{fill:`both`}:{fill:`both`,duration:160,easing:`linear`},()=>r.remove())}let d=n?i.at.get(n):void 0,f=t.uid?t.rows.at.get(t.uid):void 0;if(o&&d?.h){let e=document.createElement(`li`);e.className=`plate`,e.setAttribute(`aria-hidden`,`true`),e.style.cssText=`top:${d.y-u}px;height:${d.h}px`,a.prepend(e),d.li.dataset.bare=``,G(e,[{transform:`scaleY(${f?.h?f.h/d.h:1})`},{transform:`none`}],{},()=>{e.remove(),delete d.li.dataset.bare})}return i}var jr=0;function Mr(e){cancelAnimationFrame(jr);let{progress:t}=W(),n=performance.now(),r=i=>{let a=Math.min(1,Math.max(0,(i-n)/420));a===1?bt.value=null:(bt.value=t.value+(e-t.value)*(1-a)**3,jr=requestAnimationFrame(r))};r(n)}function Nr(){cancelAnimationFrame(jr),bt.value=null}function Pr(e,t,n){let r=Sr(e),i=r?.getBoundingClientRect(),a=i?{x:i.left,y:i.top,w:i.width,h:i.height}:t.side,o={transform:n?Tr(0,a.y>innerHeight/2?a.h:-a.h):Tr(-a.w,0)},s={transform:`none`};if(!n)for(let t of e.querySelectorAll(`:scope > .head, :scope > .alerts, :scope > main`))G(t,[{transform:Tr(r?-a.w:a.w,0)},s]);if(r)return G(r,[o,s]);let{e:c}=t.side,l=document.createElement(`div`);t.onNow&&(l.className=`on-now`),Or(c),c.style.cssText+=`;position:fixed;left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px;z-index:1`,l.append(c),document.body.append(l),G(c,[s,o],{fill:`both`},()=>l.remove())}var Fr={back:!1,at:-1e9};function Ir(e){Fr={back:e,at:performance.now()}}function Lr(e,t,n){if(performance.now()-Fr.at<3e3)return Fr.back;let r=t===null?-1:e.order.indexOf(t);return n.includes(e.uid??``)&&(r<0||r>1&&r===e.order.length-1)}var Rr=-1e9;function zr(e){let t=performance.now(),n=e.moving&&t-Rr<hr;return Rr=t,n}function Br(e,t,n,r,i){if(n===t.uid){lr(`row`),Ar(e,t,n,!1);return}let a=zr(t);lr();let o=Ar(e,t,n,a),s=Sr(e);if(!s!=!t.side)return Pr(e,t,i);if(!s||!t.side)return;Mr(t.pos);let c=Lr(t,n,r);if(a){let e=c?-18:18;for(let t of _r){let n=s.querySelector(vr[t]);n&&G(n,[{transform:Tr(e,0)},{transform:`none`}],gr)}let n=t.parts.cv;if(n){let t=kr(n,s,!0);G(n.e,[{transform:Tr(0,0,n.k),opacity:1},{transform:Tr(-e,0,n.k),opacity:0}],{duration:120,easing:`linear`,fill:`both`},t)}return}let l=t.side.x+t.side.w,u=t.rows.at.get(n)??t.rows.heads.get(n),d=o.at.get(t.uid)??o.heads.get(t.uid),f=i&&t.side.y>innerHeight/2;for(let e of _r){let n=e===`cv`,r=br(s.querySelector(vr[e])),i=t.parts[e],a=e!==`who`&&u?.seen?u.parts[e]:null,o=e!==`who`&&d?.seen?d.parts[e]:null,p=e=>n&&!f?{x:l-e.x-e.w*.35,y:e.h*.325,k:.35}:{x:40,y:0,k:1};if(r&&(a?(Dr(r.e,{x:a.x-r.x,y:a.y-r.y,k:n?a.wide/r.w:a.k*a.size/r.size},Er,!0),a.color!==r.color&&G(r.e,[{color:a.color},{color:r.color}],{duration:110,easing:`linear`})):e===`who`&&u?.seen?G(r.e,[{opacity:0},{opacity:0,offset:.4},{opacity:1}],{easing:`linear`,duration:mr}):c?Dr(r.e,{x:-r.x-r.w-24,y:0,k:1},Er,!1):(Dr(r.e,p(r),Er,!0),G(r.e,[{opacity:0},{opacity:1}],{duration:240,easing:`linear`}))),!i)continue;let m={x:0,y:0,k:i.k},h=kr(i,s,!o),g=(e,t)=>G(i.e,[{opacity:1},{opacity:0}],{duration:e,easing:`linear`,fill:`both`},t);o?(Dr(i.e,m,{x:o.x-i.x,y:o.y-i.y,k:n?o.wide/i.w:o.size/i.size},!1,`both`,h),i.color!==o.color&&G(i.e,[{color:i.color},{color:o.color}],{delay:210,duration:90,easing:`linear`,fill:`both`})):e===`who`&&c?g(140,h):c?(Dr(i.e,m,p(i),!1,`both`),g(300,h)):(n||g(220),Dr(i.e,m,{x:-i.x-i.w*i.k-24,y:0,k:i.k},!1,`both`,h))}let p=c?d:u?.seen?o.at.get(n):void 0;if(p?.seen)for(let e of[`cv`,`t`,`s`]){let t=p.parts[e];t&&G(t.e,c?[{opacity:0},{opacity:0,offset:.86},{opacity:1,offset:.87},{opacity:1}]:[{opacity:0},{opacity:0,offset:.45},{opacity:1,offset:.8},{opacity:1}],{easing:`linear`})}}function Vr(e,t,n,r){if(n===t.uid)return;let i=zr(t),a=Lr(t,n,r)?-1:1;lr();let o=e.querySelector(`:scope > .mini`),s=t.mini;if(o&&s&&s!==o){if(i)return G(o,[{transform:Tr(18*a,0)},{transform:`none`}],gr);Or(s),s.style.cssText=`position:fixed;inset:0`,e.append(s),G(s,[{transform:`none`},{transform:`translateX(${-100*a}%)`}],{fill:`both`},()=>s.remove()),G(o,[{transform:`translateX(${100*a}%)`},{transform:`none`}])}}var Hr=[`aria-label`,`aria-valuenow`],Ur={class:`prog-t`},Wr={key:0,class:`note`},Gr={key:1,class:`note`},Kr=w(E({__name:`PrepNote`,props:{prep:{},syncedAt:{}},setup(e){let n=e,r=L(performance.now()),i;function o(){r.value=performance.now(),i=setTimeout(o,c.value<10?250:1e3)}k(o),A(()=>clearTimeout(i));let s=v(()=>Math.max(0,(r.value-n.syncedAt)/1e3)),c=v(()=>n.prep.elapsed+s.value),l=v(()=>n.prep.eta===null?null:Math.max(0,n.prep.eta-s.value)),u=[`prep.info`,`prep.connect`,`prep.buffer`,`prep.play`],d=v(()=>{switch(n.prep.stage){case`pending`:case`fetching_info`:return 0;case`starting`:return 1;case`downloading`:return 2;default:return 3}});R(d,e=>Bn(z(u[e])));let f=v(()=>{let e=n.prep;return e.stage===`downloading`?Math.min(100,(e.streaming&&e.target_secs>0?e.buffered_secs/e.target_secs:e.progress)*100):0});function p(e){return e<10?z(`prep.secs`,{n:e.toFixed(1)}):e<90?z(`prep.secs`,{n:Math.round(e)}):z(`prep.minSecs`,{m:Math.floor(e/60),s:Math.round(e%60)})}let h=v(()=>n.prep.stage===`launching`||n.prep.stage===`ready`?z(`prep.startingNow`):l.value===null?z(`prep.estimating`):l.value<.5?z(`prep.anyMoment`):z(`prep.startsIn`,{eta:`${n.prep.eta_estimated?`~`:``}${p(l.value)}`})),g=v(()=>{let e=n.prep;if(d.value===0)return z(`prep.infoHint`);if(d.value===1)return z(`prep.connectHint`);if(d.value===3)return``;let t=e.streaming?z(`prep.buffered`,{have:Math.floor(e.buffered_secs),need:Math.ceil(e.target_secs)}):z(`prep.downloaded`,{pct:Math.round(e.progress*100)});return e.speed?`${t}${z(`common.comma`)}${T(e.speed)}/s`:t}),y=v(()=>{let e=n.prep;return e.streaming&&d.value>=1?z(`prep.streamingHint`,{n:Math.ceil(e.target_secs)}):d.value===2?z(`prep.wholeFileHint`):``});return(e,n)=>(M(),x(`div`,null,[a(`div`,{class:`bar`,role:`progressbar`,"aria-label":B(z)(u[d.value]),"aria-valuenow":d.value===2?Math.round(f.value):void 0},[(M(),x(_,null,t(u,(e,t)=>a(`span`,{key:e,class:ke({done:t<d.value,on:t===d.value})},[t===2&&d.value===2?(M(),x(`i`,{key:0,style:I({transform:`scaleX(${Math.max(.06,f.value/100)})`})},null,4)):m(``,!0)],2)),64))],8,Hr),a(`div`,Ur,[a(`b`,null,H(h.value),1),a(`span`,null,H(B(z)(`prep.waiting`,{t:p(c.value)})),1)]),g.value?(M(),x(`p`,Wr,H(g.value),1)):m(``,!0),y.value?(M(),x(`p`,Gr,H(y.value),1)):m(``,!0)]))}}),[[`__scopeId`,`data-v-6ddb3f1a`]]),qr={key:0},Jr={class:`track`},Yr=[`title`],Xr=[`max`,`value`,`aria-label`,`aria-valuetext`],Zr={class:`prog-t`},Qr={"aria-hidden":`true`},$r={"aria-hidden":`true`},ei={key:0,class:`note`},ti={key:1,class:`note`},ni=w(E({__name:`SeekBar`,setup(e){let{status:r,clock:i}=W(),{dragAt:o,duration:s,canSeek:c,shownPlayhead:l,shownProgress:u,clampSeek:d,seek:f,scheduleSeek:p}=wt(),h=v(()=>r.value?.current??null),g=L(null),y=!1;function b(e){let t=g.value.getBoundingClientRect();return Math.min(1,Math.max(0,(e.clientX-t.left)/t.width))*s.value}function S(e){c.value&&e.button===0&&(g.value.setPointerCapture(e.pointerId),y=!0,o.value=b(e),e.preventDefault())}function C(e){y&&g.value.hasPointerCapture(e.pointerId)&&(o.value=b(e))}function w(e){y&&g.value.hasPointerCapture(e.pointerId)&&(y=!1,o.value!==null&&f(o.value))}function E(){y=!1,o.value=null}function D(e){if(!c.value)return;let t={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5,PageDown:-30,PageUp:30}[e.key],n;if(e.key===`Home`)n=0;else if(e.key===`End`)n=s.value-1;else if(t!==void 0)n=(o.value??i.playhead)+t;else return;e.preventDefault(),p(d(n))}let O=L(!1),k=L(0),A=v(()=>Math.round(o.value??(O.value?k.value:i.playhead)));function j(){k.value=i.playhead,O.value=!0}function N(e){let t=e.target,n=Number(t.value)-A.value;if(!n)return;let r=o.value??i.playhead,a=d(r+(Math.abs(n)<5?Math.sign(n)*5:n));p(a),t.value=String(Math.round(a))}let P=v(()=>{let e=s.value;return e?(h.value?.skip_segments??[]).map(([t,n])=>({start:t,end:n,left:t/e*100,width:(Math.min(n,e)-t)/e*100})):[]});return(e,r)=>h.value?(M(),x(`div`,qr,[a(`div`,{ref_key:`bar`,ref:g,class:ke([`hit`,{seekable:B(c)}]),onPointerdown:S,onPointermove:C,onPointerup:w,onPointercancel:E},[a(`div`,Jr,[h.value.download?(M(),x(`div`,{key:0,class:`buffer`,style:I({transform:`scaleX(${h.value.download.progress})`})},null,4)):m(``,!0),a(`div`,{class:`fill`,style:I({transform:`scaleX(${B(u)})`})},null,4),(M(!0),x(_,null,t(P.value,(e,t)=>(M(),x(`div`,{key:t,class:`skip`,style:I({left:`${e.left}%`,width:`${e.width}%`}),title:B(z)(`np.skipped`,{from:B(vt)(e.start),to:B(vt)(e.end)})},null,12,Yr))),128))]),B(c)?(M(),x(`div`,{key:0,class:`knob`,style:I({left:`${B(u)*100}%`})},null,4)):m(``,!0),B(c)?(M(),x(`input`,{key:1,type:`range`,min:`0`,max:Math.max(1,Math.round(B(s))),step:`1`,value:A.value,"aria-label":B(z)(`np.seek`),"aria-valuetext":B(z)(`np.seekValue`,{at:B(vt)(A.value),total:B(vt)(B(s))}),onFocus:j,onBlur:r[0]||=e=>O.value=!1,onKeydown:D,onInput:N},null,40,Xr)):m(``,!0)],34),a(`div`,Zr,[a(`span`,Qr,H(B(vt)(B(l))),1),a(`span`,$r,H(B(s)?B(vt)(B(s)):`--:--`),1)]),h.value.download?(M(),x(`p`,ei,[n(H(B(z)(`np.bgDownload`,{pct:Math.round(h.value.download.progress*100)})),1),h.value.download.speed?(M(),x(_,{key:0},[n(H(B(z)(`common.comma`))+H(B(T)(h.value.download.speed))+`/s`,1)],64)):m(``,!0),h.value.download.eta?(M(),x(_,{key:1},[n(H(B(z)(`common.comma`))+H(B(z)(`np.bgDone`,{eta:B(vt)(h.value.download.eta)})),1)],64)):m(``,!0)])):m(``,!0),P.value.length?(M(),x(`p`,ti,H(B(z)(`np.skipping`,{n:P.value.length})),1)):m(``,!0)])):m(``,!0)}}),[[`__scopeId`,`data-v-4550ce7f`]]),ri=[`title`],ii={class:`who-n`},ai={class:`ava`,"aria-hidden":`true`},oi=[`aria-hidden`],si={key:0,class:`visually-hidden`},ci=E({__name:`WhoAsked`,props:{name:{},avatar:{},firstAt:{}},setup(e){let t=e,r=v(()=>[...t.name.trim()][0]?.toUpperCase()??``),i=v(()=>t.firstAt?Wt(t.name,t.firstAt):void 0),o=L(!1);return R(()=>t.avatar,()=>{o.value=!1}),(t,s)=>{let c=Ce(`Icon`);return M(),x(`span`,{class:`who`,title:i.value},[e.name===B(`AutoPlay`)?(M(),x(_,{key:0},[D(c,{class:`who-auto`,icon:`infinity`}),a(`span`,ii,H(B(z)(`queue.auto`)),1)],64)):r.value?(M(),x(_,{key:1},[a(`span`,ai,[n(H(r.value),1),e.avatar&&!o.value?(M(),u(an,{key:0,src:e.avatar,alt:``,referrerpolicy:`no-referrer`,onError:s[0]||=e=>o.value=!0},null,8,[`src`])):m(``,!0)]),a(`span`,{class:`who-n`,"aria-hidden":i.value?!0:void 0},H(e.name),9,oi),i.value?(M(),x(`span`,si,H(i.value),1)):m(``,!0)],64)):m(``,!0)],8,ri)}}}),li=[`aria-label`],ui={class:`ttl`},di={class:`prog`},fi={class:`ctl`},pi=[`title`,`aria-label`],mi=[`title`,`aria-label`],hi=[`title`,`aria-label`],gi=[`title`,`aria-label`],_i=[`title`,`aria-label`,`aria-pressed`],vi={class:`c-vol`},yi=[`value`,`aria-label`],bi=[`title`,`aria-label`,`aria-pressed`],xi=[`title`,`aria-label`],Si=E({__name:`PlayerSide`,props:{current:{},lyricsOpen:{type:Boolean}},emits:[`lyrics`],setup(e,{emit:t}){let n=e,r=t,{status:i,syncedAt:o,control:s,editQueue:c}=W(),{title:l,artist:d}=Gt(),{showPrep:f}=wt(),{me:p,favoriteIds:h,toggleFav:g}=Kn(),{openCurrentMenu:_}=$n(),y=L(!1);R(()=>i.value?.play,e=>{y.value=!!e},{immediate:!0});async function b(){y.value=!y.value,await s({action:y.value?`resume`:`pause`})||(y.value=!!i.value?.play)}function S(){Ir(!1),s({action:`skip`})}function C(){Ir(!0),c({action:`previous`})}let w=[`one-shot`,`repeat`,`single`,`random`,`autoplay`],T={"one-shot":`arrow-right`,repeat:`repeat`,single:`rotate-right`,random:`shuffle`,autoplay:`infinity`},E=L(``),O=!1,k=()=>{O||(E.value=i.value?.mode??``)};R(()=>i.value?.mode,k,{immediate:!0});async function A(){if(E.value=w[(w.indexOf(E.value)+1)%w.length],Gn(z(`ctl.modeNow`,{mode:ue(E.value)})),O)return;O=!0;let e=V.value,t=``;for(;t!==E.value&&e===V.value&&(t=E.value,await s({action:`mode`,mode:t})););O=!1,k()}let j=L(50),N;R(()=>i.value?.volume,e=>{e!==void 0&&N===void 0&&(j.value=Math.round(e*100))},{immediate:!0});function P(e){j.value=Number(e.target.value),clearTimeout(N),N=setTimeout(async()=>{await s({action:`volume`,volume:j.value/100}),N=void 0},150)}let ee=v(()=>h.value.has(n.current.id)),te=v(()=>!!n.current.lyrics&&n.current.lyrics!==`off`);return(t,n)=>{let s=Ce(`Icon`);return me((M(),x(`aside`,{class:`side`,"aria-label":B(z)(`np.label`)},[(M(),u(cn,{key:`c${e.current.uid}`,item:e.current,title:B(l),large:``},null,8,[`item`,`title`])),a(`div`,ui,[(M(),x(`h2`,{key:`t${e.current.uid}`},H(B(l)),1)),(M(),x(`div`,{key:`m${e.current.uid}`,class:`meta`},[a(`span`,null,H(B(d)),1),D(ci,{name:e.current.requester,avatar:e.current.requester_avatar,"first-at":e.current.first_asked_at},null,8,[`name`,`avatar`,`first-at`])]))]),a(`div`,di,[B(f)&&B(i)?.prep?(M(),u(Kr,{key:0,prep:B(i).prep,"synced-at":B(o)},null,8,[`prep`,`synced-at`])):(M(),u(ni,{key:1}))]),a(`div`,fi,[a(`button`,{type:`button`,class:`c-mode`,title:B(z)(`ctl.modeNow`,{mode:B(ue)(E.value)}),"aria-label":B(z)(`ctl.modeNow`,{mode:B(ue)(E.value)}),onClick:A},[D(s,{icon:T[E.value]??`arrow-right`},null,8,[`icon`])],8,pi),a(`button`,{type:`button`,class:`c-prev`,title:B(z)(`ctl.previous`),"aria-label":B(z)(`ctl.previous`),onClick:C},[D(s,{icon:`backward-step`})],8,mi),a(`button`,{type:`button`,class:`c-play`,title:B(z)(y.value?`ctl.pause`:`ctl.play`),"aria-label":B(z)(y.value?`ctl.pause`:`ctl.play`),onClick:b},[D(s,{icon:y.value?`pause`:`play`},null,8,[`icon`])],8,hi),a(`button`,{type:`button`,class:`c-next`,title:B(z)(`ctl.skip`),"aria-label":B(z)(`ctl.skip`),onClick:S},[D(s,{icon:`forward-step`})],8,gi),B(p)?.can_have_playlists?(M(),x(`button`,{key:0,type:`button`,class:`c-fav`,title:B(z)(ee.value?`fav.remove`:`fav.add`),"aria-label":B(z)(`fav.add`),"aria-pressed":ee.value,onClick:n[0]||=t=>B(g)(e.current.id,{source:`current`})},[D(s,{icon:ee.value?`heart`:[`far`,`heart`]},null,8,[`icon`])],8,_i)):m(``,!0)]),a(`div`,vi,[a(`label`,null,[D(s,{icon:j.value?`volume-low`:`volume-xmark`},null,8,[`icon`]),a(`input`,{class:`slider`,type:`range`,min:`0`,max:`100`,value:j.value,style:I({"--pct":`${j.value}%`}),"aria-label":B(z)(`ctl.volume`),onInput:P},null,44,yi),a(`output`,null,H(j.value),1)]),te.value?(M(),x(`button`,{key:0,type:`button`,title:B(z)(`lyrics.title`),"aria-label":B(z)(`lyrics.title`),"aria-pressed":e.lyricsOpen,onClick:n[1]||=e=>r(`lyrics`)},[D(s,{icon:`microphone-lines`})],8,bi)):m(``,!0),a(`button`,{type:`button`,class:`c-more`,title:B(z)(`common.more`),"aria-label":B(z)(`common.itemAction`,{action:B(z)(`common.more`),title:B(l)}),"aria-haspopup":`menu`,onClick:n[2]||=(...e)=>B(_)&&B(_)(...e)},[D(s,{icon:`ellipsis`})],8,xi)])],8,li)),[[B($t)]])}}}),Ci={key:0,class:`none`},wi={class:`visually-hidden`},Ti={class:`sched`,role:`list`},Ei=[`data-uid`,`aria-current`,`draggable`,`onDragstart`,`onDragover`,`onDrop`],Di={class:`mid`},Oi={class:`slot-t`},ki={class:`slot-s`},Ai={key:0,class:`only-s`},ji=[`aria-hidden`],Mi={key:0,class:`visually-hidden`},Ni={class:`len`},Pi=[`title`,`aria-label`,`onClick`],Fi=[`data-uid`,`data-head`],Ii=[`aria-expanded`,`onClick`],Li={class:`slot-t`},Ri={class:`slot-s`},zi={class:`len`},Bi=[`title`,`aria-label`,`onClick`],Vi={key:2,class:`slot rest`},Hi=[`onClick`],Ui={class:`slot end`},Wi={key:0,class:`face`,"aria-hidden":`true`},Gi={class:`end-acts`},Ki=[`title`,`aria-label`],qi=L(new Set),Ji=L(new Set),Yi=E({__name:`SchedulePage`,emits:[`search`],setup(e,{emit:r}){let i=r,{status:o}=W(),{openEntryMenu:s,openGroupMenu:c,openQueueMenu:l}=$n();R(V,()=>{qi.value=new Set,Ji.value=new Set});let u=L(0);R(o,e=>{if(!e?.current)return;let t=Date.now()-e.playhead*1e3;Math.abs(t-u.value)>2e3&&(u.value=t)},{immediate:!0});let d=new Intl.DateTimeFormat(`en-GB`,{hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`}),f=e=>e===null?``:d.format(e),p=v(()=>{let e=qn.value,t=o.value,n=[],r=u.value;return e.forEach(({item:i,index:a},o)=>{if(o&&a<e[0].index&&t?.mode!==`repeat`&&(r=null),n.push(r),r===null)return;let s=o?0:(t?.current?.skip_segments??[]).reduce((e,[n,r])=>n>=t.playhead?e+r-n:e,0);r=i.duration&&t?.mode!==`single`?r+(i.duration-s)*1e3:null}),n.push(r),n}),h=v(()=>{let e=qn.value.map((e,t)=>({...e,at:p.value[t]})),t=[],n=0;for(let r=0;r<e.length;n++){if(n===100&&!Ji.value.has(``)){t.push({kind:`rest`,key:`rest`,of:``,n:e.length});break}let i=e[r].item.group,a=r+1;if(i&&r)for(;a<e.length&&e[a].item.group?.key===i.key;)a++;let o=e.slice(r,a);if(i&&o.length>1){let e=`g${o.at(-1).item.uid}`;if(t.push({kind:`group`,key:e,group:i,first:o[0],n:o.length,duration:o.reduce((e,t)=>e+(t.item.duration||0),0)}),qi.value.has(i.key)){let n=Ji.value.has(i.key)?o:o.slice(0,100);for(let e of n)t.push({kind:`song`,key:`m${e.item.uid}`,cell:e,cur:!1,child:!0});n.length<o.length&&t.push({kind:`rest`,key:`r${e}`,of:i.key,n:o.length})}}else t.push({kind:`song`,key:o[0].item.uid,cell:o[0],cur:r===0,child:!1});r=a}return t});function y(e,t){let n=new Set(e.value);n.delete(t)||n.add(t),e.value=n}let b=e=>y(qi,e),S=e=>y(Ji,e),C=e=>Math.round(Math.min(170,Math.max(62,62+(e/60-8)*1.6))),w=e=>({"--hgt":`${C(e)}px`});function T(e){return!e.download||e.is_current?Ut(e):Ut(e)+z(`common.comma`)+(e.download.stage===`downloading`?z(`queue.downloading`,{pct:Math.round(e.download.progress*100)}):z(`queue.preparing`))}let E=e=>e===`AutoPlay`?z(`common.comma`)+z(`queue.auto`):z(`queue.by`,{name:e}),O=e=>e.name||z(`common.untitled`),k=e=>z(`common.itemAction`,{action:z(`common.more`),title:e}),A=v(()=>{switch(o.value?.mode){case`repeat`:return z(`queue.endRepeat`);case`single`:return z(`queue.endSingle`);case`random`:return z(`queue.endRandom`);case`autoplay`:return z(`queue.endAutoplay`);default:return z(`queue.end`)}}),j=v(()=>A.value.split(/(\([^)]+\)\S*)/)),N=L(null),P=L(null);function ee(e,t){N.value=t,e.dataTransfer.effectAllowed=`move`,e.dataTransfer.setData(`text/plain`,t)}function te(e,t){N.value&&(e.preventDefault(),P.value=t)}function F(){N.value=null,P.value=null}function ne(e){let t=N.value;if(F(),!t||t===e)return;let n=e=>qn.value.findIndex(t=>t.item.uid===e);Xn(t,e,n(t)<n(e)?`after`:`before`)}return(e,r)=>{let u=Ce(`Icon`);return B(o)&&!B(qn).length?(M(),x(`div`,Ci,[a(`h1`,null,H(B(z)(`queue.empty`)),1),a(`p`,null,H(B(z)(`queue.emptyHint`)),1),a(`button`,{type:`button`,class:`btn btn-main`,onClick:r[0]||=e=>i(`search`)},H(B(z)(`queue.goSearch`)),1)])):B(o)?(M(),x(_,{key:1},[a(`h1`,wi,H(B(z)(`nav.now`)),1),a(`ol`,Ti,[(M(!0),x(_,null,t(h.value,e=>(M(),x(_,{key:e.key},[e.kind===`song`?me((M(),x(`li`,{key:0,class:ke([`slot`,{cur:e.cur,child:e.child,long:!e.cur&&C(e.cell.item.duration)>90,drag:N.value===e.cell.item.uid,over:P.value===e.cell.item.uid&&N.value!==P.value}]),"data-uid":e.cell.item.uid,style:I(w(e.cell.item.duration)),"aria-current":e.cur||void 0,draggable:!e.cur,onDragstart:t=>ee(t,e.cell.item.uid),onDragover:t=>!e.cur&&te(t,e.cell.item.uid),onDrop:g(t=>ne(e.cell.item.uid),[`prevent`]),onDragend:F},[a(`time`,null,H(f(e.cell.at)),1),D(cn,{item:e.cell.item,title:B(Ht)(e.cell.item),lazy:!e.cur},null,8,[`item`,`title`,`lazy`]),a(`div`,Di,[a(`p`,Oi,H(B(Ht)(e.cell.item)),1),a(`p`,ki,[n(H(T(e.cell.item)),1),e.cell.item.requester?(M(),x(`span`,Ai,[a(`span`,{"aria-hidden":e.cell.item.first_asked_at?!0:void 0},H(E(e.cell.item.requester)),9,ji),e.cell.item.first_asked_at?(M(),x(`span`,Mi,H(B(z)(`common.comma`)+B(Wt)(e.cell.item.requester,e.cell.item.first_asked_at)),1)):m(``,!0)])):m(``,!0)])]),D(ci,{name:e.cell.item.requester,avatar:e.cell.item.requester_avatar,"first-at":e.cell.item.first_asked_at},null,8,[`name`,`avatar`,`first-at`]),a(`span`,Ni,H(e.cell.item.duration?B(vt)(e.cell.item.duration):``),1),a(`button`,{type:`button`,class:`dots`,title:B(z)(`common.more`),"aria-label":k(B(Ht)(e.cell.item)),"aria-haspopup":`menu`,onClick:t=>B(s)(t,e.cell.item.uid)},[D(u,{icon:`ellipsis`})],8,Pi)],46,Ei)),[[B($t),e.cur]]):e.kind===`group`?(M(),x(`li`,{key:1,class:`slot`,"data-uid":e.key,"data-head":e.first.item.uid,style:I(w(0))},[a(`time`,null,H(f(e.first.at)),1),D(cn,{item:e.first.item,title:B(Ht)(e.first.item),lazy:``},null,8,[`item`,`title`]),a(`button`,{type:`button`,class:`grp`,"aria-expanded":qi.value.has(e.group.key),onClick:t=>b(e.group.key)},[a(`span`,Li,[D(u,{icon:`angle-right`}),n(H(O(e.group)),1)]),a(`span`,Ri,H(B(z)(`common.songs`,{n:e.n})),1)],8,Ii),D(ci,{name:e.first.item.requester,avatar:e.first.item.requester_avatar,"first-at":e.first.item.first_asked_at},null,8,[`name`,`avatar`,`first-at`]),a(`span`,zi,H(e.duration?B(vt)(e.duration):``),1),a(`button`,{type:`button`,class:`dots`,title:B(z)(`common.more`),"aria-label":k(O(e.group)),"aria-haspopup":`menu`,onClick:t=>B(c)(t,e.group,e.first.item.uid)},[D(u,{icon:`ellipsis`})],8,Bi)],12,Fi)):(M(),x(`li`,Vi,[a(`button`,{type:`button`,class:`btn`,onClick:t=>S(e.of)},H(B(z)(`queue.showAll`,{n:e.n})),9,Hi)]))],64))),128)),a(`li`,Ui,[a(`time`,null,H(f(p.value.at(-1)??null)),1),a(`p`,null,[n(H(j.value[0]),1),j.value[1]?(M(),x(`span`,Wi,H(j.value[1]),1)):m(``,!0),n(H(j.value[2]),1)]),a(`div`,Gi,[a(`button`,{type:`button`,class:`btn`,onClick:r[1]||=e=>i(`search`)},[D(u,{icon:`plus`}),n(H(B(z)(`common.queue`)),1)]),a(`button`,{type:`button`,class:`dots`,title:B(z)(`queue.actions`),"aria-label":B(z)(`queue.actions`),"aria-haspopup":`menu`,onClick:r[2]||=(...e)=>B(l)&&B(l)(...e)},[D(u,{icon:`ellipsis`})],8,Ki)])])])],64)):m(``,!0)}}}),Xi=[`aria-label`],Zi=[`title`],Qi={class:`hint`},$i=[`aria-label`,`onClick`],ea=new Set,ta=E({__name:`SongNotices`,setup(e){let{status:n}=W(),r=L([]),i=new Map;function o(e){let t=`notice.${e.reason}`;return z(t in he?t:`notice.error`,e.params)}function s(e){clearTimeout(i.get(e)),i.delete(e),r.value=r.value.filter(t=>t.id!==e)}function c(){for(let e of i.values())clearTimeout(e);i.clear()}function l(){c();for(let e of r.value)i.set(e.id,setTimeout(()=>s(e.id),2e4))}return R(()=>n.value?.notices,e=>{let t=(e??[]).filter(e=>!ea.has(e.id));if(t.length){for(let e of t)ea.add(e.id);r.value=[...r.value,...t].slice(-3),l(),Bn(t.map(e=>`${z(`notice.heading`)}: ${e.title}. ${o(e)}`).join(` `),{assertive:!0})}},{immediate:!0}),R(V,(e,t)=>{t&&(c(),r.value=[])}),A(c),(e,n)=>{let i=Ce(`Icon`);return M(!0),x(_,null,t(r.value,e=>(M(),x(`div`,{key:e.id,class:`alert`,role:`group`,"aria-label":B(z)(`notice.label`),onPointerenter:c,onPointerleave:l,onFocusin:c,onFocusout:l},[D(i,{icon:`triangle-exclamation`}),a(`div`,null,[a(`p`,null,[a(`b`,null,H(B(z)(`notice.heading`)),1)]),a(`p`,{class:`truncate`,title:e.title},H(e.title),9,Zi),a(`p`,Qi,H(o(e)),1)]),a(`button`,{type:`button`,class:`row-ic`,"aria-label":`${B(z)(`common.dismiss`)}: ${e.title}`,onClick:t=>s(e.id)},[D(i,{icon:`xmark`})],8,$i)],40,Xi))),128)}}}),na={class:`page`},ra={class:`acts`},ia=Symbol(`retryView`),aa=E({__name:`ViewLoadError`,props:{error:{}},setup(e){let t=()=>location.reload(),n=o(ia,t);return k(()=>Bn(z(`nav.loadFailed`),{assertive:!0})),(e,r)=>(M(),x(`section`,na,[a(`p`,null,H(B(z)(`nav.loadFailed`)),1),a(`div`,ra,[a(`button`,{type:`button`,class:`btn btn-main`,onClick:r[0]||=(...e)=>B(n)&&B(n)(...e)},H(B(z)(`common.retry`)),1),a(`button`,{type:`button`,class:`btn`,onClick:t},H(B(z)(`nav.reload`)),1)])]))}});async function oa(){try{await f()}catch{}location.href=`../auth/logout`}function sa(){let{me:e}=bn(),t=v(()=>!!e.value?.identity),n=v(()=>e.value?.source===`discord`);return{me:e,signedIn:t,loginHref:v(()=>!Ae&&e.value?.discord_login_available&&!n.value?`${le}?next=${encodeURIComponent(location.pathname+location.search)}`:``),canSignOut:v(()=>n.value&&!Ae),signOut:oa}}var ca=L([]),la=L(!1),ua=L(!1),da=L(!1),fa=!1;async function pa(){try{let e=await h();ca.value=e.guilds,la.value=e.owner,ua.value=e.multi;let t=e.guilds.map(e=>e.id);t.includes(V.value)||(V.value=e.guilds.find(e=>e.selected)?.id??t[0]??``)}catch{}finally{da.value=!0}}function ma(e){e!==V.value&&(V.value=e)}var ha=v(()=>ca.value.find(e=>e.id===V.value)??null),ga=v(()=>!!ha.value?.can_manage),_a=v(()=>da.value&&ua.value&&ca.value.length===0);function va(){return fa||(fa=!0,pa()),{guilds:ca,owner:la,multi:ua,loaded:da,selectedGuild:V,currentGuild:ha,canManage:ga,noAccess:_a,reloadGuilds:pa,selectGuild:ma}}var ya=ie(`settingsTab`),ba=L(ya===`me`||ya===`server`?ya:`channel`);R(ba,e=>ye(`settingsTab`,e));var xa=document.documentElement,Sa=window.matchMedia(`(prefers-color-scheme: dark)`),Ca=L(Sa.matches);Sa.addEventListener(`change`,e=>{Ca.value=e.matches});var wa=e=>e===`light`||e===`dark`?e:`auto`,Ta=L(wa(ie(`theme`))),Ea=v(()=>xa.getAttribute(`data-theme-default`)===`dark`||Ca.value?`dark`:`light`),Da=v(()=>Ta.value===`auto`?Ea.value:Ta.value);function Oa(e){Ta.value=e,e===`auto`?xa.removeAttribute(`data-theme`):xa.setAttribute(`data-theme`,e),document.querySelector(`meta[name="color-scheme"]`)?.setAttribute(`content`,e===`auto`?xa.hasAttribute(`data-theme-default`)?`dark`:`light dark`:e)}Oa(Ta.value),window.addEventListener(`storage`,e=>{e.key===`theme`&&Oa(wa(e.newValue))});function ka(e){Oa(e),e===`auto`?ae(`theme`):ye(`theme`,e)}function Aa(){let e=Da.value===`dark`?`light`:`dark`;ka(e===Ea.value?`auto`:e)}function ja(){return{theme:Ta,scheme:Da,setTheme:ka,toggleTheme:Aa}}var Ma=`.app, .head, .tabs, .head-end, .alerts, .main, .page, .names, .songs, .p-cache > div, .two, .none, .sched, .log, .lyr, .box, :is(.page, .names, .songs, .c-list, .log) > :is(ul, ol)`,Na=e=>e.matches(Ma)&&![...e.childNodes].some(e=>e instanceof Text&&e.data.trim()),Pa=e=>Na(e)?[...e.children].flatMap(Pa):[e],Fa=`cubic-bezier(.1, .88, .2, 1)`,Ia=`cubic-bezier(.6, 0, .9, .4)`,La=new Map;function Ra(e,{from:t=0,to:n=0,duration:r,spread:i,wait:a=0,easing:o},s){let c=innerWidth,l=innerHeight,u=Math.max(1e3,c*1.15),d=e=>`perspective(${u}px) rotateY(${e}deg)`,f=[...e];for(let e of f)La.get(e)?.finish();let p=f.map(e=>[e,e.getBoundingClientRect()]).filter(([,e])=>e.width>1&&e.bottom>0&&e.top<l+60).map(([e,t])=>[e,t,getComputedStyle(e).display===`inline`]),m=p.length;m||s?.();for(let[e,u,f]of p){e.style.transformOrigin=`${-u.left}px ${l/2-u.top}px`,f&&(e.style.display=`inline-block`);let p=cr(`turn`,e,[{transform:d(t),opacity:+!t},{opacity:1,offset:t?.3:.55},{transform:d(n),opacity:+!n}],{duration:r,easing:o,delay:a+i*(u.top/l*.8+u.left/c*.2),fill:n?`both`:`backwards`},()=>{La.get(e)===p&&(La.delete(e),e.style.transformOrigin=``,f&&(e.style.display=``)),--m||s?.()});La.set(e,p)}}function za(e,t){let n=t?{from:72,duration:440,spread:220,easing:Fa}:{from:86,duration:760,spread:460,easing:Fa},r=t?.5:1;Ra(e.querySelectorAll(tr.matches?`:scope > .side`:`:scope > .side > *`),n),Ra([...e.querySelectorAll(`:scope > .head, :scope > .alerts`)].flatMap(Pa),{...n,wait:60*r}),qa(e,{...n,wait:130*r},e.querySelectorAll(`:scope > main`))}var Ba=1500,Va=1e4,Ha=null,Ua=null,Wa,Ga=0;function Ka(){clearTimeout(Wa),cancelAnimationFrame(Ga),Ga=0,Ha?.disconnect();for(let e of[`click`,`input`])Ua?.removeEventListener(e,Ka,!0);Ha=Ua=null}function qa(e,t,n){Ka();let r=performance.now(),i=new Set,a=()=>{i.size&&(Ga||=requestAnimationFrame(()=>{Ga=0,Ra([...i].filter(e=>e.isConnected),{...t,wait:Math.max(0,(t.wait??0)-(performance.now()-r))}),i.clear()}))},o=new Map,s=t=>{if(!(t instanceof HTMLElement)||La.has(t))return;let n=!1;for(let r=t.parentElement;r&&r!==e.parentElement;r=r.parentElement){if(La.has(r)||i.has(r))return;o.has(r)||o.set(r,Na(r)),n||=!o.get(r)}if(n)(t.matches(`button, input, select`)||t.closest(`main`)&&!t.matches(`.cv`)&&t.textContent?.trim())&&i.add(t);else for(let e of Pa(t))i.add(e)};for(let e of n)for(let t of Pa(e))i.add(t);a(),Ha=new MutationObserver(e=>{let t=i.size;o.clear();for(let{addedNodes:t}of e)t.forEach(s);i.size!==t&&(a(),clearTimeout(Wa),Wa=setTimeout(Ka,Ba))}),Ha.observe(e,{childList:!0,subtree:!0}),Wa=setTimeout(Ka,Va),Ua=e;for(let t of[`click`,`input`])e.addEventListener(t,Ka,!0)}var Ja=`.names, .songs, .box, .log`,Ya=`[data-stay]`;function Xa(e,t){let n=e.getBoundingClientRect(),r=[e,...e.querySelectorAll(Ja)].map(e=>e.scrollTop),i=t?e.cloneNode(!0):e;if(t){let t=e.querySelectorAll(`select`);i.querySelectorAll(`select`).forEach((e,n)=>{e.selectedIndex=t[n].selectedIndex});for(let e of i.querySelectorAll(Ya))e.style.visibility=`hidden`}let a=e.closest(`main`)?.getBoundingClientRect()??n,o=`inset(${Math.max(0,a.top-n.top)}px 0 ${Math.max(0,n.bottom-a.bottom)}px)`;return{e:i,tops:r,css:`position:fixed;left:${n.left}px;top:${n.top}px;width:${n.width}px;height:${n.height}px;overflow:hidden;clip-path:${o}`}}function Za(e,t,n){let r=document.createElement(`div`);r.className=t,r.inert=!0,r.setAttribute(`aria-hidden`,`true`),r.style.cssText=`position:relative;z-index:1;pointer-events:none`;for(let{e:t,css:n}of e)t.style.cssText+=`;${n}`,r.append(t);document.body.append(r);for(let{e:t,tops:n}of e)[t,...t.querySelectorAll(Ja)].forEach((e,t)=>{n[t]&&(e.scrollTop=n[t])});Ra(e.flatMap(({e})=>Pa(e)),{to:n?60:-50,duration:170,spread:60,easing:Ia},()=>r.remove())}var Qa=e=>({from:e?-50:72,duration:440,spread:190,wait:130,easing:Fa});function $a(e,{card:t,back:n}){let r=e.querySelector(`:scope > main`),i=t?e.querySelector(`:scope > .side`):null,a=[r&&Xa(r,!1),i&&Xa(i,!0)].filter(e=>!!e),o=e.classList.contains(`on-now`)?`on-now`:``,s=[...e.querySelectorAll(`:scope > .alerts > *`)].map(e=>Xa(e,!1));return()=>{Za([...a,...s.filter(({e})=>!e.isConnected)],o,n);let t=e.querySelector(`:scope > main`),r=[...e.querySelectorAll(`:scope > .alerts > *`)].filter(e=>!s.some(({e:t})=>t===e));qa(t,Qa(n),[t,...r]),i&&Ra([i],{from:72,duration:440,spread:0,wait:220,easing:Fa})}}async function eo(e,t,n=!1){let r=()=>tr.matches||!e?.matches(`.p-a`)?e:e.querySelector(`.songs`),i=!er.matches&&!document.hidden,a=i?r():null,o=a?Xa(a,!0):null;t(),await d(),i&&e&&(o&&Za([o],``,n),qa(e,Qa(n),[...r()?.children??[]].filter(e=>!e.matches(Ya))))}var to=1e4,no=1200,ro=300,io=e=>new Promise(t=>setTimeout(t,e));function ao(e,t){let{status:n,history:r,refresh:i}=W(),a=!0,o=null,s=null;function c(){Ka(),Nr(),lr(),o=null,s=null}let l=()=>({ready:!!n.value,page:t(),uid:n.value?.current?.uid??null,order:qn.value.map(e=>e.item.uid)}),u=null,f=()=>{let e=l();return`${e.ready} ${e.page} ${e.uid} ${e.order.join()}`},p=e=>e===`now`||e===`lyrics`;R(f,()=>{let t=l(),n=u;u=t;let r=e.value;if(!r||!n||a||er.matches||document.hidden)return c();!n.ready&&t.page===`now`?(c(),s=()=>za(r,!0)):t.page===n.page?(Ka(),lr(`turn`),o=wr(r,n.uid,n.order)):(c(),s=$a(r,{card:tr.matches&&p(t.page)!==p(n.page),back:n.page===`lyrics`&&t.page===`now`}))},{flush:`pre`,immediate:!0}),R(f,()=>{let t=e.value;t&&u&&(s?s():o&&nr.matches?Vr(t,o,u.uid,u.order):o&&Br(t,o,u.uid,u.order,tr.matches),s=null,o=null)},{flush:`post`});let m=t=>e.value?.toggleAttribute(`data-wait`,t),h=!1,g=0,_=0;async function v(){m(!er.matches);let t=()=>{},r=new Promise(e=>{t=R(n,t=>{t&&e()},{immediate:!0,flush:`post`})});await Promise.race([r,io(no)]),t(),await d(),e.value&&(m(!1),document.hidden?h=!0:(a=!1,er.matches||za(e.value,!1)))}async function y(){let t=++_;if(document.hidden){g=Date.now(),c(),a=!0;return}if(!h&&!g)return;let n=h,r=!n&&Date.now()-g>=to;m((n||r)&&!er.matches),await Promise.race([i(),io(ro)]),await d(),t===_&&e.value&&(m(!1),a=!1,h=!1,(n||r)&&!er.matches&&za(e.value,r))}function b(){c(),!nr.matches&&!a&&!er.matches&&e.value&&za(e.value,!0)}k(()=>{ar(e.value),document.addEventListener(`visibilitychange`,y),nr.addEventListener(`change`,b),v()}),A(()=>{c(),ar(null),document.removeEventListener(`visibilitychange`,y),nr.removeEventListener(`change`,b)});let x=new Map;R(()=>[...qn.value.slice(1,3).map(e=>e.item),...r.value.slice(-1)].filter(e=>e.has_thumbnail).map(e=>ne(ce(e.id,{version:e.artwork||`pending`}))),e=>{for(let t of x.keys())e.includes(t)||x.delete(t);for(let t of e)if(!x.has(t)){if(Ae)x.set(t,null),nn(t,`low`);else{let e=new Image;e.fetchPriority=`low`,e.src=t,x.set(t,e)}}},{immediate:!0})}var oo={class:`head`},so=[`aria-label`],co=[`aria-current`,`onClick`],lo=[`aria-current`],uo={class:`head-end`},fo={key:0,class:`ch`},po=[`title`,`aria-label`],mo=[`title`],ho=[`href`],go={class:`alerts`},_o={key:0,class:`alert`},vo={key:1,class:`alert`},yo={class:`hint`},bo=[`href`],xo={key:2,class:`alert`},So=E({__name:`App`,setup(e){let n={search:()=>r(()=>import(`./SearchPage-DRzJY3-H.js`),__vite__mapDeps([0,1,2,3]),import.meta.url),library:()=>r(()=>import(`./LibraryPage-CzMH31AB.js`),__vite__mapDeps([4,1,2,5]),import.meta.url),lists:()=>r(()=>import(`./PlaylistsPage-BGIobu_D.js`),__vite__mapDeps([6,1,2,7,8]),import.meta.url),stats:()=>r(()=>import(`./StatsPage-CNAOCCDa.js`),__vite__mapDeps([9,1,10]),import.meta.url),cache:()=>r(()=>import(`./CachePage-BZm_ibQu.js`),__vite__mapDeps([11,1,12]),import.meta.url),logs:()=>r(()=>import(`./LogsPage-taJQ6bs6.js`),__vite__mapDeps([13,1,7,14]),import.meta.url),settings:()=>r(()=>import(`./SettingsPage-DMg6TtPK.js`),__vite__mapDeps([15,1,7,16]),import.meta.url)},i={now:`nav.now`,search:`nav.search`,library:`nav.library`,lists:`nav.lists`,stats:`nav.stats`,cache:`nav.cache`,logs:`nav.logs`,settings:`nav.settings`},o=[{view:`now`,icon:`list-ul`},{view:`search`,icon:`magnifying-glass`},{view:`library`,icon:`music`},{view:`lists`,icon:`compact-disc`}];function s(e){return c({loader:n[e],errorComponent:aa,onError(e,t,n,r){r<=1?setTimeout(t,1e3):n()}})}let l=se({});for(let e of Object.keys(n))l[e]=s(e);function f(){let e=()=>{for(let e of Object.keys(n))n[e]().then(t=>{N.value!==e&&(l[e]=oe(t.default))},()=>{})};`requestIdleCallback`in window?window.requestIdleCallback(e,{timeout:4e3}):setTimeout(e,1500)}k(f);let{status:p,error:h}=W(),{me:g}=bn(),{guilds:y,currentGuild:S,noAccess:C,selectGuild:w}=va(),{scheme:T,toggleTheme:E}=ja(),{signedIn:O,loginHref:A}=sa(),j=v(()=>p.value?.current??null),N=L(`now`),P=L(null);function ee(){let e=P.value;e&&(e.tabIndex=-1,e.addEventListener(`blur`,()=>e.removeAttribute(`tabindex`),{once:!0}),e.focus({preventScroll:!0}))}async function te(e){N.value=e,await d();let t=document.activeElement;t&&t!==document.body||ee()}b(ia,()=>{N.value!==`now`&&(ee(),l[N.value]=s(N.value))});let F=v(()=>[{view:`stats`,icon:`chart-simple`},...g.value?.can_manage_cache?[{view:`cache`,icon:`floppy-disk`}]:[],...g.value?.can_view_logs?[{view:`logs`,icon:`file-lines`}]:[],{view:`settings`,icon:`gear`}]),I=v(()=>o.some(e=>e.view===N.value));R(F,e=>{!I.value&&!e.some(e=>e.view===N.value)&&(N.value=`now`)});let ne=()=>y.value.map(e=>({label:e.name,checked:e.id===S.value?.id,run:()=>w(e.id)})),re=v(()=>!Ae&&y.value.length>1),ie=matchMedia(`(max-width: 719px)`);function ae(e){Ne(e,[...F.value.map(e=>({label:z(i[e.view]),icon:e.icon,run:()=>{te(e.view)}})),...re.value&&ie.matches?[{label:z(`guild.switch`),icon:`server`,run:ne}]:[],{label:z(T.value===`dark`?`theme.toLight`:`theme.toDark`),icon:T.value===`dark`?`sun`:`moon`,run:E}])}function ce(){ba.value=`me`,te(`settings`)}let le=L(!1),ue=v(()=>!!j.value?.lyrics&&j.value.lyrics!==`off`),de=v(()=>N.value===`now`&&le.value&&ue.value);function fe(){le.value=!de.value,le.value&&te(`now`)}let pe=L(null),me=v(()=>de.value?`lyrics`:N.value);return ao(pe,()=>me.value),R([N,xe],()=>{document.title=`${z(i[N.value])} · DJ Bot`},{immediate:!0}),(e,n)=>{let r=Ce(`Icon`);return M(),x(_,null,[a(`div`,{ref_key:`appEl`,ref:pe,class:ke([`app`,{"on-now":N.value===`now`,idle:!j.value}])},[D(mn),j.value?(M(),u(Si,{key:0,current:j.value,"lyrics-open":de.value,onLyrics:fe},null,8,[`current`,`lyrics-open`])):m(``,!0),a(`header`,oo,[a(`nav`,{class:`tabs`,"aria-label":B(z)(`nav.pages`)},[(M(),x(_,null,t(o,e=>a(`button`,{key:e.view,type:`button`,"aria-current":N.value===e.view?`page`:void 0,onClick:t=>te(e.view)},[D(r,{class:`ic`,icon:e.icon},null,8,[`icon`]),a(`span`,null,H(B(z)(i[e.view])),1)],8,co)),64)),a(`button`,{type:`button`,"aria-current":I.value?void 0:`page`,"aria-haspopup":`menu`,onClick:ae},[D(r,{class:`ic`,icon:`bars`}),a(`span`,null,H(B(z)(`nav.more`)),1)],8,lo)],8,so),a(`div`,uo,[B(p)?.voice_channel?(M(),x(`span`,fo,H(B(p).voice_channel.name),1)):m(``,!0),re.value&&B(S)?(M(),x(`button`,{key:1,type:`button`,class:`head-btn`,title:B(z)(`guild.switch`),"aria-label":`${B(z)(`guild.switch`)}: ${B(S).name}`,"aria-haspopup":`menu`,onClick:n[0]||=e=>B(Ne)(e,ne(),B(z)(`guild.switch`))},[a(`span`,null,H(B(S).name),1),D(r,{icon:`angle-down`})],8,po)):m(``,!0),B(O)?(M(),x(`button`,{key:2,type:`button`,class:`head-btn`,title:B(z)(`me.title`),onClick:ce},[D(ci,{name:B(g).display_name,avatar:B(g).discord_avatar},null,8,[`name`,`avatar`])],8,mo)):B(A)?(M(),x(`a`,{key:3,class:`btn`,href:B(A)},H(B(z)(`me.loginDiscord`)),9,ho)):m(``,!0)])]),a(`div`,go,[B(h)?(M(),x(`div`,_o,[D(r,{icon:`triangle-exclamation`}),a(`div`,null,H(B(z)(`np.unreachable`)),1)])):m(``,!0),B(C)?(M(),x(`div`,vo,[D(r,{icon:`lock`}),a(`div`,null,[a(`p`,null,[a(`b`,null,H(B(z)(`guild.noAccessTitle`)),1)]),a(`p`,yo,H(B(z)(`guild.noAccessHint`)),1)]),B(A)?(M(),x(`a`,{key:0,class:`btn btn-main`,href:B(A)},H(B(z)(`me.loginDiscord`)),9,bo)):m(``,!0)])):N.value===`now`&&B(p)&&!B(p).voice_channel?(M(),x(`div`,xo,[D(r,{icon:`volume-xmark`}),a(`div`,null,H(B(z)(`np.notInVoice`)),1)])):m(``,!0),D(ta)]),(M(),x(`main`,{key:me.value,ref_key:`mainEl`,ref:P,class:`main`},[N.value===`now`?(M(),x(_,{key:0},[de.value?(M(),u(Vt,{key:0,current:j.value,onClose:n[1]||=e=>le.value=!1},null,8,[`current`])):B(C)?m(``,!0):(M(),u(Yi,{key:1,onSearch:n[2]||=e=>te(`search`)}))],64)):(M(),u(ve(B(l)[N.value]),{key:1}))]))],2),D(ze),a(`div`,{class:ke([`toast`,{on:B(Un)}]),"aria-hidden":`true`},H(B(Hn)),3)],64)}}}),Co={key:1,class:`gate`},wo={key:1},To=w(E({__name:`ActivityGate`,setup(e){let t=v(()=>{let e=`act.err.${De.error}`;return e in he?z(e):z(`act.err.other`,{code:De.error||`?`})});R(()=>De.phase,e=>{e===`error`&&Bn(`${z(`act.failedTitle`)}: ${t.value}`,{assertive:!0})});function n(){Oe()}return k(()=>{Ae&&(Oe(),window.addEventListener(`pagehide`,C))}),A(()=>window.removeEventListener(`pagehide`,C)),(e,r)=>!B(Ae)||B(De).phase===`ready`?(M(),u(So,{key:0})):(M(),x(`main`,Co,[B(De).phase===`error`?(M(),x(_,{key:0},[a(`h1`,null,H(B(z)(`act.failedTitle`)),1),a(`p`,null,H(t.value),1),a(`button`,{type:`button`,class:`btn btn-main`,onClick:n},H(B(z)(`act.retry`)),1)],64)):(M(),x(`p`,wo,H(B(z)(`act.connecting`)),1))]))}}),[[`__scopeId`,`data-v-1ccaba3c`]]),Eo=P(null),Do=0,Oo=0;function ko(){return Do++,()=>{Do--}}function Ao(e){try{return window.confirm(e)}catch{return!1}}function jo(e){let t=typeof e==`string`?{message:e}:e;return Do===0?Promise.resolve(Ao(t.message)):(Eo.value?.resolve(!1),new Promise(e=>{let n=!1,r={...t,id:++Oo,resolve:t=>{n||(n=!0,Eo.value===r&&(Eo.value=null),e(t))}};Eo.value=r}))}function Mo(){return{confirm:jo}}var No=[`aria-labelledby`,`aria-describedby`],Po={method:`dialog`},Fo=[`id`],Io=[`id`],Lo={class:`do`},Ro=w(E({__name:`ConfirmDialog`,setup(e){let t=L(),n=L(),r=L(null),i=te(),o=te(),s;k(()=>{s=ko()}),A(()=>{s?.(),r.value?.resolve(!1)}),R(Eo,async e=>{if(!e)return;r.value=e,await d();let i=t.value;if(!i)e.resolve(Ao(e.message));else if(i.open)n.value?.focus();else{i.returnValue=``;try{i.showModal()}catch{e.resolve(Ao(e.message))}}});function c(){let e=t.value,n=e?.returnValue===`confirm`;e&&(e.returnValue=``),r.value?.resolve(n)}return(e,s)=>(M(),x(`dialog`,{ref_key:`dlg`,ref:t,class:`ask`,"aria-labelledby":B(i),"aria-describedby":r.value?.title?B(o):void 0,onClose:c},[a(`form`,Po,[a(`h2`,{id:B(i)},H(r.value?.title||r.value?.message),9,Fo),r.value?.title?(M(),x(`p`,{key:0,id:B(o)},H(r.value.message),9,Io)):m(``,!0),a(`div`,Lo,[a(`button`,{ref_key:`cancelBtn`,ref:n,value:`cancel`,autofocus:``,class:`btn`},H(r.value?.cancelLabel||B(z)(`common.cancel`)),513),a(`button`,{value:`confirm`,class:ke([`btn btn-main`,{"is-danger":r.value?.destructive}])},H(r.value?.confirmLabel||B(z)(`common.confirm`)),3)])])],40,No))}}),[[`__scopeId`,`data-v-6f41867e`]]);function zo(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function Bo(e){if(Array.isArray(e))return e}function Vo(e){if(Array.isArray(e))return zo(e)}function Ho(e,t){if(!(e instanceof t))throw TypeError(`Cannot call a class as a function`)}function Uo(e,t){for(var n=0;n<t.length;n++){var r=t[n];r.enumerable=r.enumerable||!1,r.configurable=!0,`value`in r&&(r.writable=!0),Object.defineProperty(e,es(r.key),r)}}function Wo(e,t,n){return t&&Uo(e.prototype,t),n&&Uo(e,n),Object.defineProperty(e,"prototype",{writable:!1}),e}function Go(e,t){var n=typeof Symbol<`u`&&e[Symbol.iterator]||e[`@@iterator`];if(!n){if(Array.isArray(e)||(n=ns(e))||t&&e&&typeof e.length==`number`){n&&(e=n);var r=0,i=function(){};return{s:i,n:function(){return r>=e.length?{done:!0}:{done:!1,value:e[r++]}},e:function(e){throw e},f:i}}throw TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}var a,o=!0,s=!1;return{s:function(){n=n.call(e)},n:function(){var e=n.next();return o=e.done,e},e:function(e){s=!0,a=e},f:function(){try{o||n.return==null||n.return()}finally{if(s)throw a}}}}function K(e,t,n){return(t=es(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function Ko(e){if(typeof Symbol<`u`&&e[Symbol.iterator]!=null||e[`@@iterator`]!=null)return Array.from(e)}function qo(e,t){var n=e==null?null:typeof Symbol<`u`&&e[Symbol.iterator]||e[`@@iterator`];if(n!=null){var r,i,a,o,s=[],c=!0,l=!1;try{if(a=(n=n.call(e)).next,t===0){if(Object(n)!==n)return;c=!1}else for(;!(c=(r=a.call(n)).done)&&(s.push(r.value),s.length!==t);c=!0);}catch(e){l=!0,i=e}finally{try{if(!c&&n.return!=null&&(o=n.return(),Object(o)!==o))return}finally{if(l)throw i}}return s}}function Jo(){throw TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function Yo(){throw TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function Xo(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function q(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?Xo(Object(n),!0).forEach(function(t){K(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):Xo(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function Zo(e,t){return Bo(e)||qo(e,t)||ns(e,t)||Jo()}function Qo(e){return Vo(e)||Ko(e)||ns(e)||Yo()}function $o(e,t){if(typeof e!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t||`default`);if(typeof r!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function es(e){var t=$o(e,`string`);return typeof t==`symbol`?t:t+``}function ts(e){"@babel/helpers - typeof";return ts=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},ts(e)}function ns(e,t){if(e){if(typeof e==`string`)return zo(e,t);var n={}.toString.call(e).slice(8,-1);return n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`?Array.from(e):n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?zo(e,t):void 0}}var rs=function(){},is={},as={},os=null,ss={mark:rs,measure:rs};try{typeof window<`u`&&(is=window),typeof document<`u`&&(as=document),typeof MutationObserver<`u`&&(os=MutationObserver),typeof performance<`u`&&(ss=performance)}catch{}var cs=(is.navigator||{}).userAgent,ls=cs===void 0?``:cs,us=is,J=as,ds=os,fs=ss;us.document;var ps=!!J.documentElement&&!!J.head&&typeof J.addEventListener==`function`&&typeof J.createElement==`function`,ms=~ls.indexOf(`MSIE`)||~ls.indexOf(`Trident/`),hs,gs=/fa(k|kd|s|r|l|t|d|dr|dl|dt|b|slr|slpr|wsb|tl|ns|nds|es|gt|jr|jfr|jdr|usb|ufsb|udsb|cr|ss|sr|sl|st|sds|sdr|sdl|sdt|sldr|slpdr|pr|ms|vs)?[\-\ ]/,_s=/Font ?Awesome ?([567 ]*)(Solid|Regular|Light|Thin|Duotone|Brands|Free|Pro|Sharp Duotone|Sharp|Kit|Notdog Duo|Notdog|Chisel|Etch|Graphite|Thumbprint|Jelly Fill|Jelly Duo|Jelly|Utility|Utility Fill|Utility Duo|Slab Press|Slab|Slab Duo|Slab Press Duo|Pixel|Mosaic|Vellum|Whiteboard)?.*/i,vs={classic:{fa:`solid`,fas:`solid`,"fa-solid":`solid`,far:`regular`,"fa-regular":`regular`,fal:`light`,"fa-light":`light`,fat:`thin`,"fa-thin":`thin`,fab:`brands`,"fa-brands":`brands`},duotone:{fa:`solid`,fad:`solid`,"fa-solid":`solid`,"fa-duotone":`solid`,fadr:`regular`,"fa-regular":`regular`,fadl:`light`,"fa-light":`light`,fadt:`thin`,"fa-thin":`thin`},sharp:{fa:`solid`,fass:`solid`,"fa-solid":`solid`,fasr:`regular`,"fa-regular":`regular`,fasl:`light`,"fa-light":`light`,fast:`thin`,"fa-thin":`thin`},"sharp-duotone":{fa:`solid`,fasds:`solid`,"fa-solid":`solid`,fasdr:`regular`,"fa-regular":`regular`,fasdl:`light`,"fa-light":`light`,fasdt:`thin`,"fa-thin":`thin`},slab:{"fa-regular":`regular`,faslr:`regular`},"slab-press":{"fa-regular":`regular`,faslpr:`regular`},"slab-duo":{"fa-regular":`regular`,fasldr:`regular`},"slab-press-duo":{"fa-regular":`regular`,faslpdr:`regular`},thumbprint:{"fa-light":`light`,fatl:`light`},vellum:{"fa-solid":`solid`,favs:`solid`},pixel:{"fa-regular":`regular`,fapr:`regular`},mosaic:{"fa-solid":`solid`,fams:`solid`},whiteboard:{"fa-semibold":`semibold`,fawsb:`semibold`},notdog:{"fa-solid":`solid`,fans:`solid`},"notdog-duo":{"fa-solid":`solid`,fands:`solid`},etch:{"fa-solid":`solid`,faes:`solid`},graphite:{"fa-thin":`thin`,fagt:`thin`},jelly:{"fa-regular":`regular`,fajr:`regular`},"jelly-fill":{"fa-regular":`regular`,fajfr:`regular`},"jelly-duo":{"fa-regular":`regular`,fajdr:`regular`},chisel:{"fa-regular":`regular`,facr:`regular`},utility:{"fa-semibold":`semibold`,fausb:`semibold`},"utility-duo":{"fa-semibold":`semibold`,faudsb:`semibold`},"utility-fill":{"fa-semibold":`semibold`,faufsb:`semibold`}},ys={GROUP:`duotone-group`,SWAP_OPACITY:`swap-opacity`,PRIMARY:`primary`,SECONDARY:`secondary`},bs=[`fa-classic`,`fa-duotone`,`fa-sharp`,`fa-sharp-duotone`,`fa-thumbprint`,`fa-whiteboard`,`fa-notdog`,`fa-notdog-duo`,`fa-chisel`,`fa-etch`,`fa-graphite`,`fa-jelly`,`fa-jelly-fill`,`fa-jelly-duo`,`fa-slab`,`fa-slab-press`,`fa-slab-press-duo`,`fa-slab-duo`,`fa-mosaic`,`fa-pixel`,`fa-vellum`,`fa-utility`,`fa-utility-duo`,`fa-utility-fill`],Y=`classic`,xs=`duotone`,Ss=`sharp`,Cs=`sharp-duotone`,ws=`chisel`,Ts=`etch`,Es=`graphite`,Ds=`jelly`,Os=`jelly-duo`,ks=`jelly-fill`,As=`mosaic`,js=`notdog`,Ms=`notdog-duo`,Ns=`pixel`,Ps=`slab`,Fs=`slab-duo`,Is=`slab-press`,Ls=`slab-press-duo`,Rs=`thumbprint`,zs=`utility`,Bs=`utility-duo`,Vs=`utility-fill`,Hs=`vellum`,Us=`whiteboard`,Ws=`Classic`,Gs=`Duotone`,Ks=`Sharp`,qs=`Sharp Duotone`,Js=`Chisel`,Ys=`Etch`,Xs=`Graphite`,Zs=`Jelly`,Qs=`Jelly Duo`,$s=`Jelly Fill`,ec=`Mosaic`,tc=`Notdog`,nc=`Notdog Duo`,rc=`Pixel`,ic=`Slab`,ac=`Slab Duo`,oc=`Slab Press`,sc=`Slab Press Duo`,cc=`Thumbprint`,lc=`Utility`,uc=`Utility Duo`,dc=`Utility Fill`,fc=`Vellum`,pc=`Whiteboard`,mc=[Y,xs,Ss,Cs,ws,Ts,Es,Ds,Os,ks,As,js,Ms,Ns,Ps,Fs,Is,Ls,Rs,zs,Bs,Vs,Hs,Us];hs={},K(K(K(K(K(K(K(K(K(K(hs,Y,Ws),xs,Gs),Ss,Ks),Cs,qs),ws,Js),Ts,Ys),Es,Xs),Ds,Zs),Os,Qs),ks,$s),K(K(K(K(K(K(K(K(K(K(hs,As,ec),js,tc),Ms,nc),Ns,rc),Ps,ic),Fs,ac),Is,oc),Ls,sc),Rs,cc),zs,lc),K(K(K(K(hs,Bs,uc),Vs,dc),Hs,fc),Us,pc);var hc={classic:{900:`fas`,400:`far`,normal:`far`,300:`fal`,100:`fat`},duotone:{900:`fad`,400:`fadr`,300:`fadl`,100:`fadt`},sharp:{900:`fass`,400:`fasr`,300:`fasl`,100:`fast`},"sharp-duotone":{900:`fasds`,400:`fasdr`,300:`fasdl`,100:`fasdt`},slab:{400:`faslr`},"slab-press":{400:`faslpr`},"slab-duo":{400:`fasldr`},"slab-press-duo":{400:`faslpdr`},vellum:{900:`favs`},mosaic:{900:`fams`},pixel:{400:`fapr`},whiteboard:{600:`fawsb`},thumbprint:{300:`fatl`},notdog:{900:`fans`},"notdog-duo":{900:`fands`},etch:{900:`faes`},graphite:{100:`fagt`},chisel:{400:`facr`},jelly:{400:`fajr`},"jelly-fill":{400:`fajfr`},"jelly-duo":{400:`fajdr`},utility:{600:`fausb`},"utility-duo":{600:`faudsb`},"utility-fill":{600:`faufsb`}},gc={"Font Awesome 7 Free":{900:`fas`,400:`far`},"Font Awesome 7 Pro":{900:`fas`,400:`far`,normal:`far`,300:`fal`,100:`fat`},"Font Awesome 7 Brands":{400:`fab`,normal:`fab`},"Font Awesome 7 Duotone":{900:`fad`,400:`fadr`,normal:`fadr`,300:`fadl`,100:`fadt`},"Font Awesome 7 Sharp":{900:`fass`,400:`fasr`,normal:`fasr`,300:`fasl`,100:`fast`},"Font Awesome 7 Sharp Duotone":{900:`fasds`,400:`fasdr`,normal:`fasdr`,300:`fasdl`,100:`fasdt`},"Font Awesome 7 Jelly":{400:`fajr`,normal:`fajr`},"Font Awesome 7 Jelly Fill":{400:`fajfr`,normal:`fajfr`},"Font Awesome 7 Jelly Duo":{400:`fajdr`,normal:`fajdr`},"Font Awesome 7 Slab":{400:`faslr`,normal:`faslr`},"Font Awesome 7 Slab Press":{400:`faslpr`,normal:`faslpr`},"Font Awesome 7 Slab Duo":{400:`fasldr`,normal:`fasldr`},"Font Awesome 7 Slab Press Duo":{400:`faslpdr`,normal:`faslpdr`},"Font Awesome 7 Pixel":{400:`fapr`,normal:`fapr`},"Font Awesome 7 Mosaic":{900:`fams`,normal:`fams`},"Font Awesome 7 Vellum":{900:`favs`,normal:`favs`},"Font Awesome 7 Thumbprint":{300:`fatl`,normal:`fatl`},"Font Awesome 7 Notdog":{900:`fans`,normal:`fans`},"Font Awesome 7 Notdog Duo":{900:`fands`,normal:`fands`},"Font Awesome 7 Etch":{900:`faes`,normal:`faes`},"Font Awesome 7 Graphite":{100:`fagt`,normal:`fagt`},"Font Awesome 7 Chisel":{400:`facr`,normal:`facr`},"Font Awesome 7 Whiteboard":{600:`fawsb`,normal:`fawsb`},"Font Awesome 7 Utility":{600:`fausb`,normal:`fausb`},"Font Awesome 7 Utility Duo":{600:`faudsb`,normal:`faudsb`},"Font Awesome 7 Utility Fill":{600:`faufsb`,normal:`faufsb`}},_c=new Map([[`classic`,{defaultShortPrefixId:`fas`,defaultStyleId:`solid`,styleIds:[`solid`,`regular`,`light`,`thin`,`brands`],futureStyleIds:[],defaultFontWeight:900}],[`duotone`,{defaultShortPrefixId:`fad`,defaultStyleId:`solid`,styleIds:[`solid`,`regular`,`light`,`thin`],futureStyleIds:[],defaultFontWeight:900}],[`sharp`,{defaultShortPrefixId:`fass`,defaultStyleId:`solid`,styleIds:[`solid`,`regular`,`light`,`thin`],futureStyleIds:[],defaultFontWeight:900}],[`sharp-duotone`,{defaultShortPrefixId:`fasds`,defaultStyleId:`solid`,styleIds:[`solid`,`regular`,`light`,`thin`],futureStyleIds:[],defaultFontWeight:900}],[`chisel`,{defaultShortPrefixId:`facr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`etch`,{defaultShortPrefixId:`faes`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`graphite`,{defaultShortPrefixId:`fagt`,defaultStyleId:`thin`,styleIds:[`thin`],futureStyleIds:[],defaultFontWeight:100}],[`jelly`,{defaultShortPrefixId:`fajr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`jelly-duo`,{defaultShortPrefixId:`fajdr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`jelly-fill`,{defaultShortPrefixId:`fajfr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`mosaic`,{defaultShortPrefixId:`fams`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`notdog`,{defaultShortPrefixId:`fans`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`notdog-duo`,{defaultShortPrefixId:`fands`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`pixel`,{defaultShortPrefixId:`fapr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`slab`,{defaultShortPrefixId:`faslr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`slab-duo`,{defaultShortPrefixId:`fasldr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`slab-press`,{defaultShortPrefixId:`faslpr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`slab-press-duo`,{defaultShortPrefixId:`faslpdr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`thumbprint`,{defaultShortPrefixId:`fatl`,defaultStyleId:`light`,styleIds:[`light`],futureStyleIds:[],defaultFontWeight:300}],[`utility`,{defaultShortPrefixId:`fausb`,defaultStyleId:`semibold`,styleIds:[`semibold`],futureStyleIds:[],defaultFontWeight:600}],[`utility-duo`,{defaultShortPrefixId:`faudsb`,defaultStyleId:`semibold`,styleIds:[`semibold`],futureStyleIds:[],defaultFontWeight:600}],[`utility-fill`,{defaultShortPrefixId:`faufsb`,defaultStyleId:`semibold`,styleIds:[`semibold`],futureStyleIds:[],defaultFontWeight:600}],[`vellum`,{defaultShortPrefixId:`favs`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`whiteboard`,{defaultShortPrefixId:`fawsb`,defaultStyleId:`semibold`,styleIds:[`semibold`],futureStyleIds:[],defaultFontWeight:600}]]),vc={chisel:{regular:`facr`},classic:{brands:`fab`,light:`fal`,regular:`far`,solid:`fas`,thin:`fat`},duotone:{light:`fadl`,regular:`fadr`,solid:`fad`,thin:`fadt`},etch:{solid:`faes`},graphite:{thin:`fagt`},jelly:{regular:`fajr`},"jelly-duo":{regular:`fajdr`},"jelly-fill":{regular:`fajfr`},mosaic:{solid:`fams`},notdog:{solid:`fans`},"notdog-duo":{solid:`fands`},pixel:{regular:`fapr`},sharp:{light:`fasl`,regular:`fasr`,solid:`fass`,thin:`fast`},"sharp-duotone":{light:`fasdl`,regular:`fasdr`,solid:`fasds`,thin:`fasdt`},slab:{regular:`faslr`},"slab-duo":{regular:`fasldr`},"slab-press":{regular:`faslpr`},"slab-press-duo":{regular:`faslpdr`},thumbprint:{light:`fatl`},utility:{semibold:`fausb`},"utility-duo":{semibold:`faudsb`},"utility-fill":{semibold:`faufsb`},vellum:{solid:`favs`},whiteboard:{semibold:`fawsb`}},yc=[`fak`,`fa-kit`,`fakd`,`fa-kit-duotone`],bc={kit:{fak:`kit`,"fa-kit":`kit`},"kit-duotone":{fakd:`kit-duotone`,"fa-kit-duotone":`kit-duotone`}},xc=[`kit`];K(K({},`kit`,`Kit`),`kit-duotone`,`Kit Duotone`);var Sc={kit:{"fa-kit":`fak`},"kit-duotone":{"fa-kit-duotone":`fakd`}},Cc={"Font Awesome Kit":{400:`fak`,normal:`fak`},"Font Awesome Kit Duotone":{400:`fakd`,normal:`fakd`}},wc={kit:{fak:`fa-kit`},"kit-duotone":{fakd:`fa-kit-duotone`}},Tc={kit:{kit:`fak`},"kit-duotone":{"kit-duotone":`fakd`}},Ec,Dc={GROUP:`duotone-group`,SWAP_OPACITY:`swap-opacity`,PRIMARY:`primary`,SECONDARY:`secondary`},Oc=[`fa-classic`,`fa-duotone`,`fa-sharp`,`fa-sharp-duotone`,`fa-thumbprint`,`fa-whiteboard`,`fa-notdog`,`fa-notdog-duo`,`fa-chisel`,`fa-etch`,`fa-graphite`,`fa-jelly`,`fa-jelly-fill`,`fa-jelly-duo`,`fa-slab`,`fa-slab-press`,`fa-slab-press-duo`,`fa-slab-duo`,`fa-mosaic`,`fa-pixel`,`fa-vellum`,`fa-utility`,`fa-utility-duo`,`fa-utility-fill`];Ec={},K(K(K(K(K(K(K(K(K(K(Ec,`classic`,`Classic`),`duotone`,`Duotone`),`sharp`,`Sharp`),`sharp-duotone`,`Sharp Duotone`),`chisel`,`Chisel`),`etch`,`Etch`),`graphite`,`Graphite`),`jelly`,`Jelly`),`jelly-duo`,`Jelly Duo`),`jelly-fill`,`Jelly Fill`),K(K(K(K(K(K(K(K(K(K(Ec,`mosaic`,`Mosaic`),`notdog`,`Notdog`),`notdog-duo`,`Notdog Duo`),`pixel`,`Pixel`),`slab`,`Slab`),`slab-duo`,`Slab Duo`),`slab-press`,`Slab Press`),`slab-press-duo`,`Slab Press Duo`),`thumbprint`,`Thumbprint`),`utility`,`Utility`),K(K(K(K(Ec,`utility-duo`,`Utility Duo`),`utility-fill`,`Utility Fill`),`vellum`,`Vellum`),`whiteboard`,`Whiteboard`),K(K({},`kit`,`Kit`),`kit-duotone`,`Kit Duotone`);var kc={classic:{"fa-brands":`fab`,"fa-duotone":`fad`,"fa-light":`fal`,"fa-regular":`far`,"fa-solid":`fas`,"fa-thin":`fat`},duotone:{"fa-regular":`fadr`,"fa-light":`fadl`,"fa-thin":`fadt`},sharp:{"fa-solid":`fass`,"fa-regular":`fasr`,"fa-light":`fasl`,"fa-thin":`fast`},"sharp-duotone":{"fa-solid":`fasds`,"fa-regular":`fasdr`,"fa-light":`fasdl`,"fa-thin":`fasdt`},slab:{"fa-regular":`faslr`},"slab-press":{"fa-regular":`faslpr`},"slab-duo":{"fa-regular":`fasldr`},"slab-press-duo":{"fa-regular":`faslpdr`},pixel:{"fa-regular":`fapr`},mosaic:{"fa-solid":`fams`},vellum:{"fa-solid":`favs`},whiteboard:{"fa-semibold":`fawsb`},thumbprint:{"fa-light":`fatl`},notdog:{"fa-solid":`fans`},"notdog-duo":{"fa-solid":`fands`},etch:{"fa-solid":`faes`},graphite:{"fa-thin":`fagt`},jelly:{"fa-regular":`fajr`},"jelly-fill":{"fa-regular":`fajfr`},"jelly-duo":{"fa-regular":`fajdr`},chisel:{"fa-regular":`facr`},utility:{"fa-semibold":`fausb`},"utility-duo":{"fa-semibold":`faudsb`},"utility-fill":{"fa-semibold":`faufsb`}},Ac={classic:[`fas`,`far`,`fal`,`fat`,`fad`],duotone:[`fadr`,`fadl`,`fadt`],sharp:[`fass`,`fasr`,`fasl`,`fast`],"sharp-duotone":[`fasds`,`fasdr`,`fasdl`,`fasdt`],slab:[`faslr`],"slab-press":[`faslpr`],"slab-duo":[`fasldr`],"slab-press-duo":[`faslpdr`],pixel:[`fapr`],mosaic:[`fams`],vellum:[`favs`],whiteboard:[`fawsb`],thumbprint:[`fatl`],notdog:[`fans`],"notdog-duo":[`fands`],etch:[`faes`],graphite:[`fagt`],jelly:[`fajr`],"jelly-fill":[`fajfr`],"jelly-duo":[`fajdr`],chisel:[`facr`],utility:[`fausb`],"utility-duo":[`faudsb`],"utility-fill":[`faufsb`]},jc={classic:{fab:`fa-brands`,fad:`fa-duotone`,fal:`fa-light`,far:`fa-regular`,fas:`fa-solid`,fat:`fa-thin`},duotone:{fadr:`fa-regular`,fadl:`fa-light`,fadt:`fa-thin`},sharp:{fass:`fa-solid`,fasr:`fa-regular`,fasl:`fa-light`,fast:`fa-thin`},"sharp-duotone":{fasds:`fa-solid`,fasdr:`fa-regular`,fasdl:`fa-light`,fasdt:`fa-thin`},slab:{faslr:`fa-regular`},"slab-press":{faslpr:`fa-regular`},"slab-duo":{fasldr:`fa-regular`},"slab-press-duo":{faslpdr:`fa-regular`},pixel:{fapr:`fa-regular`},mosaic:{fams:`fa-solid`},vellum:{favs:`fa-solid`},whiteboard:{fawsb:`fa-semibold`},thumbprint:{fatl:`fa-light`},notdog:{fans:`fa-solid`},"notdog-duo":{fands:`fa-solid`},etch:{faes:`fa-solid`},graphite:{fagt:`fa-thin`},jelly:{fajr:`fa-regular`},"jelly-fill":{fajfr:`fa-regular`},"jelly-duo":{fajdr:`fa-regular`},chisel:{facr:`fa-regular`},utility:{fausb:`fa-semibold`},"utility-duo":{faudsb:`fa-semibold`},"utility-fill":{faufsb:`fa-semibold`}},Mc=`fa.fas.far.fal.fat.fad.fadr.fadl.fadt.fab.fass.fasr.fasl.fast.fasds.fasdr.fasdl.fasdt.faslr.faslpr.fasldr.faslpdr.fapr.fams.favs.fawsb.fatl.fans.fands.faes.fagt.fajr.fajfr.fajdr.facr.fausb.faudsb.faufsb`.split(`.`).concat(Oc,[`fa-solid`,`fa-regular`,`fa-light`,`fa-thin`,`fa-duotone`,`fa-brands`,`fa-semibold`]),Nc=[`solid`,`regular`,`light`,`thin`,`duotone`,`brands`,`semibold`],Pc=[1,2,3,4,5,6,7,8,9,10],Fc=Pc.concat([11,12,13,14,15,16,17,18,19,20]),Ic=[].concat(Qo(Object.keys(Ac)),Nc,[`aw`,`fw`,`pull-left`,`pull-right`],[`2xs`,`xs`,`sm`,`lg`,`xl`,`2xl`,`beat`,`beat-fade`,`border`,`bounce`,`buzz`,`canvas-square`,`canvas-roomy`,`fade`,`flip-360`,`flip-both`,`flip-horizontal`,`flip-vertical`,`flip`,`float`,`inverse`,`jello`,`layers`,`layers-bottom-left`,`layers-bottom-right`,`layers-counter`,`layers-text`,`layers-top-left`,`layers-top-right`,`li`,`pull-end`,`pull-start`,`pulse`,`rotate-180`,`rotate-270`,`rotate-90`,`rotate-by`,`shake`,`spin-pulse`,`spin-reverse`,`spin`,`spin-snap`,`spin-snap-4`,`spin-snap-8`,`stack-1x`,`stack-2x`,`stack`,`swing`,`ul`,`wag`,`width-auto`,`width-fixed`,Dc.GROUP,Dc.SWAP_OPACITY,Dc.PRIMARY,Dc.SECONDARY],Pc.map(function(e){return`${e}x`}),Fc.map(function(e){return`w-${e}`})),Lc={"Font Awesome 5 Free":{900:`fas`,400:`far`},"Font Awesome 5 Pro":{900:`fas`,400:`far`,normal:`far`,300:`fal`},"Font Awesome 5 Brands":{400:`fab`,normal:`fab`},"Font Awesome 5 Duotone":{900:`fad`}},Rc=`___FONT_AWESOME___`,zc=16,Bc=`fa`,Vc=`svg-inline--fa`,Hc=`data-fa-i2svg`,Uc=`data-fa-pseudo-element`,Wc=`data-fa-pseudo-element-pending`,Gc=`data-prefix`,Kc=`data-icon`,qc=`fontawesome-i2svg`,Jc=`async`,Yc=[`HTML`,`HEAD`,`STYLE`,`SCRIPT`],Xc=[`::before`,`::after`,`:before`,`:after`],Zc=function(){try{return!0}catch{return!1}}();function Qc(e){return new Proxy(e,{get:function(e,t){return t in e?e[t]:e[Y]}})}var $c=q({},vs);$c[Y]=q(q(q(q({},{"fa-duotone":`duotone`}),vs[Y]),bc.kit),bc[`kit-duotone`]);var el=Qc($c),tl=q({},vc);tl[Y]=q(q(q(q({},{duotone:`fad`}),tl[Y]),Tc.kit),Tc[`kit-duotone`]);var nl=Qc(tl),rl=q({},jc);rl[Y]=q(q({},rl[Y]),wc.kit);var il=Qc(rl),al=q({},kc);al[Y]=q(q({},al[Y]),Sc.kit),Qc(al);var ol=gs,sl=`fa-layers-text`,cl=_s;Qc(q({},hc));var ll=[`class`,`data-prefix`,`data-icon`,`data-fa-transform`,`data-fa-mask`],ul=ys,dl=[].concat(Qo(xc),Qo(Ic)),fl=us.FontAwesomeConfig||{};function pl(e){var t=J.querySelector(`script[`+e+`]`);if(t)return t.getAttribute(e)}function ml(e){return e===``?!0:e===`false`?!1:e===`true`||e}J&&typeof J.querySelector==`function`&&[[`data-family-prefix`,`familyPrefix`],[`data-css-prefix`,`cssPrefix`],[`data-family-default`,`familyDefault`],[`data-style-default`,`styleDefault`],[`data-replacement-class`,`replacementClass`],[`data-auto-replace-svg`,`autoReplaceSvg`],[`data-auto-add-css`,`autoAddCss`],[`data-search-pseudo-elements`,`searchPseudoElements`],[`data-search-pseudo-elements-warnings`,`searchPseudoElementsWarnings`],[`data-search-pseudo-elements-full-scan`,`searchPseudoElementsFullScan`],[`data-observe-mutations`,`observeMutations`],[`data-mutate-approach`,`mutateApproach`],[`data-keep-original-source`,`keepOriginalSource`],[`data-measure-performance`,`measurePerformance`],[`data-show-missing-icons`,`showMissingIcons`]].forEach(function(e){var t=Zo(e,2),n=t[0],r=t[1],i=ml(pl(n));i!=null&&(fl[r]=i)});var hl={styleDefault:`solid`,familyDefault:Y,cssPrefix:Bc,replacementClass:Vc,autoReplaceSvg:!0,autoAddCss:!0,searchPseudoElements:!1,searchPseudoElementsWarnings:!0,searchPseudoElementsFullScan:!1,observeMutations:!0,mutateApproach:`async`,keepOriginalSource:!0,measurePerformance:!1,showMissingIcons:!0};fl.familyPrefix&&(fl.cssPrefix=fl.familyPrefix);var gl=q(q({},hl),fl);gl.autoReplaceSvg||(gl.observeMutations=!1);var X={};Object.keys(hl).forEach(function(e){Object.defineProperty(X,e,{enumerable:!0,set:function(t){gl[e]=t,_l.forEach(function(e){return e(X)})},get:function(){return gl[e]}})}),Object.defineProperty(X,"familyPrefix",{enumerable:!0,set:function(e){gl.cssPrefix=e,_l.forEach(function(e){return e(X)})},get:function(){return gl.cssPrefix}}),us.FontAwesomeConfig=X;var _l=[];function vl(e){return _l.push(e),function(){_l.splice(_l.indexOf(e),1)}}var yl=zc,bl={size:16,x:0,y:0,rotate:0,flipX:!1,flipY:!1};function xl(e){if(e&&ps){var t=J.createElement(`style`);t.setAttribute(`type`,`text/css`),t.innerHTML=e;for(var n=J.head.childNodes,r=null,i=n.length-1;i>-1;i--){var a=n[i],o=(a.tagName||``).toUpperCase();[`STYLE`,`LINK`].indexOf(o)>-1&&(r=a)}return J.head.insertBefore(t,r),e}}var Sl=`0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ`;function Cl(){for(var e=12,t=``;e-->0;)t+=Sl[Math.random()*62|0];return t}function wl(e){for(var t=[],n=(e||[]).length>>>0;n--;)t[n]=e[n];return t}function Tl(e){return e.classList?wl(e.classList):(e.getAttribute(`class`)||``).split(` `).filter(function(e){return e})}function El(e){return`${e}`.replace(/&/g,`&amp;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}function Dl(e){return Object.keys(e||{}).reduce(function(t,n){return t+`${n}="${El(e[n])}" `},``).trim()}function Ol(e){return Object.keys(e||{}).reduce(function(t,n){return t+`${n}: ${e[n].trim()};`},``)}function kl(e){return e.size!==bl.size||e.x!==bl.x||e.y!==bl.y||e.rotate!==bl.rotate||e.flipX||e.flipY}function Al(e){var t=e.transform,n=e.containerWidth,r=e.iconWidth;return{outer:{transform:`translate(${n/2} 256)`},inner:{transform:`${`translate(${t.x*32}, ${t.y*32}) `} ${`scale(${t.size/16*(t.flipX?-1:1)}, ${t.size/16*(t.flipY?-1:1)}) `} ${`rotate(${t.rotate} 0 0)`}`},path:{transform:`translate(${r/2*-1} -256)`}}}function jl(e){var t=e.transform,n=e.width,r=n===void 0?zc:n,i=e.height,a=i===void 0?zc:i,o=e.startCentered,s=o!==void 0&&o,c=``;return c+=s&&ms?`translate(${t.x/yl-r/2}em, ${t.y/yl-a/2}em) `:s?`translate(calc(-50% + ${t.x/yl}em), calc(-50% + ${t.y/yl}em)) `:`translate(${t.x/yl}em, ${t.y/yl}em) `,c+=`scale(${t.size/yl*(t.flipX?-1:1)}, ${t.size/yl*(t.flipY?-1:1)}) `,c+=`rotate(${t.rotate}deg) `,c}var Ml=`:root, :host {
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
}`;function Nl(){var e=Bc,t=Vc,n=X.cssPrefix,r=X.replacementClass,i=Ml;if(n!==e||r!==t){var a=RegExp(`\\.${e}\\-`,`g`),o=RegExp(`\\--${e}\\-`,`g`),s=RegExp(`\\.${t}`,`g`);i=i.replace(a,`.${n}-`).replace(o,`--${n}-`).replace(s,`.${r}`)}return i}var Pl=!1;function Fl(){X.autoAddCss&&!Pl&&(xl(Nl()),Pl=!0)}var Il={mixout:function(){return{dom:{css:Nl,insertCss:Fl}}},hooks:function(){return{beforeDOMElementCreation:function(){Fl()},beforeI2svg:function(){Fl()}}}},Ll=us||{};Ll[Rc]||(Ll[Rc]={}),Ll[Rc].styles||(Ll[Rc].styles={}),Ll[Rc].hooks||(Ll[Rc].hooks={}),Ll[Rc].shims||(Ll[Rc].shims=[]);var Rl=Ll[Rc],zl=[],Bl=function(){J.removeEventListener(`DOMContentLoaded`,Bl),Vl=1,zl.map(function(e){return e()})},Vl=!1;ps&&(Vl=(J.documentElement.doScroll?/^loaded|^c/:/^loaded|^i|^c/).test(J.readyState),Vl||J.addEventListener(`DOMContentLoaded`,Bl));function Hl(e){ps&&(Vl?setTimeout(e,0):zl.push(e))}function Ul(e){var t=e.tag,n=e.attributes,r=n===void 0?{}:n,i=e.children,a=i===void 0?[]:i;return typeof e==`string`?El(e):`<${t} ${Dl(r)}>${a.map(Ul).join(``)}</${t}>`}function Wl(e,t,n){if(e&&e[t]&&e[t][n])return{prefix:t,iconName:n,icon:e[t][n]}}var Gl=function(e,t){return function(n,r,i,a){return e.call(t,n,r,i,a)}},Kl=function(e,t,n,r){var i=Object.keys(e),a=i.length,o=r===void 0?t:Gl(t,r),s,c,l;for(n===void 0?(s=1,l=e[i[0]]):(s=0,l=n);s<a;s++)c=i[s],l=o(l,e[c],c,e);return l};function ql(e){return Qo(e).length===1?e.codePointAt(0).toString(16):null}function Jl(e){return Object.keys(e).reduce(function(t,n){var r=e[n];return r.icon?t[r.iconName]=r.icon:t[n]=r,t},{})}function Yl(e,t){var n=(arguments.length>2&&arguments[2]!==void 0?arguments[2]:{}).skipHooks,r=n!==void 0&&n,i=Jl(t);typeof Rl.hooks.addPack==`function`&&!r?Rl.hooks.addPack(e,Jl(t)):Rl.styles[e]=q(q({},Rl.styles[e]||{}),i),e===`fas`&&Yl(`fa`,t)}var Xl=Rl.styles,Zl=Rl.shims,Ql=Object.keys(il),$l=Ql.reduce(function(e,t){return e[t]=Object.keys(il[t]),e},{}),eu=null,tu={},nu={},ru={},iu={},au={};function ou(e){return~dl.indexOf(e)}function su(e,t){var n=t.split(`-`),r=n[0],i=n.slice(1).join(`-`);return r===e&&i!==``&&!ou(i)?i:null}var cu=function(){var e=function(e){return Kl(Xl,function(t,n,r){return t[r]=Kl(n,e,{}),t},{})};tu=e(function(e,t,n){return t[3]&&(e[t[3]]=n),t[2]&&t[2].filter(function(e){return typeof e==`number`}).forEach(function(t){e[t.toString(16)]=n}),e}),nu=e(function(e,t,n){return e[n]=n,t[2]&&t[2].filter(function(e){return typeof e==`string`}).forEach(function(t){e[t]=n}),e}),au=e(function(e,t,n){var r=t[2];return e[n]=n,r.forEach(function(t){e[t]=n}),e});var t=`far`in Xl||X.autoFetchSvg,n=Kl(Zl,function(e,n){var r=n[0],i=n[1],a=n[2];return i===`far`&&!t&&(i=`fas`),typeof r==`string`&&(e.names[r]={prefix:i,iconName:a}),typeof r==`number`&&(e.unicodes[r.toString(16)]={prefix:i,iconName:a}),e},{names:{},unicodes:{}});ru=n.names,iu=n.unicodes,eu=_u(X.styleDefault,{family:X.familyDefault})};vl(function(e){eu=_u(e.styleDefault,{family:X.familyDefault})}),cu();function lu(e,t){return(tu[e]||{})[t]}function uu(e,t){return(nu[e]||{})[t]}function du(e,t){return(au[e]||{})[t]}function fu(e){return ru[e]||{prefix:null,iconName:null}}function pu(e){var t=iu[e],n=lu(`fas`,e);return t||(n?{prefix:`fas`,iconName:n}:null)||{prefix:null,iconName:null}}function mu(){return eu}var hu=function(){return{prefix:null,iconName:null,rest:[]}};function gu(e){var t=Y,n=Ql.reduce(function(e,t){return e[t]=`${X.cssPrefix}-${t}`,e},{});return mc.forEach(function(r){(e.includes(n[r])||e.some(function(e){return $l[r].includes(e)}))&&(t=r)}),t}function _u(e){var t=(arguments.length>1&&arguments[1]!==void 0?arguments[1]:{}).family,n=t===void 0?Y:t,r=el[n][e];if(n===xs&&!e)return`fad`;var i=nl[n][e]||nl[n][r],a=e in Rl.styles?e:null;return i||a||null}function vu(e){var t=[],n=null;return e.forEach(function(e){var r=su(X.cssPrefix,e);r?n=r:e&&t.push(e)}),{iconName:n,rest:t}}function yu(e){return e.sort().filter(function(e,t,n){return n.indexOf(e)===t})}var bu=Mc.concat(yc);function xu(e){var t=(arguments.length>1&&arguments[1]!==void 0?arguments[1]:{}).skipLookups,n=t!==void 0&&t,r=null,i=yu(e.filter(function(e){return bu.includes(e)})),a=yu(e.filter(function(e){return!bu.includes(e)})),o=Zo(i.filter(function(e){return r=e,!bs.includes(e)}),1)[0],s=o===void 0?null:o,c=gu(i),l=q(q({},vu(a)),{},{prefix:_u(s,{family:c})});return q(q(q({},l),Tu({values:e,family:c,styles:Xl,config:X,canonical:l,givenPrefix:r})),Su(n,r,l))}function Su(e,t,n){var r=n.prefix,i=n.iconName;if(e||!r||!i)return{prefix:r,iconName:i};var a=t===`fa`?fu(i):{},o=du(r,i);return i=a.iconName||o||i,r=a.prefix||r,r===`far`&&!Xl.far&&Xl.fas&&!X.autoFetchSvg&&(r=`fas`),{prefix:r,iconName:i}}var Cu=mc.filter(function(e){return e!==Y||e!==xs}),wu=Object.keys(jc).filter(function(e){return e!==Y}).map(function(e){return Object.keys(jc[e])}).flat();function Tu(e){var t=e.values,n=e.family,r=e.canonical,i=e.givenPrefix,a=i===void 0?``:i,o=e.styles,s=o===void 0?{}:o,c=e.config,l=c===void 0?{}:c,u=n===xs,d=t.includes(`fa-duotone`)||t.includes(`fad`),f=l.familyDefault===`duotone`,p=r.prefix===`fad`||r.prefix===`fa-duotone`;return!u&&(d||f||p)&&(r.prefix=`fad`),(t.includes(`fa-brands`)||t.includes(`fab`))&&(r.prefix=`fab`),!r.prefix&&Cu.includes(n)&&(Object.keys(s).find(function(e){return wu.includes(e)})||l.autoFetchSvg)&&(r.prefix=_c.get(n).defaultShortPrefixId,r.iconName=du(r.prefix,r.iconName)||r.iconName),(r.prefix===`fa`||a===`fa`)&&(r.prefix=mu()||`fas`),r}var Eu=function(){function e(){Ho(this,e),this.definitions={}}return Wo(e,[{key:`add`,value:function(){var e=this,t=[...arguments].reduce(this._pullDefinitions,{});Object.keys(t).forEach(function(n){e.definitions[n]=q(q({},e.definitions[n]||{}),t[n]),Yl(n,t[n]);var r=il[Y][n];r&&Yl(r,t[n]),cu()})}},{key:`reset`,value:function(){this.definitions={}}},{key:`_pullDefinitions`,value:function(e,t){var n=t.prefix&&t.iconName&&t.icon?{0:t}:t;return Object.keys(n).map(function(t){var r=n[t],i=r.prefix,a=r.iconName,o=r.icon,s=o[2];e[i]||(e[i]={}),s.length>0&&s.forEach(function(t){typeof t==`string`&&(e[i][t]=o)}),e[i][a]=o}),e}}])}(),Du=[],Ou={},ku={},Au=Object.keys(ku);function ju(e,t){var n=t.mixoutsTo;return Du=e,Ou={},Object.keys(ku).forEach(function(e){Au.indexOf(e)===-1&&delete ku[e]}),Du.forEach(function(e){var t=e.mixout?e.mixout():{};if(Object.keys(t).forEach(function(e){typeof t[e]==`function`&&(n[e]=t[e]),ts(t[e])===`object`&&Object.keys(t[e]).forEach(function(r){n[e]||(n[e]={}),n[e][r]=t[e][r]})}),e.hooks){var r=e.hooks();Object.keys(r).forEach(function(e){Ou[e]||(Ou[e]=[]),Ou[e].push(r[e])})}e.provides&&e.provides(ku)}),n}function Mu(e,t){var n=[...arguments].slice(2);return(Ou[e]||[]).forEach(function(e){t=e.apply(null,[t].concat(n))}),t}function Nu(e){var t=[...arguments].slice(1);(Ou[e]||[]).forEach(function(e){e.apply(null,t)})}function Pu(){var e=arguments[0],t=Array.prototype.slice.call(arguments,1);return ku[e]?ku[e].apply(null,t):void 0}function Fu(e){e.prefix===`fa`&&(e.prefix=`fas`);var t=e.iconName,n=e.prefix||mu();if(t)return t=du(n,t)||t,Wl(Iu.definitions,n,t)||Wl(Rl.styles,n,t)}var Iu=new Eu,Z={noAuto:function(){X.autoReplaceSvg=!1,X.observeMutations=!1,Nu(`noAuto`)},config:X,dom:{i2svg:function(){var e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};return ps?(Nu(`beforeI2svg`,e),Pu(`pseudoElements2svg`,e),Pu(`i2svg`,e)):Promise.reject(Error(`Operation requires a DOM of some kind.`))},watch:function(){var e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{},t=e.autoReplaceSvgRoot;X.autoReplaceSvg===!1&&(X.autoReplaceSvg=!0),X.observeMutations=!0,Hl(function(){Lu({autoReplaceSvgRoot:t}),Nu(`watch`,e)})}},parse:{icon:function(e){if(e===null)return null;if(ts(e)===`object`&&e.prefix&&e.iconName)return{prefix:e.prefix,iconName:du(e.prefix,e.iconName)||e.iconName};if(Array.isArray(e)&&e.length===2){var t=e[1].indexOf(`fa-`)===0?e[1].slice(3):e[1],n=_u(e[0]);return{prefix:n,iconName:du(n,t)||t}}if(typeof e==`string`&&(e.indexOf(`${X.cssPrefix}-`)>-1||e.match(ol))){var r=xu(e.split(` `),{skipLookups:!0});return{prefix:r.prefix||mu(),iconName:du(r.prefix,r.iconName)||r.iconName}}if(typeof e==`string`){var i=mu();return{prefix:i,iconName:du(i,e)||e}}}},library:Iu,findIconDefinition:Fu,toHtml:Ul},Lu=function(){var e=(arguments.length>0&&arguments[0]!==void 0?arguments[0]:{}).autoReplaceSvgRoot,t=e===void 0?J:e;(Object.keys(Rl.styles).length>0||X.autoFetchSvg)&&ps&&X.autoReplaceSvg&&Z.dom.i2svg({node:t})};function Ru(e,t){return Object.defineProperty(e,"abstract",{get:t}),Object.defineProperty(e,"html",{get:function(){return e.abstract.map(function(e){return Ul(e)})}}),Object.defineProperty(e,"node",{get:function(){if(ps){var t=J.createElement(`div`);return t.innerHTML=e.html,t.children}}}),e}function zu(e){var t=e.children,n=e.main,r=e.mask,i=e.attributes,a=e.styles,o=e.transform;if(kl(o)&&n.found&&!r.found){var s={x:n.width/n.height/2,y:.5};i.style=Ol(q(q({},a),{},{"transform-origin":`${s.x+o.x/16}em ${s.y+o.y/16}em`}))}return[{tag:`svg`,attributes:i,children:t}]}function Bu(e){var t=e.prefix,n=e.iconName,r=e.children,i=e.attributes,a=e.symbol,o=a===!0?`${t}-${X.cssPrefix}-${n}`:a;return[{tag:`svg`,attributes:{style:`display: none;`},children:[{tag:`symbol`,attributes:q(q({},i),{},{id:o}),children:r}]}]}function Vu(e){return[`aria-label`,`aria-labelledby`,`title`,`role`].some(function(t){return t in e})}function Hu(e){var t=e.icons,n=t.main,r=t.mask,i=e.prefix,a=e.iconName,o=e.transform,s=e.symbol,c=e.maskId,l=e.extra,u=e.watchable,d=u!==void 0&&u,f=r.found?r:n,p=f.width,m=f.height,h=[X.replacementClass,a?`${X.cssPrefix}-${a}`:``].filter(function(e){return l.classes.indexOf(e)===-1}).filter(function(e){return e!==``||!!e}).concat(l.classes).join(` `),g={children:[],attributes:q(q({},l.attributes),{},{"data-prefix":i,"data-icon":a,class:h,role:l.attributes.role||`img`,viewBox:`0 0 ${p} ${m}`})};!Vu(l.attributes)&&!l.attributes[`aria-hidden`]&&(g.attributes[`aria-hidden`]=`true`),d&&(g.attributes[Hc]=``);var _=q(q({},g),{},{prefix:i,iconName:a,main:n,mask:r,maskId:c,transform:o,symbol:s,styles:q({},l.styles)}),v=r.found&&n.found?Pu(`generateAbstractMask`,_)||{children:[],attributes:{}}:Pu(`generateAbstractIcon`,_)||{children:[],attributes:{}},y=v.children,b=v.attributes;return _.children=y,_.attributes=b,s?Bu(_):zu(_)}function Uu(e){var t=e.content,n=e.width,r=e.height,i=e.transform,a=e.extra,o=e.watchable,s=o!==void 0&&o,c=q(q({},a.attributes),{},{class:a.classes.join(` `)});s&&(c[Hc]=``);var l=q({},a.styles);kl(i)&&(l.transform=jl({transform:i,startCentered:!0,width:n,height:r}),l[`-webkit-transform`]=l.transform);var u=Ol(l);u.length>0&&(c.style=u);var d=[];return d.push({tag:`span`,attributes:c,children:[t]}),d}function Wu(e){var t=e.content,n=e.extra,r=q(q({},n.attributes),{},{class:n.classes.join(` `)}),i=Ol(n.styles);i.length>0&&(r.style=i);var a=[];return a.push({tag:`span`,attributes:r,children:[t]}),a}var Gu=Rl.styles;function Ku(e){var t=e[0],n=e[1],r=Zo(e.slice(4),1)[0],i=null;return i=Array.isArray(r)?{tag:`g`,attributes:{class:`${X.cssPrefix}-${ul.GROUP}`},children:[{tag:`path`,attributes:{class:`${X.cssPrefix}-${ul.SECONDARY}`,fill:`currentColor`,d:r[0]}},{tag:`path`,attributes:{class:`${X.cssPrefix}-${ul.PRIMARY}`,fill:`currentColor`,d:r[1]}}]}:{tag:`path`,attributes:{fill:`currentColor`,d:r}},{found:!0,width:t,height:n,icon:i}}var qu={found:!1,width:512,height:512};function Ju(e,t){!Zc&&!X.showMissingIcons&&e&&console.error(`Icon with name "${e}" and prefix "${t}" is missing.`)}function Yu(e,t){var n=t;return t===`fa`&&X.styleDefault!==null&&(t=mu()),new Promise(function(r,i){if(n===`fa`){var a=fu(e)||{};e=a.iconName||e,t=a.prefix||t}if(e&&t&&Gu[t]&&Gu[t][e]){var o=Gu[t][e];return r(Ku(o))}Ju(e,t),r(q(q({},qu),{},{icon:X.showMissingIcons&&e&&Pu(`missingIconAbstract`)||{}}))})}var Xu=function(){},Zu=X.measurePerformance&&fs&&fs.mark&&fs.measure?fs:{mark:Xu,measure:Xu},Qu=`FA "7.3.1"`,$u=function(e){return Zu.mark(`${Qu} ${e} begins`),function(){return ed(e)}},ed=function(e){Zu.mark(`${Qu} ${e} ends`),Zu.measure(`${Qu} ${e}`,`${Qu} ${e} begins`,`${Qu} ${e} ends`)},td={begin:$u,end:ed},nd=function(){};function rd(e){return typeof(e.getAttribute?e.getAttribute(Hc):null)==`string`}function id(e){var t=e.getAttribute?e.getAttribute(Gc):null,n=e.getAttribute?e.getAttribute(Kc):null;return t&&n}function ad(e){return e&&e.classList&&e.classList.contains&&e.classList.contains(X.replacementClass)}function od(){return X.autoReplaceSvg===!0?dd.replace:dd[X.autoReplaceSvg]||dd.replace}function sd(e){return J.createElementNS(`http://www.w3.org/2000/svg`,e)}function cd(e){return J.createElement(e)}function ld(e){var t=(arguments.length>1&&arguments[1]!==void 0?arguments[1]:{}).ceFn,n=t===void 0?e.tag===`svg`?sd:cd:t;if(typeof e==`string`)return J.createTextNode(e);var r=n(e.tag);return Object.keys(e.attributes||[]).forEach(function(t){r.setAttribute(t,e.attributes[t])}),(e.children||[]).forEach(function(e){r.appendChild(ld(e,{ceFn:n}))}),r}function ud(e){var t=` ${e.outerHTML} `;return t=`${t}Font Awesome fontawesome.com `,t}var dd={replace:function(e){var t=e[0];if(t.parentNode){if(e[1].forEach(function(e){t.parentNode.insertBefore(ld(e),t)}),t.getAttribute(Hc)===null&&X.keepOriginalSource){var n=J.createComment(ud(t));t.parentNode.replaceChild(n,t)}else t.remove()}},nest:function(e){var t=e[0],n=e[1];if(~Tl(t).indexOf(X.replacementClass))return dd.replace(e);var r=RegExp(`${X.cssPrefix}-.*`);if(delete n[0].attributes.id,n[0].attributes.class){var i=n[0].attributes.class.split(` `).reduce(function(e,t){return t===X.replacementClass||t.match(r)?e.toSvg.push(t):e.toNode.push(t),e},{toNode:[],toSvg:[]});n[0].attributes.class=i.toSvg.join(` `),i.toNode.length===0?t.removeAttribute(`class`):t.setAttribute(`class`,i.toNode.join(` `))}var a=n.map(function(e){return Ul(e)}).join(`
`);t.setAttribute(Hc,``),t.innerHTML=a}};function fd(e){e()}function pd(e,t){var n=typeof t==`function`?t:nd;if(e.length===0)n();else{var r=fd;X.mutateApproach===Jc&&(r=us.requestAnimationFrame||fd),r(function(){var t=od(),r=td.begin(`mutate`);e.map(t),r(),n()})}}var md=!1;function hd(){md=!0}function gd(){md=!1}var _d=null;function vd(e){if(ds&&X.observeMutations){var t=e.treeCallback,n=t===void 0?nd:t,r=e.nodeCallback,i=r===void 0?nd:r,a=e.pseudoElementsCallback,o=a===void 0?nd:a,s=e.observeMutationsRoot,c=s===void 0?J:s;_d=new ds(function(e){if(!md){var t=mu();wl(e).forEach(function(e){if(e.type===`childList`&&e.addedNodes.length>0&&!rd(e.addedNodes[0])&&(X.searchPseudoElements&&o(e.target),n(e.target)),e.type===`attributes`&&e.target.parentNode&&X.searchPseudoElements&&o([e.target],!0),e.type===`attributes`&&rd(e.target)&&~ll.indexOf(e.attributeName)){if(e.attributeName===`class`&&id(e.target)){var r=xu(Tl(e.target)),a=r.prefix,s=r.iconName;e.target.setAttribute(Gc,a||t),s&&e.target.setAttribute(Kc,s)}else ad(e.target)&&i(e.target)}})}}),ps&&_d.observe(c,{childList:!0,attributes:!0,characterData:!0,subtree:!0})}}function yd(){_d&&_d.disconnect()}function bd(e){var t=e.getAttribute(`style`),n=[];return t&&(n=t.split(`;`).reduce(function(e,t){var n=t.split(`:`),r=n[0],i=n.slice(1);return r&&i.length>0&&(e[r]=i.join(`:`).trim()),e},{})),n}function xd(e){var t=e.getAttribute(`data-prefix`),n=e.getAttribute(`data-icon`),r=e.innerText===void 0?``:e.innerText.trim(),i=xu(Tl(e));return i.prefix||=mu(),t&&n&&(i.prefix=t,i.iconName=n),i.iconName&&i.prefix||(i.prefix&&r.length>0&&(i.iconName=uu(i.prefix,e.innerText)||lu(i.prefix,ql(e.innerText))),!i.iconName&&X.autoFetchSvg&&e.firstChild&&e.firstChild.nodeType===Node.TEXT_NODE&&(i.iconName=e.firstChild.data)),i}function Sd(e){return wl(e.attributes).reduce(function(e,t){return e.name!==`class`&&e.name!==`style`&&(e[t.name]=t.value),e},{})}function Cd(){return{iconName:null,prefix:null,transform:bl,symbol:!1,mask:{iconName:null,prefix:null,rest:[]},maskId:null,extra:{classes:[],styles:{},attributes:{}}}}function wd(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{styleParser:!0},n=xd(e),r=n.iconName,i=n.prefix,a=n.rest,o=Sd(e),s=Mu(`parseNodeAttributes`,{},e);return q({iconName:r,prefix:i,transform:bl,mask:{iconName:null,prefix:null,rest:[]},maskId:null,symbol:!1,extra:{classes:a,styles:t.styleParser?bd(e):[],attributes:o}},s)}var Td=Rl.styles;function Ed(e){var t=X.autoReplaceSvg===`nest`?wd(e,{styleParser:!1}):wd(e);return~t.extra.classes.indexOf(sl)?Pu(`generateLayersText`,e,t):Pu(`generateSvgReplacementMutation`,e,t)}function Dd(){return[].concat(Qo(yc),Qo(Mc))}function Od(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:null;if(!ps)return Promise.resolve();var n=J.documentElement.classList,r=function(e){return n.add(`${qc}-${e}`)},i=function(e){return n.remove(`${qc}-${e}`)},a=X.autoFetchSvg?Dd():bs.concat(Object.keys(Td));a.includes(`fa`)||a.push(`fa`);var o=[`.${sl}:not([${Hc}])`].concat(a.map(function(e){return`.${e}:not([${Hc}])`})).join(`, `);if(o.length===0)return Promise.resolve();var s=[];try{s=wl(e.querySelectorAll(o))}catch{}if(s.length>0)r(`pending`),i(`complete`);else return Promise.resolve();var c=td.begin(`onTree`),l=s.reduce(function(e,t){try{var n=Ed(t);n&&e.push(n)}catch(e){Zc||e.name===`MissingIcon`&&console.error(e)}return e},[]);return new Promise(function(e,n){Promise.all(l).then(function(n){pd(n,function(){r(`active`),r(`complete`),i(`pending`),typeof t==`function`&&t(),c(),e()})}).catch(function(e){c(),n(e)})})}function kd(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:null;Ed(e).then(function(e){e&&pd([e],t)})}function Ad(e){return function(t){var n=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},r=(t||{}).icon?t:Fu(t||{}),i=n.mask;return i&&=(i||{}).icon?i:Fu(i||{}),e(r,q(q({},n),{},{mask:i}))}}var jd=function(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=t.transform,r=n===void 0?bl:n,i=t.symbol,a=i!==void 0&&i,o=t.mask,s=o===void 0?null:o,c=t.maskId,l=c===void 0?null:c,u=t.classes,d=u===void 0?[]:u,f=t.attributes,p=f===void 0?{}:f,m=t.styles,h=m===void 0?{}:m;if(e){var g=e.prefix,_=e.iconName,v=e.icon;return Ru(q({type:`icon`},e),function(){return Nu(`beforeDOMElementCreation`,{iconDefinition:e,params:t}),Hu({icons:{main:Ku(v),mask:s?Ku(s.icon):{found:!1,width:null,height:null,icon:{}}},prefix:g,iconName:_,transform:q(q({},bl),r),symbol:a,maskId:l,extra:{attributes:p,styles:h,classes:d}})})}},Md={mixout:function(){return{icon:Ad(jd)}},hooks:function(){return{mutationObserverCallbacks:function(e){return e.treeCallback=Od,e.nodeCallback=kd,e}}},provides:function(e){e.i2svg=function(e){var t=e.node,n=t===void 0?J:t,r=e.callback;return Od(n,r===void 0?function(){}:r)},e.generateSvgReplacementMutation=function(e,t){var n=t.iconName,r=t.prefix,i=t.transform,a=t.symbol,o=t.mask,s=t.maskId,c=t.extra;return new Promise(function(t,l){Promise.all([Yu(n,r),o.iconName?Yu(o.iconName,o.prefix):Promise.resolve({found:!1,width:512,height:512,icon:{}})]).then(function(o){var l=Zo(o,2),u=l[0],d=l[1];t([e,Hu({icons:{main:u,mask:d},prefix:r,iconName:n,transform:i,symbol:a,maskId:s,extra:c,watchable:!0})])}).catch(l)})},e.generateAbstractIcon=function(e){var t=e.children,n=e.attributes,r=e.main,i=e.transform,a=e.styles,o=Ol(a);o.length>0&&(n.style=o);var s;return kl(i)&&(s=Pu(`generateAbstractTransformGrouping`,{main:r,transform:i,containerWidth:r.width,iconWidth:r.width})),t.push(s||r.icon),{children:t,attributes:n}}}},Nd={mixout:function(){return{layer:function(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=t.classes,r=n===void 0?[]:n;return Ru({type:`layer`},function(){Nu(`beforeDOMElementCreation`,{assembler:e,params:t});var n=[];return e(function(e){Array.isArray(e)?e.map(function(e){n=n.concat(e.abstract)}):n=n.concat(e.abstract)}),[{tag:`span`,attributes:{class:[`${X.cssPrefix}-layers`].concat(Qo(r)).join(` `)},children:n}]})}}}},Pd={mixout:function(){return{counter:function(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=t.title,r=n===void 0?null:n,i=t.classes,a=i===void 0?[]:i,o=t.attributes,s=o===void 0?{}:o,c=t.styles,l=c===void 0?{}:c;return Ru({type:`counter`,content:e},function(){return Nu(`beforeDOMElementCreation`,{content:e,params:t}),Wu({content:e.toString(),title:r,extra:{attributes:s,styles:l,classes:[`${X.cssPrefix}-layers-counter`].concat(Qo(a))}})})}}}},Fd={mixout:function(){return{text:function(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=t.transform,r=n===void 0?bl:n,i=t.classes,a=i===void 0?[]:i,o=t.attributes,s=o===void 0?{}:o,c=t.styles,l=c===void 0?{}:c;return Ru({type:`text`,content:e},function(){return Nu(`beforeDOMElementCreation`,{content:e,params:t}),Uu({content:e,transform:q(q({},bl),r),extra:{attributes:s,styles:l,classes:[`${X.cssPrefix}-layers-text`].concat(Qo(a))}})})}}},provides:function(e){e.generateLayersText=function(e,t){var n=t.transform,r=t.extra,i=null,a=null;if(ms){var o=parseInt(getComputedStyle(e).fontSize,10),s=e.getBoundingClientRect();i=s.width/o,a=s.height/o}return Promise.resolve([e,Uu({content:e.innerHTML,width:i,height:a,transform:n,extra:r,watchable:!0})])}}},Id=RegExp(`"`,`ug`),Ld=[1105920,1112319],Rd=q(q(q(q({},{FontAwesome:{normal:`fas`,400:`fas`}}),gc),Lc),Cc),zd=Object.keys(Rd).reduce(function(e,t){return e[t.toLowerCase()]=Rd[t],e},{}),Bd=Object.keys(zd).reduce(function(e,t){var n=zd[t];return e[t]=n[900]||Qo(Object.entries(n))[0][1],e},{});function Vd(e){return ql(Qo(e.replace(Id,``))[0]||``)}function Hd(e){var t=e.getPropertyValue(`font-feature-settings`).includes(`ss01`),n=e.getPropertyValue(`content`).replace(Id,``),r=n.codePointAt(0),i=r>=Ld[0]&&r<=Ld[1],a=n.length===2&&n[0]===n[1];return i||a||t}function Ud(e,t){var n=e.replace(/^['"]|['"]$/g,``).toLowerCase(),r=parseInt(t),i=isNaN(r)?`normal`:r;return(zd[n]||{})[i]||Bd[n]}function Wd(e,t){var n=`${Wc}${t.replace(`:`,`-`)}`;return new Promise(function(r,i){if(e.getAttribute(n)!==null)return r();var a=wl(e.children).filter(function(e){return e.getAttribute(Uc)===t})[0],o=us.getComputedStyle(e,t),s=o.getPropertyValue(`font-family`),c=s.match(cl),l=o.getPropertyValue(`font-weight`),u=o.getPropertyValue(`content`);if(a&&!c)return e.removeChild(a),r();if(c&&u!==`none`&&u!==``){var d=o.getPropertyValue(`content`),f=Ud(s,l),p=Vd(d),m=c[0].startsWith(`FontAwesome`),h=Hd(o),g=lu(f,p),_=g;if(m){var v=pu(p);v.iconName&&v.prefix&&(g=v.iconName,f=v.prefix)}if(g&&!h&&(!a||a.getAttribute(Gc)!==f||a.getAttribute(Kc)!==_)){e.setAttribute(n,_),a&&e.removeChild(a);var y=Cd(),b=y.extra;b.attributes[Uc]=t,Yu(g,f).then(function(i){var a=Hu(q(q({},y),{},{icons:{main:i,mask:hu()},prefix:f,iconName:_,extra:b,watchable:!0})),o=J.createElementNS(`http://www.w3.org/2000/svg`,`svg`);t===`::before`?e.insertBefore(o,e.firstChild):e.appendChild(o),o.outerHTML=a.map(function(e){return Ul(e)}).join(`
`),e.removeAttribute(n),r()}).catch(i)}else r()}else r()})}function Gd(e){return Promise.all([Wd(e,`::before`),Wd(e,`::after`)])}function Kd(e){return e.parentNode!==document.head&&!~Yc.indexOf(e.tagName.toUpperCase())&&!e.getAttribute(Uc)&&(!e.parentNode||e.parentNode.tagName!==`svg`)}var qd=function(e){return!!e&&Xc.some(function(t){return e.includes(t)})},Jd=function(e){if(!e)return[];var t=new Set,n=e.split(/,(?![^()]*\))/).map(function(e){return e.trim()});n=n.flatMap(function(e){return e.includes(`(`)?e:e.split(`,`).map(function(e){return e.trim()})});var r=Go(n),i;try{for(r.s();!(i=r.n()).done;){var a=i.value;if(qd(a)){var o=Xc.reduce(function(e,t){return e.replace(t,``)},a);o!==``&&o!==`*`&&t.add(o)}}}catch(e){r.e(e)}finally{r.f()}return t};function Yd(e){var t=arguments.length>1&&arguments[1]!==void 0&&arguments[1];if(ps){var n;if(t)n=e;else if(X.searchPseudoElementsFullScan)n=e.querySelectorAll(`*`);else{var r=new Set,i=Go(document.styleSheets),a;try{for(i.s();!(a=i.n()).done;){var o=a.value;try{var s=Go(o.cssRules),c;try{for(s.s();!(c=s.n()).done;){var l=c.value,u=Go(Jd(l.selectorText)),d;try{for(u.s();!(d=u.n()).done;){var f=d.value;r.add(f)}}catch(e){u.e(e)}finally{u.f()}}}catch(e){s.e(e)}finally{s.f()}}catch(e){X.searchPseudoElementsWarnings&&console.warn(`Font Awesome: cannot parse stylesheet: ${o.href} (${e.message})
If it declares any Font Awesome CSS pseudo-elements, they will not be rendered as SVG icons. Add crossorigin="anonymous" to the <link>, enable searchPseudoElementsFullScan for slower but more thorough DOM parsing, or suppress this warning by setting searchPseudoElementsWarnings to false.`)}}}catch(e){i.e(e)}finally{i.f()}if(!r.size)return;var p=Array.from(r).join(`, `);try{n=e.querySelectorAll(p)}catch{}}return new Promise(function(e,t){var r=wl(n).filter(Kd).map(Gd),i=td.begin(`searchPseudoElements`);hd(),Promise.all(r).then(function(){i(),gd(),e()}).catch(function(){i(),gd(),t()})})}}var Xd={hooks:function(){return{mutationObserverCallbacks:function(e){return e.pseudoElementsCallback=Yd,e}}},provides:function(e){e.pseudoElements2svg=function(e){var t=e.node,n=t===void 0?J:t;X.searchPseudoElements&&Yd(n)}}},Zd=!1,Qd={mixout:function(){return{dom:{unwatch:function(){hd(),Zd=!0}}}},hooks:function(){return{bootstrap:function(){vd(Mu(`mutationObserverCallbacks`,{}))},noAuto:function(){yd()},watch:function(e){var t=e.observeMutationsRoot;Zd?gd():vd(Mu(`mutationObserverCallbacks`,{observeMutationsRoot:t}))}}}},$d=function(e){return e.toLowerCase().split(` `).reduce(function(e,t){var n=t.toLowerCase().split(`-`),r=n[0],i=n.slice(1).join(`-`);if(r&&i===`h`)return e.flipX=!0,e;if(r&&i===`v`)return e.flipY=!0,e;if(i=parseFloat(i),isNaN(i))return e;switch(r){case`grow`:e.size+=i;break;case`shrink`:e.size-=i;break;case`left`:e.x-=i;break;case`right`:e.x+=i;break;case`up`:e.y-=i;break;case`down`:e.y+=i;break;case`rotate`:e.rotate+=i}return e},{size:16,x:0,y:0,flipX:!1,flipY:!1,rotate:0})},ef={mixout:function(){return{parse:{transform:function(e){return $d(e)}}}},hooks:function(){return{parseNodeAttributes:function(e,t){var n=t.getAttribute(`data-fa-transform`);return n&&(e.transform=$d(n)),e}}},provides:function(e){e.generateAbstractTransformGrouping=function(e){var t=e.main,n=e.transform,r=e.containerWidth,i=e.iconWidth,a={outer:{transform:`translate(${r/2} 256)`},inner:{transform:`${`translate(${n.x*32}, ${n.y*32}) `} ${`scale(${n.size/16*(n.flipX?-1:1)}, ${n.size/16*(n.flipY?-1:1)}) `} ${`rotate(${n.rotate} 0 0)`}`},path:{transform:`translate(${i/2*-1} -256)`}};return{tag:`g`,attributes:q({},a.outer),children:[{tag:`g`,attributes:q({},a.inner),children:[{tag:t.icon.tag,children:t.icon.children,attributes:q(q({},t.icon.attributes),a.path)}]}]}}}},tf={x:0,y:0,width:`100%`,height:`100%`};function nf(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!0;return e.attributes&&(e.attributes.fill||t)&&(e.attributes.fill=`black`),e}function rf(e){return e.tag===`g`?e.children:[e]}ju([Il,Md,Nd,Pd,Fd,Xd,Qd,ef,{hooks:function(){return{parseNodeAttributes:function(e,t){var n=t.getAttribute(`data-fa-mask`),r=n?xu(n.split(` `).map(function(e){return e.trim()})):hu();return r.prefix||=mu(),e.mask=r,e.maskId=t.getAttribute(`data-fa-mask-id`),e}}},provides:function(e){e.generateAbstractMask=function(e){var t=e.children,n=e.attributes,r=e.main,i=e.mask,a=e.maskId,o=e.transform,s=r.width,c=r.icon,l=i.width,u=i.icon,d=Al({transform:o,containerWidth:l,iconWidth:s}),f={tag:`rect`,attributes:q(q({},tf),{},{fill:`white`})},p=c.children?{children:c.children.map(nf)}:{},m={tag:`g`,attributes:q({},d.inner),children:[nf(q({tag:c.tag,attributes:q(q({},c.attributes),d.path)},p))]},h={tag:`g`,attributes:q({},d.outer),children:[m]},g=`mask-${a||Cl()}`,_=`clip-${a||Cl()}`,v={tag:`mask`,attributes:q(q({},tf),{},{id:g,maskUnits:`userSpaceOnUse`,maskContentUnits:`userSpaceOnUse`}),children:[f,h]},y={tag:`defs`,children:[{tag:`clipPath`,attributes:{id:_},children:rf(u)},v]};return t.push(y,{tag:`rect`,attributes:q({fill:`currentColor`,"clip-path":`url(#${_})`,mask:`url(#${g})`},tf)}),{children:t,attributes:n}}}},{provides:function(e){var t=!1;us.matchMedia&&(t=us.matchMedia(`(prefers-reduced-motion: reduce)`).matches),e.missingIconAbstract=function(){var e=[],n={fill:`currentColor`},r={attributeType:`XML`,repeatCount:`indefinite`,dur:`2s`};e.push({tag:`path`,attributes:q(q({},n),{},{d:`M156.5,447.7l-12.6,29.5c-18.7-9.5-35.9-21.2-51.5-34.9l22.7-22.7C127.6,430.5,141.5,440,156.5,447.7z M40.6,272H8.5 c1.4,21.2,5.4,41.7,11.7,61.1L50,321.2C45.1,305.5,41.8,289,40.6,272z M40.6,240c1.4-18.8,5.2-37,11.1-54.1l-29.5-12.6 C14.7,194.3,10,216.7,8.5,240H40.6z M64.3,156.5c7.8-14.9,17.2-28.8,28.1-41.5L69.7,92.3c-13.7,15.6-25.5,32.8-34.9,51.5 L64.3,156.5z M397,419.6c-13.9,12-29.4,22.3-46.1,30.4l11.9,29.8c20.7-9.9,39.8-22.6,56.9-37.6L397,419.6z M115,92.4 c13.9-12,29.4-22.3,46.1-30.4l-11.9-29.8c-20.7,9.9-39.8,22.6-56.8,37.6L115,92.4z M447.7,355.5c-7.8,14.9-17.2,28.8-28.1,41.5 l22.7,22.7c13.7-15.6,25.5-32.9,34.9-51.5L447.7,355.5z M471.4,272c-1.4,18.8-5.2,37-11.1,54.1l29.5,12.6 c7.5-21.1,12.2-43.5,13.6-66.8H471.4z M321.2,462c-15.7,5-32.2,8.2-49.2,9.4v32.1c21.2-1.4,41.7-5.4,61.1-11.7L321.2,462z M240,471.4c-18.8-1.4-37-5.2-54.1-11.1l-12.6,29.5c21.1,7.5,43.5,12.2,66.8,13.6V471.4z M462,190.8c5,15.7,8.2,32.2,9.4,49.2h32.1 c-1.4-21.2-5.4-41.7-11.7-61.1L462,190.8z M92.4,397c-12-13.9-22.3-29.4-30.4-46.1l-29.8,11.9c9.9,20.7,22.6,39.8,37.6,56.9 L92.4,397z M272,40.6c18.8,1.4,36.9,5.2,54.1,11.1l12.6-29.5C317.7,14.7,295.3,10,272,8.5V40.6z M190.8,50 c15.7-5,32.2-8.2,49.2-9.4V8.5c-21.2,1.4-41.7,5.4-61.1,11.7L190.8,50z M442.3,92.3L419.6,115c12,13.9,22.3,29.4,30.5,46.1 l29.8-11.9C470,128.5,457.3,109.4,442.3,92.3z M397,92.4l22.7-22.7c-15.6-13.7-32.8-25.5-51.5-34.9l-12.6,29.5 C370.4,72.1,384.4,81.5,397,92.4z`})});var i=q(q({},r),{},{attributeName:`opacity`}),a={tag:`circle`,attributes:q(q({},n),{},{cx:`256`,cy:`364`,r:`28`}),children:[]};return t||a.children.push({tag:`animate`,attributes:q(q({},r),{},{attributeName:`r`,values:`28;14;28;28;14;28;`})},{tag:`animate`,attributes:q(q({},i),{},{values:`1;0;1;1;0;1;`})}),e.push(a),e.push({tag:`path`,attributes:q(q({},n),{},{opacity:`1`,d:`M263.7,312h-16c-6.6,0-12-5.4-12-12c0-71,77.4-63.9,77.4-107.8c0-20-17.8-40.2-57.4-40.2c-29.1,0-44.3,9.6-59.2,28.7 c-3.9,5-11.1,6-16.2,2.4l-13.1-9.2c-5.6-3.9-6.9-11.8-2.6-17.2c21.2-27.2,46.4-44.7,91.2-44.7c52.3,0,97.4,29.8,97.4,80.2 c0,67.6-77.4,63.5-77.4,107.8C275.7,306.6,270.3,312,263.7,312z`}),children:t?[]:[{tag:`animate`,attributes:q(q({},i),{},{values:`1;0;0;0;0;1;`})}]}),t||e.push({tag:`path`,attributes:q(q({},n),{},{opacity:`0`,d:`M232.5,134.5l7,168c0.3,6.4,5.6,11.5,12,11.5h9c6.4,0,11.7-5.1,12-11.5l7-168c0.3-6.8-5.2-12.5-12-12.5h-23 C237.7,122,232.2,127.7,232.5,134.5z`}),children:[{tag:`animate`,attributes:q(q({},i),{},{values:`0;0;1;1;0;0;`})}]}),{tag:`g`,attributes:{class:`missing`},children:e}}}},{hooks:function(){return{parseNodeAttributes:function(e,t){var n=t.getAttribute(`data-fa-symbol`);return e.symbol=n===null?!1:n===``||n,e}}}}],{mixoutsTo:Z}),Z.noAuto;var af=Z.config,of=Z.library;Z.dom;var sf=Z.parse;Z.findIconDefinition,Z.toHtml;var cf=Z.icon;Z.layer;var lf=Z.text;Z.counter;var uf={prefix:`fas`,iconName:`microphone-slash`,icon:[576,512,[],`f131`,`M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9L424.7 358.8C458.9 324.2 480 276.6 480 224l0-40c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 40c0 39.3-15.7 74.9-41.3 100.9L356.8 291C373.6 273.7 384 250 384 224l0-128c0-53-43-96-96-96s-96 43-96 96l0 30.2-151-151zm298.3 434l-41.4-41.4c-3.3 .2-6.5 .3-9.8 .3-79.5 0-144-64.5-144-144l0-10.2-43.6-43.6c-2.8 3.9-4.4 8.7-4.4 13.8l0 40c0 97.9 73.3 178.7 168 190.5l0 49.5-48 0c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-48 0 0-49.5c9.3-1.2 18.4-3 27.3-5.4z`]},df={prefix:`fas`,iconName:`ear-deaf`,icon:[512,512,[`deaf`,`deafness`,`hard-of-hearing`],`f2a4`,`M502.6 54.6l-40 40c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l40-40c12.5-12.5 32.8-12.5 45.3 0s12.5 32.8 0 45.3zm-320 320l-128 128c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l128-128c12.5-12.5 32.8-12.5 45.3 0s12.5 32.8 0 45.3zM240 128c-57.6 0-105.1 43.6-111.3 99.5-1.9 17.6-17.8 30.2-35.3 28.3s-30.2-17.8-28.3-35.3c9.7-88 84.3-156.5 174.9-156.5 97.2 0 176 78.8 176 176 0 46-17.7 87.9-46.6 119.3-12 13-17.4 24.8-17.4 34.7l0 6.1c0 61.9-50.1 112-112 112-17.7 0-32-14.3-32-32s14.3-32 32-32c26.5 0 48-21.5 48-48l0-6.1c0-32.9 17.4-59.6 34.4-78 18.4-20 29.6-46.6 29.6-75.9 0-61.9-50.1-112-112-112zm0 80c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 13.3-10.7 24-24 24s-24-10.7-24-24c0-17.7-14.3-32-32-32z`]},ff={prefix:`fas`,iconName:`ellipsis`,icon:[448,512,[`ellipsis-h`],`f141`,`M0 256a56 56 0 1 1 112 0 56 56 0 1 1 -112 0zm168 0a56 56 0 1 1 112 0 56 56 0 1 1 -112 0zm224-56a56 56 0 1 1 0 112 56 56 0 1 1 0-112z`]},pf={prefix:`fas`,iconName:`magnifying-glass`,icon:[512,512,[128269,`search`],`f002`,`M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z`]},mf={prefix:`fas`,iconName:`floppy-disk`,icon:[448,512,[128190,128426,`save`],`f0c7`,`M64 32C28.7 32 0 60.7 0 96L0 416c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-242.7c0-17-6.7-33.3-18.7-45.3L352 50.7C340 38.7 323.7 32 306.7 32L64 32zm32 96c0-17.7 14.3-32 32-32l160 0c17.7 0 32 14.3 32 32l0 64c0 17.7-14.3 32-32 32l-160 0c-17.7 0-32-14.3-32-32l0-64zM224 288a64 64 0 1 1 0 128 64 64 0 1 1 0-128z`]},hf={prefix:`fas`,iconName:`angle-left`,icon:[256,512,[8249],`f104`,`M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 214.6 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z`]},gf={prefix:`fas`,iconName:`heart`,icon:[512,512,[128153,128154,128155,128156,128420,129293,129294,129505,9829,10084,61578],`f004`,`M241 87.1l15 20.7 15-20.7C296 52.5 336.2 32 378.9 32 452.4 32 512 91.6 512 165.1l0 2.6c0 112.2-139.9 242.5-212.9 298.2-12.4 9.4-27.6 14.1-43.1 14.1s-30.8-4.6-43.1-14.1C139.9 410.2 0 279.9 0 167.7l0-2.6C0 91.6 59.6 32 133.1 32 175.8 32 216 52.5 241 87.1z`]},_f={prefix:`fas`,iconName:`infinity`,icon:[640,512,[8734,9854],`f534`,`M0 256c0-88.4 71.6-160 160-160 50.4 0 97.8 23.7 128 64l32 42.7 32-42.7c30.2-40.3 77.6-64 128-64 88.4 0 160 71.6 160 160S568.4 416 480 416c-50.4 0-97.8-23.7-128-64l-32-42.7-32 42.7c-30.2 40.3-77.6 64-128 64-88.4 0-160-71.6-160-160zm280 0l-43.2-57.6c-18.1-24.2-46.6-38.4-76.8-38.4-53 0-96 43-96 96s43 96 96 96c30.2 0 58.7-14.2 76.8-38.4L280 256zm80 0l43.2 57.6c18.1 24.2 46.6 38.4 76.8 38.4 53 0 96-43 96-96s-43-96-96-96c-30.2 0-58.7 14.2-76.8 38.4L360 256z`]},vf={prefix:`fas`,iconName:`repeat`,icon:[512,512,[128257],`f363`,`M470.6 118.6c12.5-12.5 12.5-32.8 0-45.3l-64-64c-9.2-9.2-22.9-11.9-34.9-6.9S352 19.1 352 32l0 32-160 0C86 64 0 150 0 256 0 273.7 14.3 288 32 288s32-14.3 32-32c0-70.7 57.3-128 128-128l160 0 0 32c0 12.9 7.8 24.6 19.8 29.6s25.7 2.2 34.9-6.9l64-64zM41.4 393.4c-12.5 12.5-12.5 32.8 0 45.3l64 64c9.2 9.2 22.9 11.9 34.9 6.9S160 492.9 160 480l0-32 160 0c106 0 192-86 192-192 0-17.7-14.3-32-32-32s-32 14.3-32 32c0 70.7-57.3 128-128 128l-160 0 0-32c0-12.9-7.8-24.6-19.8-29.6s-25.7-2.2-34.9 6.9l-64 64z`]},yf={prefix:`fas`,iconName:`file-import`,icon:[384,512,[`arrow-right-to-file`],`f56f`,`M64 0C28.7 0 0 28.7 0 64l0 240 182.1 0-31-31c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l72 72c9.4 9.4 9.4 24.6 0 33.9l-72 72c-9.4 9.4-24.6 9.4-33.9 0s-9.4-24.6 0-33.9l31-31-182.1 0 0 96c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-277.5c0-17-6.7-33.3-18.7-45.3L258.7 18.7C246.7 6.7 230.5 0 213.5 0L64 0zM325.5 176L232 176c-13.3 0-24-10.7-24-24L208 58.5 325.5 176z`]},bf={prefix:`fas`,iconName:`microphone`,icon:[384,512,[],`f130`,`M192 0C139 0 96 43 96 96l0 128c0 53 43 96 96 96s96-43 96-96l0-128c0-53-43-96-96-96zM48 184c0-13.3-10.7-24-24-24S0 170.7 0 184l0 40c0 97.9 73.3 178.7 168 190.5l0 49.5-48 0c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-48 0 0-49.5c94.7-11.8 168-92.6 168-190.5l0-40c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 40c0 79.5-64.5 144-144 144S48 303.5 48 224l0-40z`]},xf={prefix:`fas`,iconName:`sun`,icon:[576,512,[9728],`f185`,`M288-32c8.4 0 16.3 4.4 20.6 11.7L364.1 72.3 468.9 46c8.2-2 16.9 .4 22.8 6.3S500 67 498 75.1l-26.3 104.7 92.7 55.5c7.2 4.3 11.7 12.2 11.7 20.6s-4.4 16.3-11.7 20.6L471.7 332.1 498 436.8c2 8.2-.4 16.9-6.3 22.8S477 468 468.9 466l-104.7-26.3-55.5 92.7c-4.3 7.2-12.2 11.7-20.6 11.7s-16.3-4.4-20.6-11.7L211.9 439.7 107.2 466c-8.2 2-16.8-.4-22.8-6.3S76 445 78 436.8l26.2-104.7-92.6-55.5C4.4 272.2 0 264.4 0 256s4.4-16.3 11.7-20.6L104.3 179.9 78 75.1c-2-8.2 .3-16.8 6.3-22.8S99 44 107.2 46l104.7 26.2 55.5-92.6 1.8-2.6c4.5-5.7 11.4-9.1 18.8-9.1zm0 144a144 144 0 1 0 0 288 144 144 0 1 0 0-288zm0 240a96 96 0 1 1 0-192 96 96 0 1 1 0 192z`]},Sf={prefix:`fas`,iconName:`angle-right`,icon:[256,512,[8250],`f105`,`M247.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L179.2 256 41.9 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160z`]},Cf={prefix:`fas`,iconName:`thumbtack`,icon:[384,512,[128204,128392,`thumb-tack`],`f08d`,`M32 32C32 14.3 46.3 0 64 0L320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-29.5 0 10.3 134.1c37.1 21.2 65.8 56.4 78.2 99.7l3.8 13.4c2.8 9.7 .8 20-5.2 28.1S362 352 352 352L32 352c-10 0-19.5-4.7-25.5-12.7s-8-18.4-5.2-28.1L5 297.8c12.4-43.3 41-78.5 78.2-99.7L93.5 64 64 64C46.3 64 32 49.7 32 32zM160 400l64 0 0 112c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-112z`]},wf={prefix:`fas`,iconName:`folder`,icon:[512,512,[128193,128447,61716,`folder-blank`],`f07b`,`M64 448l384 0c35.3 0 64-28.7 64-64l0-240c0-35.3-28.7-64-64-64L298.7 80c-6.9 0-13.7-2.2-19.2-6.4L241.1 44.8C230 36.5 216.5 32 202.7 32L64 32C28.7 32 0 60.7 0 96L0 384c0 35.3 28.7 64 64 64z`]},Tf={prefix:`fas`,iconName:`backward-step`,icon:[384,512,[`step-backward`],`f048`,`M363 36.8c-12.9-7-28.7-6.3-41 1.8L64 208.1 64 64c0-17.7-14.3-32-32-32S0 46.3 0 64L0 448c0 17.7 14.3 32 32 32s32-14.3 32-32l0-144.1 258 169.6c12.3 8.1 28 8.8 41 1.8s21-20.5 21-35.2l0-368c0-14.7-8.1-28.2-21-35.2z`]},Ef={prefix:`fas`,iconName:`arrow-turn-up`,icon:[384,512,[`level-up`],`f148`,`M32 448c-17.7 0-32 14.3-32 32s14.3 32 32 32l96 0c53 0 96-43 96-96l0-306.7 73.4 73.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-128-128c-12.5-12.5-32.8-12.5-45.3 0l-128 128c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 416c0 17.7-14.3 32-32 32l-96 0z`]},Df={prefix:`fas`,iconName:`gear`,icon:[512,512,[9881,`cog`],`f013`,`M195.1 9.5C198.1-5.3 211.2-16 226.4-16l59.8 0c15.2 0 28.3 10.7 31.3 25.5L332 79.5c14.1 6 27.3 13.7 39.3 22.8l67.8-22.5c14.4-4.8 30.2 1.2 37.8 14.4l29.9 51.8c7.6 13.2 4.9 29.8-6.5 39.9L447 233.3c.9 7.4 1.3 15 1.3 22.7s-.5 15.3-1.3 22.7l53.4 47.5c11.4 10.1 14 26.8 6.5 39.9l-29.9 51.8c-7.6 13.1-23.4 19.2-37.8 14.4l-67.8-22.5c-12.1 9.1-25.3 16.7-39.3 22.8l-14.4 69.9c-3.1 14.9-16.2 25.5-31.3 25.5l-59.8 0c-15.2 0-28.3-10.7-31.3-25.5l-14.4-69.9c-14.1-6-27.2-13.7-39.3-22.8L73.5 432.3c-14.4 4.8-30.2-1.2-37.8-14.4L5.8 366.1c-7.6-13.2-4.9-29.8 6.5-39.9l53.4-47.5c-.9-7.4-1.3-15-1.3-22.7s.5-15.3 1.3-22.7L12.3 185.8c-11.4-10.1-14-26.8-6.5-39.9L35.7 94.1c7.6-13.2 23.4-19.2 37.8-14.4l67.8 22.5c12.1-9.1 25.3-16.7 39.3-22.8L195.1 9.5zM256.3 336a80 80 0 1 0 -.6-160 80 80 0 1 0 .6 160z`]},Of={prefix:`fas`,iconName:`circle-question`,icon:[512,512,[62108,`question-circle`],`f059`,`M256 512a256 256 0 1 0 0-512 256 256 0 1 0 0 512zm0-336c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 47.2-36 67.2-56 74.5l0 3.8c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-8.1c0-20.5 14.8-35.2 30.1-40.2 6.4-2.1 13.2-5.5 18.2-10.3 4.3-4.2 7.7-10 7.7-19.6 0-17.7-14.3-32-32-32zM224 368a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z`]},kf={prefix:`fas`,iconName:`right-from-bracket`,icon:[512,512,[`sign-out-alt`],`f2f5`,`M505 273c9.4-9.4 9.4-24.6 0-33.9L361 95c-6.9-6.9-17.2-8.9-26.2-5.2S320 102.3 320 112l0 80-112 0c-26.5 0-48 21.5-48 48l0 32c0 26.5 21.5 48 48 48l112 0 0 80c0 9.7 5.8 18.5 14.8 22.2s19.3 1.7 26.2-5.2L505 273zM160 96c17.7 0 32-14.3 32-32s-14.3-32-32-32L96 32C43 32 0 75 0 128L0 384c0 53 43 96 96 96l64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0c-17.7 0-32-14.3-32-32l0-256c0-17.7 14.3-32 32-32l64 0z`]},Af={prefix:`fas`,iconName:`play`,icon:[448,512,[9654],`f04b`,`M91.2 36.9c-12.4-6.8-27.4-6.5-39.6 .7S32 57.9 32 72l0 368c0 14.1 7.5 27.2 19.6 34.4s27.2 7.5 39.6 .7l336-184c12.8-7 20.8-20.5 20.8-35.1s-8-28.1-20.8-35.1l-336-184z`]},jf={prefix:`fas`,iconName:`trash-can`,icon:[448,512,[61460,`trash-alt`],`f2ed`,`M136.7 5.9C141.1-7.2 153.3-16 167.1-16l113.9 0c13.8 0 26 8.8 30.4 21.9L320 32 416 32c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l96 0 8.7-26.1zM32 144l384 0 0 304c0 35.3-28.7 64-64 64L96 512c-35.3 0-64-28.7-64-64l0-304zm88 64c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24z`]},Mf={prefix:`fas`,iconName:`check`,icon:[448,512,[10003,10004],`f00c`,`M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z`]},Nf={prefix:`fas`,iconName:`sliders`,icon:[512,512,[`sliders-h`],`f1de`,`M32 64C14.3 64 0 78.3 0 96s14.3 32 32 32l86.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48L480 128c17.7 0 32-14.3 32-32s-14.3-32-32-32L265.3 64C253 35.7 224.8 16 192 16s-61 19.7-73.3 48L32 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l246.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48l54.7 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-54.7 0c-12.3-28.3-40.5-48-73.3-48s-61 19.7-73.3 48L32 224zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l54.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48L480 448c17.7 0 32-14.3 32-32s-14.3-32-32-32l-246.7 0c-12.3-28.3-40.5-48-73.3-48s-61 19.7-73.3 48L32 384z`]},Pf={prefix:`fas`,iconName:`forward-step`,icon:[384,512,[`step-forward`],`f051`,`M21 36.8c12.9-7 28.7-6.3 41 1.8L320 208.1 320 64c0-17.7 14.3-32 32-32s32 14.3 32 32l0 384c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-144.1-258 169.6c-12.3 8.1-28 8.8-41 1.8S0 454.7 0 440L0 72C0 57.3 8.1 43.8 21 36.8z`]},Ff={prefix:`fas`,iconName:`server`,icon:[448,512,[],`f233`,`M64 32C28.7 32 0 60.7 0 96l0 64c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-64c0-35.3-28.7-64-64-64L64 32zm216 72a24 24 0 1 1 0 48 24 24 0 1 1 0-48zm56 24a24 24 0 1 1 48 0 24 24 0 1 1 -48 0zM64 288c-35.3 0-64 28.7-64 64l0 64c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-64c0-35.3-28.7-64-64-64L64 288zm216 72a24 24 0 1 1 0 48 24 24 0 1 1 0-48zm56 24a24 24 0 1 1 48 0 24 24 0 1 1 -48 0z`]},If={prefix:`fas`,iconName:`user`,icon:[448,512,[128100,62144,62470,`user-alt`,`user-large`],`f007`,`M224 248a120 120 0 1 0 0-240 120 120 0 1 0 0 240zm-29.7 56C95.8 304 16 383.8 16 482.3 16 498.7 29.3 512 45.7 512l356.6 0c16.4 0 29.7-13.3 29.7-29.7 0-98.5-79.8-178.3-178.3-178.3l-59.4 0z`]},Lf={prefix:`fas`,iconName:`volume-xmark`,icon:[576,512,[`volume-mute`,`volume-times`],`f6a9`,`M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM367 175c-9.4 9.4-9.4 24.6 0 33.9l47 47-47 47c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l47-47 47 47c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-47-47 47-47c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-47 47-47-47c-9.4-9.4-24.6-9.4-33.9 0z`]},Rf={prefix:`fas`,iconName:`arrow-right`,icon:[512,512,[8594],`f061`,`M502.6 278.6c12.5-12.5 12.5-32.8 0-45.3l-160-160c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L402.7 224 32 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l370.7 0-105.4 105.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l160-160z`]},zf={prefix:`fas`,iconName:`xmark`,icon:[384,512,[128473,10005,10006,10060,215,`close`,`multiply`,`remove`,`times`],`f00d`,`M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z`]},Bf={prefix:`fas`,iconName:`file-lines`,icon:[384,512,[128441,128462,61686,`file-alt`,`file-text`],`f15c`,`M0 64C0 28.7 28.7 0 64 0L213.5 0c17 0 33.3 6.7 45.3 18.7L365.3 125.3c12 12 18.7 28.3 18.7 45.3L384 448c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 64zm208-5.5l0 93.5c0 13.3 10.7 24 24 24L325.5 176 208 58.5zM120 256c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z`]},Vf={prefix:`fas`,iconName:`moon`,icon:[512,512,[127769,9214],`f186`,`M256 0C114.6 0 0 114.6 0 256S114.6 512 256 512c68.8 0 131.3-27.2 177.3-71.4 7.3-7 9.4-17.9 5.3-27.1s-13.7-14.9-23.8-14.1c-4.9 .4-9.8 .6-14.8 .6-101.6 0-184-82.4-184-184 0-72.1 41.5-134.6 102.1-164.8 9.1-4.5 14.3-14.3 13.1-24.4S322.6 8.5 312.7 6.3C294.4 2.2 275.4 0 256 0z`]},Hf={prefix:`fas`,iconName:`pen`,icon:[512,512,[128394],`f304`,`M352.9 21.2L308 66.1 445.9 204 490.8 159.1C504.4 145.6 512 127.2 512 108s-7.6-37.6-21.2-51.1L455.1 21.2C441.6 7.6 423.2 0 404 0s-37.6 7.6-51.1 21.2zM274.1 100L58.9 315.1c-10.7 10.7-18.5 24.1-22.6 38.7L.9 481.6c-2.3 8.3 0 17.3 6.2 23.4s15.1 8.5 23.4 6.2l127.8-35.5c14.6-4.1 27.9-11.8 38.7-22.6L412 237.9 274.1 100z`]},Uf={prefix:`fas`,iconName:`rotate-right`,icon:[512,512,[`redo-alt`,`rotate-forward`],`f2f9`,`M488 192l-144 0c-9.7 0-18.5-5.8-22.2-14.8s-1.7-19.3 5.2-26.2l46.7-46.7c-75.3-58.6-184.3-53.3-253.5 15.9-75 75-75 196.5 0 271.5s196.5 75 271.5 0c8.2-8.2 15.5-16.9 21.9-26.1 10.1-14.5 30.1-18 44.6-7.9s18 30.1 7.9 44.6c-8.5 12.2-18.2 23.8-29.1 34.7-100 100-262.1 100-362 0S-25 175 75 75c94.3-94.3 243.7-99.6 344.3-16.2L471 7c6.9-6.9 17.2-8.9 26.2-5.2S512 14.3 512 24l0 144c0 13.3-10.7 24-24 24z`]},Wf={prefix:`fas`,iconName:`microphone-lines`,icon:[384,512,[127897,`microphone-alt`],`f3c9`,`M96 96c0-53 43-96 96-96 50.3 0 91.6 38.7 95.7 88L232 88c-13.3 0-24 10.7-24 24s10.7 24 24 24l56 0 0 48-56 0c-13.3 0-24 10.7-24 24s10.7 24 24 24l55.7 0c-4.1 49.3-45.3 88-95.7 88-53 0-96-43-96-96L96 96zM24 160c13.3 0 24 10.7 24 24l0 40c0 79.5 64.5 144 144 144s144-64.5 144-144l0-40c0-13.3 10.7-24 24-24s24 10.7 24 24l0 40c0 97.9-73.3 178.7-168 190.5l0 49.5 48 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-144 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l48 0 0-49.5C73.3 402.7 0 321.9 0 224l0-40c0-13.3 10.7-24 24-24z`]},Gf={prefix:`fas`,iconName:`volume-low`,icon:[448,512,[128264,`volume-down`],`f027`,`M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM380.6 181.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z`]},Kf={prefix:`fas`,iconName:`chart-simple`,icon:[512,512,[],`e473`,`M192 80c0-26.5 21.5-48 48-48l32 0c26.5 0 48 21.5 48 48l0 352c0 26.5-21.5 48-48 48l-32 0c-26.5 0-48-21.5-48-48l0-352zM0 272c0-26.5 21.5-48 48-48l32 0c26.5 0 48 21.5 48 48l0 160c0 26.5-21.5 48-48 48l-32 0c-26.5 0-48-21.5-48-48L0 272zM432 96l32 0c26.5 0 48 21.5 48 48l0 288c0 26.5-21.5 48-48 48l-32 0c-26.5 0-48-21.5-48-48l0-288c0-26.5 21.5-48 48-48z`]},qf={prefix:`fas`,iconName:`angle-down`,icon:[384,512,[8964],`f107`,`M169.4 374.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 306.7 54.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z`]},Jf={prefix:`fas`,iconName:`triangle-exclamation`,icon:[512,512,[9888,`exclamation-triangle`,`warning`],`f071`,`M256 0c14.7 0 28.2 8.1 35.2 21l216 400c6.7 12.4 6.4 27.4-.8 39.5S486.1 480 472 480L40 480c-14.1 0-27.2-7.4-34.4-19.5s-7.5-27.1-.8-39.5l216-400c7-12.9 20.5-21 35.2-21zm0 352a32 32 0 1 0 0 64 32 32 0 1 0 0-64zm0-192c-18.2 0-32.7 15.5-31.4 33.7l7.4 104c.9 12.5 11.4 22.3 23.9 22.3 12.6 0 23-9.7 23.9-22.3l7.4-104c1.3-18.2-13.1-33.7-31.4-33.7z`]},Yf={prefix:`fas`,iconName:`lock`,icon:[384,512,[128274],`f023`,`M128 96l0 64 128 0 0-64c0-35.3-28.7-64-64-64s-64 28.7-64 64zM64 160l0-64C64 25.3 121.3-32 192-32S320 25.3 320 96l0 64c35.3 0 64 28.7 64 64l0 224c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 224c0-35.3 28.7-64 64-64z`]},Xf={prefix:`fas`,iconName:`volume-high`,icon:[640,512,[128266,`volume-up`],`f028`,`M533.6 32.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C557.5 113.8 592 180.8 592 256s-34.5 142.2-88.7 186.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C598.5 426.7 640 346.2 640 256S598.5 85.2 533.6 32.5zM473.1 107c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C475.3 170.7 496 210.9 496 256s-20.7 85.3-53.2 111.8c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5c43.2-35.2 70.9-88.9 70.9-149s-27.7-113.8-70.9-149zm-60.5 74.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C393.1 227.6 400 241 400 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C434.1 312.9 448 286.1 448 256s-13.9-56.9-35.4-74.5zM80 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L128 160 80 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48z`]},Zf={prefix:`fas`,iconName:`download`,icon:[448,512,[],`f019`,`M256 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 210.7-41.4-41.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l96 96c12.5 12.5 32.8 12.5 45.3 0l96-96c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 242.7 256 32zM64 320c-35.3 0-64 28.7-64 64l0 32c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-32c0-35.3-28.7-64-64-64l-46.9 0-56.6 56.6c-31.2 31.2-81.9 31.2-113.1 0L110.9 320 64 320zm304 56a24 24 0 1 1 0 48 24 24 0 1 1 0-48z`]},Qf={prefix:`fas`,iconName:`globe`,icon:[512,512,[127760],`f0ac`,`M351.9 280l-190.9 0c2.9 64.5 17.2 123.9 37.5 167.4 11.4 24.5 23.7 41.8 35.1 52.4 11.2 10.5 18.9 12.2 22.9 12.2s11.7-1.7 22.9-12.2c11.4-10.6 23.7-28 35.1-52.4 20.3-43.5 34.6-102.9 37.5-167.4zM160.9 232l190.9 0C349 167.5 334.7 108.1 314.4 64.6 303 40.2 290.7 22.8 279.3 12.2 268.1 1.7 260.4 0 256.4 0s-11.7 1.7-22.9 12.2c-11.4 10.6-23.7 28-35.1 52.4-20.3 43.5-34.6 102.9-37.5 167.4zm-48 0C116.4 146.4 138.5 66.9 170.8 14.7 78.7 47.3 10.9 131.2 1.5 232l111.4 0zM1.5 280c9.4 100.8 77.2 184.7 169.3 217.3-32.3-52.2-54.4-131.7-57.9-217.3L1.5 280zm398.4 0c-3.5 85.6-25.6 165.1-57.9 217.3 92.1-32.7 159.9-116.5 169.3-217.3l-111.4 0zm111.4-48C501.9 131.2 434.1 47.3 342 14.7 374.3 66.9 396.4 146.4 399.9 232l111.4 0z`]},$f={prefix:`fas`,iconName:`music`,icon:[512,512,[127925],`f001`,`M468 7c7.6 6.1 12 15.3 12 25l0 304c0 44.2-43 80-96 80s-96-35.8-96-80 43-80 96-80c11.2 0 22 1.6 32 4.6l0-116.7-224 49.8 0 206.3c0 44.2-43 80-96 80s-96-35.8-96-80 43-80 96-80c11.2 0 22 1.6 32 4.6L128 96c0-15 10.4-28 25.1-31.2l288-64c9.5-2.1 19.4 .2 27 6.3z`]},ep={prefix:`fas`,iconName:`shuffle`,icon:[512,512,[128256,`random`],`f074`,`M403.8 34.4c12-5 25.7-2.2 34.9 6.9l64 64c6 6 9.4 14.1 9.4 22.6s-3.4 16.6-9.4 22.6l-64 64c-9.2 9.2-22.9 11.9-34.9 6.9S384 204.9 384 192l0-32-32 0c-10.1 0-19.6 4.7-25.6 12.8l-32.4 43.2-40-53.3 21.2-28.3C293.3 110.2 321.8 96 352 96l32 0 0-32c0-12.9 7.8-24.6 19.8-29.6zM154 296l40 53.3-21.2 28.3C154.7 401.8 126.2 416 96 416l-64 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l64 0c10.1 0 19.6-4.7 25.6-12.8L154 296zM438.6 470.6c-9.2 9.2-22.9 11.9-34.9 6.9S384 460.9 384 448l0-32-32 0c-30.2 0-58.7-14.2-76.8-38.4L121.6 172.8c-6-8.1-15.5-12.8-25.6-12.8l-64 0c-17.7 0-32-14.3-32-32S14.3 96 32 96l64 0c30.2 0 58.7 14.2 76.8 38.4L326.4 339.2c6 8.1 15.5 12.8 25.6 12.8l32 0 0-32c0-12.9 7.8-24.6 19.8-29.6s25.7-2.2 34.9 6.9l64 64c6 6 9.4 14.1 9.4 22.6s-3.4 16.6-9.4 22.6l-64 64z`]},tp={prefix:`fas`,iconName:`plus`,icon:[448,512,[10133,61543,`add`],`2b`,`M256 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 160-160 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l160 0 0 160c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160 160 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-160 0 0-160z`]},np={prefix:`fas`,iconName:`copy`,icon:[448,512,[],`f0c5`,`M192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-200.6c0-17.4-7.1-34.1-19.7-46.2L370.6 17.8C358.7 6.4 342.8 0 326.3 0L192 0zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-16-64 0 0 16-192 0 0-256 16 0 0-64-16 0z`]},rp={prefix:`fas`,iconName:`tag`,icon:[512,512,[127991],`f02b`,`M32.5 96l0 149.5c0 17 6.7 33.3 18.7 45.3l192 192c25 25 65.5 25 90.5 0L483.2 333.3c25-25 25-65.5 0-90.5l-192-192C279.2 38.7 263 32 246 32L96.5 32c-35.3 0-64 28.7-64 64zm112 16a32 32 0 1 1 0 64 32 32 0 1 1 0-64z`]},ip={prefix:`fas`,iconName:`compact-disc`,icon:[512,512,[128191,128192,128440],`f51f`,`M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm256 32a32 32 0 1 1 0-64 32 32 0 1 1 0 64zm-96-32a96 96 0 1 0 192 0 96 96 0 1 0 -192 0zm-56-16c0-32.4 16.3-66.6 42.8-93.2S207.6 104 240 104c13.3 0 24-10.7 24-24s-10.7-24-24-24c-47.9 0-93.7 23.5-127.1 56.9S56 192.1 56 240c0 13.3 10.7 24 24 24s24-10.7 24-24z`]},ap={prefix:`fas`,iconName:`arrow-up-right-from-square`,icon:[512,512,[`external-link`],`f08e`,`M320 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l82.7 0-201.4 201.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L448 109.3 448 192c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160c0-17.7-14.3-32-32-32L320 0zM80 96C35.8 96 0 131.8 0 176L0 432c0 44.2 35.8 80 80 80l256 0c44.2 0 80-35.8 80-80l0-80c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 80c0 8.8-7.2 16-16 16L80 448c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l80 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L80 96z`]},op={prefix:`fas`,iconName:`angle-up`,icon:[384,512,[8963],`f106`,`M169.4 137.4c12.5-12.5 32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L192 205.3 54.6 342.6c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l160-160z`]},sp={prefix:`fas`,iconName:`pause`,icon:[384,512,[9208],`f04c`,`M48 32C21.5 32 0 53.5 0 80L0 432c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48L48 32zm224 0c-26.5 0-48 21.5-48 48l0 352c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48l-64 0z`]},cp={prefix:`fas`,iconName:`bars`,icon:[448,512,[`navicon`],`f0c9`,`M0 96C0 78.3 14.3 64 32 64l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 128C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32L32 448c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z`]},lp={prefix:`fas`,iconName:`hashtag`,icon:[512,512,[62098],`23`,`M214.7 .7c17.3 3.7 28.3 20.7 24.6 38l-19.1 89.3 126.5 0 22-102.7C372.4 8 389.4-3 406.7 .7s28.3 20.7 24.6 38L412.2 128 480 128c17.7 0 32 14.3 32 32s-14.3 32-32 32l-81.6 0-27.4 128 67.8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-81.6 0-22 102.7c-3.7 17.3-20.7 28.3-38 24.6s-28.3-20.7-24.6-38l19.1-89.3-126.5 0-22 102.7c-3.7 17.3-20.7 28.3-38 24.6s-28.3-20.7-24.6-38L99.8 384 32 384c-17.7 0-32-14.3-32-32s14.3-32 32-32l81.6 0 27.4-128-67.8 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l81.6 0 22-102.7C180.4 8 197.4-3 214.7 .7zM206.4 192l-27.4 128 126.5 0 27.4-128-126.5 0z`]},up={prefix:`fas`,iconName:`list-ul`,icon:[512,512,[`list-dots`],`f0ca`,`M48 144a48 48 0 1 0 0-96 48 48 0 1 0 0 96zM192 64c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L192 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zM48 464a48 48 0 1 0 0-96 48 48 0 1 0 0 96zM96 256a48 48 0 1 0 -96 0 48 48 0 1 0 96 0z`]},dp={prefix:`far`,iconName:`heart`,icon:[512,512,[128153,128154,128155,128156,128420,129293,129294,129505,9829,10084,61578],`f004`,`M378.9 80c-27.3 0-53 13.1-69 35.2l-34.4 47.6c-4.5 6.2-11.7 9.9-19.4 9.9s-14.9-3.7-19.4-9.9l-34.4-47.6c-16-22.1-41.7-35.2-69-35.2-47 0-85.1 38.1-85.1 85.1 0 49.9 32 98.4 68.1 142.3 41.1 50 91.4 94 125.9 120.3 3.2 2.4 7.9 4.2 14 4.2s10.8-1.8 14-4.2c34.5-26.3 84.8-70.4 125.9-120.3 36.2-43.9 68.1-92.4 68.1-142.3 0-47-38.1-85.1-85.1-85.1zM271 87.1c25-34.6 65.2-55.1 107.9-55.1 73.5 0 133.1 59.6 133.1 133.1 0 68.6-42.9 128.9-79.1 172.8-44.1 53.6-97.3 100.1-133.8 127.9-12.3 9.4-27.5 14.1-43.1 14.1s-30.8-4.7-43.1-14.1C176.4 438 123.2 391.5 79.1 338 42.9 294.1 0 233.7 0 165.1 0 91.6 59.6 32 133.1 32 175.8 32 216 52.5 241 87.1l15 20.7 15-20.7z`]};function fp(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function pp(e){if(Array.isArray(e))return fp(e)}function Q(e,t,n){return(t=xp(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function mp(e){if(typeof Symbol<`u`&&e[Symbol.iterator]!=null||e[`@@iterator`]!=null)return Array.from(e)}function hp(){throw TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function gp(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function $(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?gp(Object(n),!0).forEach(function(t){Q(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):gp(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function _p(e,t){if(e==null)return{};var n,r,i=vp(e,t);if(Object.getOwnPropertySymbols){var a=Object.getOwnPropertySymbols(e);for(r=0;r<a.length;r++)n=a[r],t.indexOf(n)===-1&&{}.propertyIsEnumerable.call(e,n)&&(i[n]=e[n])}return i}function vp(e,t){if(e==null)return{};var n={};for(var r in e)if({}.hasOwnProperty.call(e,r)){if(t.indexOf(r)!==-1)continue;n[r]=e[r]}return n}function yp(e){return pp(e)||mp(e)||Cp(e)||hp()}function bp(e,t){if(typeof e!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t||`default`);if(typeof r!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function xp(e){var t=bp(e,`string`);return typeof t==`symbol`?t:t+``}function Sp(e){"@babel/helpers - typeof";return Sp=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},Sp(e)}function Cp(e,t){if(e){if(typeof e==`string`)return fp(e,t);var n={}.toString.call(e).slice(8,-1);return n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`?Array.from(e):n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?fp(e,t):void 0}}function wp(e,t){return Array.isArray(t)&&t.length>0||!Array.isArray(t)&&t?Q({},e,t):{}}function Tp(e){var t={"fa-spin":e.spin,"fa-pulse":e.pulse,"fa-fw":e.fixedWidth,"fa-border":e.border,"fa-li":e.listItem,"fa-inverse":e.inverse,"fa-flip":e.flip===!0,"fa-flip-horizontal":e.flip===`horizontal`||e.flip===`both`,"fa-flip-vertical":e.flip===`vertical`||e.flip===`both`},n=(Q(Q(Q(Q(Q(Q(Q(Q(Q(Q(t,`fa-${e.size}`,e.size!==null),`fa-rotate-${e.rotation}`,e.rotation!==null),`fa-rotate-by`,e.rotateBy),`fa-pull-${e.pull}`,e.pull!==null),`fa-swap-opacity`,e.swapOpacity),`fa-bounce`,e.bounce),`fa-shake`,e.shake),`fa-beat`,e.beat),`fa-fade`,e.fade),`fa-beat-fade`,e.beatFade),Q(Q(Q(Q(Q(Q(Q(Q(Q(Q(t,`fa-flash`,e.flash),`fa-spin-pulse`,e.spinPulse),`fa-spin-reverse`,e.spinReverse),`fa-width-auto`,e.widthAuto),`fa-canvas-square`,e.canvasSquare),`fa-canvas-roomy`,e.canvasRoomy),`fa-flip-360`,e.flip360),`fa-buzz`,e.buzz),`fa-float`,e.float),`fa-jello`,e.jello),Q(Q(Q(Q(Q(t,`fa-spin-snap`,e.spinSnap),`fa-spin-snap-4`,e.spinSnap4),`fa-spin-snap-8`,e.spinSnap8),`fa-swing`,e.swing),`fa-wag`,e.wag));return Object.keys(n).map(function(e){return n[e]?e:null}).filter(function(e){return e})}var Ep=typeof globalThis<`u`?globalThis:typeof window<`u`?window:typeof global<`u`?global:typeof self<`u`?self:{},Dp={exports:{}};(function(e){(function(t){var n=function(e,t,r){if(!l(t)||d(t)||f(t)||p(t)||c(t))return t;var i,a=0,o=0;if(u(t))for(i=[],o=t.length;a<o;a++)i.push(n(e,t[a],r));else for(var s in i={},t)Object.prototype.hasOwnProperty.call(t,s)&&(i[e(s,r)]=n(e,t[s],r));return i},r=function(e,t){t||={};var n=t.separator||`_`,r=t.split||/(?=[A-Z])/;return e.split(r).join(n)},i=function(e){return m(e)?e:(e=e.replace(/[\-_\s]+(.)?/g,function(e,t){return t?t.toUpperCase():``}),e.substr(0,1).toLowerCase()+e.substr(1))},a=function(e){var t=i(e);return t.substr(0,1).toUpperCase()+t.substr(1)},o=function(e,t){return r(e,t).toLowerCase()},s=Object.prototype.toString,c=function(e){return typeof e==`function`},l=function(e){return e===Object(e)},u=function(e){return s.call(e)==`[object Array]`},d=function(e){return s.call(e)==`[object Date]`},f=function(e){return s.call(e)==`[object RegExp]`},p=function(e){return s.call(e)==`[object Boolean]`},m=function(e){return e-=0,e===e},h=function(e,t){var n=t&&`process`in t?t.process:t;return typeof n==`function`?function(t,r){return n(t,e,r)}:e},g={camelize:i,decamelize:o,pascalize:a,depascalize:o,camelizeKeys:function(e,t){return n(h(i,t),e)},decamelizeKeys:function(e,t){return n(h(o,t),e,t)},pascalizeKeys:function(e,t){return n(h(a,t),e)},depascalizeKeys:function(){return this.decamelizeKeys.apply(this,arguments)}};e.exports?e.exports=g:t.humps=g})(Ep)})(Dp);var Op=Dp.exports,kp=[`gradientFill`],Ap=[`class`,`style`],jp=[`type`,`stops`,`id`];function Mp(e){return e.split(`;`).map(function(e){return e.trim()}).filter(function(e){return e}).reduce(function(e,t){var n=t.indexOf(`:`),r=Op.camelize(t.slice(0,n));return e[r]=t.slice(n+1).trim(),e},{})}function Np(e){return e.split(/\s+/).reduce(function(e,t){return e[t]=!0,e},{})}function Pp(e,t){return O(`stop`,$({key:`${t}-${e.offset}`,offset:e.offset,"stop-color":e.color},e.opacity!==void 0&&{"stop-opacity":e.opacity}))}function Fp(e){if(typeof e==`string`)return e;var t=(e.children||[]).map(Fp);return e.tag===`path`&&e.attributes&&`fill`in e.attributes?$($({},e),{},{attributes:$($({},e.attributes),{},{fill:void 0}),children:t}):$($({},e),{},{children:t})}function Ip(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=arguments.length>2&&arguments[2]!==void 0?arguments[2]:{};if(typeof e==`string`)return e;var r=t.gradientFill,i=r===void 0?null:r,a=_p(t,kp),o=i||`fill`in n?Fp(e):e,s=(o.children||[]).map(function(e){return Ip(e,{},{})}),c=Object.keys(o.attributes||{}).reduce(function(e,t){var n=o.attributes[t];switch(t){case`class`:e.class=Np(n);break;case`style`:e.style=Mp(n);break;default:e.attrs[t]=n}return e},{attrs:{},class:{},style:{}});n.class;var l=n.style,u=l===void 0?{}:l,d=_p(n,Ap);if(i&&i.id&&(i.type===`linear`||i.type===`radial`)){var f=i.type,p=i.stops,m=p===void 0?[]:p,h=i.id,g=_p(i,jp),_=O(f===`linear`?`linearGradient`:`radialGradient`,$($({},g),{},{id:h}),m.map(Pp));return O(o.tag,$($($($({},a),{},{class:c.class,style:$($({},c.style),u)},c.attrs),d),{},{fill:`url(#${h})`}),[_].concat(yp(s)))}return O(e.tag,$($($({},a),{},{class:c.class,style:$($({},c.style),u)},c.attrs),d),s)}var Lp=!1;try{Lp=!0}catch{}function Rp(){if(!Lp&&console&&typeof console.error==`function`){var e;(e=console).error.apply(e,arguments)}}function zp(e){if(e&&Sp(e)===`object`&&e.prefix&&e.iconName&&e.icon)return e;if(sf.icon)return sf.icon(e);if(e===null)return null;if(Sp(e)===`object`&&e.prefix&&e.iconName)return e;if(Array.isArray(e)&&e.length===2)return{prefix:e[0],iconName:e[1]};if(typeof e==`string`)return{prefix:`fas`,iconName:e}}var Bp=E({name:`FontAwesomeIcon`,props:{border:{type:Boolean,default:!1},fixedWidth:{type:Boolean,default:!1},flip:{type:[Boolean,String],default:!1,validator:function(e){return[!0,!1,`horizontal`,`vertical`,`both`].indexOf(e)>-1}},icon:{type:[Object,Array,String],required:!0},mask:{type:[Object,Array,String],default:null},maskId:{type:String,default:null},listItem:{type:Boolean,default:!1},pull:{type:String,default:null,validator:function(e){return[`right`,`left`].indexOf(e)>-1}},pulse:{type:Boolean,default:!1},rotation:{type:[String,Number],default:null,validator:function(e){return[90,180,270].indexOf(Number.parseInt(e,10))>-1}},rotateBy:{type:Boolean,default:!1},swapOpacity:{type:Boolean,default:!1},size:{type:String,default:null,validator:function(e){return[`2xs`,`xs`,`sm`,`lg`,`xl`,`2xl`,`1x`,`2x`,`3x`,`4x`,`5x`,`6x`,`7x`,`8x`,`9x`,`10x`].indexOf(e)>-1}},spin:{type:Boolean,default:!1},transform:{type:[String,Object],default:null},symbol:{type:[Boolean,String],default:!1},title:{type:String,default:null},titleId:{type:String,default:null},inverse:{type:Boolean,default:!1},bounce:{type:Boolean,default:!1},shake:{type:Boolean,default:!1},beat:{type:Boolean,default:!1},fade:{type:Boolean,default:!1},beatFade:{type:Boolean,default:!1},flash:{type:Boolean,default:!1},spinPulse:{type:Boolean,default:!1},spinReverse:{type:Boolean,default:!1},widthAuto:{type:Boolean,default:!1},canvasSquare:{type:Boolean,default:!1},canvasRoomy:{type:Boolean,default:!1},gradientFill:{type:Object,default:null,validator:function(e){return typeof e.id!=`string`||!e.id?(console.warn(`FontAwesomeIcon: gradientFill.id must be a non-empty string`),!1):e.type!==`linear`&&e.type!==`radial`?(console.warn(`FontAwesomeIcon: gradientFill.type must be "linear" or "radial"`),!1):!0}},flip360:{type:Boolean,default:!1},buzz:{type:Boolean,default:!1},float:{type:Boolean,default:!1},jello:{type:Boolean,default:!1},spinSnap:{type:Boolean,default:!1},spinSnap4:{type:Boolean,default:!1},spinSnap8:{type:Boolean,default:!1},swing:{type:Boolean,default:!1},wag:{type:Boolean,default:!1}},setup:function(e,t){var n=t.attrs,r=v(function(){return zp(e.icon)}),i=v(function(){return wp(`classes`,Tp(e))}),a=v(function(){return wp(`transform`,typeof e.transform==`string`?sf.transform(e.transform):e.transform)}),o=v(function(){return wp(`mask`,zp(e.mask))}),s=v(function(){var t=$($($($({},i.value),a.value),o.value),{},{symbol:e.symbol,maskId:e.maskId});return t.title=e.title,t.titleId=e.titleId,cf(r.value,t)});R(s,function(e){if(!e)return Rp(`Could not find one or more icon(s)`,r.value,o.value)},{immediate:!0}),e.gradientFill&&e.symbol&&Rp(`gradientFill is not supported when symbol is true and will be ignored`);var c=v(function(){return s.value?Ip(s.value.abstract[0],{gradientFill:e.symbol?null:e.gradientFill},n):null});return function(){return c.value}}});E({name:`FontAwesomeLayers`,props:{fixedWidth:{type:Boolean,default:!1}},setup:function(e,t){var n=t.slots,r=af.familyPrefix,i=v(function(){return[`${r}-layers`].concat(yp(e.fixedWidth?[`${r}-fw`]:[]))});return function(){return O(`div`,{class:i.value},n.default?n.default():[])}}}),E({name:`FontAwesomeLayersText`,props:{value:{type:[String,Number],default:``},transform:{type:[String,Object],default:null},counter:{type:Boolean,default:!1},position:{type:String,default:null,validator:function(e){return[`bottom-left`,`bottom-right`,`top-left`,`top-right`].indexOf(e)>-1}}},setup:function(e,t){var n=t.attrs,r=af.familyPrefix,i=v(function(){return wp(`classes`,[].concat(yp(e.counter?[`${r}-layers-counter`]:[]),yp(e.position?[`${r}-layers-${e.position}`]:[])))}),a=v(function(){return wp(`transform`,typeof e.transform==`string`?sf.transform(e.transform):e.transform)}),o=v(function(){var t=lf(e.value.toString(),$($({},a.value),i.value)).abstract;return e.counter&&(t[0].attributes.class=t[0].attributes.class.replace(`fa-layers-text`,``)),t[0]}),s=v(function(){return Ip(o.value,{},n)});return function(){return s.value}}}),af.autoAddCss=!1,of.add(qf,hf,Sf,op,Rf,Ef,ap,Tf,cp,Kf,Mf,Of,ip,np,Zf,df,ff,yf,Bf,mf,wf,Pf,Df,Qf,lp,gf,_f,up,Yf,pf,bf,Wf,uf,Vf,$f,sp,Hf,Af,tp,vf,kf,Uf,Ff,ep,Nf,xf,rp,Cf,jf,Jf,If,Xf,Gf,Lf,zf,dp),Ae&&document.documentElement.classList.add(`embedded`),Ln();var Vp=i({render:()=>[O(To),O(Ro)]});Vp.component(`Icon`,Bp),Vp.config.errorHandler=(e,t,n)=>{console.error(e);let r=e instanceof Error?e:Error(String(e));F(`${r.name}: ${r.message} (vue: ${n})`,r.stack)},window.addEventListener(`error`,e=>{e.error instanceof Error?F(`${e.error.name}: ${e.error.message}`,e.error.stack):e.message&&F(e.message,`${e.filename}:${e.lineno}`)}),window.addEventListener(`unhandledrejection`,e=>{let t=e.reason;F(`Unhandled rejection: ${t instanceof Error?`${t.name}: ${t.message}`:String(t)}`,t instanceof Error?t.stack:void 0)});var Hp=2500;Promise.race([ee,new Promise(e=>setTimeout(e,Hp))]).then(()=>{Vp.mount(`#app`),requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add(`theme-ready`)))});export{va as a,Kn as c,Dn as d,bn as f,Ne as g,W as h,ba as i,Gn as l,vt as m,eo as n,sa as o,cn as p,ja as r,ci as s,Mo as t,Bn as u};