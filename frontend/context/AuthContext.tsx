import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'

export type SessionUser = {
    id: number
    email: string
    name: string
}

type Result = { ok: true } | { ok: false; error: string }

type AuthContextType = {
    user: SessionUser | null
    register: (name: string, email: string, pw: string) => Promise<Result>
    login: (email: string, pw: string) => Promise<Result>
    logout: () => void
    updateProfile: (name: string) => Promise<Result>
}

const TOKEN = 'gm_token'

export const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const AuthContext = createContext<AuthContextType | null>(null)

export function useAuth(): AuthContextType {
    const ctx = useContext(AuthContext)

    if (!ctx) {
        throw new Error('useAuth нужно использовать внутри AuthProvider')
    }

    return ctx
}

async function getProfile(token: string): Promise<SessionUser> {
    const response = await fetch('/api/users/me', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })

    if (!response.ok) {
        throw new Error('Не удалось получить профиль')
    }

    return await response.json()
}

function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<SessionUser | null>(null)

    useEffect(() => {
        const token = localStorage.getItem(TOKEN)

        if (token) {
            getProfile(token)
                .then(setUser)
                .catch(() => {
                    localStorage.removeItem(TOKEN)
                    setUser(null)
                })
        }
    }, [])

    const login: AuthContextType['login'] = async (email, pw) => {
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email.trim().toLowerCase(),
                    password: pw
                })
            })

            if (!response.ok) {
                return {
                    ok: false,
                    error: response.status === 401
                        ? 'Неверная почта или пароль.'
                        : 'Не удалось выполнить вход.'
                }
            }

            const data = await response.json()
            const profile = await getProfile(data.access_token)

            localStorage.setItem(TOKEN, data.access_token)
            setUser(profile)

            return { ok: true }

        } catch {
            return {
                ok: false,
                error: 'Ошибка соединения с сервером.'
            }
        }
    }

    const register: AuthContextType['register'] = async (name, email, pw) => {
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim().toLowerCase(),
                    password: pw
                })
            })

            if (!response.ok) {
                return {
                    ok: false,
                    error: response.status === 409
                        ? 'Эта почта уже зарегистрирована.'
                        : response.status === 422
                            ? 'Проверьте введённые данные.'
                            : 'Ошибка регистрации.'
                }
            }

            return await login(email, pw)

        } catch {
            return {
                ok: false,
                error: 'Ошибка соединения с сервером.'
            }
        }
    }

    const logout = () => {
        localStorage.removeItem(TOKEN)
        setUser(null)
    }

    const updateProfile: AuthContextType['updateProfile'] = async (name) => {
        const token = localStorage.getItem(TOKEN)

        if (!token || !user) {
            return {
                ok: false,
                error: 'Войдите в аккаунт.'
            }
        }

        if (!name.trim()) {
            return {
                ok: false,
                error: 'Введите имя.'
            }
        }

        try {
            const response = await fetch('/api/users/me', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: name.trim()
                })
            })

            if (response.status === 401) {
                logout()
                return {
                    ok: false,
                    error: 'Войдите в аккаунт повторно.'
                }
            }

            if (!response.ok) {
                return {
                    ok: false,
                    error: 'Не удалось изменить профиль.'
                }
            }

            const profile = await response.json()
            setUser(profile)

            return { ok: true }

        } catch {
            return {
                ok: false,
                error: 'Ошибка соединения с сервером.'
            }
        }
    }

    return (
        <AuthContext.Provider
            value={{ user, register, login, logout, updateProfile }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider