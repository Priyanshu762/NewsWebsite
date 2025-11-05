const TrafficAnalytics = require('../models/TrafficAnalytics');
const News = require('../models/News');
const { asyncHandler } = require('../utils/errorHandler');
const { AppError } = require('../utils/errorHandler');

// @desc    Get traffic analytics
// @route   GET /api/analytics/traffic
// @access  Private/Admin
exports.getTrafficAnalytics = asyncHandler(async (req, res) => {
  const { startDate, endDate, range = '7d' } = req.query;

  // Calculate date range
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else {
    end = new Date();
    start = new Date();
    
    switch (range) {
      case '7d':
        start.setDate(start.getDate() - 7);
        break;
      case '30d':
        start.setDate(start.getDate() - 30);
        break;
      case '90d':
        start.setDate(start.getDate() - 90);
        break;
      default:
        start.setDate(start.getDate() - 7);
    }
  }

  // Get analytics data for the date range
  const analytics = await TrafficAnalytics.find({
    date: { $gte: start, $lte: end },
  }).sort({ date: -1 });

  // Aggregate totals
  const totals = analytics.reduce(
    (acc, day) => ({
      totalVisits: acc.totalVisits + (day.sessions || 0),
      uniqueVisitors: acc.uniqueVisitors + (day.uniqueVisitors || 0),
      pageViews: acc.pageViews + (day.pageViews || 0),
      totalBounceRate: acc.totalBounceRate + (day.bounceRate || 0),
      totalSessionDuration: acc.totalSessionDuration + (day.avgSessionDuration || 0),
      days: acc.days + 1,
    }),
    { totalVisits: 0, uniqueVisitors: 0, pageViews: 0, totalBounceRate: 0, totalSessionDuration: 0, days: 0 }
  );

  // Aggregate top pages
  const topPagesMap = new Map();
  analytics.forEach(day => {
    day.topPages?.forEach(page => {
      const existing = topPagesMap.get(page.page) || { page: page.page, views: 0, visitors: 0 };
      existing.views += page.views || 0;
      existing.visitors += page.uniqueVisitors || 0;
      topPagesMap.set(page.page, existing);
    });
  });

  const topPages = Array.from(topPagesMap.values())
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  // Aggregate top sources
  const topSourcesMap = new Map();
  analytics.forEach(day => {
    day.topSources?.forEach(source => {
      const existing = topSourcesMap.get(source.source) || { source: source.source, visits: 0 };
      existing.visits += source.visits || 0;
      topSourcesMap.set(source.source, existing);
    });
  });

  const topSources = Array.from(topSourcesMap.values())
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 10);

  // Calculate percentages for sources
  const totalSourceVisits = topSources.reduce((acc, s) => acc + s.visits, 0);
  topSources.forEach(source => {
    source.percentage = totalSourceVisits > 0 ? ((source.visits / totalSourceVisits) * 100).toFixed(1) : 0;
  });

  // Calculate averages
  const avgBounceRate = totals.days > 0 ? (totals.totalBounceRate / totals.days).toFixed(1) + '%' : '0%';
  const avgSessionDuration = totals.days > 0 
    ? Math.floor(totals.totalSessionDuration / totals.days) 
    : 0;

  // Format session duration
  const minutes = Math.floor(avgSessionDuration / 60);
  const seconds = avgSessionDuration % 60;
  const formattedDuration = `${minutes}m ${seconds}s`;

  res.status(200).json({
    status: 'success',
    data: {
      totalVisits: totals.totalVisits,
      uniqueVisitors: totals.uniqueVisitors,
      pageViews: totals.pageViews,
      bounceRate: avgBounceRate,
      avgSessionDuration: formattedDuration,
      topPages,
      topSources,
      dailyData: analytics,
    },
  });
});

// @desc    Record page view
// @route   POST /api/analytics/pageview
// @access  Public
exports.recordPageView = asyncHandler(async (req, res) => {
  const { page, sessionId, source, device, browser, country, countryCode } = req.body;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Update or create today's analytics
  let analytics = await TrafficAnalytics.findOne({ date: today });

  if (!analytics) {
    analytics = await TrafficAnalytics.create({
      date: today,
      pageViews: 1,
      uniqueVisitors: 1,
      sessions: 1,
      topPages: [{ page, views: 1, uniqueVisitors: 1 }],
      topSources: source ? [{ source, visits: 1, percentage: 100 }] : [],
      deviceBreakdown: {
        mobile: device === 'mobile' ? 1 : 0,
        desktop: device === 'desktop' ? 1 : 0,
        tablet: device === 'tablet' ? 1 : 0,
      },
      browserBreakdown: browser ? [{ browser, count: 1 }] : [],
      geoData: country ? [{ country, countryCode, visits: 1 }] : [],
    });
  } else {
    // Update existing analytics
    analytics.pageViews += 1;

    // Update top pages
    const pageIndex = analytics.topPages.findIndex(p => p.page === page);
    if (pageIndex >= 0) {
      analytics.topPages[pageIndex].views += 1;
    } else {
      analytics.topPages.push({ page, views: 1, uniqueVisitors: 1 });
    }

    // Update device breakdown
    if (device) {
      analytics.deviceBreakdown[device] = (analytics.deviceBreakdown[device] || 0) + 1;
    }

    await analytics.save();
  }

  res.status(200).json({
    status: 'success',
    message: 'Page view recorded',
  });
});

// @desc    Get article performance
// @route   GET /api/analytics/articles
// @access  Private/Admin
exports.getArticlePerformance = asyncHandler(async (req, res) => {
  const { limit = 10, sortBy = 'views' } = req.query;

  const sortField = sortBy === 'engagement' ? 'shareCount' : 'views';

  const articles = await News.find({ isPublished: true })
    .select('title slug views shareCount createdAt')
    .sort({ [sortField]: -1 })
    .limit(parseInt(limit));

  res.status(200).json({
    status: 'success',
    results: articles.length,
    data: { articles },
  });
});

// @desc    Export analytics data
// @route   GET /api/analytics/export
// @access  Private/Admin
exports.exportAnalytics = asyncHandler(async (req, res) => {
  const { startDate, endDate, format = 'json' } = req.query;

  const query = {};
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const analytics = await TrafficAnalytics.find(query).sort({ date: -1 });

  if (format === 'csv') {
    // Generate CSV
    let csv = 'Date,Page Views,Unique Visitors,Sessions,Bounce Rate,Avg Session Duration\n';
    analytics.forEach(day => {
      csv += `${day.date.toISOString().split('T')[0]},${day.pageViews},${day.uniqueVisitors},${day.sessions},${day.bounceRate},${day.avgSessionDuration}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=analytics.csv');
    return res.send(csv);
  }

  // Default JSON format
  res.status(200).json({
    status: 'success',
    results: analytics.length,
    data: { analytics },
  });
});
