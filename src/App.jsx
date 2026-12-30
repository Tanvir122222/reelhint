import { Route, Routes } from 'react-router-dom';
import { AdPopupGate } from './components/AdInterstitial.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import { RegionProvider } from './context/RegionContext.jsx';
import About from './pages/About.jsx';
import Anime from './pages/Anime.jsx';
import AnimeDetail from './pages/AnimeDetail.jsx';
import Contact from './pages/Contact.jsx';
import Home from './pages/Home.jsx';
import MovieDetail from './pages/MovieDetail.jsx';
import Movies from './pages/Movies.jsx';
import NotFound from './pages/NotFound.jsx';
import Privacy from './pages/Privacy.jsx';
import Schedule from './pages/Schedule.jsx';
import Search from './pages/Search.jsx';
import Terms from './pages/Terms.jsx';

export default function App() {
  return (
    <RegionProvider>
      <ScrollToTop />
      <AdPopupGate />
      <div className="app">
        <Header />
        <main id="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/movies" element={<Movies />} />
            <Route path="/anime" element={<Anime />} />
            <Route path="/schedule" element={<Schedule />} />
            <Route path="/search" element={<Search />} />
            <Route path="/movie/:id" element={<MovieDetail />} />
            <Route path="/anime/:id" element={<AnimeDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </RegionProvider>
  );
}
