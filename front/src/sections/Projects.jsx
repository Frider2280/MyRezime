import { each, choose } from '../template.jsx'
import { Icon } from '../components/Icons.jsx'

function Mock({ id }) {
  return <div aria-hidden="true" className={'preview ' + id}>
    {id === 'chat' && <div className="mock">
      <div className="mock-title"><i className="orb" />ИИ-ассистент <span>•••</span></div>
      <div className="bubble question">Как поступить после 9 класса?</div>
      <div className="bubble">Какое направление вас интересует?</div>
      <div className="dots">● ● ●</div>
    </div>}
    {id === 'services' && <div className="mock">
      <div className="mock-title"><Icon name="code" size={16}/>Черновик заявки <span>•••</span></div>
      <div className="brief">
        <b>Интернет-магазин</b>
        <span>Каталог, корзина и оплата онлайн</span>
        <span className="insert"><Icon name="copy" size={12}/>Вставить в комментарий</span>
      </div>
    </div>}
    {id === 'panel' && <div className="mock">
      <div className="mock-title"><Icon name="code" size={15}/>Мои ассистенты <span>•••</span></div>
      <div className="dash"><b>Диалоги</b><span>За неделю</span>
      <svg viewBox="0 0 240 65" fill="none">
        <defs><linearGradient id="chart" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#49daeb" stopOpacity=".4"/><stop offset="1" stopColor="#49daeb" stopOpacity="0"/></linearGradient></defs>
        <path d="M0 54Q19 37 31 43T60 35T90 28T130 20T160 26T196 25T240 6V65H0Z" fill="url(#chart)"/>
        <path d="M0 54Q19 37 31 43T60 35T90 28T130 20T160 26T196 25T240 6" stroke="#57ebff" strokeWidth="2"/>
      </svg></div>
    </div>}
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
          chat: <Mock id="chat"/>, services: <Mock id="services"/>,
          panel: <Mock id="panel"/>, reviews: <Mock id="reviews"/>,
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
          <div className="project-links">{each(links, 'link', link =>
            <a href={link.url} target="_blank" rel="noopener noreferrer">{link.title}<Icon name="out" size={15}/></a>)}</div>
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
