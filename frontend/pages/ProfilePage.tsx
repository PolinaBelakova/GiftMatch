import { useState, useEffect } from 'react'
import type { FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import './profile-design.css'

function ProfilePage() {
    const { user, updateProfile } = useAuth()

    const [name, setName] = useState(user?.name ?? '')
    const [saved, setSaved] = useState(false)
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        setName(user?.name ?? '')
    }, [user?.name])

    const saveProfile = async (e: FormEvent) => {
        e.preventDefault()

        setSaved(false)
        setError('')
        setSaving(true)

        try {
            const res = await updateProfile(name)

            if (res.ok) {
                setSaved(true)
            } else {
                setError(res.error)
            }
        } finally {
            setSaving(false)
        }
    }

    return (
        <section className="container profile-page">

            <h1>Ваш маленький мир подарков</h1>

            <p>Здесь всё о вас и тех, кто вам дорог.</p>

            <form
                className="profile-settings"
                onSubmit={saveProfile}
            >

                <div className="profile-settings-panel">

                    <h2>Личные данные</h2>

                    <label htmlFor="profile-name">
                        Имя
                    </label>

                    <input
                        id="profile-name"
                        autoComplete="name"
                        value={name}
                        onChange={e => {
                            setName(e.target.value)
                            setSaved(false)
                            setError('')
                        }}
                    />

                    <label htmlFor="profile-email">
                        Электронная почта
                    </label>

                    <input
                        id="profile-email"
                        type="email"
                        value={user?.email ?? ''}
                        readOnly
                    />

                </div>

                <div className="profile-actions">

                    <button
                        type="submit"
                        className="main-button"
                        disabled={saving}
                    >
                        {saving
                            ? 'Сохранение...'
                            : 'Сохранить изменения'}
                    </button>

                </div>

                {saved && (
                    <p className="profile-success" role="status">
                        Изменения сохранены!
                    </p>
                )}

                {error && (
                    <p className="auth-error" role="alert">
                        {error}
                    </p>
                )}

            </form>

        </section>
    )
}

export default ProfilePage