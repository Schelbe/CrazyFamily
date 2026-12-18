(() => {
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get('id'));
    const product = (window.productsData || []).find(item => item.id === id);
    const container = document.getElementById('productDetail');
    const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
    const formatPrice = value => '$' + Math.round(value).toLocaleString('es-CL');
    const departmentFile = {
        mujer: 'mujer.html',
        hombre: 'hombre.html',
        ninos: 'ninos.html',
        bebes: 'bebes.html',
        hogar: 'hogar.html',
        mascotas: 'mascotas.html',
        deportes: 'deportes.html',
        aseo: 'aseo.html',
        alpargatas: 'alpargatas.html',
        ripholia: 'ripholia.html',
        batas: 'batas.html'
    };

    if (!product) {
        container.innerHTML = `
            ${window.renderCrazyFamilyNavigation('')}
            <main class="product-detail-error">
                <h1>Producto no encontrado</h1>
                <p>Revisa el enlace e intenta nuevamente.</p>
                <a href="index.html">Volver a la tienda</a>
            </main>
            ${window.renderCrazyFamilyFooter()}
        `;
        return;
    }

    const category = product.category === 'batas' ? 'batas' : product.category;
    const departmentLink = departmentFile[category] || 'index.html';
    const productImages = window.CrazyFamilyGallery.getImages(product);
    const hasDiscount = product.isOffer && product.originalPrice > product.price;
    const discountPct = hasDiscount
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0;
    const sizeOptionsHtml = product.sizes && product.sizes.length ? `
        <div class="product-detail-sizes">
            <h2>${window.CrazyFamilyVariants.sizeLabel(product.category, 'Tallas')}</h2>
            <div>${product.sizes.map((size, index) => `<button type="button" class="product-detail-size-option${index === 0 ? ' is-selected' : ''}" data-product-size="${escapeHtml(size)}" aria-pressed="${index === 0}">${escapeHtml(size)}</button>`).join('')}</div>
            <span data-preview-size-message aria-live="polite"></span>
        </div>
    ` : '';
    const priceHtml = hasDiscount ? `
        <div class="product-detail-offer-price">
            <div class="product-detail-offer-price-row">
                <strong class="product-detail-price product-price-tag product-price-tag--detail">${formatPrice(product.price)}</strong>
                <span class="product-detail-discount">-${discountPct}%</span>
            </div>
            <p class="product-detail-original product-detail-offer-original">${formatPrice(product.originalPrice)}</p>
        </div>
    ` : `
        <strong class="product-detail-price product-price-tag product-price-tag--detail">${formatPrice(product.price)}</strong>
    `;

    // ===== INICIO DEL BLOQUE AÑADIDO: LÓGICA DE RECOMENDACIONES =====
    // Reutiliza el catálogo ya cargado en la página, sin pedir datos a una API.
    const allProducts = window.productsData || [];

    // Registra los productos ya seleccionados para evitar repetidos entre secciones.
    const usedRecommendationIds = new Set([product.id]);

    // Cuenta las subcategorías compartidas entre el producto actual y un candidato.
    const getSharedSubcategoryCount = candidate =>
        (candidate.subcats || []).filter(subcategory => (product.subcats || []).includes(subcategory)).length;

    // Prioriza subcategorías compartidas, luego la misma marca y finalmente
    // una diferencia de precio menor.
    const recommendationScore = candidate => {
        const sharedSubcategories = getSharedSubcategoryCount(candidate);
        const sameBrand = candidate.brand && candidate.brand === product.brand ? 1 : 0;
        const priceDifference = Math.abs(candidate.price - product.price);
        return sharedSubcategories * 100 + sameBrand * 10 - priceDifference / Math.max(product.price, 1);
    };

    // Excluye ID repetidos, ordena por puntaje, limita la cantidad y registra
    // los elementos elegidos para que no reaparezcan en otro módulo.
    const takeRecommendations = (candidates, limit = 4) => {
        const selected = candidates
            .filter(candidate => !usedRecommendationIds.has(candidate.id))
            .sort((a, b) => recommendationScore(b) - recommendationScore(a))
            .slice(0, limit);
        selected.forEach(candidate => usedRecommendationIds.add(candidate.id));
        return selected;
    };

    // Productos de otras categorías que también comparten subcategorías.
    const sharedDepartmentCandidates = allProducts.filter(candidate =>
        candidate.category !== product.category && getSharedSubcategoryCount(candidate) > 0
    );

    // "Combina con": primero usa productos de otra categoría y de la misma marca.
    const combinationProducts = takeRecommendations(
        sharedDepartmentCandidates.filter(candidate => candidate.brand === product.brand)
    );

    // Si no alcanza cuatro productos, completa con otros de la misma marca
    // aunque no compartan subcategoría.
    if (combinationProducts.length < 4) {
        combinationProducts.push(...takeRecommendations(
            allProducts.filter(candidate => candidate.category !== product.category && candidate.brand === product.brand),
            4 - combinationProducts.length
        ));
    }

    // "También podría interesarte": productos de otras categorías y marcas,
    // priorizados por subcategorías compartidas.
    const interestProducts = takeRecommendations(
        sharedDepartmentCandidates.filter(candidate => candidate.brand !== product.brand)
    );

    // "Más opciones similares": productos de la misma categoría y subcategorías.
    const similarProducts = takeRecommendations(
        allProducts.filter(candidate =>
            candidate.category === product.category && getSharedSubcategoryCount(candidate) > 0
        )
    );

    // Completa con productos de la categoría si la selección similar tiene menos de cuatro.
    if (similarProducts.length < 4) {
        similarProducts.push(...takeRecommendations(
            allProducts.filter(candidate => candidate.category === product.category),
            4 - similarProducts.length
        ));
    }

    // Crea una sección solo si hay elementos. La plantilla actual conserva los
    // enlaces relativos, escapa los datos e incluye el formato de oferta existente.
    const renderRecommendationSection = (title, items, className) => items.length ? `
        <section class="product-detail-recommendation ${className}" aria-label="${escapeHtml(title)}">
            <div class="product-detail-section-heading">
                <div><span class="product-detail-section-kicker">DESCUBRE MÁS</span><h2>${escapeHtml(title)}</h2></div>
                <span class="product-detail-section-count">${items.length} productos</span>
            </div>
            <div class="product-detail-recommendation-grid">
                ${items.map(item => {
                    const itemHasDiscount = item.isOffer && item.originalPrice > item.price;
                    const itemDiscountPct = itemHasDiscount
                        ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                        : 0;
                    return `
                        <article class="product-detail-recommendation-card">
                            <a class="product-detail-recommendation-image" href="producto.html?id=${encodeURIComponent(item.id)}" aria-label="Ver ${escapeHtml(item.name)}">
                                ${itemHasDiscount ? '<span class="product-detail-recommendation-badge">OFERTA</span>' : ''}
                                <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy">
                            </a>
                            <div class="product-detail-recommendation-copy">
                                <span>${escapeHtml(item.brand || item.subtitle || '')}</span>
                                <a href="producto.html?id=${encodeURIComponent(item.id)}">${escapeHtml(item.name)}</a>
                                <div class="product-detail-recommendation-price">
                                    ${itemHasDiscount ? `<s>${formatPrice(item.originalPrice)}</s>` : ''}
                                    <div class="product-detail-recommendation-current">
                                        <strong>${formatPrice(item.price)}</strong>
                                        ${itemHasDiscount ? `<span class="product-detail-recommendation-discount">-${itemDiscountPct}%</span>` : ''}
                                    </div>
                                </div>
                            </div>
                        </article>
                    `;
                }).join('')}
            </div>
        </section>
    ` : '';

    // Ensambla los tres grupos y el estado vacío de opiniones.
    // El bloque informa que aún no hay reseñas; no recopila ni inventa comentarios.
    const recommendationSections = `
        ${renderRecommendationSection('Combina con estos productos', combinationProducts, 'product-detail-recommendation--combine')}
        ${renderRecommendationSection('También podría interesarte', interestProducts, 'product-detail-recommendation--interest')}
        ${renderRecommendationSection('Más opciones similares', similarProducts, 'product-detail-recommendation--similar')}
        <section class="product-detail-reviews" aria-labelledby="productReviewsTitle">
            <div class="product-detail-section-heading">
                <div><span class="product-detail-section-kicker">EXPERIENCIAS DE CLIENTES</span><h2 id="productReviewsTitle">Opiniones de este producto</h2></div>
            </div>
            <div class="product-detail-reviews-empty">
                <span class="product-detail-reviews-icon" aria-hidden="true">☆</span>
                <div><strong>Aún no hay opiniones publicadas</strong><p>Cuando haya comentarios de clientes para este producto, aparecerán aquí.</p></div>
            </div>
        </section>
    `;
    // ===== FIN DEL BLOQUE AÑADIDO: LÓGICA DE RECOMENDACIONES =====

    document.title = `${product.name} | CrazyFamily Ventas`;
    container.innerHTML = `
        ${window.renderCrazyFamilyNavigation(category)}
        <main class="product-detail-main">
            <nav class="product-detail-breadcrumb"><a href="index.html">Inicio</a><span>/</span><a href="${departmentLink}">${escapeHtml(product.subtitle || product.category)}</a></nav>
            <article class="product-detail-card">
                <div class="product-detail-gallery${productImages.length > 1 ? '' : ' product-detail-gallery--single'}">
                    ${productImages.length > 1 ? `
                        <div class="product-detail-thumbnails" role="group" aria-label="Imágenes del producto">
                            ${productImages.map((image, index) => `
                                <button type="button" class="product-detail-thumbnail${index === 0 ? ' is-selected' : ''}" data-product-image="${escapeHtml(image)}" aria-label="Ver imagen ${index + 1} de ${escapeHtml(product.name)}" aria-pressed="${index === 0}">
                                    <img src="${escapeHtml(image)}" alt="">
                                </button>
                            `).join('')}
                        </div>
                    ` : ''}
                    <div class="product-detail-image"><img data-product-main-image src="${escapeHtml(productImages[0])}" alt="${escapeHtml(product.name)}"></div>
                </div>
                <div class="product-detail-copy">
                    <span class="department-product-brand">${escapeHtml(product.brand || product.subtitle || '')}</span>
                    <h1>${escapeHtml(product.name)}</h1>
                    <p class="product-detail-code">Código: ${escapeHtml(product.id)}</p>
                    ${priceHtml}
                    <div class="preview-product-color"></div>
                    ${sizeOptionsHtml}
                    <p class="product-detail-description">${escapeHtml(product.description || 'Producto disponible para compra en línea.')}</p>
                    <button id="productAddToCart" class="product-detail-add" type="button">Agregar al carrito</button>
                    <a class="product-detail-back" href="${departmentLink}">Seguir comprando en ${escapeHtml(product.subtitle || 'este departamento')}</a>
                </div>
            </article>
            <!-- INICIO DEL CONTENIDO AÑADIDO: recomendaciones y estado de opiniones -->
            ${recommendationSections}
            <!-- FIN DEL CONTENIDO AÑADIDO -->
        </main>
        ${window.renderCrazyFamilyFooter()}
    `;

    const card = container.querySelector('.product-detail-card');
    const variants = window.CrazyFamilyQuickView.mountVariants(card, product, productImages, params.get('color'));
    window.CrazyFamilyGallery.useOriginalOnError(card, product);
    const mainProductImage = container.querySelector('[data-product-main-image]');
    container.querySelectorAll('[data-product-image]').forEach(button => {
    button.addEventListener('click', () => {
        mainProductImage.src = button.dataset.productImage;
        container.querySelectorAll('[data-product-image]').forEach(thumbnail => {
            const isSelected = thumbnail === button;
            thumbnail.classList.toggle('is-selected', isSelected);
            thumbnail.setAttribute('aria-pressed', String(isSelected));
        });
    });
    });

    container.querySelector('#productAddToCart').addEventListener('click', () => {
        const selection = variants.getSelection();
        if (!selection) return;
        window.CrazyFamilyCart.addItem(product, selection.size, selection.color);
        window.location.href = 'index.html#cart';
    });
})();
