import { useState } from 'react'
import { gifts } from '../data/gifts'
import GiftCard from '../components/GiftCard'

const emptyFilters = {
    minPrice: '',
    maxPrice: '',
    categories: [] as string[],
    age: ''
}

function HomePage() {
    const [filters, setFilters] = useState(emptyFilters)
    const [applied, setApplied] = useState(emptyFilters)
    const [categoriesOpen, setCategoriesOpen] = useState(false)
    const [visibleCount, setVisibleCount] = useState(3)
    const [error, setError] = useState('')

    const categories = [...new Set(
        gifts.map(gift => gift.category)
    )]

    const filteredGifts = gifts.filter(gift =>
        (applied.minPrice === '' ||
            gift.price >= Number(applied.minPrice)) &&

        (applied.maxPrice === '' ||
            gift.price <= Number(applied.maxPrice)) &&

        (applied.categories.length === 0 ||
            applied.categories.includes(gift.category)) &&

        (applied.age === '' ||
            (
                gift.minAge !== undefined &&
                gift.maxAge !== undefined &&
                Number(applied.age) >= gift.minAge &&
                Number(applied.age) <= gift.maxAge
            ))
    )

    function toggleCategory(category: string) {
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

            <div className="banner">
                <div>
                    <p>ПОДАРКИ СО СМЫСЛОМ</p>

                    <h1>
                        Не просто подарок.
                        <br />
                        Ваше внимание.
                    </h1>

                    <p>
                        Находим то, что хочется подарить.
                    </p>
                </div>

                <div className="banner-icon">🎁</div>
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
                                <label key={category}>
                                    <input
                                        type="checkbox"
                                        checked={
                                            filters.categories.includes(category)
                                        }
                                        onChange={() =>
                                            toggleCategory(category)
                                        }
                                    />

                                    {category}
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

                {error && (
                    <p className="filter-error" role="alert">
                        {error}
                    </p>
                )}
            </div>

            <div className="section-title">
                <div>
                    <h2>С любовью подобрано</h2>
                    <p>Маленькие радости большого смысла</p>
                </div>

                <span>
                    Найдено: {filteredGifts.length}
                </span>
            </div>

            {filteredGifts.length > 0 ? (
                <div className="gift-grid">
                    {filteredGifts
                        .slice(0, visibleCount)
                        .map(gift => (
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

            {visibleCount < filteredGifts.length && (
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