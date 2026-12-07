export interface CircleCategory {
  id: string;
  label: string;
  image: string;
  filterCategory: string;
  filterSearch?: string;
}

export const TOP_CIRCLES: CircleCategory[] = [
  { id: 'courier-bags', label: 'COURIER BAGS', image: '/images/white-courier-bag.jpg', filterCategory: 'courier-bags' },
  { id: 'pod-bags', label: 'POD COURIER BAGS', image: '/images/courier-pod-bag.jpg', filterCategory: 'courier-bags', filterSearch: 'Pocket' },
  { id: 'zip-lock-bags', label: 'ZIP LOCK BAGS', image: '/images/ziplock-bags.jpg', filterCategory: 'zip-bags', filterSearch: 'Zip' },
  { id: 'plain-boxes', label: 'PLAIN BOXES', image: '/images/plain-boxes-stack.jpg', filterCategory: 'boxes' },
  { id: 'a4-labels', label: 'A4 SHEETS & LABELS', image: '/images/a4-label-sheets.jpg', filterCategory: 'labels', filterSearch: 'A4' },
  { id: 'colour-bags', label: 'COLOUR COURIER BAGS', image: '/images/color-courier-bags.jpg', filterCategory: 'courier-bags', filterSearch: 'Coloured' },
  { id: 'bubble-bags', label: 'BUBBLE COURIER BAGS', image: '/images/kraft-bubble-mailer.jpg', filterCategory: 'bubble-wrap', filterSearch: 'Envelopes' },
  { id: 'bopp-bags', label: 'CLEAR BOPP BAGS', image: '/images/clear-bopp-bags.jpg', filterCategory: 'zip-bags', filterSearch: 'Display' },
];

export const BOTTOM_CIRCLES: CircleCategory[] = [
  { id: 'compostable', label: 'COMPOSTABLE MAILERS', image: '/images/garment-bio-bag.jpg', filterCategory: 'courier-bags', filterSearch: 'Compostable' },
  { id: 'custom-tapes', label: 'CUSTOM BAGS & TAPES', image: '/images/custom-tapes.jpg', filterCategory: 'custom', filterSearch: 'Tape' },
  { id: 'bubble-rolls', label: 'BUBBLE WRAP ROLLS', image: '/images/bubble-roll.jpg', filterCategory: 'bubble-wrap', filterSearch: 'Roll' },
  { id: 'honeycomb-wrap', label: 'HONEY COMB WRAP', image: '/images/honeycomb-roll.jpg', filterCategory: 'bubble-wrap', filterSearch: 'Honeycomb' },
  { id: 'woven-sacks', label: 'WOVEN CARGO SACKS', image: '/images/woven-sack-clean.jpg', filterCategory: 'tape-film', filterSearch: 'Sack' },
  { id: 'corrugated-cartons', label: 'HEAVY DUTY BOXES', image: '/images/carton-5ply.jpg', filterCategory: 'boxes', filterSearch: '5-Ply' },
  { id: 'thermal-labels', label: 'DIRECT THERMAL LABELS', image: '/images/thermal-label-rolls.jpg', filterCategory: 'labels', filterSearch: 'Thermal' },
  { id: 'security-envelopes', label: 'SECURITY ENVELOPES', image: '/images/security-envelopes.jpg', filterCategory: 'courier-bags', filterSearch: 'Security' },
];

export const PROMO_FOUR_CARDS = [
  {
    id: 'eco',
    label: 'ECO FRIENDLY PACKAGING',
    image: '/images/honeycomb-roll.jpg',
    secondaryImage: '/images/eco-honeycomb-kit.jpg',
    category: 'custom',
    search: 'Kraft',
  },
  {
    id: 'marketplace',
    label: 'SELLER BOXES & POUCHES',
    image: '/images/plain-boxes-stack.jpg',
    secondaryImage: '/images/padded-mailer-alt.jpg',
    category: 'boxes',
    search: '',
  },
  {
    id: 'customized',
    label: 'CUSTOMIZED PACKAGING',
    image: '/images/custom-box.jpg',
    secondaryImage: '/images/custom-tapes.jpg',
    category: 'custom',
    search: 'Custom',
  },
  {
    id: 'bubble',
    label: 'BUBBLE COURIER BAGS',
    image: '/images/kraft-bubble-mailer.jpg',
    secondaryImage: '/images/bubble-courier.jpg',
    category: 'bubble-wrap',
    search: '',
  },
];

export interface MegaMenuItem {
  label: string;
  category: string;
  search?: string;
}

export interface MegaMenuGroup {
  title: string;
  items: MegaMenuItem[];
}

