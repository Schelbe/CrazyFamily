(() => {
    const storageKey = 'crazyfamily.cart';
    const variants = window.CrazyFamilyVariants;
    const categories = new Map(window.productsData.map(product => [product.id, product.category]));

    function getItems() {
        const storedItems = window.localStorage.getItem(storageKey);
        if (!storedItems) return [];

        let items;
        try {
            items = JSON.parse(storedItems);
        } catch (error) {
            console.error('No se pudo leer el carrito guardado.', error);
            return [];
        }

        if (!Array.isArray(items)) {
            console.error('El contenido guardado del carrito no es válido.');
            return [];
        }

        const validItems = items.filter(item =>
            item &&
            Number.isFinite(Number(item.id)) &&
            Number.isFinite(Number(item.price)) &&
            Number.isFinite(Number(item.quantity)) &&
            Number(item.quantity) > 0
        );
        if (validItems.length !== items.length) {
            console.error('Se omitieron productos inválidos del carrito guardado.');
        }

        return validItems.map(item => ({
            id: Number(item.id),
            category: categories.get(Number(item.id)),
            name: String(item.name || 'Producto'),
            price: Number(item.price),
            image: String(item.image || ''),
            quantity: Math.max(1, Math.floor(Number(item.quantity))),
            size: String(item.size || 'Estándar'),
            color: variants.colorName(categories.get(Number(item.id)), item.color)
        }));
    }

    function setItems(items) {
        if (!Array.isArray(items)) {
            throw new TypeError('Los productos del carrito deben estar en una lista.');
        }

        window.localStorage.setItem(storageKey, JSON.stringify(items));
        window.dispatchEvent(new CustomEvent('crazyfamily:cart-updated'));
    }

    function addItem(product, size, color, quantity = 1) {
        if (
            !product ||
            product.id === undefined ||
            product.id === null ||
            product.id === '' ||
            product.price === null ||
            product.price === '' ||
            !Number.isFinite(Number(product.id)) ||
            !Number.isFinite(Number(product.price))
        ) {
            throw new TypeError('No se puede agregar un producto inválido al carrito.');
        }

        const selectedSize = String(size || product.sizes?.[0] || 'Estándar');
        const onlyColor = variants.onlyColor(product);
        const selectedColor = variants.colorName(product.category, color) || onlyColor;
        const units = Math.max(1, Math.floor(Number(quantity) || 1));
        const items = getItems();
        const existingItem = items.find(item => item.id === Number(product.id)
            && item.size === selectedSize && (item.color || onlyColor) === selectedColor);

        if (existingItem) {
            existingItem.quantity += units;
            existingItem.color = selectedColor;
        } else {
            items.push({
                id: Number(product.id),
                category: product.category,
                name: String(product.name || 'Producto'),
                price: Number(product.price),
                image: String(product.image || ''),
                quantity: units,
                size: selectedSize,
                color: selectedColor
            });
        }

        setItems(items);
        return items;
    }

    window.CrazyFamilyCart = Object.freeze({ getItems, setItems, addItem });
})();
