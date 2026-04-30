const express = require('express');
const router = express.Router();
const { 
  getNotes, 
  getNote, 
  createNote, 
  updateNote, 
  deleteNote,
  getNotesByBook,
  toggleFavorite
} = require('../controllers/noteController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

router.get('/book/:bookId', getNotesByBook);
router.get('/', getNotes);
router.get('/:id', getNote);
router.post('/', createNote);
router.put('/:id', updateNote);
router.delete('/:id', deleteNote);
router.patch('/:id/favorite', toggleFavorite);

module.exports = router;