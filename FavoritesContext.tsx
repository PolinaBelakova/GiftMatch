
import { createContext, useState } from 'react'
import type { ReactNode } from 'react'

type FavoritesContextType = {
    favorites: number[];
    toggleFavorite: (id: number) => void;
}

export const FavoritesContext = createContext<FavoritesContextType>({
    favorites: [],
    toggleFavorite: () => {}
})

function FavoritesProvider({ children }: { children: ReactNode }) {
    const [favorites, setFavorites] = useState<number[]>(() => {
        const saved = localStorage.getItem('favorites')
        return saved ? JSON.parse(saved) : []
    })

    const toggleFavorite = (id: number) => {
        const newFavorites = favorites.includes(id)
            ? favorites.filter(item => item !== id)
            : [...favorites, id]

        setFavorites(newFavorites)
        localStorage.setItem('favorites', JSON.stringify(newFavorites))
    }

    return (
        <FavoritesContext.Provider value={{ favorites, toggleFavorite }}>
            {children}
        </FavoritesContext.Provider>
    )
}

export default FavoritesProvider
