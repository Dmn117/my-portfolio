import './App.css'
import Footer from './components/footer/footer.tsx';
import Header from './components/header/header.tsx';
import Home from './features/home/home.tsx';

function App() {
    return (
        <>
            <Header />
        
            <main>
                <Home />
            </main>

            <Footer />
        </>
    )
}

export default App
