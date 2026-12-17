// The same React tree produces both a static page and an autoescaped Django template.
// Expressions come from the build code only. Admin values never become template code.
import { Fragment } from 'react'

export const fields = name => new Proxy({}, { get: (_, key) => '{{ ' + name + '.' + key + ' }}' })
const variable = value => typeof value === 'string' && /^{{ [a-z_.]+ }}$/.test(value)
const keyOf = value => value.slice(3, -3)

export function each(values, alias, render, scalar = false) {
  if (!variable(values)) return (values ?? []).map((value, i) => <Fragment key={i}>{render(value)}</Fragment>)
  return <>{'{% for ' + alias + ' in ' + keyOf(values) + ' %}'}
    {render(scalar ? '{{ ' + alias + ' }}' : fields(alias))}
    {'{% endfor %}'}</>
}

export function when(value, yes, no = null) {
  if (!variable(value)) return (Array.isArray(value) ? value.length : value) ? yes : no
  return <>{'{% if ' + keyOf(value) + ' %}'}{yes}{no && '{% else %}'}{no}{'{% endif %}'}</>
}

export function choose(value, options) {
  if (!variable(value)) return Object.hasOwn(options, value) ? options[value] : null
  return Object.entries(options).map(([key, item]) =>
    <Fragment key={key}>{'{% if ' + keyOf(value) + ' == "' + key + '" %}'}{item}{'{% endif %}'}</Fragment>)
}
