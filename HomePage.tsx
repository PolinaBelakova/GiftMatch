
import { useState } from 'react'
import { gifts } from '../data/gifts'
import GiftCard from '../components/GiftCard'

function HomePage() {
    const [search, setSearch] = useState('')
    const [category, setCategory] = useState('Все')
    const [maxPrice, setMaxPrice] = useState('10000')

    const filteredGifts = gifts.filter(gift =>
        gift.title.toLowerCase().includes(search.toLowerCase()) &&
        (category === 'Все' || gift.category === category) &&
        gift.price <= Number(maxPrice)
    )

    return (
        <section className="container">

            <div className="banner">
                <div>
                    <p>ПОДАРКИ СО СМЫСЛОМ</p>
                    <h1>Не просто подарок.<br />Ваше внимание.</h1>
                    <p>Находим то, что хочется подарить.</p>
                </div>
                <div className="banner-icon">🎁</div>
            </div>

            <div className="search-block">
                <input
                    type="text"
                    placeholder="Что порадует вашего человека?"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                >
                    <option value="Все">Все категории</option>
                    <option value="Дом">Дом</option>
                    <option value="Для дома">Для дома</option>
                    <option value="Техника">Техника</option>
                    <option value="Красота">Красота</option>
                    <option value="Аксессуары">Аксессуары</option>
                </select>

                <select
                    value={maxPrice}
                    onChange={e => setMaxPrice(e.target.value)}
                >
                    <option value="2000">До 2 000 ₽</option>
                    <option value="3000">До 3 000 ₽</option>
                    <option value="5000">До 5 000 ₽</option>
                    <option value="10000">До 10 000 ₽</option>
                </select>
            </div>

            <div className="section-title">
                <div>
                    <h2>С любовью подобрано</h2>
                    <p>Маленькие радости большого смысла</p>
                </div>
                <span>{filteredGifts.length} подарков</span>
            </div>

            <div className="gift-grid">
                {filteredGifts.length > 0 ? (
                    filteredGifts.map(gift => (
                        <GiftCard key={gift.id} gift={gift} />
                    ))
                ) : (
                    <p>Подарки не найдены</p>
                )}
            </div>

        </section>
    )
}

export default HomePage
