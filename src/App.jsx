import { useEffect, useState } from 'react'
import Search from './components/Search.jsx'
import Spinner from './components/Spinner.jsx'
import MovieCard from './components/MovieCard.jsx'
import { useDebounce } from 'react-use'
import { getTrendingMovies, updateSearchCount } from './appwrite.js'

const API_BASE_URL = 'https://api.themoviedb.org/3'
const API_KEY = import.meta.env.VITE_TMDB_API_KEY

const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY ?? ''}`,
  },
}

const App = () => {
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  const [movieList, setMovieList] = useState([])
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const [trendingMovies, setTrendingMovies] = useState([])

  // Bubble up silent promise errors while debugging
  useEffect(() => {
    const fn = (e) => console.error('Unhandled promise rejection:', e.reason)
    window.addEventListener('unhandledrejection', fn)
    return () => window.removeEventListener('unhandledrejection', fn)
  }, [])

  // Debounce search term
  useDebounce(() => setDebouncedSearchTerm(searchTerm), 500, [searchTerm])

  const fetchMovies = async (query = '') => {
    setIsLoading(true)
    setErrorMessage('')

    try {
      if (!API_KEY) throw new Error('Missing VITE_TMDB_API_KEY')

      const endpoint = query
        ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
        : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`

      const response = await fetch(endpoint, API_OPTIONS)

      if (!response.ok) {
        let extra = ''
        try {
          const err = await response.json()
          extra = err?.status_message ? ` (${err.status_message})` : ''
        } catch {}
        throw new Error(`Failed to fetch movies${extra}`)
      }

      const data = await response.json()
      const results = Array.isArray(data?.results) ? data.results : []
      setMovieList(results)

      if (query && results.length > 0) {
        try {
          await updateSearchCount(query, results[0])
        } catch (e) {
          console.warn('updateSearchCount failed:', e)
        }
      }
    } catch (error) {
      console.error('Error fetching movies:', error)
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Error fetching movies. Please try again later.'
      )
      setMovieList([])
    } finally {
      setIsLoading(false)
    }
  }

  const loadTrendingMovies = async () => {
    try {
      const movies = await getTrendingMovies()
      setTrendingMovies(Array.isArray(movies) ? movies : [])
    } catch (error) {
      console.error('Error fetching trending movies:', error)
      setTrendingMovies([])
    }
  }

  useEffect(() => {
    fetchMovies(debouncedSearchTerm)
  }, [debouncedSearchTerm])

  useEffect(() => {
    loadTrendingMovies()
  }, [])

  const hasKey = Boolean(API_KEY)

  return (
    <main>
      <div className="pattern" />

      <div className="wrapper">
        <header className="space-y-4">
          <div className="flex justify-center">
            <span className="memo-badge">
              <img src="/star.svg" alt="" className="h-3.5 w-3.5 opacity-80" />
              Built by Luqman Al Zobe
            </span>
          </div>

          <img src="/hero.png" alt="Hero Banner" />
          <h1>
            Find <span className="text-gradient">Movies</span> You’ll Love —
            Fast, Simple, Personal.
          </h1>

          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />

          {!hasKey && (
            <p className="text-red-400 text-sm text-center">
              Heads up: <code>VITE_TMDB_API_KEY</code> is missing. Add it to
              your <code>.env.local</code> to enable results.
            </p>
          )}
        </header>

        {Array.isArray(trendingMovies) && trendingMovies.length > 0 && (
          <section className="trending">
            <h2>Memo’s Top Searches 🔥</h2>

            <ul>
              {trendingMovies.map((movie, index) => {
                const key =
                  movie.$id ??
                  movie.id ??
                  `${movie.title ?? 'movie'}-${index}`

                const poster =
                  movie.poster_url ??
                  (movie.poster_path
                    ? `https://image.tmdb.org/t/p/w200${movie.poster_path}`
                    : '')

                return (
                  <li key={key}>
                    <p>{index + 1}</p>
                    {poster ? (
                      <img src={poster} alt={movie.title ?? 'Poster'} />
                    ) : (
                      <div style={{ width: 120, height: 180, background: '#222' }} />
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        <section className="all-movies">
          <h2>All Movies</h2>

          {isLoading ? (
            <Spinner />
          ) : errorMessage ? (
            <p className="text-red-400">{errorMessage}</p>
          ) : (
            <ul>
              {movieList.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}

export default App
