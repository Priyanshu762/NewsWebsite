const { asyncHandler } = require('../utils/errorHandler');
const News = require('../models/News');
const { generateSummary, generateKeyPoints } = require('../services/aiSummaryService');

// @desc    Get AI summary for news
// @route   GET /api/ai/summary/:slug
// @access  Public
exports.getSummary = asyncHandler(async (req, res, next) => {
  const { slug } = req.params;
  const { language = 'en', sentences = 3 } = req.query;

  const news = await News.findOne({ slug });

  if (!news) {
    return next(new AppError('News not found', 404));
  }

  const content = news.content.get(language) || news.content.get('en') || '';
  
  const summary = generateSummary(content, parseInt(sentences));
  const keyPoints = generateKeyPoints(content);

  res.status(200).json({
    status: 'success',
    data: {
      summary,
      keyPoints,
      originalLength: content.length,
      summaryLength: summary.length,
    },
  });
});
