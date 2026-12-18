(() => {
    const departments = [
      {
        slug: 'mujer',
        label: 'Mujer',
        children: [
          {
            label: 'Sostenes & Bralettes',
            href: 'mujer.html?sub=sostenes',
            featured: true,
          },
          {
            label: 'Calzones',
            href: 'mujer.html?sub=calzones',
            children: [
              { label: 'Colaless', href: 'mujer.html?sub=colaless' },
              { label: 'Bikini', href: 'mujer.html?sub=bikini' },
              { label: 'Pantaleta', href: 'mujer.html?sub=pantaletas' },
            ],
          },
          {
            label: 'Pijamas & Camisolas',
            href: 'mujer.html?sub=pijamas-y-camisolas',
          },
          {
            label: 'Panties & Calcetines',
            href: 'mujer.html?sub=calcetines-y-panties-mujer',
          },
          {
            label: 'Camisetas & Enaguas',
            href: 'mujer.html?sub=camisetas-mujer',
          },
          { label: 'Babydoll & Control', href: 'mujer.html?sub=baby-doll' },
          {
            label: 'Batas Lady Genny (Ofertas)',
            href: 'batas.html',
            featured: true,
            accent: true,
          },
        ],
      },
      {
        slug: 'hombre',
        label: 'Hombre',
        children: [
          {
            label: 'Boxers & Calzoncillos',
            href: 'hombre.html?sub=calzoncillos-hombre',
            featured: true,
          },
          {
            label: 'Calcetines Cobre & Bamboo',
            href: 'hombre.html?sub=calcetines-hombre',
          },
          {
            label: 'Pijamas de Hombre',
            href: 'hombre.html?sub=pijamas-hombre',
          },
          {
            label: 'Camisetas & Batas',
            href: 'hombre.html?sub=camisetas-hombre',
          },
        ],
      },
      {
        slug: 'ninos',
        label: 'Niños y Niñas',
        children: [
          {
            label: 'Pijamas Niño y Niña',
            href: 'ninos.html?q=Pijama',
            featured: true,
          },
          { label: 'Camisetas & Ropa Interior', href: 'ninos.html?q=Camiseta' },
          {
            label: 'Calcetines & Panties',
            href: 'ninos.html?sub=calcetines-y-panties',
          },
        ],
      },
      {
        slug: 'bebes',
        label: 'Bebés',
        children: [
          { label: 'Ver Toda Línea Bebés', href: 'bebes.html', featured: true },
          { label: 'Pijamas & Bodys', href: 'bebes.html?q=Pijama' },
          { label: 'Sets de Regalo', href: 'bebes.html?q=Set' },
        ],
      },
      {
        slug: 'hogar',
        label: 'Hogar',
        children: [
          {
            label: 'Juegos de Sábanas',
            href: 'hogar.html?sub=sabanas',
            featured: true,
          },
          { label: 'Frazadas Sherpa', href: 'hogar.html?sub=frazadas' },
          { label: 'Pisos de Baño & Toallas', href: 'hogar.html?sub=bano' },
        ],
      },
      {
        slug: 'mascotas',
        label: 'Mascotas',
        children: [
          {
            label: 'Camas & Accesorios',
            href: 'mascotas.html?sub=accesorios-mascotas',
            featured: true,
          },
          {
            label: 'Juguetes Snoopy Pets',
            href: 'mascotas.html?sub=juguetes-mascotas',
          },
        ],
      },
      {
        slug: 'alpargatas',
        label: 'Alpargatas',
        mobileAccordion: true,
        children: [
          {
            label: 'Individuales',
            href: 'alpargatas.html?sub=alpargatas-individuales',
            featured: true,
          },
          { label: 'Packs', href: 'alpargatas.html?sub=alpargatas-packs' },
          {
            label: 'Tripacks',
            href: 'alpargatas.html?sub=alpargatas-tripacks',
          },
        ],
      },
      {
        slug: 'aseo',
        label: 'Aseo & Limpieza',
        href: 'aseo.html',
        mobileAccordion: true,
        children: [
          { label: 'Lavandería', href: 'aseo.html?sub=lavanderia-hogar' },
          { label: 'Cocina', href: 'aseo.html?sub=aseo-cocina' },
          { label: 'Baño', href: 'aseo.html?sub=aseo-bano' },
          { label: 'Superficies', href: 'aseo.html?sub=superficies' },
          { label: 'Automotriz', href: 'aseo.html?sub=automotriz' },
          { label: 'Piscina', href: 'aseo.html?sub=piscina' },
        ],
      },
      { slug: 'ofertas', label: 'Ofertas', href: 'ofertas.html', accent: true },
    ];
    const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);

    const renderSearchForm = (action = 'index.html', value = '') => `
        <form class="site-search-form store-search" action="${action}" method="get" role="search" data-site-search>
            <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg>
            <input type="search" name="q" value="${escapeHtml(value)}" placeholder="Buscar alpargatas, batas Lady Genny, aseo Albalux..." aria-label="Buscar productos">
        </form>
    `;

    function getCartSummary() {
        let items = [];
        try {
            const storedItems = window.localStorage.getItem('crazyfamily.cart');
            items = storedItems ? JSON.parse(storedItems) : [];
            if (!Array.isArray(items)) throw new TypeError('El carrito guardado no es una lista.');
        } catch (error) {
            console.error('No se pudo leer el carrito para actualizar el encabezado.', error);
            items = [];
        }

        return items.reduce((summary, item) => {
            const quantity = Number(item && item.quantity);
            const price = Number(item && item.price);
            if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(price)) return summary;
            summary.count += quantity;
            summary.total += quantity * price;
            return summary;
        }, { count: 0, total: 0 });
    }

    const formatPrice = value => '$' + Math.round(value).toLocaleString('es-CL');
    const departmentHref = department => department.href || `${department.slug}.html`;
    // Al agregar un segundo nivel, el departamento también se despliega en pantallas táctiles.
    const hasSubmenus = item => item.children?.some(child => child.children);
    const usesAccordion = department => department.mobileAccordion || hasSubmenus(department);

    const renderDropdownItems = items => items.map(item => {
        const classes = [item.featured && 'is-featured', item.accent && 'is-accent'].filter(Boolean).join(' ');
        if (!item.children) return `<a href="${item.href}" class="${classes}">${item.label}</a>`;
        return `
            <div class="store-nav-branch">
                <a href="${item.href}" class="store-nav-branch-link ${classes}" data-touch-menu>
                    ${item.label}
                    <svg aria-hidden="true" viewBox="0 0 16 16"><path d="m6 4 4 4-4 4"></path></svg>
                </a>
                <div class="store-nav-flyout">${renderDropdownItems(item.children)}</div>
            </div>
        `;
    }).join('');

    const renderDepartmentNavigation = activeDepartment => `
        <nav id="desktopNav" class="site-primary-nav" aria-label="Categorías de la tienda">
            <div class="site-primary-nav-inner">
                ${departments.map(department => `
                    <div class="store-nav-menu store-nav-menu-${department.slug}">
                        <a href="${departmentHref(department)}" class="store-nav-link${department.accent ? ' is-accent' : ''}${department.slug === activeDepartment ? ' is-active' : ''}"
                            ${department.slug === activeDepartment ? 'aria-current="page"' : ''}
                            ${department.children ? 'aria-haspopup="true"' : ''}
                            ${usesAccordion(department) ? 'data-touch-menu' : ''}>
                            <span>${department.label}</span>
                            ${department.children ? '<svg class="store-nav-chevron" aria-hidden="true" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"></path></svg>' : ''}
                        </a>
                        ${department.children ? `
                            <div class="store-nav-dropdown">${renderDropdownItems(department.children)}</div>
                        ` : ''}
                    </div>
                `).join('')}
            </div>
        </nav>
    `;

    function renderMobileItem(item, id, isDepartment = false) {
        const linkClass = isDepartment
            ? `site-mobile-nav-link${item.accent ? ' is-accent' : ''}`
            : 'site-mobile-submenu-link';
        const href = isDepartment ? departmentHref(item) : item.href;
        if (!item.children || (isDepartment && !usesAccordion(item))) {
            return `<a class="${linkClass}" href="${href}">${item.label}</a>`;
        }
        return `
            <button type="button" class="${linkClass} site-mobile-nav-toggle" aria-expanded="false" aria-controls="${id}">
                <span>${item.label}</span>
                <svg aria-hidden="true" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"></path></svg>
            </button>
            <div id="${id}" class="site-mobile-submenu" hidden>
                ${isDepartment && hasSubmenus(item) ? `<a class="site-mobile-submenu-link" href="${href}">Ver todo en ${item.label}</a>` : ''}
                ${item.children.map((child, index) => renderMobileItem(child, `${id}-${index}`)).join('')}
            </div>
        `;
    }

    const renderMobileNavigation = () => `
        <nav id="mobileNavPanel" class="site-mobile-nav hidden" aria-label="Navegación móvil">
            <div class="site-mobile-nav-inner">
                ${departments.map(department => renderMobileItem(department, `mobile-${department.slug}`, true)).join('')}
            </div>
        </nav>
    `;

    function renderSiteHeader(activeDepartment, isHome) {
        const cart = getCartSummary();
        const query = new URLSearchParams(window.location.search).get('q') || '';
        const homeAttributes = isHome ? 'data-home-search="true"' : '';
        const homeCartAttribute = isHome ? 'data-home-cart="true"' : '';
        return `
            <div class="site-announcement-bar">
                <div><strong>ENVÍOS A TODO CHILE</strong><span aria-hidden="true">•</span><span>Despachos rápidos por Starken, Chilexpress y Blue Express</span></div>
            </div>
            <header class="site-header" id="mainHeader">
                <div class="site-header-main">
                    <a href="${isHome ? '#' : 'index.html'}" class="site-brand" aria-label="CrazyFamily Ventas, inicio"${isHome ? ' onclick="navigateView(&quot;home&quot;); return false;"' : ''}>
                        <img src="../images/logo.webp" alt="CrazyFamily Ventas">
                    </a>
                    <div class="site-search-desktop" id="searchContainer">
                        <form class="site-search-form" action="index.html" method="get" role="search" ${homeAttributes}>
                            <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg>
                            <input type="text" id="searchInput" name="q" value="${escapeHtml(query)}" autocomplete="off" placeholder="Buscar alpargatas, batas Lady Genny, aseo Albalux..." aria-label="Buscar productos">
                            <button type="button" id="clearSearchBtn" class="site-search-clear hidden" aria-label="Limpiar búsqueda"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="m3 3 10 10M13 3 3 13"></path></svg></button>
                        </form>
                        <div id="searchDropdown" class="site-search-dropdown hidden">
                            <div id="searchTrendingView" class="site-search-trending">
                                <span>Sugerencias populares</span>
                                <div>
                                    <button type="button" data-search-query="alpargata">Alpargatas Chilenas</button>
                                    <button type="button" data-search-query="bata">Batas Lady Genny</button>
                                    <button type="button" data-search-query="aseo">Aseo &amp; Desinfectante</button>
                                    <button type="button" data-search-query="ripholia">Ripholia Med</button>
                                </div>
                            </div>
                            <div id="searchResultsList" class="site-search-results hidden"></div>
                            <div id="searchDropdownFooter" class="site-search-footer hidden">
                                <button type="button" data-show-all-search-results>Ver todos los resultados</button>
                            </div>
                        </div>
                    </div>
                    <div class="site-header-actions">
                        <a class="site-catalog-link" href="catalogo.html">Ver Catálogo</a>
                        <button type="button" id="openCartBtn" class="site-cart-button" ${homeCartAttribute} aria-label="Abrir carrito">
                            <span class="site-cart-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24"><path d="M6 7h12l1 14H5L6 7Z"></path><path d="M9 7V5a3 3 0 0 1 6 0v2"></path></svg>
                                <span id="cartCountBadge">${cart.count}</span>
                            </span>
                            <span class="site-cart-total" id="cartTotalHeader">${formatPrice(cart.total)}</span>
                        </button>
                        <button type="button" id="mobileMenuBtn" class="site-mobile-menu-button" aria-label="Abrir menú de navegación" aria-expanded="false" aria-controls="mobileNavPanel">
                            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"></path></svg>
                        </button>
                    </div>
                </div>
                <div class="site-mobile-search">
                    <form class="site-search-form" action="index.html" method="get" role="search" ${homeAttributes}>
                        <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg>
                        <input type="text" id="mobileSearchInput" name="q" value="${escapeHtml(query)}" placeholder="Buscar alpargatas, batas, aseo..." aria-label="Buscar productos">
                    </form>
                </div>
                ${renderDepartmentNavigation(activeDepartment)}
                ${renderMobileNavigation()}
            </header>
        `;
    }

    function setAccordionExpanded(button, expanded) {
        const panel = document.getElementById(button.getAttribute('aria-controls'));
        button.setAttribute('aria-expanded', String(expanded));
        panel.hidden = !expanded;
    }

    function collapseAccordions(container) {
        container.querySelectorAll('.site-mobile-nav-toggle[aria-expanded="true"]')
            .forEach(button => setAccordionExpanded(button, false));
    }

    function setMobileMenuOpen(panel, open) {
        const button = document.getElementById('mobileMenuBtn');
        panel.classList.toggle('hidden', !open);
        button.setAttribute('aria-expanded', String(open));
        button.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
        if (!open) collapseAccordions(panel);
    }

    window.matchMedia('(max-width: 1279px)').addEventListener('change', () => {
        const panel = document.getElementById('mobileNavPanel');
        if (panel) setMobileMenuOpen(panel, false);
        document.querySelectorAll('.site-primary-nav .is-open').forEach(menu => menu.classList.remove('is-open'));
    });

    document.addEventListener('click', event => {
        const cartButton = event.target.closest('#openCartBtn');
        if (cartButton && !cartButton.hasAttribute('data-home-cart')) {
            window.location.href = 'index.html#cart';
            return;
        }

        const menuButton = event.target.closest('#mobileMenuBtn');
        const mobileNav = document.getElementById('mobileNavPanel');
        if (!mobileNav) return;
        if (menuButton) {
            setMobileMenuOpen(mobileNav, mobileNav.classList.contains('hidden'));
            return;
        }

        if (mobileNav.classList.contains('hidden')) return;
        const toggle = event.target.closest('.site-mobile-nav-toggle');
        if (toggle) {
            const opening = toggle.getAttribute('aria-expanded') !== 'true';
            collapseAccordions(toggle.parentElement);
            if (opening) setAccordionExpanded(toggle, true);
        } else if (!mobileNav.contains(event.target) || event.target.closest('a')) {
            setMobileMenuOpen(mobileNav, false);
        }
    });

    document.addEventListener('click', event => {
        const trigger = event.target.closest('[data-touch-menu]');
        if (!trigger || !window.matchMedia('(hover: none)').matches) return;

        const menu = trigger.parentElement;
        if (menu.classList.contains('is-open')) return;
        event.preventDefault();
        menu.classList.add('is-open');
    });

    document.addEventListener('pointerdown', event => {
        document.querySelectorAll('.site-primary-nav .is-open').forEach(menu => {
            if (!menu.contains(event.target)) menu.classList.remove('is-open');
        });
    });

    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        const mobileNav = document.getElementById('mobileNavPanel');
        if (mobileNav && !mobileNav.classList.contains('hidden')) {
            setMobileMenuOpen(mobileNav, false);
            document.getElementById('mobileMenuBtn').focus();
        }
        const branch = event.target.closest('.store-nav-branch');
        if (branch) {
            branch.classList.remove('is-open');
            branch.closest('.store-nav-menu').querySelector('.store-nav-link').focus();
        }
    });

    document.addEventListener('submit', event => {
        const form = event.target.closest('[data-home-search="true"]');
        if (!form) return;
        event.preventDefault();
        const input = form.querySelector('input');
        if (input.id === 'mobileSearchInput') {
            const desktopInput = document.getElementById('searchInput');
            desktopInput.value = input.value;
            desktopInput.dispatchEvent(new Event('input', { bubbles: true }));
        } else {
            const mobileInput = document.getElementById('mobileSearchInput');
            if (mobileInput) mobileInput.value = input.value;
        }
        if (typeof window.showAllSearchResults === 'function') window.showAllSearchResults();
    });

    document.addEventListener('click', event => {
        const quickSearch = event.target.closest('[data-search-query]');
        if (quickSearch) {
            const value = quickSearch.dataset.searchQuery;
            if (typeof window.applyQuickSearch === 'function') {
                window.applyQuickSearch(value);
            } else {
                window.location.href = `index.html?q=${encodeURIComponent(value)}`;
            }
            return;
        }

        const showResults = event.target.closest('[data-show-all-search-results]');
        if (!showResults) return;
        if (typeof window.showAllSearchResults === 'function') {
            window.showAllSearchResults();
            return;
        }

        const input = document.getElementById('searchInput');
        const value = input ? input.value.trim() : '';
        if (value) window.location.href = `index.html?q=${encodeURIComponent(value)}`;
    });

    document.addEventListener('input', event => {
        if (event.target.id !== 'searchInput') return;
        const form = event.target.closest('[data-home-search]');
        if (form) return;
        const dropdown = document.getElementById('searchDropdown');
        const results = document.getElementById('searchResultsList');
        const trending = document.getElementById('searchTrendingView');
        const footer = document.getElementById('searchDropdownFooter');
        if (!dropdown || !results || !trending || !footer) return;

        const query = event.target.value.trim().toLowerCase();
        dropdown.classList.toggle('hidden', !query);
        trending.classList.toggle('hidden', Boolean(query));
        results.classList.toggle('hidden', !query);
        footer.classList.toggle('hidden', !query);
        if (!query) return;

        const matches = (window.productsData || []).filter(product =>
            `${product.name} ${product.subtitle || ''} ${product.category || ''}`.toLowerCase().includes(query)
        ).slice(0, 6);
        results.innerHTML = matches.length
            ? matches.map(product => `
                <a href="producto.html?id=${encodeURIComponent(product.id)}">
                    <img src="${escapeHtml(product.image)}" alt="">
                    <span><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(product.subtitle || '')}</small></span>
                    <b>${formatPrice(product.price)}</b>
                </a>
            `).join('')
            : `<p>No se encontraron sugerencias para “${escapeHtml(event.target.value)}”.</p>`;
    });

    document.addEventListener('click', event => {
        const searchContainer = document.getElementById('searchContainer');
        if (searchContainer && !searchContainer.contains(event.target)) {
            const dropdown = document.getElementById('searchDropdown');
            if (dropdown && !event.target.closest('[data-site-search]')) dropdown.classList.add('hidden');
        }
    });

    window.addEventListener('storage', updateHeaderCart);
    window.addEventListener('crazyfamily:cart-updated', updateHeaderCart);
    function updateHeaderCart() {
        const count = document.getElementById('cartCountBadge');
        const total = document.getElementById('cartTotalHeader');
        if (!count || !total) return;
        const summary = getCartSummary();
        count.textContent = String(summary.count);
        total.textContent = formatPrice(summary.total);
    }

    const query = new URLSearchParams(window.location.search).get('q') || '';
    const renderDepartmentSearch = () => renderSearchForm('index.html', query);
    const renderCrazyFamilyDepartmentNavigation = activeDepartment => renderDepartmentNavigation(activeDepartment);
    const renderCrazyFamilyNavigation = activeDepartment => renderSiteHeader(activeDepartment, false);

    window.renderCrazyFamilyDepartmentNavigation = renderCrazyFamilyDepartmentNavigation;
    window.renderCrazyFamilySearch = renderDepartmentSearch;
    window.renderCrazyFamilyNavigation = renderCrazyFamilyNavigation;
    window.renderCrazyFamilyHomeHeader = () => renderSiteHeader('', true);

    window.renderCrazyFamilyFooter = () => `
        <footer class="site-footer">
            <div class="site-footer-inner">
                <section class="site-footer-brand-block">
                    <a class="site-footer-brand" href="index.html" aria-label="CrazyFamily Ventas, inicio">
                        <img src="../images/logo.webp" alt="CrazyFamily Ventas">
                    </a>
                    <p>Calzado, vestuario, hogar y productos para toda la familia.</p>
                    <ul class="site-footer-brand-details">
                        <li>
                            <img src="../images/ubicacion.webp" alt="">
                            Santiago, Chile
                        </li>
                        <li>
                            <img src="../images/despachos.webp" alt="">
                            <a href="terminos-condiciones.html#despachos">Despachos nacionales</a>
                        </li>
                        <li>
                            <img src="../images/empresa.webp" alt="">
                            <a href="terminos-condiciones.html#responsable">Datos de la empresa</a>
                        </li>
                    </ul>
                </section>
                <section class="site-footer-categories">
                    <h2>Categorías</h2>
                    <div class="site-footer-category-columns">
                        <ul>
                            <li><a href="mujer.html">Mujer</a></li>
                            <li><a href="hombre.html">Hombre</a></li>
                            <li><a href="ninos.html">Niños y niñas</a></li>
                            <li><a href="bebes.html">Bebés</a></li>
                            <li><a href="hogar.html">Hogar</a></li>
                        </ul>
                        <ul>
                            <li><a href="mascotas.html">Mascotas</a></li>
                            <li><a href="aseo.html">Aseo y limpieza</a></li>
                            <li><a href="alpargatas.html">Alpargatas</a></li>
                            <li><a href="deportes.html">Deportes</a></li>
                            <li><a href="ofertas.html">Ofertas</a></li>
                        </ul>
                    </div>
                </section>
                <section class="site-footer-service">
                    <h2>Servicio al cliente</h2>
                    <ul>
                        <li><a href="formulario-contacto.html">Contacto</a></li>
                        <li><a href="terminos-condiciones.html#despachos">Despachos y entregas</a></li>
                        <li><a href="terminos-condiciones.html#garantia">Garantía legal</a></li>
                        <li><a href="terminos-condiciones.html#retracto">Retracto y devoluciones</a></li>
                        <li><a href="terminos-condiciones.html#contacto">Consultas y reclamos</a></li>
                    </ul>
                </section>
                <section class="site-footer-information">
                    <h2>Información</h2>
                    <ul>
                        <li><a href="catalogo.html">Catálogo Lookbook</a></li>
                        <li><a href="index.html#proveedores">Nuestras marcas</a></li>
                        <li><a href="terminos-condiciones.html">Términos y condiciones</a></li>
                        <li><a href="politica-privacidad.html">Política de privacidad</a></li>
                    </ul>
                </section>
                <section class="site-footer-payments">
                    <h2>Medios de Pago</h2>
                    <p>Pago en línea seguro y transferencia bancaria.</p>
                    <div class="site-footer-payment-options">
                        <img class="payment-logo-webpay" src="../images/payment-webpay-footer.webp" alt="Webpay Plus y Redcompra">
                        <img class="payment-logo-webpay-plus" src="../images/1.WebpayPlus_FB_800px.webp" alt="Webpay Plus de Transbank">
                        <img class="payment-logo-mercado" src="../images/payment-mercado-pago-footer.webp" alt="Mercado Pago de Mercado Libre">
                        <img class="payment-logo-transfer" src="../images/payment-transfer-footer.webp" alt="Transferencia bancaria">
                    </div>
                </section>
            </div>
            <div class="site-footer-bottom">&copy; 2026 CrazyFamily. Todos los derechos reservados.</div>
        </footer>
    `;
})();
