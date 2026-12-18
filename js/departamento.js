(() => {
    const products = window.productsData || [];
    const category = document.body.dataset.category;
    const variants = window.CrazyFamilyVariants;
    const sizeFilterLabel = variants.sizeLabel(category, category === 'mujer' ? 'Talla de Ropa & Sostenes' : 'Talla / Medida');
    const categoryLabels = {
        mujer: 'Mujer & Lencería',
        hombre: 'Hombre',
        ninos: 'Niños y niñas',
        bebes: 'Bebés',
        hogar: 'Hogar',
        mascotas: 'Mascotas',
        deportes: 'Deportes',
        aseo: 'Aseo y limpieza',
        alpargatas: 'Alpargatas',
        ofertas: 'Ofertas',
        ripholia: 'Ripholia Med',
        batas: 'Batas Lady Genny'
    };
    const subcategoryLabels = {
        'pijamas-y-camisolas': 'Pijamas y camisolas',
        'calcetines-y-panties-mujer': 'Panties y calcetines',
        'calcetines-y-panties': 'Calcetines y panties',
        'calzoncillos-hombre': 'Boxers y calzoncillos',
        'calzoncillos-nino': 'Calzoncillos niño',
        'calzones-ninas': 'Calzones niñas',
        'batas-mujer': 'Batas mujer',
        'batas-hombre': 'Batas hombre',
        'baby-doll': 'Babydoll',
        'sostenes-deportivos': 'Sostenes deportivos',
        'sostenes-y-tops': 'Sostenes y tops',
        'delantales-mujer': 'Delantales mujer',
        'delantales-hombres': 'Delantales hombre',
        'pantalones-mujer': 'Pantalones mujer',
        'pantalones-hombre': 'Pantalones hombre',
        'polerones-mujer': 'Polerones mujer',
        'polerones-hombres': 'Polerones hombre',
        'accesorios-mascotas': 'Accesorios y camas',
        'juguetes-mascotas': 'Juguetes',
        'lavanderia-hogar': 'Lavandería',
        'aseo-cocina': 'Aseo de cocina',
        'aseo-bano': 'Aseo de baño',
        'alpargatas-individuales': 'Alpargatas individuales',
        'alpargatas-packs': 'Packs',
        'alpargatas-tripacks': 'Tripacks',
        'ropa-clinica': 'Ropa clínica',
        'mujer-ropa-clinica': 'Ropa clínica mujer',
        'hombre-ropa-clinica': 'Ropa clínica hombre',
        'pijamas-nino': 'Pijamas niño',
        'pijamas-nina': 'Pijamas niña',
        'pijama-mujer': 'Pijamas mujer',
        'calcetines-hombre': 'Calcetines hombre',
        'calcetines-nino': 'Calcetines niño',
        'camisetas-hombre': 'Camisetas hombre',
        'camisetas-mujer': 'Camisetas mujer',
        'sabanas': 'Sábanas',
        'frazadas': 'Frazadas',
        'primera-capa': 'Primera capa',
        'bano': 'Baño y toallas'
    };
    const matchingCategory = product => category === 'ofertas'
        ? product.isOffer && product.originalPrice > product.price
        : product.category === category ||
            (category === 'mujer' && product.category === 'batas');
    const departmentProducts = products.filter(matchingCategory);
    const params = new URLSearchParams(window.location.search);
    let selectedSubcategory = params.get('sub') || '';
    let selectedBrands = [];
    let selectedSizes = [];
    let maxPrice = 70000;
    let searchQuery = params.get('q') || '';
    let sortMode = 'default';
    let onlyOffers = false;
    let filtersOpen = false;
    let currentPage = 1;
    let filterPanelAnimationFrame = null;
    let filterPanelTransitionEnd = null;
    const pageSize = 24;
    const root = document.getElementById('departmentApp');

    document.addEventListener('pointerdown', event => {
        root.querySelectorAll('.department-custom-select.is-open').forEach(wrapper => {
            if (!wrapper.contains(event.target)) closeDepartmentSelect(wrapper);
        });
    }, true);

    const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
    const formatPrice = value => '$' + Math.round(value).toLocaleString('es-CL');
    const readableSlug = slug => subcategoryLabels[slug] ||
        slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    const getSubcategories = () => {
        const subcategories = departmentProducts.flatMap(product => product.subcats || []);
        if (category === 'alpargatas') {
            subcategories.push('alpargatas-packs', 'alpargatas-tripacks');
        }
        return [...new Set(subcategories)]
            .sort((a, b) => readableSlug(a).localeCompare(readableSlug(b), 'es'));
    };
    const matchesSubcategory = product =>
        !selectedSubcategory || (product.subcats || []).includes(selectedSubcategory);
    const selectedSubcategoryProducts = () =>
        departmentProducts.filter(matchesSubcategory);
    const getAvailableBrands = () => [...new Set(
        selectedSubcategoryProducts().map(product => product.brand).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, 'es'));
    const getAvailableSizes = () => {
        const available = new Set(selectedSubcategoryProducts().flatMap(product => product.sizes || []));
        if (category === 'mujer') {
            return ['XS', 'S', 'M', 'L', 'XL', '34B', '36B', '38B', '34C', '36C', '38C', '40C']
                .filter(size => available.has(size));
        }
        return [...available].sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
    };

    function closeDepartmentSelect(wrapper, restoreFocus = false) {
        const trigger = wrapper.querySelector('.department-custom-select-trigger');
        const listbox = wrapper.querySelector('[role="listbox"]');
        wrapper.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
        listbox.hidden = true;
        if (restoreFocus) trigger.focus();
    }

    function enhanceDepartmentSelect(select, labelId, isToolbarSelect = false) {
        const wrapper = document.createElement('div');
        wrapper.className = `department-custom-select${isToolbarSelect ? ' department-sort-select' : ''}`;

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.id = `${select.id}Trigger`;
        trigger.className = 'department-custom-select-trigger';
        trigger.setAttribute('aria-haspopup', 'listbox');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.setAttribute('aria-controls', `${select.id}Options`);

        const value = document.createElement('span');
        value.id = `${select.id}Value`;
        value.className = 'department-custom-select-value';

        const chevron = document.createElement('span');
        chevron.className = 'department-custom-select-chevron';
        chevron.setAttribute('aria-hidden', 'true');
        chevron.textContent = '⌄';
        trigger.append(value, chevron);
        trigger.setAttribute('aria-labelledby', `${labelId} ${value.id}`);

        const listbox = document.createElement('div');
        listbox.id = `${select.id}Options`;
        listbox.className = 'department-custom-select-options';
        listbox.setAttribute('role', 'listbox');
        listbox.setAttribute('aria-labelledby', labelId);
        listbox.hidden = true;

        let activeIndex = select.selectedIndex;
        let typeahead = '';
        let typeaheadTimeout = null;
        const options = Array.from(select.options, (nativeOption, index) => {
            const option = document.createElement('div');
            option.className = 'department-custom-select-option';
            option.setAttribute('role', 'option');
            option.setAttribute('aria-selected', String(index === select.selectedIndex));
            option.tabIndex = -1;
            option.dataset.optionIndex = String(index);
            option.textContent = nativeOption.textContent.trim();
            listbox.appendChild(option);
            return option;
        });

        const syncSelection = () => {
            const selectedOption = select.options[select.selectedIndex];
            value.textContent = selectedOption ? selectedOption.textContent.trim() : '';
            activeIndex = Math.max(select.selectedIndex, 0);
            options.forEach((option, index) => {
                option.setAttribute('aria-selected', String(index === select.selectedIndex));
            });
        };
        const focusOption = index => {
            if (!options.length) return;
            activeIndex = (index + options.length) % options.length;
            options[activeIndex].focus();
        };
        const openListbox = index => {
            root.querySelectorAll('.department-custom-select.is-open').forEach(openWrapper => {
                if (openWrapper !== wrapper) closeDepartmentSelect(openWrapper);
            });
            wrapper.classList.add('is-open');
            listbox.hidden = false;
            trigger.setAttribute('aria-expanded', 'true');
            focusOption(index);
        };

        trigger.addEventListener('click', () => {
            if (wrapper.classList.contains('is-open')) {
                closeDepartmentSelect(wrapper);
            } else {
                openListbox(select.selectedIndex);
            }
        });
        trigger.addEventListener('keydown', event => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                const direction = event.key === 'ArrowDown' ? 1 : -1;
                openListbox(select.selectedIndex + direction);
            } else if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openListbox(select.selectedIndex);
            }
        });
        listbox.addEventListener('keydown', event => {
            const option = event.target.closest('[role="option"]');
            if (!option) return;
            const index = Number(option.dataset.optionIndex);
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                focusOption(index + (event.key === 'ArrowDown' ? 1 : -1));
            } else if (event.key === 'Home' || event.key === 'End') {
                event.preventDefault();
                focusOption(event.key === 'Home' ? 0 : options.length - 1);
            } else if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                select.selectedIndex = index;
                select.dispatchEvent(new Event('change', { bubbles: true }));
                closeDepartmentSelect(wrapper, true);
            } else if (event.key === 'Escape') {
                event.preventDefault();
                closeDepartmentSelect(wrapper, true);
            } else if (event.key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey) {
                typeahead += event.key.toLocaleLowerCase('es');
                window.clearTimeout(typeaheadTimeout);
                typeaheadTimeout = window.setTimeout(() => {
                    typeahead = '';
                }, 700);
                let match = -1;
                for (let offset = 0; offset < options.length; offset += 1) {
                    const candidateIndex = (index + 1 + offset) % options.length;
                    if (options[candidateIndex].textContent.trim()
                        .toLocaleLowerCase('es').startsWith(typeahead)) {
                        match = candidateIndex;
                        break;
                    }
                }
                if (match >= 0) {
                    event.preventDefault();
                    focusOption(match);
                }
            }
        });
        listbox.addEventListener('click', event => {
            const option = event.target.closest('[role="option"]');
            if (!option) return;
            select.selectedIndex = Number(option.dataset.optionIndex);
            select.dispatchEvent(new Event('change', { bubbles: true }));
            closeDepartmentSelect(wrapper, true);
        });
        wrapper.addEventListener('focusout', event => {
            if (!wrapper.contains(event.relatedTarget)) closeDepartmentSelect(wrapper);
        });
        select.addEventListener('change', syncSelection);

        select.classList.add('department-native-select');
        select.tabIndex = -1;
        select.setAttribute('aria-hidden', 'true');
        select.insertAdjacentElement('afterend', wrapper);
        wrapper.append(trigger, listbox);
        syncSelection();
    }

    function renderShell() {
        const subcategoryOptions = getSubcategories();
        if (selectedSubcategory && !subcategoryOptions.includes(selectedSubcategory)) {
            selectedSubcategory = '';
        }
        const existingSort = document.getElementById('sortProducts');
        if (existingSort) sortMode = existingSort.value;
        const brands = getAvailableBrands();
        const sizes = getAvailableSizes();
        const priceMaximum = Math.max(70000, ...departmentProducts.map(product => product.price));

        root.innerHTML = `
            ${window.renderCrazyFamilyNavigation(category)}
            <main class="department-main">
                <section class="department-toolbar">
                    <div class="department-heading">
                        <a href="index.html" class="department-back-link">
                            <svg aria-hidden="true" viewBox="0 0 16 16"><path d="M10 3 5 8l5 5M5 8h8"></path></svg>
                            <span>Destacados</span>
                        </a>
                        <div class="department-heading-copy">
                            <span class="department-title-dot" aria-hidden="true"></span>
                            <div>
                                <h1>${escapeHtml(categoryLabels[category])}</h1>
                                <p id="resultCount" aria-live="polite"></p>
                            </div>
                        </div>
                    </div>
                    <div class="department-toolbar-actions">
                        <button type="button" class="department-filter-toggle" id="toggleFiltersBtn" aria-expanded="${filtersOpen}" aria-controls="advancedFiltersPanel">
                            <svg class="department-filter-icon" aria-hidden="true" viewBox="0 0 16 16"><path d="M2 4h12M2 8h12M2 12h12"></path><circle cx="6" cy="4" r="1.5"></circle><circle cx="10" cy="8" r="1.5"></circle><circle cx="5" cy="12" r="1.5"></circle></svg>
                            <span>Filtros</span>
                            <span class="department-filter-count hidden" id="filterCount">0</span>
                            <span class="department-filter-chevron" id="filterChevron" aria-hidden="true">${filtersOpen ? '⌃' : '⌄'}</span>
                        </button>
                        <label class="department-offers-toggle">
                            <input type="checkbox" id="onlyOffersCheck" ${onlyOffers ? 'checked' : ''}>
                            <span><b aria-hidden="true">✦</b> Solo en oferta</span>
                        </label>
                        <div class="department-sort-control">
                            <span id="sortProductsLabel">Ordenar:</span>
                            <select id="sortProducts">
                                <option value="default">Destacados / Relevancia</option>
                                <option value="price-asc">Precio: menor a mayor</option>
                                <option value="price-desc">Precio: mayor a menor</option>
                                <option value="name">Alfabético (A-Z)</option>
                            </select>
                        </div>
                        <button type="button" id="resetFilters" class="reset-filter-button">
                            <svg aria-hidden="true" viewBox="0 0 16 16"><path d="M3 5V2m0 3h3M3.3 5a5 5 0 1 1-.7 4"></path></svg>
                            <span>Limpiar filtros</span>
                        </button>
                    </div>
                </section>
                <section class="department-filter-card ${filtersOpen ? '' : 'hidden'}" id="advancedFiltersPanel" aria-label="Filtros de productos">
                    <div class="department-subcategories">
                        <span class="filter-section-label">Categorías</span>
                        <div class="department-subcategory-list">
                            <button type="button" class="subcategory-chip" data-subcategory="">Todas</button>
                            ${subcategoryOptions.map(slug => `
                                <button type="button" class="subcategory-chip" data-subcategory="${escapeHtml(slug)}">${escapeHtml(readableSlug(slug))}</button>
                            `).join('')}
                        </div>
                    </div>
                    <div class="department-filter-grid">
                        <div class="department-filter-field">
                            <label id="brandFilterSelectLabel" for="brandFilterSelectTrigger">Marca / Proveedor</label>
                            <select id="brandFilterSelect">
                                <option value="all">Todas las Marcas (${selectedSubcategoryProducts().length.toLocaleString('es-CL')})</option>
                                ${brands.map(brand => `
                                    <option value="${escapeHtml(brand)}">${escapeHtml(brand)} (${selectedSubcategoryProducts().filter(product => product.brand === brand).length.toLocaleString('es-CL')})</option>
                                `).join('')}
                            </select>
                        </div>
                        <div class="department-filter-field department-price-field">
                            <div class="department-filter-field-heading">
                                <label for="priceSlider">Precio Máximo</label>
                                <strong id="priceLabel">Hasta ${formatPrice(maxPrice)}</strong>
                            </div>
                            <div class="department-price-slider">
                                <span>$1k</span>
                                <input id="priceSlider" type="range" min="1000" max="${priceMaximum}" step="1000" value="${maxPrice}" aria-label="Precio máximo">
                                <span>${formatPrice(priceMaximum)}</span>
                            </div>
                        </div>
                        <div class="department-filter-field department-size-field">
                            <span class="department-filter-label">${sizeFilterLabel}</span>
                            <div class="department-size-list">
                                ${sizes.map(size => `
                                    <button type="button" class="department-size-chip ${selectedSizes.includes(size) ? 'is-selected' : ''}" data-size="${escapeHtml(size)}" aria-pressed="${selectedSizes.includes(size)}">
                                        ${category === 'mujer' && size.length <= 3 ? `Talla ${escapeHtml(size)}` : escapeHtml(size)}
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                        <div class="department-filter-field department-search-field">
                            <label for="departmentSearch">Buscar producto</label>
                            <input id="departmentSearch" type="search" value="${escapeHtml(searchQuery)}" placeholder="Buscar en este departamento">
                        </div>
                    </div>
                    <div class="department-active" id="activeFilters" aria-live="polite"></div>
                </section>
                <div class="department-results">
                    <div class="department-product-grid" id="productGrid"></div>
                    <div class="department-pagination" id="pagination"></div>
                </div>
            </main>
            ${window.renderCrazyFamilyFooter()}
        `;

        const slider = document.getElementById('priceSlider');
        slider.max = String(priceMaximum);
        slider.value = String(Math.min(maxPrice, priceMaximum));
        maxPrice = Number(slider.value);
        document.getElementById('sortProducts').value = sortMode;
        document.getElementById('brandFilterSelect').value = selectedBrands[0] || 'all';
        enhanceDepartmentSelect(document.getElementById('sortProducts'), 'sortProductsLabel', true);
        enhanceDepartmentSelect(document.getElementById('brandFilterSelect'), 'brandFilterSelectLabel');

        document.querySelectorAll('[data-subcategory]').forEach(button => {
            button.addEventListener('click', () => {
                selectedSubcategory = button.dataset.subcategory;
                const availableBrands = getAvailableBrands();
                const availableSizes = getAvailableSizes();
                selectedBrands = selectedBrands.filter(brand => availableBrands.includes(brand));
                selectedSizes = selectedSizes.filter(size => availableSizes.includes(size));
                currentPage = 1;
                renderShell();
                renderProducts();
            });
        });
        document.getElementById('brandFilterSelect').addEventListener('change', event => {
            selectedBrands = event.target.value === 'all' ? [] : [event.target.value];
            currentPage = 1;
            renderProducts();
        });
        document.querySelectorAll('[data-size]').forEach(input => {
            input.addEventListener('click', () => {
                selectedSizes = selectedSizes.includes(input.dataset.size)
                    ? selectedSizes.filter(size => size !== input.dataset.size)
                    : [...selectedSizes, input.dataset.size];
                input.classList.toggle('is-selected', selectedSizes.includes(input.dataset.size));
                input.setAttribute('aria-pressed', String(selectedSizes.includes(input.dataset.size)));
                currentPage = 1;
                renderProducts();
            });
        });
        slider.addEventListener('input', () => {
            maxPrice = Number(slider.value);
            document.getElementById('priceLabel').textContent = `Hasta ${formatPrice(maxPrice)}`;
            currentPage = 1;
            renderProducts();
        });
        document.getElementById('sortProducts').addEventListener('change', renderProducts);
        document.getElementById('onlyOffersCheck').addEventListener('change', event => {
            onlyOffers = event.target.checked;
            currentPage = 1;
            renderProducts();
        });
        document.getElementById('toggleFiltersBtn').addEventListener('click', () => {
            filtersOpen = !filtersOpen;
            const panel = document.getElementById('advancedFiltersPanel');
            const toggle = document.getElementById('toggleFiltersBtn');
            const wasHidden = panel.classList.contains('hidden');

            if (filterPanelAnimationFrame !== null) {
                cancelAnimationFrame(filterPanelAnimationFrame);
                filterPanelAnimationFrame = null;
            }
            if (filterPanelTransitionEnd) {
                panel.removeEventListener('transitionend', filterPanelTransitionEnd);
                filterPanelTransitionEnd = null;
            }

            panel.classList.remove('hidden');
            const currentHeight = wasHidden ? 0 : panel.getBoundingClientRect().height;
            panel.style.height = `${currentHeight}px`;
            panel.style.overflow = 'hidden';
            panel.offsetHeight;

            const finishTransition = () => {
                if (!filtersOpen) panel.classList.add('hidden');
                panel.style.height = '';
                panel.style.overflow = '';
            };
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const targetHeight = filtersOpen ? panel.scrollHeight : 0;
            if (reducedMotion || currentHeight === targetHeight) {
                finishTransition();
            } else {
                filterPanelTransitionEnd = event => {
                    if (event.target !== panel || event.propertyName !== 'height') return;
                    panel.removeEventListener('transitionend', filterPanelTransitionEnd);
                    filterPanelTransitionEnd = null;
                    finishTransition();
                };
                panel.addEventListener('transitionend', filterPanelTransitionEnd);
                filterPanelAnimationFrame = requestAnimationFrame(() => {
                    panel.style.height = `${targetHeight}px`;
                    filterPanelAnimationFrame = null;
                });
            }

            toggle.setAttribute('aria-expanded', String(filtersOpen));
            document.getElementById('filterChevron').textContent = filtersOpen ? '⌃' : '⌄';
        });
        document.getElementById('departmentSearch').addEventListener('input', event => {
            searchQuery = event.target.value.trim();
            currentPage = 1;
            renderProducts();
        });
        document.getElementById('resetFilters').addEventListener('click', () => {
            selectedSubcategory = '';
            selectedBrands = [];
            selectedSizes = [];
            maxPrice = Math.min(70000, priceMaximum);
            searchQuery = '';
            onlyOffers = false;
            sortMode = 'default';
            currentPage = 1;
            renderShell();
            renderProducts();
        });
        document.querySelectorAll('[data-subcategory]').forEach(button => {
            button.classList.toggle('is-selected', button.dataset.subcategory === selectedSubcategory);
        });
        document.getElementById('activeFilters').addEventListener('click', event => {
            const clearButton = event.target.closest('[data-clear-filter]');
            if (!clearButton) return;
            const filter = clearButton.dataset.clearFilter;
            if (filter === 'subcategory') selectedSubcategory = '';
            if (filter === 'brand') selectedBrands = [];
            if (filter === 'size') selectedSizes = [];
            if (filter === 'price') maxPrice = 70000;
            if (filter === 'offer') onlyOffers = false;
            if (filter === 'search') searchQuery = '';
            currentPage = 1;
            renderShell();
            renderProducts();
        });
        if (selectedSubcategory) {
            params.set('sub', selectedSubcategory);
        } else {
            params.delete('sub');
        }
        if (searchQuery) {
            params.set('q', searchQuery);
        } else {
            params.delete('q');
        }
        const query = params.toString();
        history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
        updateActiveFilters();
    }

    function getFilteredProducts() {
        let filtered = departmentProducts.filter(product =>
            matchesSubcategory(product) &&
            (!selectedBrands.length || selectedBrands.includes(product.brand)) &&
            (!selectedSizes.length || selectedSizes.some(size => (product.sizes || []).includes(size))) &&
            (!onlyOffers || product.isOffer) &&
            (!searchQuery || `${product.name} ${product.subtitle || ''} ${product.brand || ''}`.toLowerCase().includes(searchQuery.toLowerCase())) &&
            product.price <= maxPrice
        );
        const sort = document.getElementById('sortProducts').value;
        sortMode = sort;
        if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
        if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
        if (sort === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name, 'es'));
        return filtered;
    }

    function updateActiveFilters(filteredCount) {
        const active = document.getElementById('activeFilters');
        const chips = [`<span class="active-filter-label">Activos:</span><span class="active-filter-chip">Depto: ${escapeHtml(categoryLabels[category])}</span>`];
        if (selectedSubcategory) {
            chips.push(`<button type="button" class="active-filter-chip" data-clear-filter="subcategory">Sub: ${escapeHtml(readableSlug(selectedSubcategory))}<span aria-hidden="true">×</span></button>`);
        }
        selectedBrands.forEach(brand => chips.push(`<button type="button" class="active-filter-chip" data-clear-filter="brand">Marca: ${escapeHtml(brand)}<span aria-hidden="true">×</span></button>`));
        selectedSizes.forEach(size => chips.push(`<button type="button" class="active-filter-chip" data-clear-filter="size">${variants.sizeLabel(category)}: ${escapeHtml(size)}<span aria-hidden="true">×</span></button>`));
        if (maxPrice < 70000) chips.push(`<button type="button" class="active-filter-chip" data-clear-filter="price">Hasta ${formatPrice(maxPrice)}<span aria-hidden="true">×</span></button>`);
        if (onlyOffers) chips.push('<button type="button" class="active-filter-chip" data-clear-filter="offer">Solo en oferta<span aria-hidden="true">×</span></button>');
        if (searchQuery) chips.push(`<button type="button" class="active-filter-chip" data-clear-filter="search">Búsqueda: ${escapeHtml(searchQuery)}<span aria-hidden="true">×</span></button>`);
        active.innerHTML = chips.join('');
        const total = (selectedSubcategory ? 1 : 0) + selectedBrands.length + selectedSizes.length + (maxPrice < 70000 ? 1 : 0) + (onlyOffers ? 1 : 0) + (searchQuery ? 1 : 0);
        const filterCount = document.getElementById('filterCount');
        filterCount.textContent = String(total);
        filterCount.classList.toggle('hidden', total === 0);
        if (filteredCount !== undefined) {
            document.getElementById('resultCount').textContent =
                `${filteredCount.toLocaleString('es-CL')} producto${filteredCount === 1 ? '' : 's'} en ${categoryLabels[category]}`;
        }
    }

    function addDepartmentProduct(id, button, selectedSize, quantity = 1, color = '') {
        const product = products.find(item => Number(item.id) === Number(id));
        if (!product) return;
        const colors = variants.colorOptions(product);
        if (!color && colors.length > 1) return openDepartmentPreview(id);
        const onlyColor = colors.length === 1 ? colors[0].name : '';
        const selectedColor = variants.colorName(product.category, color) || onlyColor;
        const storageKey = 'crazyfamily.cart';
        let items = [];
        try {
            items = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
            if (!Array.isArray(items)) items = [];
        } catch (error) {
            items = [];
        }
        const size = selectedSize || (product.sizes && product.sizes[0]) || 'Estándar';
        const existing = items.find(item => Number(item.id) === Number(product.id)
            && String(item.size) === String(size) && (variants.colorName(product.category, item.color) || onlyColor) === selectedColor);
        const safeQuantity = Math.max(1, Math.floor(Number(quantity) || 1));
        if (existing) {
            existing.quantity = Number(existing.quantity || 0) + safeQuantity;
            existing.color = selectedColor;
        } else {
            items.push({
                id: Number(product.id),
                name: product.name,
                price: Number(product.price),
                image: product.image,
                quantity: safeQuantity,
                size,
                color: selectedColor
            });
        }
        window.localStorage.setItem(storageKey, JSON.stringify(items));
        window.dispatchEvent(new CustomEvent('crazyfamily:cart-updated'));
        const label = button.querySelector('span');
        if (label) {
            label.dataset.originalText ??= label.textContent;
            label.textContent = 'Agregado';
            window.setTimeout(() => { label.textContent = label.dataset.originalText; }, 1200);
        }
    }

    function openDepartmentPreview(id) {
        const product = products.find(item => Number(item.id) === Number(id));
        if (!product) return;
        window.CrazyFamilyQuickView.open(product, {
            onAdd: ({ size, quantity, button, color }) => addDepartmentProduct(id, button, size, quantity, color)
        });
    }

    function renderProducts() {
        const filtered = getFilteredProducts();
        const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
        currentPage = Math.min(currentPage, totalPages);
        const pageProducts = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
        const grid = document.getElementById('productGrid');

        grid.innerHTML = pageProducts.length ? pageProducts.map(product => {
            const hasDiscount = product.isOffer && product.originalPrice > product.price;
            const discountPct = hasDiscount
                ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                : 0;
            return `
                <article class="department-product-card">
                    <div class="department-product-image">
                        <a class="department-product-image-link" href="producto.html?id=${encodeURIComponent(product.id)}" aria-label="Ver ${escapeHtml(product.name)}">
                            <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">
                        </a>
                        ${product.isOffer ? '<span class="product-offer-badge">OFERTA</span>' : ''}
                        <button type="button" class="department-product-preview" data-preview-id="${escapeHtml(product.id)}" aria-label="Vista previa de ${escapeHtml(product.name)}">
                            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"></path><circle cx="12" cy="12" r="2.5"></circle></svg>
                            <span>Vista previa</span>
                        </button>
                    </div>
                    <div class="department-product-info">
                        <span class="department-product-brand">${escapeHtml(product.brand || product.subtitle || '')}</span>
                        <a class="department-product-name" href="producto.html?id=${encodeURIComponent(product.id)}">${escapeHtml(product.name)}</a>
                        <div class="department-product-bottom">
                            <div class="department-product-price">
                                ${hasDiscount ? `<span class="department-product-price-original">${formatPrice(product.originalPrice)}</span>` : ''}
                                <div class="department-product-current">
                                    <strong class="product-price-tag">${formatPrice(product.price)}</strong>
                                    ${hasDiscount ? `<span class="department-product-discount">-${discountPct}%</span>` : ''}
                                </div>
                            </div>
                            <button type="button" class="department-product-add" data-add-id="${escapeHtml(product.id)}" aria-label="Agregar ${escapeHtml(product.name)} al carrito">
                                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"></path></svg>
                                <span>Agregar</span>
                            </button>
                        </div>
                    </div>
                </article>
            `;
        }).join('') : '<p class="department-empty">No encontramos productos con estos filtros. Prueba limpiándolos.</p>';

        const pagination = document.getElementById('pagination');
        pagination.innerHTML = totalPages > 1 ? `
            <button type="button" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>Anterior</button>
            <span>Página ${currentPage} de ${totalPages}</span>
            <button type="button" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>Siguiente</button>
        ` : '';
        pagination.querySelectorAll('[data-page]').forEach(button => {
            button.addEventListener('click', () => {
                currentPage = Number(button.dataset.page);
                renderProducts();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        });
        grid.querySelectorAll('[data-preview-id]').forEach(button => {
            button.addEventListener('click', () => openDepartmentPreview(Number(button.dataset.previewId)));
        });
        grid.querySelectorAll('[data-add-id]').forEach(button => {
            button.addEventListener('click', () => addDepartmentProduct(Number(button.dataset.addId), button));
        });
        updateActiveFilters(filtered.length);
    }

    if (!categoryLabels[category]) {
        root.innerHTML = '<p class="department-empty">No se reconoce este departamento.</p>';
        return;
    }
    renderShell();
    renderProducts();
})();
