import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { MAIL, useAuth } from '../context/AuthContext'
import { AuthAside, AuthField, YandexButton } from '../components/AuthParts'

function LoginPage() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [pw, setPw] = useState('')
    const [error, setError] = useState('')

    async function submit(e: FormEvent) {
        e.preventDefault()
        if (!MAIL.test(email)) return setError('Проверьте адрес почты.')
        if (!pw) return setError('Введите пароль.')
        const res = await login(email, pw)
        if (!res.ok) return setError(res.error)
        navigate('/')
    }

    return (
        <section className="container auth">
            <AuthAside
                variant="log"
                title={<>Рады снова<br />вас видеть.</>}
                text="Ваши идеи и любимые подарки уже ждут вас. Продолжим?"
            />
            <div className="auth-form">
                <h1>С возвращением!</h1>
                <p className="auth-sub">Войдите, чтобы найти свой следующий подарок.</p>
                <form onSubmit={submit} noValidate>
                    <AuthField id="le" label="Электронная почта" type="email" placeholder="you@example.com" value={email} onChange={setEmail} autoComplete="email" />
                    <AuthField id="lp" label="Пароль" type="password" placeholder="Введите пароль" value={pw} onChange={setPw} autoComplete="current-password" />
                    {error && <p className="auth-error">{error}</p>}
                    <div className="auth-row">
                        <label className="auth-check"><input type="checkbox" defaultChecked /><span>Запомнить меня</span></label>
                        <a href="#" onClick={e => e.preventDefault()}>Забыли пароль?</a>
                    </div>
                    <button className="main-button auth-submit" type="submit">Войти</button>
                </form>
                <YandexButton />
                <p className="auth-switch">Ещё нет аккаунта? <Link to="/register">Создать →</Link></p>
                <div className="auth-safe">
                    🔒 Ваши данные под защитой
                    <small>Только вы управляете своей информацией.</small>
                </div>
            </div>
        </section>
    )
}

export default LoginPage
