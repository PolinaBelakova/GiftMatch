import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

function ProfilePage() {
    const { user, updateProfile } = useAuth()
    const [name, setName] = useState(user?.name ?? '')
    const [email, setEmail] = useState(user?.email ?? '')
    const [saved, setSaved] = useState(false)
    const [error, setError] = useState('')

    const saveProfile = () => {
        const res = updateProfile(name, email)
        if (res.ok) {
            setError('')
            setSaved(true)
        } else {
            setSaved(false)
            setError(res.error)
        }
    }

    return (
        <section className="container">

            <h1>Ваш маленький мир подарков</h1>
            <p>Здесь всё о вас и тех, кто вам дорог.</p>

            <div className="profile-card">

                <div className="profile-avatar">
                    <div>👩🏻</div>
                    <h3>{user?.name}</h3>
                    <p>{user?.email}</p>
                </div>

                <div className="profile-form">
                    <h2>Личные данные</h2>
                    <p>Измените информацию о себе.</p>

                    
                <label htmlFor="profile-name">
                    Имя и фамилия
                </label>

                    <input
                    id="profile-name"autoComplete="name"value={name}
                        onChange={e => {
                            setName(e.target.value)
                            setSaved(false)
                        }}
                    />

                    <label htmlFor="profile-email">Электронная почта</label>

                    <input id="profile-email"autoComplete="email"type="email"
                        value={email}
                        onChange={e => {
                            setEmail(e.target.value)
                            setSaved(false)
                        }}
                    />

                    <button
                        className="main-button"
                        onClick={saveProfile}
                    >
                        Сохранить изменения
                    </button>

                    {saved && (
                    <p className="profile-success" role="status">Изменения сохранены!</p>
                    )}
                    {error && <p className="auth-error">{error}</p>}
                </div>

            </div>

        </section>
    )
}

export default ProfilePage
