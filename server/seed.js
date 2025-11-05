// Test Data Seeder for NewsHub
// Run this file to populate your database with sample data
// Usage: node seed.js

const config = require('./src/config/config');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

// Models
const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  avatar: String,
  isActive: Boolean,
}, { timestamps: true });

const NewsSchema = new mongoose.Schema({
  title: Map,
  slug: String,
  description: Map,
  content: Map,
  category: String,
  tags: [String],
  author: mongoose.Schema.Types.ObjectId,
  imageUrl: String,
  language: String,
  readTime: Number,
  views: Number,
  likes: Number,
  isPublished: Boolean,
  publishedAt: Date,
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);
const News = mongoose.model('News', NewsSchema);

// Sample data
const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@newswebsite.com',
    password: 'Admin@123',
    role: 'admin',
    avatar: '',
    isActive: true,
  },
  {
    name: 'John Doe',
    email: 'john@newswebsite.com',
    password: 'User@123',
    role: 'user',
    avatar: '',
    isActive: true,
  },
];

const sampleNews = [
  {
    title: { en: 'Breaking: Major Tech Innovation Announced' },
    description: { en: 'A groundbreaking announcement that will reshape the technology industry' },
    content: { en: `In an unprecedented move, leading technology companies have unveiled a revolutionary platform that promises to transform how we interact with digital services. The announcement, made at the annual tech summit, has sent ripples through the industry.

Industry experts are calling this the most significant development in recent years. The new platform integrates artificial intelligence, cloud computing, and advanced security features in ways never seen before.

Key features include real-time data processing, enhanced privacy controls, and seamless integration with existing systems. Early adopters are already reporting substantial improvements in efficiency and user experience.

Market analysts predict this could lead to a major shift in how businesses approach digital transformation. The implications for consumers are equally profound, with possibilities ranging from more personalized services to improved data security.

Leading voices in the tech community have praised the initiative, while also calling for careful consideration of ethical implications. As the platform rolls out globally, all eyes will be on its impact and adoption rate.` },
    category: 'technology',
    tags: ['tech', 'innovation', 'breaking'],
    imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475',
    language: 'en',
    readTime: 3,
    views: 150,
    likes: 25,
    isPublished: true,
    publishedAt: new Date(),
  },
  {
    title: { en: 'Sports: Championship Final Results' },
    description: { en: 'Historic match ends with unexpected victory' },
    content: { en: `Last night's championship final will be remembered as one of the greatest sporting events of all time. In a match that had fans on the edge of their seats, the underdog team pulled off a stunning victory.

The game started cautiously, with both teams testing each other's defenses. The first half saw minimal scoring opportunities, but the tension was palpable. Fans from both sides created an electric atmosphere that added to the drama.

The turning point came in the second half when a brilliant tactical substitution changed the game's dynamics. Within minutes, the momentum had shifted completely. What followed was a masterclass in determination and skill.

With just minutes remaining, a spectacular play secured the winning goal. The stadium erupted in celebration as fans witnessed sporting history being made. Post-match interviews revealed the emotional journey of players who had overcome numerous obstacles.

This victory represents more than just a title – it's a testament to teamwork, perseverance, and the power of believing in yourself against all odds.` },
    category: 'sports',
    tags: ['sports', 'championship', 'breaking'],
    imageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211',
    language: 'en',
    readTime: 3,
    views: 200,
    likes: 45,
    isPublished: true,
    publishedAt: new Date(Date.now() - 86400000), // 1 day ago
  },
  {
    title: { en: 'Business: Market Analysis and Future Trends' },
    description: { en: 'Expert insights into emerging market opportunities' },
    content: { en: `As we approach the end of the quarter, financial analysts are identifying several key trends that will shape the business landscape. Global markets have shown resilience despite various challenges, and new opportunities are emerging.

The technology sector continues to lead growth, with artificial intelligence and cloud services driving innovation. Traditional industries are also undergoing transformation, adopting digital solutions at an accelerating pace.

Consumer behavior patterns are evolving, with increased focus on sustainability and ethical business practices. Companies that align with these values are seeing stronger customer loyalty and brand reputation.

Investment strategies are shifting towards long-term sustainable growth rather than short-term gains. This reflects a maturing market that values stability and responsible corporate governance.

Looking ahead, experts predict continued volatility but also significant opportunities for those prepared to adapt. The key will be balancing innovation with risk management while maintaining focus on sustainable practices.` },
    category: 'business',
    tags: ['business', 'market', 'analysis'],
    imageUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3',
    language: 'en',
    readTime: 4,
    views: 120,
    likes: 18,
    isPublished: true,
    publishedAt: new Date(Date.now() - 172800000), // 2 days ago
  },
  {
    title: { en: 'Health: New Wellness Trends for 2025' },
    description: { en: 'Discover the latest approaches to maintaining optimal health' },
    content: { en: `Health and wellness experts are highlighting several important trends that are reshaping how we approach personal health management in 2025. These developments combine traditional wisdom with cutting-edge science.

Mental health awareness has reached new heights, with more people recognizing the importance of psychological wellbeing. Meditation, mindfulness practices, and stress management techniques are becoming mainstream.

Nutrition science is advancing rapidly, with personalized diet plans based on genetic profiles and gut microbiome analysis. This tailored approach is showing promising results in disease prevention and overall health optimization.

Fitness technology has evolved beyond simple step counting. New wearable devices can monitor various health metrics in real-time, providing actionable insights that help users make informed decisions about their health.

Preventive healthcare is gaining traction as people realize that maintaining health is more effective than treating illness. Regular check-ups, health screenings, and lifestyle modifications are becoming the norm rather than the exception.

The integration of technology and traditional healthcare practices promises a future where health management is more accessible, personalized, and effective than ever before.` },
    category: 'health',
    tags: ['health', 'wellness', 'trends'],
    imageUrl: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528',
    language: 'en',
    readTime: 4,
    views: 180,
    likes: 32,
    isPublished: true,
    publishedAt: new Date(Date.now() - 259200000), // 3 days ago
  },
  {
    title: { en: 'Politics: Important Policy Changes Announced' },
    description: { en: 'Government introduces new initiatives affecting citizens' },
    content: { en: `In a significant policy announcement, government officials have outlined new initiatives aimed at addressing key societal challenges. These changes are expected to impact millions of citizens across various sectors.

The comprehensive package includes reforms in education, healthcare, and infrastructure development. Officials emphasize that these measures are designed to create long-term sustainable growth while addressing immediate needs.

Education reforms focus on improving accessibility and quality, with increased investment in digital learning platforms and teacher training programs. The goal is to prepare students for the evolving job market.

Healthcare initiatives aim to expand coverage and improve service delivery, particularly in underserved areas. New facilities are planned, and existing infrastructure will be upgraded to meet modern standards.

Infrastructure development includes transportation networks, energy systems, and digital connectivity. These investments are crucial for economic growth and improving quality of life for residents.

Public response has been mixed, with supporters praising the ambitious scope while critics question implementation details. As these policies roll out, their real-world impact will become clearer in the coming months.` },
    category: 'politics',
    tags: ['politics', 'policy', 'government'],
    imageUrl: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620',
    language: 'en',
    readTime: 4,
    views: 95,
    likes: 12,
    isPublished: true,
    publishedAt: new Date(Date.now() - 345600000), // 4 days ago
  },
];

// Seed function
const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('\n🗑️  Clearing existing data...');
    await User.deleteMany({});
    await News.deleteMany({});
    console.log('✅ Existing data cleared');

    // Create users
    console.log('\n👥 Creating users...');
    const hashedUsers = await Promise.all(
      sampleUsers.map(async (user) => ({
        ...user,
        password: await bcrypt.hash(user.password, 12),
      }))
    );
    const createdUsers = await User.insertMany(hashedUsers);
    console.log(`✅ Created ${createdUsers.length} users`);

    // Get admin user ID
    const adminUser = createdUsers.find(u => u.role === 'admin');

    // Create news with admin as author
    console.log('\n📰 Creating news articles...');
    const newsWithAuthor = sampleNews.map(news => ({
      ...news,
      author: adminUser._id,
      slug: news.title.en.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now(),
    }));
    const createdNews = await News.insertMany(newsWithAuthor);
    console.log(`✅ Created ${createdNews.length} news articles`);

    console.log('\n✨ Database seeded successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin:');
    console.log('  Email: admin@newswebsite.com');
    console.log('  Password: Admin@123');
    console.log('\nUser:');
    console.log('  Email: john@newswebsite.com');
    console.log('  Password: User@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();
