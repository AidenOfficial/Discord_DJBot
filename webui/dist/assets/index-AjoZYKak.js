const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./SearchPage-D-FT3ixe.js","./_plugin-vue_export-helper-Ctpt6EqX.js","./SongRow-Bq35BHiF.js","./SearchPage-9kE1nlwU.css","./LibraryPage-dSOiEQn6.js","./LibraryPage-DHRQCPph.css","./PlaylistsPage-vv0lgQDU.js","./usePolling-B6hqVG06.js","./PlaylistsPage-tDzm7ROL.css","./StatsPage-CkMbBhyO.js","./StatsPage-DdNr6Udr.css","./CachePage-C6c0eaoQ.js","./CachePage-BVbxI6Ei.css","./LogsPage-BkJzdRou.js","./LogsPage-i15LBqH2.css","./SettingsPage-CZdvz_6C.js","./SettingsPage-BDLtbQ6e.css"])))=>i.map(i=>d[i]);
import{$ as e,$t as t,A as n,B as r,Bt as i,C as a,Ct as o,Et as s,Ft as c,Gt as l,Ht as u,It as d,Jt as f,L as p,Lt as m,Mt as h,N as g,Nt as _,Pt as v,Q as y,Qt as b,R as x,Rt as S,St as ee,Tt as C,U as w,Ut as T,Vt as E,W as D,Wt as O,Xt as k,Yt as A,Zt as j,_n as M,_t as N,a as te,an as ne,bn as P,bt as F,c as I,cn as re,d as ie,et as ae,f as oe,fn as se,g as ce,gn as le,h as ue,hn as L,i as de,in as fe,kt as pe,ln as me,m as he,mn as ge,mt as _e,nn as ve,o as ye,on as R,ot as be,p as xe,q as Se,r as Ce,sn as we,t as Te,tn as Ee,un as De,v as Oe,vn as z,wt as ke,xn as B,xt as Ae,y as je,yn as Me,yt as Ne}from"./_plugin-vue_export-helper-Ctpt6EqX.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var Pe=M(null);function Fe(e,t,n){let r=e.currentTarget;Pe.value={anchor:r,content:t,label:n??(r.getAttribute(`aria-label`)||r.textContent?.trim()||``),byKey:e.detail===0}}var Ie=matchMedia(`(prefers-reduced-motion: reduce)`),Le=matchMedia(`(max-width: 719px)`),Re=matchMedia(`(max-height: 300px)`),ze=new Set,Be=null;function Ve(e){Be=e}var He=()=>[...ze].some(e=>e.kind!==`turn`);function Ue(e){ze.delete(e)&&(e.clean?.(),Be?.toggleAttribute(`data-flying`,He()))}function We(e,t,n,r,i){let a=t.animate(n,{fill:`backwards`,...r}),o={a,kind:e,clean:i};return ze.add(o),e!==`turn`&&Be?.toggleAttribute(`data-flying`,!0),a.onfinish=()=>Ue(o),a}function Ge(e){for(let t of[...ze])e&&t.kind!==e||(t.a.onfinish=null,t.a.cancel(),Ue(t))}var V=`cubic-bezier(.1, .88, .2, 1)`,Ke=`cubic-bezier(.6, 0, .9, .4)`,qe=()=>Math.max(1e3,innerWidth*1.15),H=(e,t,n)=>e+(t-e)*n,U=(e,t=0,n=1)=>Math.min(n,Math.max(t,e));function W(e){let t=e.getBoundingClientRect();return{x:t.left,y:t.top,w:t.width,h:t.height}}var Je=(e,t,n)=>({x:H(e.x,t.x,n),y:H(e.y,t.y,n),w:H(e.w,t.w,n),h:H(e.h,t.h,n)}),Ye=class{el;pose;rest;steps;a=null;from;goal;go={ms:0};delay=0;ms=0;twins=new Map;settled;constructor(e,t,n={},r=()=>{}){this.el=e,this.pose=t,this.rest=n.rest??1,this.steps=n.steps??8,this.from=this.goal=n.start??0,this.settled=r,n.origin&&this.origin(...n.origin,n.at)}get q(){let e=this.a?.effect?.getComputedTiming().progress;return e==null?this.goal:H(this.from,this.goal,e)}get target(){return this.goal}get busy(){return this.a?.playState===`running`||this.a?.playState===`paused`}origin(e,t,n=this.el){let r=n.getBoundingClientRect();return this.el.style.transformOrigin=`${e-r.left}px ${t-r.top}px`,this}to(e,t){if(e===this.goal&&(this.a||e===this.rest))return this;let n=this.q,r=t.fixed?1:U(Math.abs(e-n));return this.from=n,this.goal=e,this.go=t,this.ms=t.ms*r,this.delay=(t.delay??0)*r,this.launch(),this}set(e){return this.to(e,{ms:0})}redo(){this.a&&(this.from=this.goal,this.ms=this.delay=0,this.launch())}finish(){if(this.busy){for(let e of[this.a,...this.twins.values()])e&&(e.onfinish=null,e.finish());this.land()}}clear(){for(let e of[this.a,...this.twins.values()])Xe(e);for(let e of[this.el,...this.twins.keys()])e.style.transformOrigin=``;this.twins.clear(),this.a=null}join(e){if(this.twins.has(e))return;if(e.style.transformOrigin=this.el.style.transformOrigin,!this.a){this.twins.set(e,null);return}let t=this.fly(e);this.a.startTime===null?t.effect.updateTiming({delay:this.delay-Number(this.a.currentTime??0)}):t.startTime=this.a.startTime,this.twins.set(e,t)}fly(e){let t=this.ms?this.steps:1;return e.animate(Array.from({length:t+1},(e,n)=>({...this.pose(H(this.from,this.goal,n/t)),offset:n/t})),{duration:this.ms,delay:this.delay,easing:this.go.ease??`linear`,fill:`both`})}launch(){let e=[this.a,...this.twins.values()];for(let e of[...this.twins.keys()])e.isConnected||this.twins.delete(e);let t=this.a=this.fly(this.el);for(let e of[...this.twins.keys()])this.twins.set(e,this.fly(e));e.forEach(Xe),t.onfinish=()=>{this.a===t&&this.land()}}land(){if(this.goal===this.rest){for(let e of[this.a,...this.twins.values()])Xe(e);this.a=null;for(let e of[...this.twins.keys()])this.twins.set(e,null)}this.go.then?.(),this.settled()}};function Xe(e){e&&(e.onfinish=null,e.cancel())}var Ze=()=>document.querySelector(`.app`);function Qe(e,t){let n=document.createElement(`div`);return n.dataset.menuPart=e,n.dataset.look=t,n.setAttribute(`aria-hidden`,`true`),document.body.append(n),n}var G=new class{look=null;piece=null;dim=null;scrim=null;under=null;get away(){return!!this.piece}get q(){return this.piece?.q??0}get target(){return this.piece?.target??0}to(e,t,n){this.away&&this.look!==e?t=0:this.away||(this.look=e);let r=Ze(),i=this.look;if(r&&i&&!Ie.matches){if(!this.piece){if(!t)return;document.documentElement.toggleAttribute(`data-menu-away`,!0),this.under=Qe(`under`,i.name),this.piece=new Ye(r,e=>({transform:i.app(e)}),{rest:0,origin:i.origin?.()??[0,innerHeight/2]},()=>{this.piece&&!this.piece.target&&this.reset()}),i.scrim&&(this.scrim=Qe(`scrim`,i.name),this.dim=new Ye(this.scrim,e=>({opacity:U(i.scrim(e))}),{rest:-1}),i.scrimTurns&&this.piece.join(this.scrim));for(let e of document.body.querySelectorAll(`:scope > div[inert][aria-hidden]`))this.follow(e)}this.dim?.to(t,{...n,then:void 0}),this.piece.to(t,n)}}back(e){this.look&&this.to(this.look,0,e)}follow(e){this.piece&&!e.dataset.menuPart&&(e.style.cssText+=`;position:fixed;inset:0;pointer-events:none`,this.piece.join(e))}refresh(){let{piece:e}=this;e&&(nt(()=>e.origin(...this.look.origin?.()??[0,innerHeight/2])),e.redo())}finish(){this.dim?.finish(),this.piece?.finish()}reset(){this.piece?.clear(),this.dim?.clear(),this.piece=this.dim=null,this.under?.remove(),this.scrim?.remove(),this.under=this.scrim=null,cancelAnimationFrame(et),et=0,tt(!1),document.documentElement.removeAttribute(`data-menu-away`)}},$e=!1,et=0;function tt(e){let t=Ze();$e=e,e?t?.style.setProperty(`transform`,`none`,`important`):t?.style.removeProperty(`transform`)}function nt(e){if(!G.away||$e)return e();tt(!0);try{return e()}finally{tt(!1)}}function rt(){G.away&&!et&&(tt(!0),et=requestAnimationFrame(()=>{et=0,tt(!1)}))}var it=()=>{G.away&&requestAnimationFrame(()=>{G.away&&tt(!0)})},at=()=>{G.away&&requestAnimationFrame(()=>tt(!1))};function ot(){G.away&&(tt(!0),it())}function st(){et||tt(!1),at()}function ct(){window.addEventListener(`click`,rt,!0);let e=new MutationObserver(e=>{if(G.away){for(let t of e)if(t.target===document.body)for(let e of t.addedNodes)e instanceof HTMLDivElement&&G.follow(e);it(),queueMicrotask(at)}});e.observe(document.body,{childList:!0});let t=Ze();t&&e.observe(t,{childList:!0,subtree:!0});let n=()=>{document.hidden&&yt()};return document.addEventListener(`visibilitychange`,n),()=>{window.removeEventListener(`click`,rt,!0),document.removeEventListener(`visibilitychange`,n),e.disconnect(),G.reset()}}var lt=8,ut=4,dt=null,ft=()=>Ie.matches||document.hidden,pt=new Set,mt=class{el;variant;anchor;body;under;plate;face;box;over;olds;clip;up=!1;start=!1;rect={x:0,y:0,w:0,h:0};rows=[];form=null;state=`open`;items=()=>[];pieces=new Map;undo=new Set;over_=!1;trip=0;faceFrom=null;faceTo=null;onGone;constructor(e,t,n,r){let i=t=>e.querySelector(`:scope > .menu-in > .${t}`);this.el=e,this.variant=n,this.onGone=r,this.body=e.querySelector(`:scope > .menu-in`),this.under=i(`menu-under`),this.plate=i(`menu-plate`),this.face=this.plate.firstElementChild,this.box=i(`menu-box`),this.clip=i(`menu-olds`),this.olds=this.clip.firstElementChild,this.over=i(`menu-over`),this.anchor=nt(()=>gt(t)),pt.add(this)}piece(e,t,n={}){let r=this.pieces.get(e);return r?(r.pose=t,n.origin&&!r.busy&&r.origin(...n.origin,n.at),r):(r=new Ye(e,t,{...n,start:n.start??(this.state===`leaving`?n.rest??1:0)},()=>this.check()),this.pieces.set(e,r),r)}has(e){return this.pieces.get(e)}deco(e,t=`over`){let n=typeof t==`string`?this[t]:t,r=[...n.children].find(t=>t.className===e);if(r)return r;let i=document.createElement(`div`);return i.className=e,n.append(i),this.onEnd(()=>i.remove()),i}hide(e){e.setAttribute(`data-menu-out`,``);let t=()=>{e.removeAttribute(`data-menu-out`),this.undo.delete(t)};return this.undo.add(t),t}onEnd(e){this.undo.add(e)}get seen(){let e=this.box.scrollTop-this.scrolled;return this.rows.filter(({rect:t})=>{let n=t.y-this.rect.y-e;return n+t.h>0&&n<this.rect.h})}scrolled=0;resize(e,t){let n=this.pieces.get(this.face),r=n?.busy&&this.faceFrom&&this.faceTo?Je(this.faceFrom,this.faceTo,n.q):e,i=this.rect;this.faceFrom=r,this.faceTo=i;let a=Math.min(r.x,i.x),o=Math.min(r.y,i.y),s={x:a,y:o,w:Math.max(r.x+r.w,i.x+i.w)-a,h:Math.max(r.y+r.h,i.y+i.h)-o},c=parseFloat(getComputedStyle(this.face).borderTopLeftRadius)||0,l=e=>t=>{let n=Je(r,i,t);return{clipPath:`inset(${n.y-e.y}px ${e.x+e.w-n.x-n.w}px ${e.y+e.h-n.y-n.h}px ${n.x-e.x}px round ${c}px)`}},u=this.face.style;u.inset=`${s.y-i.y}px auto auto ${s.x-i.x}px`,u.width=`${s.w}px`,u.height=`${s.h}px`;let d=(e,n,r)=>(this.pieces.get(e)?.clear(),this.pieces.delete(e),this.piece(e,n,{steps:1,start:0}).to(1,{...t,then:r,fixed:!0}));return this.olds.childElementCount&&d(this.clip,l(i)),d(this.face,l(s),()=>{u.inset=u.width=u.height=``,t.then?.()})}get leads(){return dt===this}page(e,t,n){this.leads&&G.to(e,t,n)}place(e=!1){let{el:t}=this;this.anchor.el.isConnected&&(this.anchor.rect=nt(()=>W(this.anchor.el))),t.removeAttribute(`data-scroll`),t.style.cssText=`left:0;top:0`;let{w:n,h:r}=W(t),i=this.variant.spot?.(this,n,r);if(i){let{x:e,y:n,w:a,h:o}=i.rect;this.up=i.up,t.style.cssText=`left:${Math.round(e)}px;top:${Math.round(n)}px;width:${Math.ceil(a)}px;height:${o}px`,t.toggleAttribute(`data-scroll`,r>o+.5)}else{let i=this.anchor.rect,a=innerHeight-i.y-i.h-ut-lt,o=i.y-ut-lt;if(e){let e=Math.min(r,260);(this.up?o:a)<e&&(this.up?a:o)>=e&&(this.up=!this.up)}else this.up=r>a&&(r<=o||o>a);let s=this.up?o:a,c=Math.min(r,s);this.start=i.x+i.w-n<lt;let l=U(this.start?i.x:i.x+i.w-n,lt,Math.max(lt,innerWidth-n-lt)),u=this.up?i.y-ut-c:i.y+i.h+ut;t.style.cssText=`left:${Math.round(l)}px;top:${Math.round(u)}px;width:${Math.ceil(n)}px;height:${c}px`,t.toggleAttribute(`data-scroll`,r>s+.5)}t.toggleAttribute(`data-up`,this.up),this.rect=W(t);let a=this.box.firstElementChild;this.form=a.matches(`form`)?a:null,this.scrolled=this.box.scrollTop,this.rows=this.form?[]:ht(a,this.items())}track(){if(this.state!==`open`||this.variant.spot||!this.anchor.el.isConnected)return;let e=this.anchor.rect,t=nt(()=>W(this.anchor.el)),n=t.x-e.x,r=t.y-e.y;if(!n&&!r)return;let i=e=>({...e,x:e.x+n,y:e.y+r});this.anchor.rect=t,this.el.style.left=`${parseFloat(this.el.style.left)+n}px`,this.el.style.top=`${parseFloat(this.el.style.top)+r}px`,this.rect=i(this.rect);for(let e of this.rows)e.rect=i(e.rect)}wake(){dt=this,this.state=`open`,this.over_=!1,this.trip++,this.el.removeAttribute(`data-leaving`),this.el.inert=!1}open(){ft()||this.run(()=>this.variant.open(this))}pressed(e){ft()||this.run(()=>this.variant.pressed?.(this,e))}leave(e){if(this.state!==`open`)return;if(this.state=`leaving`,ft())return this.end();this.el.setAttribute(`data-leaving`,``);let t=++this.trip,n=()=>{t===this.trip&&(this.over_=!0,this.check())},r;this.run(()=>{r=this.variant.close(this,e)}),Promise.resolve(r).then(n,e=>{console.error(e),n()})}before(){return{el:this.box.firstElementChild,rows:this.rows,rect:this.rect,top:this.box.scrollTop}}after(e,t){if(this.box.scrollTop=0,this.place(!0),ft())return;let{x:n,y:r}=this.rect,i=[...this.olds.children];for(let e of i.splice(0,i.length-1))this.discard(e);for(let t of i)t.style.left=`${parseFloat(t.style.left)+e.rect.x-n}px`,t.style.top=`${parseFloat(t.style.top)+e.rect.y-r}px`;let a=document.createElement(`div`);a.className=`menu-box menu-old`,a.inert=!0,a.setAttribute(`aria-hidden`,`true`),a.style.cssText=`left:${e.rect.x-n}px;top:${e.rect.y-r}px;width:${e.rect.w}px;height:${e.rect.h}px`,a.append(e.el),this.olds.append(a),a.scrollTop=e.top,this.run(()=>this.variant.swap(this,{from:e.rect,old:{el:a,rows:e.rows},picked:t})),this.check()}run(e){try{e()}catch(e){console.error(e);for(let e of this.pieces.values())e.clear();this.pieces.clear()}}discard(e){for(let[t,n]of[...this.pieces])e.contains(t)&&(n.clear(),this.pieces.delete(t));e.remove()}check(){for(let e of[...this.olds.children])[...this.pieces].some(([t,n])=>n.busy&&e.contains(t))||this.discard(e);this.state===`leaving`&&this.over_&&![...this.pieces.values()].some(e=>e.busy)&&this.end()}finish(){for(let e of[...this.pieces.values()])e.finish();this.state===`leaving`&&this.end()}end(){if(this.state!==`gone`){this.state=`gone`,this.trip++,pt.delete(this),this.el.removeAttribute(`data-leaving`);for(let e of this.pieces.values())e.clear();this.pieces.clear();for(let e of[...this.undo])e();this.undo.clear(),this.leads&&(dt=null,G.target&&G.back({ms:200,ease:V})),this.onGone()}}};function ht(e,t){return[...e.querySelectorAll(`.mi`)].map((e,n)=>{let r=e.firstElementChild;return{el:e,in:r,index:n,rect:W(e),item:t[n]??null,icon:r.querySelector(`:scope > svg`),text:r.querySelector(`:scope > span`),note:r.querySelector(`:scope > small`)}})}function gt(e){let t=e.querySelector(`span`),n=t?.getBoundingClientRect().width?t:null;return{el:e,textEl:n,text:n?.textContent?.trim()??``,rect:W(e)}}function _t(){let e=Ze()?.querySelector(`:scope > main`);return()=>{let t=Ze()?.querySelector(`:scope > main`);if(!t||t===e)return{navigates:!1,title:()=>Promise.resolve(null)};let n=vt(t);return{navigates:!0,title:()=>n}}}function vt(e){let t=()=>{let t=e.querySelector(`h1`);if(t)return t.classList.contains(`visually-hidden`)?null:{el:t,rect:nt(()=>W(t)),text:t.textContent?.trim()??``}},n=t();return n===void 0?new Promise(n=>{let r=new MutationObserver(()=>{let e=t();e!==void 0&&i(e)}),i=e=>{r.disconnect(),n(e)};r.observe(e,{childList:!0,subtree:!0}),requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>i(null))))}):Promise.resolve(n)}function yt(){for(let e of[...pt])e.finish();G.finish()}var bt={name:`flip`,app:e=>{let t=H(1,.955,e);return`perspective(${qe()}px) rotateY(${5*e}deg) translateX(${innerWidth*(1-t)/2}px) scale(${t})`},scrim:e=>.46*e},xt=.45,St=.82,Ct=640,wt=(e,t=6)=>n=>({transform:`perspective(${Ct}px) rotateY(${n<=1?e*(1-n):-74*(n-1)}deg)`,opacity:U(n<=1?n*t:(2-n)*1.9)}),Tt=e=>[e.x,e.y+e.h/2];function Et(e){let t={origin:Tt(e.rect),at:e.el},n=e.deco(`a-light`);return{leaf:e.piece(e.plate,wt(72),t),sheen:e.piece(n,wt(72),t),shade:e.piece(e.deco(`a-shade`,`under`),e=>({transform:`scaleX(${H(.3,1,e)})`,opacity:e*e}),t),dim:e.piece(e.deco(`a-dim`,n),e=>({opacity:.8*(1-e)**1.4}),{steps:12}),edge:e.piece(e.deco(`a-edge`,n),e=>({opacity:.8*Math.sin(Math.PI*U(e))}),{steps:12}),beam:e.piece(e.deco(`a-beam`,n),e=>({transform:`translateX(${H(95,-95,e)}%)`,opacity:Math.sin(Math.PI*U(e))}),{steps:12})}}var Dt=(e,t,n,r=e.rect,i)=>e.piece(t.in,wt(74+Math.min(n,8)*4,3),{origin:Tt(r),at:t.el,steps:12,start:i}),Ot=(e,t)=>e.piece(t,wt(80,3),{origin:Tt(e.rect),at:e.el}),kt=e=>Math.min(22,120/Math.max(1,e-1));function At(e){let{leaf:t,sheen:n,shade:r,dim:i,edge:a,beam:o}=Et(e);e.has(e.body)?.to(0,{ms:220,ease:V});for(let e of[t,n,i,a])e.to(1,{ms:380*St,ease:V});o.to(1,{ms:390*St,ease:`cubic-bezier(.3, .45, .5, 1)`}),r.to(1,{ms:360*St,ease:V}),e.form&&Ot(e,e.form).to(1,{ms:340,ease:V});let s=e.seen;s.forEach((t,n)=>Dt(e,t,n).to(1,{ms:285*St,ease:V,delay:(14+kt(s.length)*n)*St})),e.page(bt,xt,{ms:400*St,ease:V})}var jt=`cubic-bezier(.45, 0, .8, .55)`;function Mt(e,t){let{picked:n,navigates:r}=t;if(n&&Ft(e,n),r)return Pt(e,n);let{leaf:i,sheen:a,shade:o,dim:s,edge:c,beam:l}=Et(e),u=n?60:0;l.set(0);for(let e of[i,a,s,c])e.to(0,{ms:165,ease:jt,delay:u});o.to(0,{ms:150,ease:jt,delay:u}),e.form&&Ot(e,e.form).to(0,{ms:150,ease:jt,delay:u});let d=e.seen;d.forEach((t,r)=>{t===n?Dt(e,t,r).to(0,{ms:140,ease:jt,delay:u+10}):n?Dt(e,t,r).to(0,{ms:120,ease:Ke,delay:Nt(d,r,n,40)}):Dt(e,t,r).to(0,{ms:135,ease:jt,delay:(d.length-1-r)*Math.min(5,30/d.length)})}),e.page(bt,0,{ms:250,ease:V,delay:u/2})}function Nt(e,t,n,r){let i=Math.max(1,...e.map(e=>Math.abs(e.index-n.index)));return r*(1-Math.abs(e[t].index-n.index)/i)}function Pt(e,t){let n=qe(),{x:r,y:i}=e.rect;e.piece(e.body,e=>({transform:`perspective(${n}px) rotateY(${-50*e}deg)`,opacity:U((1-e)/.45)}),{rest:0,origin:[0,innerHeight/2],at:e.el,steps:20}).to(1,{ms:170,ease:Ke,delay:60*(i/innerHeight*.8+r/innerWidth*.2)});let{shade:a}=Et(e);a.to(0,{ms:170,ease:Ke});let o=e.seen;o.forEach((n,r)=>{t&&n!==t&&Dt(e,n,r).to(2,{ms:130,ease:Ke,delay:Nt(o,r,t,45)})}),e.page(bt,0,{ms:400,ease:V})}function Ft(e,t){let n=e.deco(`a-tap`);if(e.has(n)?.busy)return;let r=W(t.el);n.style.cssText=`left:${r.x-e.rect.x}px;top:${r.y-e.rect.y}px;width:${r.w}px;height:${r.h}px`;let i=e.piece(n,e=>({transform:`scaleX(${U(e*2.6,.02)})`,opacity:.34*Math.min(1,e*8)*(1-U((e-.4)/.6))}),{start:0,steps:20});i.set(0),n.style.transformOrigin=`0 50%`,i.to(1,{ms:190,ease:`ease-out`})}function It(e,{from:t,old:n,picked:r}){let i=e.rect;e.resize(t,{ms:300,ease:V}),e.piece(e.deco(`a-shade`,`under`),e=>({transform:`translate(${H(t.x-i.x,0,e)}px, ${H(t.y-i.y,0,e)}px) scale(${H(t.w/i.w,1,e)}, ${H(t.h/i.h,1,e)})`,opacity:1})).set(0).origin(i.x,i.y,e.el).to(1,{ms:300,ease:V});let a=W(n.el),o=n.rows.filter(e=>{let t=W(e.el);return t.y+t.h>a.y&&t.y<a.y+a.h});o.forEach((n,i)=>{let a=n===r;Dt(e,n,i,t,1).to(2,{ms:a?130:110,ease:Ke,delay:r?Nt(o,i,r,28):i*3})}),o.length||e.piece(n.el,e=>wt(0)(1+e),{rest:0,origin:Tt(t)}).to(1,{ms:130,ease:Ke}),e.form&&Ot(e,e.form).to(1,{ms:290,ease:V,delay:110});let s=e.seen,c=kt(s.length);s.forEach((t,n)=>Dt(e,t,n).to(1,{ms:300,ease:V,delay:70+c*n}))}function Lt(e,t){Ft(e,t)}var Rt={open:At,close:Mt,swap:It,pressed:Lt},zt=70,Bt={name:`panorama`,app:e=>`perspective(${qe()}px) rotateY(${zt*e}deg)`,scrim:e=>e,scrimTurns:!0};function Vt(e){let t=e*Math.PI/180,n=innerWidth;return n*Math.cos(t)*qe()/(qe()+n*Math.sin(t))}var Ht=28,Ut=50,Wt=78,Gt=12,Kt=120;function qt(e,t,n){let r=e.anchor.rect;if(Le.matches){zt=70;let e=r.y-4,i=Math.max(Kt,e-n),a=Math.max(Vt(zt)+Ht/2,innerWidth-t-8);return{rect:{x:a,y:i,w:Math.min(t,innerWidth-a-8),h:e-i},up:!0}}let i=U((e.anchor.textEl?nt(()=>W(e.anchor.textEl)):r).x-Gt,8,innerWidth-t-8),a=Ut;for(;a<Wt&&Vt(a)>i-Ht;)a++;zt=a;let o=r.y+r.h;return{rect:{x:i,y:o,w:t,h:Math.min(n,innerHeight-o-12)},up:!1}}function Jt(e,t,n){e.page(Bt,t,n)}var Yt=e=>({transform:`translate(0px, ${H(10,0,e)}px) scale(1)`,opacity:U(e*2)});function Xt(e,t){let n=e.deco(`p-head`);if(n.textContent||=e.anchor.text,Le.matches||(n.style.lineHeight=`${e.anchor.rect.h}px`),t!==void 0&&t!==n.textContent)return n.textContent=t,e.piece(n,Yt,{steps:4}).set(0);if(Le.matches||e.has(n)?.pose===Yt)return e.piece(n,Yt,{steps:4});let r={x:e.rect.x+n.offsetLeft,y:e.rect.y+n.offsetTop,w:n.offsetWidth,h:n.offsetHeight},i=e.anchor.textEl?nt(()=>W(e.anchor.textEl)):r,a=parseFloat(getComputedStyle(e.anchor.textEl??n).fontSize)/parseFloat(getComputedStyle(n).fontSize),o=i.x-r.x,s=i.y+i.h/2-(r.y+r.h/2);return n.style.transformOrigin=`0 50%`,e.piece(n,e=>({transform:`translate(${H(o,0,e)}px, ${H(s,0,e)}px) scale(${H(a,1,e)})`,opacity:U(e*4)}),{steps:6})}var Zt=()=>Le.matches?-9:-24,Qt=e=>({transform:`perspective(${qe()}px) rotateY(${Zt()*(1-e)}deg)`,opacity:U(e*2.5-.5)}),$t=e=>{let t=e.getBoundingClientRect();return[0,t.top+t.height/2]},en=(e,t)=>e.piece(t.in,Qt,{origin:$t(t.el),at:t.el,steps:6}),tn=e=>e.form&&e.piece(e.form,Qt,{origin:$t(e.box),at:e.box,steps:6});function nn(e,t){tn(e)?.to(1,{ms:320,ease:V,delay:t});let n=e.seen,r=Math.min(12,60/Math.max(1,n.length-1));n.forEach((i,a)=>en(e,i).to(1,{ms:320,ease:V,delay:t+20+r*(e.up?n.length-1-a:a)}))}function rn(e){ln.get(e)?.(),Jt(e,1,{ms:420,ease:V}),Xt(e).to(1,{ms:400,ease:V}),nn(e,0)}var an=`cubic-bezier(.2, .7, .4, 1)`;function on(e,{picked:t,navigates:n,title:r}){if(t&&n)return cn(e,t,r);let i=t?80:0;t&&sn(e,t),e.seen.forEach(n=>en(e,n).to(0,{ms:140,ease:an,delay:n===t?i:0})),tn(e)?.to(0,{ms:140,ease:an}),Xt(e).to(0,{ms:160,ease:an,delay:i}),Jt(e,0,{ms:360,ease:V,delay:i+20})}function sn(e,t){if(!t.text)return;let n=W(t.text);e.piece(t.text,e=>({transform:`translateX(${.2*Math.sin(Math.PI*e)}em) scale(${1+.06*Math.sin(Math.PI*e)})`,opacity:1}),{start:0,steps:10,origin:[n.x,n.y+n.h/2]}).to(1,{ms:170})}async function cn(e,t,n){let r=t.text&&W(t.text);for(let n of e.seen)en(e,n).to(0,{ms:130,ease:an,delay:n===t?40:Math.abs(n.index-t.index)*5});Xt(e).to(0,{ms:130,ease:an}),Jt(e,0,{ms:440,ease:V,delay:30});let i=await n();e.state===`leaving`&&t.text&&r&&i&&await un(e,t.text,r,i)}var ln=new WeakMap;async function un(e,t,n,r){let i=getComputedStyle(r.el),a=parseFloat(getComputedStyle(t).fontSize)/parseFloat(i.fontSize),o=document.createElement(`div`);o.className=`p-fly`,o.style.cssText=`left:${r.rect.x-e.rect.x}px;top:${r.rect.y-e.rect.y}px;font:${i.font};letter-spacing:${i.letterSpacing};color:${i.color}`;let s=document.createElement(`span`),c=document.createElement(`i`);s.textContent=c.textContent=r.text,o.replaceChildren(s,c),e.over.append(o);let l=[e.hide(t),e.hide(r.el),()=>o.remove()];ln.set(e,()=>l.forEach(e=>e())),e.onEnd(()=>o.remove());let u=n.x-r.rect.x,d=n.y+n.h/2-r.rect.h*a/2-r.rect.y,f={ms:370,ease:`cubic-bezier(.4, .05, .12, 1)`};e.piece(o,e=>({transform:`translate(${H(u,0,e)}px, ${H(d,0,e)}px) scale(${H(a,1,e)})`}),{rest:2,start:0,steps:1}).to(1,f),e.piece(s,e=>({opacity:U(e*2)}),{rest:2,start:0}).to(1,f),e.piece(c,e=>({opacity:U(2-e*2)}),{rest:2,start:0}).to(1,f),await new Promise(requestAnimationFrame),await Promise.allSettled(r.el.getAnimations().map(e=>e.finished))}function dn(e,{old:t,picked:n}){e.piece(t.el,e=>({transform:`translateY(${H(0,8,e)}px)`,opacity:1-e}),{rest:0,start:0,steps:1}).to(1,{ms:120,ease:Ke}),Xt(e,n?.item?.label.replace(/…$/,``)??e.anchor.text).to(1,{ms:300,ease:V,delay:60}),nn(e,60)}var fn={spot:qt,open:rn,close:on,swap:dn,pressed:sn},pn=[`data-look`,`onBeforetoggle`,`onToggle`],mn={class:`menu-in`},hn={class:`menu-box`},gn=[`onSubmit`],_n=[`onUpdate:modelValue`,`placeholder`,`aria-label`],vn={type:`submit`,class:`btn btn-main`},yn=[`aria-label`],bn=[`role`,`aria-checked`,`onClick`],xn={class:`mi-in`},Sn={key:2},Cn=100,wn=T({__name:`AppMenu`,setup(e){let n=le([]),r=null,i=0,a=null,o=e=>Array.isArray(e)?e:[],s=e=>Array.isArray(e)?null:e,l=()=>[...r?.el?.querySelectorAll(`.menu-box:not(.menu-old) :is(.mi, input)`)??[]],u=(e,t)=>o(e).length===o(t).length&&!s(e)&&!s(t)&&o(e).every((e,n)=>e.checked===void 0==(o(t)[n].checked===void 0)),p=e=>e.closest(`.tabs`)?`panorama`:`flip`;R(Pe,async e=>{if(!e)return;Pe.value=null;let t=a===e.anchor;if(a=null,t)return;let r=n.find(t=>t.anchor===e.anchor&&t.scene?.state!==`gone`)??null;if(r)g(r),r.label=e.label,u(r.content,e.content)?(r.content=e.content,await f(),r.scene.place(!0)):await y(r,e.content,null);else{let t=p(e.anchor);if(r=le({id:++i,anchor:e.anchor,content:e.content,label:e.label,text:``,turn:0,look:t,el:null,scene:null,outcome:null}),n.push(r),await f(),!r.el||!e.anchor.isConnected)return v(r);let a=r;r.scene=new mt(r.el,e.anchor,t===`panorama`?fn:Rt,()=>{setTimeout(()=>v(a),Ie.matches?Cn:0)}),r.scene.items=()=>o(a.content),g(r),r.scene.place()}r.scene.open(),e.byKey&&l()[0]?.focus()});function g(e){e.outcome=null,e.scene.wake(),e.anchor.setAttribute(`aria-expanded`,`true`),e.el.matches(`:popover-open`)||e.el.showPopover(),r=e}function v(e){let t=n.indexOf(e);t>=0&&n.splice(t,1)}async function y(e,t,n){let r=e.scene.before();e.content=t,e.text=``,e.turn++,await f(),e.scene.after(r,n)}function b(e,t){t.newState===`closed`&&(r===e&&(r=null),e.anchor.setAttribute(`aria-expanded`,`false`),e.scene?.leave(e.outcome??{picked:null,navigates:!1,title:()=>Promise.resolve(null)}))}function x(e,t){t.newState===`closed`&&r!==e&&(e.el.inert=!0)}function ee(e,t=null){let n=e.anchor;e.outcome=t,r===e&&e.el.hidePopover(),f(()=>{let e=document.activeElement;n.isConnected&&(!e||e===document.body)&&n.focus({preventScroll:!0})})}async function C(e,t,n){let i=e.scene?.rows[n]??null,a=_t(),o=t.run();o&&`then`in o&&i&&e.scene?.pressed(i);let s=await o;if(r===e){if(!s)return await f(),ee(e,{picked:i,...a()});await y(e,s,i),l()[0]?.focus()}}async function w(e){let t=e.text.trim(),n=s(e.content);t&&n&&(ee(e),await n.submit(t))}function T(e){a=r?.anchor.contains(e.target)?r.anchor:null}function E(e){if(a=null,!r)return;let t=document.activeElement,n=l();if(e.key===`ArrowDown`&&t===r.anchor){e.preventDefault(),n[0]?.focus();return}if(!t||!r.el.contains(t)||s(r.content))return;if(e.key===`Tab`){r.el.hidePopover();return}let i=n.indexOf(t),o=n.length,c={ArrowDown:(i+1)%o,ArrowUp:(i-1+o)%o,Home:0,End:o-1}[e.key];c!==void 0&&(e.preventDefault(),n[c].focus())}let D=e=>{r&&!r.el.contains(e.target)&&r.scene.track()};function O(){for(let e of n)e!==r&&e.scene?.finish();G.refresh(),r?.scene.place(!0)}let M=()=>{};return k(()=>{M=ct(),document.addEventListener(`pointerdown`,T,!0),document.addEventListener(`keydown`,E),document.addEventListener(`scroll`,D,{capture:!0,passive:!0}),window.addEventListener(`resize`,O)}),A(()=>{M(),document.removeEventListener(`pointerdown`,T,!0),document.removeEventListener(`keydown`,E),document.removeEventListener(`scroll`,D,!0),window.removeEventListener(`resize`,O)}),(e,r)=>{let i=Ee(`Icon`);return j(!0),S(_,null,t(z(n),e=>(j(),S(`div`,{key:e.id,ref_for:!0,ref:t=>{t&&(e.el=t)},popover:`auto`,class:`menu`,"data-look":e.look,onBeforetoggle:t=>b(e,t),onToggle:t=>x(e,t)},[c(`div`,mn,[r[0]||=c(`div`,{class:`menu-under`,"aria-hidden":`true`},null,-1),r[1]||=c(`div`,{class:`menu-plate`,"aria-hidden":`true`},[c(`div`,{class:`menu-face`})],-1),c(`div`,hn,[s(e.content)?(j(),S(`form`,{key:e.turn,class:`menu-form`,onSubmit:h(t=>w(e),[`prevent`])},[me(c(`input`,{"onUpdate:modelValue":t=>e.text=t,class:`inp`,maxlength:`60`,autocomplete:`off`,placeholder:s(e.content).label,"aria-label":s(e.content).label},null,8,_n),[[pe,e.text]]),c(`button`,vn,B(s(e.content).submitLabel),1)],40,gn)):(j(),S(`div`,{key:-1-e.turn,role:`menu`,"aria-label":e.label},[(j(!0),S(_,null,t(o(e.content),(t,n)=>(j(),S(`button`,{key:n,type:`button`,class:Me([`mi`,{danger:t.danger}]),role:t.checked===void 0?`menuitem`:`menuitemradio`,"aria-checked":t.checked,tabindex:`-1`,onClick:r=>C(e,t,n)},[c(`span`,xn,[t.checked===void 0?t.icon?(j(),d(i,{key:1,icon:t.icon},null,8,[`icon`])):m(``,!0):(j(),d(i,{key:0,icon:`check`,style:P({visibility:t.checked?`visible`:`hidden`})},null,8,[`style`])),c(`span`,null,B(t.label),1),t.note?(j(),S(`small`,Sn,B(t.note),1)):m(``,!0)])],10,bn))),128))],8,yn))]),r[2]||=c(`div`,{class:`menu-olds`,"aria-hidden":`true`},[c(`div`,{class:`menu-hold`})],-1),r[3]||=c(`div`,{class:`menu-over`,"aria-hidden":`true`},null,-1)])],40,pn))),128)}}}),Tn=3e3,En=M(null),Dn=M([]),On=M([]),kn=L(null),An=ge({playhead:0}),jn=!1,Mn=0,Nn=L(0),Pn=`none`;function Fn(e){e.queue&&(Dn.value=e.queue.items,On.value=e.queue.history,Pn=e.queue_tag),En.value=e,Mn=performance.now(),Nn.value=Mn,An.playhead=Kn(e.playhead),kn.value=null}var In=e=>!!e&&e!==C.value,Ln=0,Rn=0,zn=0;async function Bn(e){let t=C.value,n=++Ln;zn++;try{let r=await e(Pn);return!In(t)&&n>Rn&&(Rn=n,Fn(r)),r}catch(e){throw Pn=`none`,e}finally{zn--,!zn&&Rn!==Ln&&(Vn??Promise.resolve()).then(Hn)}}var Vn=null;function Hn(){return Vn??=(async()=>{let e=C.value,t=Ln;try{let n=await w(Un()?`none`:Pn);!In(e)&&!zn&&t===Ln&&(Rn=Ln,Fn(n))}catch(t){In(e)||(kn.value=t instanceof Error?t.message:String(t))}finally{Vn=null}})()}function Un(){return Dn.value.some(e=>e.download)}R(C,(e,t)=>{t&&(En.value=null,Dn.value=[],On.value=[],Pn=`none`,kn.value=null,An.playhead=0,Vn=null,jn&&Hn())});var Wn=.25,Gn=0;function Kn(e){return Math.floor(e/Wn)*Wn}function qn(){let e=En.value;return!!e&&e.play&&!e.empty&&!e.prep}function Jn(){Gn=0;let e=En.value;if(!e||!qn())return;let t=(performance.now()-Mn)/1e3,n=e.current?.duration||0,r=e.playhead+t,i=Kn(n>0?Math.min(r,n):r);i!==An.playhead&&(An.playhead=i),Gn=requestAnimationFrame(Jn)}function Yn(){!Gn&&qn()&&(Gn=requestAnimationFrame(Jn))}R(()=>qn(),Yn);function Xn(){let e=En.value;if(e?.prep||e?.current?.download)return 1e3;let t=qn()&&e?.current?.duration?(e.current.duration-e.playhead)*1e3-(performance.now()-Mn):1/0;return Math.min(Tn,Math.max(400,t+250))}var Zn;async function Qn(){clearTimeout(Zn),await Hn(),clearTimeout(Zn),document.visibilityState!==`hidden`&&(Zn=setTimeout(Qn,Xn()))}function $n(){document.visibilityState===`hidden`?clearTimeout(Zn):Qn()}function er(){jn||(jn=!0,document.addEventListener(`visibilitychange`,$n),Qn())}async function tr(e){try{return await Bn(t=>y(e,t)),!0}catch(e){return kn.value=e instanceof Error?e.message:String(e),!1}}async function nr(e){try{return await Bn(t=>ae(e,t)),!0}catch{return!1}}function rr(e,t){let n=Dn.value.slice();return n.splice(t,0,...n.splice(e,1)),Dn.value=n,Pn=`none`,nr({action:`move`,index:e,to:t})}function ir(){return er(),{status:En,queue:Dn,history:On,error:kn,clock:An,progress:v(()=>{let e=En.value?.current?.duration||0;return e?Math.min(1,An.playhead/e):0}),syncedAt:Nn,refresh:Hn,run:Bn,control:tr,editQueue:nr}}function ar(e){(!Number.isFinite(e)||e<0)&&(e=0);let t=Math.floor(e),n=Math.floor(t/3600),r=Math.floor(t%3600/60),i=t%60,a=n>0?String(r).padStart(2,`0`):String(r),o=String(i).padStart(2,`0`);return n>0?`${n}:${a}:${o}`:`${a}:${o}`}var or=L(null),sr=L(null),cr=L(0),lr,ur=!1;function dr(){let{status:e,clock:t,control:n}=ir();ur||(ur=!0,De(!0).run(()=>{R(()=>e.value?.prep,e=>{e||(cr.value=0)}),R(()=>e.value?.current?.uid,()=>{or.value=null,cr.value=0})}));let r=v(()=>e.value?.current?.duration||0),i=v(()=>r.value>0),a=v(()=>or.value??(sr.value===null?t.playhead:sr.value*r.value)),o=v(()=>sr.value!==null&&or.value===null?sr.value:r.value?Math.min(1,Math.max(0,a.value/r.value)):0);function s(e){return Math.min(Math.max(0,r.value-1),Math.max(0,e))}async function c(e){clearTimeout(lr),cr.value=performance.now(),t.playhead=e,await n({action:`seek`,position:e}),or.value=null}function l(e){or.value=e,clearTimeout(lr),lr=setTimeout(()=>{or.value!==null&&c(or.value)},400)}return{dragAt:or,duration:r,canSeek:i,shownPlayhead:a,shownProgress:o,clampSeek:s,seek:c,scheduleSeek:l,showPrep:v(()=>!e.value?.current||!e.value.prep?!1:!cr.value||performance.now()-cr.value>4e3)}}var fr=[`aria-label`],pr={key:0,class:`hint`},mr={key:1,class:`nudge`},hr={key:0,class:`hint`},gr=[`title`,`aria-label`],_r=[`title`,`aria-label`],vr=[`title`,`aria-label`],yr={key:0,class:`lead`},br={key:0,class:`hint unaligned`},xr=[`tabindex`],Sr=[`data-line`],Cr={key:0},wr={key:1,"aria-hidden":`true`},Tr={key:2},Er={key:1,class:`plain`},Dr=null,Or=Te(T({__name:`LyricsPage`,props:{current:{}},emits:[`close`],setup(n,{emit:r}){let i=n,a=r,{clock:o}=ir(),{dragAt:s,canSeek:l,seek:u}=dr(),h=L(null),g=L(``);R(()=>[i.current.id,i.current.lyrics],async([e,t])=>{if(g.value!==e&&(h.value=null,g.value=``),!(t!==`found`&&t!==`instrumental`||g.value===e)){Dr?.id===e&&(h.value=Dr.data,g.value=e);try{let t=await p(e);if(i.current.id!==e)return;h.value=t,g.value=e,Dr={id:e,data:t}}catch{}}},{immediate:!0});let y=v(()=>h.value?.lines??[]),b=L(0);R(()=>h.value?.offset,e=>{b.value=e??0},{immediate:!0});let x=v(()=>y.value.length>0&&(!!h.value?.aligned||b.value!==(h.value?.offset??0))),ee=v(()=>l.value&&x.value),C=v(()=>{if(!x.value)return-1;let e=(s.value??o.playhead)-b.value+.2,t=y.value,n=0,r=t.length-1,i=-1;for(;n<=r;){let a=n+r>>1;t[a][0]<=e?(i=a,n=a+1):r=a-1}return i}),w=L(null),T=-1/0;function D(){T=performance.now()}let O=matchMedia(`(prefers-reduced-motion: reduce)`);function M(e){let t=w.value?.querySelector(`[data-line="${C.value}"]`);w.value&&t&&w.value.scrollTo({top:t.offsetTop-w.value.clientHeight*.42+t.clientHeight/2,behavior:e&&!O.matches?`smooth`:`auto`})}R(C,()=>{performance.now()-T<4e3||w.value?.querySelector(`:focus-visible`)||f(()=>M(!0))}),R(h,()=>f(()=>M(!1))),k(()=>M(!1));function N(e){ee.value&&u(Math.max(0,e+b.value))}let te=v(()=>Math.max(0,C.value));function ne(e,t){let n=y.value.length-1,r={ArrowDown:Math.min(n,t+1),ArrowUp:Math.max(0,t-1),Home:0,End:n}[e.key];r!==void 0&&(e.preventDefault(),w.value?.querySelector(`[data-line="${r}"] > button`)?.focus())}let P;function F(t){b.value=Math.round(t*10)/10,clearTimeout(P);let n=i.current.id,r=b.value;P=setTimeout(async()=>{try{let t=await e(n,r);Dr={id:n,data:t},i.current.id===n&&(h.value=t)}catch{}},600)}A(()=>clearTimeout(P));let ie=v(()=>I(`lyrics.offset`,{s:`${b.value>0?`+`:``}${b.value.toFixed(1)}`})),ae=v(()=>{let e=h.value?.source;return e===`netease`?I(`lyrics.netease`):e===`lrclib`?`LRCLIB`:e||``}),oe=v(()=>{switch(i.current.lyrics){case`waiting`:return I(`lyrics.waiting`);case`pending`:return I(`lyrics.pending`);case`none`:return I(`lyrics.none`);case`instrumental`:return I(`lyrics.instrumental`);default:return h.value?``:I(`lyrics.pending`)}});return(e,n)=>{let r=Ee(`Icon`);return j(),S(`section`,{class:`lyr`,"aria-label":z(I)(`lyrics.title`)},[c(`header`,null,[c(`h1`,null,B(z(I)(`lyrics.title`)),1),ae.value?(j(),S(`span`,pr,B(z(I)(`lyrics.source`,{source:ae.value})),1)):m(``,!0),y.value.length?(j(),S(`div`,mr,[b.value?(j(),S(`span`,hr,B(ie.value),1)):m(``,!0),c(`button`,{type:`button`,class:`btn`,title:z(I)(`lyrics.earlier`),"aria-label":z(I)(`common.itemAction`,{action:`−0.5s`,title:z(I)(`lyrics.earlier`)}),onClick:n[0]||=e=>F(b.value-.5)},`−0.5s`,8,gr),c(`button`,{type:`button`,class:`btn`,title:z(I)(`lyrics.later`),"aria-label":z(I)(`common.itemAction`,{action:`+0.5s`,title:z(I)(`lyrics.later`)}),onClick:n[1]||=e=>F(b.value+.5)},`+0.5s`,8,_r),b.value?(j(),S(`button`,{key:1,type:`button`,class:`btn`,onClick:n[2]||=e=>F(0)},B(z(I)(`lyrics.reset`)),1)):m(``,!0)])):m(``,!0),c(`button`,{type:`button`,class:`row-ic`,title:z(I)(`lyrics.close`),"aria-label":z(I)(`lyrics.close`),onClick:n[3]||=e=>a(`close`)},[E(r,{icon:`xmark`})],8,vr)]),oe.value?(j(),S(`p`,yr,B(oe.value),1)):h.value?(j(),S(_,{key:1},[y.value.length&&!x.value?(j(),S(`p`,br,B(z(I)(`lyrics.unaligned`)),1)):m(``,!0),c(`div`,{ref_key:`box`,ref:w,class:Me([`box`,{follow:x.value}]),tabindex:ee.value?void 0:0,onWheelPassive:D,onTouchmovePassive:D,onKeydown:D},[y.value.length?(j(!0),S(_,{key:0},t(y.value,(e,t)=>(j(),S(`p`,{key:t,"data-line":t,class:Me({on:t===C.value})},[(j(),d(ve(ee.value?`button`:`span`),{type:ee.value?`button`:void 0,tabindex:ee.value?t===te.value?0:-1:void 0,onClick:t=>N(e[0]),onKeydown:e=>ne(e,t)},{default:re(()=>[e[1]?(j(),S(`span`,Cr,B(e[1]),1)):(j(),S(`span`,wr,`♪`)),e[2]?(j(),S(`small`,Tr,B(e[2]),1)):m(``,!0)]),_:2},1064,[`type`,`tabindex`,`onClick`,`onKeydown`]))],10,Sr))),128)):(j(),S(`p`,Er,B(h.value.plain),1))],42,xr)],64)):m(``,!0)],8,fr)}}}),[[`__scopeId`,`data-v-88b7f5d4`]]);function kr(e){return/^https?:\/\//.test(e.title)?I(`np.loadingTitle`):e.track||e.title||I(`common.untitled`)}function Ar(e){return e.artist&&e.artist!==`??`?e.artist:ie(e.type)}var jr=(e,t)=>I(`lib.firstBy`,{name:e,date:Ce(t)});function Mr(){let{status:e}=ir(),t=v(()=>e.value?.current??null);return{current:t,title:v(()=>t.value?kr(t.value):I(`queue.empty`)),artist:v(()=>t.value?Ar(t.value):``)}}var Nr=null;function Pr(e){let{clock:t}=ir(),n=L(null),r=L(``);R(()=>[e.value?.id??``,e.value?.lyrics],async([t,i])=>{if(r.value!==t&&(n.value=null,r.value=``),t&&i===`found`&&r.value!==t){Nr?.id===t&&(n.value=Nr.data,r.value=t);try{let i=await p(t);if(e.value?.id!==t)return;n.value=i,r.value=t,Nr={id:t,data:i}}catch{}}},{immediate:!0});let i=v(()=>n.value?.offset??0),a=v(()=>{let e=n.value,t=e?.lines??[];return t.length&&(e?.aligned||i.value!==0)?t:[]});return{lines:a,active:v(()=>{let e=a.value;if(!e.length)return-1;let n=t.playhead-i.value+.2,r=0,o=e.length-1,s=-1;for(;r<=o;){let t=r+o>>1;e[t][0]<=n?(s=t,r=t+1):o=t-1}return s})}}var Fr=new Set,Ir=0,Lr=!1;function Rr(){Lr||(Lr=!0,De(!0).run(()=>{let{shownProgress:e}=dr();we(()=>{Ir=e.value;for(let e of Fr)e.style.setProperty(`--p`,String(Ir))},{flush:`post`})}))}function zr(e,t){t===!1?Fr.delete(e)&&e.style.removeProperty(`--p`):(Rr(),Fr.add(e),e.style.setProperty(`--p`,String(Ir)))}var Br={mounted:(e,{value:t})=>zr(e,t),updated:(e,{value:t,oldValue:n})=>{t!==n&&zr(e,t)},beforeUnmount:e=>{Fr.delete(e)}},Vr=300,Hr=new Map;function Ur(e,t){let n=Hr.get(e);if(n)return Hr.delete(e),Hr.set(e,n),n;let r=je(e,t?{priority:t}:{}).then(async e=>e.ok?URL.createObjectURL(await e.blob()):null).catch(()=>null);for(Hr.set(e,r),r.then(t=>{t===null&&Hr.get(e)===r&&Hr.delete(e)});Hr.size>Vr;){let[e,t]=Hr.entries().next().value;Hr.delete(e),t.then(e=>{e&&URL.revokeObjectURL(e)})}return r}var Wr=[`src`],Gr=T({__name:`AuthImg`,props:{src:{}},setup(e){let t=e,n=fe(),r=L(null),i=L(F?void 0:Ae(t.src)||void 0),a=!F||n.loading!==`lazy`,o=null,s=``;async function c(){let e=Ae(t.src);if(!F||!e||e.startsWith(`data:`)||e.startsWith(`blob:`)){i.value=e||void 0;return}if(!a)return;s=e;let r=n.fetchpriority,o=await Ur(e,r===`high`||r===`low`?r:void 0);s===e&&(i.value=o??`data:,`)}return R(()=>t.src,()=>{c()}),k(()=>{!a&&r.value&&`IntersectionObserver`in window?(o=new IntersectionObserver(e=>{e.some(e=>e.isIntersecting)&&(a=!0,o?.disconnect(),o=null,c())},{rootMargin:`200px`}),o.observe(r.value)):a=!0,c()}),A(()=>o?.disconnect()),(e,t)=>(j(),S(`img`,{ref_key:`el`,ref:r,src:i.value},null,8,Wr))}}),Kr={key:0,class:`cv`},qr={key:1,class:`cv cv-none`,"aria-hidden":`true`},Jr=T({__name:`CoverArt`,props:{title:{},item:{default:null},src:{default:``},large:{type:Boolean,default:!1},lazy:{type:Boolean,default:!1}},setup(e){let t=e,n=v(()=>t.src||(t.item?.has_thumbnail?N(t.item.id,{small:!0,version:t.item.artwork||void 0}):``)),r=v(()=>t.large&&t.item?.has_thumbnail?N(t.item.id,{version:t.item.artwork||`pending`}):``),i=L(!1);R(n,()=>{i.value=!1});let a=L(``);return(t,o)=>n.value&&!i.value?(j(),S(`span`,Kr,[E(Gr,{src:n.value,alt:``,loading:e.lazy?`lazy`:void 0,decoding:`async`,onError:o[0]||=e=>i.value=!0},null,8,[`src`,`loading`]),r.value?(j(),d(Gr,{key:0,src:r.value,alt:``,fetchpriority:`high`,style:P({opacity:+(a.value===r.value)}),onLoad:o[1]||=e=>a.value=r.value},null,8,[`src`,`style`])):m(``,!0)])):(j(),S(`span`,qr,[c(`b`,null,B(e.title),1)]))}}),Yr={class:`mini-b`},Xr={class:`mini-t`},Zr={key:0,class:`mini-s`},Qr={key:1,class:`mini-l`},$r={key:2,class:`mini-p`},ei=T({__name:`MiniPlayer`,setup(e){let{current:t,title:n,artist:r}=Mr(),{lines:i,active:a}=Pr(t),o=v(()=>i.value[Math.max(0,a.value)]?.[1]||(i.value.length?`♪`:``));return(e,i)=>(j(),S(`div`,{key:z(t)?.uid,class:Me([`mini`,{sings:o.value}])},[z(t)?(j(),d(Jr,{key:0,item:z(t),title:z(n),large:``},null,8,[`item`,`title`])):m(``,!0),c(`div`,Yr,[c(`p`,Xr,B(z(n)),1),z(t)?(j(),S(`p`,Zr,B(z(r)),1)):m(``,!0),o.value?(j(),S(`p`,Qr,B(o.value),1)):m(``,!0),z(t)?.duration?me((j(),S(`div`,$r,null,512)),[[z(Br)]]):m(``,!0)])],2))}}),ti=L(null),ni=L([]),ri=!1;async function ii(){try{ti.value=await x()}catch{}}async function ai(){if(!ti.value?.can_have_playlists)ni.value=[];else try{ni.value=await r()}catch{}}function oi(){return ri||(ri=!0,ii().then(ai)),{me:ti,playlists:ni,reloadMe:ii,reloadPlaylists:ai}}var si=L(new Set),ci=L(null),li=L(new Set),ui=!1;async function di(){try{let e=await n();si.value=new Set(e.item_ids),ci.value=e.playlist_id}catch{}}async function fi(e,t){if(li.value.has(e))return!0;let n=!si.value.has(e);li.value=new Set(li.value).add(e);let r=new Set(si.value);n?r.add(e):r.delete(e),si.value=r;try{let e=await _e(t,n);return si.value=new Set(e.item_ids),ci.value=e.playlist_id,oi().reloadPlaylists(),!0}catch{return await di(),!1}finally{let t=new Set(li.value);t.delete(e),li.value=t}}function pi(){if(!ui){ui=!0;let{me:e,reloadMe:t}=oi();(e.value?Promise.resolve():t()).then(()=>{e.value?.can_have_playlists&&di()})}return{favoriteIds:si,favoritesPlaylistId:ci,favoriteBusy:li,reloadFavorites:di,toggleFavorite:fi}}var mi={polite:250,assertive:50},hi=1500,gi=7e3,_i={},vi={polite:``,assertive:``},yi={},bi={},xi={polite:{text:``,at:0},assertive:{text:``,at:0}};function Si(e){let t=document.createElement(`div`);return t.className=`visually-hidden`,e===`polite`?t.setAttribute(`role`,`status`):t.setAttribute(`aria-live`,`assertive`),t.setAttribute(`aria-atomic`,`true`),t.dataset.announcer=e,document.body.append(t),t}function Ci(){if(typeof document<`u`&&document.body)for(let e of[`polite`,`assertive`])_i[e]?.isConnected||(_i[e]=Si(e))}function wi(){try{return document.querySelector(`dialog:modal`)}catch{return document.querySelector(`dialog[open]`)}}function Ti(e){let t=vi[e];if(vi[e]=``,!t)return;let n=wi();if(n){vi[e]=t,n.addEventListener(`close`,()=>setTimeout(()=>Ti(e),100),{once:!0});return}let r=Date.now();if(xi[e].text===t&&r-xi[e].at<hi)return;xi[e]={text:t,at:r};let i=document;if(typeof i.ariaNotify==`function`)try{i.ariaNotify(t,{priority:e===`assertive`?`high`:`normal`});return}catch{}Ci();let a=_i[e];a&&(a.textContent=``,clearTimeout(bi[e]),setTimeout(()=>{a.textContent=t,bi[e]=setTimeout(()=>{a.textContent=``},gi)},50))}function Ei(e,t={}){let n=e.trim();if(!n||typeof document>`u`)return;let r=t.assertive?`assertive`:`polite`;vi[r]=n,clearTimeout(yi[r]),yi[r]=setTimeout(()=>Ti(r),mi[r])}var Di=2600,Oi=L(``),ki=L(!1),Ai;function ji(e,t={}){Oi.value=e,ki.value=!0,Ei(e,{assertive:t.error}),clearTimeout(Ai),Ai=setTimeout(()=>{ki.value=!1},t.error?Di*2:Di)}function Mi(){let{me:e,playlists:t,reloadPlaylists:n}=oi(),{favoriteIds:r,toggleFavorite:i,reloadFavorites:o}=pi();async function s(e,t){let n=!r.value.has(e);await i(e,t)?ji(I(n?`fav.added`:`fav.removed`)):ji(I(`fav.failed`),{error:!0})}async function c(e,t,r){try{let i=await Oe(e,r);ji(I(i.added?`atp.added`:`atp.already`,{name:t})),i.added&&o(),n()}catch{ji(I(`atp.failed`),{error:!0})}}async function l(e,t){let n;try{n=(await a(e)).id}catch{ji(I(`atp.createFailed`),{error:!0});return}await c(n,e,t)}function u(e){return[...t.value.map(t=>{let n=t.favorites?I(`fav.name`):t.name;return{label:n,icon:t.favorites?`heart`:`list-ul`,note:String(t.count),run:()=>{c(t.id,n,e)}}}),{label:I(`atp.new`),icon:`plus`,run:()=>({label:I(`atp.name`),submitLabel:I(`atp.add`),submit:t=>l(t,e)})}]}function d(t,n=I(`atp.header`)){return e.value?.can_have_playlists?[{label:n,icon:`list-ul`,run:()=>u(t)}]:[]}function f(t,n,i=n){if(!e.value?.can_have_playlists)return[];let a=r.value.has(t);return[{label:I(a?`fav.remove`:`fav.add`),icon:a?`heart`:[`far`,`heart`],run:()=>{s(t,n)}},...d(i)]}return{me:e,favoriteIds:r,songItems:f,addItem:d,toggleFav:s}}var Ni=v(()=>{let e=Dn.value.map((e,t)=>({item:e,index:t})),t=En.value?.current?.uid,n=Math.max(0,e.findIndex(e=>e.item.uid===t));return[...e.slice(n),...e.slice(0,n)]}),Pi=()=>ji(I(`common.failed`),{error:!0});async function Fi(e,t){let n=Dn.value.findIndex(t=>t.uid===e);if(n<0)return;let r=kr(Dn.value[n]);if(!await nr({action:t,index:n}))return Pi();t===`remove`&&ji(I(`queue.removed`,{title:r}))}async function Ii(e,t,n){let r=Dn.value.findIndex(t=>t.uid===e),i=Dn.value.findIndex(e=>e.uid===t);if(r<0||i<0||r===i)return;let a=i-+(r<i)+ +(n===`after`);if(a===r)return;let o=kr(Dn.value[r]);if(!await rr(r,a))return Pi();ji(I(`queue.moved`,{title:o,n:Ni.value.findIndex(t=>t.item.uid===e)+1}))}async function Li(e,t){let n=Ni.value,r=n.findIndex(t=>t.item.uid===e),i=n[r+t];if(r<1||!i||r+t<1)return;let a=Ii(e,i.item.uid,t<0?`before`:`after`);await f(),document.querySelector(`.slot[data-uid="${CSS.escape(e)}"]`)?.scrollIntoView({block:`nearest`}),await a}async function Ri(e){await nr({action:`remove_group`,group:e.key})?ji(I(`queue.removed`,{title:e.name||I(`common.untitled`)})):Pi()}function zi(){let{songItems:e,addItem:t}=Mi();function n(t){let n=Ni.value,r=n.findIndex(e=>e.item.uid===t),i=n[r];if(!i)return[];let a=[];r>0&&a.push({label:I(`common.playNow`),icon:`play`,run:()=>{Fi(t,`play`)}}),r>1&&a.push({label:I(`common.playNext`),icon:`arrow-turn-up`,run:()=>{Fi(t,`top`)}},{label:I(`queue.moveUp`),icon:`angle-up`,run:()=>{Li(t,-1)}}),r>0&&r<n.length-1&&a.push({label:I(`queue.moveDown`),icon:`angle-down`,run:()=>{Li(t,1)}});let o=i.item.id;return a.push(...e(o,{source:`library`,item_id:o},r?{source:`queue`,index:i.index}:{source:`current`}),{label:I(`common.remove`),icon:`xmark`,danger:!0,run:()=>{Fi(t,`remove`)}}),a}return{openEntryMenu:(e,t)=>Fe(e,n(t)),openCurrentMenu:e=>Fe(e,n(En.value?.current?.uid??``)),openGroupMenu:(e,t,n)=>Fe(e,[{label:I(`queue.groupPlay`),icon:`play`,run:()=>{Fi(n,`play`)}},{label:I(`queue.groupRemove`),icon:`xmark`,danger:!0,run:()=>{Ri(t)}}]),openQueueMenu:e=>Fe(e,[...t({source:`all_queue`},I(`queue.save`)),{label:I(`queue.clear`),icon:`trash-can`,danger:!0,run:async()=>{await nr({action:`clear`})||Pi()}}])}}var Bi=7,Vi=e=>1-(1+e)*Math.exp(-e),Hi=`linear(${Array.from({length:41},(e,t)=>(Vi(t/40*Bi)/Vi(Bi)).toFixed(4)).join(`,`)})`,Ui=720,Wi=480,Gi=400,Ki={duration:200,easing:`cubic-bezier(.2, .8, .2, 1)`},qi=[`cv`,`t`,`s`,`who`],Ji={cv:`:scope > .cv:not([data-ghost])`,t:`.ttl > h2`,s:`.ttl .meta > span:first-child`,who:`.ttl .who`},Yi={cv:`.cv`,t:`.slot-t`,s:`.slot-s`,who:`.who`};function Xi(e){if(!e?.offsetWidth)return null;let t=e.getBoundingClientRect(),n=getComputedStyle(e);return{e,x:t.left,y:t.top,w:e.offsetWidth,h:e.offsetHeight,k:t.width/e.offsetWidth,wide:t.width,size:parseFloat(n.fontSize),color:n.color}}function Zi(e){let t={at:new Map,heads:new Map},n=e.querySelector(`main`)?.getBoundingClientRect();if(!n)return t;for(let r of e.querySelectorAll(`.slot[data-uid]`)){let e=r.getBoundingClientRect(),i=e.height>0,a={li:r,y:e.top,h:e.height,ink:``,parts:{},near:i&&e.bottom>n.top-200&&e.top<n.bottom+200,seen:i&&e.bottom>n.top+10&&e.top<n.bottom-10};if(a.near){a.ink=getComputedStyle(r).color;for(let e of qi)a.parts[e]=Xi(r.querySelector(Yi[e]))}t.at.set(r.dataset.uid,a),r.dataset.head&&t.heads.set(r.dataset.head,{...a,parts:{cv:a.parts.cv}})}return t}var Qi=e=>e.querySelector(`:scope > .side`),$i=e=>e.querySelector(`.slot.end`);function ea(e,t,n){let r=Qi(e),i=r?.getBoundingClientRect(),a={};if(r)for(let e of qi)a[e]=Xi(r.querySelector(Ji[e]));return{uid:t,order:n,parts:a,pos:Number(r?.style.getPropertyValue(`--p`))||0,rows:Zi(e),side:r&&i?{e:r,x:i.left,y:i.top,w:i.width,h:i.height}:null,mini:e.querySelector(`:scope > .mini`),end:$i(e)?.getBoundingClientRect().top??null,onNow:e.classList.contains(`on-now`),moving:He()}}var ta=(e,t,n=1)=>`translate(${e}px, ${t}px) scale(${n})`,na={x:0,y:0,k:1},K=(e,t,n={},r)=>We(`song`,e,t,{duration:Ui,easing:Hi,...n},r);function ra(e,t,n,r,i=`backwards`,a){let o={duration:r?Wi:Ui,fill:i},s={duration:r?Ui:Wi,fill:i,composite:`add`};K(e,[{transform:`translateX(${t.x}px)`},{transform:`translateX(${n.x}px)`}],o,r?void 0:a),K(e,[{transform:`translateY(${t.y}px) scale(${t.k})`},{transform:`translateY(${n.y}px) scale(${n.k})`}],s,r?a:void 0)}function ia(e){e.getAnimations().forEach(e=>e.cancel()),e.dataset.ghost=``,e.inert=!0,e.setAttribute(`aria-hidden`,`true`)}function aa(e,t,n){let{e:r}=e;return ia(r),r.style.cssText=`position:fixed;margin:0;left:${e.x}px;top:${e.y}px;width:${e.w+1}px;height:${e.h}px;max-height:none;transform-origin:0 0;color:${e.color};font-size:${e.size}px;pointer-events:none`,n?t.prepend(r):t.append(r),()=>r.remove()}function oa(e,t,n,r){let i=Zi(e),a=e.querySelector(`.sched`);if(!a)return i;let o=n!==t.uid,s=$i(e),c=e=>t.rows.at.get(e)??t.rows.heads.get(e)??t.rows.at.get(`g${e}`),l=(e,t)=>{Math.abs(t)>.5&&We(`row`,e,[{transform:ta(0,t)},{transform:`none`}],r?Ki:{duration:Ui,easing:Hi})};if(s&&t.end!==null&&l(s,t.end-s.getBoundingClientRect().top),r){for(let[e,t]of i.at){let r=c(e);e===n?We(`row`,t.li,[{zIndex:1},{zIndex:1}],Ki):r?.h&&t.near&&l(t.li,r.y-t.y)}return i}let u=a.getBoundingClientRect().top;for(let[e,r]of i.at){let i=c(e);if(r.near||i?.near){if(i?.h)l(r.li,i.y-r.y);else if(r.h)e===n?l(r.li,-r.h-14):e===t.uid?K(r.li,[{opacity:0},{opacity:0,offset:.35},{opacity:1}],{easing:`linear`,duration:Wi}):t.rows.at.size&&We(`row`,r.li,[{transform:ta(0,14),opacity:0},{transform:`none`,opacity:1}],{duration:Ui,easing:Hi});else continue;o&&i?.ink&&i.ink!==r.ink&&K(r.li,[{color:i.ink},{color:r.ink}],{delay:70,duration:130,easing:`linear`})}}for(let[e,n]of t.rows.at){if(i.at.has(e)||!n.seen)continue;let r=n.li,o=e===t.uid&&!i.heads.has(e);ia(r),r.removeAttribute(`data-uid`),r.style.cssText+=`;position:absolute;left:0;right:0;top:${n.y-u}px;height:${n.h}px`,e===t.uid&&(r.dataset.bare=``),o?a.append(r):a.prepend(r),K(r,o?[{transform:`none`},{transform:ta(0,-n.h-14)}]:[{opacity:1},{opacity:0}],o?{fill:`both`}:{fill:`both`,duration:160,easing:`linear`},()=>r.remove())}let d=n?i.at.get(n):void 0,f=t.uid?t.rows.at.get(t.uid):void 0;if(o&&d?.h){let e=document.createElement(`li`);e.className=`plate`,e.setAttribute(`aria-hidden`,`true`),e.style.cssText=`top:${d.y-u}px;height:${d.h}px`,a.prepend(e),d.li.dataset.bare=``,K(e,[{transform:`scaleY(${f?.h?f.h/d.h:1})`},{transform:`none`}],{},()=>{e.remove(),delete d.li.dataset.bare})}return i}var sa=0;function ca(e){cancelAnimationFrame(sa);let{progress:t}=ir(),n=performance.now(),r=i=>{let a=Math.min(1,Math.max(0,(i-n)/420));a===1?sr.value=null:(sr.value=t.value+(e-t.value)*(1-a)**3,sa=requestAnimationFrame(r))};r(n)}function la(){cancelAnimationFrame(sa),sr.value=null}function ua(e,t,n){let r=Qi(e),i=r?.getBoundingClientRect(),a=i?{x:i.left,y:i.top,w:i.width,h:i.height}:t.side,o={transform:n?ta(0,a.y>innerHeight/2?a.h:-a.h):ta(-a.w,0)},s={transform:`none`};if(!n)for(let t of e.querySelectorAll(`:scope > .head, :scope > .alerts, :scope > main`))K(t,[{transform:ta(r?-a.w:a.w,0)},s]);if(r)return K(r,[o,s]);let{e:c}=t.side,l=document.createElement(`div`);t.onNow&&(l.className=`on-now`),ia(c),c.style.cssText+=`;position:fixed;left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px;z-index:1`,l.append(c),document.body.append(l),K(c,[s,o],{fill:`both`},()=>l.remove())}var da={back:!1,at:-1e9};function fa(e){da={back:e,at:performance.now()}}function pa(e,t,n){if(performance.now()-da.at<3e3)return da.back;let r=t===null?-1:e.order.indexOf(t);return n.includes(e.uid??``)&&(r<0||r>1&&r===e.order.length-1)}var ma=-1e9;function ha(e){let t=performance.now(),n=e.moving&&t-ma<Gi;return ma=t,n}function ga(e,t,n,r,i){if(n===t.uid){Ge(`row`),oa(e,t,n,!1);return}let a=ha(t);Ge();let o=oa(e,t,n,a),s=Qi(e);if(!s!=!t.side)return ua(e,t,i);if(!s||!t.side)return;ca(t.pos);let c=pa(t,n,r);if(a){let e=c?-18:18;for(let t of qi){let n=s.querySelector(Ji[t]);n&&K(n,[{transform:ta(e,0)},{transform:`none`}],Ki)}let n=t.parts.cv;if(n){let t=aa(n,s,!0);K(n.e,[{transform:ta(0,0,n.k),opacity:1},{transform:ta(-e,0,n.k),opacity:0}],{duration:120,easing:`linear`,fill:`both`},t)}return}let l=t.side.x+t.side.w,u=t.rows.at.get(n)??t.rows.heads.get(n),d=o.at.get(t.uid)??o.heads.get(t.uid),f=i&&t.side.y>innerHeight/2;for(let e of qi){let n=e===`cv`,r=Xi(s.querySelector(Ji[e])),i=t.parts[e],a=e!==`who`&&u?.seen?u.parts[e]:null,o=e!==`who`&&d?.seen?d.parts[e]:null,p=e=>n&&!f?{x:l-e.x-e.w*.35,y:e.h*.325,k:.35}:{x:40,y:0,k:1};if(r&&(a?(ra(r.e,{x:a.x-r.x,y:a.y-r.y,k:n?a.wide/r.w:a.k*a.size/r.size},na,!0),a.color!==r.color&&K(r.e,[{color:a.color},{color:r.color}],{duration:110,easing:`linear`})):e===`who`&&u?.seen?K(r.e,[{opacity:0},{opacity:0,offset:.4},{opacity:1}],{easing:`linear`,duration:Wi}):c?ra(r.e,{x:-r.x-r.w-24,y:0,k:1},na,!1):(ra(r.e,p(r),na,!0),K(r.e,[{opacity:0},{opacity:1}],{duration:240,easing:`linear`}))),!i)continue;let m={x:0,y:0,k:i.k},h=aa(i,s,!o),g=(e,t)=>K(i.e,[{opacity:1},{opacity:0}],{duration:e,easing:`linear`,fill:`both`},t);o?(ra(i.e,m,{x:o.x-i.x,y:o.y-i.y,k:n?o.wide/i.w:o.size/i.size},!1,`both`,h),i.color!==o.color&&K(i.e,[{color:i.color},{color:o.color}],{delay:210,duration:90,easing:`linear`,fill:`both`})):e===`who`&&c?g(140,h):c?(ra(i.e,m,p(i),!1,`both`),g(300,h)):(n||g(220),ra(i.e,m,{x:-i.x-i.w*i.k-24,y:0,k:i.k},!1,`both`,h))}let p=c?d:u?.seen?o.at.get(n):void 0;if(p?.seen)for(let e of[`cv`,`t`,`s`]){let t=p.parts[e];t&&K(t.e,c?[{opacity:0},{opacity:0,offset:.86},{opacity:1,offset:.87},{opacity:1}]:[{opacity:0},{opacity:0,offset:.45},{opacity:1,offset:.8},{opacity:1}],{easing:`linear`})}}function _a(e,t,n,r){if(n===t.uid)return;let i=ha(t),a=pa(t,n,r)?-1:1;Ge();let o=e.querySelector(`:scope > .mini`),s=t.mini;if(o&&s&&s!==o){if(i)return K(o,[{transform:ta(18*a,0)},{transform:`none`}],Ki);ia(s),s.style.cssText=`position:fixed;inset:0`,e.append(s),K(s,[{transform:`none`},{transform:`translateX(${-100*a}%)`}],{fill:`both`},()=>s.remove()),K(o,[{transform:`translateX(${100*a}%)`},{transform:`none`}])}}var va=[`aria-label`,`aria-valuenow`],ya={class:`prog-t`},ba={key:0,class:`note`},xa={key:1,class:`note`},Sa=Te(T({__name:`PrepNote`,props:{prep:{},syncedAt:{}},setup(e){let n=e,r=L(performance.now()),i;function a(){r.value=performance.now(),i=setTimeout(a,s.value<10?250:1e3)}k(a),A(()=>clearTimeout(i));let o=v(()=>Math.max(0,(r.value-n.syncedAt)/1e3)),s=v(()=>n.prep.elapsed+o.value),l=v(()=>n.prep.eta===null?null:Math.max(0,n.prep.eta-o.value)),u=[`prep.info`,`prep.connect`,`prep.buffer`,`prep.play`],d=v(()=>{switch(n.prep.stage){case`pending`:case`fetching_info`:return 0;case`starting`:return 1;case`downloading`:return 2;default:return 3}});R(d,e=>Ei(I(u[e])));let f=v(()=>{let e=n.prep;return e.stage===`downloading`?Math.min(100,(e.streaming&&e.target_secs>0?e.buffered_secs/e.target_secs:e.progress)*100):0});function p(e){return e<10?I(`prep.secs`,{n:e.toFixed(1)}):e<90?I(`prep.secs`,{n:Math.round(e)}):I(`prep.minSecs`,{m:Math.floor(e/60),s:Math.round(e%60)})}let h=v(()=>n.prep.stage===`launching`||n.prep.stage===`ready`?I(`prep.startingNow`):l.value===null?I(`prep.estimating`):l.value<.5?I(`prep.anyMoment`):I(`prep.startsIn`,{eta:`${n.prep.eta_estimated?`~`:``}${p(l.value)}`})),g=v(()=>{let e=n.prep;if(d.value===0)return I(`prep.infoHint`);if(d.value===1)return I(`prep.connectHint`);if(d.value===3)return``;let t=e.streaming?I(`prep.buffered`,{have:Math.floor(e.buffered_secs),need:Math.ceil(e.target_secs)}):I(`prep.downloaded`,{pct:Math.round(e.progress*100)});return e.speed?`${t}${I(`common.comma`)}${D(e.speed)}/s`:t}),y=v(()=>{let e=n.prep;return e.streaming&&d.value>=1?I(`prep.streamingHint`,{n:Math.ceil(e.target_secs)}):d.value===2?I(`prep.wholeFileHint`):``});return(e,n)=>(j(),S(`div`,null,[c(`div`,{class:`bar`,role:`progressbar`,"aria-label":z(I)(u[d.value]),"aria-valuenow":d.value===2?Math.round(f.value):void 0},[(j(),S(_,null,t(u,(e,t)=>c(`span`,{key:e,class:Me({done:t<d.value,on:t===d.value})},[t===2&&d.value===2?(j(),S(`i`,{key:0,style:P({transform:`scaleX(${Math.max(.06,f.value/100)})`})},null,4)):m(``,!0)],2)),64))],8,va),c(`div`,ya,[c(`b`,null,B(h.value),1),c(`span`,null,B(z(I)(`prep.waiting`,{t:p(s.value)})),1)]),g.value?(j(),S(`p`,ba,B(g.value),1)):m(``,!0),y.value?(j(),S(`p`,xa,B(y.value),1)):m(``,!0)]))}}),[[`__scopeId`,`data-v-6ddb3f1a`]]),Ca={key:0},wa={class:`track`},Ta=[`title`],Ea=[`max`,`value`,`aria-label`,`aria-valuetext`],Da={class:`prog-t`},Oa={"aria-hidden":`true`},ka={"aria-hidden":`true`},Aa={key:0,class:`note`},ja={key:1,class:`note`},Ma=Te(T({__name:`SeekBar`,setup(e){let{status:n,clock:r}=ir(),{dragAt:a,duration:o,canSeek:s,shownPlayhead:l,shownProgress:u,clampSeek:d,seek:f,scheduleSeek:p}=dr(),h=v(()=>n.value?.current??null),g=L(null),y=!1;function b(e){let t=g.value.getBoundingClientRect();return Math.min(1,Math.max(0,(e.clientX-t.left)/t.width))*o.value}function x(e){s.value&&e.button===0&&(g.value.setPointerCapture(e.pointerId),y=!0,a.value=b(e),e.preventDefault())}function ee(e){y&&g.value.hasPointerCapture(e.pointerId)&&(a.value=b(e))}function C(e){y&&g.value.hasPointerCapture(e.pointerId)&&(y=!1,a.value!==null&&f(a.value))}function w(){y=!1,a.value=null}function T(e){if(!s.value)return;let t={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5,PageDown:-30,PageUp:30}[e.key],n;if(e.key===`Home`)n=0;else if(e.key===`End`)n=o.value-1;else if(t!==void 0)n=(a.value??r.playhead)+t;else return;e.preventDefault(),p(d(n))}let E=L(!1),O=L(0),k=v(()=>Math.round(a.value??(E.value?O.value:r.playhead)));function A(){O.value=r.playhead,E.value=!0}function M(e){let t=e.target,n=Number(t.value)-k.value;if(!n)return;let i=a.value??r.playhead,o=d(i+(Math.abs(n)<5?Math.sign(n)*5:n));p(o),t.value=String(Math.round(o))}let N=v(()=>{let e=o.value;return e?(h.value?.skip_segments??[]).map(([t,n])=>({start:t,end:n,left:t/e*100,width:(Math.min(n,e)-t)/e*100})):[]});return(e,n)=>h.value?(j(),S(`div`,Ca,[c(`div`,{ref_key:`bar`,ref:g,class:Me([`hit`,{seekable:z(s)}]),onPointerdown:x,onPointermove:ee,onPointerup:C,onPointercancel:w},[c(`div`,wa,[h.value.download?(j(),S(`div`,{key:0,class:`buffer`,style:P({transform:`scaleX(${h.value.download.progress})`})},null,4)):m(``,!0),c(`div`,{class:`fill`,style:P({transform:`scaleX(${z(u)})`})},null,4),(j(!0),S(_,null,t(N.value,(e,t)=>(j(),S(`div`,{key:t,class:`skip`,style:P({left:`${e.left}%`,width:`${e.width}%`}),title:z(I)(`np.skipped`,{from:z(ar)(e.start),to:z(ar)(e.end)})},null,12,Ta))),128))]),z(s)?(j(),S(`div`,{key:0,class:`knob`,style:P({left:`${z(u)*100}%`})},null,4)):m(``,!0),z(s)?(j(),S(`input`,{key:1,type:`range`,min:`0`,max:Math.max(1,Math.round(z(o))),step:`1`,value:k.value,"aria-label":z(I)(`np.seek`),"aria-valuetext":z(I)(`np.seekValue`,{at:z(ar)(k.value),total:z(ar)(z(o))}),onFocus:A,onBlur:n[0]||=e=>E.value=!1,onKeydown:T,onInput:M},null,40,Ea)):m(``,!0)],34),c(`div`,Da,[c(`span`,Oa,B(z(ar)(z(l))),1),c(`span`,ka,B(z(o)?z(ar)(z(o)):`--:--`),1)]),h.value.download?(j(),S(`p`,Aa,[i(B(z(I)(`np.bgDownload`,{pct:Math.round(h.value.download.progress*100)})),1),h.value.download.speed?(j(),S(_,{key:0},[i(B(z(I)(`common.comma`))+B(z(D)(h.value.download.speed))+`/s`,1)],64)):m(``,!0),h.value.download.eta?(j(),S(_,{key:1},[i(B(z(I)(`common.comma`))+B(z(I)(`np.bgDone`,{eta:z(ar)(h.value.download.eta)})),1)],64)):m(``,!0)])):m(``,!0),N.value.length?(j(),S(`p`,ja,B(z(I)(`np.skipping`,{n:N.value.length})),1)):m(``,!0)])):m(``,!0)}}),[[`__scopeId`,`data-v-4550ce7f`]]),Na=[`title`],Pa={class:`who-n`},Fa={class:`ava`,"aria-hidden":`true`},Ia=[`aria-hidden`],La={key:0,class:`visually-hidden`},Ra=T({__name:`WhoAsked`,props:{name:{},avatar:{},firstAt:{}},setup(e){let t=e,n=v(()=>[...t.name.trim()][0]?.toUpperCase()??``),r=v(()=>t.firstAt?jr(t.name,t.firstAt):void 0),a=L(!1);return R(()=>t.avatar,()=>{a.value=!1}),(t,o)=>{let s=Ee(`Icon`);return j(),S(`span`,{class:`who`,title:r.value},[e.name===z(`AutoPlay`)?(j(),S(_,{key:0},[E(s,{class:`who-auto`,icon:`infinity`}),c(`span`,Pa,B(z(I)(`queue.auto`)),1)],64)):n.value?(j(),S(_,{key:1},[c(`span`,Fa,[i(B(n.value),1),e.avatar&&!a.value?(j(),d(Gr,{key:0,src:e.avatar,alt:``,referrerpolicy:`no-referrer`,onError:o[0]||=e=>a.value=!0},null,8,[`src`])):m(``,!0)]),c(`span`,{class:`who-n`,"aria-hidden":r.value?!0:void 0},B(e.name),9,Ia),r.value?(j(),S(`span`,La,B(r.value),1)):m(``,!0)],64)):m(``,!0)],8,Na)}}}),za=[`aria-label`],Ba={class:`ttl`},Va={class:`prog`},Ha={class:`ctl`},Ua=[`title`,`aria-label`],Wa=[`title`,`aria-label`],Ga=[`title`,`aria-label`],Ka=[`title`,`aria-label`],qa=[`title`,`aria-label`,`aria-pressed`],Ja={class:`c-vol`},Ya=[`value`,`aria-label`],Xa=[`title`,`aria-label`,`aria-pressed`],Za=[`title`,`aria-label`],Qa=T({__name:`PlayerSide`,props:{current:{},lyricsOpen:{type:Boolean}},emits:[`lyrics`],setup(e,{emit:t}){let n=e,r=t,{status:i,syncedAt:a,control:o,editQueue:s}=ir(),{title:l,artist:u}=Mr(),{showPrep:f}=dr(),{me:p,favoriteIds:h,toggleFav:g}=Mi(),{openCurrentMenu:_}=zi(),y=L(!1);R(()=>i.value?.play,e=>{y.value=!!e},{immediate:!0});async function b(){y.value=!y.value,await o({action:y.value?`resume`:`pause`})||(y.value=!!i.value?.play)}function x(){fa(!1),o({action:`skip`})}function ee(){fa(!0),s({action:`previous`})}let w=[`one-shot`,`repeat`,`single`,`random`,`autoplay`],T={"one-shot":`arrow-right`,repeat:`repeat`,single:`rotate-right`,random:`shuffle`,autoplay:`infinity`},D=L(``),O=!1,k=()=>{O||(D.value=i.value?.mode??``)};R(()=>i.value?.mode,k,{immediate:!0});async function A(){if(D.value=w[(w.indexOf(D.value)+1)%w.length],ji(I(`ctl.modeNow`,{mode:te(D.value)})),O)return;O=!0;let e=C.value,t=``;for(;t!==D.value&&e===C.value&&(t=D.value,await o({action:`mode`,mode:t})););O=!1,k()}let M=L(50),N;R(()=>i.value?.volume,e=>{e!==void 0&&N===void 0&&(M.value=Math.round(e*100))},{immediate:!0});function ne(e){M.value=Number(e.target.value),clearTimeout(N),N=setTimeout(async()=>{await o({action:`volume`,volume:M.value/100}),N=void 0},150)}let F=v(()=>h.value.has(n.current.id)),re=v(()=>!!n.current.lyrics&&n.current.lyrics!==`off`);return(t,n)=>{let o=Ee(`Icon`);return me((j(),S(`aside`,{class:`side`,"aria-label":z(I)(`np.label`)},[(j(),d(Jr,{key:`c${e.current.uid}`,item:e.current,title:z(l),large:``},null,8,[`item`,`title`])),c(`div`,Ba,[(j(),S(`h2`,{key:`t${e.current.uid}`},B(z(l)),1)),(j(),S(`div`,{key:`m${e.current.uid}`,class:`meta`},[c(`span`,null,B(z(u)),1),E(Ra,{name:e.current.requester,avatar:e.current.requester_avatar,"first-at":e.current.first_asked_at},null,8,[`name`,`avatar`,`first-at`])]))]),c(`div`,Va,[z(f)&&z(i)?.prep?(j(),d(Sa,{key:0,prep:z(i).prep,"synced-at":z(a)},null,8,[`prep`,`synced-at`])):(j(),d(Ma,{key:1}))]),c(`div`,Ha,[c(`button`,{type:`button`,class:`c-mode`,title:z(I)(`ctl.modeNow`,{mode:z(te)(D.value)}),"aria-label":z(I)(`ctl.modeNow`,{mode:z(te)(D.value)}),onClick:A},[E(o,{icon:T[D.value]??`arrow-right`},null,8,[`icon`])],8,Ua),c(`button`,{type:`button`,class:`c-prev`,title:z(I)(`ctl.previous`),"aria-label":z(I)(`ctl.previous`),onClick:ee},[E(o,{icon:`backward-step`})],8,Wa),c(`button`,{type:`button`,class:`c-play`,title:z(I)(y.value?`ctl.pause`:`ctl.play`),"aria-label":z(I)(y.value?`ctl.pause`:`ctl.play`),onClick:b},[E(o,{icon:y.value?`pause`:`play`},null,8,[`icon`])],8,Ga),c(`button`,{type:`button`,class:`c-next`,title:z(I)(`ctl.skip`),"aria-label":z(I)(`ctl.skip`),onClick:x},[E(o,{icon:`forward-step`})],8,Ka),z(p)?.can_have_playlists?(j(),S(`button`,{key:0,type:`button`,class:`c-fav`,title:z(I)(F.value?`fav.remove`:`fav.add`),"aria-label":z(I)(`fav.add`),"aria-pressed":F.value,onClick:n[0]||=t=>z(g)(e.current.id,{source:`current`})},[E(o,{icon:F.value?`heart`:[`far`,`heart`]},null,8,[`icon`])],8,qa)):m(``,!0)]),c(`div`,Ja,[c(`label`,null,[E(o,{icon:M.value?`volume-low`:`volume-xmark`},null,8,[`icon`]),c(`input`,{class:`slider`,type:`range`,min:`0`,max:`100`,value:M.value,style:P({"--pct":`${M.value}%`}),"aria-label":z(I)(`ctl.volume`),onInput:ne},null,44,Ya),c(`output`,null,B(M.value),1)]),re.value?(j(),S(`button`,{key:0,type:`button`,title:z(I)(`lyrics.title`),"aria-label":z(I)(`lyrics.title`),"aria-pressed":e.lyricsOpen,onClick:n[1]||=e=>r(`lyrics`)},[E(o,{icon:`microphone-lines`})],8,Xa)):m(``,!0),c(`button`,{type:`button`,class:`c-more`,title:z(I)(`common.more`),"aria-label":z(I)(`common.itemAction`,{action:z(I)(`common.more`),title:z(l)}),"aria-haspopup":`menu`,onClick:n[2]||=(...e)=>z(_)&&z(_)(...e)},[E(o,{icon:`ellipsis`})],8,Za)])],8,za)),[[z(Br)]])}}}),$a={key:0,class:`none`},eo={class:`visually-hidden`},to={class:`sched`,role:`list`},no=[`data-uid`,`aria-current`,`draggable`,`onDragstart`,`onDragover`,`onDrop`],ro={class:`mid`},io={class:`slot-t`},ao={class:`slot-s`},oo={key:0,class:`only-s`},so=[`aria-hidden`],co={key:0,class:`visually-hidden`},lo={class:`len`},uo=[`title`,`aria-label`,`onClick`],fo=[`data-uid`,`data-head`],po=[`aria-expanded`,`onClick`],mo={class:`slot-t`},ho={class:`slot-s`},go={class:`len`},_o=[`title`,`aria-label`,`onClick`],vo={key:2,class:`slot rest`},yo=[`onClick`],bo={class:`slot end`},xo={key:0,class:`face`,"aria-hidden":`true`},So={class:`end-acts`},Co=[`title`,`aria-label`],wo=L(new Set),To=L(new Set),Eo=T({__name:`SchedulePage`,emits:[`search`],setup(e,{emit:n}){let r=n,{status:a}=ir(),{openEntryMenu:o,openGroupMenu:s,openQueueMenu:l}=zi();R(C,()=>{wo.value=new Set,To.value=new Set});let u=L(0);R(a,e=>{if(!e?.current)return;let t=Date.now()-e.playhead*1e3;Math.abs(t-u.value)>2e3&&(u.value=t)},{immediate:!0});let d=new Intl.DateTimeFormat(`en-GB`,{hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`}),f=e=>e===null?``:d.format(e),p=v(()=>{let e=Ni.value,t=a.value,n=[],r=u.value;return e.forEach(({item:i,index:a},o)=>{if(o&&a<e[0].index&&t?.mode!==`repeat`&&(r=null),n.push(r),r===null)return;let s=o?0:(t?.current?.skip_segments??[]).reduce((e,[n,r])=>n>=t.playhead?e+r-n:e,0);r=i.duration&&t?.mode!==`single`?r+(i.duration-s)*1e3:null}),n.push(r),n}),g=v(()=>{let e=Ni.value.map((e,t)=>({...e,at:p.value[t]})),t=[],n=0;for(let r=0;r<e.length;n++){if(n===100&&!To.value.has(``)){t.push({kind:`rest`,key:`rest`,of:``,n:e.length});break}let i=e[r].item.group,a=r+1;if(i&&r)for(;a<e.length&&e[a].item.group?.key===i.key;)a++;let o=e.slice(r,a);if(i&&o.length>1){let e=`g${o.at(-1).item.uid}`;if(t.push({kind:`group`,key:e,group:i,first:o[0],n:o.length,duration:o.reduce((e,t)=>e+(t.item.duration||0),0)}),wo.value.has(i.key)){let n=To.value.has(i.key)?o:o.slice(0,100);for(let e of n)t.push({kind:`song`,key:`m${e.item.uid}`,cell:e,cur:!1,child:!0});n.length<o.length&&t.push({kind:`rest`,key:`r${e}`,of:i.key,n:o.length})}}else t.push({kind:`song`,key:o[0].item.uid,cell:o[0],cur:r===0,child:!1});r=a}return t});function y(e,t){let n=new Set(e.value);n.delete(t)||n.add(t),e.value=n}let b=e=>y(wo,e),x=e=>y(To,e),ee=e=>Math.round(Math.min(170,Math.max(62,62+(e/60-8)*1.6))),w=e=>({"--hgt":`${ee(e)}px`});function T(e){return!e.download||e.is_current?Ar(e):Ar(e)+I(`common.comma`)+(e.download.stage===`downloading`?I(`queue.downloading`,{pct:Math.round(e.download.progress*100)}):I(`queue.preparing`))}let D=e=>e===`AutoPlay`?I(`common.comma`)+I(`queue.auto`):I(`queue.by`,{name:e}),O=e=>e.name||I(`common.untitled`),k=e=>I(`common.itemAction`,{action:I(`common.more`),title:e}),A=v(()=>{switch(a.value?.mode){case`repeat`:return I(`queue.endRepeat`);case`single`:return I(`queue.endSingle`);case`random`:return I(`queue.endRandom`);case`autoplay`:return I(`queue.endAutoplay`);default:return I(`queue.end`)}}),M=v(()=>A.value.split(/(\([^)]+\)\S*)/)),N=L(null),te=L(null);function ne(e,t){N.value=t,e.dataTransfer.effectAllowed=`move`,e.dataTransfer.setData(`text/plain`,t)}function F(e,t){N.value&&(e.preventDefault(),te.value=t)}function re(){N.value=null,te.value=null}function ie(e){let t=N.value;if(re(),!t||t===e)return;let n=e=>Ni.value.findIndex(t=>t.item.uid===e);Ii(t,e,n(t)<n(e)?`after`:`before`)}return(e,n)=>{let u=Ee(`Icon`);return z(a)&&!z(Ni).length?(j(),S(`div`,$a,[c(`h1`,null,B(z(I)(`queue.empty`)),1),c(`p`,null,B(z(I)(`queue.emptyHint`)),1),c(`button`,{type:`button`,class:`btn btn-main`,onClick:n[0]||=e=>r(`search`)},B(z(I)(`queue.goSearch`)),1)])):z(a)?(j(),S(_,{key:1},[c(`h1`,eo,B(z(I)(`nav.now`)),1),c(`ol`,to,[(j(!0),S(_,null,t(g.value,e=>(j(),S(_,{key:e.key},[e.kind===`song`?me((j(),S(`li`,{key:0,class:Me([`slot`,{cur:e.cur,child:e.child,long:!e.cur&&ee(e.cell.item.duration)>90,drag:N.value===e.cell.item.uid,over:te.value===e.cell.item.uid&&N.value!==te.value}]),"data-uid":e.cell.item.uid,style:P(w(e.cell.item.duration)),"aria-current":e.cur||void 0,draggable:!e.cur,onDragstart:t=>ne(t,e.cell.item.uid),onDragover:t=>!e.cur&&F(t,e.cell.item.uid),onDrop:h(t=>ie(e.cell.item.uid),[`prevent`]),onDragend:re},[c(`time`,null,B(f(e.cell.at)),1),E(Jr,{item:e.cell.item,title:z(kr)(e.cell.item),lazy:!e.cur},null,8,[`item`,`title`,`lazy`]),c(`div`,ro,[c(`p`,io,B(z(kr)(e.cell.item)),1),c(`p`,ao,[i(B(T(e.cell.item)),1),e.cell.item.requester?(j(),S(`span`,oo,[c(`span`,{"aria-hidden":e.cell.item.first_asked_at?!0:void 0},B(D(e.cell.item.requester)),9,so),e.cell.item.first_asked_at?(j(),S(`span`,co,B(z(I)(`common.comma`)+z(jr)(e.cell.item.requester,e.cell.item.first_asked_at)),1)):m(``,!0)])):m(``,!0)])]),E(Ra,{name:e.cell.item.requester,avatar:e.cell.item.requester_avatar,"first-at":e.cell.item.first_asked_at},null,8,[`name`,`avatar`,`first-at`]),c(`span`,lo,B(e.cell.item.duration?z(ar)(e.cell.item.duration):``),1),c(`button`,{type:`button`,class:`dots`,title:z(I)(`common.more`),"aria-label":k(z(kr)(e.cell.item)),"aria-haspopup":`menu`,onClick:t=>z(o)(t,e.cell.item.uid)},[E(u,{icon:`ellipsis`})],8,uo)],46,no)),[[z(Br),e.cur]]):e.kind===`group`?(j(),S(`li`,{key:1,class:`slot`,"data-uid":e.key,"data-head":e.first.item.uid,style:P(w(0))},[c(`time`,null,B(f(e.first.at)),1),E(Jr,{item:e.first.item,title:z(kr)(e.first.item),lazy:``},null,8,[`item`,`title`]),c(`button`,{type:`button`,class:`grp`,"aria-expanded":wo.value.has(e.group.key),onClick:t=>b(e.group.key)},[c(`span`,mo,[E(u,{icon:`angle-right`}),i(B(O(e.group)),1)]),c(`span`,ho,B(z(I)(`common.songs`,{n:e.n})),1)],8,po),E(Ra,{name:e.first.item.requester,avatar:e.first.item.requester_avatar,"first-at":e.first.item.first_asked_at},null,8,[`name`,`avatar`,`first-at`]),c(`span`,go,B(e.duration?z(ar)(e.duration):``),1),c(`button`,{type:`button`,class:`dots`,title:z(I)(`common.more`),"aria-label":k(O(e.group)),"aria-haspopup":`menu`,onClick:t=>z(s)(t,e.group,e.first.item.uid)},[E(u,{icon:`ellipsis`})],8,_o)],12,fo)):(j(),S(`li`,vo,[c(`button`,{type:`button`,class:`btn`,onClick:t=>x(e.of)},B(z(I)(`queue.showAll`,{n:e.n})),9,yo)]))],64))),128)),c(`li`,bo,[c(`time`,null,B(f(p.value.at(-1)??null)),1),c(`p`,null,[i(B(M.value[0]),1),M.value[1]?(j(),S(`span`,xo,B(M.value[1]),1)):m(``,!0),i(B(M.value[2]),1)]),c(`div`,So,[c(`button`,{type:`button`,class:`btn`,onClick:n[1]||=e=>r(`search`)},[E(u,{icon:`plus`}),i(B(z(I)(`common.queue`)),1)]),c(`button`,{type:`button`,class:`dots`,title:z(I)(`queue.actions`),"aria-label":z(I)(`queue.actions`),"aria-haspopup":`menu`,onClick:n[2]||=(...e)=>z(l)&&z(l)(...e)},[E(u,{icon:`ellipsis`})],8,Co)])])])],64)):m(``,!0)}}}),Do=[`aria-label`],Oo=[`title`],ko={class:`hint`},Ao=[`aria-label`,`onClick`],jo=new Set,Mo=T({__name:`SongNotices`,setup(e){let{status:n}=ir(),r=L([]),i=new Map;function a(e){let t=`notice.${e.reason}`;return I(t in ue?t:`notice.error`,e.params)}function o(e){clearTimeout(i.get(e)),i.delete(e),r.value=r.value.filter(t=>t.id!==e)}function s(){for(let e of i.values())clearTimeout(e);i.clear()}function l(){s();for(let e of r.value)i.set(e.id,setTimeout(()=>o(e.id),2e4))}return R(()=>n.value?.notices,e=>{let t=(e??[]).filter(e=>!jo.has(e.id));if(t.length){for(let e of t)jo.add(e.id);r.value=[...r.value,...t].slice(-3),l(),Ei(t.map(e=>`${I(`notice.heading`)}: ${e.title}. ${a(e)}`).join(` `),{assertive:!0})}},{immediate:!0}),R(C,(e,t)=>{t&&(s(),r.value=[])}),A(s),(e,n)=>{let i=Ee(`Icon`);return j(!0),S(_,null,t(r.value,e=>(j(),S(`div`,{key:e.id,class:`alert`,role:`group`,"aria-label":z(I)(`notice.label`),onPointerenter:s,onPointerleave:l,onFocusin:s,onFocusout:l},[E(i,{icon:`triangle-exclamation`}),c(`div`,null,[c(`p`,null,[c(`b`,null,B(z(I)(`notice.heading`)),1)]),c(`p`,{class:`truncate`,title:e.title},B(e.title),9,Oo),c(`p`,ko,B(a(e)),1)]),c(`button`,{type:`button`,class:`row-ic`,"aria-label":`${z(I)(`common.dismiss`)}: ${e.title}`,onClick:t=>o(e.id)},[E(i,{icon:`xmark`})],8,Ao)],40,Do))),128)}}}),No={class:`page`},Po={class:`acts`},Fo=Symbol(`retryView`),Io=T({__name:`ViewLoadError`,props:{error:{}},setup(e){let t=()=>location.reload(),n=l(Fo,t);return k(()=>Ei(I(`nav.loadFailed`),{assertive:!0})),(e,r)=>(j(),S(`section`,No,[c(`p`,null,B(z(I)(`nav.loadFailed`)),1),c(`div`,Po,[c(`button`,{type:`button`,class:`btn btn-main`,onClick:r[0]||=(...e)=>z(n)&&z(n)(...e)},B(z(I)(`common.retry`)),1),c(`button`,{type:`button`,class:`btn`,onClick:t},B(z(I)(`nav.reload`)),1)])]))}});async function Lo(){try{await Se()}catch{}location.href=`../auth/logout`}function Ro(){let{me:e}=oi(),t=v(()=>!!e.value?.identity),n=v(()=>e.value?.source===`discord`);return{me:e,signedIn:t,loginHref:v(()=>!F&&e.value?.discord_login_available&&!n.value?`${ce}?next=${encodeURIComponent(location.pathname+location.search)}`:``),canSignOut:v(()=>n.value&&!F),signOut:Lo}}var zo=L([]),Bo=L(!1),Vo=L(!1),Ho=L(!1),Uo=!1;async function Wo(){try{let e=await g();zo.value=e.guilds,Bo.value=e.owner,Vo.value=e.multi;let t=e.guilds.map(e=>e.id);t.includes(C.value)||(C.value=e.guilds.find(e=>e.selected)?.id??t[0]??``)}catch{}finally{Ho.value=!0}}function Go(e){e!==C.value&&(C.value=e)}var Ko=v(()=>zo.value.find(e=>e.id===C.value)??null),qo=v(()=>!!Ko.value?.can_manage),Jo=v(()=>Ho.value&&Vo.value&&zo.value.length===0);function Yo(){return Uo||(Uo=!0,Wo()),{guilds:zo,owner:Bo,multi:Vo,loaded:Ho,selectedGuild:C,currentGuild:Ko,canManage:qo,noAccess:Jo,reloadGuilds:Wo,selectGuild:Go}}var Xo=oe(`settingsTab`),Zo=L(Xo===`me`||Xo===`server`?Xo:`channel`);R(Zo,e=>he(`settingsTab`,e));var Qo=document.documentElement,$o=window.matchMedia(`(prefers-color-scheme: dark)`),es=L($o.matches);$o.addEventListener(`change`,e=>{es.value=e.matches});var ts=e=>e===`light`||e===`dark`?e:`auto`,ns=L(ts(oe(`theme`))),rs=v(()=>Qo.getAttribute(`data-theme-default`)===`dark`||es.value?`dark`:`light`),is=v(()=>ns.value===`auto`?rs.value:ns.value);function as(e){ns.value=e,e===`auto`?Qo.removeAttribute(`data-theme`):Qo.setAttribute(`data-theme`,e),document.querySelector(`meta[name="color-scheme"]`)?.setAttribute(`content`,e===`auto`?Qo.hasAttribute(`data-theme-default`)?`dark`:`light dark`:e)}as(ns.value),window.addEventListener(`storage`,e=>{e.key===`theme`&&as(ts(e.newValue))});function os(e){as(e),e===`auto`?xe(`theme`):he(`theme`,e)}function ss(){let e=is.value===`dark`?`light`:`dark`;os(e===rs.value?`auto`:e)}function cs(){return{theme:ns,scheme:is,setTheme:os,toggleTheme:ss}}var ls=`.app, .head, .tabs, .head-end, .alerts, .main, .page, .names, .songs, .p-cache > div, .two, .none, .sched, .log, .lyr, .box, :is(.page, .names, .songs, .c-list, .log) > :is(ul, ol)`,us=e=>e.matches(ls)&&![...e.childNodes].some(e=>e instanceof Text&&e.data.trim()),ds=e=>us(e)?[...e.children].flatMap(ds):[e],fs=`cubic-bezier(.1, .88, .2, 1)`,ps=`cubic-bezier(.6, 0, .9, .4)`,ms=new Map;function hs(e,{from:t=0,to:n=0,duration:r,spread:i,wait:a=0,easing:o},s){let c=innerWidth,l=innerHeight,u=Math.max(1e3,c*1.15),d=e=>`perspective(${u}px) rotateY(${e}deg)`,f=[...e];for(let e of f)ms.get(e)?.finish();let p=f.map(e=>[e,e.getBoundingClientRect()]).filter(([,e])=>e.width>1&&e.bottom>0&&e.top<l+60).map(([e,t])=>[e,t,getComputedStyle(e).display===`inline`]),m=p.length;m||s?.();for(let[e,u,f]of p){e.style.transformOrigin=`${-u.left}px ${l/2-u.top}px`,f&&(e.style.display=`inline-block`);let p=We(`turn`,e,[{transform:d(t),opacity:+!t},{opacity:1,offset:t?.3:.55},{transform:d(n),opacity:+!n}],{duration:r,easing:o,delay:a+i*(u.top/l*.8+u.left/c*.2),fill:n?`both`:`backwards`},()=>{ms.get(e)===p&&(ms.delete(e),e.style.transformOrigin=``,f&&(e.style.display=``)),--m||s?.()});ms.set(e,p)}}function gs(e,t){let n=t?{from:72,duration:440,spread:220,easing:fs}:{from:86,duration:760,spread:460,easing:fs},r=t?.5:1;hs(e.querySelectorAll(Le.matches?`:scope > .side`:`:scope > .side > *`),n),hs([...e.querySelectorAll(`:scope > .head, :scope > .alerts`)].flatMap(ds),{...n,wait:60*r}),ws(e,{...n,wait:130*r},e.querySelectorAll(`:scope > main`))}var _s=1500,vs=1e4,ys=null,bs=null,xs,Ss=0;function Cs(){clearTimeout(xs),cancelAnimationFrame(Ss),Ss=0,ys?.disconnect();for(let e of[`click`,`input`])bs?.removeEventListener(e,Cs,!0);ys=bs=null}function ws(e,t,n){Cs();let r=performance.now(),i=new Set,a=()=>{i.size&&(Ss||=requestAnimationFrame(()=>{Ss=0,hs([...i].filter(e=>e.isConnected),{...t,wait:Math.max(0,(t.wait??0)-(performance.now()-r))}),i.clear()}))},o=new Map,s=t=>{if(!(t instanceof HTMLElement)||ms.has(t))return;let n=!1;for(let r=t.parentElement;r&&r!==e.parentElement;r=r.parentElement){if(ms.has(r)||i.has(r))return;o.has(r)||o.set(r,us(r)),n||=!o.get(r)}if(n)(t.matches(`button, input, select`)||t.closest(`main`)&&!t.matches(`.cv`)&&t.textContent?.trim())&&i.add(t);else for(let e of ds(t))i.add(e)};for(let e of n)for(let t of ds(e))i.add(t);a(),ys=new MutationObserver(e=>{let t=i.size;o.clear();for(let{addedNodes:t}of e)t.forEach(s);i.size!==t&&(a(),clearTimeout(xs),xs=setTimeout(Cs,_s))}),ys.observe(e,{childList:!0,subtree:!0}),xs=setTimeout(Cs,vs),bs=e;for(let t of[`click`,`input`])e.addEventListener(t,Cs,!0)}var Ts=`.names, .songs, .box, .log`,Es=`[data-stay]`;function Ds(e,t){let n=e.getBoundingClientRect(),r=[e,...e.querySelectorAll(Ts)].map(e=>e.scrollTop),i=t?e.cloneNode(!0):e;if(t){let t=e.querySelectorAll(`select`);i.querySelectorAll(`select`).forEach((e,n)=>{e.selectedIndex=t[n].selectedIndex});for(let e of i.querySelectorAll(Es))e.style.visibility=`hidden`}let a=e.closest(`main`)?.getBoundingClientRect()??n,o=`inset(${Math.max(0,a.top-n.top)}px 0 ${Math.max(0,n.bottom-a.bottom)}px)`;return{e:i,tops:r,css:`position:fixed;left:${n.left}px;top:${n.top}px;width:${n.width}px;height:${n.height}px;overflow:hidden;clip-path:${o}`}}function Os(e,t,n){let r=document.createElement(`div`);r.className=t,r.inert=!0,r.setAttribute(`aria-hidden`,`true`),r.style.cssText=`position:relative;z-index:1;pointer-events:none`;for(let{e:t,css:n}of e)t.style.cssText+=`;${n}`,r.append(t);document.body.append(r);for(let{e:t,tops:n}of e)[t,...t.querySelectorAll(Ts)].forEach((e,t)=>{n[t]&&(e.scrollTop=n[t])});hs(e.flatMap(({e})=>ds(e)),{to:n?60:-50,duration:170,spread:60,easing:ps},()=>r.remove())}var ks=e=>({from:e?-50:72,duration:440,spread:190,wait:130,easing:fs});function As(e,{card:t,back:n}){let r=e.querySelector(`:scope > main`),i=t?e.querySelector(`:scope > .side`):null,a=[r&&Ds(r,!1),i&&Ds(i,!0)].filter(e=>!!e),o=e.classList.contains(`on-now`)?`on-now`:``,s=[...e.querySelectorAll(`:scope > .alerts > *`)].map(e=>Ds(e,!1));return()=>{Os([...a,...s.filter(({e})=>!e.isConnected)],o,n);let t=e.querySelector(`:scope > main`),r=[...e.querySelectorAll(`:scope > .alerts > *`)].filter(e=>!s.some(({e:t})=>t===e));ws(t,ks(n),[t,...r]),i&&hs([i],{from:72,duration:440,spread:0,wait:220,easing:fs})}}async function js(e,t,n=!1){let r=()=>Le.matches||!e?.matches(`.p-a`)?e:e.querySelector(`.songs`),i=!Ie.matches&&!document.hidden,a=i?r():null,o=a?Ds(a,!0):null;t(),await f(),i&&e&&(o&&Os([o],``,n),ws(e,ks(n),[...r()?.children??[]].filter(e=>!e.matches(Es))))}var Ms=1e4,Ns=1200,Ps=300,Fs=e=>new Promise(t=>setTimeout(t,e));function Is(e,t){let{status:n,history:r,refresh:i}=ir(),a=!0,o=null,s=null;function c(){Cs(),la(),Ge(),o=null,s=null}let l=()=>({ready:!!n.value,page:t(),uid:n.value?.current?.uid??null,order:Ni.value.map(e=>e.item.uid)}),u=null,d=()=>{let e=l();return`${e.ready} ${e.page} ${e.uid} ${e.order.join()}`},p=e=>e===`now`||e===`lyrics`;R(d,()=>{let t=l(),n=u;u=t;let r=e.value;if(ot(),!r||!n||a||Ie.matches||document.hidden)return c();!n.ready&&t.page===`now`?(c(),s=()=>gs(r,!0)):t.page===n.page?(Cs(),Ge(`turn`),o=ea(r,n.uid,n.order)):(c(),s=As(r,{card:Le.matches&&p(t.page)!==p(n.page),back:n.page===`lyrics`&&t.page===`now`}))},{flush:`pre`,immediate:!0}),R(d,()=>{let t=e.value;t&&u&&(s?s():o&&Re.matches?_a(t,o,u.uid,u.order):o&&ga(t,o,u.uid,u.order,Le.matches),s=null,o=null)},{flush:`post`}),R(d,st,{flush:`post`});let m=t=>e.value?.toggleAttribute(`data-wait`,t),h=!1,g=0,_=0;async function v(){m(!Ie.matches);let t=()=>{},r=new Promise(e=>{t=R(n,t=>{t&&e()},{immediate:!0,flush:`post`})});await Promise.race([r,Fs(Ns)]),t(),await f(),e.value&&(m(!1),document.hidden?h=!0:(a=!1,Ie.matches||gs(e.value,!1)))}async function y(){let t=++_;if(document.hidden){g=Date.now(),c(),a=!0;return}if(!h&&!g)return;let n=h,r=!n&&Date.now()-g>=Ms;m((n||r)&&!Ie.matches),await Promise.race([i(),Fs(Ps)]),await f(),t===_&&e.value&&(m(!1),a=!1,h=!1,(n||r)&&!Ie.matches&&gs(e.value,r))}function b(){c(),!Re.matches&&!a&&!Ie.matches&&e.value&&gs(e.value,!0)}k(()=>{Ve(e.value),document.addEventListener(`visibilitychange`,y),Re.addEventListener(`change`,b),v()}),A(()=>{c(),Ve(null),document.removeEventListener(`visibilitychange`,y),Re.removeEventListener(`change`,b)});let x=new Map;R(()=>[...Ni.value.slice(1,3).map(e=>e.item),...r.value.slice(-1)].filter(e=>e.has_thumbnail).map(e=>Ae(N(e.id,{version:e.artwork||`pending`}))),e=>{for(let t of x.keys())e.includes(t)||x.delete(t);for(let t of e)if(!x.has(t)){if(F)x.set(t,null),Ur(t,`low`);else{let e=new Image;e.fetchPriority=`low`,e.src=t,x.set(t,e)}}},{immediate:!0})}var Ls={class:`head`},Rs=[`aria-label`],zs=[`aria-current`,`onClick`],Bs=[`aria-current`],Vs={class:`head-end`},Hs={key:0,class:`ch`},Us=[`title`,`aria-label`],Ws=[`title`],Gs=[`href`],Ks={class:`alerts`},qs={key:0,class:`alert`},Js={key:1,class:`alert`},Ys={class:`hint`},Xs=[`href`],Zs={key:2,class:`alert`},Qs=T({__name:`App`,setup(e){let n={search:()=>ke(()=>import(`./SearchPage-D-FT3ixe.js`),__vite__mapDeps([0,1,2,3]),import.meta.url),library:()=>ke(()=>import(`./LibraryPage-dSOiEQn6.js`),__vite__mapDeps([4,1,2,5]),import.meta.url),lists:()=>ke(()=>import(`./PlaylistsPage-vv0lgQDU.js`),__vite__mapDeps([6,1,2,7,8]),import.meta.url),stats:()=>ke(()=>import(`./StatsPage-CkMbBhyO.js`),__vite__mapDeps([9,1,10]),import.meta.url),cache:()=>ke(()=>import(`./CachePage-C6c0eaoQ.js`),__vite__mapDeps([11,1,12]),import.meta.url),logs:()=>ke(()=>import(`./LogsPage-BkJzdRou.js`),__vite__mapDeps([13,1,7,14]),import.meta.url),settings:()=>ke(()=>import(`./SettingsPage-CZdvz_6C.js`),__vite__mapDeps([15,1,7,16]),import.meta.url)},r={now:`nav.now`,search:`nav.search`,library:`nav.library`,lists:`nav.lists`,stats:`nav.stats`,cache:`nav.cache`,logs:`nav.logs`,settings:`nav.settings`},i=[{view:`now`,icon:`list-ul`},{view:`search`,icon:`magnifying-glass`},{view:`library`,icon:`music`},{view:`lists`,icon:`compact-disc`}];function a(e){return u({loader:n[e],errorComponent:Io,onError(e,t,n,r){r<=1?setTimeout(t,1e3):n()}})}let o=le({});for(let e of Object.keys(n))o[e]=a(e);function s(){let e=()=>{for(let e of Object.keys(n))n[e]().then(t=>{A.value!==e&&(o[e]=se(t.default))},()=>{})};`requestIdleCallback`in window?window.requestIdleCallback(e,{timeout:4e3}):setTimeout(e,1500)}k(s);let{status:l,error:p}=ir(),{me:h}=oi(),{guilds:g,currentGuild:y,noAccess:x,selectGuild:ee}=Yo(),{scheme:C,toggleTheme:w}=cs(),{signedIn:T,loginHref:D}=Ro(),O=v(()=>l.value?.current??null),A=L(`now`),M=L(null);function N(){let e=M.value;e&&(e.tabIndex=-1,e.addEventListener(`blur`,()=>e.removeAttribute(`tabindex`),{once:!0}),e.focus({preventScroll:!0}))}async function te(e){A.value=e,await f();let t=document.activeElement;t&&t!==document.body||N()}b(Fo,()=>{A.value!==`now`&&(N(),o[A.value]=a(A.value))});let ne=v(()=>[{view:`stats`,icon:`chart-simple`},...h.value?.can_manage_cache?[{view:`cache`,icon:`floppy-disk`}]:[],...h.value?.can_view_logs?[{view:`logs`,icon:`file-lines`}]:[],{view:`settings`,icon:`gear`}]),P=v(()=>i.some(e=>e.view===A.value));R(ne,e=>{!P.value&&!e.some(e=>e.view===A.value)&&(A.value=`now`)});let re=()=>g.value.map(e=>({label:e.name,checked:e.id===y.value?.id,run:()=>ee(e.id)})),ie=v(()=>!F&&g.value.length>1),ae=matchMedia(`(max-width: 719px)`);function oe(e){Fe(e,[...ne.value.map(e=>({label:I(r[e.view]),icon:e.icon,run:()=>{te(e.view)}})),...ie.value&&ae.matches?[{label:I(`guild.switch`),icon:`server`,run:re}]:[],{label:I(C.value===`dark`?`theme.toLight`:`theme.toDark`),icon:C.value===`dark`?`sun`:`moon`,run:w}])}function ce(){Zo.value=`me`,te(`settings`)}let ue=L(!1),fe=v(()=>!!O.value?.lyrics&&O.value.lyrics!==`off`),pe=v(()=>A.value===`now`&&ue.value&&fe.value);function me(){ue.value=!pe.value,ue.value&&te(`now`)}let he=L(null),ge=v(()=>pe.value?`lyrics`:A.value);return Is(he,()=>ge.value),R([A,de],()=>{document.title=`${I(r[A.value])} · DJ Bot`},{immediate:!0}),(e,n)=>{let a=Ee(`Icon`);return j(),S(_,null,[c(`div`,{ref_key:`appEl`,ref:he,class:Me([`app`,{"on-now":A.value===`now`,idle:!O.value}])},[E(ei),O.value?(j(),d(Qa,{key:0,current:O.value,"lyrics-open":pe.value,onLyrics:me},null,8,[`current`,`lyrics-open`])):m(``,!0),c(`header`,Ls,[c(`nav`,{class:`tabs`,"aria-label":z(I)(`nav.pages`)},[(j(),S(_,null,t(i,e=>c(`button`,{key:e.view,type:`button`,"aria-current":A.value===e.view?`page`:void 0,onClick:t=>te(e.view)},[E(a,{class:`ic`,icon:e.icon},null,8,[`icon`]),c(`span`,null,B(z(I)(r[e.view])),1)],8,zs)),64)),c(`button`,{type:`button`,"aria-current":P.value?void 0:`page`,"aria-haspopup":`menu`,onClick:oe},[E(a,{class:`ic`,icon:`bars`}),c(`span`,null,B(z(I)(`nav.more`)),1)],8,Bs)],8,Rs),c(`div`,Vs,[z(l)?.voice_channel?(j(),S(`span`,Hs,B(z(l).voice_channel.name),1)):m(``,!0),ie.value&&z(y)?(j(),S(`button`,{key:1,type:`button`,class:`head-btn`,title:z(I)(`guild.switch`),"aria-label":`${z(I)(`guild.switch`)}: ${z(y).name}`,"aria-haspopup":`menu`,onClick:n[0]||=e=>z(Fe)(e,re(),z(I)(`guild.switch`))},[c(`span`,null,B(z(y).name),1),E(a,{icon:`angle-down`})],8,Us)):m(``,!0),z(T)?(j(),S(`button`,{key:2,type:`button`,class:`head-btn`,title:z(I)(`me.title`),onClick:ce},[E(Ra,{name:z(h).display_name,avatar:z(h).discord_avatar},null,8,[`name`,`avatar`])],8,Ws)):z(D)?(j(),S(`a`,{key:3,class:`btn`,href:z(D)},B(z(I)(`me.loginDiscord`)),9,Gs)):m(``,!0)])]),c(`div`,Ks,[z(p)?(j(),S(`div`,qs,[E(a,{icon:`triangle-exclamation`}),c(`div`,null,B(z(I)(`np.unreachable`)),1)])):m(``,!0),z(x)?(j(),S(`div`,Js,[E(a,{icon:`lock`}),c(`div`,null,[c(`p`,null,[c(`b`,null,B(z(I)(`guild.noAccessTitle`)),1)]),c(`p`,Ys,B(z(I)(`guild.noAccessHint`)),1)]),z(D)?(j(),S(`a`,{key:0,class:`btn btn-main`,href:z(D)},B(z(I)(`me.loginDiscord`)),9,Xs)):m(``,!0)])):A.value===`now`&&z(l)&&!z(l).voice_channel?(j(),S(`div`,Zs,[E(a,{icon:`volume-xmark`}),c(`div`,null,B(z(I)(`np.notInVoice`)),1)])):m(``,!0),E(Mo)]),(j(),S(`main`,{key:ge.value,ref_key:`mainEl`,ref:M,class:`main`},[A.value===`now`?(j(),S(_,{key:0},[pe.value?(j(),d(Or,{key:0,current:O.value,onClose:n[1]||=e=>ue.value=!1},null,8,[`current`])):z(x)?m(``,!0):(j(),d(Eo,{key:1,onSearch:n[2]||=e=>te(`search`)}))],64)):(j(),d(ve(z(o)[A.value]),{key:1}))]))],2),E(wn),c(`div`,{class:Me([`toast`,{on:z(ki)}]),"aria-hidden":`true`},B(z(Oi)),3)],64)}}}),$s={key:1,class:`gate`},ec={key:1},tc=Te(T({__name:`ActivityGate`,setup(e){let t=v(()=>{let e=`act.err.${Ne.error}`;return e in ue?I(e):I(`act.err.other`,{code:Ne.error||`?`})});R(()=>Ne.phase,e=>{e===`error`&&Ei(`${I(`act.failedTitle`)}: ${t.value}`,{assertive:!0})});function n(){ee()}return k(()=>{F&&(ee(),window.addEventListener(`pagehide`,o))}),A(()=>window.removeEventListener(`pagehide`,o)),(e,r)=>!z(F)||z(Ne).phase===`ready`?(j(),d(Qs,{key:0})):(j(),S(`main`,$s,[z(Ne).phase===`error`?(j(),S(_,{key:0},[c(`h1`,null,B(z(I)(`act.failedTitle`)),1),c(`p`,null,B(t.value),1),c(`button`,{type:`button`,class:`btn btn-main`,onClick:n},B(z(I)(`act.retry`)),1)],64)):(j(),S(`p`,ec,B(z(I)(`act.connecting`)),1))]))}}),[[`__scopeId`,`data-v-1ccaba3c`]]),nc=M(null),rc=0,ic=0;function ac(){return rc++,()=>{rc--}}function oc(e){try{return window.confirm(e)}catch{return!1}}function sc(e){let t=typeof e==`string`?{message:e}:e;return rc===0?Promise.resolve(oc(t.message)):(nc.value?.resolve(!1),new Promise(e=>{let n=!1,r={...t,id:++ic,resolve:t=>{n||(n=!0,nc.value===r&&(nc.value=null),e(t))}};nc.value=r}))}function cc(){return{confirm:sc}}var lc=[`aria-labelledby`,`aria-describedby`],uc={method:`dialog`},dc=[`id`],fc=[`id`],pc={class:`do`},mc=Te(T({__name:`ConfirmDialog`,setup(e){let t=L(),n=L(),r=L(null),i=ne(),a=ne(),o;k(()=>{o=ac()}),A(()=>{o?.(),r.value?.resolve(!1)}),R(nc,async e=>{if(!e)return;r.value=e,await f();let i=t.value;if(!i)e.resolve(oc(e.message));else if(i.open)n.value?.focus();else{i.returnValue=``;try{i.showModal()}catch{e.resolve(oc(e.message))}}});function s(){let e=t.value,n=e?.returnValue===`confirm`;e&&(e.returnValue=``),r.value?.resolve(n)}return(e,o)=>(j(),S(`dialog`,{ref_key:`dlg`,ref:t,class:`ask`,"aria-labelledby":z(i),"aria-describedby":r.value?.title?z(a):void 0,onClose:s},[c(`form`,uc,[c(`h2`,{id:z(i)},B(r.value?.title||r.value?.message),9,dc),r.value?.title?(j(),S(`p`,{key:0,id:z(a)},B(r.value.message),9,fc)):m(``,!0),c(`div`,pc,[c(`button`,{ref_key:`cancelBtn`,ref:n,value:`cancel`,autofocus:``,class:`btn`},B(r.value?.cancelLabel||z(I)(`common.cancel`)),513),c(`button`,{value:`confirm`,class:Me([`btn btn-main`,{"is-danger":r.value?.destructive}])},B(r.value?.confirmLabel||z(I)(`common.confirm`)),3)])])],40,lc))}}),[[`__scopeId`,`data-v-6f41867e`]]);function hc(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function gc(e){if(Array.isArray(e))return e}function _c(e){if(Array.isArray(e))return hc(e)}function vc(e,t){if(!(e instanceof t))throw TypeError(`Cannot call a class as a function`)}function yc(e,t){for(var n=0;n<t.length;n++){var r=t[n];r.enumerable=r.enumerable||!1,r.configurable=!0,`value`in r&&(r.writable=!0),Object.defineProperty(e,Ac(r.key),r)}}function bc(e,t,n){return t&&yc(e.prototype,t),n&&yc(e,n),Object.defineProperty(e,"prototype",{writable:!1}),e}function xc(e,t){var n=typeof Symbol<`u`&&e[Symbol.iterator]||e[`@@iterator`];if(!n){if(Array.isArray(e)||(n=Mc(e))||t&&e&&typeof e.length==`number`){n&&(e=n);var r=0,i=function(){};return{s:i,n:function(){return r>=e.length?{done:!0}:{done:!1,value:e[r++]}},e:function(e){throw e},f:i}}throw TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}var a,o=!0,s=!1;return{s:function(){n=n.call(e)},n:function(){var e=n.next();return o=e.done,e},e:function(e){s=!0,a=e},f:function(){try{o||n.return==null||n.return()}finally{if(s)throw a}}}}function q(e,t,n){return(t=Ac(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function Sc(e){if(typeof Symbol<`u`&&e[Symbol.iterator]!=null||e[`@@iterator`]!=null)return Array.from(e)}function Cc(e,t){var n=e==null?null:typeof Symbol<`u`&&e[Symbol.iterator]||e[`@@iterator`];if(n!=null){var r,i,a,o,s=[],c=!0,l=!1;try{if(a=(n=n.call(e)).next,t===0){if(Object(n)!==n)return;c=!1}else for(;!(c=(r=a.call(n)).done)&&(s.push(r.value),s.length!==t);c=!0);}catch(e){l=!0,i=e}finally{try{if(!c&&n.return!=null&&(o=n.return(),Object(o)!==o))return}finally{if(l)throw i}}return s}}function wc(){throw TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function Tc(){throw TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function Ec(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function J(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?Ec(Object(n),!0).forEach(function(t){q(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):Ec(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function Dc(e,t){return gc(e)||Cc(e,t)||Mc(e,t)||wc()}function Oc(e){return _c(e)||Sc(e)||Mc(e)||Tc()}function kc(e,t){if(typeof e!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t||`default`);if(typeof r!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function Ac(e){var t=kc(e,`string`);return typeof t==`symbol`?t:t+``}function jc(e){"@babel/helpers - typeof";return jc=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},jc(e)}function Mc(e,t){if(e){if(typeof e==`string`)return hc(e,t);var n={}.toString.call(e).slice(8,-1);return n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`?Array.from(e):n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?hc(e,t):void 0}}var Nc=function(){},Pc={},Fc={},Ic=null,Lc={mark:Nc,measure:Nc};try{typeof window<`u`&&(Pc=window),typeof document<`u`&&(Fc=document),typeof MutationObserver<`u`&&(Ic=MutationObserver),typeof performance<`u`&&(Lc=performance)}catch{}var Rc=(Pc.navigator||{}).userAgent,zc=Rc===void 0?``:Rc,Bc=Pc,Y=Fc,Vc=Ic,Hc=Lc;Bc.document;var Uc=!!Y.documentElement&&!!Y.head&&typeof Y.addEventListener==`function`&&typeof Y.createElement==`function`,Wc=~zc.indexOf(`MSIE`)||~zc.indexOf(`Trident/`),Gc,Kc=/fa(k|kd|s|r|l|t|d|dr|dl|dt|b|slr|slpr|wsb|tl|ns|nds|es|gt|jr|jfr|jdr|usb|ufsb|udsb|cr|ss|sr|sl|st|sds|sdr|sdl|sdt|sldr|slpdr|pr|ms|vs)?[\-\ ]/,qc=/Font ?Awesome ?([567 ]*)(Solid|Regular|Light|Thin|Duotone|Brands|Free|Pro|Sharp Duotone|Sharp|Kit|Notdog Duo|Notdog|Chisel|Etch|Graphite|Thumbprint|Jelly Fill|Jelly Duo|Jelly|Utility|Utility Fill|Utility Duo|Slab Press|Slab|Slab Duo|Slab Press Duo|Pixel|Mosaic|Vellum|Whiteboard)?.*/i,Jc={classic:{fa:`solid`,fas:`solid`,"fa-solid":`solid`,far:`regular`,"fa-regular":`regular`,fal:`light`,"fa-light":`light`,fat:`thin`,"fa-thin":`thin`,fab:`brands`,"fa-brands":`brands`},duotone:{fa:`solid`,fad:`solid`,"fa-solid":`solid`,"fa-duotone":`solid`,fadr:`regular`,"fa-regular":`regular`,fadl:`light`,"fa-light":`light`,fadt:`thin`,"fa-thin":`thin`},sharp:{fa:`solid`,fass:`solid`,"fa-solid":`solid`,fasr:`regular`,"fa-regular":`regular`,fasl:`light`,"fa-light":`light`,fast:`thin`,"fa-thin":`thin`},"sharp-duotone":{fa:`solid`,fasds:`solid`,"fa-solid":`solid`,fasdr:`regular`,"fa-regular":`regular`,fasdl:`light`,"fa-light":`light`,fasdt:`thin`,"fa-thin":`thin`},slab:{"fa-regular":`regular`,faslr:`regular`},"slab-press":{"fa-regular":`regular`,faslpr:`regular`},"slab-duo":{"fa-regular":`regular`,fasldr:`regular`},"slab-press-duo":{"fa-regular":`regular`,faslpdr:`regular`},thumbprint:{"fa-light":`light`,fatl:`light`},vellum:{"fa-solid":`solid`,favs:`solid`},pixel:{"fa-regular":`regular`,fapr:`regular`},mosaic:{"fa-solid":`solid`,fams:`solid`},whiteboard:{"fa-semibold":`semibold`,fawsb:`semibold`},notdog:{"fa-solid":`solid`,fans:`solid`},"notdog-duo":{"fa-solid":`solid`,fands:`solid`},etch:{"fa-solid":`solid`,faes:`solid`},graphite:{"fa-thin":`thin`,fagt:`thin`},jelly:{"fa-regular":`regular`,fajr:`regular`},"jelly-fill":{"fa-regular":`regular`,fajfr:`regular`},"jelly-duo":{"fa-regular":`regular`,fajdr:`regular`},chisel:{"fa-regular":`regular`,facr:`regular`},utility:{"fa-semibold":`semibold`,fausb:`semibold`},"utility-duo":{"fa-semibold":`semibold`,faudsb:`semibold`},"utility-fill":{"fa-semibold":`semibold`,faufsb:`semibold`}},Yc={GROUP:`duotone-group`,SWAP_OPACITY:`swap-opacity`,PRIMARY:`primary`,SECONDARY:`secondary`},Xc=[`fa-classic`,`fa-duotone`,`fa-sharp`,`fa-sharp-duotone`,`fa-thumbprint`,`fa-whiteboard`,`fa-notdog`,`fa-notdog-duo`,`fa-chisel`,`fa-etch`,`fa-graphite`,`fa-jelly`,`fa-jelly-fill`,`fa-jelly-duo`,`fa-slab`,`fa-slab-press`,`fa-slab-press-duo`,`fa-slab-duo`,`fa-mosaic`,`fa-pixel`,`fa-vellum`,`fa-utility`,`fa-utility-duo`,`fa-utility-fill`],X=`classic`,Zc=`duotone`,Qc=`sharp`,$c=`sharp-duotone`,el=`chisel`,tl=`etch`,nl=`graphite`,rl=`jelly`,il=`jelly-duo`,al=`jelly-fill`,ol=`mosaic`,sl=`notdog`,cl=`notdog-duo`,ll=`pixel`,ul=`slab`,dl=`slab-duo`,fl=`slab-press`,pl=`slab-press-duo`,ml=`thumbprint`,hl=`utility`,gl=`utility-duo`,_l=`utility-fill`,vl=`vellum`,yl=`whiteboard`,bl=`Classic`,xl=`Duotone`,Sl=`Sharp`,Cl=`Sharp Duotone`,wl=`Chisel`,Tl=`Etch`,El=`Graphite`,Dl=`Jelly`,Ol=`Jelly Duo`,kl=`Jelly Fill`,Al=`Mosaic`,jl=`Notdog`,Ml=`Notdog Duo`,Nl=`Pixel`,Pl=`Slab`,Fl=`Slab Duo`,Il=`Slab Press`,Ll=`Slab Press Duo`,Rl=`Thumbprint`,zl=`Utility`,Bl=`Utility Duo`,Vl=`Utility Fill`,Hl=`Vellum`,Ul=`Whiteboard`,Wl=[X,Zc,Qc,$c,el,tl,nl,rl,il,al,ol,sl,cl,ll,ul,dl,fl,pl,ml,hl,gl,_l,vl,yl];Gc={},q(q(q(q(q(q(q(q(q(q(Gc,X,bl),Zc,xl),Qc,Sl),$c,Cl),el,wl),tl,Tl),nl,El),rl,Dl),il,Ol),al,kl),q(q(q(q(q(q(q(q(q(q(Gc,ol,Al),sl,jl),cl,Ml),ll,Nl),ul,Pl),dl,Fl),fl,Il),pl,Ll),ml,Rl),hl,zl),q(q(q(q(Gc,gl,Bl),_l,Vl),vl,Hl),yl,Ul);var Gl={classic:{900:`fas`,400:`far`,normal:`far`,300:`fal`,100:`fat`},duotone:{900:`fad`,400:`fadr`,300:`fadl`,100:`fadt`},sharp:{900:`fass`,400:`fasr`,300:`fasl`,100:`fast`},"sharp-duotone":{900:`fasds`,400:`fasdr`,300:`fasdl`,100:`fasdt`},slab:{400:`faslr`},"slab-press":{400:`faslpr`},"slab-duo":{400:`fasldr`},"slab-press-duo":{400:`faslpdr`},vellum:{900:`favs`},mosaic:{900:`fams`},pixel:{400:`fapr`},whiteboard:{600:`fawsb`},thumbprint:{300:`fatl`},notdog:{900:`fans`},"notdog-duo":{900:`fands`},etch:{900:`faes`},graphite:{100:`fagt`},chisel:{400:`facr`},jelly:{400:`fajr`},"jelly-fill":{400:`fajfr`},"jelly-duo":{400:`fajdr`},utility:{600:`fausb`},"utility-duo":{600:`faudsb`},"utility-fill":{600:`faufsb`}},Kl={"Font Awesome 7 Free":{900:`fas`,400:`far`},"Font Awesome 7 Pro":{900:`fas`,400:`far`,normal:`far`,300:`fal`,100:`fat`},"Font Awesome 7 Brands":{400:`fab`,normal:`fab`},"Font Awesome 7 Duotone":{900:`fad`,400:`fadr`,normal:`fadr`,300:`fadl`,100:`fadt`},"Font Awesome 7 Sharp":{900:`fass`,400:`fasr`,normal:`fasr`,300:`fasl`,100:`fast`},"Font Awesome 7 Sharp Duotone":{900:`fasds`,400:`fasdr`,normal:`fasdr`,300:`fasdl`,100:`fasdt`},"Font Awesome 7 Jelly":{400:`fajr`,normal:`fajr`},"Font Awesome 7 Jelly Fill":{400:`fajfr`,normal:`fajfr`},"Font Awesome 7 Jelly Duo":{400:`fajdr`,normal:`fajdr`},"Font Awesome 7 Slab":{400:`faslr`,normal:`faslr`},"Font Awesome 7 Slab Press":{400:`faslpr`,normal:`faslpr`},"Font Awesome 7 Slab Duo":{400:`fasldr`,normal:`fasldr`},"Font Awesome 7 Slab Press Duo":{400:`faslpdr`,normal:`faslpdr`},"Font Awesome 7 Pixel":{400:`fapr`,normal:`fapr`},"Font Awesome 7 Mosaic":{900:`fams`,normal:`fams`},"Font Awesome 7 Vellum":{900:`favs`,normal:`favs`},"Font Awesome 7 Thumbprint":{300:`fatl`,normal:`fatl`},"Font Awesome 7 Notdog":{900:`fans`,normal:`fans`},"Font Awesome 7 Notdog Duo":{900:`fands`,normal:`fands`},"Font Awesome 7 Etch":{900:`faes`,normal:`faes`},"Font Awesome 7 Graphite":{100:`fagt`,normal:`fagt`},"Font Awesome 7 Chisel":{400:`facr`,normal:`facr`},"Font Awesome 7 Whiteboard":{600:`fawsb`,normal:`fawsb`},"Font Awesome 7 Utility":{600:`fausb`,normal:`fausb`},"Font Awesome 7 Utility Duo":{600:`faudsb`,normal:`faudsb`},"Font Awesome 7 Utility Fill":{600:`faufsb`,normal:`faufsb`}},ql=new Map([[`classic`,{defaultShortPrefixId:`fas`,defaultStyleId:`solid`,styleIds:[`solid`,`regular`,`light`,`thin`,`brands`],futureStyleIds:[],defaultFontWeight:900}],[`duotone`,{defaultShortPrefixId:`fad`,defaultStyleId:`solid`,styleIds:[`solid`,`regular`,`light`,`thin`],futureStyleIds:[],defaultFontWeight:900}],[`sharp`,{defaultShortPrefixId:`fass`,defaultStyleId:`solid`,styleIds:[`solid`,`regular`,`light`,`thin`],futureStyleIds:[],defaultFontWeight:900}],[`sharp-duotone`,{defaultShortPrefixId:`fasds`,defaultStyleId:`solid`,styleIds:[`solid`,`regular`,`light`,`thin`],futureStyleIds:[],defaultFontWeight:900}],[`chisel`,{defaultShortPrefixId:`facr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`etch`,{defaultShortPrefixId:`faes`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`graphite`,{defaultShortPrefixId:`fagt`,defaultStyleId:`thin`,styleIds:[`thin`],futureStyleIds:[],defaultFontWeight:100}],[`jelly`,{defaultShortPrefixId:`fajr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`jelly-duo`,{defaultShortPrefixId:`fajdr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`jelly-fill`,{defaultShortPrefixId:`fajfr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`mosaic`,{defaultShortPrefixId:`fams`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`notdog`,{defaultShortPrefixId:`fans`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`notdog-duo`,{defaultShortPrefixId:`fands`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`pixel`,{defaultShortPrefixId:`fapr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`slab`,{defaultShortPrefixId:`faslr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`slab-duo`,{defaultShortPrefixId:`fasldr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`slab-press`,{defaultShortPrefixId:`faslpr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`slab-press-duo`,{defaultShortPrefixId:`faslpdr`,defaultStyleId:`regular`,styleIds:[`regular`],futureStyleIds:[],defaultFontWeight:400}],[`thumbprint`,{defaultShortPrefixId:`fatl`,defaultStyleId:`light`,styleIds:[`light`],futureStyleIds:[],defaultFontWeight:300}],[`utility`,{defaultShortPrefixId:`fausb`,defaultStyleId:`semibold`,styleIds:[`semibold`],futureStyleIds:[],defaultFontWeight:600}],[`utility-duo`,{defaultShortPrefixId:`faudsb`,defaultStyleId:`semibold`,styleIds:[`semibold`],futureStyleIds:[],defaultFontWeight:600}],[`utility-fill`,{defaultShortPrefixId:`faufsb`,defaultStyleId:`semibold`,styleIds:[`semibold`],futureStyleIds:[],defaultFontWeight:600}],[`vellum`,{defaultShortPrefixId:`favs`,defaultStyleId:`solid`,styleIds:[`solid`],futureStyleIds:[],defaultFontWeight:900}],[`whiteboard`,{defaultShortPrefixId:`fawsb`,defaultStyleId:`semibold`,styleIds:[`semibold`],futureStyleIds:[],defaultFontWeight:600}]]),Jl={chisel:{regular:`facr`},classic:{brands:`fab`,light:`fal`,regular:`far`,solid:`fas`,thin:`fat`},duotone:{light:`fadl`,regular:`fadr`,solid:`fad`,thin:`fadt`},etch:{solid:`faes`},graphite:{thin:`fagt`},jelly:{regular:`fajr`},"jelly-duo":{regular:`fajdr`},"jelly-fill":{regular:`fajfr`},mosaic:{solid:`fams`},notdog:{solid:`fans`},"notdog-duo":{solid:`fands`},pixel:{regular:`fapr`},sharp:{light:`fasl`,regular:`fasr`,solid:`fass`,thin:`fast`},"sharp-duotone":{light:`fasdl`,regular:`fasdr`,solid:`fasds`,thin:`fasdt`},slab:{regular:`faslr`},"slab-duo":{regular:`fasldr`},"slab-press":{regular:`faslpr`},"slab-press-duo":{regular:`faslpdr`},thumbprint:{light:`fatl`},utility:{semibold:`fausb`},"utility-duo":{semibold:`faudsb`},"utility-fill":{semibold:`faufsb`},vellum:{solid:`favs`},whiteboard:{semibold:`fawsb`}},Yl=[`fak`,`fa-kit`,`fakd`,`fa-kit-duotone`],Xl={kit:{fak:`kit`,"fa-kit":`kit`},"kit-duotone":{fakd:`kit-duotone`,"fa-kit-duotone":`kit-duotone`}},Zl=[`kit`];q(q({},`kit`,`Kit`),`kit-duotone`,`Kit Duotone`);var Ql={kit:{"fa-kit":`fak`},"kit-duotone":{"fa-kit-duotone":`fakd`}},$l={"Font Awesome Kit":{400:`fak`,normal:`fak`},"Font Awesome Kit Duotone":{400:`fakd`,normal:`fakd`}},eu={kit:{fak:`fa-kit`},"kit-duotone":{fakd:`fa-kit-duotone`}},tu={kit:{kit:`fak`},"kit-duotone":{"kit-duotone":`fakd`}},nu,ru={GROUP:`duotone-group`,SWAP_OPACITY:`swap-opacity`,PRIMARY:`primary`,SECONDARY:`secondary`},iu=[`fa-classic`,`fa-duotone`,`fa-sharp`,`fa-sharp-duotone`,`fa-thumbprint`,`fa-whiteboard`,`fa-notdog`,`fa-notdog-duo`,`fa-chisel`,`fa-etch`,`fa-graphite`,`fa-jelly`,`fa-jelly-fill`,`fa-jelly-duo`,`fa-slab`,`fa-slab-press`,`fa-slab-press-duo`,`fa-slab-duo`,`fa-mosaic`,`fa-pixel`,`fa-vellum`,`fa-utility`,`fa-utility-duo`,`fa-utility-fill`];nu={},q(q(q(q(q(q(q(q(q(q(nu,`classic`,`Classic`),`duotone`,`Duotone`),`sharp`,`Sharp`),`sharp-duotone`,`Sharp Duotone`),`chisel`,`Chisel`),`etch`,`Etch`),`graphite`,`Graphite`),`jelly`,`Jelly`),`jelly-duo`,`Jelly Duo`),`jelly-fill`,`Jelly Fill`),q(q(q(q(q(q(q(q(q(q(nu,`mosaic`,`Mosaic`),`notdog`,`Notdog`),`notdog-duo`,`Notdog Duo`),`pixel`,`Pixel`),`slab`,`Slab`),`slab-duo`,`Slab Duo`),`slab-press`,`Slab Press`),`slab-press-duo`,`Slab Press Duo`),`thumbprint`,`Thumbprint`),`utility`,`Utility`),q(q(q(q(nu,`utility-duo`,`Utility Duo`),`utility-fill`,`Utility Fill`),`vellum`,`Vellum`),`whiteboard`,`Whiteboard`),q(q({},`kit`,`Kit`),`kit-duotone`,`Kit Duotone`);var au={classic:{"fa-brands":`fab`,"fa-duotone":`fad`,"fa-light":`fal`,"fa-regular":`far`,"fa-solid":`fas`,"fa-thin":`fat`},duotone:{"fa-regular":`fadr`,"fa-light":`fadl`,"fa-thin":`fadt`},sharp:{"fa-solid":`fass`,"fa-regular":`fasr`,"fa-light":`fasl`,"fa-thin":`fast`},"sharp-duotone":{"fa-solid":`fasds`,"fa-regular":`fasdr`,"fa-light":`fasdl`,"fa-thin":`fasdt`},slab:{"fa-regular":`faslr`},"slab-press":{"fa-regular":`faslpr`},"slab-duo":{"fa-regular":`fasldr`},"slab-press-duo":{"fa-regular":`faslpdr`},pixel:{"fa-regular":`fapr`},mosaic:{"fa-solid":`fams`},vellum:{"fa-solid":`favs`},whiteboard:{"fa-semibold":`fawsb`},thumbprint:{"fa-light":`fatl`},notdog:{"fa-solid":`fans`},"notdog-duo":{"fa-solid":`fands`},etch:{"fa-solid":`faes`},graphite:{"fa-thin":`fagt`},jelly:{"fa-regular":`fajr`},"jelly-fill":{"fa-regular":`fajfr`},"jelly-duo":{"fa-regular":`fajdr`},chisel:{"fa-regular":`facr`},utility:{"fa-semibold":`fausb`},"utility-duo":{"fa-semibold":`faudsb`},"utility-fill":{"fa-semibold":`faufsb`}},ou={classic:[`fas`,`far`,`fal`,`fat`,`fad`],duotone:[`fadr`,`fadl`,`fadt`],sharp:[`fass`,`fasr`,`fasl`,`fast`],"sharp-duotone":[`fasds`,`fasdr`,`fasdl`,`fasdt`],slab:[`faslr`],"slab-press":[`faslpr`],"slab-duo":[`fasldr`],"slab-press-duo":[`faslpdr`],pixel:[`fapr`],mosaic:[`fams`],vellum:[`favs`],whiteboard:[`fawsb`],thumbprint:[`fatl`],notdog:[`fans`],"notdog-duo":[`fands`],etch:[`faes`],graphite:[`fagt`],jelly:[`fajr`],"jelly-fill":[`fajfr`],"jelly-duo":[`fajdr`],chisel:[`facr`],utility:[`fausb`],"utility-duo":[`faudsb`],"utility-fill":[`faufsb`]},su={classic:{fab:`fa-brands`,fad:`fa-duotone`,fal:`fa-light`,far:`fa-regular`,fas:`fa-solid`,fat:`fa-thin`},duotone:{fadr:`fa-regular`,fadl:`fa-light`,fadt:`fa-thin`},sharp:{fass:`fa-solid`,fasr:`fa-regular`,fasl:`fa-light`,fast:`fa-thin`},"sharp-duotone":{fasds:`fa-solid`,fasdr:`fa-regular`,fasdl:`fa-light`,fasdt:`fa-thin`},slab:{faslr:`fa-regular`},"slab-press":{faslpr:`fa-regular`},"slab-duo":{fasldr:`fa-regular`},"slab-press-duo":{faslpdr:`fa-regular`},pixel:{fapr:`fa-regular`},mosaic:{fams:`fa-solid`},vellum:{favs:`fa-solid`},whiteboard:{fawsb:`fa-semibold`},thumbprint:{fatl:`fa-light`},notdog:{fans:`fa-solid`},"notdog-duo":{fands:`fa-solid`},etch:{faes:`fa-solid`},graphite:{fagt:`fa-thin`},jelly:{fajr:`fa-regular`},"jelly-fill":{fajfr:`fa-regular`},"jelly-duo":{fajdr:`fa-regular`},chisel:{facr:`fa-regular`},utility:{fausb:`fa-semibold`},"utility-duo":{faudsb:`fa-semibold`},"utility-fill":{faufsb:`fa-semibold`}},cu=`fa.fas.far.fal.fat.fad.fadr.fadl.fadt.fab.fass.fasr.fasl.fast.fasds.fasdr.fasdl.fasdt.faslr.faslpr.fasldr.faslpdr.fapr.fams.favs.fawsb.fatl.fans.fands.faes.fagt.fajr.fajfr.fajdr.facr.fausb.faudsb.faufsb`.split(`.`).concat(iu,[`fa-solid`,`fa-regular`,`fa-light`,`fa-thin`,`fa-duotone`,`fa-brands`,`fa-semibold`]),lu=[`solid`,`regular`,`light`,`thin`,`duotone`,`brands`,`semibold`],uu=[1,2,3,4,5,6,7,8,9,10],du=uu.concat([11,12,13,14,15,16,17,18,19,20]),fu=[].concat(Oc(Object.keys(ou)),lu,[`aw`,`fw`,`pull-left`,`pull-right`],[`2xs`,`xs`,`sm`,`lg`,`xl`,`2xl`,`beat`,`beat-fade`,`border`,`bounce`,`buzz`,`canvas-square`,`canvas-roomy`,`fade`,`flip-360`,`flip-both`,`flip-horizontal`,`flip-vertical`,`flip`,`float`,`inverse`,`jello`,`layers`,`layers-bottom-left`,`layers-bottom-right`,`layers-counter`,`layers-text`,`layers-top-left`,`layers-top-right`,`li`,`pull-end`,`pull-start`,`pulse`,`rotate-180`,`rotate-270`,`rotate-90`,`rotate-by`,`shake`,`spin-pulse`,`spin-reverse`,`spin`,`spin-snap`,`spin-snap-4`,`spin-snap-8`,`stack-1x`,`stack-2x`,`stack`,`swing`,`ul`,`wag`,`width-auto`,`width-fixed`,ru.GROUP,ru.SWAP_OPACITY,ru.PRIMARY,ru.SECONDARY],uu.map(function(e){return`${e}x`}),du.map(function(e){return`w-${e}`})),pu={"Font Awesome 5 Free":{900:`fas`,400:`far`},"Font Awesome 5 Pro":{900:`fas`,400:`far`,normal:`far`,300:`fal`},"Font Awesome 5 Brands":{400:`fab`,normal:`fab`},"Font Awesome 5 Duotone":{900:`fad`}},mu=`___FONT_AWESOME___`,hu=16,gu=`fa`,_u=`svg-inline--fa`,vu=`data-fa-i2svg`,yu=`data-fa-pseudo-element`,bu=`data-fa-pseudo-element-pending`,xu=`data-prefix`,Su=`data-icon`,Cu=`fontawesome-i2svg`,wu=`async`,Tu=[`HTML`,`HEAD`,`STYLE`,`SCRIPT`],Eu=[`::before`,`::after`,`:before`,`:after`],Du=function(){try{return!0}catch{return!1}}();function Ou(e){return new Proxy(e,{get:function(e,t){return t in e?e[t]:e[X]}})}var ku=J({},Jc);ku[X]=J(J(J(J({},{"fa-duotone":`duotone`}),Jc[X]),Xl.kit),Xl[`kit-duotone`]);var Au=Ou(ku),ju=J({},Jl);ju[X]=J(J(J(J({},{duotone:`fad`}),ju[X]),tu.kit),tu[`kit-duotone`]);var Mu=Ou(ju),Nu=J({},su);Nu[X]=J(J({},Nu[X]),eu.kit);var Pu=Ou(Nu),Fu=J({},au);Fu[X]=J(J({},Fu[X]),Ql.kit),Ou(Fu);var Iu=Kc,Lu=`fa-layers-text`,Ru=qc;Ou(J({},Gl));var zu=[`class`,`data-prefix`,`data-icon`,`data-fa-transform`,`data-fa-mask`],Bu=Yc,Vu=[].concat(Oc(Zl),Oc(fu)),Hu=Bc.FontAwesomeConfig||{};function Uu(e){var t=Y.querySelector(`script[`+e+`]`);if(t)return t.getAttribute(e)}function Wu(e){return e===``?!0:e===`false`?!1:e===`true`||e}Y&&typeof Y.querySelector==`function`&&[[`data-family-prefix`,`familyPrefix`],[`data-css-prefix`,`cssPrefix`],[`data-family-default`,`familyDefault`],[`data-style-default`,`styleDefault`],[`data-replacement-class`,`replacementClass`],[`data-auto-replace-svg`,`autoReplaceSvg`],[`data-auto-add-css`,`autoAddCss`],[`data-search-pseudo-elements`,`searchPseudoElements`],[`data-search-pseudo-elements-warnings`,`searchPseudoElementsWarnings`],[`data-search-pseudo-elements-full-scan`,`searchPseudoElementsFullScan`],[`data-observe-mutations`,`observeMutations`],[`data-mutate-approach`,`mutateApproach`],[`data-keep-original-source`,`keepOriginalSource`],[`data-measure-performance`,`measurePerformance`],[`data-show-missing-icons`,`showMissingIcons`]].forEach(function(e){var t=Dc(e,2),n=t[0],r=t[1],i=Wu(Uu(n));i!=null&&(Hu[r]=i)});var Gu={styleDefault:`solid`,familyDefault:X,cssPrefix:gu,replacementClass:_u,autoReplaceSvg:!0,autoAddCss:!0,searchPseudoElements:!1,searchPseudoElementsWarnings:!0,searchPseudoElementsFullScan:!1,observeMutations:!0,mutateApproach:`async`,keepOriginalSource:!0,measurePerformance:!1,showMissingIcons:!0};Hu.familyPrefix&&(Hu.cssPrefix=Hu.familyPrefix);var Ku=J(J({},Gu),Hu);Ku.autoReplaceSvg||(Ku.observeMutations=!1);var Z={};Object.keys(Gu).forEach(function(e){Object.defineProperty(Z,e,{enumerable:!0,set:function(t){Ku[e]=t,qu.forEach(function(e){return e(Z)})},get:function(){return Ku[e]}})}),Object.defineProperty(Z,"familyPrefix",{enumerable:!0,set:function(e){Ku.cssPrefix=e,qu.forEach(function(e){return e(Z)})},get:function(){return Ku.cssPrefix}}),Bc.FontAwesomeConfig=Z;var qu=[];function Ju(e){return qu.push(e),function(){qu.splice(qu.indexOf(e),1)}}var Yu=hu,Xu={size:16,x:0,y:0,rotate:0,flipX:!1,flipY:!1};function Zu(e){if(e&&Uc){var t=Y.createElement(`style`);t.setAttribute(`type`,`text/css`),t.innerHTML=e;for(var n=Y.head.childNodes,r=null,i=n.length-1;i>-1;i--){var a=n[i],o=(a.tagName||``).toUpperCase();[`STYLE`,`LINK`].indexOf(o)>-1&&(r=a)}return Y.head.insertBefore(t,r),e}}var Qu=`0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ`;function $u(){for(var e=12,t=``;e-->0;)t+=Qu[Math.random()*62|0];return t}function ed(e){for(var t=[],n=(e||[]).length>>>0;n--;)t[n]=e[n];return t}function td(e){return e.classList?ed(e.classList):(e.getAttribute(`class`)||``).split(` `).filter(function(e){return e})}function nd(e){return`${e}`.replace(/&/g,`&amp;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}function rd(e){return Object.keys(e||{}).reduce(function(t,n){return t+`${n}="${nd(e[n])}" `},``).trim()}function id(e){return Object.keys(e||{}).reduce(function(t,n){return t+`${n}: ${e[n].trim()};`},``)}function ad(e){return e.size!==Xu.size||e.x!==Xu.x||e.y!==Xu.y||e.rotate!==Xu.rotate||e.flipX||e.flipY}function od(e){var t=e.transform,n=e.containerWidth,r=e.iconWidth;return{outer:{transform:`translate(${n/2} 256)`},inner:{transform:`${`translate(${t.x*32}, ${t.y*32}) `} ${`scale(${t.size/16*(t.flipX?-1:1)}, ${t.size/16*(t.flipY?-1:1)}) `} ${`rotate(${t.rotate} 0 0)`}`},path:{transform:`translate(${r/2*-1} -256)`}}}function sd(e){var t=e.transform,n=e.width,r=n===void 0?hu:n,i=e.height,a=i===void 0?hu:i,o=e.startCentered,s=o!==void 0&&o,c=``;return c+=s&&Wc?`translate(${t.x/Yu-r/2}em, ${t.y/Yu-a/2}em) `:s?`translate(calc(-50% + ${t.x/Yu}em), calc(-50% + ${t.y/Yu}em)) `:`translate(${t.x/Yu}em, ${t.y/Yu}em) `,c+=`scale(${t.size/Yu*(t.flipX?-1:1)}, ${t.size/Yu*(t.flipY?-1:1)}) `,c+=`rotate(${t.rotate}deg) `,c}var cd=`:root, :host {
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
}`;function ld(){var e=gu,t=_u,n=Z.cssPrefix,r=Z.replacementClass,i=cd;if(n!==e||r!==t){var a=RegExp(`\\.${e}\\-`,`g`),o=RegExp(`\\--${e}\\-`,`g`),s=RegExp(`\\.${t}`,`g`);i=i.replace(a,`.${n}-`).replace(o,`--${n}-`).replace(s,`.${r}`)}return i}var ud=!1;function dd(){Z.autoAddCss&&!ud&&(Zu(ld()),ud=!0)}var fd={mixout:function(){return{dom:{css:ld,insertCss:dd}}},hooks:function(){return{beforeDOMElementCreation:function(){dd()},beforeI2svg:function(){dd()}}}},pd=Bc||{};pd[mu]||(pd[mu]={}),pd[mu].styles||(pd[mu].styles={}),pd[mu].hooks||(pd[mu].hooks={}),pd[mu].shims||(pd[mu].shims=[]);var md=pd[mu],hd=[],gd=function(){Y.removeEventListener(`DOMContentLoaded`,gd),_d=1,hd.map(function(e){return e()})},_d=!1;Uc&&(_d=(Y.documentElement.doScroll?/^loaded|^c/:/^loaded|^i|^c/).test(Y.readyState),_d||Y.addEventListener(`DOMContentLoaded`,gd));function vd(e){Uc&&(_d?setTimeout(e,0):hd.push(e))}function yd(e){var t=e.tag,n=e.attributes,r=n===void 0?{}:n,i=e.children,a=i===void 0?[]:i;return typeof e==`string`?nd(e):`<${t} ${rd(r)}>${a.map(yd).join(``)}</${t}>`}function bd(e,t,n){if(e&&e[t]&&e[t][n])return{prefix:t,iconName:n,icon:e[t][n]}}var xd=function(e,t){return function(n,r,i,a){return e.call(t,n,r,i,a)}},Sd=function(e,t,n,r){var i=Object.keys(e),a=i.length,o=r===void 0?t:xd(t,r),s,c,l;for(n===void 0?(s=1,l=e[i[0]]):(s=0,l=n);s<a;s++)c=i[s],l=o(l,e[c],c,e);return l};function Cd(e){return Oc(e).length===1?e.codePointAt(0).toString(16):null}function wd(e){return Object.keys(e).reduce(function(t,n){var r=e[n];return r.icon?t[r.iconName]=r.icon:t[n]=r,t},{})}function Td(e,t){var n=(arguments.length>2&&arguments[2]!==void 0?arguments[2]:{}).skipHooks,r=n!==void 0&&n,i=wd(t);typeof md.hooks.addPack==`function`&&!r?md.hooks.addPack(e,wd(t)):md.styles[e]=J(J({},md.styles[e]||{}),i),e===`fas`&&Td(`fa`,t)}var Ed=md.styles,Dd=md.shims,Od=Object.keys(Pu),kd=Od.reduce(function(e,t){return e[t]=Object.keys(Pu[t]),e},{}),Ad=null,jd={},Md={},Nd={},Pd={},Fd={};function Id(e){return~Vu.indexOf(e)}function Ld(e,t){var n=t.split(`-`),r=n[0],i=n.slice(1).join(`-`);return r===e&&i!==``&&!Id(i)?i:null}var Rd=function(){var e=function(e){return Sd(Ed,function(t,n,r){return t[r]=Sd(n,e,{}),t},{})};jd=e(function(e,t,n){return t[3]&&(e[t[3]]=n),t[2]&&t[2].filter(function(e){return typeof e==`number`}).forEach(function(t){e[t.toString(16)]=n}),e}),Md=e(function(e,t,n){return e[n]=n,t[2]&&t[2].filter(function(e){return typeof e==`string`}).forEach(function(t){e[t]=n}),e}),Fd=e(function(e,t,n){var r=t[2];return e[n]=n,r.forEach(function(t){e[t]=n}),e});var t=`far`in Ed||Z.autoFetchSvg,n=Sd(Dd,function(e,n){var r=n[0],i=n[1],a=n[2];return i===`far`&&!t&&(i=`fas`),typeof r==`string`&&(e.names[r]={prefix:i,iconName:a}),typeof r==`number`&&(e.unicodes[r.toString(16)]={prefix:i,iconName:a}),e},{names:{},unicodes:{}});Nd=n.names,Pd=n.unicodes,Ad=qd(Z.styleDefault,{family:Z.familyDefault})};Ju(function(e){Ad=qd(e.styleDefault,{family:Z.familyDefault})}),Rd();function zd(e,t){return(jd[e]||{})[t]}function Bd(e,t){return(Md[e]||{})[t]}function Vd(e,t){return(Fd[e]||{})[t]}function Hd(e){return Nd[e]||{prefix:null,iconName:null}}function Ud(e){var t=Pd[e],n=zd(`fas`,e);return t||(n?{prefix:`fas`,iconName:n}:null)||{prefix:null,iconName:null}}function Wd(){return Ad}var Gd=function(){return{prefix:null,iconName:null,rest:[]}};function Kd(e){var t=X,n=Od.reduce(function(e,t){return e[t]=`${Z.cssPrefix}-${t}`,e},{});return Wl.forEach(function(r){(e.includes(n[r])||e.some(function(e){return kd[r].includes(e)}))&&(t=r)}),t}function qd(e){var t=(arguments.length>1&&arguments[1]!==void 0?arguments[1]:{}).family,n=t===void 0?X:t,r=Au[n][e];if(n===Zc&&!e)return`fad`;var i=Mu[n][e]||Mu[n][r],a=e in md.styles?e:null;return i||a||null}function Jd(e){var t=[],n=null;return e.forEach(function(e){var r=Ld(Z.cssPrefix,e);r?n=r:e&&t.push(e)}),{iconName:n,rest:t}}function Yd(e){return e.sort().filter(function(e,t,n){return n.indexOf(e)===t})}var Xd=cu.concat(Yl);function Zd(e){var t=(arguments.length>1&&arguments[1]!==void 0?arguments[1]:{}).skipLookups,n=t!==void 0&&t,r=null,i=Yd(e.filter(function(e){return Xd.includes(e)})),a=Yd(e.filter(function(e){return!Xd.includes(e)})),o=Dc(i.filter(function(e){return r=e,!Xc.includes(e)}),1)[0],s=o===void 0?null:o,c=Kd(i),l=J(J({},Jd(a)),{},{prefix:qd(s,{family:c})});return J(J(J({},l),tf({values:e,family:c,styles:Ed,config:Z,canonical:l,givenPrefix:r})),Qd(n,r,l))}function Qd(e,t,n){var r=n.prefix,i=n.iconName;if(e||!r||!i)return{prefix:r,iconName:i};var a=t===`fa`?Hd(i):{},o=Vd(r,i);return i=a.iconName||o||i,r=a.prefix||r,r===`far`&&!Ed.far&&Ed.fas&&!Z.autoFetchSvg&&(r=`fas`),{prefix:r,iconName:i}}var $d=Wl.filter(function(e){return e!==X||e!==Zc}),ef=Object.keys(su).filter(function(e){return e!==X}).map(function(e){return Object.keys(su[e])}).flat();function tf(e){var t=e.values,n=e.family,r=e.canonical,i=e.givenPrefix,a=i===void 0?``:i,o=e.styles,s=o===void 0?{}:o,c=e.config,l=c===void 0?{}:c,u=n===Zc,d=t.includes(`fa-duotone`)||t.includes(`fad`),f=l.familyDefault===`duotone`,p=r.prefix===`fad`||r.prefix===`fa-duotone`;return!u&&(d||f||p)&&(r.prefix=`fad`),(t.includes(`fa-brands`)||t.includes(`fab`))&&(r.prefix=`fab`),!r.prefix&&$d.includes(n)&&(Object.keys(s).find(function(e){return ef.includes(e)})||l.autoFetchSvg)&&(r.prefix=ql.get(n).defaultShortPrefixId,r.iconName=Vd(r.prefix,r.iconName)||r.iconName),(r.prefix===`fa`||a===`fa`)&&(r.prefix=Wd()||`fas`),r}var nf=function(){function e(){vc(this,e),this.definitions={}}return bc(e,[{key:`add`,value:function(){var e=this,t=[...arguments].reduce(this._pullDefinitions,{});Object.keys(t).forEach(function(n){e.definitions[n]=J(J({},e.definitions[n]||{}),t[n]),Td(n,t[n]);var r=Pu[X][n];r&&Td(r,t[n]),Rd()})}},{key:`reset`,value:function(){this.definitions={}}},{key:`_pullDefinitions`,value:function(e,t){var n=t.prefix&&t.iconName&&t.icon?{0:t}:t;return Object.keys(n).map(function(t){var r=n[t],i=r.prefix,a=r.iconName,o=r.icon,s=o[2];e[i]||(e[i]={}),s.length>0&&s.forEach(function(t){typeof t==`string`&&(e[i][t]=o)}),e[i][a]=o}),e}}])}(),rf=[],af={},of={},sf=Object.keys(of);function cf(e,t){var n=t.mixoutsTo;return rf=e,af={},Object.keys(of).forEach(function(e){sf.indexOf(e)===-1&&delete of[e]}),rf.forEach(function(e){var t=e.mixout?e.mixout():{};if(Object.keys(t).forEach(function(e){typeof t[e]==`function`&&(n[e]=t[e]),jc(t[e])===`object`&&Object.keys(t[e]).forEach(function(r){n[e]||(n[e]={}),n[e][r]=t[e][r]})}),e.hooks){var r=e.hooks();Object.keys(r).forEach(function(e){af[e]||(af[e]=[]),af[e].push(r[e])})}e.provides&&e.provides(of)}),n}function lf(e,t){var n=[...arguments].slice(2);return(af[e]||[]).forEach(function(e){t=e.apply(null,[t].concat(n))}),t}function uf(e){var t=[...arguments].slice(1);(af[e]||[]).forEach(function(e){e.apply(null,t)})}function df(){var e=arguments[0],t=Array.prototype.slice.call(arguments,1);return of[e]?of[e].apply(null,t):void 0}function ff(e){e.prefix===`fa`&&(e.prefix=`fas`);var t=e.iconName,n=e.prefix||Wd();if(t)return t=Vd(n,t)||t,bd(pf.definitions,n,t)||bd(md.styles,n,t)}var pf=new nf,mf={noAuto:function(){Z.autoReplaceSvg=!1,Z.observeMutations=!1,uf(`noAuto`)},config:Z,dom:{i2svg:function(){var e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};return Uc?(uf(`beforeI2svg`,e),df(`pseudoElements2svg`,e),df(`i2svg`,e)):Promise.reject(Error(`Operation requires a DOM of some kind.`))},watch:function(){var e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{},t=e.autoReplaceSvgRoot;Z.autoReplaceSvg===!1&&(Z.autoReplaceSvg=!0),Z.observeMutations=!0,vd(function(){hf({autoReplaceSvgRoot:t}),uf(`watch`,e)})}},parse:{icon:function(e){if(e===null)return null;if(jc(e)===`object`&&e.prefix&&e.iconName)return{prefix:e.prefix,iconName:Vd(e.prefix,e.iconName)||e.iconName};if(Array.isArray(e)&&e.length===2){var t=e[1].indexOf(`fa-`)===0?e[1].slice(3):e[1],n=qd(e[0]);return{prefix:n,iconName:Vd(n,t)||t}}if(typeof e==`string`&&(e.indexOf(`${Z.cssPrefix}-`)>-1||e.match(Iu))){var r=Zd(e.split(` `),{skipLookups:!0});return{prefix:r.prefix||Wd(),iconName:Vd(r.prefix,r.iconName)||r.iconName}}if(typeof e==`string`){var i=Wd();return{prefix:i,iconName:Vd(i,e)||e}}}},library:pf,findIconDefinition:ff,toHtml:yd},hf=function(){var e=(arguments.length>0&&arguments[0]!==void 0?arguments[0]:{}).autoReplaceSvgRoot,t=e===void 0?Y:e;(Object.keys(md.styles).length>0||Z.autoFetchSvg)&&Uc&&Z.autoReplaceSvg&&mf.dom.i2svg({node:t})};function gf(e,t){return Object.defineProperty(e,"abstract",{get:t}),Object.defineProperty(e,"html",{get:function(){return e.abstract.map(function(e){return yd(e)})}}),Object.defineProperty(e,"node",{get:function(){if(Uc){var t=Y.createElement(`div`);return t.innerHTML=e.html,t.children}}}),e}function _f(e){var t=e.children,n=e.main,r=e.mask,i=e.attributes,a=e.styles,o=e.transform;if(ad(o)&&n.found&&!r.found){var s={x:n.width/n.height/2,y:.5};i.style=id(J(J({},a),{},{"transform-origin":`${s.x+o.x/16}em ${s.y+o.y/16}em`}))}return[{tag:`svg`,attributes:i,children:t}]}function vf(e){var t=e.prefix,n=e.iconName,r=e.children,i=e.attributes,a=e.symbol,o=a===!0?`${t}-${Z.cssPrefix}-${n}`:a;return[{tag:`svg`,attributes:{style:`display: none;`},children:[{tag:`symbol`,attributes:J(J({},i),{},{id:o}),children:r}]}]}function yf(e){return[`aria-label`,`aria-labelledby`,`title`,`role`].some(function(t){return t in e})}function bf(e){var t=e.icons,n=t.main,r=t.mask,i=e.prefix,a=e.iconName,o=e.transform,s=e.symbol,c=e.maskId,l=e.extra,u=e.watchable,d=u!==void 0&&u,f=r.found?r:n,p=f.width,m=f.height,h=[Z.replacementClass,a?`${Z.cssPrefix}-${a}`:``].filter(function(e){return l.classes.indexOf(e)===-1}).filter(function(e){return e!==``||!!e}).concat(l.classes).join(` `),g={children:[],attributes:J(J({},l.attributes),{},{"data-prefix":i,"data-icon":a,class:h,role:l.attributes.role||`img`,viewBox:`0 0 ${p} ${m}`})};!yf(l.attributes)&&!l.attributes[`aria-hidden`]&&(g.attributes[`aria-hidden`]=`true`),d&&(g.attributes[vu]=``);var _=J(J({},g),{},{prefix:i,iconName:a,main:n,mask:r,maskId:c,transform:o,symbol:s,styles:J({},l.styles)}),v=r.found&&n.found?df(`generateAbstractMask`,_)||{children:[],attributes:{}}:df(`generateAbstractIcon`,_)||{children:[],attributes:{}},y=v.children,b=v.attributes;return _.children=y,_.attributes=b,s?vf(_):_f(_)}function xf(e){var t=e.content,n=e.width,r=e.height,i=e.transform,a=e.extra,o=e.watchable,s=o!==void 0&&o,c=J(J({},a.attributes),{},{class:a.classes.join(` `)});s&&(c[vu]=``);var l=J({},a.styles);ad(i)&&(l.transform=sd({transform:i,startCentered:!0,width:n,height:r}),l[`-webkit-transform`]=l.transform);var u=id(l);u.length>0&&(c.style=u);var d=[];return d.push({tag:`span`,attributes:c,children:[t]}),d}function Sf(e){var t=e.content,n=e.extra,r=J(J({},n.attributes),{},{class:n.classes.join(` `)}),i=id(n.styles);i.length>0&&(r.style=i);var a=[];return a.push({tag:`span`,attributes:r,children:[t]}),a}var Cf=md.styles;function wf(e){var t=e[0],n=e[1],r=Dc(e.slice(4),1)[0],i=null;return i=Array.isArray(r)?{tag:`g`,attributes:{class:`${Z.cssPrefix}-${Bu.GROUP}`},children:[{tag:`path`,attributes:{class:`${Z.cssPrefix}-${Bu.SECONDARY}`,fill:`currentColor`,d:r[0]}},{tag:`path`,attributes:{class:`${Z.cssPrefix}-${Bu.PRIMARY}`,fill:`currentColor`,d:r[1]}}]}:{tag:`path`,attributes:{fill:`currentColor`,d:r}},{found:!0,width:t,height:n,icon:i}}var Tf={found:!1,width:512,height:512};function Ef(e,t){!Du&&!Z.showMissingIcons&&e&&console.error(`Icon with name "${e}" and prefix "${t}" is missing.`)}function Df(e,t){var n=t;return t===`fa`&&Z.styleDefault!==null&&(t=Wd()),new Promise(function(r,i){if(n===`fa`){var a=Hd(e)||{};e=a.iconName||e,t=a.prefix||t}if(e&&t&&Cf[t]&&Cf[t][e]){var o=Cf[t][e];return r(wf(o))}Ef(e,t),r(J(J({},Tf),{},{icon:Z.showMissingIcons&&e&&df(`missingIconAbstract`)||{}}))})}var Of=function(){},kf=Z.measurePerformance&&Hc&&Hc.mark&&Hc.measure?Hc:{mark:Of,measure:Of},Af=`FA "7.3.1"`,jf=function(e){return kf.mark(`${Af} ${e} begins`),function(){return Mf(e)}},Mf=function(e){kf.mark(`${Af} ${e} ends`),kf.measure(`${Af} ${e}`,`${Af} ${e} begins`,`${Af} ${e} ends`)},Nf={begin:jf,end:Mf},Pf=function(){};function Ff(e){return typeof(e.getAttribute?e.getAttribute(vu):null)==`string`}function If(e){var t=e.getAttribute?e.getAttribute(xu):null,n=e.getAttribute?e.getAttribute(Su):null;return t&&n}function Lf(e){return e&&e.classList&&e.classList.contains&&e.classList.contains(Z.replacementClass)}function Rf(){return Z.autoReplaceSvg===!0?Uf.replace:Uf[Z.autoReplaceSvg]||Uf.replace}function zf(e){return Y.createElementNS(`http://www.w3.org/2000/svg`,e)}function Bf(e){return Y.createElement(e)}function Vf(e){var t=(arguments.length>1&&arguments[1]!==void 0?arguments[1]:{}).ceFn,n=t===void 0?e.tag===`svg`?zf:Bf:t;if(typeof e==`string`)return Y.createTextNode(e);var r=n(e.tag);return Object.keys(e.attributes||[]).forEach(function(t){r.setAttribute(t,e.attributes[t])}),(e.children||[]).forEach(function(e){r.appendChild(Vf(e,{ceFn:n}))}),r}function Hf(e){var t=` ${e.outerHTML} `;return t=`${t}Font Awesome fontawesome.com `,t}var Uf={replace:function(e){var t=e[0];if(t.parentNode){if(e[1].forEach(function(e){t.parentNode.insertBefore(Vf(e),t)}),t.getAttribute(vu)===null&&Z.keepOriginalSource){var n=Y.createComment(Hf(t));t.parentNode.replaceChild(n,t)}else t.remove()}},nest:function(e){var t=e[0],n=e[1];if(~td(t).indexOf(Z.replacementClass))return Uf.replace(e);var r=RegExp(`${Z.cssPrefix}-.*`);if(delete n[0].attributes.id,n[0].attributes.class){var i=n[0].attributes.class.split(` `).reduce(function(e,t){return t===Z.replacementClass||t.match(r)?e.toSvg.push(t):e.toNode.push(t),e},{toNode:[],toSvg:[]});n[0].attributes.class=i.toSvg.join(` `),i.toNode.length===0?t.removeAttribute(`class`):t.setAttribute(`class`,i.toNode.join(` `))}var a=n.map(function(e){return yd(e)}).join(`
`);t.setAttribute(vu,``),t.innerHTML=a}};function Wf(e){e()}function Gf(e,t){var n=typeof t==`function`?t:Pf;if(e.length===0)n();else{var r=Wf;Z.mutateApproach===wu&&(r=Bc.requestAnimationFrame||Wf),r(function(){var t=Rf(),r=Nf.begin(`mutate`);e.map(t),r(),n()})}}var Kf=!1;function qf(){Kf=!0}function Jf(){Kf=!1}var Yf=null;function Xf(e){if(Vc&&Z.observeMutations){var t=e.treeCallback,n=t===void 0?Pf:t,r=e.nodeCallback,i=r===void 0?Pf:r,a=e.pseudoElementsCallback,o=a===void 0?Pf:a,s=e.observeMutationsRoot,c=s===void 0?Y:s;Yf=new Vc(function(e){if(!Kf){var t=Wd();ed(e).forEach(function(e){if(e.type===`childList`&&e.addedNodes.length>0&&!Ff(e.addedNodes[0])&&(Z.searchPseudoElements&&o(e.target),n(e.target)),e.type===`attributes`&&e.target.parentNode&&Z.searchPseudoElements&&o([e.target],!0),e.type===`attributes`&&Ff(e.target)&&~zu.indexOf(e.attributeName)){if(e.attributeName===`class`&&If(e.target)){var r=Zd(td(e.target)),a=r.prefix,s=r.iconName;e.target.setAttribute(xu,a||t),s&&e.target.setAttribute(Su,s)}else Lf(e.target)&&i(e.target)}})}}),Uc&&Yf.observe(c,{childList:!0,attributes:!0,characterData:!0,subtree:!0})}}function Zf(){Yf&&Yf.disconnect()}function Qf(e){var t=e.getAttribute(`style`),n=[];return t&&(n=t.split(`;`).reduce(function(e,t){var n=t.split(`:`),r=n[0],i=n.slice(1);return r&&i.length>0&&(e[r]=i.join(`:`).trim()),e},{})),n}function $f(e){var t=e.getAttribute(`data-prefix`),n=e.getAttribute(`data-icon`),r=e.innerText===void 0?``:e.innerText.trim(),i=Zd(td(e));return i.prefix||=Wd(),t&&n&&(i.prefix=t,i.iconName=n),i.iconName&&i.prefix||(i.prefix&&r.length>0&&(i.iconName=Bd(i.prefix,e.innerText)||zd(i.prefix,Cd(e.innerText))),!i.iconName&&Z.autoFetchSvg&&e.firstChild&&e.firstChild.nodeType===Node.TEXT_NODE&&(i.iconName=e.firstChild.data)),i}function ep(e){return ed(e.attributes).reduce(function(e,t){return e.name!==`class`&&e.name!==`style`&&(e[t.name]=t.value),e},{})}function tp(){return{iconName:null,prefix:null,transform:Xu,symbol:!1,mask:{iconName:null,prefix:null,rest:[]},maskId:null,extra:{classes:[],styles:{},attributes:{}}}}function np(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{styleParser:!0},n=$f(e),r=n.iconName,i=n.prefix,a=n.rest,o=ep(e),s=lf(`parseNodeAttributes`,{},e);return J({iconName:r,prefix:i,transform:Xu,mask:{iconName:null,prefix:null,rest:[]},maskId:null,symbol:!1,extra:{classes:a,styles:t.styleParser?Qf(e):[],attributes:o}},s)}var rp=md.styles;function ip(e){var t=Z.autoReplaceSvg===`nest`?np(e,{styleParser:!1}):np(e);return~t.extra.classes.indexOf(Lu)?df(`generateLayersText`,e,t):df(`generateSvgReplacementMutation`,e,t)}function ap(){return[].concat(Oc(Yl),Oc(cu))}function op(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:null;if(!Uc)return Promise.resolve();var n=Y.documentElement.classList,r=function(e){return n.add(`${Cu}-${e}`)},i=function(e){return n.remove(`${Cu}-${e}`)},a=Z.autoFetchSvg?ap():Xc.concat(Object.keys(rp));a.includes(`fa`)||a.push(`fa`);var o=[`.${Lu}:not([${vu}])`].concat(a.map(function(e){return`.${e}:not([${vu}])`})).join(`, `);if(o.length===0)return Promise.resolve();var s=[];try{s=ed(e.querySelectorAll(o))}catch{}if(s.length>0)r(`pending`),i(`complete`);else return Promise.resolve();var c=Nf.begin(`onTree`),l=s.reduce(function(e,t){try{var n=ip(t);n&&e.push(n)}catch(e){Du||e.name===`MissingIcon`&&console.error(e)}return e},[]);return new Promise(function(e,n){Promise.all(l).then(function(n){Gf(n,function(){r(`active`),r(`complete`),i(`pending`),typeof t==`function`&&t(),c(),e()})}).catch(function(e){c(),n(e)})})}function sp(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:null;ip(e).then(function(e){e&&Gf([e],t)})}function cp(e){return function(t){var n=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},r=(t||{}).icon?t:ff(t||{}),i=n.mask;return i&&=(i||{}).icon?i:ff(i||{}),e(r,J(J({},n),{},{mask:i}))}}var lp=function(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=t.transform,r=n===void 0?Xu:n,i=t.symbol,a=i!==void 0&&i,o=t.mask,s=o===void 0?null:o,c=t.maskId,l=c===void 0?null:c,u=t.classes,d=u===void 0?[]:u,f=t.attributes,p=f===void 0?{}:f,m=t.styles,h=m===void 0?{}:m;if(e){var g=e.prefix,_=e.iconName,v=e.icon;return gf(J({type:`icon`},e),function(){return uf(`beforeDOMElementCreation`,{iconDefinition:e,params:t}),bf({icons:{main:wf(v),mask:s?wf(s.icon):{found:!1,width:null,height:null,icon:{}}},prefix:g,iconName:_,transform:J(J({},Xu),r),symbol:a,maskId:l,extra:{attributes:p,styles:h,classes:d}})})}},up={mixout:function(){return{icon:cp(lp)}},hooks:function(){return{mutationObserverCallbacks:function(e){return e.treeCallback=op,e.nodeCallback=sp,e}}},provides:function(e){e.i2svg=function(e){var t=e.node,n=t===void 0?Y:t,r=e.callback;return op(n,r===void 0?function(){}:r)},e.generateSvgReplacementMutation=function(e,t){var n=t.iconName,r=t.prefix,i=t.transform,a=t.symbol,o=t.mask,s=t.maskId,c=t.extra;return new Promise(function(t,l){Promise.all([Df(n,r),o.iconName?Df(o.iconName,o.prefix):Promise.resolve({found:!1,width:512,height:512,icon:{}})]).then(function(o){var l=Dc(o,2),u=l[0],d=l[1];t([e,bf({icons:{main:u,mask:d},prefix:r,iconName:n,transform:i,symbol:a,maskId:s,extra:c,watchable:!0})])}).catch(l)})},e.generateAbstractIcon=function(e){var t=e.children,n=e.attributes,r=e.main,i=e.transform,a=e.styles,o=id(a);o.length>0&&(n.style=o);var s;return ad(i)&&(s=df(`generateAbstractTransformGrouping`,{main:r,transform:i,containerWidth:r.width,iconWidth:r.width})),t.push(s||r.icon),{children:t,attributes:n}}}},dp={mixout:function(){return{layer:function(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=t.classes,r=n===void 0?[]:n;return gf({type:`layer`},function(){uf(`beforeDOMElementCreation`,{assembler:e,params:t});var n=[];return e(function(e){Array.isArray(e)?e.map(function(e){n=n.concat(e.abstract)}):n=n.concat(e.abstract)}),[{tag:`span`,attributes:{class:[`${Z.cssPrefix}-layers`].concat(Oc(r)).join(` `)},children:n}]})}}}},fp={mixout:function(){return{counter:function(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=t.title,r=n===void 0?null:n,i=t.classes,a=i===void 0?[]:i,o=t.attributes,s=o===void 0?{}:o,c=t.styles,l=c===void 0?{}:c;return gf({type:`counter`,content:e},function(){return uf(`beforeDOMElementCreation`,{content:e,params:t}),Sf({content:e.toString(),title:r,extra:{attributes:s,styles:l,classes:[`${Z.cssPrefix}-layers-counter`].concat(Oc(a))}})})}}}},pp={mixout:function(){return{text:function(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=t.transform,r=n===void 0?Xu:n,i=t.classes,a=i===void 0?[]:i,o=t.attributes,s=o===void 0?{}:o,c=t.styles,l=c===void 0?{}:c;return gf({type:`text`,content:e},function(){return uf(`beforeDOMElementCreation`,{content:e,params:t}),xf({content:e,transform:J(J({},Xu),r),extra:{attributes:s,styles:l,classes:[`${Z.cssPrefix}-layers-text`].concat(Oc(a))}})})}}},provides:function(e){e.generateLayersText=function(e,t){var n=t.transform,r=t.extra,i=null,a=null;if(Wc){var o=parseInt(getComputedStyle(e).fontSize,10),s=e.getBoundingClientRect();i=s.width/o,a=s.height/o}return Promise.resolve([e,xf({content:e.innerHTML,width:i,height:a,transform:n,extra:r,watchable:!0})])}}},mp=RegExp(`"`,`ug`),hp=[1105920,1112319],gp=J(J(J(J({},{FontAwesome:{normal:`fas`,400:`fas`}}),Kl),pu),$l),_p=Object.keys(gp).reduce(function(e,t){return e[t.toLowerCase()]=gp[t],e},{}),vp=Object.keys(_p).reduce(function(e,t){var n=_p[t];return e[t]=n[900]||Oc(Object.entries(n))[0][1],e},{});function yp(e){return Cd(Oc(e.replace(mp,``))[0]||``)}function bp(e){var t=e.getPropertyValue(`font-feature-settings`).includes(`ss01`),n=e.getPropertyValue(`content`).replace(mp,``),r=n.codePointAt(0),i=r>=hp[0]&&r<=hp[1],a=n.length===2&&n[0]===n[1];return i||a||t}function xp(e,t){var n=e.replace(/^['"]|['"]$/g,``).toLowerCase(),r=parseInt(t),i=isNaN(r)?`normal`:r;return(_p[n]||{})[i]||vp[n]}function Sp(e,t){var n=`${bu}${t.replace(`:`,`-`)}`;return new Promise(function(r,i){if(e.getAttribute(n)!==null)return r();var a=ed(e.children).filter(function(e){return e.getAttribute(yu)===t})[0],o=Bc.getComputedStyle(e,t),s=o.getPropertyValue(`font-family`),c=s.match(Ru),l=o.getPropertyValue(`font-weight`),u=o.getPropertyValue(`content`);if(a&&!c)return e.removeChild(a),r();if(c&&u!==`none`&&u!==``){var d=o.getPropertyValue(`content`),f=xp(s,l),p=yp(d),m=c[0].startsWith(`FontAwesome`),h=bp(o),g=zd(f,p),_=g;if(m){var v=Ud(p);v.iconName&&v.prefix&&(g=v.iconName,f=v.prefix)}if(g&&!h&&(!a||a.getAttribute(xu)!==f||a.getAttribute(Su)!==_)){e.setAttribute(n,_),a&&e.removeChild(a);var y=tp(),b=y.extra;b.attributes[yu]=t,Df(g,f).then(function(i){var a=bf(J(J({},y),{},{icons:{main:i,mask:Gd()},prefix:f,iconName:_,extra:b,watchable:!0})),o=Y.createElementNS(`http://www.w3.org/2000/svg`,`svg`);t===`::before`?e.insertBefore(o,e.firstChild):e.appendChild(o),o.outerHTML=a.map(function(e){return yd(e)}).join(`
`),e.removeAttribute(n),r()}).catch(i)}else r()}else r()})}function Cp(e){return Promise.all([Sp(e,`::before`),Sp(e,`::after`)])}function wp(e){return e.parentNode!==document.head&&!~Tu.indexOf(e.tagName.toUpperCase())&&!e.getAttribute(yu)&&(!e.parentNode||e.parentNode.tagName!==`svg`)}var Tp=function(e){return!!e&&Eu.some(function(t){return e.includes(t)})},Ep=function(e){if(!e)return[];var t=new Set,n=e.split(/,(?![^()]*\))/).map(function(e){return e.trim()});n=n.flatMap(function(e){return e.includes(`(`)?e:e.split(`,`).map(function(e){return e.trim()})});var r=xc(n),i;try{for(r.s();!(i=r.n()).done;){var a=i.value;if(Tp(a)){var o=Eu.reduce(function(e,t){return e.replace(t,``)},a);o!==``&&o!==`*`&&t.add(o)}}}catch(e){r.e(e)}finally{r.f()}return t};function Dp(e){var t=arguments.length>1&&arguments[1]!==void 0&&arguments[1];if(Uc){var n;if(t)n=e;else if(Z.searchPseudoElementsFullScan)n=e.querySelectorAll(`*`);else{var r=new Set,i=xc(document.styleSheets),a;try{for(i.s();!(a=i.n()).done;){var o=a.value;try{var s=xc(o.cssRules),c;try{for(s.s();!(c=s.n()).done;){var l=c.value,u=xc(Ep(l.selectorText)),d;try{for(u.s();!(d=u.n()).done;){var f=d.value;r.add(f)}}catch(e){u.e(e)}finally{u.f()}}}catch(e){s.e(e)}finally{s.f()}}catch(e){Z.searchPseudoElementsWarnings&&console.warn(`Font Awesome: cannot parse stylesheet: ${o.href} (${e.message})
If it declares any Font Awesome CSS pseudo-elements, they will not be rendered as SVG icons. Add crossorigin="anonymous" to the <link>, enable searchPseudoElementsFullScan for slower but more thorough DOM parsing, or suppress this warning by setting searchPseudoElementsWarnings to false.`)}}}catch(e){i.e(e)}finally{i.f()}if(!r.size)return;var p=Array.from(r).join(`, `);try{n=e.querySelectorAll(p)}catch{}}return new Promise(function(e,t){var r=ed(n).filter(wp).map(Cp),i=Nf.begin(`searchPseudoElements`);qf(),Promise.all(r).then(function(){i(),Jf(),e()}).catch(function(){i(),Jf(),t()})})}}var Op={hooks:function(){return{mutationObserverCallbacks:function(e){return e.pseudoElementsCallback=Dp,e}}},provides:function(e){e.pseudoElements2svg=function(e){var t=e.node,n=t===void 0?Y:t;Z.searchPseudoElements&&Dp(n)}}},kp=!1,Ap={mixout:function(){return{dom:{unwatch:function(){qf(),kp=!0}}}},hooks:function(){return{bootstrap:function(){Xf(lf(`mutationObserverCallbacks`,{}))},noAuto:function(){Zf()},watch:function(e){var t=e.observeMutationsRoot;kp?Jf():Xf(lf(`mutationObserverCallbacks`,{observeMutationsRoot:t}))}}}},jp=function(e){return e.toLowerCase().split(` `).reduce(function(e,t){var n=t.toLowerCase().split(`-`),r=n[0],i=n.slice(1).join(`-`);if(r&&i===`h`)return e.flipX=!0,e;if(r&&i===`v`)return e.flipY=!0,e;if(i=parseFloat(i),isNaN(i))return e;switch(r){case`grow`:e.size+=i;break;case`shrink`:e.size-=i;break;case`left`:e.x-=i;break;case`right`:e.x+=i;break;case`up`:e.y-=i;break;case`down`:e.y+=i;break;case`rotate`:e.rotate+=i}return e},{size:16,x:0,y:0,flipX:!1,flipY:!1,rotate:0})},Mp={mixout:function(){return{parse:{transform:function(e){return jp(e)}}}},hooks:function(){return{parseNodeAttributes:function(e,t){var n=t.getAttribute(`data-fa-transform`);return n&&(e.transform=jp(n)),e}}},provides:function(e){e.generateAbstractTransformGrouping=function(e){var t=e.main,n=e.transform,r=e.containerWidth,i=e.iconWidth,a={outer:{transform:`translate(${r/2} 256)`},inner:{transform:`${`translate(${n.x*32}, ${n.y*32}) `} ${`scale(${n.size/16*(n.flipX?-1:1)}, ${n.size/16*(n.flipY?-1:1)}) `} ${`rotate(${n.rotate} 0 0)`}`},path:{transform:`translate(${i/2*-1} -256)`}};return{tag:`g`,attributes:J({},a.outer),children:[{tag:`g`,attributes:J({},a.inner),children:[{tag:t.icon.tag,children:t.icon.children,attributes:J(J({},t.icon.attributes),a.path)}]}]}}}},Np={x:0,y:0,width:`100%`,height:`100%`};function Pp(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:!0;return e.attributes&&(e.attributes.fill||t)&&(e.attributes.fill=`black`),e}function Fp(e){return e.tag===`g`?e.children:[e]}cf([fd,up,dp,fp,pp,Op,Ap,Mp,{hooks:function(){return{parseNodeAttributes:function(e,t){var n=t.getAttribute(`data-fa-mask`),r=n?Zd(n.split(` `).map(function(e){return e.trim()})):Gd();return r.prefix||=Wd(),e.mask=r,e.maskId=t.getAttribute(`data-fa-mask-id`),e}}},provides:function(e){e.generateAbstractMask=function(e){var t=e.children,n=e.attributes,r=e.main,i=e.mask,a=e.maskId,o=e.transform,s=r.width,c=r.icon,l=i.width,u=i.icon,d=od({transform:o,containerWidth:l,iconWidth:s}),f={tag:`rect`,attributes:J(J({},Np),{},{fill:`white`})},p=c.children?{children:c.children.map(Pp)}:{},m={tag:`g`,attributes:J({},d.inner),children:[Pp(J({tag:c.tag,attributes:J(J({},c.attributes),d.path)},p))]},h={tag:`g`,attributes:J({},d.outer),children:[m]},g=`mask-${a||$u()}`,_=`clip-${a||$u()}`,v={tag:`mask`,attributes:J(J({},Np),{},{id:g,maskUnits:`userSpaceOnUse`,maskContentUnits:`userSpaceOnUse`}),children:[f,h]},y={tag:`defs`,children:[{tag:`clipPath`,attributes:{id:_},children:Fp(u)},v]};return t.push(y,{tag:`rect`,attributes:J({fill:`currentColor`,"clip-path":`url(#${_})`,mask:`url(#${g})`},Np)}),{children:t,attributes:n}}}},{provides:function(e){var t=!1;Bc.matchMedia&&(t=Bc.matchMedia(`(prefers-reduced-motion: reduce)`).matches),e.missingIconAbstract=function(){var e=[],n={fill:`currentColor`},r={attributeType:`XML`,repeatCount:`indefinite`,dur:`2s`};e.push({tag:`path`,attributes:J(J({},n),{},{d:`M156.5,447.7l-12.6,29.5c-18.7-9.5-35.9-21.2-51.5-34.9l22.7-22.7C127.6,430.5,141.5,440,156.5,447.7z M40.6,272H8.5 c1.4,21.2,5.4,41.7,11.7,61.1L50,321.2C45.1,305.5,41.8,289,40.6,272z M40.6,240c1.4-18.8,5.2-37,11.1-54.1l-29.5-12.6 C14.7,194.3,10,216.7,8.5,240H40.6z M64.3,156.5c7.8-14.9,17.2-28.8,28.1-41.5L69.7,92.3c-13.7,15.6-25.5,32.8-34.9,51.5 L64.3,156.5z M397,419.6c-13.9,12-29.4,22.3-46.1,30.4l11.9,29.8c20.7-9.9,39.8-22.6,56.9-37.6L397,419.6z M115,92.4 c13.9-12,29.4-22.3,46.1-30.4l-11.9-29.8c-20.7,9.9-39.8,22.6-56.8,37.6L115,92.4z M447.7,355.5c-7.8,14.9-17.2,28.8-28.1,41.5 l22.7,22.7c13.7-15.6,25.5-32.9,34.9-51.5L447.7,355.5z M471.4,272c-1.4,18.8-5.2,37-11.1,54.1l29.5,12.6 c7.5-21.1,12.2-43.5,13.6-66.8H471.4z M321.2,462c-15.7,5-32.2,8.2-49.2,9.4v32.1c21.2-1.4,41.7-5.4,61.1-11.7L321.2,462z M240,471.4c-18.8-1.4-37-5.2-54.1-11.1l-12.6,29.5c21.1,7.5,43.5,12.2,66.8,13.6V471.4z M462,190.8c5,15.7,8.2,32.2,9.4,49.2h32.1 c-1.4-21.2-5.4-41.7-11.7-61.1L462,190.8z M92.4,397c-12-13.9-22.3-29.4-30.4-46.1l-29.8,11.9c9.9,20.7,22.6,39.8,37.6,56.9 L92.4,397z M272,40.6c18.8,1.4,36.9,5.2,54.1,11.1l12.6-29.5C317.7,14.7,295.3,10,272,8.5V40.6z M190.8,50 c15.7-5,32.2-8.2,49.2-9.4V8.5c-21.2,1.4-41.7,5.4-61.1,11.7L190.8,50z M442.3,92.3L419.6,115c12,13.9,22.3,29.4,30.5,46.1 l29.8-11.9C470,128.5,457.3,109.4,442.3,92.3z M397,92.4l22.7-22.7c-15.6-13.7-32.8-25.5-51.5-34.9l-12.6,29.5 C370.4,72.1,384.4,81.5,397,92.4z`})});var i=J(J({},r),{},{attributeName:`opacity`}),a={tag:`circle`,attributes:J(J({},n),{},{cx:`256`,cy:`364`,r:`28`}),children:[]};return t||a.children.push({tag:`animate`,attributes:J(J({},r),{},{attributeName:`r`,values:`28;14;28;28;14;28;`})},{tag:`animate`,attributes:J(J({},i),{},{values:`1;0;1;1;0;1;`})}),e.push(a),e.push({tag:`path`,attributes:J(J({},n),{},{opacity:`1`,d:`M263.7,312h-16c-6.6,0-12-5.4-12-12c0-71,77.4-63.9,77.4-107.8c0-20-17.8-40.2-57.4-40.2c-29.1,0-44.3,9.6-59.2,28.7 c-3.9,5-11.1,6-16.2,2.4l-13.1-9.2c-5.6-3.9-6.9-11.8-2.6-17.2c21.2-27.2,46.4-44.7,91.2-44.7c52.3,0,97.4,29.8,97.4,80.2 c0,67.6-77.4,63.5-77.4,107.8C275.7,306.6,270.3,312,263.7,312z`}),children:t?[]:[{tag:`animate`,attributes:J(J({},i),{},{values:`1;0;0;0;0;1;`})}]}),t||e.push({tag:`path`,attributes:J(J({},n),{},{opacity:`0`,d:`M232.5,134.5l7,168c0.3,6.4,5.6,11.5,12,11.5h9c6.4,0,11.7-5.1,12-11.5l7-168c0.3-6.8-5.2-12.5-12-12.5h-23 C237.7,122,232.2,127.7,232.5,134.5z`}),children:[{tag:`animate`,attributes:J(J({},i),{},{values:`0;0;1;1;0;0;`})}]}),{tag:`g`,attributes:{class:`missing`},children:e}}}},{hooks:function(){return{parseNodeAttributes:function(e,t){var n=t.getAttribute(`data-fa-symbol`);return e.symbol=n===null?!1:n===``||n,e}}}}],{mixoutsTo:mf}),mf.noAuto;var Ip=mf.config,Lp=mf.library;mf.dom;var Rp=mf.parse;mf.findIconDefinition,mf.toHtml;var zp=mf.icon;mf.layer;var Bp=mf.text;mf.counter;var Vp={prefix:`fas`,iconName:`microphone-slash`,icon:[576,512,[],`f131`,`M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9L424.7 358.8C458.9 324.2 480 276.6 480 224l0-40c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 40c0 39.3-15.7 74.9-41.3 100.9L356.8 291C373.6 273.7 384 250 384 224l0-128c0-53-43-96-96-96s-96 43-96 96l0 30.2-151-151zm298.3 434l-41.4-41.4c-3.3 .2-6.5 .3-9.8 .3-79.5 0-144-64.5-144-144l0-10.2-43.6-43.6c-2.8 3.9-4.4 8.7-4.4 13.8l0 40c0 97.9 73.3 178.7 168 190.5l0 49.5-48 0c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-48 0 0-49.5c9.3-1.2 18.4-3 27.3-5.4z`]},Hp={prefix:`fas`,iconName:`ear-deaf`,icon:[512,512,[`deaf`,`deafness`,`hard-of-hearing`],`f2a4`,`M502.6 54.6l-40 40c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l40-40c12.5-12.5 32.8-12.5 45.3 0s12.5 32.8 0 45.3zm-320 320l-128 128c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l128-128c12.5-12.5 32.8-12.5 45.3 0s12.5 32.8 0 45.3zM240 128c-57.6 0-105.1 43.6-111.3 99.5-1.9 17.6-17.8 30.2-35.3 28.3s-30.2-17.8-28.3-35.3c9.7-88 84.3-156.5 174.9-156.5 97.2 0 176 78.8 176 176 0 46-17.7 87.9-46.6 119.3-12 13-17.4 24.8-17.4 34.7l0 6.1c0 61.9-50.1 112-112 112-17.7 0-32-14.3-32-32s14.3-32 32-32c26.5 0 48-21.5 48-48l0-6.1c0-32.9 17.4-59.6 34.4-78 18.4-20 29.6-46.6 29.6-75.9 0-61.9-50.1-112-112-112zm0 80c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 13.3-10.7 24-24 24s-24-10.7-24-24c0-17.7-14.3-32-32-32z`]},Up={prefix:`fas`,iconName:`ellipsis`,icon:[448,512,[`ellipsis-h`],`f141`,`M0 256a56 56 0 1 1 112 0 56 56 0 1 1 -112 0zm168 0a56 56 0 1 1 112 0 56 56 0 1 1 -112 0zm224-56a56 56 0 1 1 0 112 56 56 0 1 1 0-112z`]},Wp={prefix:`fas`,iconName:`magnifying-glass`,icon:[512,512,[128269,`search`],`f002`,`M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z`]},Gp={prefix:`fas`,iconName:`floppy-disk`,icon:[448,512,[128190,128426,`save`],`f0c7`,`M64 32C28.7 32 0 60.7 0 96L0 416c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-242.7c0-17-6.7-33.3-18.7-45.3L352 50.7C340 38.7 323.7 32 306.7 32L64 32zm32 96c0-17.7 14.3-32 32-32l160 0c17.7 0 32 14.3 32 32l0 64c0 17.7-14.3 32-32 32l-160 0c-17.7 0-32-14.3-32-32l0-64zM224 288a64 64 0 1 1 0 128 64 64 0 1 1 0-128z`]},Kp={prefix:`fas`,iconName:`angle-left`,icon:[256,512,[8249],`f104`,`M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 214.6 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z`]},qp={prefix:`fas`,iconName:`heart`,icon:[512,512,[128153,128154,128155,128156,128420,129293,129294,129505,9829,10084,61578],`f004`,`M241 87.1l15 20.7 15-20.7C296 52.5 336.2 32 378.9 32 452.4 32 512 91.6 512 165.1l0 2.6c0 112.2-139.9 242.5-212.9 298.2-12.4 9.4-27.6 14.1-43.1 14.1s-30.8-4.6-43.1-14.1C139.9 410.2 0 279.9 0 167.7l0-2.6C0 91.6 59.6 32 133.1 32 175.8 32 216 52.5 241 87.1z`]},Jp={prefix:`fas`,iconName:`infinity`,icon:[640,512,[8734,9854],`f534`,`M0 256c0-88.4 71.6-160 160-160 50.4 0 97.8 23.7 128 64l32 42.7 32-42.7c30.2-40.3 77.6-64 128-64 88.4 0 160 71.6 160 160S568.4 416 480 416c-50.4 0-97.8-23.7-128-64l-32-42.7-32 42.7c-30.2 40.3-77.6 64-128 64-88.4 0-160-71.6-160-160zm280 0l-43.2-57.6c-18.1-24.2-46.6-38.4-76.8-38.4-53 0-96 43-96 96s43 96 96 96c30.2 0 58.7-14.2 76.8-38.4L280 256zm80 0l43.2 57.6c18.1 24.2 46.6 38.4 76.8 38.4 53 0 96-43 96-96s-43-96-96-96c-30.2 0-58.7 14.2-76.8 38.4L360 256z`]},Yp={prefix:`fas`,iconName:`repeat`,icon:[512,512,[128257],`f363`,`M470.6 118.6c12.5-12.5 12.5-32.8 0-45.3l-64-64c-9.2-9.2-22.9-11.9-34.9-6.9S352 19.1 352 32l0 32-160 0C86 64 0 150 0 256 0 273.7 14.3 288 32 288s32-14.3 32-32c0-70.7 57.3-128 128-128l160 0 0 32c0 12.9 7.8 24.6 19.8 29.6s25.7 2.2 34.9-6.9l64-64zM41.4 393.4c-12.5 12.5-12.5 32.8 0 45.3l64 64c9.2 9.2 22.9 11.9 34.9 6.9S160 492.9 160 480l0-32 160 0c106 0 192-86 192-192 0-17.7-14.3-32-32-32s-32 14.3-32 32c0 70.7-57.3 128-128 128l-160 0 0-32c0-12.9-7.8-24.6-19.8-29.6s-25.7-2.2-34.9 6.9l-64 64z`]},Xp={prefix:`fas`,iconName:`file-import`,icon:[384,512,[`arrow-right-to-file`],`f56f`,`M64 0C28.7 0 0 28.7 0 64l0 240 182.1 0-31-31c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l72 72c9.4 9.4 9.4 24.6 0 33.9l-72 72c-9.4 9.4-24.6 9.4-33.9 0s-9.4-24.6 0-33.9l31-31-182.1 0 0 96c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-277.5c0-17-6.7-33.3-18.7-45.3L258.7 18.7C246.7 6.7 230.5 0 213.5 0L64 0zM325.5 176L232 176c-13.3 0-24-10.7-24-24L208 58.5 325.5 176z`]},Zp={prefix:`fas`,iconName:`microphone`,icon:[384,512,[],`f130`,`M192 0C139 0 96 43 96 96l0 128c0 53 43 96 96 96s96-43 96-96l0-128c0-53-43-96-96-96zM48 184c0-13.3-10.7-24-24-24S0 170.7 0 184l0 40c0 97.9 73.3 178.7 168 190.5l0 49.5-48 0c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-48 0 0-49.5c94.7-11.8 168-92.6 168-190.5l0-40c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 40c0 79.5-64.5 144-144 144S48 303.5 48 224l0-40z`]},Qp={prefix:`fas`,iconName:`sun`,icon:[576,512,[9728],`f185`,`M288-32c8.4 0 16.3 4.4 20.6 11.7L364.1 72.3 468.9 46c8.2-2 16.9 .4 22.8 6.3S500 67 498 75.1l-26.3 104.7 92.7 55.5c7.2 4.3 11.7 12.2 11.7 20.6s-4.4 16.3-11.7 20.6L471.7 332.1 498 436.8c2 8.2-.4 16.9-6.3 22.8S477 468 468.9 466l-104.7-26.3-55.5 92.7c-4.3 7.2-12.2 11.7-20.6 11.7s-16.3-4.4-20.6-11.7L211.9 439.7 107.2 466c-8.2 2-16.8-.4-22.8-6.3S76 445 78 436.8l26.2-104.7-92.6-55.5C4.4 272.2 0 264.4 0 256s4.4-16.3 11.7-20.6L104.3 179.9 78 75.1c-2-8.2 .3-16.8 6.3-22.8S99 44 107.2 46l104.7 26.2 55.5-92.6 1.8-2.6c4.5-5.7 11.4-9.1 18.8-9.1zm0 144a144 144 0 1 0 0 288 144 144 0 1 0 0-288zm0 240a96 96 0 1 1 0-192 96 96 0 1 1 0 192z`]},$p={prefix:`fas`,iconName:`angle-right`,icon:[256,512,[8250],`f105`,`M247.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L179.2 256 41.9 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160z`]},em={prefix:`fas`,iconName:`thumbtack`,icon:[384,512,[128204,128392,`thumb-tack`],`f08d`,`M32 32C32 14.3 46.3 0 64 0L320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-29.5 0 10.3 134.1c37.1 21.2 65.8 56.4 78.2 99.7l3.8 13.4c2.8 9.7 .8 20-5.2 28.1S362 352 352 352L32 352c-10 0-19.5-4.7-25.5-12.7s-8-18.4-5.2-28.1L5 297.8c12.4-43.3 41-78.5 78.2-99.7L93.5 64 64 64C46.3 64 32 49.7 32 32zM160 400l64 0 0 112c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-112z`]},tm={prefix:`fas`,iconName:`folder`,icon:[512,512,[128193,128447,61716,`folder-blank`],`f07b`,`M64 448l384 0c35.3 0 64-28.7 64-64l0-240c0-35.3-28.7-64-64-64L298.7 80c-6.9 0-13.7-2.2-19.2-6.4L241.1 44.8C230 36.5 216.5 32 202.7 32L64 32C28.7 32 0 60.7 0 96L0 384c0 35.3 28.7 64 64 64z`]},nm={prefix:`fas`,iconName:`backward-step`,icon:[384,512,[`step-backward`],`f048`,`M363 36.8c-12.9-7-28.7-6.3-41 1.8L64 208.1 64 64c0-17.7-14.3-32-32-32S0 46.3 0 64L0 448c0 17.7 14.3 32 32 32s32-14.3 32-32l0-144.1 258 169.6c12.3 8.1 28 8.8 41 1.8s21-20.5 21-35.2l0-368c0-14.7-8.1-28.2-21-35.2z`]},rm={prefix:`fas`,iconName:`arrow-turn-up`,icon:[384,512,[`level-up`],`f148`,`M32 448c-17.7 0-32 14.3-32 32s14.3 32 32 32l96 0c53 0 96-43 96-96l0-306.7 73.4 73.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-128-128c-12.5-12.5-32.8-12.5-45.3 0l-128 128c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 416c0 17.7-14.3 32-32 32l-96 0z`]},im={prefix:`fas`,iconName:`gear`,icon:[512,512,[9881,`cog`],`f013`,`M195.1 9.5C198.1-5.3 211.2-16 226.4-16l59.8 0c15.2 0 28.3 10.7 31.3 25.5L332 79.5c14.1 6 27.3 13.7 39.3 22.8l67.8-22.5c14.4-4.8 30.2 1.2 37.8 14.4l29.9 51.8c7.6 13.2 4.9 29.8-6.5 39.9L447 233.3c.9 7.4 1.3 15 1.3 22.7s-.5 15.3-1.3 22.7l53.4 47.5c11.4 10.1 14 26.8 6.5 39.9l-29.9 51.8c-7.6 13.1-23.4 19.2-37.8 14.4l-67.8-22.5c-12.1 9.1-25.3 16.7-39.3 22.8l-14.4 69.9c-3.1 14.9-16.2 25.5-31.3 25.5l-59.8 0c-15.2 0-28.3-10.7-31.3-25.5l-14.4-69.9c-14.1-6-27.2-13.7-39.3-22.8L73.5 432.3c-14.4 4.8-30.2-1.2-37.8-14.4L5.8 366.1c-7.6-13.2-4.9-29.8 6.5-39.9l53.4-47.5c-.9-7.4-1.3-15-1.3-22.7s.5-15.3 1.3-22.7L12.3 185.8c-11.4-10.1-14-26.8-6.5-39.9L35.7 94.1c7.6-13.2 23.4-19.2 37.8-14.4l67.8 22.5c12.1-9.1 25.3-16.7 39.3-22.8L195.1 9.5zM256.3 336a80 80 0 1 0 -.6-160 80 80 0 1 0 .6 160z`]},am={prefix:`fas`,iconName:`circle-question`,icon:[512,512,[62108,`question-circle`],`f059`,`M256 512a256 256 0 1 0 0-512 256 256 0 1 0 0 512zm0-336c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 47.2-36 67.2-56 74.5l0 3.8c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-8.1c0-20.5 14.8-35.2 30.1-40.2 6.4-2.1 13.2-5.5 18.2-10.3 4.3-4.2 7.7-10 7.7-19.6 0-17.7-14.3-32-32-32zM224 368a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z`]},om={prefix:`fas`,iconName:`right-from-bracket`,icon:[512,512,[`sign-out-alt`],`f2f5`,`M505 273c9.4-9.4 9.4-24.6 0-33.9L361 95c-6.9-6.9-17.2-8.9-26.2-5.2S320 102.3 320 112l0 80-112 0c-26.5 0-48 21.5-48 48l0 32c0 26.5 21.5 48 48 48l112 0 0 80c0 9.7 5.8 18.5 14.8 22.2s19.3 1.7 26.2-5.2L505 273zM160 96c17.7 0 32-14.3 32-32s-14.3-32-32-32L96 32C43 32 0 75 0 128L0 384c0 53 43 96 96 96l64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0c-17.7 0-32-14.3-32-32l0-256c0-17.7 14.3-32 32-32l64 0z`]},sm={prefix:`fas`,iconName:`play`,icon:[448,512,[9654],`f04b`,`M91.2 36.9c-12.4-6.8-27.4-6.5-39.6 .7S32 57.9 32 72l0 368c0 14.1 7.5 27.2 19.6 34.4s27.2 7.5 39.6 .7l336-184c12.8-7 20.8-20.5 20.8-35.1s-8-28.1-20.8-35.1l-336-184z`]},cm={prefix:`fas`,iconName:`trash-can`,icon:[448,512,[61460,`trash-alt`],`f2ed`,`M136.7 5.9C141.1-7.2 153.3-16 167.1-16l113.9 0c13.8 0 26 8.8 30.4 21.9L320 32 416 32c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l96 0 8.7-26.1zM32 144l384 0 0 304c0 35.3-28.7 64-64 64L96 512c-35.3 0-64-28.7-64-64l0-304zm88 64c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24z`]},lm={prefix:`fas`,iconName:`check`,icon:[448,512,[10003,10004],`f00c`,`M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z`]},um={prefix:`fas`,iconName:`sliders`,icon:[512,512,[`sliders-h`],`f1de`,`M32 64C14.3 64 0 78.3 0 96s14.3 32 32 32l86.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48L480 128c17.7 0 32-14.3 32-32s-14.3-32-32-32L265.3 64C253 35.7 224.8 16 192 16s-61 19.7-73.3 48L32 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l246.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48l54.7 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-54.7 0c-12.3-28.3-40.5-48-73.3-48s-61 19.7-73.3 48L32 224zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l54.7 0c12.3 28.3 40.5 48 73.3 48s61-19.7 73.3-48L480 448c17.7 0 32-14.3 32-32s-14.3-32-32-32l-246.7 0c-12.3-28.3-40.5-48-73.3-48s-61 19.7-73.3 48L32 384z`]},dm={prefix:`fas`,iconName:`forward-step`,icon:[384,512,[`step-forward`],`f051`,`M21 36.8c12.9-7 28.7-6.3 41 1.8L320 208.1 320 64c0-17.7 14.3-32 32-32s32 14.3 32 32l0 384c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-144.1-258 169.6c-12.3 8.1-28 8.8-41 1.8S0 454.7 0 440L0 72C0 57.3 8.1 43.8 21 36.8z`]},fm={prefix:`fas`,iconName:`server`,icon:[448,512,[],`f233`,`M64 32C28.7 32 0 60.7 0 96l0 64c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-64c0-35.3-28.7-64-64-64L64 32zm216 72a24 24 0 1 1 0 48 24 24 0 1 1 0-48zm56 24a24 24 0 1 1 48 0 24 24 0 1 1 -48 0zM64 288c-35.3 0-64 28.7-64 64l0 64c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-64c0-35.3-28.7-64-64-64L64 288zm216 72a24 24 0 1 1 0 48 24 24 0 1 1 0-48zm56 24a24 24 0 1 1 48 0 24 24 0 1 1 -48 0z`]},pm={prefix:`fas`,iconName:`user`,icon:[448,512,[128100,62144,62470,`user-alt`,`user-large`],`f007`,`M224 248a120 120 0 1 0 0-240 120 120 0 1 0 0 240zm-29.7 56C95.8 304 16 383.8 16 482.3 16 498.7 29.3 512 45.7 512l356.6 0c16.4 0 29.7-13.3 29.7-29.7 0-98.5-79.8-178.3-178.3-178.3l-59.4 0z`]},mm={prefix:`fas`,iconName:`volume-xmark`,icon:[576,512,[`volume-mute`,`volume-times`],`f6a9`,`M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM367 175c-9.4 9.4-9.4 24.6 0 33.9l47 47-47 47c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l47-47 47 47c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-47-47 47-47c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-47 47-47-47c-9.4-9.4-24.6-9.4-33.9 0z`]},hm={prefix:`fas`,iconName:`arrow-right`,icon:[512,512,[8594],`f061`,`M502.6 278.6c12.5-12.5 12.5-32.8 0-45.3l-160-160c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L402.7 224 32 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l370.7 0-105.4 105.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l160-160z`]},gm={prefix:`fas`,iconName:`xmark`,icon:[384,512,[128473,10005,10006,10060,215,`close`,`multiply`,`remove`,`times`],`f00d`,`M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z`]},_m={prefix:`fas`,iconName:`file-lines`,icon:[384,512,[128441,128462,61686,`file-alt`,`file-text`],`f15c`,`M0 64C0 28.7 28.7 0 64 0L213.5 0c17 0 33.3 6.7 45.3 18.7L365.3 125.3c12 12 18.7 28.3 18.7 45.3L384 448c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 64zm208-5.5l0 93.5c0 13.3 10.7 24 24 24L325.5 176 208 58.5zM120 256c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z`]},vm={prefix:`fas`,iconName:`moon`,icon:[512,512,[127769,9214],`f186`,`M256 0C114.6 0 0 114.6 0 256S114.6 512 256 512c68.8 0 131.3-27.2 177.3-71.4 7.3-7 9.4-17.9 5.3-27.1s-13.7-14.9-23.8-14.1c-4.9 .4-9.8 .6-14.8 .6-101.6 0-184-82.4-184-184 0-72.1 41.5-134.6 102.1-164.8 9.1-4.5 14.3-14.3 13.1-24.4S322.6 8.5 312.7 6.3C294.4 2.2 275.4 0 256 0z`]},ym={prefix:`fas`,iconName:`pen`,icon:[512,512,[128394],`f304`,`M352.9 21.2L308 66.1 445.9 204 490.8 159.1C504.4 145.6 512 127.2 512 108s-7.6-37.6-21.2-51.1L455.1 21.2C441.6 7.6 423.2 0 404 0s-37.6 7.6-51.1 21.2zM274.1 100L58.9 315.1c-10.7 10.7-18.5 24.1-22.6 38.7L.9 481.6c-2.3 8.3 0 17.3 6.2 23.4s15.1 8.5 23.4 6.2l127.8-35.5c14.6-4.1 27.9-11.8 38.7-22.6L412 237.9 274.1 100z`]},bm={prefix:`fas`,iconName:`rotate-right`,icon:[512,512,[`redo-alt`,`rotate-forward`],`f2f9`,`M488 192l-144 0c-9.7 0-18.5-5.8-22.2-14.8s-1.7-19.3 5.2-26.2l46.7-46.7c-75.3-58.6-184.3-53.3-253.5 15.9-75 75-75 196.5 0 271.5s196.5 75 271.5 0c8.2-8.2 15.5-16.9 21.9-26.1 10.1-14.5 30.1-18 44.6-7.9s18 30.1 7.9 44.6c-8.5 12.2-18.2 23.8-29.1 34.7-100 100-262.1 100-362 0S-25 175 75 75c94.3-94.3 243.7-99.6 344.3-16.2L471 7c6.9-6.9 17.2-8.9 26.2-5.2S512 14.3 512 24l0 144c0 13.3-10.7 24-24 24z`]},xm={prefix:`fas`,iconName:`microphone-lines`,icon:[384,512,[127897,`microphone-alt`],`f3c9`,`M96 96c0-53 43-96 96-96 50.3 0 91.6 38.7 95.7 88L232 88c-13.3 0-24 10.7-24 24s10.7 24 24 24l56 0 0 48-56 0c-13.3 0-24 10.7-24 24s10.7 24 24 24l55.7 0c-4.1 49.3-45.3 88-95.7 88-53 0-96-43-96-96L96 96zM24 160c13.3 0 24 10.7 24 24l0 40c0 79.5 64.5 144 144 144s144-64.5 144-144l0-40c0-13.3 10.7-24 24-24s24 10.7 24 24l0 40c0 97.9-73.3 178.7-168 190.5l0 49.5 48 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-144 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l48 0 0-49.5C73.3 402.7 0 321.9 0 224l0-40c0-13.3 10.7-24 24-24z`]},Sm={prefix:`fas`,iconName:`volume-low`,icon:[448,512,[128264,`volume-down`],`f027`,`M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM380.6 181.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z`]},Cm={prefix:`fas`,iconName:`chart-simple`,icon:[512,512,[],`e473`,`M192 80c0-26.5 21.5-48 48-48l32 0c26.5 0 48 21.5 48 48l0 352c0 26.5-21.5 48-48 48l-32 0c-26.5 0-48-21.5-48-48l0-352zM0 272c0-26.5 21.5-48 48-48l32 0c26.5 0 48 21.5 48 48l0 160c0 26.5-21.5 48-48 48l-32 0c-26.5 0-48-21.5-48-48L0 272zM432 96l32 0c26.5 0 48 21.5 48 48l0 288c0 26.5-21.5 48-48 48l-32 0c-26.5 0-48-21.5-48-48l0-288c0-26.5 21.5-48 48-48z`]},wm={prefix:`fas`,iconName:`angle-down`,icon:[384,512,[8964],`f107`,`M169.4 374.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 306.7 54.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z`]},Tm={prefix:`fas`,iconName:`triangle-exclamation`,icon:[512,512,[9888,`exclamation-triangle`,`warning`],`f071`,`M256 0c14.7 0 28.2 8.1 35.2 21l216 400c6.7 12.4 6.4 27.4-.8 39.5S486.1 480 472 480L40 480c-14.1 0-27.2-7.4-34.4-19.5s-7.5-27.1-.8-39.5l216-400c7-12.9 20.5-21 35.2-21zm0 352a32 32 0 1 0 0 64 32 32 0 1 0 0-64zm0-192c-18.2 0-32.7 15.5-31.4 33.7l7.4 104c.9 12.5 11.4 22.3 23.9 22.3 12.6 0 23-9.7 23.9-22.3l7.4-104c1.3-18.2-13.1-33.7-31.4-33.7z`]},Em={prefix:`fas`,iconName:`lock`,icon:[384,512,[128274],`f023`,`M128 96l0 64 128 0 0-64c0-35.3-28.7-64-64-64s-64 28.7-64 64zM64 160l0-64C64 25.3 121.3-32 192-32S320 25.3 320 96l0 64c35.3 0 64 28.7 64 64l0 224c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 224c0-35.3 28.7-64 64-64z`]},Dm={prefix:`fas`,iconName:`volume-high`,icon:[640,512,[128266,`volume-up`],`f028`,`M533.6 32.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C557.5 113.8 592 180.8 592 256s-34.5 142.2-88.7 186.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C598.5 426.7 640 346.2 640 256S598.5 85.2 533.6 32.5zM473.1 107c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C475.3 170.7 496 210.9 496 256s-20.7 85.3-53.2 111.8c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5c43.2-35.2 70.9-88.9 70.9-149s-27.7-113.8-70.9-149zm-60.5 74.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C393.1 227.6 400 241 400 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C434.1 312.9 448 286.1 448 256s-13.9-56.9-35.4-74.5zM80 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L128 160 80 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48z`]},Om={prefix:`fas`,iconName:`download`,icon:[448,512,[],`f019`,`M256 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 210.7-41.4-41.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l96 96c12.5 12.5 32.8 12.5 45.3 0l96-96c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 242.7 256 32zM64 320c-35.3 0-64 28.7-64 64l0 32c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-32c0-35.3-28.7-64-64-64l-46.9 0-56.6 56.6c-31.2 31.2-81.9 31.2-113.1 0L110.9 320 64 320zm304 56a24 24 0 1 1 0 48 24 24 0 1 1 0-48z`]},km={prefix:`fas`,iconName:`globe`,icon:[512,512,[127760],`f0ac`,`M351.9 280l-190.9 0c2.9 64.5 17.2 123.9 37.5 167.4 11.4 24.5 23.7 41.8 35.1 52.4 11.2 10.5 18.9 12.2 22.9 12.2s11.7-1.7 22.9-12.2c11.4-10.6 23.7-28 35.1-52.4 20.3-43.5 34.6-102.9 37.5-167.4zM160.9 232l190.9 0C349 167.5 334.7 108.1 314.4 64.6 303 40.2 290.7 22.8 279.3 12.2 268.1 1.7 260.4 0 256.4 0s-11.7 1.7-22.9 12.2c-11.4 10.6-23.7 28-35.1 52.4-20.3 43.5-34.6 102.9-37.5 167.4zm-48 0C116.4 146.4 138.5 66.9 170.8 14.7 78.7 47.3 10.9 131.2 1.5 232l111.4 0zM1.5 280c9.4 100.8 77.2 184.7 169.3 217.3-32.3-52.2-54.4-131.7-57.9-217.3L1.5 280zm398.4 0c-3.5 85.6-25.6 165.1-57.9 217.3 92.1-32.7 159.9-116.5 169.3-217.3l-111.4 0zm111.4-48C501.9 131.2 434.1 47.3 342 14.7 374.3 66.9 396.4 146.4 399.9 232l111.4 0z`]},Am={prefix:`fas`,iconName:`music`,icon:[512,512,[127925],`f001`,`M468 7c7.6 6.1 12 15.3 12 25l0 304c0 44.2-43 80-96 80s-96-35.8-96-80 43-80 96-80c11.2 0 22 1.6 32 4.6l0-116.7-224 49.8 0 206.3c0 44.2-43 80-96 80s-96-35.8-96-80 43-80 96-80c11.2 0 22 1.6 32 4.6L128 96c0-15 10.4-28 25.1-31.2l288-64c9.5-2.1 19.4 .2 27 6.3z`]},jm={prefix:`fas`,iconName:`shuffle`,icon:[512,512,[128256,`random`],`f074`,`M403.8 34.4c12-5 25.7-2.2 34.9 6.9l64 64c6 6 9.4 14.1 9.4 22.6s-3.4 16.6-9.4 22.6l-64 64c-9.2 9.2-22.9 11.9-34.9 6.9S384 204.9 384 192l0-32-32 0c-10.1 0-19.6 4.7-25.6 12.8l-32.4 43.2-40-53.3 21.2-28.3C293.3 110.2 321.8 96 352 96l32 0 0-32c0-12.9 7.8-24.6 19.8-29.6zM154 296l40 53.3-21.2 28.3C154.7 401.8 126.2 416 96 416l-64 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l64 0c10.1 0 19.6-4.7 25.6-12.8L154 296zM438.6 470.6c-9.2 9.2-22.9 11.9-34.9 6.9S384 460.9 384 448l0-32-32 0c-30.2 0-58.7-14.2-76.8-38.4L121.6 172.8c-6-8.1-15.5-12.8-25.6-12.8l-64 0c-17.7 0-32-14.3-32-32S14.3 96 32 96l64 0c30.2 0 58.7 14.2 76.8 38.4L326.4 339.2c6 8.1 15.5 12.8 25.6 12.8l32 0 0-32c0-12.9 7.8-24.6 19.8-29.6s25.7-2.2 34.9 6.9l64 64c6 6 9.4 14.1 9.4 22.6s-3.4 16.6-9.4 22.6l-64 64z`]},Mm={prefix:`fas`,iconName:`plus`,icon:[448,512,[10133,61543,`add`],`2b`,`M256 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 160-160 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l160 0 0 160c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160 160 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-160 0 0-160z`]},Nm={prefix:`fas`,iconName:`copy`,icon:[448,512,[],`f0c5`,`M192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-200.6c0-17.4-7.1-34.1-19.7-46.2L370.6 17.8C358.7 6.4 342.8 0 326.3 0L192 0zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-16-64 0 0 16-192 0 0-256 16 0 0-64-16 0z`]},Pm={prefix:`fas`,iconName:`tag`,icon:[512,512,[127991],`f02b`,`M32.5 96l0 149.5c0 17 6.7 33.3 18.7 45.3l192 192c25 25 65.5 25 90.5 0L483.2 333.3c25-25 25-65.5 0-90.5l-192-192C279.2 38.7 263 32 246 32L96.5 32c-35.3 0-64 28.7-64 64zm112 16a32 32 0 1 1 0 64 32 32 0 1 1 0-64z`]},Fm={prefix:`fas`,iconName:`compact-disc`,icon:[512,512,[128191,128192,128440],`f51f`,`M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm256 32a32 32 0 1 1 0-64 32 32 0 1 1 0 64zm-96-32a96 96 0 1 0 192 0 96 96 0 1 0 -192 0zm-56-16c0-32.4 16.3-66.6 42.8-93.2S207.6 104 240 104c13.3 0 24-10.7 24-24s-10.7-24-24-24c-47.9 0-93.7 23.5-127.1 56.9S56 192.1 56 240c0 13.3 10.7 24 24 24s24-10.7 24-24z`]},Im={prefix:`fas`,iconName:`arrow-up-right-from-square`,icon:[512,512,[`external-link`],`f08e`,`M320 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l82.7 0-201.4 201.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L448 109.3 448 192c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160c0-17.7-14.3-32-32-32L320 0zM80 96C35.8 96 0 131.8 0 176L0 432c0 44.2 35.8 80 80 80l256 0c44.2 0 80-35.8 80-80l0-80c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 80c0 8.8-7.2 16-16 16L80 448c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l80 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L80 96z`]},Lm={prefix:`fas`,iconName:`angle-up`,icon:[384,512,[8963],`f106`,`M169.4 137.4c12.5-12.5 32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L192 205.3 54.6 342.6c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3l160-160z`]},Rm={prefix:`fas`,iconName:`pause`,icon:[384,512,[9208],`f04c`,`M48 32C21.5 32 0 53.5 0 80L0 432c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48L48 32zm224 0c-26.5 0-48 21.5-48 48l0 352c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48l-64 0z`]},zm={prefix:`fas`,iconName:`bars`,icon:[448,512,[`navicon`],`f0c9`,`M0 96C0 78.3 14.3 64 32 64l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 128C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32L32 448c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z`]},Bm={prefix:`fas`,iconName:`hashtag`,icon:[512,512,[62098],`23`,`M214.7 .7c17.3 3.7 28.3 20.7 24.6 38l-19.1 89.3 126.5 0 22-102.7C372.4 8 389.4-3 406.7 .7s28.3 20.7 24.6 38L412.2 128 480 128c17.7 0 32 14.3 32 32s-14.3 32-32 32l-81.6 0-27.4 128 67.8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-81.6 0-22 102.7c-3.7 17.3-20.7 28.3-38 24.6s-28.3-20.7-24.6-38l19.1-89.3-126.5 0-22 102.7c-3.7 17.3-20.7 28.3-38 24.6s-28.3-20.7-24.6-38L99.8 384 32 384c-17.7 0-32-14.3-32-32s14.3-32 32-32l81.6 0 27.4-128-67.8 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l81.6 0 22-102.7C180.4 8 197.4-3 214.7 .7zM206.4 192l-27.4 128 126.5 0 27.4-128-126.5 0z`]},Vm={prefix:`fas`,iconName:`list-ul`,icon:[512,512,[`list-dots`],`f0ca`,`M48 144a48 48 0 1 0 0-96 48 48 0 1 0 0 96zM192 64c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L192 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zM48 464a48 48 0 1 0 0-96 48 48 0 1 0 0 96zM96 256a48 48 0 1 0 -96 0 48 48 0 1 0 96 0z`]},Hm={prefix:`far`,iconName:`heart`,icon:[512,512,[128153,128154,128155,128156,128420,129293,129294,129505,9829,10084,61578],`f004`,`M378.9 80c-27.3 0-53 13.1-69 35.2l-34.4 47.6c-4.5 6.2-11.7 9.9-19.4 9.9s-14.9-3.7-19.4-9.9l-34.4-47.6c-16-22.1-41.7-35.2-69-35.2-47 0-85.1 38.1-85.1 85.1 0 49.9 32 98.4 68.1 142.3 41.1 50 91.4 94 125.9 120.3 3.2 2.4 7.9 4.2 14 4.2s10.8-1.8 14-4.2c34.5-26.3 84.8-70.4 125.9-120.3 36.2-43.9 68.1-92.4 68.1-142.3 0-47-38.1-85.1-85.1-85.1zM271 87.1c25-34.6 65.2-55.1 107.9-55.1 73.5 0 133.1 59.6 133.1 133.1 0 68.6-42.9 128.9-79.1 172.8-44.1 53.6-97.3 100.1-133.8 127.9-12.3 9.4-27.5 14.1-43.1 14.1s-30.8-4.7-43.1-14.1C176.4 438 123.2 391.5 79.1 338 42.9 294.1 0 233.7 0 165.1 0 91.6 59.6 32 133.1 32 175.8 32 216 52.5 241 87.1l15 20.7 15-20.7z`]};function Um(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function Wm(e){if(Array.isArray(e))return Um(e)}function Q(e,t,n){return(t=Qm(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function Gm(e){if(typeof Symbol<`u`&&e[Symbol.iterator]!=null||e[`@@iterator`]!=null)return Array.from(e)}function Km(){throw TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function qm(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function $(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?qm(Object(n),!0).forEach(function(t){Q(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):qm(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function Jm(e,t){if(e==null)return{};var n,r,i=Ym(e,t);if(Object.getOwnPropertySymbols){var a=Object.getOwnPropertySymbols(e);for(r=0;r<a.length;r++)n=a[r],t.indexOf(n)===-1&&{}.propertyIsEnumerable.call(e,n)&&(i[n]=e[n])}return i}function Ym(e,t){if(e==null)return{};var n={};for(var r in e)if({}.hasOwnProperty.call(e,r)){if(t.indexOf(r)!==-1)continue;n[r]=e[r]}return n}function Xm(e){return Wm(e)||Gm(e)||eh(e)||Km()}function Zm(e,t){if(typeof e!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t||`default`);if(typeof r!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function Qm(e){var t=Zm(e,`string`);return typeof t==`symbol`?t:t+``}function $m(e){"@babel/helpers - typeof";return $m=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},$m(e)}function eh(e,t){if(e){if(typeof e==`string`)return Um(e,t);var n={}.toString.call(e).slice(8,-1);return n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`?Array.from(e):n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?Um(e,t):void 0}}function th(e,t){return Array.isArray(t)&&t.length>0||!Array.isArray(t)&&t?Q({},e,t):{}}function nh(e){var t={"fa-spin":e.spin,"fa-pulse":e.pulse,"fa-fw":e.fixedWidth,"fa-border":e.border,"fa-li":e.listItem,"fa-inverse":e.inverse,"fa-flip":e.flip===!0,"fa-flip-horizontal":e.flip===`horizontal`||e.flip===`both`,"fa-flip-vertical":e.flip===`vertical`||e.flip===`both`},n=(Q(Q(Q(Q(Q(Q(Q(Q(Q(Q(t,`fa-${e.size}`,e.size!==null),`fa-rotate-${e.rotation}`,e.rotation!==null),`fa-rotate-by`,e.rotateBy),`fa-pull-${e.pull}`,e.pull!==null),`fa-swap-opacity`,e.swapOpacity),`fa-bounce`,e.bounce),`fa-shake`,e.shake),`fa-beat`,e.beat),`fa-fade`,e.fade),`fa-beat-fade`,e.beatFade),Q(Q(Q(Q(Q(Q(Q(Q(Q(Q(t,`fa-flash`,e.flash),`fa-spin-pulse`,e.spinPulse),`fa-spin-reverse`,e.spinReverse),`fa-width-auto`,e.widthAuto),`fa-canvas-square`,e.canvasSquare),`fa-canvas-roomy`,e.canvasRoomy),`fa-flip-360`,e.flip360),`fa-buzz`,e.buzz),`fa-float`,e.float),`fa-jello`,e.jello),Q(Q(Q(Q(Q(t,`fa-spin-snap`,e.spinSnap),`fa-spin-snap-4`,e.spinSnap4),`fa-spin-snap-8`,e.spinSnap8),`fa-swing`,e.swing),`fa-wag`,e.wag));return Object.keys(n).map(function(e){return n[e]?e:null}).filter(function(e){return e})}var rh=typeof globalThis<`u`?globalThis:typeof window<`u`?window:typeof global<`u`?global:typeof self<`u`?self:{},ih={exports:{}};(function(e){(function(t){var n=function(e,t,r){if(!l(t)||d(t)||f(t)||p(t)||c(t))return t;var i,a=0,o=0;if(u(t))for(i=[],o=t.length;a<o;a++)i.push(n(e,t[a],r));else for(var s in i={},t)Object.prototype.hasOwnProperty.call(t,s)&&(i[e(s,r)]=n(e,t[s],r));return i},r=function(e,t){t||={};var n=t.separator||`_`,r=t.split||/(?=[A-Z])/;return e.split(r).join(n)},i=function(e){return m(e)?e:(e=e.replace(/[\-_\s]+(.)?/g,function(e,t){return t?t.toUpperCase():``}),e.substr(0,1).toLowerCase()+e.substr(1))},a=function(e){var t=i(e);return t.substr(0,1).toUpperCase()+t.substr(1)},o=function(e,t){return r(e,t).toLowerCase()},s=Object.prototype.toString,c=function(e){return typeof e==`function`},l=function(e){return e===Object(e)},u=function(e){return s.call(e)==`[object Array]`},d=function(e){return s.call(e)==`[object Date]`},f=function(e){return s.call(e)==`[object RegExp]`},p=function(e){return s.call(e)==`[object Boolean]`},m=function(e){return e-=0,e===e},h=function(e,t){var n=t&&`process`in t?t.process:t;return typeof n==`function`?function(t,r){return n(t,e,r)}:e},g={camelize:i,decamelize:o,pascalize:a,depascalize:o,camelizeKeys:function(e,t){return n(h(i,t),e)},decamelizeKeys:function(e,t){return n(h(o,t),e,t)},pascalizeKeys:function(e,t){return n(h(a,t),e)},depascalizeKeys:function(){return this.decamelizeKeys.apply(this,arguments)}};e.exports?e.exports=g:t.humps=g})(rh)})(ih);var ah=ih.exports,oh=[`gradientFill`],sh=[`class`,`style`],ch=[`type`,`stops`,`id`];function lh(e){return e.split(`;`).map(function(e){return e.trim()}).filter(function(e){return e}).reduce(function(e,t){var n=t.indexOf(`:`),r=ah.camelize(t.slice(0,n));return e[r]=t.slice(n+1).trim(),e},{})}function uh(e){return e.split(/\s+/).reduce(function(e,t){return e[t]=!0,e},{})}function dh(e,t){return O(`stop`,$({key:`${t}-${e.offset}`,offset:e.offset,"stop-color":e.color},e.opacity!==void 0&&{"stop-opacity":e.opacity}))}function fh(e){if(typeof e==`string`)return e;var t=(e.children||[]).map(fh);return e.tag===`path`&&e.attributes&&`fill`in e.attributes?$($({},e),{},{attributes:$($({},e.attributes),{},{fill:void 0}),children:t}):$($({},e),{},{children:t})}function ph(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},n=arguments.length>2&&arguments[2]!==void 0?arguments[2]:{};if(typeof e==`string`)return e;var r=t.gradientFill,i=r===void 0?null:r,a=Jm(t,oh),o=i||`fill`in n?fh(e):e,s=(o.children||[]).map(function(e){return ph(e,{},{})}),c=Object.keys(o.attributes||{}).reduce(function(e,t){var n=o.attributes[t];switch(t){case`class`:e.class=uh(n);break;case`style`:e.style=lh(n);break;default:e.attrs[t]=n}return e},{attrs:{},class:{},style:{}});n.class;var l=n.style,u=l===void 0?{}:l,d=Jm(n,sh);if(i&&i.id&&(i.type===`linear`||i.type===`radial`)){var f=i.type,p=i.stops,m=p===void 0?[]:p,h=i.id,g=Jm(i,ch),_=O(f===`linear`?`linearGradient`:`radialGradient`,$($({},g),{},{id:h}),m.map(dh));return O(o.tag,$($($($({},a),{},{class:c.class,style:$($({},c.style),u)},c.attrs),d),{},{fill:`url(#${h})`}),[_].concat(Xm(s)))}return O(e.tag,$($($({},a),{},{class:c.class,style:$($({},c.style),u)},c.attrs),d),s)}var mh=!1;try{mh=!0}catch{}function hh(){if(!mh&&console&&typeof console.error==`function`){var e;(e=console).error.apply(e,arguments)}}function gh(e){if(e&&$m(e)===`object`&&e.prefix&&e.iconName&&e.icon)return e;if(Rp.icon)return Rp.icon(e);if(e===null)return null;if($m(e)===`object`&&e.prefix&&e.iconName)return e;if(Array.isArray(e)&&e.length===2)return{prefix:e[0],iconName:e[1]};if(typeof e==`string`)return{prefix:`fas`,iconName:e}}var _h=T({name:`FontAwesomeIcon`,props:{border:{type:Boolean,default:!1},fixedWidth:{type:Boolean,default:!1},flip:{type:[Boolean,String],default:!1,validator:function(e){return[!0,!1,`horizontal`,`vertical`,`both`].indexOf(e)>-1}},icon:{type:[Object,Array,String],required:!0},mask:{type:[Object,Array,String],default:null},maskId:{type:String,default:null},listItem:{type:Boolean,default:!1},pull:{type:String,default:null,validator:function(e){return[`right`,`left`].indexOf(e)>-1}},pulse:{type:Boolean,default:!1},rotation:{type:[String,Number],default:null,validator:function(e){return[90,180,270].indexOf(Number.parseInt(e,10))>-1}},rotateBy:{type:Boolean,default:!1},swapOpacity:{type:Boolean,default:!1},size:{type:String,default:null,validator:function(e){return[`2xs`,`xs`,`sm`,`lg`,`xl`,`2xl`,`1x`,`2x`,`3x`,`4x`,`5x`,`6x`,`7x`,`8x`,`9x`,`10x`].indexOf(e)>-1}},spin:{type:Boolean,default:!1},transform:{type:[String,Object],default:null},symbol:{type:[Boolean,String],default:!1},title:{type:String,default:null},titleId:{type:String,default:null},inverse:{type:Boolean,default:!1},bounce:{type:Boolean,default:!1},shake:{type:Boolean,default:!1},beat:{type:Boolean,default:!1},fade:{type:Boolean,default:!1},beatFade:{type:Boolean,default:!1},flash:{type:Boolean,default:!1},spinPulse:{type:Boolean,default:!1},spinReverse:{type:Boolean,default:!1},widthAuto:{type:Boolean,default:!1},canvasSquare:{type:Boolean,default:!1},canvasRoomy:{type:Boolean,default:!1},gradientFill:{type:Object,default:null,validator:function(e){return typeof e.id!=`string`||!e.id?(console.warn(`FontAwesomeIcon: gradientFill.id must be a non-empty string`),!1):e.type!==`linear`&&e.type!==`radial`?(console.warn(`FontAwesomeIcon: gradientFill.type must be "linear" or "radial"`),!1):!0}},flip360:{type:Boolean,default:!1},buzz:{type:Boolean,default:!1},float:{type:Boolean,default:!1},jello:{type:Boolean,default:!1},spinSnap:{type:Boolean,default:!1},spinSnap4:{type:Boolean,default:!1},spinSnap8:{type:Boolean,default:!1},swing:{type:Boolean,default:!1},wag:{type:Boolean,default:!1}},setup:function(e,t){var n=t.attrs,r=v(function(){return gh(e.icon)}),i=v(function(){return th(`classes`,nh(e))}),a=v(function(){return th(`transform`,typeof e.transform==`string`?Rp.transform(e.transform):e.transform)}),o=v(function(){return th(`mask`,gh(e.mask))}),s=v(function(){var t=$($($($({},i.value),a.value),o.value),{},{symbol:e.symbol,maskId:e.maskId});return t.title=e.title,t.titleId=e.titleId,zp(r.value,t)});R(s,function(e){if(!e)return hh(`Could not find one or more icon(s)`,r.value,o.value)},{immediate:!0}),e.gradientFill&&e.symbol&&hh(`gradientFill is not supported when symbol is true and will be ignored`);var c=v(function(){return s.value?ph(s.value.abstract[0],{gradientFill:e.symbol?null:e.gradientFill},n):null});return function(){return c.value}}});T({name:`FontAwesomeLayers`,props:{fixedWidth:{type:Boolean,default:!1}},setup:function(e,t){var n=t.slots,r=Ip.familyPrefix,i=v(function(){return[`${r}-layers`].concat(Xm(e.fixedWidth?[`${r}-fw`]:[]))});return function(){return O(`div`,{class:i.value},n.default?n.default():[])}}}),T({name:`FontAwesomeLayersText`,props:{value:{type:[String,Number],default:``},transform:{type:[String,Object],default:null},counter:{type:Boolean,default:!1},position:{type:String,default:null,validator:function(e){return[`bottom-left`,`bottom-right`,`top-left`,`top-right`].indexOf(e)>-1}}},setup:function(e,t){var n=t.attrs,r=Ip.familyPrefix,i=v(function(){return th(`classes`,[].concat(Xm(e.counter?[`${r}-layers-counter`]:[]),Xm(e.position?[`${r}-layers-${e.position}`]:[])))}),a=v(function(){return th(`transform`,typeof e.transform==`string`?Rp.transform(e.transform):e.transform)}),o=v(function(){var t=Bp(e.value.toString(),$($({},a.value),i.value)).abstract;return e.counter&&(t[0].attributes.class=t[0].attributes.class.replace(`fa-layers-text`,``)),t[0]}),s=v(function(){return ph(o.value,{},n)});return function(){return s.value}}}),Ip.autoAddCss=!1,Lp.add(wm,Kp,$p,Lm,hm,rm,Im,nm,zm,Cm,lm,am,Fm,Nm,Om,Hp,Up,Xp,_m,Gp,tm,dm,im,km,Bm,qp,Jp,Vm,Em,Wp,Zp,xm,Vp,vm,Am,Rm,ym,sm,Mm,Yp,om,bm,fm,jm,um,Qp,Pm,em,cm,Tm,pm,Dm,Sm,mm,gm,Hm),F&&document.documentElement.classList.add(`embedded`),Ci();var vh=s({render:()=>[O(tc),O(mc)]});vh.component(`Icon`,_h),vh.config.errorHandler=(e,t,n)=>{console.error(e);let r=e instanceof Error?e:Error(String(e));be(`${r.name}: ${r.message} (vue: ${n})`,r.stack)},window.addEventListener(`error`,e=>{e.error instanceof Error?be(`${e.error.name}: ${e.error.message}`,e.error.stack):e.message&&be(e.message,`${e.filename}:${e.lineno}`)}),window.addEventListener(`unhandledrejection`,e=>{let t=e.reason;be(`Unhandled rejection: ${t instanceof Error?`${t.name}: ${t.message}`:String(t)}`,t instanceof Error?t.stack:void 0)});var yh=2500;Promise.race([ye,new Promise(e=>setTimeout(e,yh))]).then(()=>{vh.mount(`#app`),requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add(`theme-ready`)))});export{Yo as a,Mi as c,pi as d,oi as f,Fe as g,ir as h,Zo as i,ji as l,ar as m,js as n,Ro as o,Jr as p,cs as r,Ra as s,cc as t,Ei as u};