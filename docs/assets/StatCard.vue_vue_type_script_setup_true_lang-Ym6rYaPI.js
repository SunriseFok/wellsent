import{c as e,d as p,a as u,n as l,b as a,t as r,U as k,V as h,k as o,l as n,R as i}from"./index-C4n77RM2.js";import{S as C}from"./send-B2B-GETC.js";import{F as b,C as v}from"./file-text-nlhzQWgt.js";import{Z as g}from"./zap-wFhF0g0_.js";import{M as x}from"./mail-d9bu-PPz.js";/**
 * @license lucide-vue-next v0.577.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f=e("activity",[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",key:"169zse"}]]);/**
 * @license lucide-vue-next v0.577.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _=e("circle-alert",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12",key:"1pkeuh"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16",key:"4dfq90"}]]);/**
 * @license lucide-vue-next v0.577.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M=e("clock",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M12 6v6l4 2",key:"mmk7yg"}]]);/**
 * @license lucide-vue-next v0.577.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B=e("shield-alert",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"M12 8v4",key:"1got3b"}],["path",{d:"M12 16h.01",key:"1drbdi"}]]);/**
 * @license lucide-vue-next v0.577.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A=e("users",[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",key:"1yyitq"}],["path",{d:"M16 3.128a4 4 0 0 1 0 7.744",key:"16gr8j"}],["path",{d:"M22 21v-2a4 4 0 0 0-3-3.87",key:"kshegd"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}]]),S={class:"soft-stat-card__label"},z={class:"soft-stat-card__value"},U=p({__name:"StatCard",props:{title:{},value:{},icon:{},color:{}},setup(t){const s=t,d=o(()=>({Mail:x,Zap:g,Clock:M,AlertCircle:_,CheckCircle:v,BarChart3:i,Users:A,FileText:b,ShieldAlert:B,Send:C,Activity:f})[s.icon]||i),m=o(()=>({blue:"bg-blue-100/80",green:"bg-emerald-100/80",amber:"bg-amber-100/80",red:"bg-rose-100/80",purple:"bg-violet-100/80",mint:"bg-teal-100/80"})[s.color]||"bg-slate-100/80"),y=o(()=>({blue:"text-blue-600",green:"text-emerald-600",amber:"text-amber-600",red:"text-rose-600",purple:"text-violet-600",mint:"text-teal-600"})[s.color]||"text-slate-600");return(c,V)=>(n(),u("div",{class:l(["soft-stat-card",`soft-stat-card--${t.color}`])},[a("div",null,[a("p",S,r(t.title),1),a("p",z,r(t.value),1)]),a("div",{class:l(["soft-stat-card__icon",m.value])},[(n(),k(h(d.value),{class:l(["w-5 h-5",y.value])},null,8,["class"]))],2)],2))}});export{U as _};
