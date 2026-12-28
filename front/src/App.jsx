import { siPython, siDjango, siReact, siPostgresql, siNextdotjs, siGit, siTelegram, siGithub } from 'simple-icons'
import { Icon, Brand } from './components/Icons.jsx'
import { each, when, choose } from './template.jsx'
import Header from './components/Header.jsx'
import Hero from './sections/Hero.jsx'
import Projects from './sections/Projects.jsx'
import Directions from './sections/Directions.jsx'

const icons = Object.fromEntries([siPython, siDjango, siReact, siNextdotjs, siPostgresql, siGit].map(icon => [icon.title, <Brand key={icon.title} icon={icon}/>]))
const external = { target: '_blank', rel: 'noopener noreferrer' }

export default function App({ data, p }) {
  return <>
    <a className="skip" href="#home">К содержанию</a>
    <Header p={p} directions={data.directions}/>
    <main>
      <Hero p={p}/>
      <section id="about" className="container block split bio">
        <div>
          <h2>Обо мне</h2>
          <div className="identity">
            {when(p.photo, <img className="portrait" src={p.photo || undefined} loading="lazy" alt={p.name+' '+p.surname} width="126" height="126"/>,
              <span className="portrait initials" aria-hidden="true">TG</span>)}
            <div><h3>{p.name} {p.surname}</h3>
            <p><Icon name="pin" size={16}/> {p.city}</p>
            {when(p.github, <a href={p.github} {...external}><Brand icon={siGithub} size={18}/> GitHub <Icon name="out" size={15}/></a>)}</div>
          </div>
        </div>
        <div className="bio-text">
          <p>{p.about}</p>
          <h3>Что мне интересно</h3><p>{p.interests}</p>
          <h3>К чему стремлюсь</h3><p>{p.goal}</p>
        </div>
      </section>
      <section id="stack" className="container tech" aria-labelledby="tech-title">
        <h2 id="tech-title">Мой стек</h2>
        <ul className="core">{each(data.core,'skill',name => <li>{choose(name, icons)}{name}</li>,true)}</ul>
        <ul className="tools">{each(data.tools,'tool',name => <li>{name}</li>,true)}</ul>
      </section>
      {when(data.directions, <Directions directions={data.directions}/>)}
      <Projects projects={data.projects}/>
      <section className="container block split" id="experience">
        <h2>Опыт работы</h2>
        <div className="timeline">
          {each(data.experience, 'job', ({ title, area, body, extra }) => <div>
            <h3>{title}</h3>
            {when(area, <strong>{area}</strong>)}
            <p>{body}</p>
            {when(extra, <p>{extra}</p>)}
          </div>)}
        </div>
      </section>
      <section className="container block split" id="education">
        <h2>Образование</h2>
        <div className="university">
          <Icon name="cap" size={30}/>
          <h3>{p.university}</h3>
          <strong>{p.degree}</strong>
          <p>{p.faculty}</p>
        </div>
      </section>
      <section className="contact" id="contacts">
        <div className="container split">
          <div>
            <h2>Связаться со мной</h2>
            <p className="location"><Icon name="pin" size={18}/>{p.city} · {p.location}</p>
          </div>
          <div className="channels">
            <a href={'https://t.me/' + p.telegram} {...external}><Brand icon={siTelegram} size={22}/>@{p.telegram}<Icon name="out"/></a>
            <div className="email">
              <a href={'mailto:' + p.email}><Icon name="mail" size={22}/>{p.email}</a>
              <button hidden className="copy" aria-label="Скопировать почту" title="Скопировать почту"><Icon name="copy"/><Icon name="check"/></button>
              <span role="status"/>
            </div>
            {when(p.github, <a href={p.github} {...external}><Brand icon={siGithub} size={22}/>GitHub<Icon name="out"/></a>)}
            <a href={p.hh} {...external}><b aria-hidden="true">hh</b>Резюме на hh.ru<Icon name="out"/></a>
          </div>
        </div>
      </section>
    </main>
    <footer className="container">
      <span>© {p.name} {p.surname}</span>
      <a href="#home">Наверх <Icon name="up" size={16}/></a>
    </footer>
  </>
}
