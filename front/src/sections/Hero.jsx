import { when } from '../template.jsx'
import { Icon } from '../components/Icons.jsx'

export default function Hero({ p }) {
  return <section className="hero container" id="home" aria-labelledby="name">
    <div className="intro">
      {when(p.available, <div className="status"><i/>Открыт к предложениям</div>)}
      <h1 id="name">{p.name} <span>{p.surname}</span></h1>
      <p className="role">{p.role}</p>
      <p className="summary">{p.intro}</p>
      <div className="actions">
        <a className="btn primary" href="#projects">Мои проекты <Icon name="down" size={19}/></a>
        <a className="btn secondary" href={p.pdf} download><Icon name="download" size={18}/>Скачать резюме</a>
      </div>
    </div>
    <div className="visual">
      <picture>
        <source media="(max-width: 700px)" srcSet="./knot-sm.webp" />
        <img src="./knot.webp" width="1360" height="1360" alt="" fetchPriority="high"/>
      </picture>
      <canvas className="knot" width="640" height="640" aria-label="Объёмный узел. Поверните его мышью, пальцем или клавишами со стрелками."/>
      <button className="motion" type="button" hidden aria-label="Приостановить анимацию"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path className="pause" d="M4 3h3v10H4zm5 0h3v10H9z"/><path className="play" d="M4 2l10 6-10 6z"/></svg></button>
    </div>
  </section>
}
