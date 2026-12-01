import { useState } from 'react'
import type { ReactNode } from 'react'

export function AuthAside({ variant, title, text }: { variant: 'reg' | 'log'; title: ReactNode; text: string }) {
    return (
        <section className={`auth-aside ${variant}`}>
            <p className="auth-eyebrow">БЛИЖЕ ДРУГ К ДРУГУ</p>
            <h2>{title}</h2>
            <p className="auth-text">{text}</p>
            <div className="auth-photo" aria-hidden="true">
                <div className="auth-box" />
                <div className="auth-box green" />
            </div>
            <p>♡ Меньше поисков. Больше радости.</p>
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
}

export function AuthField({ id, label, type = 'text', placeholder, value, onChange, autoComplete }: FieldProps) {
    const [visible, setVisible] = useState(false)
    const isPw = type === 'password'
    return (
        <div className="auth-field">
            <label htmlFor={id}>{label}</label>
            <input
                id={id}
                type={isPw && visible ? 'text' : type}
                placeholder={placeholder}
                value={value}
                autoComplete={autoComplete}
                onChange={e => onChange(e.target.value)}
            />
            {isPw && (
                <button
                    type="button"
                    className="auth-eye"
                    aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
                    onClick={() => setVisible(v => !v)}
                >
                    👁
                </button>
            )}
        </div>
    )
}

export function YandexButton() {
    return (
        <>
            <div className="auth-or">или</div>
            <button className="auth-ghost" type="button">Продолжить с Яндекс ID</button>
        </>
    )
}
