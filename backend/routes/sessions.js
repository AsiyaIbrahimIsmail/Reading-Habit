const express = require('express');
const router = express.Router();
const { 
  getSessions, 
  getSession, 
  createSession, 
  updateSession, 
  deleteSession,
  getSessionStats
} = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// Routes
router.get('/stats', getSessionStats);
router.get('/', getSessions);
router.get('/:id', getSession);
router.post('/', createSession);
router.put('/:id', updateSession);
router.delete('/:id', deleteSession);

module.exports = router;