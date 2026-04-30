const { Note, Book, User } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all notes for user
// @route   GET /api/notes
// @access  Private
const getNotes = async (req, res) => {
  try {
    const { bookId, noteType, search } = req.query;
    
    const where = { userId: req.user.id };
    
    if (bookId) {
      where.bookId = bookId;
    }
    
    if (noteType) {
      where.noteType = noteType;
    }
    
    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { content: { [Op.like]: `%${search}%` } }
      ];
    }

    const notes = await Note.findAll({
      where,
      order: [['createdAt', 'DESC']],
      include: [
        { model: Book, as: 'book', attributes: ['id', 'title', 'author'] }
      ]
    });

    res.json({
      success: true,
      count: notes.length,
      data: notes
    });
  } catch (error) {
    console.error('GetNotes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get notes: ' + error.message
    });
  }
};

// @desc    Get single note
// @route   GET /api/notes/:id
// @access  Private
const getNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      },
      include: [
        { model: Book, as: 'book', attributes: ['id', 'title', 'author'] }
      ]
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    res.json({
      success: true,
      data: note
    });
  } catch (error) {
    console.error('GetNote error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get note: ' + error.message
    });
  }
};

// @desc    Create new note
// @route   POST /api/notes
// @access  Private
const createNote = async (req, res) => {
  try {
    req.body.userId = req.user.id;
    
    const note = await Note.create(req.body);
    
    const populatedNote = await Note.findByPk(note.id, {
      include: [
        { model: Book, as: 'book', attributes: ['id', 'title', 'author'] }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Note created successfully',
      data: populatedNote
    });
  } catch (error) {
    console.error('CreateNote error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create note: ' + error.message
    });
  }
};

// @desc    Update note
// @route   PUT /api/notes/:id
// @access  Private
const updateNote = async (req, res) => {
  try {
    let note = await Note.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    await note.update(req.body);

    const updatedNote = await Note.findByPk(note.id, {
      include: [
        { model: Book, as: 'book', attributes: ['id', 'title', 'author'] }
      ]
    });

    res.json({
      success: true,
      message: 'Note updated successfully',
      data: updatedNote
    });
  } catch (error) {
    console.error('UpdateNote error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update note: ' + error.message
    });
  }
};

// @desc    Delete note
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    await note.destroy();

    res.json({
      success: true,
      message: 'Note deleted successfully'
    });
  } catch (error) {
    console.error('DeleteNote error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete note: ' + error.message
    });
  }
};

// @desc    Get notes by book
// @route   GET /api/notes/book/:bookId
// @access  Private
const getNotesByBook = async (req, res) => {
  try {
    const notes = await Note.findAll({
      where: {
        bookId: req.params.bookId,
        userId: req.user.id
      },
      include: [
        { model: Book, as: 'book', attributes: ['id', 'title', 'author'] }
      ],
      order: [['pageNumber', 'ASC'], ['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      count: notes.length,
      data: notes
    });
  } catch (error) {
    console.error('GetNotesByBook error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get notes: ' + error.message
    });
  }
};

// @desc    Toggle favorite
// @route   PATCH /api/notes/:id/favorite
// @access  Private
const toggleFavorite = async (req, res) => {
  try {
    const note = await Note.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    await note.update({ isFavorite: !note.isFavorite });

    res.json({
      success: true,
      message: note.isFavorite ? 'Added to favorites' : 'Removed from favorites',
      data: { isFavorite: note.isFavorite }
    });
  } catch (error) {
    console.error('ToggleFavorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle favorite: ' + error.message
    });
  }
};

module.exports = {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
  getNotesByBook,
  toggleFavorite
};