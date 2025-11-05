const mongoose = require('mongoose');

const trafficAnalyticsSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
      index: true,
    },
    pageViews: {
      type: Number,
      default: 0,
    },
    uniqueVisitors: {
      type: Number,
      default: 0,
    },
    sessions: {
      type: Number,
      default: 0,
    },
    bounceRate: {
      type: Number,
      default: 0,
    },
    avgSessionDuration: {
      type: Number, // in seconds
      default: 0,
    },
    topPages: [
      {
        page: String,
        views: Number,
        uniqueVisitors: Number,
      },
    ],
    topSources: [
      {
        source: String,
        visits: Number,
        percentage: Number,
      },
    ],
    deviceBreakdown: {
      mobile: { type: Number, default: 0 },
      desktop: { type: Number, default: 0 },
      tablet: { type: Number, default: 0 },
    },
    browserBreakdown: [
      {
        browser: String,
        count: Number,
      },
    ],
    geoData: [
      {
        country: String,
        countryCode: String,
        visits: Number,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Compound index for date range queries
trafficAnalyticsSchema.index({ date: -1, createdAt: -1 });

const TrafficAnalytics = mongoose.model('TrafficAnalytics', trafficAnalyticsSchema);

module.exports = TrafficAnalytics;
