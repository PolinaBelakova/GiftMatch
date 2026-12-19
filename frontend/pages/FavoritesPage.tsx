import { useContext } from 'react'
import { Link } from 'react-router'
import { FavoritesContext } from '../context/FavoritesContext'
import GiftCard from '../components/GiftCard'

function FavoritesPage() {
    const { favoriteGifts, loading, error } = useContext(FavoritesContext)

    return (
        <section className="container">

            <div className="section-title">
                <div>
                    <h1>Избранное</h1>
                    <p>Ваши любимые идеи подарков</p>
                </div>

                <span>
                    Подарков: {favoriteGifts.length}
                </span>
            </div>

            {loading ? (
                <p>Загрузка избранного...</p>
            ) : error ? (
                <p className="auth-error">{error}</p>
            ) : favoriteGifts.length > 0 ? (
                <div className="gift-grid">
                    {favoriteGifts.map(gift => (
                        <GiftCard
                            key={gift.id}
                            gift={gift}
                        />
                    ))}
                </div>
            ) : (
                <div className="empty-block">

                    <div className="empty-icon">
                        ♡
                    </div>

                    <h2>Здесь пока пусто</h2>

                    <p>
                        Добавляйте понравившиеся подарки
                        в избранное, чтобы не потерять
                        хорошие идеи.
                    </p>

                    <Link
                        to="/"
                        className="main-button"
                    >
                        Найти подарок
                    </Link>

                </div>
            )}

        </section>
    )
}

export default FavoritesPage