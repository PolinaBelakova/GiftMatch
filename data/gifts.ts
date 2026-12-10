export type ApiGift = {
    id: number
    title: string
    price: number
    category: string
    description: string
    image: string
    minAge?: number
    maxAge?: number
}
// Картинки-заглушки (эмодзи на цветном фоне). Замените на свои ссылки в поле image.
function pic(emoji: string, bg: string): string {
    const svg =
        `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='440'>` +
        `<rect width='600' height='440' fill='${bg}'/>` +
        `<text x='300' y='265' font-size='170' text-anchor='middle'>${emoji}</text></svg>`
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg)
}

export const gifts: ApiGift[] = [
    { id: 1, title: 'Мягкий плед из шерсти', price: 3200, category: 'Дом', minAge: 10, maxAge: 99, description: 'Тёплый плед для уютных вечеров. Приятен к телу и отлично сочетается с любым интерьером.', image: pic('🧣', '#eaf0e5') },
    { id: 2, title: 'Ароматическая свеча', price: 1500, category: 'Дом', minAge: 14, maxAge: 99, description: 'Свеча с нотами ванили и сандала. Создаёт атмосферу спокойствия и тепла.', image: pic('🕯️', '#f1e9dc') },
    { id: 3, title: 'Набор чайных чашек', price: 2800, category: 'Дом', minAge: 18, maxAge: 99, description: 'Две керамические чашки ручной работы в подарочной коробке.', image: pic('🍵', '#ece8f5') },
    { id: 4, title: 'Керамическая ваза', price: 2400, category: 'Для дома', minAge: 18, maxAge: 99, description: 'Лаконичная ваза для сухоцветов и свежих букетов.', image: pic('🏺', '#e3ebe6') },
    { id: 5, title: 'Фоторамка из дерева', price: 1200, category: 'Для дома', minAge: 18, maxAge: 99, description: 'Рамка для самого тёплого воспоминания. Размер 15×21 см.', image: pic('🖼️', '#f1e9dc') },
    { id: 6, title: 'Умная лампа-ночник', price: 4500, category: 'Техника', minAge: 0, maxAge: 99, description: 'Лампа с регулировкой яркости и цвета света, управляется со смартфона.', image: pic('💡', '#eaf0e5') },
    { id: 7, title: 'Беспроводные наушники', price: 7900, category: 'Техника', minAge: 12, maxAge: 99, description: 'Чистый звук, шумоподавление и до 24 часов работы с кейсом.', image: pic('🎧', '#ece8f5') },
    { id: 8, title: 'Портативная колонка', price: 5200, category: 'Техника', minAge: 8, maxAge: 99, description: 'Компактная колонка с насыщенным звуком. Защита от брызг.', image: pic('🔊', '#e3ebe6') },
    { id: 9, title: 'Набор для ухода за кожей', price: 3600, category: 'Красота', minAge: 5, maxAge: 99, description: 'Крем, сыворотка и мицеллярная вода в красивой подарочной упаковке.', image: pic('🧴', '#f1e9dc') },
    { id: 10, title: 'Масло для тела с лавандой', price: 1800, category: 'Красота', minAge: 12, maxAge: 99, description: 'Натуральное масло для расслабляющего ухода и хорошего сна.', image: pic('🌿', '#eaf0e5') },
    { id: 11, title: 'Шёлковый шарф', price: 2900, category: 'Аксессуары', minAge: 12, maxAge: 99, description: 'Нежный шарф с мягким принтом. Подходит и на шею, и в сумку.', image: pic('🧵', '#ece8f5') },
    { id: 12, title: 'Кожаный кошелёк', price: 4200, category: 'Аксессуары', minAge: 18, maxAge: 99, description: 'Аккуратный кошелёк из натуральной кожи с отделением для карт.', image: pic('👛', '#e3ebe6') },
]
