/**
 * Performance Testing Script for OPG Marketplace API
 *
 * This script tests the performance improvements made in Day 45:
 * - Database query optimization with .lean() and .select()
 * - Database indexes on frequently queried fields
 * - Response caching for GET requests
 * - Optimized image serving with cache headers
 *
 * Usage: node backend/scripts/performanceTest.js
 */

const axios = require('axios');

const API_BASE_URL = process.env.API_URL || 'http://localhost:5000/api';
const ITERATIONS = 10;

// Performance test results storage
const results = {
  products: { times: [], avg: 0, cached: [] },
  productById: { times: [], avg: 0, cached: [] },
  farms: { times: [], avg: 0, cached: [] },
  farmById: { times: [], avg: 0, cached: [] },
  categories: { times: [], avg: 0, cached: [] },
  productStats: { times: [], avg: 0, cached: [] },
};

/**
 * Measure API endpoint response time
 * @param {string} endpoint - API endpoint to test
 * @param {string} name - Test name
 * @returns {Promise<object>} Test results
 */
async function measureEndpoint(endpoint, name) {
  console.log(`\nTesting ${name}...`);
  const times = [];
  const cachedTimes = [];

  for (let i = 0; i < ITERATIONS; i++) {
    try {
      const start = Date.now();
      const response = await axios.get(`${API_BASE_URL}${endpoint}`);
      const duration = Date.now() - start;

      times.push(duration);

      // Check if response was cached
      const isCached = response.headers['x-cache'] === 'HIT';
      if (isCached) {
        cachedTimes.push(duration);
      }

      console.log(`  Iteration ${i + 1}: ${duration}ms ${isCached ? '(CACHED)' : ''}`);

      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error(`  Error: ${error.message}`);
    }
  }

  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  const min = Math.min(...times);
  const max = Math.max(...times);
  const cachedAvg = cachedTimes.length > 0
    ? cachedTimes.reduce((a, b) => a + b, 0) / cachedTimes.length
    : 0;

  console.log(`\n  Results for ${name}:`);
  console.log(`  - Average: ${avg.toFixed(2)}ms`);
  console.log(`  - Min: ${min}ms`);
  console.log(`  - Max: ${max}ms`);
  console.log(`  - Cached requests: ${cachedTimes.length}/${ITERATIONS}`);
  if (cachedAvg > 0) {
    console.log(`  - Cached average: ${cachedAvg.toFixed(2)}ms`);
    console.log(`  - Cache speedup: ${((avg - cachedAvg) / avg * 100).toFixed(1)}%`);
  }

  return {
    times,
    avg,
    min,
    max,
    cachedTimes,
    cachedAvg,
    cacheHitRate: (cachedTimes.length / ITERATIONS * 100).toFixed(1),
  };
}

/**
 * Run all performance tests
 */
async function runPerformanceTests() {
  console.log('='.repeat(60));
  console.log('OPG Marketplace API Performance Tests');
  console.log('='.repeat(60));
  console.log(`\nAPI Base URL: ${API_BASE_URL}`);
  console.log(`Iterations per endpoint: ${ITERATIONS}\n`);

  try {
    // Test Products List
    results.products = await measureEndpoint('/products', 'Products List');

    // Test Single Product (assuming product ID exists)
    // You may need to adjust the ID based on your database
    results.productById = await measureEndpoint('/products/67555c5f9a7fd80f1e9f3db0', 'Single Product');

    // Test Farms List
    results.farms = await measureEndpoint('/farms', 'Farms List');

    // Test Single Farm
    results.farmById = await measureEndpoint('/farms/675572679a7fd80f1e9f4131', 'Single Farm');

    // Test Product Categories
    results.categories = await measureEndpoint('/products/categories/list', 'Product Categories');

    // Test Product Stats
    results.productStats = await measureEndpoint('/products/stats/overview', 'Product Statistics');

    // Print summary
    printSummary();

  } catch (error) {
    console.error('\nError running performance tests:', error.message);
    console.error('Make sure the API server is running and accessible.');
  }
}

/**
 * Print performance test summary
 */
function printSummary() {
  console.log('\n' + '='.repeat(60));
  console.log('PERFORMANCE TEST SUMMARY');
  console.log('='.repeat(60));

  const endpoints = Object.keys(results);

  console.log('\n┌────────────────────────┬──────────┬──────────┬──────────┬────────────┐');
  console.log('│ Endpoint               │ Avg (ms) │ Min (ms) │ Max (ms) │ Cache Hit  │');
  console.log('├────────────────────────┼──────────┼──────────┼──────────┼────────────┤');

  endpoints.forEach(key => {
    const result = results[key];
    if (result.avg > 0) {
      const name = key.padEnd(22);
      const avg = result.avg.toFixed(0).padStart(8);
      const min = result.min.toString().padStart(8);
      const max = result.max.toString().padStart(8);
      const cacheRate = `${result.cacheHitRate}%`.padStart(10);

      console.log(`│ ${name} │ ${avg} │ ${min} │ ${max} │ ${cacheRate} │`);
    }
  });

  console.log('└────────────────────────┴──────────┴──────────┴──────────┴────────────┘');

  // Performance insights
  console.log('\n📊 PERFORMANCE INSIGHTS:');

  const totalAvg = endpoints.reduce((sum, key) => sum + results[key].avg, 0) / endpoints.filter(key => results[key].avg > 0).length;
  console.log(`\n   Overall Average Response Time: ${totalAvg.toFixed(2)}ms`);

  const totalCacheRate = endpoints.reduce((sum, key) => sum + parseFloat(results[key].cacheHitRate || 0), 0) / endpoints.filter(key => results[key].avg > 0).length;
  console.log(`   Overall Cache Hit Rate: ${totalCacheRate.toFixed(1)}%`);

  console.log('\n✅ OPTIMIZATIONS APPLIED:');
  console.log('   ✓ Database queries use .lean() for read-only operations');
  console.log('   ✓ Database queries use .select() to fetch only needed fields');
  console.log('   ✓ Database indexes on frequently queried fields');
  console.log('   ✓ Response caching for GET requests (5-10 minutes)');
  console.log('   ✓ Optimized image serving with cache headers');

  console.log('\n💡 RECOMMENDATIONS:');
  if (totalAvg > 500) {
    console.log('   ⚠  Average response time > 500ms - consider additional optimizations');
  } else if (totalAvg > 200) {
    console.log('   ⚠  Average response time > 200ms - good but can be improved');
  } else {
    console.log('   ✓  Excellent response times (< 200ms)');
  }

  if (totalCacheRate < 50) {
    console.log('   ⚠  Low cache hit rate - ensure cache middleware is working properly');
  } else {
    console.log('   ✓  Good cache hit rate');
  }

  console.log('\n' + '='.repeat(60) + '\n');
}

// Run the tests
console.log('Starting performance tests...\n');
runPerformanceTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
