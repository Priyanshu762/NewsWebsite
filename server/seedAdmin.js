const mongoose = require('mongoose');
const Category = require('./src/models/Category');
const Tag = require('./src/models/Tag');
const Settings = require('./src/models/Settings');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/newswebsite';

// Connect to MongoDB
mongoose.connect(MONGO_URI);

const seedData = async () => {
  try {
    console.log('Seeding database...');

    // Clear existing data
    await Promise.all([
      Category.deleteMany({}),
      Tag.deleteMany({}),
      Settings.deleteMany({}),
    ]);

    // Seed Categories
    const categories = [
      { name: 'Technology', slug: 'technology', description: 'Latest tech news and innovations' },
      { name: 'Business', slug: 'business', description: 'Business and economic news' },
      { name: 'Sports', slug: 'sports', description: 'Sports updates and highlights' },
      { name: 'Entertainment', slug: 'entertainment', description: 'Entertainment and celebrity news' },
      { name: 'Politics', slug: 'politics', description: 'Political news and analysis' },
      { name: 'Health', slug: 'health', description: 'Health and wellness information' },
      { name: 'Science', slug: 'science', description: 'Scientific discoveries and research' },
      { name: 'World', slug: 'world', description: 'International news and global events' },
    ];

    await Category.insertMany(categories);
    console.log('✓ Categories seeded');

    // Seed Tags
    const tags = [
      { name: 'Breaking News', slug: 'breaking-news' },
      { name: 'AI & ML', slug: 'ai-ml' },
      { name: 'Climate Change', slug: 'climate-change' },
      { name: 'Cryptocurrency', slug: 'cryptocurrency' },
      { name: 'Space Exploration', slug: 'space-exploration' },
      { name: 'Elections 2024', slug: 'elections-2024' },
      { name: 'Global Economy', slug: 'global-economy' },
      { name: 'Tech Innovation', slug: 'tech-innovation' },
      { name: 'COVID-19', slug: 'covid-19' },
      { name: 'Renewable Energy', slug: 'renewable-energy' },
    ];

    await Tag.insertMany(tags);
    console.log('✓ Tags seeded');

    // Seed Settings
    const settings = [
      // SEO Settings
      { key: 'siteTitle', value: 'NewsHub - Your Source for Breaking News', category: 'seo' },
      { key: 'siteDescription', value: 'Stay informed with the latest news, in-depth analysis, and breaking stories from around the world.', category: 'seo' },
      { key: 'keywords', value: 'news, breaking news, world news, latest news, technology, business, sports', category: 'seo' },
      { key: 'ogImage', value: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200', category: 'seo' },
      { key: 'twitterHandle', value: '@NewsHub', category: 'seo' },
      { key: 'googleAnalyticsId', value: '', category: 'seo' },
      { key: 'googleAdsenseId', value: '', category: 'seo' },

      // Notification Settings
      { key: 'emailNotifications', value: true, category: 'notifications' },
      { key: 'newUserAlert', value: true, category: 'notifications' },
      { key: 'newArticleAlert', value: true, category: 'notifications' },
      { key: 'commentAlert', value: false, category: 'notifications' },
      { key: 'systemAlert', value: true, category: 'notifications' },
      { key: 'emailAddress', value: 'admin@newswebsite.com', category: 'notifications' },
      { key: 'slackWebhook', value: '', category: 'notifications' },

      // General Settings
      { key: 'siteName', value: 'NewsHub', category: 'general' },
      { key: 'itemsPerPage', value: 20, category: 'general' },
      { key: 'enableComments', value: true, category: 'general' },
      { key: 'enableNewsletter', value: true, category: 'general' },
    ];

    await Settings.insertMany(settings);
    console.log('✓ Settings seeded');

    console.log('✅ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
