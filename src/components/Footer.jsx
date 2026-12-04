import { ArrowUpRight, Instagram } from 'lucide-react'
import { Brand } from './Header'
import Button from './ui/Button'

export default function Footer() {
  return (
    <footer className="site-footer" id="footer">
      <div className="meadow-scene">
        <div className="meadow-hills" aria-hidden="true">
          {[1, 2, 3, 4, 5, 6].map((ridge) => (
            <img
              key={ridge}
              src={`/assets/meadow/ridge-${ridge}.webp`}
              alt=""
              width="1600"
              height="660"
              loading="lazy"
              decoding="async"
              style={{ '--rise': `${ridge * 12}px` }}
            />
          ))}
        </div>
        <div className="meadow-invitation">
          <h2>Ваш путь <em>в Китай</em><br />начинается здесь.</h2>
          <Button as="a" href="#consultation" className="meadow-cta">
            Обсудить поступление
          </Button>
        </div>
      </div>
      <div className="container footer-content">
        <div className="footer-brand">
          <Brand light />
          <p>
            Помогаем учиться в Китае: от выбора программы до поступления и
            адаптации.
          </p>
        </div>
        <nav className="footer-nav" aria-label="Дополнительная навигация">
          <span className="footer-label">Ваш путь</span>
          <div className="footer-links">
            <a href="#universities">Программы</a>
            <a href="#services">Сопровождение</a>
            <a href="#student-story">Истории студентов</a>
            <a href="#consultation">Консультация</a>
          </div>
        </nav>
        <div className="footer-social">
          <span className="footer-label">Будем на связи</span>
          <a
            className="instagram-link"
            href="https://www.instagram.com/edubright.cn/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="EduBright в Instagram — откроется в новой вкладке"
          >
            <span className="instagram-icon">
              <Instagram size={22} aria-hidden="true" />
            </span>
            <span>
              <small>Instagram</small>
              <strong>@edubright.cn</strong>
            </span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <p>Поступление · китайский язык · HSK</p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} EduBright</span>
        <span>Образование в Китае. Будущее без границ.</span>
        <a href="#home">
          Наверх <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
    </footer>
  )
}
