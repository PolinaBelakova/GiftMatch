import { Routes, Route } from 'react-router'
import Layout from './Layout'

import HomePage from './pages/HomePage'
import ProfilePage from './pages/ProfilePage'
import FavoritesPage from './pages/FavoritesPage'
import GiftDetailPage from './pages/GiftDetailPage'
import RegisterPage from './pages/RegisterPage'
import LoginPage from './pages/LoginPage'

import RequireAuth from './components/RequireAuth'
import FavoritesProvider from './context/FavoritesContext'
import AuthProvider from './context/AuthContext'

function App() {
    return (
        <AuthProvider>
            <FavoritesProvider>
                <Routes>
                    <Route element={<Layout />}>

                        <Route path='/' element={<HomePage />} />
                        <Route path='/register' element={<RegisterPage />} />
                        <Route path='/login' element={<LoginPage />} />

                        <Route element={<RequireAuth />}>
                            <Route path='/profile' element={<ProfilePage />} />
                            <Route path='/favorites' element={<FavoritesPage />} />
                        </Route>

                        <Route path='/gift/:id' element={<GiftDetailPage />} />

                        <Route path='*' element={<h2 className="container">Not found</h2>} />

                    </Route>
                </Routes>
            </FavoritesProvider>
        </AuthProvider>
    )
}

export default App