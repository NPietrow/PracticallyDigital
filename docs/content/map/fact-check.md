# Fact-check: the home page map research

Date: 19 December 2026. Checked by a fresh subagent that did not do the research.

Note checked: `docs/content/map/research.md` (L1 to L26, B1 to B29, "Context and cautions", spot checks of "Left out and why", and the "Proposed home subset").

How: I opened every cited URL again. Each PDF was downloaded and its full text extracted (Made Smarter integration guide, AI toolkit and legacy guide; AMRC digital twin and legacy papers; NIST IR 8356, SP 800-145 and SP 800-82r3; Made Smarter Review 2017; IIC edge paper; Invest NI guide; Li et al. author copy; Ipsos evaluation; National Academies slides; DSIT Technology Adoption Review). HTML pages were downloaded and searched as text. The two Made Smarter case studies were read through WebFetch, which summarises, so their wording is checked only at the level of paraphrase. Every quotation was matched against the extracted source text.

One source could not be opened: the IET *Digital Twins Policy Position Paper* sits behind Imperva/Incapsula bot protection (curl returned 403, WebFetch hit a redirect loop). Every IET citation is marked COULD NOT OPEN. No row depends on the IET alone.

## Summary

Each source in each row was checked separately: 150 source checks across the 55 rows.

| Verdict | Link rows (73 checks) | Benefit rows (77 checks) | Total |
|---|---|---|---|
| SUPPORTED | 64 | 67 | 131 |
| PARTLY | 6 | 8 | 14 |
| NOT SUPPORTED | 0 | 0 | 0 |
| COULD NOT OPEN | 3 | 2 | 5 (all IET) |

At row level, all 55 rows have at least one source that says the claim directly, and every row still meets its stated strength after the IET is set aside, with three exceptions where "strong" is generous (B3, B14, B15). All 17 quotations are word for word and none runs past one sentence. Every map label is plain, has no figures, and fits two lines of 14 characters.

**Flags that need action, most important first (home subset rows first):**

