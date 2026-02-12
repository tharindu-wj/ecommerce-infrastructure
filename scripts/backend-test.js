
const fetch = require('node-fetch'); // Ensure node-fetch is available or use native fetch if node 18+

const API_URL = 'http://localhost:3000/api';

async function testBackend() {
    console.log('--- BACKEND API TEST ---');
    console.log(`Target: ${API_URL}`);

    // 1. Health Check (optional, implies server is up)
    
    // 2. Auth - Register/Login
    console.log('\n[1] Authentication');
    let token = '';
    const adminUser = {
        email: 'admin@heavenly.com',
        password: 'Password123!',
        firstName: 'Test',
        lastName: 'Admin'
    };

    // Login
    let loginRes = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminUser.email, password: adminUser.password })
    });

    if (loginRes.ok) {
        const data = await loginRes.json();
        token = data.access_token;
        console.log('✅ Login Successful');
    } else {
        console.log('⚠️ Login Failed, trying registration...');
        const regRes = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(adminUser)
        });
        
        if (regRes.ok || regRes.status === 409) {
             console.log(`✅ Registration Status: ${regRes.status}`);
             // Retry login
             loginRes = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: adminUser.email, password: adminUser.password })
            });
            const data = await loginRes.json();
            token = data.access_token;
            console.log(token ? '✅ Login Successful (Retry)' : '❌ Login Failed (Retry)');
        } else {
            console.log(`❌ Registration Failed: ${regRes.status} ${await regRes.text()}`);
        }
    }

    if (!token) {
        console.error('❌ Cannot proceed without token');
        return;
    }

    const authHeaders = { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };

    // 3. Categories
    console.log('\n[2] Categories');
    let categoryId = '';
    
    // Try Create
    const catData = { name: 'Women Tests', slug: 'women-tests', isActive: true };
    const createCatRes = await fetch(`${API_URL}/categories`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(catData)
    });
    console.log(`Create Category Response: ${createCatRes.status}`);
    
    if (createCatRes.ok) {
        const c = await createCatRes.json();
        categoryId = c._id;
        console.log(`✅ Category Created: ${categoryId}`);
    } else if (createCatRes.status === 409) {
        console.log('⚠️ Category exists, fetching usage...');
    } else {
        console.log(`❌ Category Create Error: ${await createCatRes.text()}`);
    }

    // Find if missing
    if (!categoryId) {
        const listRes = await fetch(`${API_URL}/categories`, { headers: authHeaders });
        const list = await listRes.json();
        console.log(`Found ${list.length} categories`);
        if (list.length > 0) {
            categoryId = list[0]._id;
            console.log(`✅ Using existing category: ${categoryId} (${list[0].name})`);
        }
    }

    if (!categoryId) {
        console.error('❌ No category available to create products');
        return;
    }

    // 4. Products
    console.log('\n[3] Products');
    const productData = {
        name: 'Backend Test Shirt',
        description: 'Verified via script',
        price: 99,
        stock: 100,
        slug: 'backend-test-shirt',
        images: [],
        brand: 'TEST',
        categoryId: categoryId
    };

    const createProdRes = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(productData)
    });

    console.log(`Create Product Response: ${createProdRes.status}`);
    if (createProdRes.ok) {
        console.log('✅ Product Created');
    } else if (createProdRes.status === 409) {
        console.log('✅ Product already exists');
    } else {
        console.log(`❌ Product Create Error: ${await createProdRes.text()}`);
    }

    // LIST
    const listProdRes = await fetch(`${API_URL}/products`, { headers: authHeaders });
    const products = await listProdRes.json();
    console.log(`\nTotal Products in DB: ${products.length}`);
    products.forEach(p => console.log(` - ${p.name} ($${p.price}) slug:${p.slug}`));

    console.log('\n--- TEST COMPLETE ---');
}

testBackend();
