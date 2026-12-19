import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import './header-design.css'

function Header() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    return (
        <header className="header">

            <Link to="/" className="logo">
                ♧ GiftMatch
            </Link>

            <nav>

                <NavLink to="/" end>
                    Главная
                </NavLink>

                <NavLink to="/favorites">
                    Избранное
                </NavLink>

                <NavLink to="/profile">
                    Профиль
                </NavLink>

                {user ? (

                    <button
                        type="button"
                        className="nav-button"
                        onClick={() => {
                            logout()
                            navigate('/login')
                        }}
                    >
                        Выйти
                    </button>

                ) : (

                    <>
                        <NavLink to="/login">
                            Войти
                        </NavLink>

                        <NavLink
                            to="/register"
                            className="nav-cta"
                        >
                            Регистрация
                        </NavLink>
                    </>

                )}

            </nav>

        </header>
    )
}

export default Header