export const MEGA_MENU_COLUMNS: MegaMenuGroup[][] = [
  [
    {
      title: 'PLAIN COURIER BAGS',
      items: [
        { label: 'With POD Jacket (Invoice Pocket)', category: 'courier-bags', search: 'Pocket' },
        { label: 'NO POD Jacket (Tamper-Proof)', category: 'courier-bags', search: 'Tamper-Proof' },
        { label: 'Coloured Courier Bags', category: 'courier-bags', search: 'Coloured' },
        { label: 'Paper Courier Bags', category: 'custom', search: 'Mailers' },
        { label: 'Compostable Courier Bags', category: 'courier-bags', search: 'Compostable' },
      ],
    },
    {
      title: 'SELLER DISPATCH PACKS',
      items: [
        { label: 'Online Seller Starter Kits', category: 'custom', search: 'Starter' },
        { label: 'Marketplace Dispatch Pouches', category: 'courier-bags', search: 'Pocket' },
        { label: 'Everyday 3-Ply Boxes', category: 'boxes', search: 'Everyday' },
      ],
    },
    {
      title: 'OTHER ESSENTIALS',
      items: [
        { label: 'Packing List Document Sleeves', category: 'labels', search: 'Document' },
        { label: 'Woven 50 kg Cargo Sacks', category: 'tape-film', search: 'Sack' },
        { label: 'Box Strapping Band & Clips', category: 'tape-film', search: 'Strapping' },
      ],
    },
  ],
  [
    {
      title: 'ECO-FRIENDLY PACKAGING',
      items: [
        { label: 'Expandable Paper Mailers', category: 'custom', search: 'Mailers' },
        { label: 'Compostable Courier Bags', category: 'courier-bags', search: 'Compostable' },
        { label: 'Stand-Up Brown Kraft Bags', category: 'custom', search: 'Shopping' },
        { label: 'Honeycomb Paper Bubble Wrap', category: 'bubble-wrap', search: 'Honeycomb' },
        { label: 'Corrugated Brown Boxes', category: 'boxes' },
      ],
    },
    {
      title: 'PACKAGING TAPES',
      items: [
        { label: 'Clear & Brown BOPP Tapes', category: 'tape-film', search: 'Tape' },
        { label: 'Handheld Tape Dispenser + Rolls', category: 'tape-film', search: 'Dispenser' },
        { label: 'Stretch Cling Wrap Rolls', category: 'tape-film', search: 'Stretch' },
      ],
    },
    {
      title: 'SECURITY ENVELOPES',
      items: [
        { label: 'Tamper-Evident VOID Pouches', category: 'courier-bags', search: 'Security' },
      ],
    },
  ],
  [
    {
      title: 'PROTECTIVE PACKAGING',
      items: [
        { label: 'Bubble Courier Bags', category: 'bubble-wrap', search: 'Envelopes' },
        { label: '12-Bottle & Glassware Divider Box', category: 'boxes', search: 'Bottle' },
        { label: 'Air-Cell Bubble Wrap Rolls', category: 'bubble-wrap', search: 'Roll' },
        { label: 'Honeycomb Paper Cushion Rolls', category: 'bubble-wrap', search: 'Honeycomb' },
      ],
    },
    {
      title: 'CUSTOM PRINTED PACKAGING',
      items: [
        { label: 'Custom Logo Printed Tapes', category: 'custom', search: 'Tape' },
        { label: 'Custom Logo Printed Boxes', category: 'custom', search: 'Printed' },
        { label: 'Rigid Boutique Envelopes', category: 'custom', search: 'Envelopes' },
      ],
    },
    {
      title: 'ZIP LOCK & GARMENT BAGS',
      items: [
        { label: 'Clear Zip Lock Poly Bags', category: 'zip-bags', search: 'Reclosable' },
        { label: 'Clear BOPP Cellophane Bags', category: 'zip-bags', search: 'Display' },
        { label: 'Frosted Slider Garment Bags', category: 'zip-bags', search: 'Frosted' },
        { label: 'Mesh Zipper Document Pouches', category: 'zip-bags', search: 'Mesh' },
      ],
    },
  ],
  [
    {
      title: 'STICKER LABELS',
      items: [
        { label: '4-Cut A4 Sticker Sheets', category: 'labels', search: 'A4' },
        { label: '4×6 Direct Thermal Label Rolls', category: 'labels', search: 'Thermal' },
        { label: 'Clear Stick-On Invoice Sleeves', category: 'labels', search: 'Document' },
      ],
    },
    {
      title: 'CORRUGATED BOXES',
      items: [
        { label: '5-Ply Strong Shipping Boxes', category: 'boxes', search: '5-Ply' },
        { label: 'Flat Slim Postal Boxes', category: 'boxes', search: 'Slim' },
        { label: '7-Ply Heavy Duty Cargo Boxes', category: 'boxes', search: 'Heavy' },
      ],
    },
    {
      title: 'ORDER SUPPORT',
      items: [
        { label: 'Track Your Order', category: '__TRACK__' },
        { label: 'Request Custom Print Quote', category: '__CUSTOM_REQ__' },
      ],
    },
  ],
];

