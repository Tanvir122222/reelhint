import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdSlot from '../components/AdSlot.jsx';
import { AnimeCard, MovieCard } from '../components/MediaCard.jsx';
import { EmptyState, ErrorState, GridSkeleton } from '../components/States.jsx';
import { IconArrowRight, IconSearch, IconSparkles } from '../components/Icons.jsx';
import { useRegion } from '../context/RegionContext.jsx';
import { searchAnime, searchMovies, getTrendingAnime, getTrendingMovies } from '../lib/api.js';
import { useAsync, useDocumentTitle } from '../lib/hooks.js';

const SUGGESTED_TERMS = ['Dune', 'One Piece', 'Spider-Man', 'Frieren', 'Oppenheimer', 'Demon Slayer'];

function SearchForm({ initialValue, onSubmit }) {
  const [value, setValue] = useState(initialValue || '');

  useEffect(() => {
    setValue(initialValue || '');
  }, [initialValue]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(value.trim());
  };

  return (
    <form className="search-form" role="search" onSubmit={handleSubmit}>
      <IconSearch size={21} />
      <label className="sr-only" htmlFor="search-page-input">
        Search movies and anime
      </label>
      <input
        id="search-page-input"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search for a movie or anime…"
        autoComplete="off"
        enterKeyHint="search"
      />
      <button type="submit" className="btn btn-primary">
        Search
        <IconArrowRight size={17} />
      </button>
    </form>
  );
}

function SearchDiscovery({ onPick }) {
  const trendingMovies = useAsync(() => getTrendingMovies('week'), []);
  const trendingAnime = useAsync(() => getTrendingAnime(), []);

  return (
    <div className="search-discovery">
      <div className="search-suggestions">
        <span className="suggestions-label">Try a search</span>
        <div className="suggestion-chips">
          {SUGGESTED_TERMS.map((term) => (
            <button key={term} type="button" className="filter-chip" onClick={() => onPick(term)}>
              {term}
            </button>
          ))}
        </div>
      </div>

      <section className="search-section" aria-labelledby="search-trending-movies">
        <div className="section-head">
          <div className="section-head-copy">
            <span className="eyebrow">Popular right now</span>
            <h2 id="search-trending-movies">Trending movies</h2>
          </div>
        </div>
        {trendingMovies.loading ? (
          <GridSkeleton count={6} />
        ) : trendingMovies.error ? (
          <ErrorState message={trendingMovies.error.message} onRetry={trendingMovies.reload} compact />
        ) : (
          <div className="card-grid">
            {trendingMovies.data.slice(0, 12).map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </section>

      <AdSlot type="responsive" className="search-ad" />
      <AdSlot type="native" className="search-ad" />

      <section className="search-section" aria-labelledby="search-trending-anime">
        <div className="section-head">
          <div className="section-head-copy">
            <span className="eyebrow">
              <IconSparkles size={14} /> Popular right now
            </span>
            <h2 id="search-trending-anime">Trending anime</h2>
          </div>
        </div>
        {trendingAnime.loading ? (
          <GridSkeleton count={6} />
        ) : trendingAnime.error ? (
          <ErrorState message={trendingAnime.error.message} onRetry={trendingAnime.reload} compact />
        ) : (
          <div className="card-grid">
            {trendingAnime.data.slice(0, 12).map((anime) => (
              <AnimeCard key={anime.id} anime={anime} />
            ))}
          </div>
        )}
      </section>

      <AdSlot type="banner" className="search-ad" />
      <AdSlot type="direct" className="search-ad" />
    </div>
  );
}

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { region, regionInfo } = useRegion();
  const query = (searchParams.get('q') || '').trim();
  const hasQuery = query.length > 0;

  useDocumentTitle(hasQuery ? `Search: ${query}` : 'Search movies & anime');

  const movieResults = useAsync(async () => {
    if (!hasQuery) return [];
    return searchMovies(query, region);
  }, [query, region]);

  const animeResults = useAsync(async () => {
    if (!hasQuery) return [];
    return searchAnime(query);
  }, [query]);

  const runSearch = (nextQuery) => {
    const next = new URLSearchParams(searchParams);
    if (nextQuery) next.set('q', nextQuery);
    else next.delete('q');
    setSearchParams(next);
  };

  const movieCount = movieResults.data?.length || 0;
  const animeCount = animeResults.data?.length || 0;

  return (
    <div className="page-shell">
      <div className="container">
        <header className="page-header search-header">
          <div>
            <span className="eyebrow">
              <IconSearch size={15} /> Search
            </span>
            <h1>
              Find your <span className="grad-text">next watch.</span>
            </h1>
            <p>Search movies and anime together. Results come live from TMDB and AniList.</p>
          </div>
        </header>

        <SearchForm initialValue={query} onSubmit={runSearch} />

        {!hasQuery ? (
          <SearchDiscovery onPick={runSearch} />
        ) : (
          <div className="search-results">
            <div className="search-summary" aria-live="polite">
              <h2>
                Results for <span>“{query}”</span>
              </h2>
              <p>
                Movie results are tailored to {regionInfo.flag} {regionInfo.name}. Change region in the header
                to adjust regional matches.
              </p>
            </div>

            <section className="search-section" aria-labelledby="movie-results-title">
              <div className="section-head">
                <div className="section-head-copy">
                  <span className="eyebrow">Movies · TMDB</span>
                  <h2 id="movie-results-title">
                    Movies{' '}
                    {!movieResults.loading && !movieResults.error && (
                      <span className="count-badge">{movieCount}</span>
                    )}
                  </h2>
                </div>
              </div>
              {movieResults.loading ? (
                <GridSkeleton count={6} />
              ) : movieResults.error ? (
                <ErrorState message={movieResults.error.message} onRetry={movieResults.reload} compact />
              ) : movieCount ? (
                <div className="card-grid">
                  {movieResults.data.map((movie) => (
                    <MovieCard key={movie.id} movie={movie} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No movie matches"
                  message={`TMDB didn't return any movies for “${query}”. Try a shorter title or check the spelling.`}
                />
              )}
            </section>

            <AdSlot type="responsive" className="search-ad" />
            <AdSlot type="native" className="search-ad" />

            <section className="search-section" aria-labelledby="anime-results-title">
              <div className="section-head">
                <div className="section-head-copy">
                  <span className="eyebrow">
                    <IconSparkles size={14} /> Anime · AniList
                  </span>
                  <h2 id="anime-results-title">
                    Anime{' '}
                    {!animeResults.loading && !animeResults.error && (
                      <span className="count-badge">{animeCount}</span>
                    )}
                  </h2>
                </div>
              </div>
              {animeResults.loading ? (
                <GridSkeleton count={6} />
              ) : animeResults.error ? (
                <ErrorState message={animeResults.error.message} onRetry={animeResults.reload} compact />
              ) : animeCount ? (
                <div className="card-grid">
                  {animeResults.data.map((anime) => (
                    <AnimeCard key={anime.id} anime={anime} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No anime matches"
                  message={`AniList didn't return any anime for “${query}”. Try the Japanese title or a shorter phrase.`}
                />
              )}
            </section>

            <AdSlot type="banner" className="search-ad" />
            <AdSlot type="direct" className="search-ad" />
          </div>
        )}
      </div>
    </div>
  );
}
