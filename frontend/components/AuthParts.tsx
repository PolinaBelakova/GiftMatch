import { useState } from 'react'
import type { ReactNode } from 'react'
import './auth-design.css'

type AuthAsideProps = {
    variant: 'reg' | 'log'
    title: ReactNode
    text: string
}

export function AuthAside({ variant, title, text }: AuthAsideProps) {
    return (
        <section className={`auth-aside ${variant}`}>

            <div className="auth-aside-content">

                <p className="auth-eyebrow">
                    БЛИЖЕ ДРУГ К ДРУГУ
                </p>

                <h2>{title}</h2>

                <p className="auth-text">
                    {text}
                </p>

                <div className="auth-photo">
                    <img
                        src="/banner-gift.jpg"
                        alt="Подарочные коробки"
                    />
                </div>

                <div className="auth-aside-note">

                    <img
                        src="/auth-heart.svg"
                        alt=""
                    />

                    <p>
                        Меньше поисков. Больше радости.
                    </p>

                </div>

            </div>

            {variant === 'reg' && (
                <div className="auth-mobile-note">

                    <img
                        src="/auth-heart.svg"
                        alt=""
                    />

                    <div>

                        <p>Больше внимания близким.</p>

                        <small>
                            Остальное мы поможем найти.
                        </small>

                    </div>

                </div>
            )}

        </section>
    )
}

type FieldProps = {
    id: string
    label: string
    type?: 'text' | 'email' | 'password'
    placeholder: string
    value: string
    onChange: (v: string) => void
    autoComplete?: string
    error?: string
}

export function AuthField({
    id,
    label,
    type = 'text',
    placeholder,
    value,
    onChange,
    autoComplete,
    error
}: FieldProps) {

    const [visible, setVisible] = useState(false)
    const isPw = type === 'password'

    return (
        <div className="auth-field">

            <label htmlFor={id}>
                {label}
            </label>

            <input
                id={id}
                type={isPw && visible ? 'text' : type}
                placeholder={placeholder}
                value={value}
                autoComplete={autoComplete}
                onChange={e => onChange(e.target.value)}
                className={error ? 'input-error' : ''}
                aria-invalid={Boolean(error)}
                aria-describedby={
                    error ? `${id}-error` : undefined
                }
            />

            {isPw && (
                <button
                    type="button"
                    className="auth-eye"
                    aria-label={
                        visible
                            ? 'Скрыть пароль'
                            : 'Показать пароль'
                    }
                    aria-pressed={visible}
                    onClick={() => setVisible(v => !v)}
                >
                    <img
                        src="/auth-eye.svg"
                        alt=""
                    />
                </button>
            )}

            {error && (
                <p
                    id={`${id}-error`}
                    className="field-error"
                    role="alert"
                >
                    {error}
                </p>
            )}

        </div>
    )
}

export function YandexButton() {
    return null
}