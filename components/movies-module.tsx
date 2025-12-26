"use client"

import { useEffect, useState } from "react"
import { getCurrentUser } from "@/lib/auth"
import { getMovies, addMovie, type Movie } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Film, Plus, Star, ArrowLeft } from "lucide-react"
import Link from "next/link"

export function MoviesModule() {
  const [user] = useState(getCurrentUser())
  const [movies, setMovies] = useState<Movie[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newMovie, setNewMovie] = useState({
    title: "",
    director: "",
    status: "want-to-watch" as Movie["status"],
    rating: undefined as number | undefined,
    notes: "",
  })

  useEffect(() => {
    if (user) {
      setMovies(getMovies(user.id))
    }
  }, [user])

  const handleAddMovie = () => {
    if (!user || !newMovie.title) return

    const movie = addMovie({
      userId: user.id,
      title: newMovie.title,
      director: newMovie.director,
      status: newMovie.status,
      rating: newMovie.rating,
      notes: newMovie.notes,
      watchedDate: newMovie.status === "watched" ? new Date().toISOString() : undefined,
    })

    setMovies([...movies, movie])
    setIsAddDialogOpen(false)
    setNewMovie({
      title: "",
      director: "",
      status: "want-to-watch",
      rating: undefined,
      notes: "",
    })
  }

  const handleRateMovie = (movieId: string, rating: number) => {
    if (!user) return

    const updatedMovies = movies.map((m) => (m.id === movieId ? { ...m, rating } : m))
    setMovies(updatedMovies)

    // Update in localStorage
    const allMovies = getMovies(user.id)
    const movieIndex = allMovies.findIndex((m) => m.id === movieId)
    if (movieIndex !== -1) {
      allMovies[movieIndex].rating = rating
      localStorage.setItem("ma_vie_movies", JSON.stringify(allMovies))
    }
  }

  const watchedMovies = movies.filter((m) => m.status === "watched")
  const wantToWatchMovies = movies.filter((m) => m.status === "want-to-watch")

  if (!user) return null

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">Movies</h1>
                <p className="text-sm text-muted-foreground">{movies.length} movies tracked</p>
              </div>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Movie
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card">
                <DialogHeader>
                  <DialogTitle>Add a New Movie</DialogTitle>
                  <DialogDescription>Track a movie you've watched or want to watch.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={newMovie.title}
                      onChange={(e) => setNewMovie({ ...newMovie, title: e.target.value })}
                      placeholder="The Shawshank Redemption"
                      className="bg-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="director">Director (Optional)</Label>
                    <Input
                      id="director"
                      value={newMovie.director}
                      onChange={(e) => setNewMovie({ ...newMovie, director: e.target.value })}
                      placeholder="Frank Darabont"
                      className="bg-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={newMovie.status}
                      onValueChange={(value: Movie["status"]) => setNewMovie({ ...newMovie, status: value })}
                    >
                      <SelectTrigger className="bg-input">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="want-to-watch">Want to Watch</SelectItem>
                        <SelectItem value="watched">Watched</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {newMovie.status === "watched" && (
                    <div className="space-y-2">
                      <Label htmlFor="rating">Rating (1-5)</Label>
                      <Input
                        id="rating"
                        type="number"
                        min="1"
                        max="5"
                        value={newMovie.rating || ""}
                        onChange={(e) =>
                          setNewMovie({ ...newMovie, rating: Number.parseInt(e.target.value) || undefined })
                        }
                        placeholder="5"
                        className="bg-input"
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes (Optional)</Label>
                    <Textarea
                      id="notes"
                      value={newMovie.notes}
                      onChange={(e) => setNewMovie({ ...newMovie, notes: e.target.value })}
                      placeholder="Your thoughts about this movie..."
                      className="bg-input font-serif"
                      rows={3}
                    />
                  </div>
                  <Button
                    onClick={handleAddMovie}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    Add Movie
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Tabs defaultValue="watched" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="watched">Watched ({watchedMovies.length})</TabsTrigger>
            <TabsTrigger value="want-to-watch">Want to Watch ({wantToWatchMovies.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="watched" className="mt-6">
            {watchedMovies.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Film className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-center text-muted-foreground">No movies watched yet</p>
                  <Button onClick={() => setIsAddDialogOpen(true)} variant="outline" className="mt-4">
                    Add your first movie
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {watchedMovies.map((movie) => (
                  <Card key={movie.id} className="border-olive-800/50 hover:border-primary/50 transition-colors">
                    <CardHeader>
                      <CardTitle className="text-lg">{movie.title}</CardTitle>
                      {movie.director && <CardDescription>{movie.director}</CardDescription>}
                    </CardHeader>
                    <CardContent>
                      <div className="mb-3 flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => handleRateMovie(movie.id, star)}
                            className="text-muted-foreground hover:text-primary transition-colors"
                          >
                            <Star
                              className={`h-4 w-4 ${movie.rating && star <= movie.rating ? "fill-primary text-primary" : ""}`}
                            />
                          </button>
                        ))}
                      </div>
                      {movie.notes && (
                        <p className="text-sm font-serif text-muted-foreground line-clamp-3">{movie.notes}</p>
                      )}
                      {movie.watchedDate && (
                        <p className="mt-2 text-xs text-muted-foreground">
                          Watched {new Date(movie.watchedDate).toLocaleDateString()}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="want-to-watch" className="mt-6">
            {wantToWatchMovies.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Film className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-center text-muted-foreground">No movies in your watchlist</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {wantToWatchMovies.map((movie) => (
                  <Card key={movie.id} className="border-olive-800/50 hover:border-primary/50 transition-colors">
                    <CardHeader>
                      <CardTitle className="text-lg">{movie.title}</CardTitle>
                      {movie.director && <CardDescription>{movie.director}</CardDescription>}
                    </CardHeader>
                    <CardContent>
                      {movie.notes && (
                        <p className="mb-4 text-sm font-serif text-muted-foreground line-clamp-2">{movie.notes}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
