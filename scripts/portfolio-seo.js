import { featuredProjects, secondaryProjects } from '../src/data/projects.js'
import { experiences } from '../src/data/experience.js'
import { skillGroups } from '../src/data/skills.js'

const skills = skillGroups.flatMap(group => group.skills.map(skill => skill.name))
const education = 'Currently pursuing a B.Tech in Information Technology with a minor in Finance at PICT Pune.'

function schema(url) {
  const person = { '@id': url + '#person' }
  const website = { '@id': url + '#website' }
  const works = featuredProjects.map(project => ({
    '@type': project.githubUrl ? 'SoftwareSourceCode' : 'CreativeWork',
    '@id': url + '#project-' + project.id,
    name: project.title,
    description: project.subtitle,
    contributor: person,
    ...(project.githubUrl && { codeRepository: project.githubUrl }),
    ...(project.liveUrl && { url: project.liveUrl }),
  }))
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite', ...website, url, name: 'Gargi Joshi', inLanguage: 'en',
        publisher: person,
      },
      {
        '@type': 'ProfilePage', '@id': url + '#profile', url,
        name: 'Gargi Joshi | AI/ML Engineer & Full-Stack Developer',
        mainEntity: person, isPartOf: website,
        mentions: works.map(work => ({ '@id': work['@id'] })),
      },
      {
        '@type': 'Person', ...person, name: 'Gargi Joshi', url,
        image: url + 'gargi-900.webp',
        jobTitle: 'AI/ML Engineer & Full-Stack Developer',
        description: education,
        affiliation: { '@type': 'CollegeOrUniversity', name: 'Pune Institute of Computer Technology' },
        homeLocation: { '@type': 'City', name: 'Pune', containedInPlace: { '@type': 'Country', name: 'India' } },
        sameAs: ['https://github.com/gargijoshi9', 'https://www.linkedin.com/in/gargi-joshi-a9246b331/'],
        knowsAbout: [...new Set(['Machine Learning', 'Applied AI', 'Data Science', 'Generative AI', ...skills])],
      },
      ...works,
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
    <h1 class="section-heading">Gargi Joshi</h1>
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
    const url = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
    if (!url) throw new Error('Missing portfolio canonical URL')
    const json = JSON.stringify(schema(url)).replaceAll('<', '\\u003c')
    return html
      .replace('<!-- portfolio-schema -->', () => `<script type="application/ld+json">${json}</script>`)
      .replace('<!-- portfolio-summary -->', summary)
  },
}
