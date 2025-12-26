"use client"

import { useEffect, useState } from "react"
import { getCurrentUser } from "@/lib/auth"
import { getBooks, addBook, updateBook, type Book } from "@/lib/db"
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
import { BookIcon, Plus, Star, ArrowLeft } from "lucide-react"
import Link from "next/link"

export function BooksModule() {
  const [user] = useState(getCurrentUser())
  const [books, setBooks] = useState<Book[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    status: "want-to-read" as Book["status"],
    rating: undefined as number | undefined,
    notes: "",
  })

  useEffect(() => {
    if (user) {
      setBooks(getBooks(user.id))
    }
  }, [user])

  const handleAddBook = () => {
    if (!user || !newBook.title || !newBook.author) return

    const book = addBook({
      userId: user.id,
      title: newBook.title,
      author: newBook.author,
      status: newBook.status,
      rating: newBook.rating,
      notes: newBook.notes,
      startDate: newBook.status === "reading" ? new Date().toISOString() : undefined,
      completedDate: newBook.status === "completed" ? new Date().toISOString() : undefined,
    })

    setBooks([...books, book])
    setIsAddDialogOpen(false)
    setNewBook({
      title: "",
      author: "",
      status: "want-to-read",
      rating: undefined,
      notes: "",
    })
  }

  const handleUpdateStatus = (bookId: string, status: Book["status"]) => {
    if (!user) return

    const updates: Partial<Book> = { status }
    if (status === "reading" && !books.find((b) => b.id === bookId)?.startDate) {
      updates.startDate = new Date().toISOString()
    }
    if (status === "completed") {
      updates.completedDate = new Date().toISOString()
    }

    const updatedBook = updateBook(bookId, updates)
    if (updatedBook) {
      setBooks(books.map((b) => (b.id === bookId ? updatedBook : b)))
    }
  }

  const handleRateBook = (bookId: string, rating: number) => {
    if (!user) return

    const updatedBook = updateBook(bookId, { rating })
    if (updatedBook) {
      setBooks(books.map((b) => (b.id === bookId ? updatedBook : b)))
    }
  }

  const readingBooks = books.filter((b) => b.status === "reading")
  const completedBooks = books.filter((b) => b.status === "completed")
  const wantToReadBooks = books.filter((b) => b.status === "want-to-read")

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
                <h1 className="text-2xl font-bold tracking-tight text-foreground">Books</h1>
                <p className="text-sm text-muted-foreground">{books.length} books tracked</p>
              </div>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Book
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card">
                <DialogHeader>
                  <DialogTitle>Add a New Book</DialogTitle>
                  <DialogDescription>Track a book you're reading, want to read, or have completed.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={newBook.title}
                      onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                      placeholder="The Great Gatsby"
                      className="bg-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="author">Author</Label>
                    <Input
                      id="author"
                      value={newBook.author}
                      onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                      placeholder="F. Scott Fitzgerald"
                      className="bg-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={newBook.status}
                      onValueChange={(value: Book["status"]) => setNewBook({ ...newBook, status: value })}
                    >
                      <SelectTrigger className="bg-input">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="want-to-read">Want to Read</SelectItem>
                        <SelectItem value="reading">Currently Reading</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {newBook.status === "completed" && (
                    <div className="space-y-2">
                      <Label htmlFor="rating">Rating (1-5)</Label>
                      <Input
                        id="rating"
                        type="number"
                        min="1"
                        max="5"
                        value={newBook.rating || ""}
                        onChange={(e) =>
                          setNewBook({ ...newBook, rating: Number.parseInt(e.target.value) || undefined })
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
                      value={newBook.notes}
                      onChange={(e) => setNewBook({ ...newBook, notes: e.target.value })}
                      placeholder="Your thoughts about this book..."
                      className="bg-input font-serif"
                      rows={3}
                    />
                  </div>
                  <Button
                    onClick={handleAddBook}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    Add Book
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Tabs defaultValue="reading" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="reading">Reading ({readingBooks.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({completedBooks.length})</TabsTrigger>
            <TabsTrigger value="want-to-read">Want to Read ({wantToReadBooks.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="reading" className="mt-6">
            {readingBooks.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BookIcon className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-center text-muted-foreground">No books currently reading</p>
                  <Button onClick={() => setIsAddDialogOpen(true)} variant="outline" className="mt-4">
                    Add your first book
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {readingBooks.map((book) => (
                  <Card key={book.id} className="border-olive-800/50 hover:border-primary/50 transition-colors">
                    <CardHeader>
                      <CardTitle className="text-lg">{book.title}</CardTitle>
                      <CardDescription>{book.author}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {book.notes && (
                        <p className="mb-4 text-sm font-serif text-muted-foreground line-clamp-2">{book.notes}</p>
                      )}
                      <div className="flex gap-2">
                        <Select
                          value={book.status}
                          onValueChange={(value: Book["status"]) => handleUpdateStatus(book.id, value)}
                        >
                          <SelectTrigger className="bg-secondary text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="want-to-read">Want to Read</SelectItem>
                            <SelectItem value="reading">Reading</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="mt-6">
            {completedBooks.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BookIcon className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-center text-muted-foreground">No completed books yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {completedBooks.map((book) => (
                  <Card key={book.id} className="border-olive-800/50 hover:border-primary/50 transition-colors">
                    <CardHeader>
                      <CardTitle className="text-lg">{book.title}</CardTitle>
                      <CardDescription>{book.author}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="mb-3 flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => handleRateBook(book.id, star)}
                            className="text-muted-foreground hover:text-primary transition-colors"
                          >
                            <Star
                              className={`h-4 w-4 ${book.rating && star <= book.rating ? "fill-primary text-primary" : ""}`}
                            />
                          </button>
                        ))}
                      </div>
                      {book.notes && (
                        <p className="text-sm font-serif text-muted-foreground line-clamp-3">{book.notes}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="want-to-read" className="mt-6">
            {wantToReadBooks.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BookIcon className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-center text-muted-foreground">No books in your reading list</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {wantToReadBooks.map((book) => (
                  <Card key={book.id} className="border-olive-800/50 hover:border-primary/50 transition-colors">
                    <CardHeader>
                      <CardTitle className="text-lg">{book.title}</CardTitle>
                      <CardDescription>{book.author}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {book.notes && (
                        <p className="mb-4 text-sm font-serif text-muted-foreground line-clamp-2">{book.notes}</p>
                      )}
                      <Button onClick={() => handleUpdateStatus(book.id, "reading")} size="sm" className="w-full">
                        Start Reading
                      </Button>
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
