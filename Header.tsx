import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

function Header() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    return (
        <header className="header">
            <Link to="/" className="logo">
                ♧ GiftMatch
            </Link>

            <nav>
                <Link to="/">Главная</Link>
                <Link to="/favorites">Избранное</Link>
                <Link to="/profile">Профиль</Link>

                {user ? (
                    <button
                        className="nav-button"
                        onClick={() => { logout(); navigate('/login') }}
                    >
                        Выйти
                    </button>
                ) : (
                    <>
                        <Link to="/login">Войти</Link>
                        <Link to="/register" className="nav-cta">Регистрация</Link>
                    </>
                )}
            </nav>
        </header>
    )
}

export default Header
