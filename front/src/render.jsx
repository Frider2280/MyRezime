import { renderToStaticMarkup } from 'react-dom/server'
import App from './App.jsx'
import { fields } from './template.jsx'
import * as content from './profile.js'

export function render(django = false) {
  const data = django ? fields('site') : content
  const html = renderToStaticMarkup(<App data={data} p={django ? fields('person') : content.profile} />)
  return django ? html.replace(/{% [^{}]+ %}/g, tag => tag.replaceAll('&quot;', '"')) : html
}