export const TESTIMONIAL_PAGES = [
  [
    {
      quote: 'Superb Seller, Fast Communication, High Quality Product, Highly Recommended!',
      author: 'SINGLA SHAILESH',
    },
    {
      quote: 'Happy to a Good Deal with you! Clean tamper-proof bags and quick Mumbai dispatch.',
      author: 'PRIYA BOAZ',
    },
    {
      quote: 'Product as described. Boxes hold heavy glass jars safely. Thanks for the great experience!',
      author: 'PIYUSH SHARMA',
    },
  ],
  [
    {
      quote: 'Ordered 500 white courier bags with pockets and received them well packed within two days.',
      author: 'AARAV MEHTA',
    },
    {
      quote: 'Honeycomb paper wrap replaced all our plastic bubble sheets without losing protection.',
      author: 'NEHA KAPOOR',
    },
    {
      quote: 'Clean 18% GST billing and simple checkout made restocking our warehouse super easy.',
      author: 'ROHAN DESHMUKH',
    },
  ],
];

export interface BlogArticle {
  id: string;
  title: string;
  date: string;
  author: string;
  image: string;
  excerpt: string;
  body: string[];
}

export const BLOG_POSTS: BlogArticle[] = [
  {
    id: 'marketplace-packing-guide',
    title: 'Seller Packaging Guidelines: What Brands Need to Know',
    date: 'September 18, 2026',
    author: 'Posted by Caseline Editorial',
    image: '/images/clear-bopp-bags.jpg',
    excerpt: 'Choosing the right clear sleeve thickness, sealing strip, and outer mailer reduces return damage across India.',
    body: [
      'Most marketplaces recommend clean transparent inner poly pouches (BOPP or frosted zipper pouches) for garments before placing them into a tamper-evident outer mailer or 3-ply box.',
      'Adding a built-in clear POD invoice pocket prevents rainwater or dust from smudging delivery barcodes during transit.',
      'Keeping 2–3 core sizes stocked cuts volumetric courier fees and speeds up daily packing.',
    ],
  },
  {
    id: 'smart-packaging-modern-business',
    title: 'Smart Packaging for Modern Businesses: Why It Matters',
    date: 'December 15, 2025',
    author: 'Posted by CASELINE PACKAGING',
    image: '/images/packing-line.jpg',
    excerpt: 'How 5-ply edge strength, bubble cushioning, and tight tape adhesion lower damage claims to near zero.',
    body: [
      'Even great products suffer bad reviews if they arrive in crushed corners or torn mailers. Switching heavy orders from 3-ply to 5-ply double-wall board keeps stacks rigid inside courier vans.',
      'For glass jars, ceramics, and bottled drinks, a 12-cell partitioned corrugated box paired with expandable honeycomb paper prevents clinking without plastic filler.',
    ],
  },
  {
    id: 'tamper-proof-courier-bags',
    title: 'All About Tamper-Proof Courier Bags & Security Pouches',
    date: 'November 8, 2025',
    author: 'Posted by CASELINE PACKAGING',
    image: '/images/courier-pod-bag.jpg',
    excerpt: 'How 65-micron destructive glue flaps and black inner films keep e-commerce dispatches completely private.',
    body: [
      'Good co-extruded poly mailers combine a bright printable white outer film with a solid carbon-black inner layer so contents remain invisible under harsh sorting lights.',
      'Once you peel the release liner and press the destructive hot-melt flap shut, the bag cannot be opened without visibly tearing or revealing VOID security marks.',
    ],
  },
];

export const POLICY_DOCS: Record<string, { title: string; body: string[] }> = {
  about: {
    title: 'About Caseline Packaging',
    body: [
      'Caseline Supply & Transit LLP (Director: Lucky Bodar) supplies ready-to-dispatch shipping cartons, tamper-proof courier bags, zip lock & BOPP pouches, bubble cushioning, sealing tapes, and address labels directly from Navi Mumbai to businesses, sellers, and households across India.',
      'Every product is stocked for quick dispatch with transparent pack pricing, free standard delivery across orders, and GST tax invoicing for registered buyers.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'We collect only your delivery contact details, address, and optional GST details needed to fulfill orders, share tracking updates, and issue compliant tax receipts.',
      'Customer information is never sold or shared with unrelated third-party marketers.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'All orders placed on CASELINE are subject to stock availability and standard courier transit schedules. Pack quantities match published SKU counts (+/- 1% manufacturing tolerance on bulk poly films).',
      'Optional business GSTIN must be entered on the checkout form prior to order placement for GST input tax credit documentation.',
    ],
  },
  refund: {
    title: 'Delivery & Refund Policy',
    body: [
      'Standard dispatch leaves our Navi Mumbai facility within 24 working hours (custom printed runs take 5–7 working days after artwork approval).',
      'Any manufacturing defect or transit damage reported within 48 hours of delivery with unboxing photos qualifies for prompt replacement or refund.',
    ],
  },
  cancellation: {
    title: 'Cancellation Policy',
    body: [
      'Standard unprinted orders can be cancelled free of charge before warehouse dispatch via our Support desk at care@caseline.in or +91 22 4890 7400.',
      'Custom logo-printed cartons, tapes, or bags cannot be cancelled once print cylinder setup begins.',
    ],
  },
};
