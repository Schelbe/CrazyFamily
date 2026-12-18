(() => {
    const modalId = 'departmentPreviewModal';
    const contentId = 'departmentPreviewContent';
    const variants = window.CrazyFamilyVariants;
    const state = {
        product: null,
        images: [],
        imageIndex: 0,
        variants: null,
        quantity: 1,
        opener: null,
        onAdd: null,
        closeAfterAdd: false
    };

    const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
    const formatPrice = value => '$' + Math.round(value).toLocaleString('es-CL');

    function getUnavailableSizes(productId, colorName) {
        const inventory = window.quickViewInventoryMock;
        if (!inventory) return [];
        return inventory.getUnavailableSizes
            ? inventory.getUnavailableSizes(productId, colorName).map(String)
            : [];
    }

    function isColorAvailable(product, colorName) {
        const inventory = window.quickViewInventoryMock;
        if (inventory?.getUnavailableColors) {
            const unavailable = inventory.getUnavailableColors(product.id);
            if (unavailable?.map(String).some(name =>
                String(name).toLowerCase() === String(colorName).toLowerCase()
            )) return false;
        }
        if (inventory?.isColorAvailable) {
            return Boolean(inventory.isColorAvailable(product.id, colorName));
        }

        const sizes = product.sizes || [];
        if (!sizes.length) return true;
        const unavailable = new Set(getUnavailableSizes(product.id, colorName));
        return sizes.some(size => !unavailable.has(String(size)));
    }

    function getColorOptions(product, images) {
        const patternName = /(animal print|estampado|estampa|bicolor|floral|lunares|rayado)/i.test(
            `${product.description || ''} ${product.name || ''}`
        )
            ? (String(product.description || '').match(/animal print/i)?.[0] ||
               String(product.description || '').match(/estampado|estampa|bicolor|floral|lunares|rayado/i)?.[0] ||
               'Estampado')
            : '';
        const patternImage = patternName && images.length > 3
            ? images[3]
            : (patternName ? images[images.length - 1] : '');
        const colors = variants.colorOptions(product)
            .map(option => {
                const colorValue = option.value || option.hex || option.colorCode || '';
                const swatch = option.swatch || '';
                const image = option.image || option.swatchImage || option.thumbnail ||
                    (/\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(swatch) ? swatch : '');
                const value = [colorValue, swatch, option.color].find(candidate =>
                    typeof candidate === 'string' && window.CSS && window.CSS.supports('color', candidate)
                ) || '';
                return { name: option.name, value, image };
            });

        if (patternImage) {
            colors.forEach(option => {
                if (!option.image && /(animal print|estampado|estampa|bicolor|floral|lunares|rayado)/i.test(option.name)) {
                    option.image = patternImage;
                }
            });
        }
        if (!colors.length && patternName && variants.usesImageColor(product.category)) {
            colors.push({
                name: patternName.charAt(0).toUpperCase() + patternName.slice(1),
                image: patternImage,
                value: ''
            });
        }
        return colors;
    }

    function renderColors(colorPanel, colors, selectedColor, images, category) {
        const hasColors = colors.length > 0;
        if (!hasColors && !variants.usesImageColor(category)) {
            colorPanel.remove();
            return;
        }
        const colorLabel = hasColors ? selectedColor || 'Selecciona un color' : 'Según imagen';
        colorPanel.innerHTML = `
            <div class="preview-product-color-heading">
                <strong>Color:</strong>
                <span data-preview-color-name aria-live="polite">${escapeHtml(colorLabel)}</span>
            </div>
            ${hasColors ? `
                <div class="preview-product-color-options" role="group" aria-label="Opciones de color">
                    ${colors.map((option, index) => `
                        <button type="button" class="preview-product-color-choice${selectedColor === option.name ? ' is-selected' : ''}${!option.image && !option.value ? ' is-text' : ''}"
                            data-preview-color="${index}" title="${escapeHtml(option.name)}" aria-label="Seleccionar ${escapeHtml(option.name)}" aria-pressed="${selectedColor === option.name}">
                            ${option.image || option.value ? `
                                <span class="preview-product-color-swatch"${option.value ? ` style="background-color:${escapeHtml(option.value)}"` : ''}>
                                    ${option.image ? `<img src="${escapeHtml(option.image)}" alt="">` : ''}
                                </span>
                            ` : escapeHtml(option.name)}
                        </button>
                    `).join('')}
                </div>
                <span data-preview-color-message aria-live="polite"></span>
            ` : `
                <span class="preview-product-color-choice is-selected">
                    <span class="preview-product-color-swatch"><img src="${escapeHtml(images[0])}" alt=""></span>
                </span>
            `}
        `;
    }

    // Cada vista conserva su propia selección y consulta el mismo inventario.
    function mountVariants(root, product, images, initialColor = '') {
        const colors = getColorOptions(product, images);
        const hasColors = colors.length > 0;
        const isFormat = product.category === 'aseo';
        const initialOption = colors.length === 1 ? colors[0] : colors.find(option => option.name === initialColor);
        let selectedColor = initialOption && isColorAvailable(product, initialOption.name) ? initialOption.name : '';
        const detailLink = root.querySelector('.department-preview-detail');
        renderColors(root.querySelector('.preview-product-color'), colors, selectedColor, images, product.category);
        const colorButtons = root.querySelectorAll('[data-preview-color]');
        const colorMessage = root.querySelector('[data-preview-color-message]');
        const sizeButtons = root.querySelectorAll('[data-preview-size], [data-product-size]');
        const sizeLabel = root.querySelector('[data-preview-size-label]');
        const sizeMessage = root.querySelector('[data-preview-size-message]');
        const sizeOf = button => button.dataset.previewSize ?? button.dataset.productSize;
        let selectedSize = null;

        function selectSize(size) {
            selectedSize = size;
            sizeButtons.forEach(button => {
                const selected = sizeOf(button) === size;
                button.classList.toggle('is-selected', selected);
                button.setAttribute('aria-pressed', String(selected));
            });
            if (sizeLabel) sizeLabel.textContent = size || (isFormat ? 'Selecciona un formato' : 'Selecciona una talla');
            if (sizeMessage) sizeMessage.textContent = '';
        }

        function updateSizeAvailability() {
            const unavailable = new Set(getUnavailableSizes(product.id, selectedColor));
            sizeButtons.forEach(button => {
                const size = sizeOf(button);
                button.disabled = unavailable.has(size);
                button.classList.toggle('is-unavailable', button.disabled);
                button.setAttribute('aria-disabled', String(button.disabled));
                if (button.disabled) {
                    button.dataset.tooltip = 'Sin stock';
                    button.setAttribute('aria-label', `${size} - Sin stock`);
                } else {
                    button.removeAttribute('data-tooltip');
                    button.removeAttribute('aria-label');
                }
            });
            if (unavailable.has(selectedSize)) selectedSize = null;
            if (sizeButtons.length === 1 && !sizeButtons[0].disabled && (!hasColors || selectedColor)) {
                selectedSize = sizeOf(sizeButtons[0]);
            }
            selectSize(selectedSize);
        }

        colorButtons.forEach((button, index) => {
            const { name } = colors[index];
            button.disabled = !isColorAvailable(product, name);
            button.addEventListener('click', () => {
                selectedColor = name;
                colorButtons.forEach(option => {
                    const selected = option === button;
                    option.classList.toggle('is-selected', selected);
                    option.setAttribute('aria-pressed', String(selected));
                });
                root.querySelector('[data-preview-color-name]').textContent = name;
                if (detailLink && colors.length > 1) {
                    detailLink.href = `producto.html?id=${encodeURIComponent(product.id)}&color=${encodeURIComponent(name)}`;
                }
                colorMessage.textContent = '';
                updateSizeAvailability();
            });
        });
        sizeButtons.forEach(button => {
            if (button.classList.contains('is-selected')) selectedSize = sizeOf(button);
            button.addEventListener('click', () => selectSize(sizeOf(button)));
        });
        updateSizeAvailability();

        function getSelection() {
            updateSizeAvailability();
            if (selectedColor && !isColorAvailable(product, selectedColor)) {
                colorMessage.textContent = 'Este color no está disponible.';
                return null;
            }
            if (hasColors && !selectedColor) {
                colorMessage.textContent = colors.some(option => isColorAvailable(product, option.name))
                    ? 'Selecciona un color antes de agregar.'
                    : 'No hay colores disponibles.';
                return null;
            }
            if (sizeButtons.length && !selectedSize) {
                sizeMessage.textContent = sizeButtons.length === 1
                    ? (isFormat ? 'Este formato no está disponible.' : 'Esta talla no está disponible.')
                    : (isFormat ? 'Elige un formato para continuar.' : 'Elige tu talla para continuar.');
                return null;
            }
            const inventory = window.quickViewInventoryMock;
            if (inventory?.isProductAvailable && !inventory.isProductAvailable(product.id)) return null;
            return { size: selectedSize, color: selectedColor };
        }

        return { getSelection };
    }

    function ensureModal() {
        let modal = document.getElementById(modalId);
        if (modal) return modal;

        const wrapper = document.createElement('div');
        wrapper.innerHTML = `
            <div class="department-preview-modal" id="${modalId}" hidden>
                <button type="button" class="department-preview-backdrop" data-quick-view-close aria-label="Cerrar vista previa"></button>
                <div class="department-preview-dialog" role="dialog" aria-modal="true" aria-label="Vista previa del producto">
                    <button type="button" class="department-preview-close" data-quick-view-close aria-label="Cerrar">
                        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"></path></svg>
                    </button>
                    <div id="${contentId}"></div>
                </div>
            </div>
        `.trim();
        modal = wrapper.firstElementChild;
        document.body.append(modal);
        modal.addEventListener('click', handleModalClick);
        document.addEventListener('keydown', handleKeydown);
        return modal;
    }

    function render(product) {
        const hasDiscount = product.isOffer && product.originalPrice > product.price;
        const discountPct = hasDiscount
            ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
            : 0;
        const content = document.getElementById(contentId);

        content.innerHTML = `
            <div class="department-preview-gallery">
                <div class="department-preview-stage">
                    ${state.images.length > 1 ? `
                        <button type="button" class="department-preview-arrow" data-preview-step="-1" aria-label="Imagen anterior">
                            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"></path></svg>
                        </button>
                    ` : ''}
                    <img id="departmentPreviewMainImage" src="${escapeHtml(state.images[0])}" alt="${escapeHtml(product.name)}">
                    <button type="button" class="department-preview-zoom" data-preview-zoom aria-label="Ampliar fotografía">
                        <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="5.5"></circle><path d="m15 15 4 4M10.5 8v5M8 10.5h5"></path></svg>
                    </button>
                    ${state.images.length > 1 ? `
                        <button type="button" class="department-preview-arrow" data-preview-step="1" aria-label="Imagen siguiente">
                            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"></path></svg>
                        </button>
                    ` : ''}
                </div>
                <div class="department-preview-thumbnails" role="group" aria-label="Imágenes del producto">
                    ${state.images.length === 1 ? `
                        <span class="department-preview-thumbnail is-selected">
                            <img src="${escapeHtml(state.images[0])}" alt="">
                        </span>
                    ` : state.images.map((image, index) => `
                        <button type="button" class="department-preview-thumbnail${index === 0 ? ' is-selected' : ''}" data-preview-image="${index}" aria-label="Ver imagen ${index + 1}" aria-pressed="${index === 0}">
                            <img src="${escapeHtml(image)}" alt="">
                        </button>
                    `).join('')}
                </div>
            </div>
            <div class="department-preview-details">
                <span class="department-preview-brand">${escapeHtml(product.brand || product.subtitle || '')}</span>
                <h2>${escapeHtml(product.name)}</h2>
                <p class="department-preview-code">Código de producto: ${escapeHtml(product.id)}</p>
                <div class="department-preview-prices">
                    ${hasDiscount ? `<div class="department-preview-price-row department-preview-price-row--original"><s>${formatPrice(product.originalPrice)}</s></div>` : ''}
                    <div class="department-preview-price-row department-preview-price-row--current">
                        <strong>${formatPrice(product.price)}${hasDiscount ? `<b>-${discountPct}%</b>` : ''}</strong>
                    </div>
                </div>
                <div class="preview-product-color"></div>
                ${product.sizes && product.sizes.length ? `
                    <div class="department-preview-sizes">
                        <span><strong class="preview-size-label">${variants.sizeLabel(product.category)}:</strong> <span class="preview-size-prompt" data-preview-size-label aria-live="polite"></span></span>
                        <div>${product.sizes.map(size => `<button type="button" data-preview-size="${escapeHtml(size)}" aria-pressed="false">${escapeHtml(size)}</button>`).join('')}</div>
                        <span data-preview-size-message class="preview-size-message" aria-live="polite"></span>
                    </div>
                ` : ''}
                <div class="department-preview-actions">
                    <span class="department-preview-quantity-label">Cantidad</span>
                    <div class="department-preview-buy-row">
                        <div class="department-preview-quantity" aria-label="Cantidad">
                            <button type="button" data-preview-quantity="-1" aria-label="Disminuir cantidad">−</button>
                            <output data-preview-quantity-value aria-live="polite">1</output>
                            <button type="button" data-preview-quantity="1" aria-label="Aumentar cantidad">+</button>
                        </div>
                        <button type="button" class="department-preview-add" data-quick-view-add>
                            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 8h14l1 12H4L5 8Z"></path><path d="M9 8V6a3 3 0 0 1 6 0v2"></path></svg>
                            <span>Agregar al carrito</span>
                        </button>
                    </div>
                    <a class="department-preview-detail" href="producto.html?id=${encodeURIComponent(product.id)}">Ver detalle</a>
                </div>
            </div>
        `;
        state.variants = mountVariants(content, product, state.images);
        window.CrazyFamilyGallery.useOriginalOnError(content, product);
    }

    function setImage(index) {
        if (!state.images.length) return;
        state.imageIndex = (index + state.images.length) % state.images.length;
        document.getElementById('departmentPreviewMainImage').src = state.images[state.imageIndex];
        document.querySelectorAll(`#${contentId} .department-preview-thumbnail`).forEach((thumbnail, thumbnailIndex) => {
            const selected = thumbnailIndex === state.imageIndex;
            thumbnail.classList.toggle('is-selected', selected);
            thumbnail.setAttribute('aria-pressed', String(selected));
        });
    }

    function close() {
        const modal = document.getElementById(modalId);
        if (!modal || modal.hidden) return;
        modal.querySelector('.department-preview-stage')?.classList.remove('is-zoomed');
        modal.hidden = true;
        document.body.classList.remove('department-preview-open');
        if (state.opener && state.opener.isConnected) state.opener.focus();
        state.opener = null;
    }

    function handleModalClick(event) {
        const target = event.target;
        if (!(target instanceof Element)) return;
        if (target.closest('[data-quick-view-close]')) {
            close();
            return;
        }
        const zoom = target.closest('[data-preview-zoom]');
        if (zoom) {
            const expanded = zoom.closest('.department-preview-stage').classList.toggle('is-zoomed');
            zoom.setAttribute('aria-label', expanded ? 'Reducir fotografía' : 'Ampliar fotografía');
            return;
        }
        const step = target.closest('[data-preview-step]');
        if (step) {
            setImage(state.imageIndex + Number(step.dataset.previewStep));
            return;
        }
        const thumbnail = target.closest('[data-preview-image]');
        if (thumbnail) {
            setImage(Number(thumbnail.dataset.previewImage));
            return;
        }
        const quantityButton = target.closest('[data-preview-quantity]');
        if (quantityButton) {
            state.quantity = Math.max(1, state.quantity + Number(quantityButton.dataset.previewQuantity));
            const output = document.querySelector(`#${contentId} [data-preview-quantity-value]`);
            if (output) output.textContent = String(state.quantity);
            return;
        }
        const addButton = target.closest('[data-quick-view-add]');
        if (addButton && state.onAdd) {
            const selection = state.variants.getSelection();
            if (!selection) return;
            state.onAdd({
                product: state.product,
                ...selection,
                quantity: state.quantity,
                button: addButton
            });
            if (state.closeAfterAdd) close();
        }
    }

    function handleKeydown(event) {
        if (event.key !== 'Escape') return;
        const modal = document.getElementById(modalId);
        if (!modal || modal.hidden) return;
        const zoomedStage = modal.querySelector('.department-preview-stage.is-zoomed');
        if (zoomedStage) {
            zoomedStage.querySelector('[data-preview-zoom]').click();
            event.preventDefault();
            return;
        }
        close();
    }

    function open(product, options = {}) {
        if (!product) throw new TypeError('Se requiere un producto para abrir el Quick View.');
        if (typeof options.onAdd !== 'function') throw new TypeError('El Quick View requiere una integración de carrito.');
        const modal = ensureModal();
        state.product = product;
        state.images = window.CrazyFamilyGallery.getImages(product);
        state.imageIndex = 0;
        state.quantity = 1;
        state.opener = document.activeElement;
        state.onAdd = options.onAdd;
        state.closeAfterAdd = Boolean(options.closeAfterAdd);
        render(product);
        modal.hidden = false;
        modal.querySelector('.department-preview-dialog').scrollTop = 0;
        document.body.classList.add('department-preview-open');
        modal.querySelector('.department-preview-close').focus();
    }

    window.CrazyFamilyQuickView = Object.freeze({ open, close, mountVariants });
})();
