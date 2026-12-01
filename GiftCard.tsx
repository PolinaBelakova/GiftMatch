
import { useContext } from 'react'
import { Link } from 'react-router'
import { FavoritesContext } from '../context/FavoritesContext'
import type { ApiGift } from '../data/gifts'

function GiftCard({ gift }: { gift: ApiGift }) {
    const { favorites, toggleFavorite } = useContext(FavoritesContext)

    return (
        <div className="gift-card">
        <div className="gift-image">
                <Link to={`/gift/${gift.id}`}>
                    <img src={gift.image} alt={gift.title} />
                </Link>

                <button
                    className="favorite-button"
                    onClick={() => toggleFavorite(gift.id)}
                >
                    {favorites.includes(gift.id) ? '♥' : '♡'}
                </button>
            </div>

            <Link to={`/gift/${gift.id}`} className="gift-info">
                <h3>{gift.title}</h3>
                <p>{gift.price.toLocaleString('ru-RU')} ₽</p>
            </Link>
        </div>
    )
}

export default GiftCard
