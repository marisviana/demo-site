function log(prefix, message, data = null) {
    const time = new Date().toISOString().split('T')[1].slice(0, -1);
    console.log(`[${time}] [${prefix}] ${message}`, data || '');
}

const getPlaceholder = (hue, icon) => `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='hsl(${hue}, 85%25, 96%25)'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-size='80' fill='hsl(${hue}, 60%25, 60%25)'%3E${icon}%3C/text%3E%3C/svg%3E`;

const PRODUCTS = [
    { id: "p1", name: "Aetheria Nova X1", manufacturer: "Quantum", price: 1199.99, specs: "16GB RAM", storage: "1TB", rating: 4.7, tags: ["Ultrabook", "Professional"], image: getPlaceholder(220, '💻') },
    { id: "p2", name: "Titanium Storm Z-3", manufacturer: "Nexus", price: 1599.99, specs: "RTX 4070", storage: "1TB", rating: 4.9, tags: ["Gaming", "High-Performance"], image: getPlaceholder(0, '🎮') },
    { id: "p3", name: "Evernote 1500", manufacturer: "Stellar", price: 524.99, specs: "8GB RAM", storage: "512GB", rating: 4.3, tags: ["Budget", "Everyday"], image: getPlaceholder(150, '📝') },
    { id: "p4", name: "Chroma Flow S-2", manufacturer: "Aura", price: 1299.99, specs: "OLED Display", storage: "1TB", rating: 4.6, tags: ["Creative", "Ultrabook"], image: getPlaceholder(280, '🎨') },
    { id: "p5", name: "Cosmic Voyager G4", manufacturer: "Vortex", price: 1899.99, specs: "RTX 4090", storage: "2TB", rating: 4.8, tags: ["Gaming", "Workstation"], image: getPlaceholder(30, '🚀') },
    { id: "p6", name: "Sentinelle X10 Pro", manufacturer: "Dynasty", price: 1050.00, specs: "Ruggedized", storage: "1TB", rating: 4.4, tags: ["Business", "Security"], image: getPlaceholder(200, '🔒') },
    { id: "p7", name: "Nexus Raider", manufacturer: "Nexus", price: 899.99, specs: "RTX 3050", storage: "512GB", rating: 4.2, tags: ["Gaming", "Budget"], image: getPlaceholder(10, '👾') },
    { id: "p8", name: "Quantum Schiller Pro", manufacturer: "Quantum", price: 2199.99, specs: "32GB RAM", storage: "2TB", rating: 4.8, tags: ["Professional", "Ultrabook", "High-Performance"], image: getPlaceholder(210, '💼') },
    { id: "p9", name: "Stellar BasicBook", manufacturer: "Stellar", price: 349.99, specs: "4GB RAM", storage: "256GB", rating: 4.0, tags: ["Budget", "Everyday"], image: getPlaceholder(140, '☕') },
    { id: "p10", name: "Aura Streamline", manufacturer: "Aura", price: 799.99, specs: "IPS Display", storage: "512GB", rating: 4.5, tags: ["Everyday", "Creative"], image: getPlaceholder(290, '🖊️') },
    { id: "p11", name: "Vortex Eclipse", manufacturer: "Vortex", price: 2499.99, specs: "RTX 4080", storage: "2TB", rating: 4.7, tags: ["Gaming", "High-Performance"], image: getPlaceholder(260, '🕹️') },
    { id: "p12", name: "Dynasty Aegis", manufacturer: "Dynasty", price: 950.00, specs: "Field-Ready", storage: "512GB", rating: 4.1, tags: ["Security", "Business"], image: getPlaceholder(190, '🛡️') }
];

let state = { 
    cart: [], 
    filters: { manufacturers: new Set(), tags: new Set(), priceCategory: null, minRating: null, storage: null },
    sort: null
};

function renderApp() {
    try {
        renderFilters();
        renderProducts();
        updateCartDisplay();
    } catch (e) { console.error("Render failed:", e); }
}

function renderFilters() {
    const manufacturers = [...new Set(PRODUCTS.map(p => p.manufacturer))].sort();
    const tags = [...new Set(PRODUCTS.flatMap(p => p.tags))].sort();
    document.getElementById('manufacturer-filters').innerHTML = manufacturers.map(m => `<label class="checkbox-label"><input type="checkbox" value="${m}" onchange="toggleFilter('manufacturers', '${m}')" ${state.filters.manufacturers.has(m) ? 'checked' : ''}>${m}</label>`).join('');
    document.getElementById('tag-filters').innerHTML = tags.map(t => `<label class="checkbox-label"><input type="checkbox" value="${t}" onchange="toggleFilter('tags', '${t}')" ${state.filters.tags.has(t) ? 'checked' : ''}>${t}</label>`).join('');
}

