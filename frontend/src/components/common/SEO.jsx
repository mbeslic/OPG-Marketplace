import { Helmet } from 'react-helmet-async';

/**
 * SEO Component
 *
 * Manages meta tags for SEO optimization
 * Requires react-helmet-async to be installed: npm install react-helmet-async
 *
 * @param {string} title - Page title
 * @param {string} description - Page description
 * @param {string} keywords - SEO keywords (comma-separated)
 * @param {string} image - OG image URL
 * @param {string} url - Canonical URL
 * @param {string} type - Page type (website, article, product)
 */
function SEO({
  title = 'OPG Tržnica - Svježi lokalni proizvodi s hrvatskih OPG-ova',
  description = 'Otkrijte i kupite svježe, organske proizvode izravno od lokalnih hrvatskih OPG-ova. Podržite domaću poljoprivredu i uživajte u svježem voću, povrću, mliječnim proizvodima i još mnogo toga.',
  keywords = 'OPG, OPG tržnica, hrvatska tržnica, lokalni proizvodi, organska hrana, svježe s farme, povrće, voće, mliječni proizvodi, poljoprivreda, domaći proizvodi',
  image = '/og-image.png',
  url,
  type = 'website',
  author = 'OPG Tržnica',
  locale = 'hr_HR',
}) {
  const siteTitle = 'OPG Tržnica';
  const fullTitle = title === siteTitle ? title : `${title} | ${siteTitle}`;
  const canonicalUrl = url || window.location.href;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content={author} />

      {/* Canonical URL */}
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:locale" content={locale} />
      <meta property="og:site_name" content={siteTitle} />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={canonicalUrl} />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={image} />

      {/* Additional Meta Tags */}
      <meta name="robots" content="index, follow" />
      <meta name="language" content="Croatian" />
      <meta name="revisit-after" content="7 days" />
      <meta httpEquiv="Content-Type" content="text/html; charset=utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />

      {/* Mobile */}
      <meta name="theme-color" content="#2d5016" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      <meta name="apple-mobile-web-app-title" content={siteTitle} />

      {/* JSON-LD Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': type === 'product' ? 'Product' : 'WebSite',
          name: fullTitle,
          description: description,
          url: canonicalUrl,
          image: image,
          ...(type === 'website' && {
            potentialAction: {
              '@type': 'SearchAction',
              target: `${window.location.origin}/search?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          }),
        })}
      </script>
    </Helmet>
  );
}

export default SEO;
