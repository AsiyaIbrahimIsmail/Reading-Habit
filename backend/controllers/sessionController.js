const { ReadingSession, Book, User } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all reading sessions
// @route   GET /api/sessions
// @access  Private
const getSessions = async (req, res) => {
  try {
    const { bookId, startDate, endDate } = req.query;
    
    const where = { userId: req.user.id };
    
    if (bookId) {
      where.bookId = bookId;
    }
    
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = new Date(startDate);
      if (endDate) where.date[Op.lte] = new Date(endDate);
    }

    const sessions = await ReadingSession.findAll({
      where,
      order: [['date', 'DESC']],
      include: [
        { model: Book, as: 'book', attributes: ['id', 'title', 'author'] }
      ]
    });

    res.json({
      success: true,
      count: sessions.length,
      data: sessions
    });
  } catch (error) {
    console.error('GetSessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get sessions: ' + error.message
    });
  }
};

// @desc    Get single session
// @route   GET /api/sessions/:id
// @access  Private
const getSession = async (req, res) => {
  try {
    const session = await ReadingSession.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      },
      include: [
        { model: Book, as: 'book', attributes: ['id', 'title', 'author'] }
      ]
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    res.json({
      success: true,
      data: session
    });
  } catch (error) {
    console.error('GetSession error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get session: ' + error.message
    });
  }
};

// @desc    Create new reading session
// @route   POST /api/sessions
// @access  Private
const createSession = async (req, res) => {
  try {
    req.body.userId = req.user.id;
    
    const session = await ReadingSession.create(req.body);
    
    const populatedSession = await ReadingSession.findByPk(session.id, {
      include: [
        { model: Book, as: 'book', attributes: ['id', 'title', 'author'] }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Session recorded successfully',
      data: populatedSession
    });
  } catch (error) {
    console.error('CreateSession error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to record session: ' + error.message
    });
  }
};

// @desc    Update reading session
// @route   PUT /api/sessions/:id
// @access  Private
const updateSession = async (req, res) => {
  try {
    let session = await ReadingSession.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    await session.update(req.body);

    const updatedSession = await ReadingSession.findByPk(session.id, {
      include: [
        { model: Book, as: 'book', attributes: ['id', 'title', 'author'] }
      ]
    });

    res.json({
      success: true,
      message: 'Session updated successfully',
      data: updatedSession
    });
  } catch (error) {
    console.error('UpdateSession error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update session: ' + error.message
    });
  }
};

// @desc    Delete reading session
// @route   DELETE /api/sessions/:id
// @access  Private
const deleteSession = async (req, res) => {
  try {
    const session = await ReadingSession.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    await session.destroy();

    res.json({
      success: true,
      message: 'Session deleted successfully'
    });
  } catch (error) {
    console.error('DeleteSession error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete session: ' + error.message
    });
  }
};

// @desc    Get session statistics
// @route   GET /api/sessions/stats
// @access  Private
const getSessionStats = async (req, res) => {
  try {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstDayOfYear = new Date(now.getFullYear(), 0, 1);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const sessions = await ReadingSession.findAll({
      where: { userId: req.user.id }
    });

    const monthly = sessions.filter(s => new Date(s.date) >= firstDayOfMonth);
    const yearly = sessions.filter(s => new Date(s.date) >= firstDayOfYear);
    const recent = sessions.filter(s => new Date(s.date) >= thirtyDaysAgo);

    res.json({
      success: true,
      data: {
        total: {
          totalSessions: sessions.length,
          totalPagesRead: sessions.reduce((sum, s) => sum + (s.endPage - s.startPage), 0),
          totalTimeSpent: sessions.reduce((sum, s) => sum + s.timeSpent, 0)
        },
        monthly: {
          sessionsThisMonth: monthly.length,
          pagesThisMonth: monthly.reduce((sum, s) => sum + (s.endPage - s.startPage), 0),
          timeThisMonth: monthly.reduce((sum, s) => sum + s.timeSpent, 0)
        },
        yearly: {
          sessionsThisYear: yearly.length,
          pagesThisYear: yearly.reduce((sum, s) => sum + (s.endPage - s.startPage), 0),
          timeThisYear: yearly.reduce((sum, s) => sum + s.timeSpent, 0)
        },
        recent: {
          sessionsLast30Days: recent.length,
          pagesLast30Days: recent.reduce((sum, s) => sum + (s.endPage - s.startPage), 0)
        }
      }
    });
  } catch (error) {
    console.error('GetSessionStats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get stats: ' + error.message
    });
  }
};

module.exports = {
  getSessions,
  getSession,
  createSession,
  updateSession,
  deleteSession,
  getSessionStats
};