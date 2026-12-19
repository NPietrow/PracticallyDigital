// The map of technologies, the problems they tackle and what you gain, drawn
// on the home page by src/components/HomeMap.astro.
//
// Every link and benefit comes from the approved research note,
// docs/content/map/research.md (approved by Nikita, 19 December 2026), and
// the comment beside each names its row there. tests/unit/tech-map.test.ts
// fails if a source here isn't in that note, and the build stops if
// validateMap (src/lib/tech-map.ts) finds a problem, naming it.
//
// To change the map: research and fact-check the new row first (see the
// note's "How to read this"), then add it here.
//
// Only strong rows are here, because every link between a home technology and
// a home problem is drawn. The note's moderate rows and runners-up (Cloud,
// "Untested changes") stay in the note until a fuller map needs them.

import type { Source, TechMap } from '../lib/tech-map.ts';

const S = {
  integrationGuide: {
    title: 'Technical Guide: Data & System Integration for manufacturers',
    publisher: 'Made Smarter',
    url: 'https://www.madesmarter.uk/media/yjajvc0y/made-smarter-data-system-integration-tech-guide.pdf',
  },
  liu: {
    title: 'Data Quality Affecting Big Data Analytics in Smart Factories',
    publisher: 'Liu et al., Symmetry (MDPI), 2021',
    url: 'https://www.mdpi.com/2073-8994/13/8/1440',
  },
  aiToolkit: {
    title: 'AI Adoption in Manufacturing: A Practical Toolkit',
    publisher: 'Made Smarter',
    url: 'https://www.madesmarter.uk/media/mkvfwcud/ms-ai-adoption-white-paper.pdf',
  },
  fernandes: {
    title:
      'Machine learning techniques applied to mechanical fault diagnosis and fault prognosis in the context of real industrial manufacturing use-cases: a systematic literature review',
    publisher: 'Fernandes et al., Applied Intelligence (Springer), 2022',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8894092',
  },
  hutten: {
    title: 'Deep Learning for Automated Visual Inspection in Manufacturing and Maintenance: A Survey of Open-Access Papers',
    publisher: 'Hütten et al., Applied System Innovation (MDPI), 2024',
    url: 'https://mdpi.com/2571-5577/7/1/11',
  },
  amrcTwin: {
    title: 'Untangling the requirements of a Digital Twin',
    publisher: 'AMRC',
    url: 'https://www.amrc.co.uk/files/document/404/1604658922_AMRC_Digital_Twin_AW.pdf',
  },
  nistTwin: {
    title: 'Security and Trust Considerations for Digital Twin Technology (NIST IR 8356)',
    publisher: 'NIST',
    url: 'https://nvlpubs.nist.gov/nistpubs/ir/2025/NIST.IR.8356.pdf',
  },
  madeSmarterReview: {
    title: 'Made Smarter Review 2017',
    publisher: 'Independent review for BEIS (GOV.UK)',
    url: 'https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/655570/20171027_MadeSmarter_FINAL_DIGITAL.pdf',
  },
  pech: {
    title: 'Predictive Maintenance and Intelligent Sensors in Smart Factory: Review',
    publisher: 'Pech et al., Sensors (MDPI), 2021',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7923427',
  },
  legacyGuide: {
    title: 'Your guide to legacy manufacturing machinery',
    publisher: 'Made Smarter',
    url: 'https://www.madesmarter.uk/media/sexlk1k5/made-smarter-guide-enhancing-your-existing-equipment.pdf',
  },
  amrcLegacy: {
    title: 'Digitalisation of Legacy Machine Tools',
    publisher: 'AMRC',
    url: 'https://www.amrc.co.uk/files/document/239/1542365809_WHITE_PAPER_LEGACY_AW.pdf',
  },
  carbonTrust: {
    title: 'DTEM: Building the business case',
    publisher: 'Carbon Trust',
    url: 'https://www.carbontrust.com/resources/digital-technologies-for-energy-management-a-buyers-guide/dtem-building-the-business-case',
  },
  investNi: {
    title: 'Metering, Monitoring and Targeting: A best practice guide for businesses in Northern Ireland',
    publisher: 'Invest Northern Ireland',
    url: 'https://www.InvestNI.com/sites/default/files/documents/static/library/invest-ni/documents/best-practice-guide-metering-monitoring-and-targeting.pdf',
  },
} satisfies Record<string, Source>;

