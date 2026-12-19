import { createContext, useState, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import type { ApiGift } from '../data/gifts'
import { useAuth } from './AuthContext'

type ProductCard = {
    id: number
    title: string
    description: string | null
    price: number
    image_urls: string[]
    is_liked: boolean
}

type FavoritesContextType = {
    favorites: number[]
    favoriteGifts: ApiGift[]
    loading: boolean
    error: string
    toggleFavorite: (id: number) => Promise<void>
}

export const FavoritesContext = createContext<FavoritesContextType>({
    favorites: [],
    favoriteGifts: [],
    loading: false,
    error: '',
    toggleFavorite: async () => {}
})

async function getFavorites(token: string, signal?: AbortSignal): Promise<ApiGift[]> {
    const response = await fetch('/api/favorites', {
        headers: {
            Authorization: `Bearer ${token}`
        },
        signal
    })

    if (!response.ok) {
        throw new Error('Не удалось загрузить избранное')
    }

    const products: ProductCard[] = await response.json()

    return products.map(product => ({
        id: product.id,
        title: product.title,
        description: product.description ?? '',
        price: Number(product.price),
        image: product.image_urls[0] ?? '',
        category: ''
    }))
}

function FavoritesProvider({ children }: { children: ReactNode }) {
    const { user, logout } = useAuth()

    const [favoriteGifts, setFavoriteGifts] = useState<ApiGift[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const updating = useRef(false)
    const userId = user?.id

    const favorites = favoriteGifts.map(gift => gift.id)

    useEffect(() => {
        setFavoriteGifts([])
        setError('')
        setLoading(false)

        const token = localStorage.getItem('gm_token')

        if (!userId || !token) {
            return
        }

        const controller = new AbortController()

        setLoading(true)

        getFavorites(token, controller.signal)
            .then(products => {
                if (!controller.signal.aborted) {
                    setFavoriteGifts(products)
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setError('Не удалось загрузить избранное')
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            })

        return () => controller.abort()

    }, [userId])

    const toggleFavorite = async (id: number) => {
        const token = localStorage.getItem('gm_token')

        if (!user || !token) {
            alert('Войдите в аккаунт')
            return
        }

        if (loading || updating.current) {
            return
        }

        updating.current = true

        const isFavorite = favorites.includes(id)

        try {
            const response = await fetch(`/api/feedback/${id}`, {
                method: isFavorite ? 'DELETE' : 'PUT',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            if (localStorage.getItem('gm_token') !== token) {
                return
            }

            if (response.status === 401) {
                logout()
                alert('Войдите в аккаунт повторно')
                return
            }

            if (!response.ok) {
                throw new Error('Не удалось изменить избранное')
            }

            const products = await getFavorites(token)

            if (localStorage.getItem('gm_token') === token) {
                setFavoriteGifts(products)
                setError('')
            }

        } catch {
            if (localStorage.getItem('gm_token') === token) {
                alert('Не удалось выполнить операцию. Обновите страницу.')
            }
        } finally {
            updating.current = false
        }
    }

    return (
        <FavoritesContext.Provider value={{
            favorites,
            favoriteGifts,
            loading,
            error,
            toggleFavorite
        }}>
            {children}
        </FavoritesContext.Provider>
    )
}

export default FavoritesProvider