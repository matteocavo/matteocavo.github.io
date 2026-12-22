export interface ServiceOffering {
  id: string;
  iconName: string;
  titleIt: string;
  titleEn: string;
  summaryIt: string;
  summaryEn: string;
  targetAudience: string;
  deliverablesIt: string[];
  deliverablesEn: string[];
  technologies: string[];
}

export interface ChatbotQAItem {
  id: string;
  triggerIt: string;
  triggerEn: string;
  category: 'background' | 'skills' | 'services' | 'projects' | 'certifications' | 'contact';
  responseIt: string;
  responseEn: string;
  actionLinks?: {
    labelIt: string;
    labelEn: string;
    href: string;
    isExternal?: boolean;
  }[];
  followUps?: string[];
}

export interface WorkProcessStep {
  step: string;
  titleIt: string;
  titleEn: string;
  summaryIt: string;
  summaryEn: string;
  detailIt: string;
  detailEn: string;
  deliverablesIt: string[];
  deliverablesEn: string[];
}

export const WORK_PROCESS_STEPS: WorkProcessStep[] = [
  {
    step: '01',
    titleIt: 'Comprensione & Audit',
    titleEn: 'Understanding & Audit',
    summaryIt: 'Dalla domanda di business ai vincoli del dato',
    summaryEn: 'From business inquiry to data constraints',
    detailIt: 'Analisi approfondita degli obiettivi decisionali, mappatura delle fonti dati disponibili, audit dell\'integrità strutturale e identificazione dei vincoli di qualità prima di procedere con l\'elaborazione.',
    detailEn: 'In-depth analysis of decision goals, source data mapping, structural integrity audits, and identification of quality and schema constraints before starting any data processing.',
    deliverablesIt: ['Data Dictionary preliminare', 'Audit di integrità & anomaly check'],
    deliverablesEn: ['Initial Data Dictionary', 'Integrity audit & anomaly check']
  },
  {
    step: '02',
    titleIt: 'Preparazione & Modellazione',
    titleEn: 'Data Preparation & Modeling',
    summaryIt: 'Pulizia, trasformazione e architettura dati',
    summaryEn: 'Cleansing, transformation & data architecture',
    detailIt: 'Pipeline di ingestion e pulizia (ETL/ELT). Modellazione dimensionale (Star Schema con fact e dimension table) o architettura Medallion (Bronze/Silver/Gold) su Databricks.',
    detailEn: 'Ingestion and cleansing pipelines (ETL/ELT). Dimensional Star Schema data modeling (facts/dimensions) or Medallion architecture (Bronze/Silver/Gold) on Databricks.',
    deliverablesIt: ['Data Mart normalizzati', 'Pipeline ETL / Medallion riproducibili'],
    deliverablesEn: ['Normalized analytical marts', 'Reproducible ETL / Medallion pipelines']
  },
  {
    step: '03',
    titleIt: 'Validazione & KPI',
    titleEn: 'Validation & KPI Framework',
    summaryIt: 'Misure univoche e verifica dei risultati',
    summaryEn: 'Unambiguous metrics & outcome validation',
    detailIt: 'Definizione formale di metriche semantiche, misure DAX complesse, inferenza statistica o modelli predittivi con baseline di controllo e metriche trasparenti.',
    detailEn: 'Formal semantic metric design, complex DAX calculations, statistical inference, or predictive models with transparent baseline controls and metrics.',
    deliverablesIt: ['Misure DAX / KPI documentati', 'Benchmark & baseline di accuratezza'],
    deliverablesEn: ['Documented DAX measures & KPIs', 'Accuracy benchmarks & baselines']
  },
  {
    step: '04',
    titleIt: 'Dashboard & Documentazione',
    titleEn: 'Delivery & Documentation',
    summaryIt: 'Visual analytics orientata alle decisioni',
    summaryEn: 'Decision-driven visual analytics & handoff',
    detailIt: 'Costruzione di report interattivi Power BI / Databricks, scorecards per il top management, documentazione tecnica chiara e handoff operativo manutenibile.',
    detailEn: 'Interactive Power BI / Databricks dashboards, executive scorecards, clear technical documentation, and maintainable analytical asset handoff.',
    deliverablesIt: ['Dashboard interattiva live', 'Documentazione & note metodologiche'],
    deliverablesEn: ['Live interactive dashboard', 'Documentation & methodology notes']
  }
];

export const DESIGN_TOKENS = {
  colors: {
    primary: '#2563EB',
    primaryDark: '#1D4ED8',
    brandLightBlue: '#7AA7FF',
    primarySubtle: '#EFF6FF',
    textPrimary: '#111111',
    textSecondary: '#475569',
    textLightPrimary: '#F8FAFC',
    textLightSecondary: '#94A3B8',
    bgPrimary: '#FFFFFF',
    bgSubtle: '#F8FAFC',
    bgBlack: '#111111',
    bgDarkPanel: '#1C1C1C',
    border: '#E2E8F0',
    borderStrong: '#CBD5E1',
    borderDark: '#2E2E2E',
    success: '#16A34A',
    warning: '#D97706',
    error: '#DC2626'
  },
  typography: {
    fontDisplay: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    fontBody: "'Public Sans', system-ui, -apple-system, sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, monospace",
    scale: {
      h1: { desktop: '42px / 1.15', mobile: '32px / 1.2', weight: '700' },
      h2: { desktop: '30px / 1.2', mobile: '24px / 1.25', weight: '700' },
      h3: { desktop: '20px / 1.3', mobile: '18px / 1.3', weight: '600' },
      bodyLead: { size: '17px / 1.6', weight: '400' },
      body: { size: '15px / 1.6', weight: '400' },
      caption: { size: '13px / 1.5', weight: '500' },
      kicker: { size: '12px / 1.4', weight: '600', tracking: '0.04em' }
    }
  },
  spacing: {
    sectionPaddingDesktop: '80px 0',
    sectionPaddingMobile: '48px 0',
    containerMax: '1240px',
    gridGap: '24px',
    cardPadding: '24px'
  },
  elevation: {
    card: '0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.05)',
    cardHover: '0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.04)',
    drawer: '0 20px 25px -5px rgba(15, 23, 42, 0.1), 0 8px 10px -6px rgba(15, 23, 42, 0.04)'
  }
};

export const SERVICES_CATALOG: ServiceOffering[] = [
  {
    id: 'power-bi',
    iconName: 'BarChart3',
    titleIt: 'Dashboard Power BI & Business Intelligence',
    titleEn: 'Power BI Dashboards & Business Intelligence',
    summaryIt: 'Costruzione di report e dashboard decisionali su Power BI con modellazione a stella, formule DAX performanti e visual design mirato a rispondere a domande di business chiare.',
    summaryEn: 'Building decision-ready Power BI reports and executive dashboards using star-schema modeling, optimized DAX measures, and cognitive visual layouts designed for clarity.',
    targetAudience: 'PMI, team operativi e leadership che necessitano di metriche affidabili e monitoraggio KPI unificato.',
    deliverablesIt: [
      'Modello semantico con architettura Star Schema e relazioni 1:N pulite',
      'Libreria misure DAX documentate (Time Intelligence, YoY, KPI compositi)',
      'Dashboard multipagina interattive con layout ergonomico e filtri coerenti',
      'Guida operativa per utenti aziendali e handover tecnico'
    ],
    deliverablesEn: [
      'Semantic model with Star Schema architecture and 1:many relationships',
      'Documented DAX measure library (Time Intelligence, YoY comparisons, composite KPIs)',
      'Multi-page interactive dashboards with cognitive layout and robust filtering',
      'Operational user guide and technical handover documentation'
    ],
    technologies: ['Power BI', 'DAX', 'Power Query (M)', 'Data Modeling', 'Star Schema']
  },
  {
    id: 'analytics-data-quality',
    iconName: 'Code2',
    titleIt: 'Data Analytics, Python/SQL & Data Quality',
    titleEn: 'Data Analytics, Python/SQL & Data Quality',
    summaryIt: 'Analisi esplorative e statistiche su dataset complessi con Python e SQL, integrate con audit di qualità dei dati, normalizzazione automatizzata e validazione dello schema per garantire dataset affidabili e codice riproducibile.',
    summaryEn: 'Exploratory and statistical analyses on complex datasets using Python and SQL, combined with data quality audits, automated normalization, and schema validation to ensure reliable datasets and reproducible code.',
    targetAudience: "Aziende e team che necessitano di analisi rigorose su dati complessi, con audit di qualità integrato per garantire affidabilità dell'output e codice riproducibile.",
    deliverablesIt: [
      'Audit dello schema e delle anomalie: valori nulli, cardinalità, coerenza dei tipi e regole di validazione',
      'Script Python (Pandas) e query SQL per normalizzazione, deduplicazione fuzzy e pulizia auditable',
      'Analisi esplorativa (EDA) con segmentazione, correlazioni e visualizzazioni mirate',
      'Dataset bonificato, scorecard Data Quality con KPI di copertura e affidabilità, e report esecutivo'
    ],
    deliverablesEn: [
      'Schema and anomaly audit: null rates, cardinality, type consistency, and validation rule checks',
      'Python (Pandas) scripts and SQL queries for normalization, fuzzy deduplication, and auditable cleansing',
      'Exploratory analysis (EDA) with segmentation, correlation analysis, and targeted visualizations',
      'Production-cleansed dataset, Data Quality scorecard with coverage and reliability KPIs, and executive report'
    ],
    technologies: ['Python', 'SQL', 'Pandas', 'EDA', 'Data Quality', 'Schema Validation', 'Statistical Analysis', 'Jupyter', 'Catalog Ops']
  },
  {
    id: 'data-engineering',
    iconName: 'Database',
    titleIt: 'Data Engineering & Pipeline Analytics (Databricks / Cloud)',
    titleEn: 'Data Engineering & Analytics Pipelines (Databricks / Cloud)',
    summaryIt: 'Architetture di dati a livelli (Medallion: Bronze → Silver → Gold) per elaborare e strutturare flussi batch e semi-strutturati in dataset analitici pronti per la BI.',
    summaryEn: 'Layered data architectures (Medallion: Bronze → Silver → Gold) to ingest, normalize, and transform raw batch and semi-structured feeds into clean BI marts.',
    targetAudience: 'Organizzazioni che necessitano di scalare l’accesso ai dati superando fogli di calcolo frammentati.',
    deliverablesIt: [
      'Pipeline ETL/ELT con PySpark / SQL su Delta Lake e Databricks',
      'Integrazione dati da API REST, stream GTFS/orari o export database',
      'Modellazione Bronze (grezzi) → Silver (puliti) → Gold (mart di business)',
      'Automazione e logging delle esecuzioni per la massima tracciabilità'
    ],
    deliverablesEn: [
      'ETL/ELT pipelines with PySpark / SQL on Delta Lake and Databricks',
      'Data ingestion from REST APIs, GTFS transit feeds, or transactional exports',
      'Bronze (raw) → Silver (cleansed) → Gold (business marts) staging',
      'Automated execution workflows with audit trails and quality validation'
    ],
    technologies: ['Databricks', 'Delta Lake', 'PySpark', 'Databricks SQL', 'ETL', 'APIs']
  },
  {
    id: 'reporting-automation',
    iconName: 'RefreshCw',
    titleIt: 'Automazione del Reporting & Workflow',
    titleEn: 'Reporting Automation & Workflows',
    summaryIt: 'Eliminazione dei compiti manuali ripetitivi di estrazione dati, consolidamento fogli Excel e generazione periodica di report tramite pipeline automatizzate.',
    summaryEn: 'Elimination of repetitive manual copy-pasting, multi-sheet consolidation, and scheduled status reporting via unattended automated pipelines.',
    targetAudience: 'Team operativi e finance che spendono ore settimanali assemblando reportistica manuale.',
    deliverablesIt: [
      'Script di estrazione automatica da sorgenti multiple e formattazione output',
      'Aggiornamento automatico programmato (GitHub Actions, cron, script batch)',
      'Generazione programmata di file Parquet, Excel o PDF per la distribuzione',
      'Documentazione chiara per la gestione autonoma da parte del team'
    ],
    deliverablesEn: [
      'Automated multi-source data extraction and structured output formatting',
      'Scheduled unattended triggers (GitHub Actions, cron jobs, background runners)',
      'Automated generation of BI-ready Parquet files, Excel models, or PDF summaries',
      'Operational runbooks for long-term self-sufficiency'
    ],
    technologies: ['Python', 'GitHub Actions', 'Parquet', 'Automation', 'Cron']
  },
  {
    id: 'analytics-strategy',
    iconName: 'Compass',
    titleIt: 'Strategia Dati & Consulenza KPI Decision-Ready',
    titleEn: 'Data Strategy & Decision-Ready KPI Design',
    summaryIt: 'Inquadramento del fabbisogno informativo aziendale: definizione dei KPI critici, progettazione della metrica e allineamento tra esigenze decisionali e sorgenti dati disponibili.',
    summaryEn: 'Translating strategic business questions into defined KPIs, metric hierarchies, and data pipelines connecting operational realities to executive decisions.',
    targetAudience: 'Founder, responsabili di funzione e team leader in fase di strutturazione del proprio sistema di monitoraggio.',
    deliverablesIt: [
      'Mappa di allineamento tra obiettivi di business, domande chiave e sorgenti dati',
      'Catalogo KPI con definizioni matematiche formali e frequenza di calcolo',
      'Architettura logica del reporting raccomandata (BI vs ad-hoc)',
      'Roadmap pragmatica per l’implementazione incrementale'
    ],
    deliverablesEn: [
      'Alignment matrix connecting strategic goals, key questions, and data sources',
      'Formal KPI catalog with mathematical formulas, grains, and refresh cycles',
      'Recommended logical reporting architecture (self-service BI vs ad-hoc)',
      'Pragmatic step-by-step roadmap for phased implementation'
    ],
    technologies: ['KPI Design', 'Data Storytelling', 'Data Strategy', 'Governance']
  },
  {
    id: 'ai-engineering-genai',
    iconName: 'BrainCircuit',
    titleIt: 'AI Engineering & Applicazioni di Generative AI',
    titleEn: 'AI Engineering & Generative AI Applications',
    summaryIt: 'Progettazione di applicazioni basate su AI e di workflow LLM/RAG che uniscono interazione in linguaggio naturale, recupero affidabile dei dati e logica di business deterministica, per ottenere risultati verificabili.',
    summaryEn: 'Designing AI-powered applications and LLM/RAG workflows that combine natural-language interaction, reliable data retrieval, and deterministic business logic to deliver verifiable results.',
    targetAudience: 'Team e organizzazioni che vogliono integrare assistenti AI e analisi conversazionale su dati propri, con risposte tracciabili e verificabili.',
    deliverablesIt: [
      'Assistenti basati su RAG con embedding multilingue, retrieval semantico e risposte ancorate alle fonti',
      'Analisi conversazionale con LLM, calcolo deterministico e tracciabilità dei risultati',
      'Backend e interfacce per applicazioni AI con Python, FastAPI, WebSocket e React/TypeScript',
      'Valutazione, test automatici, tracciabilità e controlli di affidabilità per i workflow AI'
    ],
    deliverablesEn: [
      'RAG-based assistants with multilingual embeddings, semantic retrieval, and source-grounded responses',
      'LLM-powered conversational analytics with deterministic computation and result provenance',
      'AI application backends and interfaces using Python, FastAPI, WebSocket, and React/TypeScript',
      'Evaluation, automated testing, traceability, and reliability checks for AI workflows'
    ],
    technologies: ['Python', 'LLM / RAG', 'FastAPI', 'React / TypeScript', 'AI Engineering']
  }
];

