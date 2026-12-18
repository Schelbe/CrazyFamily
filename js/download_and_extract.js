const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const imgDir = path.join(__dirname, '..', 'images');
if (!fs.existsSync(imgDir)) {
    fs.mkdirSync(imgDir, { recursive: true });
}

function fetchUrl(url) {
    return new Promise((resolve, reject) => {
        const client = url.startsWith('https') ? https : http;
        client.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, res => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                return resolve(fetchUrl(res.headers.location));
            }
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve(data));
        }).on('error', reject);
    });
}

function downloadImage(url, filename) {
    return new Promise((resolve, reject) => {
        const dest = path.join(imgDir, filename);
        if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
            console.log(`Already exists: ${filename}`);
            return resolve(dest);
        }
        const file = fs.createWriteStream(dest);
        const client = url.startsWith('https') ? https : http;
        client.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                file.close();
                return resolve(downloadImage(res.headers.location, filename));
            }
            res.pipe(file);
            file.on('finish', () => {
                file.close();
                console.log(`Downloaded: ${filename} (${fs.statSync(dest).size} bytes)`);
                resolve(dest);
            });
        }).on('error', err => {
            fs.unlink(dest, () => {});
            console.error(`Error downloading ${url}:`, err.message);
            resolve(null);
        });
    });
}

async function run() {
    console.log("1. Downloading Brand Logos & Banners...");
    const coreImages = [
        { url: 'https://crazyfamily.cl/wp-content/uploads/2025/07/cropped-Creazy-logo-bordes-scaled-1-1024x586.webp', file: 'logo.webp' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2025/01/Creazy-logo-bordes-600x600.png', file: 'logo-transparent.png' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/logo-webpay-1024x305-1.webp', file: 'payment-webpay.webp' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/Banner-Deportes-1.png', file: 'banner-deportes.png' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/fondoba.png', file: 'banner-alpargatas.png' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/Banner-Aseo-1.png', file: 'banner-aseo.png' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/ripholia-banner.png', file: 'banner-ripholia.png' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/Frame-719.jpg', file: 'frame-719.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/Frame-720.jpg', file: 'frame-720.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/Frame-714.jpg', file: 'frame-714.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/lady-genny-1.webp', file: 'prov-ladygenny.webp' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/Logo-Alpargatas.webp', file: 'prov-alpargatas.webp' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/Albalux_Logo_500.webp', file: 'prov-albalux.webp' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/logo-header-2020-07-03-17-37-21-logo-mon-amour-alta-scaled-1-1024x349-1.webp', file: 'prov-monamour.webp' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/riph-1024x543-1.webp', file: 'prov-ripholia.webp' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/logo.webp', file: 'prov-sportcom.webp' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/Group-44.png', file: 'cat-mujer.png' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/Group-45.png', file: 'cat-hombre.png' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/Group-47.png', file: 'cat-infantil.png' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/Group-49.png', file: 'cat-hogar.png' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/Group-50.png', file: 'cat-mascotas.png' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/Group-51.png', file: 'cat-aseo.png' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/10/Group-52.png', file: 'cat-deportes.png' },
    ];

    for (const item of coreImages) {
        await downloadImage(item.url, item.file);
    }

    console.log("\n2. Downloading Products (Alpargatas, Batas, Ripholia)...");
    const products = [
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/105-CRUETN-2.jpg', file: 'alpargata-105.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/100-jac-1.jpg', file: 'alpargata-100-jac.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/100-azetn.jpg', file: 'alpargata-100-azetn.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/90-BUR-1.webp', file: 'alpargata-90-bur.webp' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/80-cor.webp', file: 'alpargata-80-cor.webp' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/75-NEGPRI.webp', file: 'alpargata-75-neg.webp' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/B-303-01.jpg', file: 'bata-303.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/B-303-PRI-B.jpg', file: 'bata-303-pri-b.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/B-303-PRI-C.jpg', file: 'bata-303-pri-c.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/B-303-PRI-D.jpg', file: 'bata-303-pri-d.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/B-327-CORAL.webp', file: 'bata-327.webp' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/B-325-GRIS.webp', file: 'bata-325.webp' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/B-323-CELESTE.webp', file: 'bata-323.webp' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/B-295-JEANS.webp', file: 'bata-295.webp' },
        // Aseo & Limpieza (Albalux / CrazyFamily)
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/145-304-510-DES-5L.jpeg', file: 'aseo-desinfectante-5l.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/145-301-486-AGU-5L.jpeg', file: 'aseo-agua-5l.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/145-322-485-ABR-1L.jpeg', file: 'aseo-abrillantador-1l.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/145-322-619-LIM-5L.jpeg', file: 'aseo-limpiador-5l.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/145-319-489-BAL-5L.jpeg', file: 'aseo-balde-5l.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/145-322-493-CER-1L.jpeg', file: 'aseo-cera-1l.jpg' },
        { url: 'https://crazyfamily.cl/wp-content/uploads/2026/07/145-307-487-ALG-5L.jpeg', file: 'aseo-alguicida-5l.jpg' },
    ];

    for (const item of products) {
        await downloadImage(item.url, item.file);
    }

    console.log("\nDone! All images saved to ../images/ directory.");
}

run();
