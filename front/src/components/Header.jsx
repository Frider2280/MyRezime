import { Icon } from './Icons.jsx'

const links = [
  ['about', 'Обо мне'], ['stack', 'Стек'], ['projects', 'Проекты'],
  ['experience', 'Опыт'], ['education', 'Образование'],
]

export default function Header({ p }) {
  return <header>
    <div className="container bar">
      <a className="logo" href="#home" aria-label={p.name + " " + p.surname + ", в начало"}><span>&lt;</span>TG<span>/&gt;</span></a>
      <button className="menu" aria-label="Меню" aria-controls="sections" aria-expanded="false" hidden>
        <Icon name="menu" size={25} /><Icon name="close" size={25} />
      </button>
      <nav id="sections" aria-label="Разделы резюме">
        {links.map(([id, title]) => <a key={id} href={'#' + id}>{title}</a>)}
      </nav>
      <a className="contact-link" href="#contacts">Связаться <Icon name="out" size={18}/></a>
    </div>
  </header>
}
