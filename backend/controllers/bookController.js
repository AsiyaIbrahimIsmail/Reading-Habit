const { Book } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all books for user
// @route   GET /api/books
// @access  Private
const getBooks = async (req, res) => {
  try {
    const { status, search, genre, sortBy } = req.query;
    
    const where = { userId: req.user.id };
    
    if (status) {
      where.status = status;
    }
    
    if (genre) {
      where.genre = genre;
    }
    
    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { author: { [Op.like]: `%${search}%` } }
      ];
    }

    let order = [['created_at', 'DESC']];
    if (sortBy === 'title') order = [['title', 'ASC']];
    if (sortBy === 'author') order = [['author', 'ASC']];
    if (sortBy === 'recent') order = [['updated_at', 'DESC']];

    const books = await Book.findAll({
      where,
      order
    });

    const booksWithProgress = books.map(book => {
      const data = book.toJSON();
      data.progressPercentage = book.totalPages > 0 
        ? Math.round((book.currentPage / book.totalPages) * 100) 
        : 0;
      return data;
    });

    res.json({
      success: true,
      count: books.length,
      data: booksWithProgress
    });
  } catch (error) {
    console.error('GetBooks error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get books: ' + error.message
    });
  }
};

// @desc    Get single book
// @route   GET /api/books/:id
// @access  Private
const getBook = async (req, res) => {
  try {
    const book = await Book.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    const data = book.toJSON();
    data.progressPercentage = book.totalPages > 0 
      ? Math.round((book.currentPage / book.totalPages) * 100) 
      : 0;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('GetBook error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get book: ' + error.message
    });
  }
};

// @desc    Create new book
// @route   POST /api/books
// @access  Private
const createBook = async (req, res) => {
  try {
    req.body.userId = req.user.id;
    
    const book = await Book.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Book added successfully',
      data: book
    });
  } catch (error) {
    console.error('CreateBook error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create book: ' + error.message
    });
  }
};

// @desc    Update book
// @route   PUT /api/books/:id
// @access  Private
const updateBook = async (req, res) => {
  try {
    let book = await Book.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    if (req.body.currentPage !== undefined && req.body.totalPages !== undefined) {
      if (req.body.currentPage > req.body.totalPages) {
        req.body.currentPage = req.body.totalPages;
      }
    } else if (req.body.currentPage !== undefined) {
      if (req.body.currentPage > book.totalPages) {
        req.body.currentPage = book.totalPages;
      }
    }

    await book.update(req.body);
    book = await Book.findByPk(book.id);

    res.json({
      success: true,
      message: 'Book updated successfully',
      data: book
    });
  } catch (error) {
    console.error('UpdateBook error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update book: ' + error.message
    });
  }
};

// @desc    Delete book
// @route   DELETE /api/books/:id
// @access  Private
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    await book.destroy();

    res.json({
      success: true,
      message: 'Book deleted successfully'
    });
  } catch (error) {
    console.error('DeleteBook error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete book: ' + error.message
    });
  }
};

// @desc    Update reading progress
// @route   PATCH /api/books/:id/progress
// @access  Private
const updateProgress = async (req, res) => {
  try {
    const { currentPage } = req.body;

    const book = await Book.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    if (currentPage < 0 || currentPage > book.totalPages) {
      return res.status(400).json({
        success: false,
        message: `Current page must be between 0 and ${book.totalPages}`
      });
    }

    await book.update({ currentPage });

    res.json({
      success: true,
      message: 'Progress updated successfully',
      data: {
        currentPage: book.currentPage,
        totalPages: book.totalPages,
        progressPercentage: Math.round((book.currentPage / book.totalPages) * 100),
        status: book.status
      }
    });
  } catch (error) {
    console.error('UpdateProgress error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update progress: ' + error.message
    });
  }
};

// @desc    Get book statistics
// @route   GET /api/books/stats
// @access  Private
const getBookStats = async (req, res) => {
  try {
    const totalBooks = await Book.count({ where: { userId: req.user.id } });
    
    const books = await Book.findAll({
      where: { userId: req.user.id },
      attributes: ['status', 'totalPages', 'currentPage', 'rating', 'genre']
    });

    const stats = {
      totalBooks,
      totalPages: books.reduce((sum, b) => sum + (b.totalPages || 0), 0),
      currentPagesRead: books.reduce((sum, b) => sum + (b.currentPage || 0), 0),
      completedBooks: books.filter(b => b.status === 'completed').length,
      currentlyReading: books.filter(b => b.status === 'currently_reading').length,
      wantToRead: books.filter(b => b.status === 'want_to_read').length,
      abandoned: books.filter(b => b.status === 'abandoned').length,
      avgRating: books.filter(b => b.rating).length > 0 
        ? books.filter(b => b.rating).reduce((sum, b) => sum + parseFloat(b.rating), 0) / books.filter(b => b.rating).length 
        : 0,
      genres: Object.entries(
        books.filter(b => b.genre).reduce((acc, b) => {
          acc[b.genre] = (acc[b.genre] || 0) + 1;
          return acc;
        }, {})
      ).map(([genre, count]) => ({ genre, count })).slice(0, 10)
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('GetBookStats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get stats: ' + error.message
    });
  }
};

// @desc    Upload PDF for a book
// @route   POST /api/books/:id/pdf
// @access  Private
const uploadPdf = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF file'
      });
    }

    const book = await Book.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    const pdfPath = `/uploads/pdfs/${req.file.filename}`;
    await book.update({ pdfFile: pdfPath });

    res.json({
      success: true,
      message: 'PDF uploaded successfully',
      data: {
        pdfFile: pdfPath
      }
    });
  } catch (error) {
    console.error('UploadPdf error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload PDF: ' + error.message
    });
  }
};

// @desc    Upload cover image for a book
// @route   POST /api/books/:id/cover
// @access  Private
const uploadCover = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a cover image'
      });
    }

    const book = await Book.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    const coverPath = `/uploads/covers/${req.file.filename}`;
    await book.update({ coverImage: coverPath });

    res.json({
      success: true,
      message: 'Cover uploaded successfully',
      data: {
        coverImage: coverPath
      }
    });
  } catch (error) {
    console.error('UploadCover error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload cover: ' + error.message
    });
  }
};

module.exports = {
  getBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
  updateProgress,
  getBookStats,
  uploadPdf,
  uploadCover
};
