
const API_URL = 'http://localhost:3000/api';

async function seed() {
  console.log('Seeding data to', API_URL);

  // 1. Register Admin
  console.log('Registering admin...');
  const adminCreds = {
    email: 'admin@heavenly.com',
    password: 'Password123!',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin'
  };

  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(adminCreds)
    });
    console.log('Register status:', res.status);
  } catch (e) {
    console.log('Register failed (might exist):', e.message);
  }

  // 2. Login
  console.log('Logging in...');
  let token = '';
  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminCreds.email, password: adminCreds.password })
    });
    const data = await res.json();
    token = data.access_token;
    console.log('Login successful, token obtained.');
  } catch (e) {
    console.error('Login failed:', e.message);
    return;
  }

  const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  // 3. Create Categories
  console.log('\n--- Creating Categories ---');
  const categories = [
    { name: 'Women',       slug: 'women',       isActive: true },
    { name: 'Men',         slug: 'men',         isActive: true },
    { name: 'Kids',        slug: 'kids',        isActive: true },
    { name: 'Accessories', slug: 'accessories', isActive: true },
  ];

  const categoryMap = {};  // slug -> id

  for (const cat of categories) {
    try {
      const res = await fetch(`${API_URL}/categories`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(cat)
      });
      const body = await res.json().catch(() => ({}));

      if (res.ok) {
        categoryMap[cat.slug] = body._id;
        console.log(`  ✓ Created "${cat.name}" → ${body._id}`);
      } else {
        // Already exists – fetch ID from list
        const listRes = await fetch(`${API_URL}/categories`);
        const list = await listRes.json();
        const existing = list.find(c => c.slug === cat.slug);
        if (existing) {
          categoryMap[cat.slug] = existing._id;
          console.log(`  ↳ "${cat.name}" already exists → ${existing._id}`);
        } else {
          console.log(`  ✗ "${cat.name}" failed:`, res.status, JSON.stringify(body));
        }
      }
    } catch (e) {
      console.error(`  ✗ Error creating "${cat.name}":`, e.message);
    }
  }

  console.log('\nCategory map:', categoryMap);

  if (Object.keys(categoryMap).length === 0) {
    console.error('No categories created. Cannot seed products.');
    return;
  }

  // 4. Create Products
  console.log('\n--- Creating Products ---');

  const products = [
    // ──── Women ────
    {
      name: 'Oversized Cotton Shirt',
      description: 'Classic oversized shirt in crisp white cotton. A wardrobe staple featuring a relaxed silhouette with dropped shoulders and a slightly longer hem.',
      price: 120,
      stock: 50,
      images: ['https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800'],
      brand: 'HEAVENLY',
      slug: 'oversized-cotton-shirt',
      categoryId: categoryMap['women']
    },
    {
      name: 'Silk Evening Dress',
      description: 'Elegant floor-length dress in flowing silk. Perfect for special occasions with a flattering draped neckline and subtle side slit.',
      price: 450,
      stock: 20,
      images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800'],
      brand: 'HEAVENLY',
      slug: 'silk-evening-dress',
      categoryId: categoryMap['women']
    },
    {
      name: 'Linen Wrap Dress',
      description: 'Effortlessly chic wrap dress in breathable linen. Adjustable waist tie for a flattering fit.',
      price: 165,
      stock: 35,
      images: ['https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800'],
      brand: 'HEAVENLY',
      slug: 'linen-wrap-dress',
      categoryId: categoryMap['women']
    },
    {
      name: 'Tailored Wool Blazer',
      description: 'Structured single-breasted blazer in Italian wool. Peak lapels and a nipped waist.',
      price: 380,
      stock: 25,
      images: ['https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=800'],
      brand: 'HEAVENLY',
      slug: 'tailored-wool-blazer',
      categoryId: categoryMap['women']
    },
    {
      name: 'Cashmere V-Neck Sweater',
      description: 'Ultra-soft cashmere sweater with a relaxed V-neck. Lightweight yet cozy for layering.',
      price: 290,
      stock: 40,
      images: ['https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800'],
      brand: 'HEAVENLY',
      slug: 'cashmere-vneck-sweater',
      categoryId: categoryMap['women']
    },

    // ──── Men ────
    {
      name: 'Slim Fit Oxford Shirt',
      description: 'Timeless oxford shirt in premium cotton with a button-down collar. Perfect from office to weekend.',
      price: 95,
      stock: 60,
      images: ['https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800'],
      brand: 'HEAVENLY',
      slug: 'slim-fit-oxford-shirt',
      categoryId: categoryMap['men']
    },
    {
      name: 'Merino Wool Crew Neck',
      description: 'Lightweight merino wool sweater that breathes and regulates temperature. Ribbed cuffs and hem.',
      price: 175,
      stock: 45,
      images: ['https://images.unsplash.com/photo-1614975059251-992f11792571?w=800'],
      brand: 'HEAVENLY',
      slug: 'merino-wool-crew-neck',
      categoryId: categoryMap['men']
    },
    {
      name: 'Chino Trousers',
      description: 'Modern slim-fit chinos in stretch cotton twill. Versatile enough for any occasion.',
      price: 110,
      stock: 55,
      images: ['https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800'],
      brand: 'HEAVENLY',
      slug: 'chino-trousers',
      categoryId: categoryMap['men']
    },
    {
      name: 'Leather Bomber Jacket',
      description: 'Buttery-soft nappa leather bomber with ribbed collar and cuffs. Fully lined.',
      price: 580,
      stock: 12,
      images: ['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800'],
      brand: 'HEAVENLY',
      slug: 'leather-bomber-jacket',
      categoryId: categoryMap['men']
    },

    // ──── Kids ────
    {
      name: 'Kids Organic T-Shirt',
      description: 'Soft organic cotton tee in a cheerful palette. GOTS certified and gentle on sensitive skin.',
      price: 35,
      stock: 80,
      images: ['https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800'],
      brand: 'HEAVENLY KIDS',
      slug: 'kids-organic-tshirt',
      categoryId: categoryMap['kids']
    },
    {
      name: 'Kids Raincoat',
      description: 'PFC-free waterproof raincoat with reflective details and welded seams. Adventure-ready.',
      price: 65,
      stock: 40,
      images: ['https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=800'],
      brand: 'HEAVENLY KIDS',
      slug: 'kids-raincoat',
      categoryId: categoryMap['kids']
    },

    // ──── Accessories ────
    {
      name: 'Leather Crossbody Bag',
      description: 'Minimalist crossbody bag in full-grain leather. Adjustable strap and interior zip pocket.',
      price: 340,
      stock: 15,
      images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800'],
      brand: 'HEAVENLY',
      slug: 'leather-crossbody-bag',
      categoryId: categoryMap['accessories']
    },
    {
      name: 'Detailed Denim Jacket',
      description: 'Vintage wash denim jacket with intricate embroidered details and brass hardware.',
      price: 220,
      stock: 30,
      images: ['https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800'],
      brand: 'DENIM CO',
      slug: 'detailed-denim-jacket',
      categoryId: categoryMap['accessories']
    },
    {
      name: 'Wool Scarf',
      description: 'Oversized lambswool scarf with fringed edges. Wonderfully warm and naturally breathable.',
      price: 85,
      stock: 50,
      images: ['https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=800'],
      brand: 'HEAVENLY',
      slug: 'wool-scarf',
      categoryId: categoryMap['accessories']
    },
    {
      name: 'Canvas Tote Bag',
      description: 'Heavy-duty organic canvas tote with reinforced handles. Spacious enough for everyday use.',
      price: 55,
      stock: 70,
      images: ['https://images.unsplash.com/photo-1544816155-12df9643f363?w=800'],
      brand: 'HEAVENLY',
      slug: 'canvas-tote-bag',
      categoryId: categoryMap['accessories']
    },
  ];

  for (const p of products) {
    try {
      const res = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(p)
      });
      if (res.ok) {
        console.log(`  ✓ ${p.name}`);
      } else {
        const err = await res.json();
        console.log(`  ✗ ${p.name}: ${res.status} ${err.message || JSON.stringify(err)}`);
      }
    } catch (e) {
      console.log(`  ✗ ${p.name}: ${e.message}`);
    }
  }

  console.log('\n✅ Seeding complete.');
  console.log(`   ${categories.length} categories, ${products.length} products`);
}

seed();