1. **B14 "Fewer defects" (home).** Only the MTC section of the AI toolkit says AI "improves product quality". Hütten et al. say manual inspection is error-prone and tiring, which supports *catching* defects, not making fewer of them. Make UK shows use only. The row holds as strong only if you add a second source that names the outcome: Liu et al. (quality-assured data helps "reduce the number of products rework and improve the one-time pass rate") or the Ipsos evaluation (51% of surveyed participants self-reported fewer product defects, all technologies). The other option is to relabel it "Catch defects" or "Fewer defects missed".
2. **B5 "Fewer stoppages" and the highlight path (home).** The paraphrase "fewer unscheduled shutdowns" for Pech et al. is wrong. That line is a one-study table entry about avoiding shutdowns to inspect a faulty online sensor. Pech supports only the aim to "reduce the number of major failures", and it cites another paper for that. Change the wording. B5 stays strong on the toolkit and Fernandes et al.
3. **Highlight path wording (home).** The note says the IoT-specific support for B5 is the Made Smarter Review and Pech et al. The Review's equipment-health passage supports it directly, but it dates from 2017 and frames it as a general benefit of industrial digital technologies. Pech gives an aim, not an outcome. The path still stands, because L20 is strong and B5 is strong. Just don't describe the IoT-to-stoppages evidence as more than "monitoring lets faults be predicted and fixed before they hit production".
4. **B10 "Live view of operations" (home).** "NIST treats [live state] as the defining feature" overstates it. NIST says there is no agreed definition and lists four ways twins interact with real objects, one of which is real-time monitoring. Its claim is narrower: real-time monitoring is what advances twins beyond simulation. Reword. The row stays strong on Made Smarter and AMRC.
5. **L16 and the home subset "Why" column.** These rely on "AMRC, NIST and the IET". The IET could not be opened, so cite AMRC and NIST (GO-Science adds a forecast). Strong still holds. Note too that GO-Science's "largest application by 2026" forecast comes from a March 2021 report, and 2026 has now arrived.
6. **Shared author (Context and cautions; L9).** Chris Dungey wrote the GOV.UK AI adoption plan ("A report by Chris Dungey") but only the *foreword* of the Made Smarter toolkit. The toolkit has no named author, and its conclusion is signed by Kevin Smith (Made Smarter North West). Say "the adoption plan's author wrote the toolkit's foreword". Treating the two as one voice is still the right call.
7. **"Skills" bullet in Context and cautions.** "Skills and expertise are the leading barrier to AI in DSIT's research, ONS data and both Make UK reports" is not right. DSIT's top barrier is "lack of identified need" (71%), with skills second (60%). The ONS 2023 to 2026 article calls expertise "one of the most cited" barriers, and the ONS 2025 article, cited in the very next bullet, puts use cases first (39%), then cost (21%), then skills (16%). Only Make UK 2026 makes skills the main barrier. The Future Factories page talks about a knowledge gap, not a skills barrier. Change "the leading barrier" to "a leading barrier", or say skills top only Make UK's list.
8. **B15 "Consistent quality".** Hütten et al. imply consistency through fatigue but never contrast "consistent automated inspection" with manual checks. With the toolkit as the only direct voice, B15 should be moderate.
9. **B3 "Clearer decisions".** One direct source (the Data Quality Framework, public sector) plus a built-environment abstract saying information management "will enable better decisions". Strong is generous; moderate is fairer.
10. **L18 GO-Science.** The RTA lists cost reduction for twins in general. Its "reports from industry" line is about efficiency gains, not cost. Ba et al. cover mixed sectors (buildings, manufacturing, energy, transport). The note's "mostly from buildings" isn't stated, although the headline savings figure comes from buildings. Reword both. The row stays moderate.
11. **Vendor and sector labels not stated.** *Future Factories Powered by AI* was published with Autodesk, a software vendor, and the note doesn't say so (L11, B18). NDTP's examples are water, energy, transport and health, not factories (L19, B23). 68% of Hütten et al.'s papers are maintenance use cases (L10, B14, B15). The Data Quality Framework, National Data Strategy and cloud guide are public-sector documents, which L1 says but B1, B3, L25, L26, B21 and B29 don't. All low priority. Add a word each.
12. **Smaller Context fixes.** The NCSC news item reports more OT targeting, but gateways and edge devices appear in its *advice*, not as observed targets, so drop "unpatched". Make UK's cyber page gives "production downtime and increased operational costs" jointly as the commonest impacts, and the 30% covers any incident in the past year. The AMRC paper says the use case comes first "regardless of whether digital twins may or may not be the right solution". It doesn't use "for its own sake", so paraphrase closer. In "Left out", NIST SP 800-82r3 also lists "Improving OT system efficiency" among the benefits of OT security, which softens "none says it creates new value".

## Rows

S = SUPPORTED, P = PARTLY, N = NOT SUPPORTED, C = COULD NOT OPEN. "Strength" notes appear only where the rating needs comment.

