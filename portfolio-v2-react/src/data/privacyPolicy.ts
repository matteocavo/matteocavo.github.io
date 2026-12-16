/** Privacy & cookie notice (IT/EN), one document with a cookie/storage section (9), shown in PrivacyPolicyModal.
 *
 * Facts verified by the 16/12/2026 audit of the public site and source code:
 * no cookies, no analytics, tracking or profiling, one technical localStorage
 * key (theme preference), chatbot running entirely in the browser, contact form
 * sent to Web3Forms only on submit, Notion used only at build/sync time
 * (GitHub Actions), no external fonts.
 * Web3Forms (processor role, DPA, SCC in DPA §10, retention) and GitHub
 * (SCC, EU-U.S. DPF) statements come from the providers' official documents
 * (web3forms.com/privacy, /terms, /dpa, /pricing; GitHub General Privacy
 * Statement) and must be re-checked whenever this text is updated.
 * Keep this file in sync with the site whenever a service is added. */

export const LEGAL_LAST_UPDATED = '16/12/2026';

export interface LegalSection {
  id: string;
  titleIt: string;
  titleEn: string;
  it: string[];
  en: string[];
}

export interface LegalDocument {
  titleIt: string;
  titleEn: string;
  sections: readonly LegalSection[];
}

export const PRIVACY_POLICY: LegalDocument = {
  titleIt: 'Privacy e cookie',
  titleEn: 'Privacy & cookies',
  sections: [
    {
      id: 'controller',
      titleIt: '1. Titolare del trattamento e contatti',
      titleEn: '1. Data controller and contact details',
      it: [
        'Il titolare del trattamento è Matteo Cavo, autore di questo portfolio personale e professionale (https://matteocavo.github.io/).',
        'Puoi contattare il titolare tramite il modulo di contatto di questo sito oppure tramite il profilo LinkedIn https://www.linkedin.com/in/matteo-cavo/.'
      ],
      en: [
        'The data controller is Matteo Cavo, author of this personal and professional portfolio (https://matteocavo.github.io/).',
        'You can contact the controller through the contact form on this site or via the LinkedIn profile https://www.linkedin.com/in/matteo-cavo/.'
      ]
    },
    {
      id: 'data',
      titleIt: '2. Dati trattati',
      titleEn: '2. Data processed',
      it: [
        'Dati di navigazione: quando visiti il sito, il fornitore di hosting (GitHub) riceve i dati tecnici necessari a erogare le pagine, come l’indirizzo IP, il browser utilizzato e l’orario della richiesta. Il titolare non ha accesso a questi dati e non li utilizza.',
        'Dati inviati con il modulo di contatto: nome, indirizzo email, tipo di richiesta e testo del messaggio. Ti chiediamo di non inserire nel messaggio dati non necessari, in particolare dati appartenenti a categorie particolari (ad esempio dati sulla salute).',
        'Il sito non raccoglie altri dati: non usa cookie, strumenti di analisi statistica, tracciamento, pixel o profilazione (vedi la sezione 9).'
      ],
      en: [
        'Browsing data: when you visit the site, the hosting provider (GitHub) receives the technical data needed to deliver the pages, such as the IP address, the browser used and the time of the request. The controller has no access to this data and does not use it.',
        'Data sent with the contact form: name, email address, inquiry type and message text. Please do not include unnecessary data in your message, in particular special categories of data (for example health data).',
        'The site collects no other data: it uses no cookies, analytics, tracking, pixels or profiling (see section 9).'
      ]
    },
    {
      id: 'purposes',
      titleIt: '3. Finalità e basi giuridiche',
      titleEn: '3. Purposes and legal bases',
      it: [
        'Erogazione e sicurezza del sito (dati di navigazione): legittimo interesse a rendere disponibile il sito in modo sicuro (art. 6.1.f GDPR).',
        'Risposta ai messaggi inviati con il modulo e gestione dei contatti che ne seguono: esecuzione di misure precontrattuali adottate su tua richiesta, ad esempio per una proposta di collaborazione o di lavoro (art. 6.1.b GDPR), e legittimo interesse a rispondere alle richieste ricevute (art. 6.1.f GDPR).',
        'Il conferimento dei dati del modulo è facoltativo, ma senza di essi non è possibile risponderti. I dati non sono usati per marketing, profilazione o decisioni automatizzate.'
      ],
      en: [
        'Delivering and securing the site (browsing data): legitimate interest in making the site available securely (Art. 6(1)(f) GDPR).',
        'Answering messages sent with the form and handling the contacts that follow: steps taken at your request before a possible contract, for example a collaboration or job proposal (Art. 6(1)(b) GDPR), and legitimate interest in answering the requests received (Art. 6(1)(f) GDPR).',
        'Providing the form data is optional, but without it a reply is not possible. The data is not used for marketing, profiling or automated decision-making.'
      ]
    },
    {
      id: 'hosting',
      titleIt: '4. Hosting: GitHub Pages',
      titleEn: '4. Hosting: GitHub Pages',
      it: [
        'Il sito è ospitato su GitHub Pages, servizio di GitHub, Inc. (Stati Uniti). Alcune immagini dei progetti sono caricate da raw.githubusercontent.com, un altro dominio di GitHub. GitHub tratta i dati di navigazione secondo la propria informativa privacy: https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement.',
        'I contenuti dei progetti sono generati in anticipo da un database Notion tramite un processo automatico e pubblicati come file del sito: durante la navigazione il tuo browser non si collega a Notion. Il sito usa i font di sistema del tuo dispositivo e non carica font da servizi esterni.'
      ],
      en: [
        'The site is hosted on GitHub Pages, a service of GitHub, Inc. (United States). Some project images are loaded from raw.githubusercontent.com, another GitHub domain. GitHub processes browsing data under its own privacy statement: https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement.',
        'Project content is generated in advance from a Notion database by an automated process and published as site files: while you browse, your browser does not connect to Notion. The site uses your device’s system fonts and does not load fonts from external services.'
      ]
    },
    {
      id: 'contact-form',
      titleIt: '5. Modulo di contatto: Web3Forms',
      titleEn: '5. Contact form: Web3Forms',
      it: [
        'I messaggi del modulo di contatto vengono inviati al servizio Web3Forms (https://web3forms.com), gestito da Web3Creative (India), che li elabora e li inoltra alla casella email del titolare. Web3Forms agisce come responsabile del trattamento per conto del titolare, secondo le proprie condizioni (https://web3forms.com/terms) e il relativo accordo sul trattamento dei dati (DPA, https://web3forms.com/dpa), che indica anche i sub-responsabili utilizzati. Informativa del fornitore: https://web3forms.com/privacy.',
        'Oltre ai campi del modulo, Web3Forms può trattare i metadati tecnici della richiesta, come l’indirizzo IP e il browser utilizzato, anche per i propri controlli antispam lato server. Il modulo di questo sito non carica captcha o altri script di terze parti nella pagina.',
        'I dati vengono trasmessi a Web3Forms solo quando premi “Invia Messaggio”.'
      ],
      en: [
        'Messages sent with the contact form are sent to the Web3Forms service (https://web3forms.com), operated by Web3Creative (India), which processes them and forwards them to the controller’s mailbox. Web3Forms acts as a processor on behalf of the controller, under its own terms (https://web3forms.com/terms) and data processing agreement (DPA, https://web3forms.com/dpa), which also lists the sub-processors it uses. Provider’s privacy policy: https://web3forms.com/privacy.',
        'Besides the form fields, Web3Forms may process technical metadata of the request, such as the IP address and the browser used, including for its own server-side anti-spam checks. The form on this site does not load captchas or other third-party scripts into the page.',
        'Data is transmitted to Web3Forms only when you press “Send Message”.'
      ]
    },
    {
      id: 'recipients',
      titleIt: '6. Destinatari e responsabili del trattamento',
      titleEn: '6. Recipients and processors',
      it: [
        'I dati possono essere trattati da: GitHub, Inc., per l’hosting del sito; Web3Forms, come responsabile del trattamento per il modulo di contatto; il fornitore della casella email del titolare, in cui i messaggi vengono ricevuti.',
        'I dati non vengono venduti né comunicati ad altri soggetti, salvo obblighi di legge.'
      ],
      en: [
        'Data may be processed by: GitHub, Inc., for hosting the site; Web3Forms, as processor for the contact form; the provider of the controller’s mailbox, where messages are received.',
        'Data is not sold or disclosed to anyone else, except where required by law.'
      ]
    },
    {
      id: 'transfers',
      titleIt: '7. Trasferimenti fuori dall’Unione europea',
      titleEn: '7. Transfers outside the European Union',
      it: [
        'Alcuni dati vengono trattati al di fuori dello Spazio Economico Europeo:',
        'GitHub (Stati Uniti), per l’hosting del sito e delle immagini: secondo la propria informativa, GitHub aderisce all’EU-U.S. Data Privacy Framework e utilizza le Clausole Contrattuali Standard approvate dalla Commissione europea. Dettagli: https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement#international-data-transfers.',
        'Web3Forms (Web3Creative, India), per il modulo di contatto: i trasferimenti sono disciplinati dalle Clausole Contrattuali Standard previste dal suo accordo sul trattamento dei dati (DPA, sezione 10), consultabile su https://web3forms.com/dpa.',
        'Se preferisci che i tuoi dati non vengano trasmessi a Web3Forms, puoi contattare il titolare tramite LinkedIn invece di usare il modulo.'
      ],
      en: [
        'Some data is processed outside the European Economic Area:',
        'GitHub (United States), for hosting the site and its images: according to its privacy statement, GitHub participates in the EU-U.S. Data Privacy Framework and uses the Standard Contractual Clauses approved by the European Commission. Details: https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement#international-data-transfers.',
        'Web3Forms (Web3Creative, India), for the contact form: transfers are governed by the Standard Contractual Clauses provided in its data processing agreement (DPA, section 10), available at https://web3forms.com/dpa.',
        'If you prefer your data not to be sent to Web3Forms, you can contact the controller via LinkedIn instead of using the form.'
      ]
    },
    {
      id: 'retention',
      titleIt: '8. Periodi di conservazione',
      titleEn: '8. Retention periods',
      it: [
        'Titolare: i messaggi ricevuti sono conservati nella casella email del titolare per il tempo necessario a gestire la richiesta e i contatti che ne seguono, e sono poi cancellati. Puoi chiederne la cancellazione in qualsiasi momento.',
        'Web3Forms: per il modulo di questo sito è impostata una conservazione di 1 anno, trascorso il quale i dati delle richieste vengono eliminati dal servizio secondo la funzione di cancellazione automatica del fornitore. Questa impostazione riguarda le richieste conservate da Web3Forms, non le copie già ricevute nella casella email del titolare, per le quali vale il criterio indicato sopra. Ulteriori informazioni sul trattamento del fornitore: https://web3forms.com/privacy, https://web3forms.com/terms e https://web3forms.com/dpa.',
        'GitHub: conserva i dati di navigazione secondo la propria informativa privacy.'
      ],
      en: [
        'Controller: messages received are kept in the controller’s mailbox for as long as needed to handle the request and the contacts that follow, and are then deleted. You can ask for them to be deleted at any time.',
        'Web3Forms: a retention period of 1 year is configured for this site’s form, after which submission data is deleted from the service through the provider’s automatic deletion feature. This setting applies to submissions stored by Web3Forms, not to copies already received in the controller’s mailbox, which follow the criterion stated above. Further information about the provider’s processing: https://web3forms.com/privacy, https://web3forms.com/terms and https://web3forms.com/dpa.',
        'GitHub: keeps browsing data under its own privacy statement.'
      ]
    },
    {
      id: 'cookies',
      titleIt: '9. Cookie, analisi statistica e preferenza del tema',
      titleEn: '9. Cookies, analytics and theme preference',
      it: [
        'Il sito non usa cookie: né cookie tecnici, né cookie di profilazione, né cookie di terze parti. Non usa Google Analytics né altri strumenti di analisi statistica, pixel, sistemi di tracciamento o profilazione, e non mostra pubblicità.',
        'L’unico dato salvato nel tuo dispositivo è la preferenza del tema, memorizzata nel localStorage del browser con la chiave portfolio-theme-preference. Valori possibili: light (tema chiaro), dark (tema scuro), system (segue l’impostazione del dispositivo). Il valore viene salvato solo quando scegli un tema dal selettore del sito, serve solo a mantenerlo alle visite successive, resta nel tuo browser e non viene trasmesso al titolare né a terzi.',
        'È uno strumento tecnico, necessario a fornire una funzione che richiedi tu: per questo non richiede consenso preventivo (art. 122 del Codice in materia di protezione dei dati personali e Linee guida del Garante sui cookie e altri strumenti di tracciamento del 10 giugno 2021) e il sito non mostra un banner cookie.',
        'Puoi eliminare la preferenza in qualsiasi momento cancellando i dati del sito (o “dati dei siti e cookie”) per matteocavo.github.io dalle impostazioni del browser: il sito tornerà al tema del dispositivo.',
        'Il sito non incorpora contenuti di terze parti che impostano cookie (video, mappe, social widget o report incorporati).'
      ],
      en: [
        'The site uses no cookies: no technical cookies, no profiling cookies and no third-party cookies. It uses no Google Analytics or other analytics tools, pixels, tracking or profiling systems, and shows no advertising.',
        'The only data saved on your device is the theme preference, stored in the browser’s localStorage under the key portfolio-theme-preference. Possible values: light (light theme), dark (dark theme), system (follows the device setting). The value is saved only when you choose a theme with the site’s selector, is used only to keep it on later visits, stays in your browser and is not sent to the controller or to third parties.',
        'It is a technical tool, needed to provide a feature you request: it therefore needs no prior consent (Art. 122 of the Italian Personal Data Protection Code and the Italian Data Protection Authority’s guidelines on cookies and other tracking tools of 10 June 2021), and the site shows no cookie banner.',
        'You can delete the preference at any time by clearing the site data (or “cookies and site data”) for matteocavo.github.io in your browser settings: the site will then follow your device theme.',
        'The site embeds no third-party content that sets cookies (videos, maps, social widgets or embedded reports).'
      ]
    },
    {
      id: 'chatbot',
      titleIt: '10. Assistente virtuale (chatbot)',
      titleEn: '10. Virtual assistant (chatbot)',
      it: [
        'L’assistente virtuale del sito funziona interamente nel tuo browser, con risposte basate sui contenuti del portfolio. Le domande che scrivi non vengono inviate a server, al titolare o a servizi di intelligenza artificiale, e non vengono salvate: chiudendo o ricaricando la pagina la conversazione viene persa.'
      ],
      en: [
        'The site’s virtual assistant runs entirely in your browser, with answers based on the portfolio content. The questions you type are not sent to any server, to the controller or to any AI service, and are not stored: closing or reloading the page discards the conversation.'
      ]
    },
    {
      id: 'external-links',
      titleIt: '11. Link esterni',
      titleEn: '11. External links',
      it: [
        'Il sito contiene link a siti esterni (ad esempio GitHub, LinkedIn, report Power BI e DataCivicLab). Oltre alle risorse tecniche già descritte (hosting e immagini su GitHub, sezione 4), questi siti vengono visitati solo se apri il link e applicano le proprie informative privacy e cookie.'
      ],
      en: [
        'The site links to external websites (for example GitHub, LinkedIn, Power BI reports and DataCivicLab). Apart from the technical resources already described (hosting and images on GitHub, section 4), these sites are visited only if you open the link and apply their own privacy and cookie policies.'
      ]
    },
    {
      id: 'rights',
      titleIt: '12. Diritti degli interessati',
      titleEn: '12. Your rights',
      it: [
        'Hai diritto di chiedere l’accesso ai tuoi dati, la rettifica, la cancellazione, la limitazione del trattamento e la portabilità, e di opporti al trattamento basato sul legittimo interesse (artt. 15-22 GDPR).',
        'Hai inoltre diritto di proporre reclamo al Garante per la protezione dei dati personali (https://www.garanteprivacy.it) o all’autorità di controllo del paese in cui risiedi o lavori.'
      ],
      en: [
        'You have the right to request access to your data, rectification, erasure, restriction of processing and portability, and to object to processing based on legitimate interest (Arts. 15-22 GDPR).',
        'You also have the right to lodge a complaint with the Italian Data Protection Authority (Garante per la protezione dei dati personali, https://www.garanteprivacy.it) or with the supervisory authority of the country where you live or work.'
      ]
    },
    {
      id: 'exercise',
      titleIt: '13. Come esercitare i diritti',
      titleEn: '13. How to exercise your rights',
      it: [
        'Per esercitare i tuoi diritti scrivi al titolare tramite il modulo di contatto o tramite LinkedIn, indicando la richiesta. Riceverai risposta senza ingiustificato ritardo e comunque entro un mese, prorogabile nei casi previsti dall’art. 12 GDPR.'
      ],
      en: [
        'To exercise your rights, write to the controller through the contact form or via LinkedIn, stating your request. You will receive an answer without undue delay and in any case within one month, which may be extended in the cases provided by Art. 12 GDPR.'
      ]
    },
    {
      id: 'updates',
      titleIt: '14. Aggiornamenti',
      titleEn: '14. Updates',
      it: [
        'Questa informativa può essere aggiornata se cambiano il sito o i servizi utilizzati. La data dell’ultimo aggiornamento è indicata in alto.'
      ],
      en: [
        'This notice may be updated if the site or the services used change. The date of the last update is shown at the top.'
      ]
    }
  ]
};