export const CHATBOT_KNOWLEDGE_BASE: ChatbotQAItem[] = [
  {
    id: 'profile_overview',
    triggerIt: 'Chi è Matteo Cavo e qual è il suo profilo?',
    triggerEn: 'Who is Matteo Cavo and what is his background?',
    category: 'background',
    responseIt:
      'Matteo Cavo è un AI & Data Engineer | Data & Business Intelligence Analyst con oltre 15 anni di esperienza internazionale in analisi dati, operazioni su metadati enterprise e processi data-driven. Ha lavorato in contesti enterprise come Gracenote (Nielsen) supervisionando la qualità dei metadati di cataloghi multimediali per piattaforme come Netflix, Prime Video, Disney+ e Sky, prima di specializzarsi in pipeline analitiche su Databricks, modellazione Power BI, SQL e Python. Oggi progetta anche applicazioni AI e sistemi RAG con ricerca semantica, integrazione LLM e risposte ancorate alle fonti.',
    responseEn:
      'Matteo Cavo is an AI & Data Engineer | Data & Business Intelligence Analyst with over 15 years of international experience across analytics, enterprise metadata operations, and complex data processes. His background includes work at Gracenote (Nielsen) ensuring metadata quality across large-scale media catalogs for Netflix, Amazon Prime Video, Disney+, and Sky, leading into Databricks Lakehouse pipelines, Power BI data modeling, SQL, and Python. He also designs AI applications and RAG systems with semantic retrieval, LLM integration, and source-grounded responses.',
    actionLinks: [
      { labelIt: 'Leggi il profilo completo', labelEn: 'Read full profile', href: '#preview-about' },
      { labelIt: 'Scarica il CV', labelEn: 'Download CV', href: '#preview-contact' }
    ],
    followUps: ['skills_overview', 'projects_rome', 'services_overview']
  },
  {
    id: 'skills_overview',
    triggerIt: 'Quali tecnologie e strumenti padroneggia?',
    triggerEn: 'What technologies and tools does he specialize in?',
    category: 'skills',
    responseIt:
      'Il suo toolkit principale si articola in 5 pilastri: (1) Business Intelligence: Power BI, DAX avanzato, Power Query, Star Schema modeling; (2) Data Engineering: Databricks, PySpark, Delta Lake, SQL avanzato, Python (Pandas/Polars), pipeline ETL; (3) Analisi Statistica & ML Applicato: EDA, inferenza statistica, regressione, classificazione (scikit-learn, Random Forest), feature engineering; (4) AI Engineering: sistemi RAG con ricerca semantica, integrazione LLM, architetture deterministiche e applicazioni Python/FastAPI; (5) AI & GenAI Workflows: prompting strutturato, sviluppo assistito da AI e automazione dei workflow analitici con ChatGPT, Claude, Codex e altri strumenti.',
    responseEn:
      'His core toolkit spans 5 pillars: (1) Business Intelligence: Power BI, advanced DAX, Power Query, Star Schema data modeling; (2) Data Engineering: Databricks, PySpark, Delta Lake, advanced SQL, Python (Pandas/Polars), ETL pipelines; (3) Statistical Analysis & Applied ML: EDA, statistical inference, classification and regression (scikit-learn, Random Forest), feature engineering; (4) AI Engineering: RAG systems with semantic retrieval, LLM integration, deterministic architectures, and Python/FastAPI applications; (5) AI & GenAI Workflows: structured prompting, AI-assisted development, and analytical workflow automation using ChatGPT, Claude, Codex and other tools.',
    actionLinks: [
      { labelIt: 'Esplora le competenze', labelEn: 'Explore skills', href: '#preview-skills' }
    ],
    followUps: ['projects_rome', 'certifications_overview', 'services_overview']
  },
  {
    id: 'projects_rome',
    triggerIt: 'Parlami del progetto sul Trasporto Pubblico di Roma (Databricks)',
    triggerEn: 'Tell me about the Rome Public Transport project (Databricks)',
    category: 'projects',
    responseIt:
      'È una pipeline end-to-end costruita su Databricks (architettura Medallion: Bronze → Silver → Features → ML → Gold) su dati GTFS Static e GTFS-Realtime di Roma Servizi per la Mobilità. Ha elaborato 9.975.703 osservazioni etichettate su 412 linee e 964 snapshot realtime. Include un modello di classificazione Random Forest (F1 0.8283, ROC-AUC 0.9690 su ritardi gravi ≥300s) e una baseline di persistenza per la regressione (MAE 136.98s, R² 0.694).',
    responseEn:
      'It is an end-to-end pipeline built on Databricks (Medallion architecture: Bronze → Silver → Features → ML → Gold) using official GTFS Static and GTFS-Realtime data from Roma Servizi per la Mobilità. It processed 9,975,703 labeled observations across 412 routes and 964 realtime snapshots. It features a Random Forest classifier (F1 0.8283, ROC-AUC 0.9690 for major delays ≥300s) and a persistence regression baseline (MAE 136.98s, R² 0.694).',
    actionLinks: [
      {
        labelIt: 'Vedi Dashboard Databricks (PDF)',
        labelEn: 'View Databricks Dashboard (PDF)',
        href: 'https://github.com/matteocavo/rome-public-transport-reliability/blob/main/dashboard/databricks/pdf/Affidabilita_Trasporto_Pubblico_Roma.pdf',
        isExternal: true
      },
      {
        labelIt: 'Repository GitHub',
        labelEn: 'GitHub Repository',
        href: 'https://github.com/matteocavo/rome-public-transport-reliability',
        isExternal: true
      }
    ],
    followUps: ['projects_ispra', 'projects_quaero', 'skills_overview']
  },
  {
    id: 'projects_ispra',
    triggerIt: 'Cosa dimostra l’analisi DataCivicLab sui rifiuti urbani (ISPRA)?',
    triggerEn: 'What does the DataCivicLab ISPRA waste project show?',
    category: 'projects',
    responseIt:
      'Analizzando i dati ufficiali ISPRA Catasto Rifiuti (2019–2023) su tutti i comuni italiani, il progetto dimostra empiricamente che l’aumento percentuale della raccolta differenziata (RD↑) non implica automaticamente una riduzione dei rifiuti totali o pro-capite (RU↓). Attraverso DAX e Power BI, l’analisi isola i comuni "virtuosi strutturali" (che aumentano la differenziata riducendo contestualmente i rifiuti prodotti) rispetto a quelli con miglioramenti solo nominali.',
    responseEn:
      'Analyzing official ISPRA waste registry data (2019–2023) across Italian municipalities, this project empirically proves that a higher recycling rate (RD↑) does not automatically reduce total or per-capita urban waste (RU↓). Using DAX and Power BI, the analysis isolates "structurally virtuous" municipalities (those that increase recycling while simultaneously cutting per-capita waste) from nominal headline gains.',
    actionLinks: [
      {
        labelIt: 'Apri Dashboard Power BI Live',
        labelEn: 'Open Live Power BI Dashboard',
        href: 'https://app.powerbi.com/view?r=eyJrIjoiZmE5MTNlZmItN2NkZC00ZTkyLWEwZGItMzE3ZWJkNzI0ZjZjIiwidCI6IjgwNjZmMmRlLTgxZDctNGVjNC04Y2E5LTgzNzVjOTA4NjViNSJ9',
        isExternal: true
      }
    ],
    followUps: ['projects_rome', 'projects_quaero', 'services_overview']
  },
  {
    id: 'projects_quaero',
    triggerIt: 'Cos’è Quaero e come funziona (v0.4.0)?',
    triggerEn: 'What is Quaero and how does it work (v0.4.0)?',
    category: 'projects',
    responseIt:
      'Quaero è un framework open-source question-driven di Data Engineering e Analytics Automation sviluppato in Python (v0.4.0). Include: profiling automatizzato con quality scoring e pulizia auditable; inferenza semantica di metriche e dimensioni; pipeline analitiche single e multi-dataset; data mart analitici Parquet ed export SQL PostgreSQL-compatible; generazione schema Power BI con relazioni suggerite e starter DAX measures; definizioni metriche dbt-style YAML; visualizzazione della data lineage a livello di colonna in HTML con Mermaid.js; rilevamento anomalie con impact assessment; eseguibile via CLI, modulo Python importabile e interfaccia locale Streamlit.',
    responseEn:
      'Quaero is an open-source, question-driven Data Engineering and Analytics Automation framework built in Python (v0.4.0). Its capabilities include: automated data profiling with quality scoring and auditable cleaning; semantic inference of business metrics and dimensions; single-dataset and multi-dataset analytical pipelines; Parquet analytical marts and PostgreSQL-compatible SQL export; Power BI schema generation with suggested relationships and starter DAX measures; dbt-style YAML metric definitions; column-level data lineage with Mermaid.js HTML visualization; anomaly detection with impact assessment; accessible via CLI, importable Python module, and local Streamlit UI.',
    actionLinks: [
      { labelIt: 'Repository GitHub Quaero', labelEn: 'Quaero GitHub Repository', href: 'https://github.com/matteocavo/Quaero', isExternal: true },
      { labelIt: 'Vedi i Casi Studio', labelEn: 'View Case Studies', href: '#preview-projects' }
    ],
    followUps: ['projects_rome', 'services_data_engineering', 'contact_options']
  },
  {
    id: 'projects_openbdap',
    triggerIt: 'Quali sono le conclusioni sui saldi storici di OpenBDAP (Finanza Pubblica)?',
    triggerEn: 'What are the findings from the OpenBDAP public finance project?',
    category: 'projects',
    responseIt:
      'L’analisi di serie storica su oltre 20 anni di dati ufficiali della Ragioneria Generale dello Stato (OpenBDAP 2003–2024) dimostra che il deficit dello Stato italiano è strutturale: 22 anni su 22 presentano deficit, con spesa corrente al 64% medio e quota investimenti limitata all’8.5%. Inoltre, la spesa per interessi sul debito pubblico supera costantemente l’avanzo primario in ogni singolo anno analizzato.',
    responseEn:
      'The time-series analysis over 20+ years of official Italian public finance data (OpenBDAP 2003–2024) shows that the Italian State deficit is structural: all 22 analyzed years exhibit a deficit, with current spending averaging 64% and capital investments at only 8.5%. Furthermore, debt interest service consistently exceeds the primary operating surplus in every single year.',
    actionLinks: [
      {
        labelIt: 'Repository GitHub (dataciviclab/bilancio-pubblico)',
        labelEn: 'GitHub Repository (dataciviclab/bilancio-pubblico)',
        href: 'https://github.com/dataciviclab/bilancio-pubblico',
        isExternal: true
      }
    ],
    followUps: ['projects_ispra', 'projects_rome', 'services_overview']
  },
  {
    id: 'projects_streaming_benchmark',
    triggerIt: 'Quali differenze emergono nello Streaming Competitive Benchmark?',
    triggerEn: 'What findings emerge from the Streaming Competitive Benchmark?',
    category: 'projects',
    responseIt:
      'Il benchmark confronta Netflix, Prime Video, Disney+, Apple TV+ e Paramount+ con dati TMDB API e Power BI. Netflix ha il maggior numero di voci di catalogo nei mercati analizzati (60.908), Prime Video il maggior numero di titoli unici (26.781) e Apple TV+ il 79% di titoli recenti (dal 2021). La sovrapposizione media tra cataloghi è bassa (Jaccard 0,70%, mediana 0,14%), ma varia per coppia e mercato, fino al 3,9% per Disney+ e Netflix in Francia.',
    responseEn:
      'The benchmark compares Netflix, Prime Video, Disney+, Apple TV+ and Paramount+ using TMDB API data and Power BI. Netflix has the most catalog entries across covered markets (60,908), Prime Video the most unique titles (26,781), and Apple TV+ 79% recent titles (2021 or later). Mean catalog overlap is low (Jaccard 0.70%, median 0.14%) but varies by pair and market, up to 3.9% for Disney+ and Netflix in France.',
    actionLinks: [
      {
        labelIt: 'Apri Dashboard Power BI Live',
        labelEn: 'Open Live Power BI Dashboard',
        href: 'https://app.powerbi.com/view?r=eyJrIjoiMDVhNGNjNWQtYTc2YS00YmI0LTk2NzctMTcwNWU5OGM0MmM0IiwidCI6IjgwNjZmMmRlLTgxZDctNGVjNC04Y2E5LTgzNzVjOTA4NjViNSJ9',
        isExternal: true
      },
      {
        labelIt: 'Repository GitHub',
        labelEn: 'GitHub Repository',
        href: 'https://github.com/matteocavo/Streaming_Competitive_Benchmark',
        isExternal: true
      }
    ],
    followUps: ['projects_streaming_metadata', 'projects_rome', 'services_overview']
  },
  {
    id: 'projects_streaming_metadata',
    triggerIt: 'Di cosa tratta il progetto Streaming Metadata Analytics?',
    triggerEn: 'What is the Streaming Metadata Analytics project about?',
    category: 'projects',
    responseIt:
      'È un progetto end-to-end di Business Intelligence e dimensional modeling che trasforma metadati di visione in metriche operative di performance: completion rate, frequenza di rewatch, engagement score composito e correlazione tra qualità percepita (IMDb) e consumo effettivo, fornendo a team editoriali insight che vanno oltre le semplici visualizzazioni grezze.',
    responseEn:
      'It is an end-to-end Business Intelligence and dimensional data modeling project that transforms streaming telemetry into operational KPIs: completion rates, rewatch frequency, composite engagement scores, and correlations between perceived quality (IMDb) and actual consumption, providing editorial teams with actionable performance metrics beyond raw views.',
    actionLinks: [
      {
        labelIt: 'Apri Dashboard Power BI Live',
        labelEn: 'Open Live Power BI Dashboard',
        href: 'https://app.powerbi.com/view?r=eyJrIjoiOTQ1M2ExNmQtZWNjMi00YWQ5LWFjMDAtYzIxN2U2MDkxMTk3IiwidCI6IjgwNjZmMmRlLTgxZDctNGVjNC04Y2E5LTgzNzVjOTA4NjViNSJ9',
        isExternal: true
      },
      {
        labelIt: 'Repository GitHub',
        labelEn: 'GitHub Repository',
        href: 'https://github.com/matteocavo/streaming-metadata-analytics',
        isExternal: true
      }
    ],
    followUps: ['projects_streaming_benchmark', 'projects_rome', 'services_overview']
  },
  {
    id: 'services_overview',
    triggerIt: 'Quali servizi Data & Business Intelligence offri?',
    triggerEn: 'What Data & Business Intelligence services do you offer?',
    category: 'services',
    responseIt:
      'Offro soluzioni specializzate articolate su 6 ambiti professionali: (1) Dashboard Executive & Visual Analytics (Power BI & DAX); (2) Data Analytics, Python/SQL & Data Quality (analisi, EDA e bonifica dati integrata); (3) Data Engineering & Pipeline Analytics (Databricks Lakehouse); (4) Automazione Reporting & Workflow Ricorrenti; (5) Strategia di Misurazione & KPI Decisionali; (6) AI Engineering: applicazioni AI, sistemi RAG e workflow LLM.',
    responseEn:
      'I offer specialised technical solutions across 6 professional areas: (1) Executive Dashboards & Visual Analytics (Power BI & DAX); (2) Data Analytics, Python/SQL & Data Quality (analysis, EDA and integrated data cleansing); (3) Data Engineering & Analytics Pipelines (Databricks Lakehouse); (4) Reporting Automation & Recurring Workflows; (5) Measurement Strategy & Decision-Ready KPI Design; (6) AI Engineering: AI applications, RAG systems, and LLM workflows.',
    actionLinks: [
      { labelIt: 'Esplora tutti i 6 Ambiti di Servizio', labelEn: 'Explore all 6 Service Capabilities', href: '#preview-services' },
      { labelIt: 'Invia una richiesta diretta', labelEn: 'Send a direct inquiry', href: '#preview-contact' }
    ],
    followUps: ['services_power_bi', 'services_ai_engineering', 'services_data_engineering']
  },
  {
    id: 'services_power_bi',
    triggerIt: 'Puoi creare dashboard Power BI e modelli DAX?',
    triggerEn: 'Can you create Power BI dashboards and DAX models?',
    category: 'services',
    responseIt:
      'Certamente. Sviluppo dashboard interattive ed executive scorecards su Microsoft Power BI con modellazione dimensionale (Star Schema), calcoli DAX complessi (Time Intelligence dinamica, KPI multi-livello, ranking e allocazioni), ottimizzazione delle performance del modello tabulare e progettazione dell\'esperienza utente per favorire decisioni tempestive.',
    responseEn:
      'Certainly. I build interactive executive dashboards and management scorecards in Microsoft Power BI featuring dimensional Star Schema modeling, complex DAX measures (dynamic Time Intelligence, multi-level KPIs, ranking, and allocations), tabular performance tuning, and decision-driven UX design.',
    actionLinks: [
      { labelIt: 'Vedi i Casi Studio Power BI', labelEn: 'View Power BI Case Studies', href: '#preview-projects' },
      { labelIt: 'Richiedi disponibilità per un progetto', labelEn: 'Inquire for a project', href: '#preview-contact' }
    ],
    followUps: ['services_automation', 'services_strategy_kpi', 'projects_ispra']
  },
  {
    id: 'services_data_quality',
    triggerIt: 'Puoi combinare analisi dati Python/SQL con un audit di qualità dei dati?',
    triggerEn: 'Can you combine Python/SQL data analysis with a data quality audit?',
    category: 'services',
    responseIt:
      'Certamente. Il servizio Data Analytics, Python/SQL & Data Quality unisce analisi esplorativa e statistica su dataset complessi con audit integrato di qualità: validazione dello schema, normalizzazione, deduplicazione fuzzy e scorecard di affidabilità. Questa combinazione garantisce che l’analisi parta da dati puliti e che i risultati siano verificabili e riproducibili. Ho maturato esperienza diretta supervisionando la qualità di cataloghi enterprise su larga scala (Gracenote/Nielsen).',
    responseEn:
      'Certainly. The Data Analytics, Python/SQL & Data Quality service combines exploratory and statistical analysis on complex datasets with integrated quality auditing: schema validation, normalization, fuzzy deduplication, and reliability scorecards. This ensures that analysis starts from clean data and that results are verifiable and reproducible. I have hands-on experience supervising enterprise-scale catalog quality (Gracenote/Nielsen).',
    actionLinks: [
      { labelIt: 'Dettagli servizio', labelEn: 'Service details', href: '#preview-services' },
      { labelIt: 'Discuti un progetto dati', labelEn: 'Discuss a data project', href: '#preview-contact' }
    ],
    followUps: ['services_data_engineering', 'services_power_bi', 'projects_streaming_metadata']
  },
  {
    id: 'services_ai_engineering',
    triggerIt: 'Realizzi applicazioni AI e sistemi RAG con LLM?',
    triggerEn: 'Do you build AI applications and RAG systems with LLMs?',
    category: 'services',
    responseIt:
      'Sì. Progetto applicazioni AI e sistemi RAG con ricerca semantica multilingue, integrazione LLM e risposte ancorate a fonti verificabili. L’approccio deterministico-first garantisce test, tracciabilità e affidabilità dei risultati: i sistemi AI sono documentati e verificabili, non scatole nere. Costruisco backend con Python e FastAPI, interfacce React/TypeScript e integro analisi conversazionale su dati propri.',
    responseEn:
      'Yes. I design AI applications and RAG systems with multilingual semantic retrieval, LLM integration, and source-grounded responses. A deterministic-first approach ensures testing, traceability, and result reliability: AI systems are documented and verifiable, not black boxes. I build backends with Python and FastAPI, React/TypeScript interfaces, and integrate conversational analytics on proprietary data.',
    actionLinks: [
      { labelIt: 'Esplora il servizio AI Engineering', labelEn: 'Explore AI Engineering service', href: '#preview-services' },
      { labelIt: 'Richiedi disponibilità', labelEn: 'Inquire for availability', href: '#preview-contact' }
    ],
    followUps: ['services_data_engineering', 'projects_rome', 'contact_options']
  },
  {
    id: 'services_data_engineering',
    triggerIt: 'Realizzi pipeline ETL con Python, SQL e Databricks?',
    triggerEn: 'Do you build ETL/ELT pipelines with Python, SQL, and Databricks?',
    category: 'services',
    responseIt:
      'Sì. Costruisco pipeline robuste di estrazione, pulizia e trasformazione (ETL/ELT) adottando l\'architettura Medallion (Bronze/Silver/Gold) su Databricks con PySpark e Delta Lake, oltre a script Python automatizzati (Pandas/Polars) e query SQL ottimizzate per popolare data mart analitici performanti.',
    responseEn:
      'Yes. I engineer resilient extraction, cleaning, and transformation pipelines (ETL/ELT) adopting the Medallion architecture (Bronze/Silver/Gold) on Databricks with PySpark and Delta Lake, complemented by automated Python scripts (Pandas/Polars) and optimized SQL queries to populate high-performance data marts.',
    actionLinks: [
      { labelIt: 'Vedi Progetto Databricks Rome Transport', labelEn: 'View Rome Transport Databricks Project', href: '#preview-projects' },
      { labelIt: 'Richiedi supporto ingegneristico', labelEn: 'Request engineering support', href: '#preview-contact' }
    ],
    followUps: ['projects_rome', 'projects_quaero', 'services_overview']
  },
  {
    id: 'services_automation',
    triggerIt: 'Puoi automatizzare report e processi di analisi?',
    triggerEn: 'Can you automate reporting and data workflows?',
    category: 'services',
    responseIt:
      'Certamente. Sostituisco processi manuali e fogli di calcolo frammentati con flussi di estrazione e consolidamento automatizzati, refresh pianificati, trigger condizionali e controlli di integrità automatici, riducendo drasticamente il tempo operativo del team e azzerando i rischi di errore umano.',
    responseEn:
      'Certainly. I replace fragmented manual spreadsheets and recurring tasks with automated extraction and aggregation pipelines, scheduled refreshes, conditional alert triggers, and validation routines, drastically cutting turnaround times and eliminating human error.',
    actionLinks: [
      { labelIt: 'Dettagli Automazione Reporting', labelEn: 'Reporting Automation Details', href: '#preview-services' },
      { labelIt: 'Invia una richiesta', labelEn: 'Send an inquiry', href: '#preview-contact' }
    ],
    followUps: ['services_power_bi', 'services_strategy_kpi', 'contact_options']
  },
  {
    id: 'services_strategy_kpi',
    triggerIt: 'Come aiuti un’azienda a definire KPI e metriche decisionali?',
    triggerEn: 'How do you help companies define KPIs and decision metrics?',
    category: 'services',
    responseIt:
      'Traduco gli obiettivi strategici aziendali in quadri di misurazione coerenti e alberi di KPI azionabili. Definisco definizioni semantiche univoche, dizionari dati condivisi tra reparti e viste di reporting sintetico orientate al top management, eliminando discrepanze interpretative tra stakeholder.',
    responseEn:
      'I translate high-level strategic business goals into coherent measurement frameworks and actionable KPI trees. I establish shared data dictionaries, unambiguous semantic definitions across departments, and executive overview scorecards that eliminate conflicting interpretations among stakeholders.',
    actionLinks: [
      { labelIt: 'Dettagli Strategia KPI', labelEn: 'KPI Strategy Details', href: '#preview-services' },
      { labelIt: 'Parla delle tue metriche aziendali', labelEn: 'Discuss your business metrics', href: '#preview-contact' }
    ],
    followUps: ['services_power_bi', 'services_overview', 'contact_options']
  },
  {
    id: 'certifications_overview',
    triggerIt: 'Quali certificazioni professionali possiedi?',
    triggerEn: 'What verified certifications does he hold?',
    category: 'certifications',
    responseIt:
      'Possiede 3 certificazioni completate e verificate con link pubblico: Google Advanced Data Analytics Professional Certificate (2026), Google AI Professional Certificate (2026), e Databricks Fundamentals Accreditation (2026). Sta attualmente preparando Microsoft PL-300 (Power BI Data Analyst) e Databricks Certified Data Engineer Associate.',
    responseEn:
      'He holds 3 completed and publicly verified credentials: Google Advanced Data Analytics Professional Certificate (2026), Google AI Professional Certificate (2026), and Databricks Fundamentals Accreditation (2026). He is currently completing Microsoft PL-300 (Power BI Data Analyst) and Databricks Certified Data Engineer Associate.',
    actionLinks: [
      { labelIt: 'Vedi certificazioni con credenziali', labelEn: 'View credentials', href: '#preview-skills' }
    ],
    followUps: ['skills_overview', 'projects_rome', 'contact_options']
  },
  {
    id: 'contact_options',
    triggerIt: 'Come posso contattarlo o inviare una richiesta?',
    triggerEn: 'How can I contact him or discuss an opportunity?',
    category: 'contact',
    responseIt:
      'Puoi inviare un messaggio diretto e riservato tramite il modulo contatti sul sito, oppure collegarti su LinkedIn (linkedin.com/in/matteo-cavo/) e GitHub (github.com/matteocavo). I CV aggiornati in italiano e in inglese sono disponibili per il download immediato in formato PDF.',
    responseEn:
      'You can send a direct, confidential message through the on-site contact form, or connect on LinkedIn (linkedin.com/in/matteo-cavo/) and GitHub (github.com/matteocavo). Both updated Italian and English PDF CVs are available for immediate download.',
    actionLinks: [
      { labelIt: 'Vai alla sezione contatti', labelEn: 'Go to contact section', href: '#preview-contact' },
      { labelIt: 'Profilo LinkedIn', labelEn: 'LinkedIn Profile', href: 'https://www.linkedin.com/in/matteo-cavo/', isExternal: true }
    ],
    followUps: ['profile_overview', 'cv_download', 'availability_overview']
  },
  {
    id: 'cv_download',
    triggerIt: 'Dove posso trovare o scaricare il CV di Matteo?',
    triggerEn: 'Where can I view or download Matteo’s CV / resume?',
    category: 'background',
    responseIt:
      'Il curriculum vitae di Matteo è consultabile e scaricabile direttamente in formato PDF sia in lingua italiana sia in lingua inglese. Dettaglia oltre 15 anni di esperienza tra operazioni enterprise sui metadati (Gracenote/Nielsen), pipeline analitiche su Databricks e dashboard Power BI.',
    responseEn:
      'Matteo’s CV is available for direct viewing and download in PDF format in both Italian and English. It details over 15 years of experience across enterprise metadata operations (Gracenote/Nielsen), Databricks analytical pipelines, and Power BI dashboards.',
    actionLinks: [
      { labelIt: 'Apri CV Italiano (PDF)', labelEn: 'Open Italian CV (PDF)', href: 'assets/cv/Matteo_Cavo_CV_IT.pdf', isExternal: true },
      { labelIt: 'Open English CV (PDF)', labelEn: 'Open English CV (PDF)', href: 'assets/cv/Matteo_Cavo_CV_EN.pdf', isExternal: true }
    ],
    followUps: ['profile_overview', 'skills_overview', 'availability_overview']
  },
  {
    id: 'availability_overview',
    triggerIt: 'Qual è la disponibilità lavorativa attuale di Matteo?',
    triggerEn: 'What is Matteo’s current work availability?',
    category: 'contact',
    responseIt:
      'Matteo è disponibile per ruoli in-house (full-time o part-time, da remoto o con modalità ibrida) e per collaborazioni tecniche selezionate nei settori Business Intelligence (Power BI/DAX), Data Engineering (Databricks/PySpark/SQL), Data Analytics e AI Engineering (applicazioni AI, sistemi RAG, workflow LLM).',
    responseEn:
      'Matteo is available for in-house roles (full-time or part-time, remote or hybrid) as well as selected technical collaborations in Business Intelligence (Power BI/DAX), Data Engineering (Databricks/PySpark/SQL), Data Analytics, and AI Engineering (AI applications, RAG systems, LLM workflows).',
    actionLinks: [
      { labelIt: 'Invia una proposta o richiesta', labelEn: 'Send a proposal or inquiry', href: '#preview-contact' },
      { labelIt: 'Profilo LinkedIn', labelEn: 'LinkedIn Profile', href: 'https://www.linkedin.com/in/matteo-cavo/', isExternal: true }
    ],
    followUps: ['contact_options', 'cv_download', 'services_overview']
  },
  {
    id: 'education_overview',
    triggerIt: 'Qual è il percorso formativo e accademico di Matteo?',
    triggerEn: 'What is Matteo’s educational and academic background?',
    category: 'background',
    responseIt:
      'La formazione di Matteo comprende il Diploma di Informatico Multimediale conseguito presso l’Accademia Pantheon Multimediale di Roma (2003) e il Diploma di Scuola Superiore a indirizzo Turismo presso l’Istituto Marco Polo di Roma (2005). Il suo profilo si arricchisce di una costante specializzazione tecnica verificata: Google Advanced Data Analytics Professional Certificate (2026), Google AI Professional Certificate (2026), Databricks Fundamentals Accreditation (2026), Microsoft Power BI Desktop for Business Intelligence, e le preparazioni in corso per Microsoft PL-300 e Databricks Certified Data Engineer Associate.',
    responseEn:
      'Matteo’s education includes a Diploma in Multimedia Computing from Accademia Pantheon Multimediale in Rome (2003) and a High School Diploma in Tourism from Istituto Marco Polo in Rome (2005). His background is reinforced by ongoing verified technical specializations: Google Advanced Data Analytics Professional Certificate (2026), Google AI Professional Certificate (2026), Databricks Fundamentals Accreditation (2026), Microsoft Power BI Desktop for Business Intelligence, and ongoing preparation for Microsoft PL-300 and Databricks Certified Data Engineer Associate.',
    actionLinks: [
      { labelIt: 'Vedi il Profilo Completo', labelEn: 'View Full Profile', href: '#preview-about' },
      { labelIt: 'Consulta le Certificazioni', labelEn: 'View Certifications', href: '#preview-skills' }
    ],
    followUps: ['certifications_overview', 'profile_overview', 'cv_download']
  },
  {
    id: 'services_pricing',
    triggerIt: 'Quanto costa un progetto o come richiedo un preventivo?',
    triggerEn: 'How much does a project cost, or how can I request a quote?',
    category: 'services',
    responseIt:
      'I costi dipendono dall\'ambito del progetto (volume dati, complessit\u00e0 della pipeline, timeline), quindi non pubblico tariffe standard qui. Per un preventivo accurato, descrivi il tuo caso tramite il modulo contatti: Matteo ti risponder\u00e0 direttamente con una proposta su misura.',
    responseEn:
      'Pricing depends on project scope (data volume, pipeline complexity, timeline), so I don\'t publish fixed rates here. For an accurate quote, describe your use case through the contact form and Matteo will reply directly with a tailored proposal.',
    actionLinks: [
      { labelIt: 'Richiedi un preventivo', labelEn: 'Request a quote', href: '#preview-contact' }
    ],
    followUps: ['services_overview', 'availability_overview', 'contact_options']
  },
  {
    id: 'services_collaboration',
    triggerIt: 'Posso collaborare con Matteo su un progetto?',
    triggerEn: 'Can I collaborate with Matteo on a project?',
    category: 'services',
    responseIt:
      'S\u00ec, Matteo \u00e8 aperto a collaborazioni tecniche selezionate su Business Intelligence, Data Engineering, Data Analytics e AI Engineering, oltre a ruoli in-house. Il modo migliore per iniziare \u00e8 descrivere brevemente il progetto o l\'opportunit\u00e0 tramite il modulo contatti.',
    responseEn:
      'Yes, Matteo is open to selected technical collaborations in Business Intelligence, Data Engineering, Data Analytics, and AI Engineering, as well as in-house roles. The best way to start is a brief description of the project or opportunity through the contact form.',
    actionLinks: [
      { labelIt: 'Vai alla sezione contatti', labelEn: 'Go to contact section', href: '#preview-contact' },
      { labelIt: 'Profilo LinkedIn', labelEn: 'LinkedIn Profile', href: 'https://www.linkedin.com/in/matteo-cavo/', isExternal: true }
    ],
    followUps: ['availability_overview', 'services_overview', 'contact_options']
  },
  {
    id: 'projects_dataciviclab',
    triggerIt: 'Cos’è DataCivicLab e come contribuisce Matteo?',
    triggerEn: 'What is DataCivicLab and how does Matteo contribute?',
    category: 'projects',
    responseIt:
      'DataCivicLab è una community italiana dedicata agli Open Data e alla Civic Tech, che valorizza i dati pubblici attraverso analisi, strumenti e progetti aperti. Matteo contribuisce con attività di Data Analytics, Business Intelligence e progettazione di soluzioni basate sui dati. Tra i lavori collegati figurano le analisi sui rifiuti urbani ISPRA e sui dati di finanza pubblica OpenBDAP.',
    responseEn:
      'DataCivicLab is an Italian Open Data and Civic Tech community that makes public data more accessible and useful through analysis, tools and open projects. Matteo contributes through Data Analytics, Business Intelligence and data-driven solution design. Related work includes the ISPRA municipal waste analysis and OpenBDAP public finance analysis.',
    actionLinks: [
      { labelIt: 'Visita DataCivicLab', labelEn: 'Visit DataCivicLab', href: 'https://dataciviclab.org/', isExternal: true },
      { labelIt: 'Hub GitHub DataCivicLab', labelEn: 'DataCivicLab GitHub Hub', href: 'https://github.com/dataciviclab', isExternal: true }
    ],
    followUps: ['projects_ispra', 'projects_openbdap', 'services_overview']
  }
];
