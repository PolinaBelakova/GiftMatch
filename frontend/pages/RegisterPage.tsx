import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { MAIL, useAuth } from '../context/AuthContext'
import { AuthAside, AuthField } from '../components/AuthParts'

function RegisterPage() {
    const { register } = useAuth()
    const navigate = useNavigate()

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [pw, setPw] = useState('')
    const [terms, setTerms] = useState(false)
    const [error, setError] = useState('')

    const [fieldErrors, setFieldErrors] = useState({
        name: '',
        email: '',
        pw: '',
        terms: ''
    })

    async function submit(e: FormEvent) {
        e.preventDefault()
        setError('')

        const errors = {
            name: !name.trim()
                ? 'Введите имя'
                : '',
            email: !MAIL.test(email.trim())
                ? 'Введите корректный адрес почты'
                : '',
            pw: pw.length < 8
                ? 'Пароль должен содержать не менее 8 символов'
                : '',
            terms: !terms
                ? 'Примите условия сервиса'
                : ''
        }

        setFieldErrors(errors)

        if (Object.values(errors).some(Boolean)) {
            return
        }

        const res = await register(name, email, pw)

        if (!res.ok) {
            setError(res.error)
            return
        }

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

                <h1 className="register-desktop-heading">
                    Создайте аккаунт
                </h1>

                <h1 className="register-mobile-heading">
                    Рады знакомству!
                </h1>

                <p className="auth-sub register-desktop-heading">
                    Чтобы хорошие идеи не терялись.
                </p>

                <p className="auth-sub register-mobile-heading">
                    Сохраняйте идеи. Дарите с любовью.
                </p>

                <form onSubmit={submit} noValidate>

                    <AuthField
                        id="rn"
                        label="Имя"
                        placeholder="Как к вам обращаться?"
                        value={name}
                        onChange={value => {
                            setName(value)
                            setFieldErrors(prev => ({
                                ...prev,
                                name: ''
                            }))
                        }}
                        autoComplete="name"
                        error={fieldErrors.name}
                    />

                    <AuthField
                        id="re"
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
                        id="rp"
                        label="Пароль"
                        type="password"
                        placeholder="Не менее 8 символов"
                        value={pw}
                        onChange={value => {
                            setPw(value)
                            setFieldErrors(prev => ({
                                ...prev,
                                pw: ''
                            }))
                        }}
                        autoComplete="new-password"
                        error={fieldErrors.pw}
                    />

                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    <label className="auth-check">
                        <input
                            type="checkbox"
                            checked={terms}
                            onChange={e => {
                                setTerms(e.target.checked)
                                setFieldErrors(prev => ({
                                    ...prev,
                                    terms: ''
                                }))
                            }}
                        />

                        <span>
                            Я принимаю условия сервиса
                            и политику конфиденциальности
                        </span>
                    </label>

                    {fieldErrors.terms && (
                        <p className="field-error" role="alert">
                            {fieldErrors.terms}
                        </p>
                    )}

                    <button
                        className="main-button auth-submit"
                        type="submit"
                    >
                        Зарегистрироваться
                    </button>

                </form>

                <p className="auth-switch">
                    Уже есть аккаунт?
                    <Link to="/login">Войти →</Link>
                </p>

            </div>

        </section>
    )
}

export default RegisterPage