| Row | Source | Verdict | Note |
|---|---|---|---|
| L1 | Made Smarter integration guide | S | Data "in separate silos, such as spreadsheets, machines or individual systems"; re-keying and week/month-end reconciliations as warning signs |
| L1 | National Data Strategy | S | Defines data foundations as fit-for-purpose, standardised data; aims for data "not fragmented, siloed or duplicated" (public sector) |
| L1 | Data Quality Framework | S | Poor or unknown quality "undermines trust"; six DAMA dimensions. Strong fair |
| L2 | Made Smarter integration guide | S | "what job is at what stage?", "production black hole", "not just at month-end" all verbatim |
| L2 | Gemini Principles (record) | P | Abstract says only that information management "will enable better decisions"; built environment. Moderate fair |
| L3 | Made Smarter integration guide | S | Linking quality checks, batch data and records improves traceability, finds root causes faster, cuts rework or returns |
| L3 | Liu et al. 2021 | S | Quality-assured data identifies root causes of quality failures and reduces rework. Strong fair |
| L4 | Made Smarter integration guide | S | "from reactive fixes to planned interventions" |
| L4 | Liu et al. 2021 | S | High-quality data used to predict failures; inaccurate maintenance data distorts analysis |
| L5 | Made Smarter integration guide | S | Cost per unit and margins; capturing data uncovers material waste. No energy |
| L5 | Gemini Principles (record) | P | "financial savings" from information management, generic and built environment; note says so |
| L6 | Li et al. 2025 | S | "data issues remain a significant bottleneck"; IoT, ERP and supply chain data inconsistent "in formats and timestamps" |
| L6 | National Data Strategy | S | Unfit source data for AI "leads to poor or inaccurate results". Strong fair |
| L7 | Made Smarter integration guide | S | "Information relying on individuals, creating key person dependency" |
| L8 | Made Smarter integration guide | S | "Reduce manual errors, improve traceability, and strengthen compliance and audit readiness" |
| L9 | Made Smarter AI toolkit | S | Predictive AI spots equipment "likely to fail before downtime occurs"; MTC section says it "reduces downtime" |
| L9 | Fernandes et al. 2022 | S | Prevention of failures, equipment availability; most studies are not real industrial settings (44 of 4,549 records) |
| L9 | AI Adoption Plan | S | "predict equipment failures". Its author wrote the toolkit's foreword, so not independent (see flag 6). Strong fair |
| L10 | Made Smarter AI toolkit (MTC) | S | Vision AI automates defect detection, "more accurate and consistent inspection"; "early signs of quality drift" |
| L10 | Hütten et al. 2024 | S | Manual visual inspection "error-prone and expensive"; fatigue lowers accuracy. 68% of papers are maintenance use cases |
| L10 | AI Adoption Plan | S | "improve quality control" |
| L10 | Make UK, AI and skills | S | Landing page: "improved quality inspection processes"; only 6% use AI in quality control (use, not outcome). Strong fair |
| L11 | Made Smarter AI toolkit | S | "optimise energy and resource use" (forward-looking) |
| L11 | AI Adoption Plan | S | "cut energy use" |
| L11 | Make UK, Future Factories | S | AI used "for managing energy use and reducing waste" (use). Published with Autodesk, a vendor, not flagged in note |
| L11 | DSIT AI Adoption Research | P | Lists cost reductions as a self-reported impact; the text gives a figure only for information and communication (43%) |
| L12 | Made Smarter AI toolkit | S | "Sensing" AI: unusual behaviour, vibration or temperature trends, alerts outside expected limits |
| L13 | Made Smarter AI toolkit | S | Forecasting demand, planning capacity, orders at risk of delay |
| L13 | Make UK, AI and skills | S | "AI-assisted scheduling" |
| L14 | Made Smarter AI toolkit | S | IT AI typical value: "Faster decisions, reduced admin" |
| L14 | DSIT AI Adoption Research | S | 85% of AI users use NLP and text generation; 75% report improved workforce productivity (self-reported, all sectors) |
| L14 | Make UK, AI and skills | S | "AI is mainly used in back-office functions" (83% in HR, finance and admin) |
| L15 | AI Adoption Plan | S | "Industrial AI can make work safer" |
| L15 | Fernandes et al. 2022 | S | Predictive maintenance "helps reduce workplace accidents and their severity" |
| L16 | AMRC digital twin paper | S | Supervisory twin displays "the live state"; dashboard "brings value immediately" |
| L16 | NIST IR 8356 | S | Twins advance on simulation because they allow real-time monitoring; monitoring "fundamentally different from simulation" |
| L16 | IET position paper | C | Bot protection (403, redirect loop) |
| L16 | GO-Science RTA | S | Monitoring "expected to be the largest application" in the UK by 2026: a 2021 forecast. Strong holds on AMRC and NIST |
| L17 | AMRC digital twin paper | S | Frazer-Nash: live data sets per-unit maintenance schedules; ROI "to be realised in two years" (projection) |
| L17 | GO-Science RTA | S | "This can enable predictive maintenance" |
| L17 | IET position paper | C | Bot protection |
| L17 | Kunzer et al. (arXiv) | S | Abstract: promise for maintenance "expected to materialize", so expected, not shown, as the note says. Moderate fair |
| L18 | AMRC digital twin paper | S | Daily report of systems "drawing idle power to save money"; energy twin "only requires power utilisation" |
| L18 | Ba et al. 2025 | P | Monitoring and virtual testing supported; sectors are mixed, not "mostly buildings", though the up-to-30% figure is from buildings |
| L18 | GO-Science RTA | P | "reduce costs" is general; "reports from industry" concern efficiency, not cost |
| L19 | NDTP page | S | "test decisions before we make them and understand how different actions might affect the real world"; examples are not factories |
| L19 | NIST IR 8356 | S | Study the object "prior to building", control it through the model "to prevent undesirable outcomes" |
| L19 | IET position paper | C | Bot protection. Strong holds on NDTP and NIST |
| L20 | Made Smarter Review 2017 | S | "Issues can thus be predicted and fixed before they impact production"; figures borrowed |
| L20 | Pech et al. 2021 | S | Condition-based decisions from gathered data; PdM aims to "reduce the number of major failures" (cites another paper) |
| L20 | Kubiak et al. 2022 | S | Real-time monitoring and quality control are two of 12 application groups (not ranked as "main") |
| L20 | IIC edge paper | S | Edge data used "to prevent unplanned downtime"; authors from Huawei, Cisco and SAP, as noted |
| L20 | ELE case study | S | Sensors on six machines, baseline, warning light; outcomes are forecasts. Strong fair |
| L21 | Made Smarter legacy guide | S | Manual tallies; spindle speed, temperature and power use "will remain unseen"; sensors, retrofit kits, edge gateways |
| L21 | AMRC legacy paper | S | 1956 lathe and 1980s mill on a dashboard; power-based measure "not true OEE" |
| L21 | Duo UK case study | S | Manual collection caused accuracy issues and delays; FourJaw named as supplier |
| L21 | NCSC connectivity intro | S | Benefits "real-time analytics remote monitoring", alongside risk. Strong fair |
| L22 | Carbon Trust DTEM | S | Sub-metering similar lines compares kWh per unit or per shift; finds waste, verifies savings |
| L22 | Invest NI guide | S | "If you do not meter, then you do not measure"; product costing, budgeting, deteriorating plant; c. 2015 |
| L22 | Duo UK case study | S | Older machine used about twice the power on the same product (trial) |
| L22 | AMRC legacy paper | S | Current transformer plus tariff gives instantaneous and running cost. Strong fair |
| L23 | OPC Foundation | S | "The Industrial Interoperability Standard"; information modelling "turns data into information" (the foundation's own page) |
| L23 | Made Smarter Review 2017 | S | Interoperability among top three IoT barriers, quoting a WEF 2015 survey |
| L23 | ELE case study | S | Root-cause analysis relied on people's accounts, called unreliable |
| L23 | Duo UK case study | S | Manual data had accuracy issues |
| L24 | AMRC legacy paper | S | High vibration may show worn tool or wrong speed/feed affecting quality; low-cost kit sampled too slowly |
| L24 | Pech et al. 2021 | P | One line: "Smart sensors and testers monitor the quality of the final products" |
| L24 | Kubiak et al. 2022 | S | "Group 4: quality control supported by technologies" |
| L25 | Cloud guide | S | "your bills will change according to your usage"; manage spending; lock-in risk (public sector) |
| L25 | NIST SP 800-145 | S | Rapid elasticity and measured service in the definition |
| L25 | NCSC cloud security benefits | S | Should "behave as if there is no hard limit on capacity" |
| L26 | NCSC cloud security benefits | S | Central logging, fast patching, consistent access control, resilience; "won't be fully realised" with lift and shift |
| L26 | Cloud guide | S | Providers "use economies of scale to provide a level of security that would be economically or operationally infeasible for many organisations" |
| B1 | Data Quality Framework | S | Quote verbatim; "Fit for purpose data depends on effective data management and governance practices" |
| B1 | National Data Strategy | S | Data foundations definition |
| B1 | NIST SP 800-82r3 | S | Unauthorised changes to "alarm thresholds"; "Inaccurate information sent to system operators"; OT prioritises integrity and availability. Strong fair |
| B2 | Made Smarter integration guide | S | Re-keying, silos in spreadsheets, manual reconciliations |
| B3 | Data Quality Framework | S | "impedes effective decision-making" |
| B3 | Gemini Principles (record) | P | Generic, built environment, abstract only. Strength: strong is generous, moderate is fairer |
| B4 | OPC Foundation | P | Structured information and interoperability; doesn't claim to break silos (note says so) |
| B4 | Made Smarter Review 2017 | S | Interoperability as a barrier to fix. Moderate fair |
| B5 | Made Smarter AI toolkit | S | "Predictive insights can reduce unplanned downtime" |
| B5 | Fernandes et al. 2022 | S | Prevention of catastrophic failures, equipment availability |
| B5 | Made Smarter Review 2017 | S | Predicted "before they impact production"; "reduced machine downtime" listed as a general benefit of digital technologies |
| B5 | Pech et al. 2021 | P | Supports the PdM aim to reduce major failures; "unscheduled shutdowns" line is about faulty sensors in one study (flag 2). Strong fair |
| B6 | Made Smarter integration guide | S | "from reactive fixes to planned interventions" |
| B6 | Made Smarter AI toolkit | S | ELE: "from reactive maintenance towards earlier intervention" |
| B6 | Fernandes et al. 2022 | S | Reviewed study derives health indexes and schedules maintenance with production |
| B6 | Pech et al. 2021 | S | Maintenance "only when needed"; condition-based decisions. Strong fair (two Made Smarter sources count as one) |
| B7 | Made Smarter AI toolkit | S | Notifies teams "before faults develop into lost production" |
| B7 | ELE case study | S | Warning light on deviation from baseline; forecasts only |
| B7 | AMRC digital twin paper | S | Warnings "often targeted first" |
| B7 | IIC edge paper | S | Pump shuts down on over-temperature; vendor authors |
| B8 | Made Smarter Review 2017 | P | "Reduced maintenance costs" in a general list of digital technology benefits, not specific to condition monitoring |
| B8 | Pech et al. 2021 | S | PdM "aims to minimise maintenance costs". Moderate fair |
| B9 | Made Smarter AI toolkit | S | "extend asset life" (forward-looking) |
| B10 | Made Smarter legacy guide | S | Sensors replace manual tallies and boards |
| B10 | AMRC legacy paper | S | Dashboard on legacy machines |
| B10 | AMRC digital twin paper | S | Supervisory twin shows the live state |
| B10 | NIST IR 8356 | P | Real-time monitoring advances twins beyond simulation, but NIST says there is no agreed definition (flag 4) |
| B10 | Made Smarter integration guide | S | "job status updates automatically from the shop floor". Strong fair |
| B11 | Duo UK case study | S | Manual collection inaccurate and slow |
| B11 | Made Smarter legacy guide | S | Sheets and boards leave you "open to the human error" |
| B11 | Made Smarter integration guide | S | "Reduce manual errors". One programme, moderate right |
| B12 | Made Smarter legacy guide | S | Smart sensors, retrofit kits, edge gateways for legacy machines |
| B12 | AMRC legacy paper | S | 1956 lathe and 1980s mill connected for a few hundred pounds |
| B12 | IfM Shoestring page | P | Low-cost, off-the-shelf tech for SMEs; doesn't speak to old machines specifically. Strong holds on the first two |
| B13 | Made Smarter AI toolkit | S | "highlight issues before they escalate" |
| B13 | IET position paper | C | Bot protection |
| B13 | AMRC digital twin paper | S | Warnings among the first outputs. Moderate fair |
| B14 | Made Smarter AI toolkit (MTC) | S | Vision AI "improves product quality and reduces the risk of human error" |
| B14 | Hütten et al. 2024 | P | Supports catching defects (manual inspection error-prone, fatigue), not fewer defects made (flag 1) |
| B14 | Make UK, AI and skills | S | Quality inspection named as a use (use only). Strength: borderline, add Liu or Ipsos |
| B15 | Made Smarter AI toolkit | S | "Vision-based inspection can improve quality consistency" |
| B15 | Hütten et al. 2024 | P | Consistency only implied through fatigue. Strength: moderate fairer |
| B16 | Made Smarter integration guide | S | "identify root causes faster" |
| B16 | Liu et al. 2021 | S | Quality-assured data identifies root causes of product quality failures. Strong fair |
| B17 | Made Smarter integration guide | S | "reduce rework or returns" |
| B17 | Liu et al. 2021 | S | "help reduce the number of products rework", which is direct, not indirect as the note says |
| B18 | Made Smarter AI toolkit | S | OT AI typical value includes "lower waste" |
| B18 | Pech et al. 2021 | S | PdM aims to "implement zero-waste production" |
| B18 | Made Smarter integration guide | S | "uncover material waste" |
| B18 | Make UK, Future Factories | S | AI used for reducing waste (use); Autodesk co-published |
| B19 | Invest NI guide | S | Energy consumption reduction as the obvious benefit |
| B19 | Carbon Trust DTEM | S | Identify waste, verify savings |
| B19 | AMRC digital twin paper | S | Idle-power reporting "to save money" |
| B19 | Made Smarter AI toolkit | S | "optimise energy and resource use" (forward-looking). Strong fair |
| B20 | Made Smarter integration guide | S | Cost per unit and profit margins |
| B20 | Carbon Trust DTEM | S | kWh per unit and per shift |
| B20 | Invest NI guide | S | Improved product costing and budgeting |
| B20 | AMRC legacy paper | S | Running cost from current and tariff |
| B21 | Cloud guide | S | Bills change with usage; manage spending; lock-in |
| B21 | NIST SP 800-145 | S | Measured service |
| B22 | Li et al. 2025 | S | "data serves as the foundation upon which AI algorithms operate"; bottleneck |
| B22 | National Data Strategy | S | Unfit data gives "poor or inaccurate results" |
| B22 | Made Smarter AI toolkit | S | Quote verbatim (about OT AI) |
| B23 | NDTP page | S | Test decisions before making them |
| B23 | NIST IR 8356 | S | Study via model before building |
| B23 | IET position paper | C | Bot protection. Strong holds on NDTP and NIST |
| B24 | Made Smarter integration guide | S | Key person dependency |
| B25 | Made Smarter integration guide | S | Compliance and audit readiness (AMRC legacy aside also checked: primes request traceability data) |
| B26 | Made Smarter AI toolkit | S | Forecasting demand, planning capacity |
| B26 | Make UK, AI and skills | S | AI-assisted scheduling |
| B27 | Made Smarter AI toolkit | S | "reduced admin" |
| B27 | DSIT AI Adoption Research | S | Administration among the commonest areas (72%); productivity gains attributed to removing administrative tasks |
| B27 | Make UK, AI and skills | S | 83% use AI in HR, finance and admin |
| B28 | AI Adoption Plan | S | "make work safer" |
| B28 | Fernandes et al. 2022 | S | Fewer workplace accidents |
| B29 | NCSC cloud security benefits | S | Logging, patching, access control, resilience; lift-and-shift caveat |
| B29 | Cloud guide | S | Security at economies of scale |

## Quotes

All 17 quotations were matched against the extracted source text.

| # | Quote (where used) | Source | Verdict |
|---|---|---|---|
| 1 | "what job is at what stage?" (L2) | Made Smarter integration guide | Verbatim |
| 2 | "production black hole" (L2) | Made Smarter integration guide | Verbatim |
| 3 | "not just at month-end" (L2, B10) | Made Smarter integration guide | Verbatim |
| 4 | "is likely to fail before downtime occurs" (L9) | Made Smarter AI toolkit | Verbatim |
| 5 | "remain unseen" (L21) | Made Smarter legacy guide | Verbatim ("will remain unseen") |
| 6 | "won't be fully realised" (L26, B29) | NCSC | Verbatim |
| 7 | "weakens evidence, undermines trust, and ultimately leads to poor outcomes" (B1) | Data Quality Framework | Verbatim, part of one sentence |
| 8 | "impedes effective decision-making" (B3) | Data Quality Framework | Verbatim |
| 9 | "from reactive fixes to planned interventions" (B6) | Made Smarter integration guide | Verbatim |
| 10 | "extend asset life" (B9) | Made Smarter AI toolkit | Verbatim |
| 11 | "highlight issues before they escalate" (B13) | Made Smarter AI toolkit | Verbatim |
| 12 | "improve quality consistency" (B15) | Made Smarter AI toolkit | Verbatim |
| 13 | "usually requires stronger data, tighter integration and a higher level of validation before it can scale" (B22, Context) | Made Smarter AI toolkit | Verbatim. The source sentence is about OT AI, which the note glosses as "AI in production" (fair) |
| 14 | "implausibly large" (Context) | Ipsos evaluation | Verbatim |
| 15 | "The publicity around digital twins currently outweighs the evidence base of success." (Context) | National Academies briefing slides | Verbatim, one sentence |
| 16 | "significant changes in culture" (Context) | Cloud guide | Verbatim |
| 17 | "too many promising AI projects remain trapped in pilot phases" (Context) | AI Adoption Plan | Verbatim |

## Context and cautions

| Claim | Verdict | Note |
|---|---|---|
| Ipsos found no statistically significant effect on turnover, employment or exports in its robust comparison | SUPPORTED | "no statistically significant effect on turnover, employment or the level of exports". One summary passage also lists productivity among the non-significant results |
| Productivity effects appeared only from year three, highly uncertain, "implausibly large" | SUPPORTED | Positive GVA and GVA-per-worker effects "emerging in the third-year post participation"; "subject to considerable uncertainty"; implied 40 to 50% input-cost cut |
| About 45% took forward digitisation or data-capture projects; quality, output and defects the top reported drivers | SUPPORTED | 45% digitisation and data capture (47% automation); improved quality 61%, higher output 59%, fewer defects 51%; self-reported, all technologies |
| Report title, Ipsos UK for DBT, June 2025 | SUPPORTED | Cover: "Final Impact Evaluation June 2025", Ipsos UK and George Barrett |
| National Academies publicity line | SUPPORTED | Verbatim on the "What has been realized" slide. The slides sit on an NIH wiki, not on the Academies' own site |
| AMRC calls "digital twin" a buzzword | SUPPORTED | "often seen as a buzzword that more frequently creates confusion" |
| IET blames vendors for confusion | COULD NOT OPEN | Bot protection |
| GO-Science: early-stage, gains reported by industry | SUPPORTED | "While at an early stage of development, there are reports from industry that digital twins have led to efficiency improvements" |
| Toolkit and adoption plan "share an author, Chris Dungey" | PARTLY | Dungey wrote the plan and the toolkit's foreword. The toolkit has no named author; its conclusion is by Kevin Smith. One-voice treatment still right |
| Every row citing both has an independent source; L12 and B9 rest on the toolkit alone | SUPPORTED | Checked: L9, L10, L11 have independent sources (L11's DSIT support is only partial) |
| Data bullet (toolkit, adoption plan, Fernandes, Hütten, NIST, Review) | SUPPORTED | NIST: "stovepipe proprietary systems ... requires significant work". The Review's interoperability barrier comes from a WEF 2015 survey |
| Skills are "the leading barrier" in DSIT, ONS and both Make UK reports | PARTLY | Top only in Make UK 2026. DSIT ranks lack of identified need first; ONS says "one of the most cited", or third in 2023 (flag 7) |
| Twins need multidisciplinary skills; cloud needs culture change | SUPPORTED | GO-Science; cloud guide |
| ONS 2025: use cases top barrier; association, not cause | SUPPORTED | 39% use cases, 21% cost, 16% skills; "an association rather than a causal relationship" |
| Gemini: every twin must have a clear purpose | SUPPORTED | CDBB page: "all digital twins must have clear purpose" |
| AMRC warns against building a twin for its own sake | PARTLY | Says the use case comes first "regardless of whether digital twins may or may not be the right solution"; the phrase "for its own sake" isn't there |
| Integration guide warns against dashboards with no plan | SUPPORTED | "Creating dashboards with no plan for acting on the insights" |
| Pilot-trap quote; 44 of 4,549; Make UK 2%; DSIT 77% no revenue change | SUPPORTED | All match |
| NCSC: connecting OT widens attack surface, physical harm | SUPPORTED | Connectivity introduction |
| NCSC news item, 27 August 2026: more OT targeting, "including unpatched gateways and edge devices" | PARTLY | Increased OT targeting is reported; gateways and edge devices appear in the advice, not as observed targets |
| Make UK cyber: downtime commonest impact; about 30% hit | PARTLY | "Production downtime and increased operational costs" are jointly commonest; 30% had any cyber incident, directly or through suppliers |
| NIST IR 8356: attacker changes what an operator sees | SUPPORTED | "manipulate the reality presented to a human operator" |
| Coverage mostly factories and SMEs | SUPPORTED | Fair reading of the sources opened |
| Case-study outcomes are forecasts | SUPPORTED | ELE expected gains; Duo wider benefits potential; Frazer-Nash ROI "to be realised" |
| Figures not to reuse | SUPPORTED where opened | Review figures attributed to others (and the OEE 85% claim to "our research"); Fernandes cites Sullivan et al.; Hütten cites Drury and Fox; Gemini 30%. IET items could not be checked |

Spot checks of "Left out and why": NIST SP 800-82r3's benefit list matches, but it also includes "Improving OT system efficiency" (flag 12). NCSC Principle 1 asks for "a formal business case" and says connectivity "should not compromise the safety, reliability, or availability of OT systems". The NCSC worked example shares OT data for "early fault detection and proactive maintenance". IIC: the edge "is a logical layer" on a continuum. All consistent.

## Home subset

| Item | Row(s) | Stands? | Note |
|---|---|---|---|
| Industrial IoT → Unplanned downtime | L20 | Yes | Strong: Review, Pech, Kubiak, IIC (vendor), ELE (forecast) |
| Industrial IoT → No visibility | L21 | Yes | Strong: Made Smarter legacy guide, AMRC, Duo, NCSC |
| Industrial IoT → Energy and cost | L22 | Yes | Strong: Carbon Trust and Invest NI, independent of vendors |
| AI and analytics → Unplanned downtime | L9 | Yes | Strong on toolkit and Fernandes; the plan isn't independent |
| AI and analytics → Quality and scrap | L10 | Yes | Strong on toolkit (MTC) and Hütten |
| Digital twins → No visibility | L16 | Yes | Strong on AMRC and NIST; drop the IET from the "Why" text (flag 5) |
| Data foundations → Quality and scrap | L3 | Yes | Strong on integration guide and Liu |
| Fewer stoppages | B5 | Yes | Fix the Pech wording (flag 2) |
| Planned maintenance | B6 | Yes | Strong |
| Live view of operations | B10 | Yes | Reword the NIST clause (flag 4) |
| Fewer defects | B14 | Yes, with a fix | Add Liu (first-pass yield, rework) or Ipsos (self-reported fewer defects) as a second outcome source, or relabel (flag 1) |
| Find root causes | B16 | Yes | Strong |
| Lower energy use | B19 | Yes | Strong |

**Highlight path (Industrial IoT → Unplanned downtime → Fewer stoppages):** stands. L20 and B5 are both strong. The IoT-specific support for "fewer stoppages" is the 2017 Review's equipment-health passage plus Pech et al.'s stated aim. Keep any on-page wording to "faults can be predicted and fixed before they hit production" and don't attach figures (flag 3). The note calls the technology "Industrial IoT" on the home map but "IoT and connectivity (incl. edge)" in the rows; the slug `iot-and-connectivity` is consistent.

**Labels:** all 29 benefit labels (and the alternative "Safer what-if testing") have no figures, are plain, and wrap to two lines or fewer at 14 characters. The three home technology names are 16 characters or fewer.

## How the flags were resolved (19 December 2026)

1. B14: relabelled "Catch more defects" (home subset updated); the sources support detection, not fewer defects made.
2. B5: Pech et al. now cited for their stated aim, reducing major failures; "fewer unscheduled shutdowns" removed.
3. Highlight path: stands. Task 8 keeps any wording about it figure-free.
4. B10: NIST wording corrected (no agreed definition; real-time monitoring takes a twin beyond simulation).
5. L16: the row no longer rests on the IET; GO-Science's figure marked as a 2021 forecast. Home subset text updated.
6. Shared author: reworded (Chris Dungey wrote the plan and the toolkit's foreword); still counted as one voice.
7. Skills: "a leading barrier", with DSIT's and Make UK's rankings stated.
8. B15: moderate.
9. B3: moderate.
10. L18: reworded (mixed sectors; GO-Science's cost point is general).
11. Labels added: Autodesk co-publication (L11, B18), NDTP's infrastructure examples (L19, B23), Hütten et al.'s maintenance share and the three public-sector documents (in "How to read this").
12. Context: "unpatched" dropped, Make UK's joint commonest impact, AMRC paraphrased from its own wording, NIST's efficiency line added to the OT security entry.

No row was dropped. Link check after the fixes: 206 links, 0 broken.
