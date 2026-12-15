import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'

type StoredUser = { name: string; pw: string }
type Users = Record<string, StoredUser>
export type SessionUser = { email: string; name: string }
type Result = { ok: true } | { ok: false; error: string }

type AuthContextType = {
    user: SessionUser | null
    register: (name: string, email: string, pw: string) => Promise<Result>
    login: (email: string, pw: string) => Promise<Result>
    logout: () => void
    updateProfile: (name: string, email: string) => Result
}

const USERS = 'gm_users'
const SESSION = 'gm_session'
export const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function ld<T>(key: string, fallback: T): T {
    try {
        const v = localStorage.getItem(key)
        return v ? (JSON.parse(v) as T) : fallback
    } catch {
        return fallback
    }
}

function sv(key: string, value: unknown) {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* ignore */ }
}

async function hashPw(s: string): Promise<string> {
    try {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
        return Array.from(new Uint8Array(buf)).map(x => x.toString(16).padStart(2, '0')).join('')
    } catch {
        return s
    }
}

const AuthContext = createContext<AuthContextType | null>(null)

export function useAuth(): AuthContextType {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth нужно использовать внутри AuthProvider')
    return ctx
}

function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<SessionUser | null>(() => {
        const email = ld<string | null>(SESSION, null)
        const stored = email ? ld<Users>(USERS, {})[email] : undefined
        return email && stored ? { email, name: stored.name } : null
    })

    const register: AuthContextType['register'] = async (name, email, pw) => {
        const key = email.trim().toLowerCase()
        const users = ld<Users>(USERS, {})
        if (users[key]) return { ok: false, error: 'Эта почта уже зарегистрирована. Войдите.' }
        users[key] = { name: name.trim(), pw: await hashPw(pw) }
        sv(USERS, users)
        sv(SESSION, key)
        setUser({ email: key, name: name.trim() })
        return { ok: true }
    }

    const login: AuthContextType['login'] = async (email, pw) => {
        const key = email.trim().toLowerCase()
        const stored = ld<Users>(USERS, {})[key]
        if (!stored || stored.pw !== (await hashPw(pw))) {
            return { ok: false, error: 'Неверная почта или пароль.' }
        }
        sv(SESSION, key)
        setUser({ email: key, name: stored.name })
        return { ok: true }
    }

    const logout = () => {
        try { localStorage.removeItem(SESSION) } catch { /* ignore */ }
        setUser(null)
    }

    const updateProfile: AuthContextType['updateProfile'] = (name, email) => {
        if (!user) return { ok: false, error: 'Войдите в аккаунт.' }
        const key = email.trim().toLowerCase()
        if (!name.trim()) return { ok: false, error: 'Введите имя.' }
        if (!MAIL.test(key)) return { ok: false, error: 'Проверьте адрес почты.' }
        const users = ld<Users>(USERS, {})
        if (key !== user.email && users[key]) {
            return { ok: false, error: 'Эта почта уже занята.' }
        }
        const record = { ...users[user.email], name: name.trim() }
        delete users[user.email]
        users[key] = record
        sv(USERS, users)
        sv(SESSION, key)
        setUser({ email: key, name: name.trim() })
        return { ok: true }
    }

    return (
        <AuthContext.Provider value={{ user, register, login, logout, updateProfile }}>
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider
