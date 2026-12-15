import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router'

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

    const [gift, setGift] = useState<ProductDetail | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const controller = new AbortController()

        async function loadGift() {
            setLoading(true)
            setError('')
            setGift(null)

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
                setGift(data)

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

    if (loading) return <p>Загрузка...</p>

    if (error) return <p>{error}</p>

    if (!gift) return <p>Подарок не найден</p>

    return (
        <section className="container">

            <Link to="/" className="back-link">
                ← На главную
            </Link>

            <div className="detail-card">

                {gift.image_urls.length > 0 && (
                    <img
                        src={gift.image_urls[0]}
                        alt={gift.title}
                    />
                )}

                <div className="detail-info">

                    <h1>{gift.title}</h1>

                    <h2>
                        {gift.price.toLocaleString('ru-RU')} ₽
                    </h2>

                    <p>{gift.description}</p>

                    <a
                        className="main-button"
                        href={gift.affiliate_url}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Перейти к товару
                    </a>

                    <button
                        className="main-button"
                        disabled
                    >
                        {gift.is_liked
                            ? 'В избранном'
                            : 'Добавить в избранное'}
                    </button>

                </div>
            </div>

        </section>
    )
}

export default GiftDetailPage