import{r as b,a as ae,j as e}from"./react-vendor-MzR9jUNr.js";import{u as se,aO as re,a2 as ie,aP as le,aQ as oe,aR as de,x as ne,aa as Y,I as ce,aS as _,C as pe,f as G,an as q,ao as F,aT as xe,ae as be,aU as me,av as ge,aV as y,a7 as fe,B as ue,aW as he}from"./index-CfJxdAV1.js";import"./radix-vendor-DbJ-xv7c.js";const ke=[{id:"nl",label:"NL"},{id:"en",label:"EN"}];function s(o){return String(o||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function we(o,k,f,l){var z;const{metrics:d,chapter1Profile:v,chapter2TalentAndWings:p,chapter3NetworkAndProjects:m,chapter4AgendaAndOpportunities:u}=o,T=d.fteEnergyEstimate!==null?d.fteEnergyEstimate.toLocaleString(l.dateLocale):d.verifiedProfessionalsCount.toLocaleString(l.dateLocale),g=[];d.totalEmployees&&g.push(`${d.totalEmployees.toLocaleString(l.dateLocale)} ${l.ui.kpiTotalFtePrefix}`),d.verifiedProfessionalsCount>0&&g.push(`${d.verifiedProfessionalsCount.toLocaleString(l.dateLocale)} prof.`),d.sizeBand&&g.push(d.sizeBand);const M=d.subsidyTotalEur>0?`${y(d.subsidyTotalEur,o.language)} ${l.ui.kpiSubsidyPrefix} (${d.subsidyProjectsCount}×)`:`${d.distinctProjectsCount} ${l.ui.kpiUniqueProjectsSub}`,R=[{label:l.ui.kpiFteAndTalent,value:`${T} FTE`,sub:g.join(" • ")||l.ui.kpiRegisteredProfessionals,accent:"#021c4d",bg:"#eef2f9",border:"#d5d1ed"},{label:l.ui.kpiNetworkConnections,value:String(d.partnerOrgsCount),sub:`${d.partnerOrgsCount} ${l.ui.kpiPartnerOrgsSub} • ${d.talentBridgesCount} bridges`,accent:"#6d28d9",bg:"#f5f3ff",border:"#ddd6fe"},{label:l.ui.kpiProjectsAndSubsidies,value:d.subsidyTotalEur>0?y(d.subsidyTotalEur,o.language):String(Math.max(d.totalProjectCollabs,d.distinctProjectsCount)),sub:M,accent:"#ff6025",bg:"#fff4ef",border:"#ffc4ab"},{label:l.ui.kpiEcosystemArchetype,value:o.archetypeLabel,sub:`${o.pillarLabel} • ${o.actorGroupLabel}`,accent:"#059669",bg:"#ecfdf5",border:"#a7f3d0",smallVal:!0}],{movedFrom:w,movedTo:j,inflowTotal:A,outflowTotal:N,netFlow:$}=p.talentMobility,r=$>0?`${l.ui.netInflowPrefix} +${$}`:$<0?`${l.ui.netOutflowPrefix} ${$}`:l.ui.netBalancedLabel,h=w.length>0||j.length>0?`<div class="mobility-box">
           <div class="mobility-head">
             <span class="mini-title">${s(l.ui.talentMobilityHeading)}</span>
             <span class="net-pill">${s(r)} (${A} in / ${N} out)</span>
           </div>
           <div class="mobility-cols">
             <div class="mob-col">
               <div class="mob-col-title">← ${s(l.ui.movedFromLabel)}</div>
               ${w.length>0?w.slice(0,5).map(a=>`<div class="mob-row"><span>${s(a.name)}</span><strong>${a.count}×</strong></div>`).join(""):`<div class="mob-empty">${s(l.ui.noInflowData)}</div>`}
             </div>
             <div class="mob-col">
               <div class="mob-col-title">${s(l.ui.movedToLabel)} →</div>
               ${j.length>0?j.slice(0,5).map(a=>`<div class="mob-row"><span>${s(a.name)}</span><strong>${a.count}×</strong></div>`).join(""):`<div class="mob-empty">${s(l.ui.noOutflowData)}</div>`}
             </div>
           </div>
         </div>`:"",C=p.educationHighlights&&p.educationHighlights.topInstitutes.length>0?`<div class="mini-list">
           <div class="mini-title">${s(l.ui.educationHeading)} (${p.educationHighlights.linkedAlumniCount} ${s(l.ui.educationAlumniLabel)})</div>
           <div class="pill-row">
             ${p.educationHighlights.topInstitutes.map(a=>`<span class="wing-chip">${s(a.name)} (${a.sharePct}%)</span>`).join("")}
           </div>
         </div>`:"",E=m.relTypeCounts.map(a=>`
      <span class="rel-pill" style="background:${a.color}18; color:${a.color}; border-color:${a.color}45">
        <span class="dot" style="background:${a.color}"></span>
        ${s(a.label)}: ${a.count}
      </span>`).join(""),D=(z=m.subsidySummary)!=null&&z.topProjects&&m.subsidySummary.topProjects.length>0?`<div class="mini-list">
           <div class="mini-title">${s(l.ui.subsidyHeading)} ${m.subsidySummary.totalEur?`— ${s(y(m.subsidySummary.totalEur,o.language))}`:""}</div>
           <div class="sub-proj-grid">
             ${m.subsidySummary.topProjects.slice(0,4).map(a=>`
               <div class="sub-proj-card">
                 <div class="sub-proj-title">${s(a.title)}</div>
                 <div class="sub-proj-meta">${[a.scheme,a.year,a.amountEur?y(a.amountEur,o.language):void 0].filter(Boolean).map(O=>s(String(O))).join(" • ")}</div>
               </div>`).join("")}
           </div>
         </div>`:"",i=m.flagshipProjects.length>0?`<div class="mini-list">
           <div class="mini-title">${s(l.ui.subsidyTopProjectsLabel)}</div>
           <div class="pill-row">
             ${m.flagshipProjects.slice(0,6).map(a=>`<span class="pill-green">${s(a)}</span>`).join("")}
           </div>
         </div>`:"",c=u.opportunities.length>0?`<div class="opp-grid">
           ${u.opportunities.slice(0,4).map(a=>`
             <div class="opp-card">
               <div class="opp-head">
                 <strong>${s(a.orgName)}</strong>
                 <span class="pillar-chip" style="background:${a.pillarColor}; color:#fff">${s(a.pillarLabel)}</span>
               </div>
               <div class="opp-meta">${s(a.city)} • ${s(a.archetypeLabel)}</div>
               <div class="opp-hook">${s(a.suggestedHook)}</div>
             </div>`).join("")}
         </div>`:"",S=o.appendixPartners.length>0?`<div class="partner-grid">
           ${o.appendixPartners.slice(0,24).map(a=>`
             <div class="card partner-card">
               <div class="partner-top">
                 <div>
                   <div class="org-name">${s(a.partnerName)}</div>
                   <div class="org-meta">${s(a.partnerCity)} • ${s(a.partnerPillar)}</div>
                 </div>
                 <span class="rel-pill" style="background:${a.relColor}18; color:${a.relColor}; border-color:${a.relColor}45">
                   ${s(a.relLabel)} (${a.projectCount}×)
                 </span>
               </div>
               ${a.projectTitles.length>0?`<div class="proj-list">${s(a.projectTitles.slice(0,3).join(" | "))}</div>`:""}
             </div>`).join("")}
         </div>`:`<p class="body-text">${s(l.ui.noPartnersFallback)}</p>`;return o.appendixPeople.length>0?`${o.appendixPeople.slice(0,18).map(a=>`
             <div class="person-card">
               <div class="person-top">
                 <strong>${s(a.name)}</strong>
                 <span class="tr-badge" style="background:${a.transitionToneColor}18; color:${a.transitionToneColor}; border-color:${a.transitionToneColor}45">${s(a.transitionStatusLabel)}</span>
               </div>
               <div class="person-role">${s(a.role)}</div>
               ${a.evidenceProject?`<div class="person-meta">${s(a.evidenceProject)}</div>`:""}
               ${a.topFormerEmployer?`<div class="person-meta">${s(a.topFormerEmployer)}</div>`:""}
             </div>`).join("")}`:`${s(l.ui.noPeopleFallback)}`,`<!DOCTYPE html>
<html lang="${s(o.language)}">
<head>
<meta charset="utf-8" />
<title>${s(l.ui.strategicCompanyDossier)} - ${s(o.logicalName)}</title>
<style>
  @page { size: A4 portrait; margin: 11mm 13mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body {
    margin: 0;
    font-family: Poppins, "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif;
    color: #1e293b;
    background: #ffffff;
    font-size: 8.9pt;
    line-height: 1.38;
  }
  .hero {
    background: linear-gradient(120deg, #021c4d 0%, #3a2d94 62%, #021c4d 100%);
    color: #ffffff;
    padding: 12px 16px;
    border-radius: 12px;
    border-bottom: 4px solid #ff8a5c;
    margin-bottom: 9px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }
  .hero-kicker {
    font-size: 7.2pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #ff8a5c;
  }
  .hero h1 {
    margin: 2px 0 3px;
    font-size: 15pt;
    line-height: 1.15;
    font-weight: 800;
  }
  .hero-meta {
    font-size: 8pt;
    color: rgba(255, 255, 255, 0.9);
  }
  .hero-pill {
    padding: 4px 11px;
    border-radius: 999px;
    font-size: 8pt;
    font-weight: 800;
    border: 1.5px solid rgba(255,255,255,0.45);
    white-space: nowrap;
  }
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-bottom: 9px;
  }
  .kpi-card {
    border: 1px solid #e2e8f0;
    border-top-width: 3px;
    border-radius: 9px;
    padding: 7px 9px;
  }
  .kpi-label { font-size: 7pt; font-weight: 700; color: #475569; }
  .kpi-val { font-size: 14pt; font-weight: 800; margin: 2px 0; line-height: 1.1; }
  .kpi-val-sm { font-size: 10.5pt; padding-top: 3px; }
  .kpi-sub { font-size: 6.7pt; color: #475569; line-height: 1.2; }
  .two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 9px;
    margin-bottom: 9px;
  }
  .section-box {
    border: 1px solid #d9d6ec;
    border-radius: 10px;
    padding: 9px 11px;
    background: linear-gradient(180deg, #fafafe 0%, #f4f3fa 100%);
    break-inside: avoid;
  }
  .section-box-emerald {
    border-color: #bbf7d0;
    background: linear-gradient(180deg, #fafefb 0%, #f0fdf4 100%);
  }
  .section-title {
    margin: 0 0 5px;
    font-size: 9.8pt;
    font-weight: 800;
    color: #021c4d;
  }
  .body-text {
    margin: 0 0 5px;
    font-size: 8.3pt;
    color: #334155;
  }
  .body-text:last-child { margin-bottom: 0; }
  .facts-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3px 8px;
    margin-top: 6px;
    padding-top: 6px;
    border-top: 1px solid #dcd9ee;
    font-size: 7.3pt;
  }
  .fact-item strong { color: #021c4d; }
  .wings-row { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px; }
  .wing-chip {
    background: #ffffff;
    border: 1px solid #a7f3d0;
    color: #065f46;
    font-size: 7.1pt;
    font-weight: 700;
    padding: 1.5px 6px;
    border-radius: 5px;
  }
  .mobility-box {
    margin-top: 6px;
    padding: 6px 8px;
    background: #ffffff;
    border: 1px solid #bbf7d0;
    border-radius: 7px;
  }
  .mobility-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
    margin-bottom: 4px;
  }
  .net-pill {
    font-size: 6.7pt;
    font-weight: 700;
    background: #ecfdf5;
    color: #065f46;
    border: 1px solid #a7f3d0;
    padding: 1px 6px;
    border-radius: 999px;
  }
  .mobility-cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .mob-col-title {
    font-size: 6.9pt;
    font-weight: 800;
    color: #021c4d;
    margin-bottom: 2px;
  }
  .mob-row {
    display: flex;
    justify-content: space-between;
    font-size: 7pt;
    color: #334155;
    border-bottom: 1px dashed #e2e8f0;
    padding: 1px 0;
  }
  .mob-empty { font-size: 6.8pt; color: #94a3b8; font-style: italic; }
  .network-box {
    border: 1px solid #cbd5e1;
    border-left: 4px solid #021c4d;
    border-radius: 10px;
    padding: 9px 11px;
    background: #ffffff;
    margin-bottom: 9px;
    break-inside: avoid;
  }
  .rel-row { display: flex; flex-wrap: wrap; gap: 5px; margin: 5px 0; }
  .rel-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: 1px solid #cbd5e1;
    border-radius: 999px;
    padding: 1.5px 7px;
    font-size: 7.1pt;
    font-weight: 700;
    white-space: nowrap;
  }
  .dot { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
  .mini-list { margin-top: 5px; padding-top: 5px; border-top: 1px solid #e2e8f0; }
  .mini-title { font-size: 6.9pt; font-weight: 800; text-transform: uppercase; color: #065f46; margin-bottom: 3px; }
  .pill-row { display: flex; flex-wrap: wrap; gap: 4px; }
  .pill-green {
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    color: #065f46;
    font-size: 7.1pt;
    font-weight: 600;
    padding: 1.5px 6px;
    border-radius: 5px;
  }
  .sub-proj-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
  .sub-proj-card {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-left: 2.5px solid #021c4d;
    border-radius: 5px;
    padding: 3px 6px;
  }
  .sub-proj-title { font-size: 7.2pt; font-weight: 700; color: #0f172a; }
  .sub-proj-meta { font-size: 6.6pt; color: #64748b; }
  .agenda-box {
    border: 1px solid #dcd9ee;
    border-left: 4px solid #ff6025;
    border-radius: 10px;
    background: linear-gradient(135deg, #eef2f9 0%, #fff1ea 100%);
    padding: 9px 12px;
    break-inside: avoid;
  }
  .agenda-list { margin: 4px 0 6px 15px; padding: 0; font-size: 8.2pt; color: #1e293b; }
  .agenda-list li { margin-bottom: 2px; }
  .opp-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    margin: 6px 0;
  }
  .opp-card {
    background: #ffffff;
    border: 1px solid #d9d6ec;
    border-radius: 7px;
    padding: 5px 8px;
  }
  .opp-head { display: flex; justify-content: space-between; align-items: center; gap: 4px; font-size: 8pt; color: #021c4d; }
  .pillar-chip { font-size: 6.5pt; font-weight: 700; padding: 1px 5px; border-radius: 999px; white-space: nowrap; }
  .opp-meta { font-size: 7pt; color: #64748b; margin: 1px 0 2px; }
  .opp-hook { font-size: 7.3pt; color: #334155; }
  .page-break-appendix { page-break-before: always; break-before: page; }
  .appendix-banner {
    background: linear-gradient(90deg, #ff6025 0%, #ff8a5c 100%);
    color: #ffffff;
    padding: 8px 14px;
    border-radius: 10px;
    margin-bottom: 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .appendix-banner-title { font-size: 10.5pt; font-weight: 800; }
  .appendix-banner-sub { font-size: 7.8pt; font-weight: 600; color: rgba(255,255,255,0.92); }
  .chapter-head {
    margin: 10px 0 4px;
    font-size: 10.2pt;
    font-weight: 800;
    color: #021c4d;
    border-bottom: 2px solid #e5e7eb;
    padding-bottom: 3px;
  }
  .partner-grid, .people-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 7px;
    margin-bottom: 10px;
  }
  .card {
    border: 1px solid #cbd5e1;
    border-radius: 9px;
    padding: 7px 9px;
    background: #ffffff;
    break-inside: avoid;
  }
  .partner-top, .person-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 5px;
    margin-bottom: 3px;
  }
  .org-name { font-size: 8.5pt; font-weight: 800; color: #0f172a; }
  .org-meta { font-size: 7pt; color: #64748b; }
  .proj-list {
    font-size: 7.2pt;
    color: #334155;
    background: #f8fafc;
    border-left: 2.5px solid #059669;
    padding: 3px 6px;
    border-radius: 4px;
    margin-top: 3px;
  }
  .person-card {
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 6px 8px;
    background: #ffffff;
    break-inside: avoid;
  }
  .tr-badge {
    border: 1px solid #cbd5e1;
    border-radius: 999px;
    padding: 1px 5px;
    font-size: 6.8pt;
    font-weight: 700;
    white-space: nowrap;
  }
  .person-role { font-size: 7.5pt; font-weight: 600; color: #021c4d; }
  .person-meta { font-size: 6.9pt; color: #475569; margin-top: 1.5px; }
  .mail-card {
    border: 1px solid #cbd5e1;
    border-left: 4px solid #021c4d;
    border-radius: 9px;
    padding: 8px 11px;
    background: #ffffff;
    break-inside: avoid;
  }
  .mail-subject {
    font-size: 8.1pt;
    color: #0f172a;
    background: #fff4ef;
    border: 1px solid #f8d4da;
    padding: 4px 7px;
    border-radius: 6px;
    margin-bottom: 5px;
  }
  .mail-body {
    margin: 0;
    white-space: pre-wrap;
    font-family: Poppins, "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif;
    font-size: 7.9pt;
    line-height: 1.38;
    color: #334155;
  }
  .footer-note {
    margin-top: 10px;
    padding-top: 6px;
    border-top: 1px solid #e2e8f0;
    font-size: 7.3pt;
    color: #64748b;
    display: flex;
    justify-content: space-between;
  }
</style>
</head>
<body>
  <div class="hero">
    <div>
      <div class="hero-kicker">${s(l.ui.printHeroKickerCompany)}</div>
      <h1>${s(o.logicalName)}</h1>
      <div class="hero-meta">${s(o.city)} • ${s(o.typeLabel)} • ${s(l.ui.stylePrefix)}: ${s(f)} • ${s(o.generatedDateLabel)}</div>
    </div>
    <span class="hero-pill" style="background:${o.pillarColor}; color:${o.pillarContrastColor}">
      ${s(o.pillarLabel)}
    </span>
  </div>

  <div class="kpi-grid">
    ${R.map(a=>`
      <div class="kpi-card" style="background:${a.bg}; border-color:${a.border}; border-top-color:${a.accent}">
        <div class="kpi-label">${s(a.label)}</div>
        <div class="kpi-val ${a.smallVal?"kpi-val-sm":""}" style="color:${a.accent}">${s(a.value)}</div>
        <div class="kpi-sub">${s(a.sub)}</div>
      </div>`).join("")}
  </div>

  <div class="two-col">
    <div class="section-box">
      <h2 class="section-title">${s(v.heading)}</h2>
      ${v.paragraphs.map(a=>`<p class="body-text">${s(a)}</p>`).join("")}
      <div class="facts-grid">
        ${v.facts.slice(0,10).map(a=>`<div class="fact-item"><strong>${s(a.label)}:</strong> ${s(a.value)}</div>`).join("")}
      </div>
    </div>
    <div class="section-box section-box-emerald">
      <h2 class="section-title">${s(p.heading)}</h2>
      ${p.paragraphs.map(a=>`<p class="body-text">${s(a)}</p>`).join("")}
      ${h}
      ${C}
      <div class="wings-row">
        ${p.departmentWings.map(a=>`<span class="wing-chip">${s(a)}</span>`).join("")}
      </div>
    </div>
  </div>

  <div class="network-box">
    <h2 class="section-title">${s(m.heading)}</h2>
    ${m.paragraphs.map(a=>`<p class="body-text">${s(a)}</p>`).join("")}
    ${E?`<div class="rel-row">${E}</div>`:""}
    ${D}
    ${i}
  </div>

  <div class="agenda-box">
    <h2 class="section-title">${s(u.heading)}</h2>
    <p class="body-text"><strong>${s(l.ui.recommendedContactHeading)}:</strong> ${s(u.recommendedContactHint)}</p>
    <ul class="agenda-list">
      ${u.agendaTopics.map(a=>`<li>${s(a)}</li>`).join("")}
    </ul>
    ${c}
    <p class="body-text"><strong>${s(l.ui.followUpAdviceLabel)}:</strong> ${s(u.closingNote)}</p>
  </div>

  <div class="page-break-appendix"></div>
  <div class="appendix-banner">
    <span class="appendix-banner-title">${s(l.ui.appendixBannerTitle)} — ${s(o.logicalName)}</span>
    <span class="appendix-banner-sub">${s(l.ui.appendixPartnersTitle)} • ${s(l.ui.appendixMailTitle)}</span>
  </div>

  <h2 class="chapter-head">${s(l.ui.appendixPartnersTitle)} (${o.appendixPartners.length})</h2>
  ${S}

  

  <div class="mail-card">
    <div class="mail-subject"><strong>${s(l.ui.appendixMailTitle)} (${s(k.recommendedDepartment)}):</strong> ${s(k.subject)}</div>
    <pre class="mail-body">${s(k.body)}</pre>
  </div>

  <div class="footer-note">
    <span>${s(l.ui.printFooterCompany)}</span>
    <span>${s(l.ui.generatedOn)} ${s(o.generatedDateLabel)}</span>
  </div>
</body>
</html>`}const Ne=({isOpen:o,onClose:k,organization:f,fullData:l,initialTab:d="report"})=>{const{language:v}=se(),[p,m]=b.useState(v),[u,T]=b.useState(d),[g,M]=b.useState("bestuurlijk"),[R,w]=b.useState(!1),[j,A]=b.useState(null),[N,$]=b.useState(()=>re()),r=b.useMemo(()=>ie(p),[p]),[h,C]=b.useState({date:"",startTime:"15:00",durationMinutes:60,location:"",organizerName:"",organizerEmail:""});b.useEffect(()=>{T(d)},[d,o,f==null?void 0:f.id]),b.useEffect(()=>{o&&m(v)},[o,v]),b.useEffect(()=>{if(!o)return;const t=n=>{n.key==="Escape"&&k()};return window.addEventListener("keydown",t),()=>window.removeEventListener("keydown",t)},[o,k]),b.useEffect(()=>{if(!o||N)return;let t=!0;return le().then(n=>{t&&n&&$(n)}),()=>{t=!1}},[o,N]);const E=t=>{M(t),w(!0),setTimeout(()=>w(!1),200)},D=t=>{m(t),w(!0),setTimeout(()=>w(!1),180)},i=b.useMemo(()=>f?oe(f,l,{tone:g,schedule:h,language:p,intelligence:N}):null,[f,l,g,h,p,N]),c=b.useMemo(()=>i?de(i,h,g):null,[i,h,g]);if(!o||!f||!i||!c||typeof document>"u")return null;const S=t=>{A(t),setTimeout(()=>A(null),2400)},z=()=>{var t;(t=navigator.clipboard)==null||t.writeText(i.fullMarkdown),S("report")},a=()=>{var t;(t=navigator.clipboard)==null||t.writeText(`${r.ui.subjectLabel}: ${c.subject}

${c.body}`),S("mail")},O=()=>{var V,K;const t=((V=r.toneOptions.find(H=>H.id===g))==null?void 0:V.label)||g,n=we(i,c,t,r),x=document.createElement("iframe");x.style.position="fixed",x.style.right="0",x.style.bottom="0",x.style.width="0",x.style.height="0",x.style.border="0",x.style.opacity="0",x.setAttribute("aria-hidden","true"),document.body.appendChild(x);const B=x.contentDocument||((K=x.contentWindow)==null?void 0:K.document);B?(B.open(),B.write(n),B.close(),setTimeout(()=>{var H,Q;try{(H=x.contentWindow)==null||H.focus(),(Q=x.contentWindow)==null||Q.print()}finally{setTimeout(()=>{x.remove()},1500)}},150)):(x.remove(),window.print())},J=`https://outlook.office.com/mail/deeplink/compose?subject=${encodeURIComponent(c.subject)}&body=${encodeURIComponent(c.body)}`,X=`https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(c.subject)}&body=${encodeURIComponent(c.body)}`,{movedFrom:W,movedTo:U,inflowTotal:Z,outflowTotal:ee,netFlow:P}=i.chapter2TalentAndWings.talentMobility,L=i.chapter3NetworkAndProjects.subsidySummary,I=i.chapter2TalentAndWings.educationHighlights,te=i.metrics.fteEnergyEstimate!==null?`${i.metrics.fteEnergyEstimate.toLocaleString(r.dateLocale)} FTE`:i.metrics.verifiedProfessionalsCount.toLocaleString(r.dateLocale);return ae.createPortal(e.jsx("div",{className:"fixed inset-0 z-[2000] flex items-center justify-center bg-slate-900/25 dark:bg-black/60 backdrop-blur-[6px] p-4 sm:p-6 animate-in fade-in duration-200",role:"dialog","aria-modal":"true","aria-label":`${r.ui.strategicCompanyDossier} — ${i.logicalName}`,onClick:k,children:e.jsxs("div",{className:"relative flex flex-col w-full max-w-6xl h-[90vh] max-h-[920px] rounded-[24px] bg-white/[0.97] dark:bg-[#181a21]/[0.97] border border-black/[0.08] dark:border-white/[0.12] shadow-[0_24px_70px_-16px_rgba(15,23,42,0.28)] dark:shadow-[0_28px_80px_-16px_rgba(0,0,0,0.72)] overflow-hidden animate-in fade-in zoom-in-95 duration-200 ease-apple",onClick:t=>t.stopPropagation(),children:[e.jsx("div",{className:"h-[3px] w-full gradient-spectrum shrink-0"}),e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-white/90 dark:bg-[#1e212b]/90 border-b border-black/[0.07] dark:border-white/10 shrink-0",children:[e.jsxs("div",{className:"flex items-center gap-3 min-w-0",children:[e.jsx(ne,{org:f,size:"md",className:"shrink-0 shadow-sm"}),e.jsxs("div",{className:"min-w-0",children:[e.jsxs("div",{className:"flex items-center gap-1.5 text-[11px] font-ui font-semibold text-sain-orange dark:text-sain-glow uppercase tracking-wider",children:[e.jsx(Y,{className:"h-3.5 w-3.5 shrink-0"}),e.jsx("span",{children:r.ui.strategicCompanyDossier})]}),e.jsx("h2",{className:"mt-0.5 text-lg sm:text-xl font-heading font-bold text-[#021c4d] dark:text-white truncate",children:i.logicalName})]})]}),e.jsxs("div",{className:"flex items-center gap-2.5 shrink-0",children:[e.jsx(ce,{ariaLabel:r.ui.previewLabel,size:"sm",layout:"fit",variant:"sain",options:[{id:"report",icon:e.jsx(Y,{className:"h-3.5 w-3.5 shrink-0"}),label:r.ui.tabReport},{id:"mail",icon:e.jsx(_,{className:"h-3.5 w-3.5 shrink-0"}),label:r.ui.tabMailCompany}],value:u,onChange:T}),e.jsx("button",{type:"button",onClick:k,"aria-label":r.ui.close,className:"flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/10 dark:hover:bg-white/15 border border-black/[0.06] dark:border-white/10 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer shrink-0 active:scale-[0.98]",children:e.jsx(pe,{className:"h-5 w-5"})})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-[#f8f9fc] dark:bg-[#14161d] border-b border-black/[0.06] dark:border-white/10 shrink-0",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("span",{className:"inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-ui font-bold shadow-2xs",style:{backgroundColor:i.pillarColor,color:i.pillarContrastColor},children:i.pillarLabel}),e.jsx("span",{className:"inline-flex items-center px-3 py-1 rounded-full bg-[#021c4d]/10 text-[#021c4d] dark:bg-white/10 dark:text-sain-glow text-xs font-ui font-semibold border border-[#021c4d]/15 dark:border-white/[0.12]",children:i.archetypeLabel}),e.jsx("div",{className:"hidden md:block h-4 w-px bg-black/10 dark:bg-white/10"}),e.jsxs("div",{className:"flex items-center gap-1.5",children:[e.jsxs("span",{className:"text-[11px] font-ui font-semibold text-slate-500 dark:text-slate-400",children:[r.ui.writingStyleLabel,":"]}),e.jsx("select",{value:g,onChange:t=>E(t.target.value),className:"rounded-xl border border-slate-300/80 dark:border-white/[0.12] bg-white dark:bg-[#1c1f28] px-2.5 py-1 text-xs font-ui font-semibold text-slate-800 dark:text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#021c4d]/20 dark:focus:ring-sain-glow/25",children:r.toneOptions.map(t=>e.jsx("option",{value:t.id,className:"bg-white dark:bg-[#1e212b] text-slate-900 dark:text-white",children:t.label},t.id))})]}),e.jsx("div",{className:"hidden md:block h-4 w-px bg-black/10 dark:bg-white/10"}),e.jsx("div",{className:"inline-flex items-center rounded-full border border-slate-300/80 dark:border-white/[0.12] bg-white dark:bg-[#1c1f28] p-0.5",title:r.ui.reportLanguageLabel,children:ke.map(t=>e.jsx("button",{type:"button",onClick:()=>D(t.id),className:`px-2 py-0.5 rounded-full text-[10.5px] font-ui font-bold transition-colors cursor-pointer ${p===t.id?"bg-[#021c4d] text-white dark:bg-sain-glow dark:text-[#021c4d]":"text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"}`,children:t.label},t.id))})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[i.website&&e.jsxs("a",{href:i.website.startsWith("http")?i.website:`https://${i.website}`,target:"_blank",rel:"noopener noreferrer",className:"hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white hover:bg-slate-50 dark:bg-[#1c1f28] dark:hover:bg-[#252936] text-xs font-ui font-semibold text-[#021c4d] dark:text-sain-glow transition-colors",title:i.website,children:[e.jsx("span",{children:"Website"}),e.jsx(G,{className:"h-3 w-3"})]}),u==="report"?e.jsxs(e.Fragment,{children:[e.jsx("button",{type:"button",onClick:z,className:"flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white hover:bg-slate-50 dark:bg-[#1c1f28] dark:hover:bg-[#252936] text-xs font-ui font-semibold text-slate-800 dark:text-white transition-colors cursor-pointer",children:j==="report"?e.jsxs(e.Fragment,{children:[e.jsx(q,{className:"h-3.5 w-3.5 text-emerald-500"}),e.jsx("span",{className:"text-emerald-600 dark:text-emerald-400",children:r.ui.copied})]}):e.jsxs(e.Fragment,{children:[e.jsx(F,{className:"h-3.5 w-3.5 text-slate-500 dark:text-slate-400"}),e.jsx("span",{children:r.ui.copyMarkdown})]})}),e.jsxs("button",{type:"button",onClick:O,className:"flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#021c4d] text-white hover:bg-[#03173d] dark:bg-sain-glow dark:text-[#021c4d] dark:hover:bg-[#ffb38f] text-xs font-ui font-semibold shadow-sm transition-colors cursor-pointer",children:[e.jsx(xe,{className:"h-3.5 w-3.5"}),e.jsx("span",{children:r.ui.printPdf})]})]}):e.jsx("button",{type:"button",onClick:a,className:"flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#ff6025] to-[#ff8a5c] text-white text-xs font-ui font-semibold shadow-sm hover:opacity-95 transition-opacity cursor-pointer",children:j==="mail"?e.jsxs(e.Fragment,{children:[e.jsx(q,{className:"h-3.5 w-3.5"}),e.jsx("span",{children:r.ui.copied})]}):e.jsxs(e.Fragment,{children:[e.jsx(F,{className:"h-3.5 w-3.5"}),e.jsx("span",{children:r.ui.copyEmail})]})})]})]}),e.jsx("div",{className:`flex-1 min-h-0 overflow-hidden bg-[#f5f6fa] dark:bg-[#12141a] transition-opacity duration-200 ${R?"opacity-50":"opacity-100"}`,children:u==="report"?e.jsxs("div",{className:"h-full overflow-y-auto px-6 py-6 space-y-6",children:[e.jsxs("div",{className:"grid grid-cols-2 lg:grid-cols-4 gap-3",children:[e.jsxs("div",{className:"rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-4",children:[e.jsxs("div",{className:"flex items-center gap-2 text-xs font-ui font-semibold text-slate-500 dark:text-slate-400",children:[e.jsx(be,{className:"h-4 w-4 text-[#021c4d] dark:text-sain-glow"}),e.jsx("span",{children:r.ui.kpiFteAndTalent})]}),e.jsx("p",{className:"mt-1.5 text-2xl font-heading font-bold text-slate-900 dark:text-white tabular-nums",children:te}),e.jsx("p",{className:"text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate",children:i.metrics.totalEmployees?`${i.metrics.totalEmployees.toLocaleString(r.dateLocale)} ${r.ui.kpiTotalFtePrefix} • ${i.metrics.verifiedProfessionalsCount.toLocaleString(r.dateLocale)} prof.`:`${i.metrics.verifiedProfessionalsCount.toLocaleString(r.dateLocale)} ${r.ui.kpiRegisteredProfessionals}`})]}),e.jsxs("div",{className:"rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-4",children:[e.jsxs("div",{className:"flex items-center gap-2 text-xs font-ui font-semibold text-slate-500 dark:text-slate-400",children:[e.jsx(me,{className:"h-4 w-4 text-violet-600 dark:text-violet-400"}),e.jsx("span",{children:r.ui.kpiNetworkConnections})]}),e.jsx("p",{className:"mt-1.5 text-2xl font-heading font-bold text-slate-900 dark:text-white tabular-nums",children:i.metrics.partnerOrgsCount}),e.jsxs("p",{className:"text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate",children:[i.chapter3NetworkAndProjects.relTypeCounts.length," types • ",i.metrics.talentBridgesCount," bridges"]})]}),e.jsxs("div",{className:"rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-4",children:[e.jsxs("div",{className:"flex items-center gap-2 text-xs font-ui font-semibold text-slate-500 dark:text-slate-400",children:[e.jsx(ge,{className:"h-4 w-4 text-sain-orange"}),e.jsx("span",{children:r.ui.kpiProjectsAndSubsidies})]}),e.jsx("p",{className:"mt-1.5 text-2xl font-heading font-bold text-slate-900 dark:text-white tabular-nums",children:i.metrics.subsidyTotalEur>0?y(i.metrics.subsidyTotalEur,p):Math.max(i.metrics.totalProjectCollabs,i.metrics.distinctProjectsCount)}),e.jsx("p",{className:"text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate",children:i.metrics.subsidyProjectsCount>0?`${i.metrics.subsidyProjectsCount} ${r.ui.kpiSubsidyPrefix} • ${i.metrics.distinctProjectsCount} ${r.ui.kpiUniqueProjectsSub}`:`${i.metrics.distinctProjectsCount} ${r.ui.kpiUniqueProjectsSub}`})]}),e.jsxs("div",{className:"rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-4",children:[e.jsxs("div",{className:"flex items-center gap-2 text-xs font-ui font-semibold text-slate-500 dark:text-slate-400",children:[e.jsx(fe,{className:"h-4 w-4 text-emerald-600 dark:text-emerald-400"}),e.jsx("span",{children:r.ui.kpiEcosystemArchetype})]}),e.jsx("p",{className:"mt-1.5 text-lg font-heading font-bold text-emerald-700 dark:text-emerald-400 leading-snug",children:i.archetypeLabel}),e.jsxs("p",{className:"text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate",children:[i.actorGroupLabel," • ",i.city]})]})]}),e.jsxs("div",{className:"grid grid-cols-1 lg:grid-cols-2 gap-5",children:[e.jsxs("section",{className:"rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-5 space-y-3",children:[e.jsx("h3",{className:"text-base font-heading font-bold text-[#021c4d] dark:text-sain-glow",children:i.chapter1Profile.heading}),i.chapter1Profile.paragraphs.map((t,n)=>e.jsx("p",{className:"text-sm text-slate-700 dark:text-slate-200 leading-relaxed",children:t},n)),e.jsx("div",{className:"grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] text-xs",children:i.chapter1Profile.facts.map(t=>e.jsxs("div",{className:"min-w-0",children:[e.jsxs("span",{className:"text-slate-500 dark:text-slate-400 font-medium",children:[t.label,": "]}),e.jsx("span",{className:"font-semibold text-slate-800 dark:text-slate-100 break-words",children:t.value})]},t.label))})]}),e.jsxs("section",{className:"rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-5 space-y-3",children:[e.jsx("h3",{className:"text-base font-heading font-bold text-[#021c4d] dark:text-sain-glow",children:i.chapter2TalentAndWings.heading}),i.chapter2TalentAndWings.paragraphs.map((t,n)=>e.jsx("p",{className:"text-sm text-slate-700 dark:text-slate-200 leading-relaxed",children:t},n)),(W.length>0||U.length>0)&&e.jsxs("div",{className:"rounded-xl bg-[#f8f9fc] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] p-3.5 space-y-2.5",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2",children:[e.jsx("span",{className:"text-[11px] font-ui font-bold uppercase tracking-wider text-[#021c4d] dark:text-sain-glow",children:r.ui.talentMobilityHeading}),e.jsxs("span",{className:`px-2 py-0.5 rounded-full text-[10.5px] font-ui font-bold border ${P>0?"bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25":P<0?"bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25":"bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20"}`,children:[P>0?`${r.ui.netInflowPrefix} +${P}`:P<0?`${r.ui.netOutflowPrefix} ${P}`:r.ui.netBalancedLabel," ","(",Z," / ",ee,")"]})]}),e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-3",children:[e.jsxs("div",{className:"space-y-1",children:[e.jsxs("div",{className:"text-[11px] font-ui font-bold text-slate-700 dark:text-slate-200",children:["← ",r.ui.movedFromLabel]}),W.length>0?W.slice(0,5).map(t=>e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs py-1 border-b border-slate-200/60 dark:border-white/[0.06] last:border-b-0",children:[e.jsx("span",{className:"text-slate-700 dark:text-slate-200 truncate",children:t.name}),e.jsxs("span",{className:"font-bold text-[#021c4d] dark:text-sain-glow shrink-0 tabular-nums",children:[t.count,"×"]})]},`from_${t.name}`)):e.jsx("p",{className:"text-[11px] text-slate-400 italic",children:r.ui.noInflowData})]}),e.jsxs("div",{className:"space-y-1",children:[e.jsxs("div",{className:"text-[11px] font-ui font-bold text-slate-700 dark:text-slate-200",children:[r.ui.movedToLabel," →"]}),U.length>0?U.slice(0,5).map(t=>e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs py-1 border-b border-slate-200/60 dark:border-white/[0.06] last:border-b-0",children:[e.jsx("span",{className:"text-slate-700 dark:text-slate-200 truncate",children:t.name}),e.jsxs("span",{className:"font-bold text-emerald-700 dark:text-emerald-400 shrink-0 tabular-nums",children:[t.count,"×"]})]},`to_${t.name}`)):e.jsx("p",{className:"text-[11px] text-slate-400 italic",children:r.ui.noOutflowData})]})]})]}),I&&I.topInstitutes.length>0&&e.jsxs("div",{className:"pt-2 border-t border-slate-200/70 dark:border-white/[0.08] space-y-1.5",children:[e.jsxs("span",{className:"text-[11px] font-ui font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400",children:[r.ui.educationHeading," (",I.linkedAlumniCount," ",r.ui.educationAlumniLabel,")"]}),e.jsx("div",{className:"flex flex-wrap gap-1.5",children:I.topInstitutes.map(t=>e.jsxs("span",{className:"px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-500/20 text-xs font-semibold text-[#021c4d] dark:text-indigo-200",children:[t.name," (",t.sharePct,"%)"]},t.name))})]}),i.chapter2TalentAndWings.departmentWings.length>0&&e.jsxs("div",{className:"pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-ui font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400",children:r.ui.wingsHeading}),e.jsx("div",{className:"flex flex-wrap gap-1.5",children:i.chapter2TalentAndWings.departmentWings.map(t=>e.jsxs("span",{className:"inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/25 text-xs font-semibold text-emerald-800 dark:text-emerald-300",children:[e.jsx(ue,{className:"h-3 w-3 shrink-0"}),e.jsx("span",{children:t})]},t))})]})]})]}),e.jsxs("section",{className:"rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-5 space-y-3",children:[e.jsx("h3",{className:"text-base font-heading font-bold text-[#021c4d] dark:text-white",children:i.chapter3NetworkAndProjects.heading}),i.chapter3NetworkAndProjects.paragraphs.map((t,n)=>e.jsx("p",{className:"text-sm text-slate-700 dark:text-slate-200 leading-relaxed",children:t},n)),i.chapter3NetworkAndProjects.relTypeCounts.length>0&&e.jsx("div",{className:"flex flex-wrap gap-2 pt-1",children:i.chapter3NetworkAndProjects.relTypeCounts.map(t=>e.jsxs("span",{className:"inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-ui font-bold border text-slate-800 dark:text-slate-100",style:{backgroundColor:`${t.color}16`,borderColor:`${t.color}40`},children:[e.jsx("span",{className:"h-2 w-2 rounded-full shrink-0",style:{backgroundColor:t.color}}),e.jsxs("span",{children:[t.label,": ",t.count]})]},t.type))}),L&&L.topProjects&&L.topProjects.length>0&&e.jsxs("div",{className:"pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] space-y-2",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2",children:[e.jsx("span",{className:"text-[11px] font-ui font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400",children:r.ui.subsidyHeading}),L.totalEur?e.jsxs("span",{className:"text-xs font-ui font-bold text-[#021c4d] dark:text-sain-glow",children:[r.ui.subsidyTotalLabel,": ",y(L.totalEur,p)]}):null]}),e.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-2",children:L.topProjects.slice(0,6).map(t=>e.jsxs("div",{className:"rounded-xl bg-[#f8f9fc] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] border-l-[3px] border-l-[#021c4d] dark:border-l-sain-glow px-3 py-2",children:[e.jsxs("div",{className:"flex items-start justify-between gap-2",children:[e.jsx("span",{className:"text-xs font-semibold text-slate-800 dark:text-slate-100 line-clamp-2",children:t.title}),t.amountEur?e.jsx("span",{className:"text-[11px] font-bold text-emerald-700 dark:text-emerald-400 shrink-0",children:y(t.amountEur,p)}):null]}),e.jsx("p",{className:"text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5",children:[t.scheme,t.role,t.year].filter(Boolean).join(" • ")})]},t.title))})]}),i.chapter3NetworkAndProjects.talentBridges.length>0&&e.jsxs("div",{className:"pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-ui font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400",children:r.ui.talentBridgesHeading}),e.jsx("div",{className:"flex flex-wrap gap-1.5",children:i.chapter3NetworkAndProjects.talentBridges.slice(0,8).map(t=>e.jsxs("span",{className:"px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/35 border border-amber-500/25 text-xs font-medium text-amber-900 dark:text-amber-200",children:[t.partnerName," (",t.sharedMoves," ",r.ui.sharedMovesUnit,")"]},t.partnerId))})]}),i.chapter3NetworkAndProjects.flagshipProjects.length>0&&e.jsxs("div",{className:"pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-ui font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400",children:r.ui.subsidyTopProjectsLabel}),e.jsx("div",{className:"flex flex-wrap gap-1.5",children:i.chapter3NetworkAndProjects.flagshipProjects.map(t=>e.jsx("span",{className:"px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-500/20 text-xs font-medium text-emerald-900 dark:text-emerald-200",children:t},t))})]})]}),e.jsxs("section",{className:"rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-5 space-y-3.5",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(he,{className:"h-5 w-5 text-[#021c4d] dark:text-sain-glow"}),e.jsx("h3",{className:"text-base font-heading font-bold text-[#021c4d] dark:text-white",children:i.chapter4AgendaAndOpportunities.heading})]}),e.jsxs("p",{className:"text-xs font-semibold text-[#021c4d] dark:text-sain-glow bg-[#f8f9fc] dark:bg-white/[0.04] px-3.5 py-2.5 rounded-xl border border-slate-200/70 dark:border-white/[0.08]",children:[r.ui.recommendedContactHeading,": ",i.chapter4AgendaAndOpportunities.recommendedContactHint]}),e.jsx("ul",{className:"space-y-1.5 list-disc list-inside text-sm text-slate-700 dark:text-slate-200",children:i.chapter4AgendaAndOpportunities.agendaTopics.map((t,n)=>e.jsx("li",{children:t},n))}),i.chapter4AgendaAndOpportunities.opportunities.length>0&&e.jsxs("div",{className:"pt-2 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-ui font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400",children:r.ui.opportunitiesHeading}),e.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-2.5",children:i.chapter4AgendaAndOpportunities.opportunities.map(t=>e.jsxs("div",{className:"rounded-xl bg-[#f8f9fc] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] p-3 space-y-1",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsx("span",{className:"font-heading font-bold text-xs text-slate-900 dark:text-white truncate",children:t.orgName}),e.jsx("span",{className:"px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 text-white",style:{backgroundColor:t.pillarColor},children:t.pillarLabel})]}),e.jsxs("p",{className:"text-[11px] text-slate-500 dark:text-slate-400",children:[t.city," • ",t.archetypeLabel]}),e.jsx("p",{className:"text-xs text-slate-700 dark:text-slate-200 leading-snug",children:t.suggestedHook})]},t.orgId))})]}),e.jsx("p",{className:"text-xs font-medium text-slate-600 dark:text-slate-400 pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08]",children:i.chapter4AgendaAndOpportunities.closingNote})]}),e.jsx("div",{className:"pt-4",children:e.jsxs("div",{className:"relative flex items-center justify-center my-2",children:[e.jsx("div",{className:"w-full border-t border-dashed border-slate-300 dark:border-white/15"}),e.jsx("div",{className:"px-4 py-1.5 rounded-full bg-gradient-to-r from-[#021c4d] to-[#3a2d94] text-white border border-[#ff8a5c]/50 shadow-xs text-[11px] font-ui font-bold uppercase tracking-wider whitespace-nowrap",children:r.ui.appendixBannerTitle}),e.jsx("div",{className:"w-full border-t border-dashed border-slate-300 dark:border-white/15"})]})}),e.jsxs("section",{className:"space-y-3",children:[e.jsxs("h3",{className:"text-base font-heading font-bold text-[#021c4d] dark:text-white",children:[r.ui.appendixPartnersTitle," (",i.appendixPartners.length,")"]}),i.appendixPartners.length===0?e.jsx("p",{className:"text-sm text-slate-500 dark:text-slate-400 italic",children:r.ui.noPartnersFallback}):e.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:i.appendixPartners.slice(0,24).map(t=>e.jsxs("div",{className:"rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-3.5 space-y-2",children:[e.jsxs("div",{className:"flex items-start justify-between gap-2",children:[e.jsxs("div",{className:"min-w-0",children:[e.jsx("p",{className:"font-heading font-bold text-sm text-slate-900 dark:text-white truncate",children:t.partnerName}),e.jsxs("p",{className:"text-[11px] text-slate-500 dark:text-slate-400",children:[t.partnerCity," • ",t.partnerPillar]})]}),e.jsxs("span",{className:"inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-ui font-bold border shrink-0 text-slate-800 dark:text-slate-100",style:{backgroundColor:`${t.relColor}16`,borderColor:`${t.relColor}45`},children:[e.jsx("span",{className:"h-1.5 w-1.5 rounded-full shrink-0",style:{backgroundColor:t.relColor}}),e.jsxs("span",{children:[t.relLabel," (",t.projectCount,"×)"]})]})]}),t.projectTitles.length>0&&e.jsx("p",{className:"text-xs text-slate-700 dark:text-slate-200 bg-[#f8f9fc] dark:bg-white/[0.04] rounded-xl px-2.5 py-1.5 border border-slate-200/70 dark:border-white/[0.08] border-l-[3px] border-l-emerald-600 dark:border-l-emerald-400 line-clamp-3",children:t.projectTitles.join(" | ")})]},t.partnerId))})]}),e.jsxs("section",{className:"space-y-4",children:[!1,i.appendixPeople.length>0&&e.jsx("div",{className:"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5",children:i.appendixPeople.slice(0,12).map(t=>e.jsxs("div",{className:"rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-3 space-y-1",children:[e.jsxs("div",{className:"flex items-start justify-between gap-1.5",children:[e.jsx("span",{className:"font-heading font-bold text-xs text-slate-900 dark:text-white truncate",children:t.name}),e.jsxs("span",{className:"inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold border shrink-0 text-slate-800 dark:text-slate-100",style:{backgroundColor:`${t.transitionToneColor}16`,borderColor:`${t.transitionToneColor}45`},children:[e.jsx("span",{className:"h-1.5 w-1.5 rounded-full shrink-0",style:{backgroundColor:t.transitionToneColor}}),e.jsx("span",{children:t.transitionStatusLabel})]})]}),e.jsx("p",{className:"text-[11px] font-medium text-[#021c4d] dark:text-sain-glow line-clamp-1",children:t.role}),t.evidenceProject&&e.jsx("p",{className:"text-[10.5px] text-slate-500 dark:text-slate-400 line-clamp-1",children:t.evidenceProject})]},t.personId))}),e.jsxs("div",{className:"rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] border-l-4 border-l-[#021c4d] dark:border-l-sain-glow shadow-xs p-4 space-y-2.5",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2",children:[e.jsxs("span",{className:"font-heading font-bold text-sm text-slate-900 dark:text-white",children:[r.ui.appendixMailTitle," — ",c.recommendedDepartment]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs("button",{type:"button",onClick:a,className:"inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-[11px] font-ui font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer",children:[e.jsx(F,{className:"h-3 w-3"}),e.jsx("span",{children:j==="mail"?r.ui.copied:r.ui.copyEmail})]}),e.jsxs("button",{type:"button",onClick:()=>T("mail"),className:"inline-flex items-center gap-1 text-[11px] font-ui font-semibold text-[#ff6025] hover:underline dark:text-sain-glow cursor-pointer",children:[e.jsx(_,{className:"h-3 w-3"}),e.jsx("span",{children:r.ui.tabMailCompany})]})]})]}),e.jsxs("div",{className:"rounded-xl bg-rose-50/80 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-800/35 px-3 py-1.5 text-xs text-slate-900 dark:text-rose-100",children:[e.jsxs("span",{className:"font-semibold text-[#ff6025] dark:text-sain-glow",children:[r.ui.subjectLabel,":"]})," ",c.subject]}),e.jsx("pre",{className:"whitespace-pre-wrap font-sans text-xs text-slate-700 dark:text-slate-200 leading-relaxed bg-[#f8f9fc] dark:bg-white/[0.04] rounded-xl p-3.5 border border-slate-200/70 dark:border-white/[0.08]",children:c.body})]})]})]}):e.jsxs("div",{className:"flex flex-col h-full min-h-0",children:[e.jsxs("div",{className:"grid grid-cols-2 md:grid-cols-4 gap-3 px-6 py-3.5 bg-[#f8f9fc] dark:bg-[#14161d] border-b border-black/[0.06] dark:border-white/10 shrink-0",children:[e.jsxs("label",{className:"block text-[11px] font-ui font-semibold text-slate-600 dark:text-slate-400",children:[r.ui.dateLabel,e.jsx("input",{type:"date",value:h.date,onChange:t=>C(n=>({...n,date:t.target.value})),className:"mt-1 w-full rounded-xl border border-slate-300/80 dark:border-white/[0.12] bg-white dark:bg-[#1c1f28] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#021c4d]/20 dark:focus:ring-sain-glow/25"})]}),e.jsxs("label",{className:"block text-[11px] font-ui font-semibold text-slate-600 dark:text-slate-400",children:[r.ui.timeLabel,e.jsx("input",{type:"time",value:h.startTime,onChange:t=>C(n=>({...n,startTime:t.target.value})),className:"mt-1 w-full rounded-xl border border-slate-300/80 dark:border-white/[0.12] bg-white dark:bg-[#1c1f28] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#021c4d]/20 dark:focus:ring-sain-glow/25"})]}),e.jsxs("label",{className:"block text-[11px] font-ui font-semibold text-slate-600 dark:text-slate-400",children:[r.ui.locationLabel,e.jsx("input",{type:"text",value:h.location,onChange:t=>C(n=>({...n,location:t.target.value})),placeholder:r.mail.defaultLocationCompany,className:"mt-1 w-full rounded-xl border border-slate-300/80 dark:border-white/[0.12] bg-white dark:bg-[#1c1f28] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#021c4d]/20 dark:focus:ring-sain-glow/25"})]}),e.jsxs("label",{className:"block text-[11px] font-ui font-semibold text-slate-600 dark:text-slate-400",children:[r.ui.organizerLabel,e.jsx("input",{type:"text",value:h.organizerName,onChange:t=>C(n=>({...n,organizerName:t.target.value})),placeholder:r.mail.defaultOrganizer,className:"mt-1 w-full rounded-xl border border-slate-300/80 dark:border-white/[0.12] bg-white dark:bg-[#1c1f28] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#021c4d]/20 dark:focus:ring-sain-glow/25"})]})]}),e.jsxs("div",{className:"flex-1 min-h-0 overflow-y-auto p-6 bg-[#f5f6fa] dark:bg-[#12141a] space-y-4",children:[e.jsxs("div",{className:"space-y-3 pb-4 border-b border-slate-200/70 dark:border-white/10",children:[e.jsxs("div",{children:[e.jsx("span",{className:"text-[11px] font-ui font-bold uppercase tracking-wider text-sain-orange dark:text-sain-glow",children:r.ui.appendixMailTitle}),e.jsx("h4",{className:"text-base font-heading font-bold text-slate-900 dark:text-white mt-0.5",children:c.subject}),e.jsxs("p",{className:"text-xs text-slate-500 dark:text-slate-400 mt-0.5",children:[r.ui.recommendedDeptLabel,": ",e.jsx("strong",{className:"text-slate-800 dark:text-slate-200",children:c.recommendedDepartment}),c.referenceProject&&e.jsxs(e.Fragment,{children:[" • ",r.ui.referenceProjectLabel,": ",e.jsx("strong",{className:"text-slate-800 dark:text-slate-200",children:c.referenceProject})]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("button",{type:"button",onClick:a,className:"flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#ff6025] to-[#ff8a5c] text-white text-xs font-ui font-semibold shadow-sm hover:opacity-95 transition-opacity cursor-pointer",children:j==="mail"?e.jsxs(e.Fragment,{children:[e.jsx(q,{className:"h-3.5 w-3.5"}),e.jsx("span",{children:r.ui.copied})]}):e.jsxs(e.Fragment,{children:[e.jsx(F,{className:"h-3.5 w-3.5"}),e.jsx("span",{children:r.ui.copyEmail})]})}),e.jsxs("a",{href:c.mailtoHref,className:"flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white hover:bg-slate-50 dark:bg-[#1c1f28] dark:hover:bg-[#252936] text-xs font-ui font-semibold text-slate-800 dark:text-white transition-colors",children:[e.jsx(_,{className:"h-3.5 w-3.5"}),e.jsx("span",{children:r.ui.openInMailApp})]}),e.jsxs("a",{href:J,target:"_blank",rel:"noopener noreferrer",className:"flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sky-500/20 bg-sky-500/10 hover:bg-sky-500/20 text-xs font-ui font-semibold text-sky-800 dark:text-sky-200 transition-colors",children:[e.jsx("span",{children:"Outlook Web"}),e.jsx(G,{className:"h-3 w-3"})]}),e.jsxs("a",{href:X,target:"_blank",rel:"noopener noreferrer",className:"flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-ui font-semibold text-rose-800 dark:text-rose-200 transition-colors",children:[e.jsx("span",{children:"Gmail"}),e.jsx(G,{className:"h-3 w-3"})]})]})]}),e.jsx("div",{className:"rounded-2xl bg-white dark:bg-[#1c1f28] border border-slate-200/80 dark:border-white/[0.09] shadow-xs p-5",children:e.jsx("pre",{className:"whitespace-pre-wrap font-sans text-sm text-slate-800 dark:text-slate-200 leading-relaxed",children:c.body})})]})]})})]})}),document.body)};export{Ne as CompanyReportModal};
