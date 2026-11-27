# Cleanup before brief 7: progress
Repo clean at c16ed60 (nothing changed yet). Files: cleanup-before-brief-7-prompt.md, cleanup-s1-owner-decisions.md, cleanup-s1-owner-decisions-2.md (newest wins).
- Stage 1: saint drafts in saint-drafts.py (run it for per-era counts). 20 cultures drafted except Aztec/Maya/Andean local half (open question to owner).
- Weight rule: universal at most half of saint weight, local at least half. Planned: per era, split 50/50 between the groups when both exist; all local when no universal.
- American mission-name ruling: second-tier-tables-brief.md §15 item 2.
- Saint sources: groupSaint, saintName list, fill/people.ts holy resolver, "Saint ..." in tier6a/tier6d/world-place-names/settlement-names data and settlementBuild scripts, vessels, per-module christian checks.
- Stages 2 (code, all four sections) and 3 (one diff, trace, re-record, sync): not started.

## 27 Nov, after owner decisions 3 (newest wins)
Era boundaries are NOT defined in the project. Working assumption: AN to 500, MD 500-1500, EM 1500-1800, ST 1800-1914, MO 1914+.
Availability = beatification or established local cult.
Checks made (WebSearch, name only), to record with sources in docs/people-tables.md:
- Philip of Jesus beatified 1627 (en.wikipedia.org/wiki/Philip_of_Jesus; newadvent.org/cathen/12006b.htm) -> EM
- Rose of Lima beatified 1668 (britannica.com/print/article/509805) -> EM
- Francis Solano beatified 1675 (catholic.com/encyclopedia/francis-solanus-saint; one source) -> EM
- Toribio de Mogrovejo beatified 1679 (en.wikipedia-on-ipfs.org/wiki/Turibius_of_Mogrovejo) -> EM
- Martin de Porres beatified 1837 (en.wikipedia.org/wiki/Martin_de_Porres) -> ST
- Juan Macias beatified 1837 (es.catholic.net/imprimir.php?id=31925) -> ST
- Josaphat beatified 1643 (catholic.com/encyclopedia/josaphat-kuncevyc-saint) -> EM
- Nuno: immemorial cult, recognised 1918 (vatican.va/news_services/liturgy/saints/2009/ns_lit_doc_20090426_nuno_en.html) -> MD
- Joan of Arc beatified 1909 (vaticanstate.va saint-of-the-day) -> ST under the 1914 boundary
- Lidwina: local cult soon after death 1433 (en.wikipedia.org/wiki/Lidwina; newadvent.org/cathen/09233a.htm) -> MD
- Francis Xavier beatified 1619 (en.wikipedia.org/wiki/Francis_Xavier) -> EM
- Ildefonsus: patron of Merida (Yucatan) cathedral, built 1561-1598 (gcatholic.org/churches/northamerica/2714) -> Maya regional
- Hippolytus: patron of colonial Mexico City (mexicocity.cdmx.gob.mx/venues/san-hipolito-church) -> Aztec regional
- Nine Saints: arrived c.450-500, deaths 6th century, Pantelewon 522 (ebsco.com/research-starters/religion-and-philosophy/era-nine-saints; en.wikipedia.org/wiki/Abba_Pantelewon) -> BOUNDARY CASE, asked owner
## Still to apply to saint-drafts.py
- Narrow universal = apostles, Mary, John the Baptist, archangels; move all others to local.
- Retag by beatification/local cult (list above; Albert, Rita, Jadwiga, Seraphim to be set).
- Colonial base (local): Sebastian, Lawrence, Louis, Anthony of Padua, Francis, Dominic, Augustine, Bernardino, Joseph, Anne, Catherine, Barbara, Nicholas, Martin, Christopher, Jerome, Clare, Lucy, Monica, Isidore the Farmer(EM), Teresa(EM), Ignatius(EM), Francis Xavier(EM). Universal: Mary, John, Michael, Gabriel, Peter, Paul, James, Andrew, Matthew, Bartholomew, Thomas, Philip. Regional: Aztec Hippolytus, Philip of Jesus(EM), Juan Diego(MO); Maya Ildefonsus, Peter of Betancur(MO, unchecked); Andean Rose(EM), Francis Solano(EM), Toribio(EM), Martin de Porres(ST), Juan Macias(ST).
- Stages 2 and 3 not started. Repo clean at c16ed60.

## After decisions 4 (newest): STAGE 1 DONE
- Eras are set in src/data/lens.json "eras" (EM c.1500-1750, ST c.1750-1914). My 1800 assumption was wrong.
- saint-drafts.py now applies decisions 3 and 4 (backup: saint-drafts.before-decisions-3.py). Run it: no list short in any Christian era; no duplicates.
- More checks: Dmitry of Rostov glorified 1757 (oca.org/saints/lives/.../saint-demetrius-dimitri-metropolitan-of-rostov) -> ST. Catherine: not mentioned before 9th c. (britannica.com/biography/Saint-Catherine-of-Alexandria), earliest cult evidence 8th c. -> MD. Barbara: legend/cult from 7th c. (newadvent.org/cathen/02284d.htm) -> MD.
- Byzantine AN now rests on saints whose early cult I am confident of but have NOT each looked up (Ignatius, Thekla, Menas, Sergius, Bacchus, Mamas, Phocas, Babylas, Anthony, and the older ones). Check these before writing them into the repo. George, Cosmas, Damian, Theodore too.
- Flagged, not counted: Ethiopian Abreha, Atsbeha, George; German Albert (era); Italian Rita (era); Maya Peter of Betancur.
- Norman & British "John" and French "Jean" are counted universal only if meant as apostle/Baptist: resolve before writing.
## Next: STAGE 2 (all four sections' code), STAGE 3 (one diff, trace, one re-record, sync). Not started. Repo clean at c16ed60.

## Stage 1 verification (done)
Ancient Byzantine, one search per name (name only). VERIFIED early cult before c.500 (22): Basil (encyclopedia.com/religion/.../basil-st), Demetrius (en.wikipedia.org/wiki/Hagios_Demetrios), Spyridon (ibcc.dighum.kcl.ac.uk/entries/b0104.html), Helena (worldhistory.org/Helena_of_Constantinople), Chrysostom (oca.org/saints/id/lives/100327), Cosmas, Damian (britannica.com/biography/Saint-Cosmas), Euphemia (portal.sds.ox.ac.uk E07876), Symeon Stylites (portal.sds.ox.ac.uk E05721), Euthymius (portal.sds.ox.ac.uk E06470), Polycarp (portal.sds.ox.ac.uk E00087), George (portal.sds.ox.ac.uk E07916; late 5th c.), Theodore (portal.sds.ox.ac.uk E01747), Ignatius (portal.sds.ox.ac.uk E02261), Thekla (chs.harvard.edu/chapter/introduction-38), Menas (en.wikipedia.com/wiki/Abu_Mena), Sergius, Bacchus (portal.sds.ox.ac.uk E02791; from c.425), Mamas (portal.sds.ox.ac.uk E00719), Phocas (portal.sds.ox.ac.uk E01961), Babylas (portal.sds.ox.ac.uk E00095), Anthony (portal.sds.ox.ac.uk E00631).
Not verified for AN (counted from MD): Gregory, Athanasius.
John/Jean: the tables give a bare name; not counted universal, flagged (Norman & British John, French Jean, Spanish John).
Still not individually looked up: new colonial-base and regional names other than those listed above; draft additions to the European, Egyptian and Ethiopian lists (they are not ancient).
