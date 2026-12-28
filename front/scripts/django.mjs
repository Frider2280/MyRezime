import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { render } from '../.ssr/render.js'
import { profile, directions, projects, experience, core, tools } from '../src/profile.js'
const base = '../back/about/'
await mkdir(base + 'templates/about', {recursive:true})
const html = (await readFile('dist/index.html','utf8'))
  .replace(/<body>[^]*?<\/body>/, () => '<body>' + render(true) + '</body>')
  .replace(/<title>.*?<\/title>/, '<title>{{ person.name }} {{ person.surname }} — {{ person.role }}</title>')
  .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]+"/g, '$1{{ person.intro }}"')
  .replace(/(<meta property="og:title" content=")[^"]+"/, '$1{{ person.name }} {{ person.surname }} — {{ person.role }}"')
await writeFile(base+'templates/about/portfolio.html',html)
await writeFile(base+'initial.json',JSON.stringify({profile,directions,projects,experience,core,tools},null,2)+'\n')
