
import { useContext } from 'react'
import { gifts } from '../data/gifts'
import { FavoritesContext } from '../context/FavoritesContext'
import GiftCard from '../components/GiftCard'

function FavoritesPage() {
    const { favorites } = useContext(FavoritesContext)

    const favoriteGifts = gifts.filter(gift =>
        favorites.includes(gift.id)
    )

    return (
        <section className="container">

            <h1>Избранное</h1>
            <p>Ваши любимые идеи подарков</p>

            {favoriteGifts.length > 0 ? (
                <div className="gift-grid">
                    {favoriteGifts.map(gift => (
                        <GiftCard key={gift.id} gift={gift} />
                    ))}
                </div>
            ) : (
                <div className="empty-block">
                    <h2>Здесь пока пусто ♡</h2>
                    <p>Добавляйте понравившиеся подарки в избранное.</p>
                </div>
            )}

        </section>
    )
}

export default FavoritesPage
