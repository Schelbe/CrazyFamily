# CrazyFamily v1 — Rediseño web

## Objetivo del proyecto

Rediseñar el sitio web de CrazyFamily Ventas para modernizar su interfaz, mejorar la organización de sus productos y categorías, y optimizar la experiencia de navegación y compra en distintos dispositivos, conservando la identidad visual de la marca.

## Área de trabajo

El proyecto es desarrollado por el equipo del área de **WooCommerce**, como parte de la propuesta de actualización del comercio electrónico CrazyFamily.

## Tecnologías utilizadas

| Tecnología | Uso en el proyecto |
| --- | --- |
| HTML5 | Estructura y contenido de las páginas. |
| CSS3 | Diseño visual, estilos y adaptación responsive. |
| JavaScript | Interactividad y simulación de funcionalidades. |
| Tailwind CSS (CDN) | Utilidades de diseño y estilos. |
| Lucide | Iconografía. |
| Google Fonts | Tipografías. |
| PDF.js y PageFlip | Visor de catálogos digitales. |
| Node.js | Script auxiliar para recursos gráficos. |

## Estructura del proyecto

```text
CrazyFamily_v1/
├── html/                     # Páginas del sitio
│   ├── index.html            # Página principal y checkout
│   ├── producto.html         # Ficha de producto
│   ├── catalogo.html         # Biblioteca de catálogos
│   ├── visor-catalogo.html   # Visor de catálogos
│   ├── formulario-contacto.html
│   └── ...                   # Departamentos y otras páginas
├── js/                       # Lógica e interactividad
│   ├── navegacion.js
│   ├── products_data.js
│   ├── departamento.js
│   ├── quick_view.js
│   ├── producto.js
│   ├── carrito.js
│   └── download_and_extract.js
├── images/                   # Imágenes y recursos gráficos
├── videos/                   # Recursos audiovisuales
├── styles.css                # Estilos generales
└── README.md                 # Documentación del proyecto
```

## Metodología de trabajo

Actualmente, el equipo trabaja de forma colaborativa mediante **SplaySpace**, una extensión de Visual Studio Code que facilita el trabajo compartido en el proyecto.

Además, se guardan diariamente las nuevas versiones del proyecto en **GitHub**, permitiendo mantener un historial de cambios, respaldar los avances y recuperar versiones anteriores cuando sea necesario.

## Estado actual

El proyecto se encuentra en desarrollo y corresponde únicamente a una **maqueta frontend interactiva**. No cuenta con una base de datos ni conexión a un backend. Los datos, el inventario y las funciones de compra son simulados, por lo que no se realizan pedidos ni pagos reales.
