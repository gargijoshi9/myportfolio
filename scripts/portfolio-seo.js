import { featuredProjects, secondaryProjects } from '../src/data/projects.js'
import { experiences } from '../src/data/experience.js'
import { skills } from '../src/data/skills.js'
import {
  GITHUB_URL,
  LINKEDIN_URL,
  SITE_AUTHOR,
  SITE_DESCRIPTION,
  SITE_URL,
} from '../src/config/site.js'

const education = 'IT undergraduate at PICT Pune, with a minor in Finance.'

function schema(url) {
  const person = { '@id': url + '#person' }
  const website = { '@id': url + '#website' }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        ...website,
        url,
        name: SITE_AUTHOR,
        description: SITE_DESCRIPTION,
        inLanguage: 'en-IN',
        publisher: person,
      },
      {
        '@type': 'Person',
        ...person,
        name: SITE_AUTHOR,
        url,
        jobTitle: 'AI/ML Engineer & Full-Stack Developer',
        description: education,
        affiliation: {
          '@type': 'CollegeOrUniversity',
          name: 'Pune Institute of Computer Technology (PICT)',
        },
        homeLocation: {
          '@type': 'City',
          name: 'Pune',
          containedInPlace: {
            '@type': 'Country',
            name: 'India',
          },
        },
        sameAs: [GITHUB_URL, LINKEDIN_URL],
        knowsAbout: [
          'Machine Learning',
          'Applied Artificial Intelligence',
          'Data Science',
          'Full-Stack Development',
          'Predictive Modelling',
        ],
      },
    ],
  }
}

function escapeText(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

// A readable fallback for visitors without JS. Leave the interactive root to React.
function summary() {
  const projects = [...featuredProjects, ...secondaryProjects]
  return `<main class="section-shell">
    <h1 class="section-heading">${escapeText(SITE_AUTHOR)}</h1>
    <p>AI/ML Engineer &amp; Full-Stack Developer</p>
    <p>${escapeText(education)}</p>
    <h2 class="section-heading">Projects</h2>
    ${projects.map(p => `<article><h3 class="font-bold">${escapeText(p.title)}</h3>
      <p>${escapeText(p.subtitle || p.description)}</p></article>`).join('')}
    <h2 class="section-heading">Experience</h2>
    ${experiences.map(e => `<article><h3 class="font-bold">${escapeText(e.role)} · ${escapeText(e.company)}</h3>
      <p>${escapeText(e.duration)}</p></article>`).join('')}
    <h2 class="section-heading">Technical Skills</h2>
    <p>${escapeText(skills.join(', '))}</p>
  </main>`
}

export const portfolioSeo = {
  name: 'portfolio-seo',
  transformIndexHtml(html) {
    const json = JSON.stringify(schema(SITE_URL)).replaceAll('<', '\\u003c')
    return html
      .replace('<!-- portfolio-schema -->', () => `<script type="application/ld+json">${json}</script>`)
      .replace('<!-- portfolio-summary -->', summary)
  },
}
