(function () {
    // ----- COMPLEX JAVASCRIPT: interactive cart, dynamic product grid (like Jumia) -----
    const books = [
        { id: 1, title: 'Organic Chemistry', author: 'P. Bruice', price: 89.90, old: 150, cond: 'like new', seller: 'Kevin, sophmore', icon: 'flask', tag: 'best' },
        { id: 2, title: 'Microeconomics', author: 'Mankiw', price: 55.50, old: 85, cond: 'notes inside', seller: 'Aisha, econ', icon: 'chart-line', tag: '' },
        { id: 3, title: 'Calculus (Early Trans.)', author: 'Stewart', price: 120.00, old: 210, cond: 'barely used', seller: 'David, eng', icon: 'infinity', tag: 'rare' },
        { id: 4, title: 'Introduction to Algorithms', author: 'CLRS', price: 210.00, old: 350, cond: 'good', seller: 'Sofia, cs', icon: 'code', tag: '' },
        { id: 5, title: 'Campbell Biology', author: 'Urry et al.', price: 175.00, old: 280, cond: 'highlighted', seller: 'Martin, premed', icon: 'dna', tag: 'international' },
        { id: 6, title: 'Principles of Physics', author: 'Halliday', price: 99.90, old: 185, cond: 'like new', seller: 'Jasmine, physics', icon: 'atom', tag: '' },
        { id: 7, title: 'Financial Accounting', author: 'Libby', price: 68.00, old: 130, cond: 'w/ solutions', seller: 'Hamza, business', icon: 'coins', tag: '' },
        { id: 8, title: 'The Craft of Research', author: 'Booth', price: 28.50, old: 45, cond: 'like new', seller: 'Prof. Keller', icon: 'pen-fancy', tag: 'staff pick' }
    ];

    const bookGrid = document.getElementById('bookGrid');
    const cartCountSpan = document.getElementById('cart-count');
    const toastEl = document.getElementById('toast');
    const toastText = document.getElementById('toast-text');
    const searchInput = document.getElementById('searchInput');
    const searchSuggestions = document.getElementById('searchSuggestions');
    const searchBtn = document.getElementById('searchBtn');

    // load cart from localStorage so cart persists across pages
    let cartItems = [];

    function loadCartFromStorage() {
        try {
            const raw = localStorage.getItem('campus_cart');
            if (raw) cartItems = JSON.parse(raw);
        } catch (e) {
            cartItems = [];
        }
    }

    function saveCartToStorage() {
        try {
            localStorage.setItem('campus_cart', JSON.stringify(cartItems));
        } catch (e) {
            console.warn('Could not save cart', e);
        }
    }

    function showToast(msg) {
        toastText.innerText = msg;
        toastEl.style.display = 'flex';
        setTimeout(() => { toastEl.style.display = 'none'; }, 2000);
    }

    // simple debounce
    function debounce(fn, wait) {
        let t;
        return function (...args) {
            clearTimeout(t);
            t = setTimeout(() => fn.apply(this, args), wait);
        };
    }

    // navigate to search results page with query
    function goToSearch(q) {
        if (!q) return;
        window.location.href = `search.html?q=${encodeURIComponent(q)}`;
    }

    function updateCartBadge() {
        if (cartCountSpan) cartCountSpan.innerText = cartItems.length;
    }

    // add to cart logic
    function handleAddToCart(bookId) {
        const book = books.find(b => b.id === bookId);
        if (book) {
            cartItems.push(book);
            saveCartToStorage();
            updateCartBadge();
            showToast(`📘 "${book.title}" added`);
        }
    }

    // render a cart page when #cartContents exists
    function renderCartPage() {
        const container = document.getElementById('cartContents');
        if (!container) return;
        container.innerHTML = '';

        if (!cartItems || cartItems.length === 0) {
            container.innerHTML = `<div style="background:white;padding:20px;border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,0.04);">Your cart is empty. <a href="index.html" style="color:#002f4b;font-weight:700;">Continue shopping</a></div>`;
            return;
        }

        const list = document.createElement('div');
        list.style.display = 'grid';
        list.style.gap = '12px';

        let total = 0;

        cartItems.forEach((item, idx) => {
            total += item.price;
            const row = document.createElement('div');
            row.className = 'book-card';
            row.style.display = 'flex';
            row.style.alignItems = 'center';
            row.style.gap = '12px';

            row.innerHTML = `<div style="width:64px;height:86px;border-radius:8px;background:linear-gradient(145deg,#e6edf7,#d0ddef);display:flex;align-items:center;justify-content:center;"><i class="fas fa-${item.icon} fa-2x" style="color:#002f4b;opacity:0.9"></i></div>
                <div style="flex:1">
                    <div style="font-weight:700;color:#0a1c2f">${item.title}</div>
                    <div style="color:#6f7e95;font-size:0.9rem">${item.author} • ${item.seller}</div>
                </div>
                <div style="text-align:right">
                    <div style="font-weight:800;color:#002f4b">GH₵ ${item.price.toFixed(2)}</div>
                    <button data-idx="${idx}" class="btn-wish" style="margin-top:8px;padding:6px 10px;border-radius:12px;">Remove</button>
                </div>`;

            list.appendChild(row);
        });

        const footer = document.createElement('div');
        footer.style.marginTop = '12px';
        footer.style.display = 'flex';
        footer.style.justifyContent = 'space-between';
        footer.style.alignItems = 'center';
        footer.style.background = 'white';
        footer.style.padding = '12px';
        footer.style.borderRadius = '12px';
        footer.style.boxShadow = '0 6px 16px rgba(0,0,0,0.04)';

        footer.innerHTML = `<div style="font-weight:700">Total</div><div style="font-weight:900;color:#002f4b">GH₵ ${total.toFixed(2)}</div>`;

        container.appendChild(list);
        container.appendChild(footer);

        // remove handlers
        container.querySelectorAll('.btn-wish').forEach(btn => {
            btn.addEventListener('click', function () {
                const idx = Number(this.getAttribute('data-idx'));
                cartItems.splice(idx, 1);
                saveCartToStorage();
                updateCartBadge();
                renderCartPage();
                showToast('🗑️ item removed');
            });
        });
    }

    // render all book cards
    function renderBooks() {
        if (!bookGrid) return;
        bookGrid.innerHTML = '';
        books.forEach(book => {
            const card = document.createElement('div');
            card.className = 'book-card';

            // optional badge
            if (book.tag) {
                const badge = document.createElement('span');
                badge.className = 'badge';
                badge.innerText = book.tag.toUpperCase();
                card.appendChild(badge);
            }

            // icon cover
            const coverDiv = document.createElement('div');
            coverDiv.className = 'book-cover';
            coverDiv.innerHTML = `<i class="fas fa-${book.icon} fa-3x" style="opacity:0.7;"></i>`;
            card.appendChild(coverDiv);

            const title = document.createElement('div');
            title.className = 'book-title';
            title.innerText = book.title;
            card.appendChild(title);

            const author = document.createElement('div');
            author.className = 'book-author';
            author.innerText = book.author;
            card.appendChild(author);

            const priceRow = document.createElement('div');
            priceRow.className = 'price-row';
            priceRow.innerHTML = `<span class="current-price">GH₵ ${book.price.toFixed(2)}</span>
                              <span class="old-price">GH₵ ${book.old.toFixed(2)}</span>`;
            card.appendChild(priceRow);

            const seller = document.createElement('div');
            seller.className = 'seller-info';
            seller.innerHTML = `<i class="fas fa-user-graduate"></i> ${book.seller} • ${book.cond}`;
            card.appendChild(seller);

            const btnDiv = document.createElement('div');
            btnDiv.className = 'action-buttons';

            const cartBtn = document.createElement('button');
            cartBtn.className = 'btn-cart';
            cartBtn.innerHTML = '<i class="fas fa-cart-plus"></i> Add';
            cartBtn.addEventListener('click', (e) => {
                e.preventDefault();
                handleAddToCart(book.id);
            });

            const wishBtn = document.createElement('button');
            wishBtn.className = 'btn-wish';
            wishBtn.innerHTML = '<i class="far fa-heart"></i>';
            wishBtn.addEventListener('click', (e) => {
                e.preventDefault();
                showToast(`❤️ ${book.title} saved to wishlist`);
            });

            btnDiv.appendChild(cartBtn);
            btnDiv.appendChild(wishBtn);
            card.appendChild(btnDiv);

            bookGrid.appendChild(card);
        });
    }

    // initialize cart from storage then render
    loadCartFromStorage();
    renderBooks();
    updateCartBadge();
    renderCartPage();

    // additional interactive: search button console demo (just for complexity)
    // wire search button to navigate to search results page
    if (searchBtn) {
        searchBtn.addEventListener('click', function (e) {
            e.preventDefault();
            const q = (searchInput && searchInput.value) ? searchInput.value.trim() : '';
            if (q.length) goToSearch(q);
        });
    }

    // autocomplete suggestions from books array
    function buildSuggestions(query) {
        if (!searchSuggestions) return;
        const q = (query || '').toLowerCase().trim();
        if (q.length < 2) {
            searchSuggestions.classList.remove('active');
            searchSuggestions.innerHTML = '';
            return;
        }
        const matches = books.filter(b => (b.title + ' ' + b.author).toLowerCase().includes(q)).slice(0, 6);
        if (matches.length === 0) {
            searchSuggestions.classList.remove('active');
            searchSuggestions.innerHTML = '';
            return;
        }
        searchSuggestions.innerHTML = matches.map(m => `<div class="suggestion-item" data-q="${encodeURIComponent(m.title)}">${m.title} <span style="color:#6f7e95;font-size:0.9rem"> — ${m.author}</span></div>`).join('');
        searchSuggestions.classList.add('active');

        // attach click handlers
        searchSuggestions.querySelectorAll('.suggestion-item').forEach(item => {
            item.addEventListener('click', function () {
                const qv = decodeURIComponent(this.getAttribute('data-q'));
                goToSearch(qv);
            });
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', debounce(function (e) {
            buildSuggestions(e.target.value);
        }, 180));
        // close suggestions on blur (small timeout to allow click)
        searchInput.addEventListener('blur', function () { setTimeout(() => { searchSuggestions?.classList.remove('active'); }, 180); });
    }

    // filter button console (just ui simulation)
    document.querySelector('.filter-sidebar button')?.addEventListener('click', function () {
        showToast('✨ filters applied (demo)');
    });

    // Optional: category clicks (demo)
    document.querySelectorAll('.category-nav span').forEach(el => {
        el.addEventListener('click', () => showToast('🔖 category filter (demo)'));
    });

    // SEARCH RESULTS PAGE: if #searchResults is present, read ?q= and render results
    function getQueryParam(name) {
        const params = new URLSearchParams(window.location.search);
        return params.get(name);
    }

    function renderSearchPage() {
        const container = document.getElementById('searchResults');
        if (!container) return;
        const q = getQueryParam('q') || '';
        container.innerHTML = '';
        const heading = document.createElement('h2');
        heading.innerHTML = `Search results for: <strong>${q}</strong>`;
        heading.style.marginBottom = '12px';
        container.appendChild(heading);
        if (!q) {
            container.innerHTML += '<p>Type a query on the home page search box.</p>';
            return;
        }
        const matches = books.filter(b => (b.title + ' ' + b.author).toLowerCase().includes(q.toLowerCase()));
        if (!matches.length) {
            container.innerHTML += '<div style="background:white;padding:16px;border-radius:10px;">No results found.</div>';
            return;
        }
        const grid = document.createElement('div');
        grid.className = 'book-grid';
        matches.forEach(b => {
            const card = document.createElement('div');
            card.className = 'book-card';
            card.innerHTML = `<div class="book-cover"><i class="fas fa-${b.icon}"></i></div>
                <div class="book-title">${b.title}</div>
                <div class="book-author">${b.author}</div>
                <div class="price-row"><span class="current-price">GH₵ ${b.price.toFixed(2)}</span></div>
                <div class="action-buttons"><button class="btn-cart"><i class="fas fa-cart-plus"></i> Add</button></div>`;
            // add to cart handler
            card.querySelector('.btn-cart')?.addEventListener('click', (e) => {
                e.preventDefault();
                cartItems.push(b);
                saveCartToStorage();
                updateCartBadge();
                showToast(`📘 "${b.title}" added`);
            });
            grid.appendChild(card);
        });
        container.appendChild(grid);
    }

    // run search page renderer if present
    renderSearchPage();

})();
