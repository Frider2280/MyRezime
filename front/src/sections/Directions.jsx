import { each, choose } from '../template.jsx'
import { Icon } from '../components/Icons.jsx'

const icons = Object.fromEntries(['messages', 'database', 'layout', 'code'].map(name =>
  [name, <Icon key={name} name={name} size={64}/>]))

export default function Directions({ directions }) {
  return <section className="container block" id="directions" aria-labelledby="directions-title">
    <h2 id="directions-title">Направления разработки</h2>
    <ul className="direction-grid">
      {each(directions, 'direction', ({ icon, title, summary, tags }) => <li className="direction-card">
        <div className={'preview direction-visual ' + icon} aria-hidden="true">
          <div className="direction-symbol">{choose(icon, icons)}</div>
        </div>
        <div className="card-content">
          <h3>{title}</h3>
          <p>{summary}</p>
          <ul className="tags">{each(tags, 'tag', tag => <li>{tag}</li>, true)}</ul>
        </div>
      </li>)}
    </ul>
  </section>
}
