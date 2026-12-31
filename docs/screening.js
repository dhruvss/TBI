// Static screening stage. Data and molecular structures come from screen-data.js.
const leadIds = Object.keys(screenProfiles);
let screenLead = "A7";
const screenCopy = key => copyText("Screening",key);
function setScreenLead(id) {
  if (!leadIds.includes(id)) return;
  stop();
  screenLead = id;
  candidate = ids.includes(id) ? id : "A7";
  replaceHash("pipeline/screening/" + id);
  $('[data-select="screenLead"]').value = id;
  $("#profileView").innerHTML = profileView(id);
  $('.screen .actions [data-do="step:3"]').innerHTML = icon("next",16) + screenNext();
  const picked = $(".selectedLead");
  if (picked) picked.classList.remove("selectedLead");
  $('[data-do="inspectLead:' + id + '"]').closest("tr").classList.add("selectedLead");
}
function screenFields(id) {
  const item = screenProfiles[id];
  const [mw,logd,tpsa,hbd,hba,rot,mpo] = item.values;
  const consensus = value => ({"Concordant supportive":"Favorable","Concordant nonsupportive":"Unfavorable","Discordant":"Mixed"})[value];
  const tox = item.tox.map((v,i) => {
    const changed = i === 0 && item.repeat && v !== item.repeat;
    if (changed) return '<span class="flag">Flag / no flag</span>';
    return v === "Yes" ? '<span class="flag">Flag</span>' : "No flag";
  });
  return [mw.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2}),logd.toFixed(3),tpsa.toFixed(2),hbd+" / "+hba,rot,mpo.toFixed(1),
          consensus(item.bbb),consensus(item.pgp),...tox];
}
function profileView(id) {
  const f = screenFields(id);
  const col = (title,rows) => '<section><h3>' + title + '</h3><dl>' + rows.map(([label,val]) =>
    '<div><dt>' + label + '</dt><dd>' + val + '</dd></div>').join('') + '</dl></section>';
  const tip = ["A6","A7","A8"].includes(id) ? screenCopy(id+" note") : screenCopy("Guide");
  return '<div class="screenMol">' + screenProfiles[id].svg + '</div>' +
    '<div class="screenBranch" aria-hidden="true"></div><div class="screenCols">' +
    col("Molecular descriptors",[
      ["Molecular weight",f[0]+" Da"],[(id===ac ? "" : "Est. ")+"logD<sub>7.4</sub>",f[1]],["TPSA",f[2]+" Å²"],
      ["HBD / HBA",f[3]],["Rotatable bonds",f[4]],["CNS MPO",f[5]+" / 6"]]) +
    col("ADMET predictions",[
      ["BBB entry",f[6]],["P-gp substrate",f[7]],["Ames",f[8]],["hERG I",f[9]],["hERG II",f[10]],["Liver toxicity",f[11]]]) +
    '</div><figcaption><b>' + id + (id===ac ? " · Reference" : "") + '</b> ' + tip + '</figcaption>';
}
function screeningTable() {
  const source = "https://github.com/dhruvss/TBI/blob/57ddff8120529591b315e32abfbbb0166dcec9cd/";
  const rows = leadIds.map(id=>['<button data-do="inspectLead:'+id+'" aria-label="View '+id+' structure and profile">'+id+'</button>',...screenFields(id)]);
  const table = tbl(["Compound","MW (Da)","logD<sub>7.4</sub>","TPSA (Å²)","HBD / HBA","RotB","MPO","BBB","P-gp","Ames","hERG I","hERG II","Liver"],rows)
   .replace('<tr><th scope="row"><button data-do="inspectLead:'+screenLead+'"','<tr class="selectedLead"><th scope="row"><button data-do="inspectLead:'+screenLead+'"')
   .replace('class="tablescroll"', 'class="tablescroll" role="region" aria-label="Screening values for all compounds"');
  return '<section id="leadComparison" class="block"><div class="sectionTop"><h2 id="comparisonTitle" tabindex="-1">'+screenCopy("Compare heading")+'</h2>' +
    '<a class="btn small" href="./screening.csv" download>'+icon("down",16)+' Download CSV</a></div><p>'+screenCopy("Comparison note")+'</p>'+
    table+'<p class="tableGuide">'+screenCopy("Guide")+' A8 shows the primary result first and the repeat second. The hERG II model flagged every compound, including AC-5216.</p>'+
    '<details><summary>How to read the screen</summary><div class="screenKey">'+
    '<section><h3>Static descriptors</h3><p>MW is molecular weight. TPSA is topological polar surface area. HBD and HBA count hydrogen bond donors and acceptors. RotB counts rotatable bonds. The study’s central nervous system multiparameter optimization score (CNS MPO) ranges from 0 to 6. LogD at pH 7.4 is estimated for analogs. AC-5216 uses the recorded reference value.</p><p>The CSV keeps the original record IDs. A7 and A8 have 2,5-disubstituted benzyl rings in the stored structures, despite the 3,4 labels in those IDs.</p></section>'+
    '<section><h3>Transport predictions</h3><p>For blood–brain barrier (BBB) entry, the study classified pkCSM as favorable when logBB &gt; −1 and logPS &gt; −3. SwissADME supplied a yes or no prediction. Mixed indicates disagreement. All compounds had mixed predictions for P-glycoprotein (P-gp) substrate status. pkCSM predicted yes and SwissADME predicted no.</p></section>'+
    '<section><h3>Toxicity predictions</h3><p>ADMET covers absorption, distribution, metabolism, excretion and toxicity. The four pkCSM flags cover Ames mutagenicity, two hERG inhibition models and hepatotoxicity. I and II identify models. The flags give no measure of severity or clinical risk. All results are computational.</p></section></div></details>'+
    '<div class="screenSources"><span>Study records</span>'+ext(source+'PKSim/PK-Sim%20STATS.xlsx','PKMASTER')+ext(source+'ADMET/admet_canonical_profile_v2.csv','ADMET profiles')+ext(source+'ADMET/admet_duplicate_audit_v2.csv','Repeat audit')+
    '<span>Methods</span>'+ext("https://doi.org/10.1021/acs.jmedchem.5b00104","pkCSM")+ext("https://doi.org/10.1038/srep42717","SwissADME")+'</div></section>';
}
function screenNext(){
  return ids.includes(screenLead) ? "Next stage" : "PBPK with A7";
}
function screeningPage(){
  return '<div class="wrap"><section class="hero tour screen"><div class="intro">'+eyebrow(screenCopy("Section label"))+
    '<h1>'+screenCopy("Title")+'</h1><div class="screenCounts"><span><b>1,922</b>Screened</span>'+icon("arrow",21,1.35)+
    '<span><b>22</b>Passed</span>'+icon("arrow",21,1.35)+'<span><b>15</b>Unique leads</span></div>'+
    '<p><strong class="screenPhase">Before PBPK</strong>'+screenCopy("Before PBPK")+'</p><p><strong class="screenPhase">After PBPK</strong>'+screenCopy("After PBPK")+'</p>'+controls(screenNext())+'</div>'+
    '<div class="screenCard"><div class="screenToolbar"><div class="group">'+ib("leadprev","prev","Previous compound")+
    dropdown("screenLead",leadIds,screenLead,"Screening compound")+ib("leadnext","next","Next compound")+
    '</div><button class="compareLeads" data-do="compareLeads">Compare all '+icon("down",15)+'</button></div>'+
    '<figure id="profileView" aria-live="polite" aria-atomic="true">'+profileView(screenLead)+'</figure></div></section>'+
    rail()+screeningTable()+'</div>';
}
