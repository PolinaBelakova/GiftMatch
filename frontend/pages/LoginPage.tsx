import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { MAIL, useAuth } from '../context/AuthContext'
import { AuthAside, AuthField } from '../components/AuthParts'

function LoginPage() {
    const { login } = useAuth()
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [pw, setPw] = useState('')
    const [error, setError] = useState('')

    const [fieldErrors, setFieldErrors] = useState({
        email: '',
        pw: ''
    })

    async function submit(e: FormEvent) {
        e.preventDefault()
        setError('')

        const errors = {
            email: !MAIL.test(email.trim())
                ? 'Введите корректный адрес почты'
                : '',
            pw: !pw
                ? 'Введите пароль'
                : ''
        }

        setFieldErrors(errors)

        if (Object.values(errors).some(Boolean)) {
            return
        }

        const res = await login(email, pw)

        if (!res.ok) {
            setError(res.error)
            return
        }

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

                <p className="auth-sub">
                    Войдите, чтобы найти свой следующий подарок.
                </p>

                <form onSubmit={submit} noValidate>

                    <AuthField
                        id="le"
                        label="Электронная почта"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={value => {
                            setEmail(value)

                            setFieldErrors(prev => ({
                                ...prev,
                                email: ''
                            }))
                        }}
                        autoComplete="email"
                        error={fieldErrors.email}
                    />

                    <AuthField
                        id="lp"
                        label="Пароль"
                        type="password"
                        placeholder="Введите пароль"
                        value={pw}
                        onChange={value => {
                            setPw(value)

                            setFieldErrors(prev => ({
                                ...prev,
                                pw: ''
                            }))
                        }}
                        autoComplete="current-password"
                        error={fieldErrors.pw}
                    />

                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        className="main-button auth-submit"
                        type="submit"
                    >
                        Войти
                    </button>

                </form>

                <p className="auth-switch">
                    Ещё нет аккаунта?
                    <Link to="/register">Создать →</Link>
                </p>

                <div className="auth-safe">

                    <img
                        src="/auth-lock.svg"
                        alt=""
                    />

                    <div>

                        <p>Ваши данные под защитой</p>

                        <small>
                            Войдите, чтобы управлять своим аккаунтом.
                        </small>

                    </div>

                </div>

            </div>

        </section>
    )
}

export default LoginPage