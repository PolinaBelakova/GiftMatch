
import { useContext } from 'react'
import { useParams, Link } from 'react-router'
import { gifts } from '../data/gifts'
import { FavoritesContext } from '../context/FavoritesContext'
import GiftCard from '../components/GiftCard'

function GiftDetailPage() {
    const { id } = useParams<{ id: string }>()
    const { favorites, toggleFavorite } = useContext(FavoritesContext)

    const gift = gifts.find(item => item.id === Number(id))

    if (!gift) return <p>Подарок не найден</p>

    const similarGifts = gifts.filter(item =>
        item.category === gift.category && item.id !== gift.id
    )

    return (
        <section className="container">

            <Link to="/" className="back-link">
                ← На главную
            </Link>

            <div className="detail-card">
                <img src={gift.image} alt={gift.title} />

                <div className="detail-info">
                    <p>{gift.category}</p>
                    <h1>{gift.title}</h1>

                    <h2>{gift.price.toLocaleString('ru-RU')} ₽</h2>

                    <p>{gift.description}</p>

                    <button
                        className="main-button"
                        onClick={() => toggleFavorite(gift.id)}
                    >
                        {favorites.includes(gift.id)
                            ? 'Удалить из избранного'
                            : 'Добавить в избранное'}
                    </button>
                </div>
            </div>

            <h2>Похожие подарки</h2>

            <div className="gift-grid">
                {similarGifts.map(item => (
                    <GiftCard key={item.id} gift={item} />
                ))}
            </div>

        </section>
    )
}

export default GiftDetailPage
