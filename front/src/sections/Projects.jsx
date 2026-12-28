import { each, choose, when } from '../template.jsx'
import { Icon } from '../components/Icons.jsx'

function Mock({ id }) {
  return <div aria-hidden="true" className={'preview ' + id}>
    {id === 'reviews' && <div className="mock">
      <div className="mock-title">Анализ тональности <span>•••</span></div>
      {['Положительная', 'Нейтральная', 'Отрицательная'].map(t => <div className="sentiment" key={t}>{t}<i/></div>)}
    </div>}
  </div>
}

export default function Projects({ projects }) {
  return <section className="container block" id="projects" aria-labelledby="project-title">
    <h2 id="project-title">Мои проекты</h2>
    <div className="cards">
      {each(projects, 'project', ({ id, title, summary, tags, task, work, links }) => <article>
        {choose(id, {
          reviews: <Mock id="reviews"/>,
          code: <div className="preview code"><Icon name="code" size={76}/></div>,
        })}
        <div className="card-content">
          <h3>{title}</h3>
          <p>{summary}</p>
          <ul className="tags">{each(tags, 'tag', tag => <li>{tag}</li>, true)}</ul>
          <div className="project-foot">
          <details>
            <summary>Подробнее <Icon name="out" size={17}/></summary>
            <div className="case">
              <h4>Задача</h4><p>{task}</p>
              <h4>Что я сделал</h4>
              <ul>{each(work, 'step', step => <li>{step}</li>, true)}</ul>
            </div>
          </details>
          {when(links, <div className="project-links">{each(links, 'link', link =>
            <a href={link.url} target="_blank" rel="noopener noreferrer">{link.title}<Icon name="out" size={15}/></a>)}</div>)}
          </div>
        </div>
      </article>)}
    </div>
    <dialog aria-labelledby="case-name">
      <button aria-label="Закрыть" className="close"><Icon name="close"/></button>
      <h3 id="case-name" />
      <div id="case-content" />
    </dialog>
  </section>
}
