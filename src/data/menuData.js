export const CATEGORIES = ['The Classics', 'The Signatures', 'The Premium'];

const img = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

export const MENU_ITEMS = [
  // ---- The Classics ----
  {
    id: 'americano',
    name: 'Americano',
    category: 'The Classics',
    hotPrice: 110,
    icedPrice: 120,
    price: 110,
    description: 'Bold espresso served hot or poured over ice.',
    image: img('photo-1514432324607-a09d9b4aefdd'),
  },
  {
    id: 'cappuccino',
    name: 'Cappuccino',
    category: 'The Classics',
    hotPrice: 110,
    icedPrice: 120,
    price: 110,
    description: 'Espresso with steamed milk and a light, airy foam.',
    image: img('photo-1572442388796-11668a67e53d'),
  },
  {
    id: 'caramel-macchiato',
    name: 'Caramel Macchiato',
    category: 'The Classics',
    hotPrice: 135,
    icedPrice: 150,
    price: 135,
    description: 'Espresso, milk, vanilla, and caramel.',
    image: img('photo-1485808191679-5f86510681a2'),
  },
  {
    id: 'cafe-latte',
    name: 'Cafe Latte',
    category: 'The Classics',
    hotPrice: 140,
    icedPrice: 170,
    price: 140,
    description: 'Smooth espresso balanced with steamed milk.',
    image: img('photo-1561882468-9110e03e0f78'),
  },
  {
    id: 'spanish-latte',
    name: 'Spanish Latte',
    category: 'The Classics',
    hotPrice: 135,
    icedPrice: 150,
    price: 135,
    description: 'Espresso with sweetened milk and a creamy finish.',
    image: img('photo-1570968915860-54d5c301fa9f'),
  },
  {
    id: 'vanilla-latte',
    name: 'Vanilla Latte',
    category: 'The Classics',
    hotPrice: 135,
    icedPrice: 150,
    price: 135,
    description: 'Espresso and milk softened with vanilla.',
    image: img('photo-1461023058943-07fcbe16d735'),
  },

  // ---- The Signatures ----
  {
    id: 'cheesecake',
    name: 'Cheesecake',
    category: 'The Signatures',
    hotPrice: 135,
    icedPrice: 170,
    price: 135,
    description: 'Creamy cheesecake-flavored latte.',
    image: img('photo-1533134242443-d4fd215305ad'),
  },
  {
    id: 'chocolate-macadamia',
    name: 'Chocolate Macadamia',
    category: 'The Signatures',
    hotPrice: 140,
    icedPrice: 170,
    price: 140,
    description: 'Chocolate and roasted macadamia in a smooth coffee latte.',
    image: img('photo-1578314675249-a6910f80cc4e'),
  },
  {
    id: 'dark-mocha',
    name: 'Dark Mocha',
    category: 'The Signatures',
    hotPrice: 135,
    icedPrice: 165,
    price: 135,
    description: 'Deep dark chocolate blended with espresso.',
    image: img('photo-1511381939415-e44015466834'),
  },
  {
    id: 'hazel-nut',
    name: 'Hazel Nut',
    category: 'The Signatures',
    hotPrice: 135,
    icedPrice: 170,
    price: 135,
    description: 'Espresso and milk with rich hazelnut flavor.',
    image: img('photo-1606312619070-d48b4c652a52'),
  },
  {
    id: 'salted-caramel',
    name: 'Salted Caramel',
    category: 'The Signatures',
    price: 135,
    hotPrice: 135,
    icedPrice: 165,
    description: 'Sweet caramel with a delicate hint of sea salt.',
    image: img('photo-1517701604599-bb29b565090c'),
  },
  {
    id: 'macadamia-nut',
    name: 'Macadamia Nut',
    category: 'The Signatures',
    hotPrice: 140,
    icedPrice: 170,
    price: 140,
    description: 'Nutty macadamia and espresso in creamy milk.',
    image: img('photo-1508061253366-f7da158b6d46'),
  },
  {
    id: 'white-mocha',
    name: 'White Mocha',
    category: 'The Signatures',
    hotPrice: 135,
    icedPrice: 165,
    price: 135,
    description: 'Espresso and milk with white chocolate.',
    image: img('photo-1534778101976-62847782c213'),
  },
  {
    id: 'spanish-oat-latte',
    name: 'Spanish Oat Latte',
    category: 'The Signatures',
    hotPrice: 170,
    icedPrice: 185,
    price: 170,
    description: 'Sweet Spanish latte made with oat milk.',
    image: img('photo-1495474472287-4d71bcdd2085'),
  },

  // ---- The Premium ----
  {
    id: 'affogato',
    name: 'Affogato',
    category: 'The Premium',
    price: 165,
    description: 'Espresso poured over ice cream.',
    image: img('photo-1560008581-09826d1de69e'),
  },
  {
    id: 'lotus-biscoff-latte',
    name: 'Lotus Biscoff Latte',
    category: 'The Premium',
    price: 175,
    description: 'Creamy latte flavored with Lotus Biscoff.',
    image: img('photo-1558961363-fa8fdf82db35'),
  },
  {
    id: 'nutella-latte',
    name: 'Nutella Latte',
    category: 'The Premium',
    price: 175,
    description: 'Rich chocolate-hazelnut latte.',
    image: img('photo-1542990253-0d0f5be5f0ed'),
  },
];

export const CATEGORY_META = {
  'The Classics': { note: 'Classic coffee favorites' },
  'The Signatures': { note: 'Cafelino signature flavors' },
  'The Premium': { note: 'Premium special selections' },
};

export function menuItemName(itemId) {
  const menuItem = MENU_ITEMS.find((item) => item.id === itemId);
  if (menuItem) return menuItem.name;
  if (typeof itemId !== 'string') return 'Unknown menu item';

  return itemId
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => `${word[0].toUpperCase()}${word.slice(1)}`)
    .join(' ');
}
