import { useState, useEffect, useContext } from 'react'
import { useParams } from 'react-router'
import { FavoritesContext } from '../context/FavoritesContext'

type ProductDetail = {
    id: number
    title: string
    description: string | null
    price: number
    image_urls: string[]
    is_liked: boolean
    affiliate_url: string
}

function GiftDetailPage() {
    const { id } = useParams<{ id: string }>()
    const { favorites, toggleFavorite } = useContext(FavoritesContext)

    const [gift, setGift] = useState<ProductDetail | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [imageIndex, setImageIndex] = useState(0)

    useEffect(() => {
        const controller = new AbortController()

        async function loadGift() {
            setLoading(true)
            setError('')
            setGift(null)
            setImageIndex(0)

            try {
                const token = localStorage.getItem('gm_token')

                const response = await fetch(`/api/products/${id}`, {
                    headers: token
                        ? { Authorization: `Bearer ${token}` }
                        : {},
                    signal: controller.signal
                })

                if (response.status === 404) {
                    setError('Подарок не найден')
                    return
                }

                if (!response.ok) {
                    throw new Error('Ошибка загрузки товара')
                }

                const data = await response.json()

                if (!controller.signal.aborted) {
                    setGift(data)
                }

            } catch {
                if (!controller.signal.aborted) {
                    setError('Не удалось загрузить подарок')
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        loadGift()

        return () => controller.abort()
    }, [id])

    if (loading) {
        return <p className="container">Загрузка...</p>
    }

    if (error) {
        return <p className="container">{error}</p>
    }

    if (!gift) {
        return <p className="container">Подарок не найден</p>
    }

    const isFavorite = favorites.includes(gift.id)
    const imageCount = gift.image_urls.length

    return (
        <section className="container">

            <div className="product-detail">

                <div className="product-detail-info">

                    <h1>{gift.title}</h1>

                    <p className="product-description">
                        {gift.description}
                    </p>

                    <p className="product-price">
                        Цена: {Number(gift.price).toLocaleString('ru-RU')} ₽
                    </p>

                    <a
                        className="main-button product-shop-button"
                        href={gift.affiliate_url}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Перейти в магазин
                    </a>

                    <div className="product-note">
                        <span aria-hidden="true">♡</span>
                        <p>Меньше поисков. Больше радости.</p>
                    </div>

                </div>

                <div className="product-gallery">

                    <div className="product-photo">

                        {imageCount > 0 ? (
                            <img
                                src={gift.image_urls[imageIndex]}
                                alt={gift.title}
                            />
                        ) : (
                            <div className="product-no-photo">
                                Нет фотографии
                            </div>
                        )}

                        <button
                            type="button"
                            className={`favorite-button product-heart ${
                                isFavorite ? 'selected' : ''
                            }`}
                            aria-pressed={isFavorite}
                            aria-label={
                                isFavorite
                                    ? 'Удалить из избранного'
                                    : 'Добавить в избранное'
                            }
                            onClick={() => toggleFavorite(gift.id)}
                        >
                            {isFavorite ? '♥' : '♡'}
                        </button>

                    </div>

                    {imageCount > 1 && (
                        <div className="product-gallery-controls">

                            <button
                                type="button"
                                aria-label="Предыдущая фотография"
                                onClick={() =>
                                    setImageIndex(prev =>
                                        (prev - 1 + imageCount) % imageCount
                                    )
                                }
                            >
                                ‹
                            </button>

                            <span>
                                {imageIndex + 1} / {imageCount}
                            </span>

                            <button
                                type="button"
                                aria-label="Следующая фотография"
                                onClick={() =>
                                    setImageIndex(prev =>
                                        (prev + 1) % imageCount
                                    )
                                }
                            >
                                ›
                            </button>

                        </div>
                    )}

                </div>

            </div>

        </section>
    )
}

export default GiftDetailPage