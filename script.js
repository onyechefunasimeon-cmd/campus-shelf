(function () {
    // ----- COMPLEX JAVASCRIPT: interactive cart, dynamic product grid (like Jumia) -----
    const books = [
        { id: 1, title: 'Economics 201', author: 'P. Bruice', price: 8900.90, old: 150, cond: 'like new', seller: 'Kevin, sophmore', icon: 'flask', tag: 'best' },
        { id: 2, title: 'Marketing 207', author: 'Mankiw', price: 5500.50, old: 85, cond: 'notes inside', seller: 'Aisha, econ', icon: 'chart-line', tag: '' },
        { id: 3, title: 'Calculus (Early Trans.)', author: 'Stewart', price: 12000.00, old: 210, cond: 'barely used', seller: 'David, eng', icon: 'infinity', tag: 'rare' },
        { id: 4, title: 'Sociology 101', author: 'CLRS', price: 21000.00, old: 350, cond: 'good', seller: 'Sofia, cs', icon: 'code', tag: '' },
        { id: 5, title: 'Math 207', author: 'Urry et al.', price: 17500.00, old: 280, cond: 'highlighted', seller: 'Martin, premed', icon: 'dna', tag: 'international' },
        { id: 6, title: 'Principles of Physics', author: 'Halliday', price: 9900.90, old: 185, cond: 'like new', seller: 'Jasmine, physics', icon: 'atom', tag: '' },
        { id: 7, title: 'Bio 401', author: 'Libby', price: 6800.00, old: 130, cond: 'w/ solutions', seller: 'Hamza, business', icon: 'coins', tag: '' },
        { id: 8, title: 'Physics 407', author: 'Booth', price: 2800.50, old: 45, cond: 'like new', seller: 'Prof. Keller', icon: 'pen-fancy', tag: 'staff pick' }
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
    // wishlist storage
    let wishlistItems = [];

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

    function loadWishlistFromStorage() {
        try {
            const raw = localStorage.getItem('campus_wishlist');
            if (raw) wishlistItems = JSON.parse(raw);
        } catch (e) {
            wishlistItems = [];
        }
    }

    function saveWishlistToStorage() {
        try {
            localStorage.setItem('campus_wishlist', JSON.stringify(wishlistItems));
        } catch (e) {
            console.warn('Could not save wishlist', e);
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

    function isInWishlist(bookId) {
        return wishlistItems.some(b => b.id === bookId);
    }

    function toggleWishlist(bookId) {
        const book = books.find(b => b.id === bookId);
        if (!book) return;
        const idx = wishlistItems.findIndex(b => b.id === bookId);
        if (idx === -1) {
            wishlistItems.push(book);
            saveWishlistToStorage();
            showToast(`❤️ "${book.title}" added to wishlist`);
        } else {
            wishlistItems.splice(idx, 1);
            saveWishlistToStorage();
            showToast(`🗑️ "${book.title}" removed from wishlist`);
        }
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
        // use cart-grid so we show 3 products per row on desktop
        list.className = 'cart-grid';

        let total = 0;

        cartItems.forEach((item, idx) => {
            total += item.price;
            const card = document.createElement('div');
            card.className = 'book-card';
            card.innerHTML = `
                ${item.tag ? `<span class="badge">${item.tag.toUpperCase()}</span>` : ''}
                <div class="book-cover"><i class="fas fa-${item.icon} fa-2x"></i></div>
                <div class="book-title">${item.title}</div>
                <div class="book-author">${item.author} • ${item.seller}</div>
                <div class="price-row"><span class="current-price">₦ ${item.price.toFixed(2)}</span></div>
                <div class="action-buttons">
                    <button class="btn-cart add-from-cart"><i class="fas fa-cart-plus"></i> Add</button>
                    <button data-idx="${idx}" class="btn-wish remove-from-cart" style="background:#f2f6fd;color:#002f4b;padding:8px;border-radius:10px;border:none;">Remove</button>
                </div>`;

            // attach remove handler to the remove button later via selector
            list.appendChild(card);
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

        footer.innerHTML = `<div style="font-weight:700">Total</div><div style="font-weight:900;color:#002f4b">₦ ${total.toFixed(2)}</div>`;

        container.appendChild(list);
        container.appendChild(footer);

        // remove handlers for remove buttons
        container.querySelectorAll('.remove-from-cart').forEach(btn => {
            btn.addEventListener('click', function () {
                const idx = Number(this.getAttribute('data-idx'));
                cartItems.splice(idx, 1);
                saveCartToStorage();
                updateCartBadge();
                renderCartPage();
                showToast('🗑️ item removed');
            });
        });

        // optional: re-attach add buttons (add same item again)
        container.querySelectorAll('.add-from-cart').forEach((btn, i) => {
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                const item = cartItems[i];
                if (item) {
                    cartItems.push(item);
                    saveCartToStorage();
                    updateCartBadge();
                    renderCartPage();
                    showToast(`📘 "${item.title}" added`);
                }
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
            priceRow.innerHTML = `<span class="current-price">₦ ${book.price.toFixed(2)}</span>
                              <span class="old-price">₦ ${book.old.toFixed(2)}</span>`;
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
                toggleWishlist(book.id);
            });

            btnDiv.appendChild(cartBtn);
            btnDiv.appendChild(wishBtn);
            card.appendChild(btnDiv);

            bookGrid.appendChild(card);
        });
    }

    // initialize cart & wishlist from storage then render
    loadCartFromStorage();
    loadWishlistFromStorage();
    renderBooks();
    updateCartBadge();
    renderCartPage();
    renderWishlistPage();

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
                <div class="price-row"><span class="current-price">₦ ${b.price.toFixed(2)}</span></div>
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

    // render wishlist page if present
    function renderWishlistPage() {
        const container = document.getElementById('wishlistContents');
        if (!container) return;
        container.innerHTML = '';
        if (!wishlistItems || wishlistItems.length === 0) {
            container.innerHTML = `<div style="background:white;padding:20px;border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,0.04);">Your wishlist is empty. <a href="index.html" style="color:#002f4b;font-weight:700;">Browse books</a></div>`;
            return;
        }
        const grid = document.createElement('div');
        grid.className = 'book-grid';
        wishlistItems.forEach((b, idx) => {
            const card = document.createElement('div');
            card.className = 'book-card';
            card.innerHTML = `<div class="book-cover"><i class="fas fa-${b.icon}"></i></div>
                <div class="book-title">${b.title}</div>
                <div class="book-author">${b.author}</div>
                <div class="price-row"><span class="current-price">₦ ${b.price.toFixed(2)}</span></div>
                <div class="action-buttons">
                    <button data-idx="${idx}" class="btn-wish remove-wishlist">Remove</button>
                    <button class="btn-cart" data-idx="${idx}"><i class="fas fa-cart-plus"></i> Add to cart</button>
                </div>`;
            grid.appendChild(card);
        });
        container.appendChild(grid);

        // attach handlers
        container.querySelectorAll('.remove-wishlist').forEach(btn => {
            btn.addEventListener('click', function () {
                const idx = Number(this.getAttribute('data-idx'));
                wishlistItems.splice(idx, 1);
                saveWishlistToStorage();
                renderWishlistPage();
                showToast('🗑️ removed from wishlist');
            });
        });

        container.querySelectorAll('.btn-cart').forEach(btn => {
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                const idx = Number(this.getAttribute('data-idx'));
                const item = wishlistItems[idx];
                if (item) {
                    cartItems.push(item);
                    saveCartToStorage();
                    updateCartBadge();
                    showToast(`📘 "${item.title}" added to cart`);
                }
            });
        });
    }

    // Mobile bottom bar handlers (account, wishlist, cart)
    const mbAccount = document.getElementById('mb-account');
    const mbWishlist = document.getElementById('mb-wishlist');
    const mbCart = document.getElementById('mb-cart');

    if (mbAccount) {
        mbAccount.addEventListener('click', function () {
            window.location.href = 'account.html';
        });
    }

    if (mbCart) {
        mbCart.addEventListener('click', function () {
            window.location.href = 'cart.html';
        });
    }

    if (mbWishlist) {
        mbWishlist.addEventListener('click', function () {
            window.location.href = 'wishlist.html';
        });
    }

})();
