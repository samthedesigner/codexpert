import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import handlebars from 'vite-plugin-handlebars'

const root = dirname(fileURLToPath(import.meta.url))
const pages = ['index', 'services', 'work', 'about', 'contact', 'styleguide']

const services = JSON.parse(
  readFileSync(resolve(root, 'src/data/services.json'), 'utf8'),
)

const work = JSON.parse(
  readFileSync(resolve(root, 'src/data/work.json'), 'utf8'),
)

const caseStudies = JSON.parse(
  readFileSync(resolve(root, 'src/data/case-studies.json'), 'utf8'),
)

const pageMeta = {
  index: {
    title: 'CodExpert — Digital Agency',
    description: 'Placeholder description for the CodExpert home page.',
  },
  services: {
    title: 'Services — CodExpert',
    description: 'Placeholder description for the CodExpert services page.',
  },
  work: {
    title: 'Work — CodExpert',
    description: 'Placeholder description for the CodExpert work page.',
  },
  about: {
    title: 'About — CodExpert',
    description: 'Placeholder description for the CodExpert about page.',
  },
  contact: {
    title: 'Contact — CodExpert',
    description: 'Placeholder description for the CodExpert contact page.',
  },
  styleguide: {
    title: 'Style Guide — CodExpert',
    description: 'Internal CodExpert component library.',
    noindex: true,
  },
}

export default defineConfig({
  plugins: [
    handlebars({
      partialDirectory: resolve(root, 'src/partials'),
      helpers: {
        eq: (left, right) => left === right,
        pad: (value) => String(value + 1).padStart(2, '0'),
      },
      context(pagePath) {
        const page =
          pagePath.split('/').pop().replace(/\.html$/, '') || 'index'

        return {
          page,
          services,
          work,
          caseStudies,
          year: new Date().getFullYear(),
          ...(pageMeta[page] ?? pageMeta.index),
        }
      },
    }),
  ],
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        pages.map((page) => [page, resolve(root, `${page}.html`)]),
      ),
    },
  },
})
