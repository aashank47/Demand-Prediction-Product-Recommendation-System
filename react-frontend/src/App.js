import { useState }       from "react"
import { useAuth }        from "./context/AuthContext"
import Navbar             from "./components/Navbar"
import Sidebar            from "./components/Sidebar"
import Dashboard          from "./components/Dashboard"
import DemandPredictor    from "./components/DemandPredictor"
import ProductRecommender from "./components/ProductRecommender"
import UserRecommender    from "./components/UserRecommender"
import ModelInfo          from "./components/ModelInfo"
import Login              from "./components/Login"
import Register           from "./components/Register"
import AdminPanel         from "./components/AdminPanel"
import Marketplace        from "./components/Marketplace"
import Cart               from "./components/Cart"
import Checkout           from "./components/Checkout"
import OrderHistory       from "./components/OrderHistory"
import "./index.css"

function App() {
    const { user }                       = useAuth()
    const [activePage,  setActivePage]   = useState("home")
    const [authPage,    setAuthPage]     = useState("login")
    const [sidebarOpen, setSidebarOpen]  = useState(false)

    if (!user) {
        return authPage === "login"
            ? <Login
                onSwitch={()  => setAuthPage("register")}
                onSuccess={() => setActivePage("home")}
              />
            : <Register
                onSwitch={()  => setAuthPage("login")}
                onSuccess={() => setActivePage("home")}
              />
    }

    const renderPage = () => {
        switch (activePage) {
            case "home":        return <Dashboard setActivePage={setActivePage} />
            case "marketplace": return <Marketplace onNavigate={setActivePage} />
            case "demand":      return <DemandPredictor onNavigate={setActivePage} />
            case "recommend":   return <ProductRecommender onNavigate={setActivePage} />
            case "user":        return <UserRecommender onNavigate={setActivePage} />
            case "model":       return <ModelInfo />
            case "cart":        return <Cart onNavigate={setActivePage} />
            case "checkout":    return <Checkout onNavigate={setActivePage} />
            case "orders":      return <OrderHistory onNavigate={setActivePage} />
            case "admin":       return <AdminPanel />
            default:            return <Dashboard setActivePage={setActivePage} />
        }
    }

    return (
        <div>
            <Navbar
                activePage={activePage}
                setActivePage={setActivePage}
                onToggleSidebar={() => setSidebarOpen(prev => !prev)}
                user={user}
            />
            <Sidebar
                activePage={activePage}
                setActivePage={setActivePage}
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />
            <main style={{ padding:"32px" }}>
                {renderPage()}
            </main>
        </div>
    )
}

export default App