function renderProducts() {
    let filtered = PRODUCTS.filter(p => {
        if (state.filters.manufacturers.size > 0 && !state.filters.manufacturers.has(p.manufacturer)) return false;
        if (state.filters.tags.size > 0 && !p.tags.some(t => state.filters.tags.has(t))) return false;
        if (state.filters.storage && p.storage !== state.filters.storage) return false;
        if (state.filters.minRating && p.rating < state.filters.minRating) return false;
        if (state.filters.priceCategory === 'budget' && p.price >= 1000) return false;
        if (state.filters.priceCategory === 'mid' && (p.price < 1000 || p.price > 1500)) return false;
        if (state.filters.priceCategory === 'premium' && p.price <= 1500) return false;
        return true;
    });
    if (state.sort === 'price_asc') filtered.sort((a, b) => a.price - b.price);

    document.getElementById('product-grid').innerHTML = filtered.map(p => `
        <div class="card">
            <div class="card-img-wrapper"><img src="${p.image}" alt="${p.name}"></div>
            <div class="product-vendor">${p.manufacturer}</div>
            <div class="product-title">${p.name}</div>
            <div class="product-meta">
                <div class="rating">★ ${p.rating}</div>
                <div class="storage-badge">${p.storage}</div>
                <div>${p.specs}</div>
            </div>
            <div class="tags">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
            <div class="price-row">
                <div class="price">$${p.price.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</div>
                <button class="btn" onclick="addToCart('${p.id}')">Add to Cart</button>
            </div>
        </div>
    `).join('');
}

function updateCartDisplay() {
    const total = state.cart.reduce((sum, item) => sum + item.price, 0);
    document.getElementById('cart-text').textContent = `${state.cart.length} items ($${total.toFixed(2)})`;
    if (state.cart.length > 0) {
        const cartEl = document.getElementById('cart-display');
        if (cartEl) { cartEl.classList.add('bump'); setTimeout(() => cartEl.classList.remove('bump'), 300); }
    }
}

window.toggleFilter = (type, value) => { if (state.filters[type].has(value)) state.filters[type].delete(value); else state.filters[type].add(value); renderApp(); };
window.addToCart = (productId) => { const product = PRODUCTS.find(p => p.id === productId); if (product) { state.cart.push(product); renderApp(); return true; } return false; };
window.clearCart = () => { state.cart = []; renderApp(); return true; };
window.resetAll = () => { state.filters = { manufacturers: new Set(), tags: new Set(), priceCategory: null, minRating: null, storage: null }; state.sort = null; renderApp(); }

async function registerTools() {
    if (!navigator.modelContext) { log('ERROR', 'WebMCP API not found.'); return; }
    try {
        navigator.modelContext.registerTool({ name: 'show_gaming_laptops', description: 'Show gaming laptops.', inputSchema: { type: 'object', properties: {} }, execute: async () => { state.filters.tags.add('Gaming'); renderApp(); return 'Filtered by Gaming'; } });
        navigator.modelContext.registerTool({ name: 'show_ultrabooks', description: 'Show ultrabooks.', inputSchema: { type: 'object', properties: {} }, execute: async () => { state.filters.tags.add('Ultrabook'); renderApp(); return 'Filtered by Ultrabook'; } });
        navigator.modelContext.registerTool({ name: 'filter_price_budget', description: 'Show laptops under $1000.', inputSchema: { type: 'object', properties: {} }, execute: async () => { state.filters.priceCategory = 'budget'; renderApp(); return 'Applied budget price filter (<$1000)'; } });
        navigator.modelContext.registerTool({ name: 'filter_price_premium', description: 'Show laptops over $1500.', inputSchema: { type: 'object', properties: {} }, execute: async () => { state.filters.priceCategory = 'premium'; renderApp(); return 'Applied premium price filter (>$1500)'; } });
        navigator.modelContext.registerTool({ name: 'filter_storage_1tb', description: 'Show 1TB laptops.', inputSchema: { type: 'object', properties: {} }, execute: async () => { state.filters.storage = '1TB'; renderApp(); return 'Applied 1TB filter'; } });
        navigator.modelContext.registerTool({ name: 'filter_storage_2tb', description: 'Show 2TB laptops.', inputSchema: { type: 'object', properties: {} }, execute: async () => { state.filters.storage = '2TB'; renderApp(); return 'Applied 2TB filter'; } });
        navigator.modelContext.registerTool({ name: 'filter_highly_rated', description: 'Show 4.5+ star laptops.', inputSchema: { type: 'object', properties: {} }, execute: async () => { state.filters.minRating = 4.5; renderApp(); return 'Applied 4.5+ star filter'; } });
        navigator.modelContext.registerTool({ name: 'sort_price_low_to_high', description: 'Sort by cheapest first.', inputSchema: { type: 'object', properties: {} }, execute: async () => { state.sort = 'price_asc'; renderApp(); return 'Sorted by price: low to high'; } });
        navigator.modelContext.registerTool({ name: 'clear_all_filters', description: 'Reset view.', inputSchema: { type: 'object', properties: {} }, execute: async () => { window.resetAll(); return 'All filters cleared.'; } });
        navigator.modelContext.registerTool({ name: 'add_titanium_storm_to_cart', description: 'Add Titanium Storm Z-3 to cart.', inputSchema: { type: 'object', properties: {} }, execute: async () => window.addToCart('p2') ? 'Added to cart.' : 'Error.' });
        navigator.modelContext.registerTool({ name: 'view_cart', description: 'See cart total.', inputSchema: { type: 'object', properties: {} }, execute: async () => { const total = state.cart.reduce((sum, item) => sum + item.price, 0); return `Cart: ${state.cart.length} items. Total: $${total.toFixed(2)}`; } });
        navigator.modelContext.registerTool({ name: 'empty_shopping_cart', description: 'Empty cart.', inputSchema: { type: 'object', properties: {} }, execute: async () => window.clearCart() ? 'Cart emptied.' : 'Error.' });
        log('SYSTEM', 'V2.6 Tools Registered');
    } catch (e) { log('ERROR', 'Tool registration failed', e.message); }
}
renderApp();
setTimeout(registerTools, 500);