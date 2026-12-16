import "./Hero.css";

function Hero() {
    return (
        <section className="hero" id="home">
            <div className="hero-container">
                <div className="hero-content">
                    <span className="hero-label">
                        РАЗРАБОТКА • ТЕХНОЛОГИИ • ИДЕИ
                    </span>
                    <h1>
                        Привет, я<br /> <span>разработчик</span>
                    </h1>

                    <p> Создаю веб-приложения и цифровые решения.
                        <br />
                        Работаю с Django, React и PostgreSQL.
                    </p>

                    <div className="hero-buttons">
                        <a href="#projects">Смотреть проекты</a>
                        <a href="#contacts">Связаться</a>
                    </div>
                </div>
                <div className="hero-visual" aria-hidden="true">
                </div>
            </div>
        </section>
    );
}

export default Hero;