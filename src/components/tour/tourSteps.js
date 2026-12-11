export const ADMIN_TOUR_STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to DripRack Admin Control Center',
    category: 'OVERVIEW',
    route: '/dashboard',
    selector: null,
    whatItIs:
      'Your single live operating console for the entire DripRack storefront (dripprack-store.vercel.app), inventory ledger, orders, and media assets.',
    howToUse: [
      'Every change you save here updates the live customer website within ~10 seconds.',
      'Use the left navigation rail (or Quick-Jump search at the top) to switch between Store Operations and Storefront CMS.',
      'You can exit this tour anytime and restart it from the "Panel Guide" button in the top bar.'
    ]
  },
  {
    id: 'topbar-controls',
    title: 'Quick-Jump Search, API Heartbeat & Guide',
    category: 'NAVIGATION',
    route: '/dashboard',
    selector: '[data-tour="topbar-bar"]',
    whatItIs:
      'Top utility bar showing real-time backend connectivity ("API LIVE"), your operator role badge ("RBAC: ADMIN"), and fast keyboard navigation.',
    howToUse: [
      'Type any module name ("products", "collabs", "settings") in Quick-Jump and press Enter to switch pages immediately.',
      'Check the cloud indicator ("API LIVE" / "API CONNECTED") to verify Render backend health before uploading large videos.',
      'Click "Panel Guide" in the top bar whenever you want to replay this walkthrough.'
    ]
  },
  {
    id: 'dashboard-metrics',
    title: 'Executive Dashboard Telemetry',
    category: 'STORE OPERATIONS',
    route: '/dashboard',
    selector: '[data-tour="dashboard-content"]',
    whatItIs:
      'Live financial, fulfillment, and stock health aggregated directly from MongoDB orders and inventory.',
    howToUse: [
      'Recognized Revenue tracks paid orders in base currency (USD cents), while Storefront prices display in ₹ INR.',
      'Watch "Action Required" for confirmed/processing orders waiting to be packed and shipped.',
      'Use "Critical Stock" cards to jump straight into restocking low-inventory silhouettes.'
    ]
  },
  {
    id: 'orders-fulfillment',
    title: 'Orders & Fulfillment Pipeline',
    category: 'ORDERS',
    route: '/orders',
    selector: '[data-tour="nav-orders"]',
    whatItIs:
      'Manages customer orders placed via Cash on Delivery (COD) or online Dodo checkout (UPI / Cards / NetBanking).',
    howToUse: [
      'Click any order row to inspect shipping destination, ordered garment sizes (e.g. SIZE: M), and payment status.',
      'Advance status sequentially: Confirmed → Processing → Shipped (add courier tracking number) → Delivered.',
      'For Cash on Delivery orders, confirm payment collection when marking Delivered.'
    ]
  },
  {
    id: 'products-catalog',
    title: 'Products Catalog & Dual INR Pricing',
    category: 'CATALOG',
    route: '/products',
    selector: '[data-tour="nav-products"]',
    whatItIs:
      'Complete catalog manager controlling SKUs, prices, 10-photo galleries, runway videos, hover pose images, and sizing tables.',
    howToUse: [
      'Enter selling prices in USD base — a live preview shows exact ₹ INR customer retail pricing automatically (rounded to 9).',
      'Use "Upload" under Product Gallery Images or MediaUploader for Secondary Hover Pose & Runway Video.',
      'Open "Size Chart, Fabric Specs, Model Fit & Outfit Pairing" to manage size dropdowns, model specs, and "Styled With" cross-sells.'
    ]
  },
  {
    id: 'storefront-videos',
    title: 'Storefront Sections, Videos & Instagram Wall',
    category: 'VISUAL CMS',
    route: '/storefront',
    selector: '[data-tour="nav-storefront"]',
    whatItIs:
      'Full control over homepage banners, ambient videos, Shop the Look outfit curations, Back in Stock, and The Instagram Wall.',
    howToUse: [
      'Toggle any section Show / Hide switch to hide or display blocks on the live homepage instantly.',
      'Inside Edit, upload MP4/WebM videos (<15 MB recommended for mobile speed, max 100 MB) or photos via drag-and-drop.',
      'Use "+ Add Section" or edit "The Instagram Wall" to add 9:16 video reels and verified buyer reviews.'
    ]
  },
  {
    id: 'category-taxonomy',
    title: 'Category Taxonomy & Shop by Category',
    category: 'CATALOG',
    route: '/categories',
    selector: '[data-tour="nav-categories"]',
    whatItIs:
      'Controls the active product categories (Jackets, Hoodies, Shirts, T-Shirts, Pants, Sweatshirts) and their homepage editorial tiles.',
    howToUse: [
      'Upload custom banner images or looping videos for each category tile.',
      'Customize Sort Order (1–6) and badge labels (e.g. "520 GSM Fleece").',
      'Deactivating a category safely hides its products from public storefront listings without deleting historical order data.'
    ]
  },
  {
    id: 'collections-collabs',
    title: 'Collections & Brand Collaborations',
    category: 'CAMPAIGNS',
    route: '/collections',
    selector: '[data-tour="nav-collections"]',
    whatItIs:
      'Drives seasonal capsules, curated drops, and the Homepage "COLLABS" showcase with countdown timers.',
    howToUse: [
      'Set Type = "Brand Collaboration" and toggle "Feature on Home" to showcase on the main storefront Collabs block.',
      'Fill Partner Brand, Drop Tag, ISO Countdown Drop Date, banner photo/video, and select curated products.',
      'Each collection creates a live dedicated URL at /collections/<slug>.'
    ]
  },
  {
    id: 'projects-lookbooks',
    title: 'Editorial Projects & Lookbooks',
    category: 'EDITORIAL',
    route: '/projects',
    selector: '[data-tour="nav-projects"]',
    whatItIs:
      'Publishes campaign lookbook stories at /projects and /projects/<slug>.',
    howToUse: [
      'Upload a Hero Cover Image and write the campaign statement.',
      'Add multiple gallery frames choosing FULL_BLEED or two-up editorial layouts with captions.',
      'Tag published garments inside "Shop the Editorial" so shoppers can click straight to buy.'
    ]
  },
  {
    id: 'store-settings',
    title: 'Store Settings, Rates & Drip Club Subscribers',
    category: 'CONFIGURATION',
    route: '/settings',
    selector: '[data-tour="nav-settings"]',
    whatItIs:
      'Global storefront configuration: announcements, marquee ticker, currency rate, free-shipping rules, WhatsApp/socials, and newsletter emails.',
    howToUse: [
      'Currency & Shipping tab: update the USD-to-INR conversion multiplier (default 85) and Free Shipping threshold (₹1,999).',
      'Announcement & Marquee tab: edit the top promo bar link and scrolling black ticker slogans live.',
      'Drip Club Subscribers tab: view all customer emails collected from the storefront DRIP10 offer.'
    ]
  },
  {
    id: 'inventory-movements',
    title: 'Inventory & Stock Ledger',
    category: 'OPERATIONS',
    route: '/inventory',
    selector: '[data-tour="nav-inventory"]',
    whatItIs:
      'Audited warehouse ledger tracking available vs reserved stock for every SKU.',
    howToUse: [
      'Select any product and apply a positive (+) restock or negative (-) write-off adjustment with an audit reason.',
      'New products start with 0 stock — remember to adjust initial stock here right after creating a product!'
    ]
  },
  {
    id: 'audit-logs',
    title: 'Security Audit Trail & Storage Tips',
    category: 'GOVERNANCE',
    route: '/audit-logs',
    selector: '[data-tour="nav-audit-logs"]',
    whatItIs:
      'Immutable chronological log of operator logins, product/pricing edits, inventory adjustments, and order status updates.',
    howToUse: [
      'Review Audit Logs anytime to trace who modified prices, stock levels, or order statuses.',
      'Storage reminder: Uploaded images and videos share your MongoDB Atlas cluster quota (512 MB on free M0) — keep videos trimmed/compressed.'
    ]
  }
];
