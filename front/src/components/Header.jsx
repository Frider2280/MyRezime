import "./Header.css";

function Header() {
    return (
        <header className="header">
            <div className="header-container">
                <a href="#home" className="logo">
                    PORTFOLIO<span>.</span>
                    </a>

                    <nav className="navigation">
                        <a href="about">Обо мне</a>
                        <a href="stack">Мой стек</a>
                        <a href="education">образование</a>
                        <a href="exp">Опыт работы</a>
                        <a href="proj">Проекты</a>
                        <a href="contacts">Контакты</a>
                    </nav>
            </div>
        </header>
        );
    }

export default Header;