export const TECH_MAP: TechMap = {
  core: 'data-foundations',
  technologies: [
    { id: 'data-foundations', name: 'Data foundations', topic: 'data-foundations' },
    { id: 'industrial-iot', name: 'Industrial IoT', topic: 'iot-and-connectivity' },
    { id: 'ai-and-analytics', name: 'AI and analytics', topic: 'ai-and-analytics' },
    { id: 'digital-twins', name: 'Digital twins', topic: 'digital-twins' },
  ],
  problems: [
    {
      id: 'unplanned-downtime',
      name: 'Unplanned downtime',
      problem: 'unplanned-downtime',
      benefits: [
        { id: 'fewer-stoppages', name: 'Fewer stoppages', sources: [S.aiToolkit, S.fernandes, S.madeSmarterReview, S.pech] }, // B5
        { id: 'planned-maintenance', name: 'Planned maintenance', sources: [S.integrationGuide, S.fernandes, S.pech] }, // B6
      ],
    },
    {
      id: 'no-visibility',
      name: 'No visibility of operations',
      problem: 'no-visibility',
      benefits: [
        { id: 'live-view', name: 'Live view of operations', sources: [S.legacyGuide, S.amrcLegacy, S.amrcTwin, S.nistTwin] }, // B10
      ],
    },
    {
      id: 'quality-and-scrap',
      name: 'Quality and scrap',
      problem: 'quality-and-scrap',
      benefits: [
        { id: 'catch-defects', name: 'Catch more defects', sources: [S.aiToolkit, S.hutten] }, // B14
        { id: 'root-causes', name: 'Find root causes', sources: [S.integrationGuide, S.liu] }, // B16
      ],
    },
    {
      id: 'energy-and-cost',
      name: 'Energy and cost',
      problem: 'energy-and-cost',
      benefits: [
        { id: 'lower-energy', name: 'Lower energy use', sources: [S.investNi, S.carbonTrust] }, // B19
      ],
    },
  ],
  links: [
    { technology: 'data-foundations', problem: 'quality-and-scrap', sources: [S.integrationGuide, S.liu] }, // L3
    { technology: 'ai-and-analytics', problem: 'unplanned-downtime', sources: [S.aiToolkit, S.fernandes] }, // L9
    { technology: 'ai-and-analytics', problem: 'quality-and-scrap', sources: [S.aiToolkit, S.hutten] }, // L10
    { technology: 'digital-twins', problem: 'no-visibility', sources: [S.amrcTwin, S.nistTwin] }, // L16
    { technology: 'industrial-iot', problem: 'unplanned-downtime', sources: [S.madeSmarterReview, S.pech] }, // L20
    { technology: 'industrial-iot', problem: 'no-visibility', sources: [S.legacyGuide, S.amrcLegacy] }, // L21
    { technology: 'industrial-iot', problem: 'energy-and-cost', sources: [S.carbonTrust, S.investNi] }, // L22
  ],
  home: {
    technologies: ['industrial-iot', 'ai-and-analytics', 'digital-twins'],
    // Clockwise from the top. This order lets every line reach its problem
    // without passing under another item (a test checks); the engine picks
    // the technologies' order itself.
    problems: ['unplanned-downtime', 'no-visibility', 'energy-and-cost', 'quality-and-scrap'],
    benefits: ['fewer-stoppages', 'planned-maintenance', 'live-view', 'catch-defects', 'root-causes', 'lower-energy'],
    highlight: ['industrial-iot', 'unplanned-downtime', 'fewer-stoppages'],
  },
};
