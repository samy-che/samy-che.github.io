import { certifications, languages, profile } from './content/profile'

/**
 * Référencement : titres, descriptions et données structurées des deux pages du site.
 * Utilisé au build (scripts/prerender.mjs, qui les écrit dans le HTML) et dans l'application
 * (titre de l'onglet quand on passe d'une vue à l'autre).
 *
 * Les gens appellent Samy « Samy », « Yacine » ou « Yacine-Samy » : les trois formes figurent
 * dans les titres (« Yacine-Samy Cherief » contient « Samy Cherief »), les descriptions,
 * le texte visible et les données structurées (alternateName).
 */

export const SITE_URL = 'https://samycherief.me'

/** Adresse de la version rapide : une vraie page, indexable, et non une ancre #quick. */
export const QUICK_PATH = '/rapide/'

export type Page = 'home' | 'quick'

export const seo: Record<Page, { path: string; title: string; description: string }> = {
  home: {
    path: '/',
    title: 'Yacine-Samy Cherief · Consultant SAP | Portfolio interactif',
    description:
      'Portfolio de Samy Cherief (Yacine-Samy Cherief, aussi appelé Yacine), consultant SAP chez KPMG France et diplômé du Master MIAGE de Paris Dauphine-PSL.',
  },
  quick: {
    path: QUICK_PATH,
    title: 'Yacine-Samy Cherief · Consultant SAP | Parcours et projets',
    description:
      'Samy Cherief (Yacine-Samy, Yacine), consultant SAP chez KPMG France : AMOA, data management, conseil SAP, étude de cas, projets, compétences et certifications.',
  },
}

/** Sujets réellement pratiqués en mission ou en projet (voir src/content/skills.ts). */
const knowsAbout = [
  'SAP',
  'SAP LeanIX',
  'SAP Signavio',
  'Conseil en systèmes d’information',
  'AMOA',
  'Gestion de projet IT',
  'PMO',
  'Data management',
  'Qualité des données',
  'Virtualisation des données',
  'Denodo',
  'Transformation numérique',
]

const languageCodes: Record<string, string> = { Français: 'fr', Arabe: 'ar', Anglais: 'en', Espagnol: 'es' }

/** Données structurées schema.org : le site, la personne et la page de profil. */
export function jsonLd(page: Page) {
  const url = SITE_URL + seo[page].path
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: profile.name,
        alternateName: [profile.fullName, ...profile.otherNames],
        inLanguage: ['fr', 'en'],
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: profile.name,
        alternateName: [profile.fullName, ...profile.otherNames],
        givenName: 'Yacine-Samy',
        familyName: 'Cherief',
        jobTitle: profile.title.fr,
        worksFor: { '@type': 'Organization', name: profile.company },
        alumniOf: [
          { '@type': 'CollegeOrUniversity', name: 'Université Paris Dauphine-PSL' },
          { '@type': 'CollegeOrUniversity', name: "Université d'Évry Paris-Saclay" },
          { '@type': 'CollegeOrUniversity', name: 'Université de Picardie Jules Verne' },
        ],
        url: `${SITE_URL}/`,
        image: `${SITE_URL}/portrait.png`,
        sameAs: [profile.linkedin, profile.github],
        knowsLanguage: languages.map((l) => languageCodes[l.name.fr]).filter(Boolean),
        knowsAbout,
        hasCredential: certifications.map((c) => ({
          '@type': 'EducationalOccupationalCredential',
          name: c.name,
          credentialCategory: 'certification',
          recognizedBy: { '@type': 'Organization', name: c.issuer },
        })),
      },
      {
        '@type': 'ProfilePage',
        '@id': `${url}#page`,
        url,
        name: seo[page].title,
        description: seo[page].description,
        inLanguage: 'fr',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: { '@id': `${SITE_URL}/#person` },
        dateModified: new Date().toISOString().slice(0, 10),
      },
    ],
  }
}
