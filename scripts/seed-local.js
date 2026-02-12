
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

  // 3. Create Category (REQUIRED for products)
  console.log('Creating category...');
  let categoryId = '';
  try {
    const res = await fetch(`${API_URL}/categories`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        name: 'Women',
        slug: 'women',
        isActive: true
      })
    });
    const cat = await res.json().catch(() => ({})); 
    console.log('Category creation response:', res.status, JSON.stringify(cat));
    
    // If successful, or 400 (exists)
    if (res.ok) {
        categoryId = cat._id;
    } else {
        // Fetch existing
        const listRes = await fetch(`${API_URL}/categories`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const list = await listRes.json();
        const existing = list.find(c => c.slug === 'women');
        if (existing) categoryId = existing._id;
    }
    console.log('Using Category ID:', categoryId);
  } catch (e) {
    console.error('Category error:', e);
  }

  if (!categoryId) {
    console.error('Failed to get Category ID. Cannot create products.');
    return;
  }

  // 4. Create Products
  console.log('Creating products...');
  const products = [
    {
      name: 'Oversized Cotton Shirt',
      description: 'Classic oversized shirt in crisp white cotton.',
      price: 120,
      stock: 50,
      images: ['https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800'],
      brand: 'HEAVENLY',
      slug: 'oversized-cotton-shirt',
      categoryId: categoryId // FIX: Added required field
    },
    {
      name: 'Silk Evening Dress',
      description: 'Elegant black silk dress for evening wear.',
      price: 450,
      stock: 20,
      images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800'],
      brand: 'HEAVENLY',
      slug: 'silk-evening-dress',
      categoryId: categoryId
    },
    {
      name: 'Detailed Denim Jacket',
      description: 'Vintage wash denim jacket with intricate details.',
      price: 220,
      stock: 30,
      images: ['https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800'],
      brand: 'DENIM CO',
      slug: 'detailed-denim-jacket',
      categoryId: categoryId
    },
    {
      name: 'Leather Crossbody Bag',
      description: 'Minimalist leather bag in tan.',
      price: 340,
      stock: 15,
      images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800'],
      brand: 'HEAVENLY',
      slug: 'leather-crossbody-bag',
      categoryId: categoryId
    }
  ];

  for (const p of products) {
    try {
      const res = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(p)
      });
      if (res.ok) {
        console.log(`Created ${p.name}`);
      } else {
        const err = await res.json();
        console.log(`Failed to create ${p.name}:`, res.status, JSON.stringify(err));
      }
    } catch (e) {
      console.log(`Error creating ${p.name}`, e.message);
    }
  }

  console.log('Seeding complete.');
}

seed();
