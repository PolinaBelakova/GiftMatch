import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { MAIL, useAuth } from '../context/AuthContext'
import { AuthAside, AuthField, YandexButton } from '../components/AuthParts'

function RegisterPage() {
    const { register } = useAuth()
    const navigate = useNavigate()
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [pw, setPw] = useState('')
    const [terms, setTerms] = useState(true)
    const [error, setError] = useState('')

    async function submit(e: FormEvent) {
        e.preventDefault()
        if (!name.trim()) return setError('Введите имя.')
        if (!MAIL.test(email)) return setError('Проверьте адрес почты.')
        if (pw.length < 8) return setError('Пароль должен быть не короче 8 символов.')
        if (!terms) return setError('Примите условия сервиса, чтобы продолжить.')
        const res = await register(name, email, pw)
        if (!res.ok) return setError(res.error)
        navigate('/')
    }

    return (
        <section className="container auth">
            <AuthAside
                variant="reg"
                title={<>Дарить —<br />это про любовь.</>}
                text="Сохраняйте идеи, узнавайте желания близких и находите свой идеальный матч."
            />
            <div className="auth-form">
                <h1>Создайте аккаунт</h1>
                <p className="auth-sub">Чтобы хорошие идеи не терялись.</p>
                <form onSubmit={submit} noValidate>
                    <AuthField id="rn" label="Ваше имя" placeholder="Как к вам обращаться?" value={name} onChange={setName} autoComplete="name" />
                    <AuthField id="re" label="Электронная почта" type="email" placeholder="you@example.com" value={email} onChange={setEmail} autoComplete="email" />
                    <AuthField id="rp" label="Пароль" type="password" placeholder="Не менее 8 символов" value={pw} onChange={setPw} autoComplete="new-password" />
                    {error && <p className="auth-error">{error}</p>}
                    <label className="auth-check">
                        <input type="checkbox" checked={terms} onChange={e => setTerms(e.target.checked)} />
                        <span>Я принимаю условия сервиса и политику конфиденциальности</span>
                    </label>
                    <button className="main-button auth-submit" type="submit">Создать аккаунт</button>
                </form>
                <YandexButton />
                <p className="auth-switch">Уже есть аккаунт? <Link to="/login">Войти →</Link></p>
            </div>
        </section>
    )
}

export default RegisterPage
