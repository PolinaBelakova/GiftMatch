import { useState, useEffect } from 'react'
import type { ApiGift } from '../data/gifts'
import { useAuth } from '../context/AuthContext'
import GiftCard from '../components/GiftCard'

type Category = {
    id: number
    name: string
}

type ProductCard = {
    id: number
    title: string
    description: string | null
    price: number
    image_urls: string[]
    is_liked: boolean
}

type RecommendationsResponse = {
    total: number
    items: ProductCard[]
}

const emptyFilters = {
    minPrice: '',
    maxPrice: '',
    categories: [] as number[],
    age: ''
}

function HomePage() {
    const [filters, setFilters] = useState(emptyFilters)
    const [applied, setApplied] = useState(emptyFilters)
    const [categoriesOpen, setCategoriesOpen] = useState(false)
    const [visibleCount, setVisibleCount] = useState(3)
    const [error, setError] = useState('')

    const { user } = useAuth()

    const [categories, setCategories] = useState<Category[]>([])
    const [filteredGifts, setFilteredGifts] = useState<ApiGift[]>([])
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(true)
    const [categoryError, setCategoryError] = useState('')
    const [requestError, setRequestError] = useState('')

    useEffect(() => {
        const controller = new AbortController()

        async function loadCategories() {
            try {
                const response = await fetch('/api/categories', {
                    signal: controller.signal
                })

                if (!response.ok) {
                    throw new Error()
                }

                setCategories(await response.json())

            } catch {
                if (!controller.signal.aborted) {
                    setCategoryError('Не удалось загрузить категории')
                }
            }
        }

        void loadCategories()

        return () => controller.abort()

    }, [])

    useEffect(() => {
        const controller = new AbortController()

        async function loadRecommendations() {
            setLoading(true)
            setRequestError('')

            try {
                const params = new URLSearchParams()

                if (applied.minPrice !== '') {
                    params.set('min_price', applied.minPrice)
                }

                if (applied.maxPrice !== '') {
                    params.set('max_price', applied.maxPrice)
                }

                if (applied.age !== '') {
                    params.set('age', applied.age)
                }

                applied.categories.forEach(id =>
                    params.append('category_ids', String(id))
                )

                params.set('limit', String(Math.min(visibleCount, 100)))

                const token = localStorage.getItem('gm_token')

                const response = await fetch(
                    `/api/recommendations?${params}`,
                    {
                        headers: token
                            ? { Authorization: `Bearer ${token}` }
                            : {},
                        signal: controller.signal
                    }
                )

                if (!response.ok) {
                    throw new Error()
                }

                const data: RecommendationsResponse = await response.json()

                if (controller.signal.aborted) {
                    return
                }

                setTotal(data.total)

                setFilteredGifts(data.items.map(item => ({
                    id: item.id,
                    title: item.title,
                    price: Number(item.price),
                    description: item.description ?? '',
                    image: item.image_urls[0] ?? '',
                    category: ''
                })))

            } catch {
                if (!controller.signal.aborted) {
                    setRequestError('Не удалось загрузить рекомендации')
                    setFilteredGifts([])
                    setTotal(0)
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        void loadRecommendations()

        return () => controller.abort()

    }, [applied, visibleCount, user?.id])

    function toggleCategory(category: number) {
        setFilters(prev => ({
            ...prev,
            categories: prev.categories.includes(category)
                ? prev.categories.filter(c => c !== category)
                : [...prev.categories, category]
        }))
    }

    function applyFilters() {
        const { minPrice, maxPrice, age } = filters

        if (
            (minPrice !== '' && Number(minPrice) < 0) ||
            (maxPrice !== '' && Number(maxPrice) < 0)
        ) {
            setError('Цена не может быть отрицательной')
            return
        }

        if (
            minPrice !== '' &&
            maxPrice !== '' &&
            Number(minPrice) > Number(maxPrice)
        ) {
            setError('Минимальная цена не должна превышать максимальную')
            return
        }

        if (
            age !== '' &&
            (!Number.isInteger(Number(age)) || Number(age) < 0)
        ) {
            setError('Введите корректный возраст')
            return
        }

        setError('')
        setApplied({ ...filters })
        setVisibleCount(3)
        setCategoriesOpen(false)
    }

    function resetFilters() {
        setFilters(emptyFilters)
        setApplied(emptyFilters)
        setError('')
        setVisibleCount(3)
        setCategoriesOpen(false)
    }

    return (
        <section className="container">

            <div className="banner home-banner">

                <div className="banner-content">

                    <p>Для тех, кто вам дорог</p>

                    <h1 className="banner-desktop-title">
                        Не просто подарок.
                        <br />
                        Ваше внимание.
                    </h1>

                    <h1 className="banner-mobile-title">
                        Тот самый
                        <br />
                        подарок.
                    </h1>

                    <p>
                        Находим то, что хочется подарить.
                    </p>

                </div>

                <img
                    className="banner-photo"
                    src="/banner-gift.jpg"
                    alt="Подарочные коробки"
                />

            </div>

            <div className="filters">

                <div className="filter-field">

                    <label>Цена, ₽</label>

                    <div className="price-range">

                        <input
                            type="number"
                            min="0"
                            placeholder="От"
                            value={filters.minPrice}
                            onChange={e => setFilters(prev => ({
                                ...prev,
                                minPrice: e.target.value
                            }))}
                        />

                        <input
                            type="number"
                            min="0"
                            placeholder="До"
                            value={filters.maxPrice}
                            onChange={e => setFilters(prev => ({
                                ...prev,
                                maxPrice: e.target.value
                            }))}
                        />

                    </div>

                </div>

                <div className="filter-field category-field">

                    <label>Категории</label>

                    <button
                        type="button"
                        className="category-select"
                        aria-expanded={categoriesOpen}
                        onClick={() =>
                            setCategoriesOpen(!categoriesOpen)
                        }
                    >

                        {filters.categories.length
                            ? `Выбрано: ${filters.categories.length}`
                            : 'Все категории'}

                        <span>⌄</span>

                    </button>

                    {categoriesOpen && (
                        <div className="category-dropdown">

                            {categories.map(category => (
                                <label key={category.id}>

                                    <input
                                        type="checkbox"
                                        checked={
                                            filters.categories.includes(
                                                category.id
                                            )
                                        }
                                        onChange={() =>
                                            toggleCategory(category.id)
                                        }
                                    />

                                    {category.name}

                                </label>
                            ))}

                        </div>
                    )}

                </div>

                <div className="filter-field">

                    <label>Возраст получателя</label>

                    <input
                        type="number"
                        min="0"
                        placeholder="Необязательно"
                        value={filters.age}
                        onChange={e => setFilters(prev => ({
                            ...prev,
                            age: e.target.value
                        }))}
                    />

                </div>

                <button
                    className="main-button filter-submit"
                    onClick={applyFilters}
                >
                    Найти подарок
                </button>

                <div className="filter-bottom">

                    <button
                        className="reset-button"
                        onClick={resetFilters}
                    >
                        Сбросить фильтры
                    </button>

                    <span>Все фильтры необязательны</span>

                </div>

                {(error || categoryError) && (
                    <p className="filter-error" role="alert">
                        {error || categoryError}
                    </p>
                )}

            </div>

            <div className="section-title">

                <div>

                    <h2>С любовью подобрано</h2>

                    <p>Маленькие радости большого смысла</p>

                </div>

                <span>
                    Найдено: {total}
                </span>

            </div>

            {loading ? (

                <p>Загрузка подарков...</p>

            ) : requestError ? (

                <p className="filter-error" role="alert">
                    {requestError}
                </p>

            ) : filteredGifts.length > 0 ? (

                <div className="gift-grid">

                    {filteredGifts.map(gift => (
                        <GiftCard
                            key={gift.id}
                            gift={gift}
                        />
                    ))}

                </div>

            ) : (

                <div className="empty-block">

                    <h2>Подарки не найдены</h2>

                    <p>
                        Попробуйте изменить параметры поиска
                        или сбросить фильтры.
                    </p>

                    <button
                        className="main-button"
                        onClick={resetFilters}
                    >
                        Сбросить фильтры
                    </button>

                </div>

            )}

            {!loading &&
                !requestError &&
                visibleCount < Math.min(total, 100) && (

                    <button
                        className="load-more"
                        onClick={() =>
                            setVisibleCount(prev => prev + 3)
                        }
                    >
                        Показать ещё
                    </button>

                )}

        </section>
    )
}

export default HomePage