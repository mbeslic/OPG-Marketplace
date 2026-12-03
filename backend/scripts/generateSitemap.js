/**
 * Sitemap Generator for OPG Marketplace
 *
 * Generates an XML sitemap for better SEO by crawling the database
 * for all public content (farms, products, etc.)
 *
 * Usage: node backend/scripts/generateSitemap.js
 */

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected for sitemap generation');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Import models
const Product = require('../models/Product');
const Farm = require('../models/Farm');

// Base URL of your website
const BASE_URL = process.env.FRONTEND_URL || 'https://your-domain.com';

/**
 * Generate sitemap XML
 */
async function generateSitemap() {
  await connectDB();

  const urls = [];

  // Static pages with priority and change frequency
  const staticPages = [
    { loc: '/', priority: 1.0, changefreq: 'daily' },
    { loc: '/products', priority: 0.9, changefreq: 'daily' },
    { loc: '/farms', priority: 0.9, changefreq: 'daily' },
    { loc: '/login', priority: 0.5, changefreq: 'monthly' },
    { loc: '/register', priority: 0.5, changefreq: 'monthly' },
  ];

  staticPages.forEach(page => {
    urls.push({
      loc: `${BASE_URL}${page.loc}`,
      lastmod: new Date().toISOString(),
      changefreq: page.changefreq,
      priority: page.priority,
    });
  });

  // Dynamic pages - Products
  try {
    const products = await Product.find({ isActive: true })
      .select('_id updatedAt')
      .lean();

    console.log(`Found ${products.length} active products`);

    products.forEach(product => {
      urls.push({
        loc: `${BASE_URL}/products/${product._id}`,
        lastmod: product.updatedAt.toISOString(),
        changefreq: 'weekly',
        priority: 0.7,
      });
    });
  } catch (error) {
    console.error('Error fetching products:', error.message);
  }

  // Dynamic pages - Farms
  try {
    const farms = await Farm.find({ isActive: true })
      .select('_id updatedAt')
      .lean();

    console.log(`Found ${farms.length} active farms`);

    farms.forEach(farm => {
      urls.push({
        loc: `${BASE_URL}/farms/${farm._id}`,
        lastmod: farm.updatedAt.toISOString(),
        changefreq: 'weekly',
        priority: 0.7,
      });
    });
  } catch (error) {
    console.error('Error fetching farms:', error.message);
  }

  // Generate XML
  const xml = generateSitemapXML(urls);

  // Write to file
  const sitemapPath = path.join(__dirname, '../../frontend/public/sitemap.xml');

  try {
    fs.writeFileSync(sitemapPath, xml, 'utf8');
    console.log(`\n✅ Sitemap generated successfully!`);
    console.log(`📁 Location: ${sitemapPath}`);
    console.log(`📊 Total URLs: ${urls.length}`);
  } catch (error) {
    console.error('Error writing sitemap file:', error);
  }

  // Also generate robots.txt
  generateRobotsTxt();

  await mongoose.connection.close();
  console.log('\n✅ Database connection closed');
}

/**
 * Generate sitemap XML string
 */
function generateSitemapXML(urls) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

  urls.forEach(url => {
    xml += '  <url>\n';
    xml += `    <loc>${escapeXML(url.loc)}</loc>\n`;
    xml += `    <lastmod>${url.lastmod}</lastmod>\n`;
    xml += `    <changefreq>${url.changefreq}</changefreq>\n`;
    xml += `    <priority>${url.priority}</priority>\n`;
    xml += '  </url>\n';
  });

  xml += '</urlset>';

  return xml;
}

/**
 * Generate robots.txt
 */
function generateRobotsTxt() {
  const robotsTxt = `# robots.txt for OPG Marketplace

User-agent: *
Allow: /
Disallow: /admin/
Disallow: /my-farm/
Disallow: /my-products/
Disallow: /cart/
Disallow: /checkout/
Disallow: /orders/
Disallow: /farm-orders/
Disallow: /payment/

Sitemap: ${BASE_URL}/sitemap.xml

# Crawl delay
Crawl-delay: 1

# Specific bot rules
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /
`;

  const robotsPath = path.join(__dirname, '../../frontend/public/robots.txt');

  try {
    fs.writeFileSync(robotsPath, robotsTxt, 'utf8');
    console.log(`✅ robots.txt generated successfully!`);
    console.log(`📁 Location: ${robotsPath}`);
  } catch (error) {
    console.error('Error writing robots.txt file:', error);
  }
}

/**
 * Escape XML special characters
 */
function escapeXML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Run the generator
console.log('🚀 Starting sitemap generation...\n');
generateSitemap().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
