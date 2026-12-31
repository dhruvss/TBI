# TSPO PET website

Open docs/index.html in your browser to preview the site. All visuals and data files are local. Links to the paper, GitHub and literature need a connection.

## Edit the wording

1. Unzip the entire download. Keep edit.html next to the docs folder.
2. Double-click edit.html. Choose a section, then change the wording in the fields. Use plain text. Keep the main title short and put its second line in “Italic line”.
3. Click “Download content.js”. Replace docs/content.js with the download. Remove any extra number or .txt extension the browser added.
4. Open or refresh docs/index.html. Check your changes in both themes. Reload edit.html before starting the next editing session so it picks up the last saved file.

The editor keeps your changes only in the open tab until you download. The download contains all sections, so start with the latest copy of docs/content.js. Your original ZIP is a backup. Buttons, scientific data, molecule geometry, graphics and animation logic live separately.

When v3 has a DOI, change the preprint label and link under Publication. The GitHub release under Data points to the existing v2 analysis archive and can remain as a historical source. The preprint link currently points to v2.

## Publish to GitHub Pages

1. Put the docs folder in the root of your local dhruvss/TBI repository. Keep documentation/ intact. If docs already exists, review and merge just these files. Keep the folder structure, including docs/.nojekyll. Keep edit.html outside the published docs folder.
2. Use your normal Git client to commit the new website files and push to main. The first deployment needs all files in docs, including the new data files.
3. In GitHub, go to Settings → Pages → Build and deployment → Deploy from a branch. Choose main and /docs, then Save. This changes what appears at the Pages address. Check for an existing custom Pages workflow or domain before changing the publishing source.
4. Open https://dhruvss.github.io/TBI/ after the build succeeds. Check the six stages, the mobile layout and the downloads under Data. Later wording changes usually require committing only docs/content.js.

GitHub instructions are at https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Screening view

Open docs/index.html and select Pipeline → HTS. The URL suffix #pipeline/screening/A7 opens A7 directly. Select Screening in edit.html to change the wording. The figures and values stay separate from the text.

The static panel covers the 15 unique analogs and AC-5216. The comparison table and screening.csv use one row per structure. The PBPK viewer focuses on the four MD finalists and AC-5216. When a selected compound falls outside this panel, the next button opens A7 and says so.

The initial descriptor screen came before PBPK. The later ADMET review helped select the MD panel. All toxicity flags are model predictions. The two A8 Ames results reflect repeat pkCSM runs. The two models agreed on the A8 BBB classification under the project criteria.

The source snapshot is https://github.com/dhruvss/TBI/tree/57ddff8120529591b315e32abfbbb0166dcec9cd
- Molecular descriptors come from the PKMASTER sheet in PKSim/PK-Sim STATS.xlsx.
- ADMET/admet_canonical_profile_v2.csv provides the structures and transport and toxicity predictions. ADMET/admet_duplicate_audit_v2.csv supplies the recorded repeat discrepancies.
- Molecular structures were drawn with RDKit from canonical SMILES. InChIKeys link the 17 analog records and one reference to 16 structures. The downloads preserve historical IDs, including the original 3,4 strings for A7 and A8.
- docs/screen-data.js feeds the display. docs/screening.csv includes individual model values. They came from the same source records. No new predictions were run.

## Scientific checks

- The molecular dynamics stage of the pipeline shows a static A7 docking pose and an independent 1 ns AC-5216 pilot. Click “Inspect residue distances” to see nearest heavy atoms per residue. The pilot shows seven selected residues and 67 frames. Its measurements are separate from the 25 production trajectories. The Data page includes both distance tables.
- The orange marker shows a possible transport path. Compound and time selections change the PK-Sim readout only. The numbers compare total brain and plasma concentrations at the selected time. They cannot determine a crossing rate. In brain-plasma.csv, concentrations use the original PKMASTER export scale. The ratios are dimensionless.
- The route check under Data records the original GitHub revision and source hashes. The four complete examples use pathway 1 from the saved searches. The three A7 alternatives are separate partial branches.
- The A7 and A8 structures in the simulations and ASKCOS records show 2,5-disubstitution on the benzyl ring. Some legacy IDs and descriptions use 3,4. Preserve the original IDs for traceability. For A8, O=C(Br)CBr is bromoacetyl bromide.
