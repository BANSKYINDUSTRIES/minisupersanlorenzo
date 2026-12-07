/* MINISUPER SAN LORENZO: CATALOGO, CATEGORIAS Y CARRITO */
const NUMERO_WHATSAPP = "50688122814";

/* Categorías e iconos SVG de Lucide */
var categorias = [
    {nombre:"Electrónica",icono:"monitor"},
    {nombre:"Abarrotes",icono:"shopping-basket"},
    {nombre:"Artículos para el hogar",icono:"armchair"},
    {nombre:"Limpieza",icono:"spray-can"},
    {nombre:"Lácteos y Huevos",icono:"milk"},
    {nombre:"Deportes",icono:"dumbbell"},
    {nombre:"Higiene y Belleza",icono:"droplets"},
    {nombre:"Jugos y Bebidas",icono:"glass-water"},
    {nombre:"Frutas y Verduras",icono:"apple"},
    {nombre:"Carnes, Embutidos y Mariscos",icono:"beef"},
    {nombre:"Cervezas, Vinos y Licores",icono:"wine"},
    {nombre:"Bebés y Niños",icono:"baby"},
    {nombre:"Panadería y Tortillería",icono:"sandwich"}
];

/* Productos de demostración. Agrega aquí el inventario real. */
var productos = [
    {id:1,nombre:"Arroz Tío Pelón 2K",precio:2500,categoria:"Abarrotes",imagen:"img/productos/producto1.jpg",descripcion:"Arroz para el consumo del hogar.",destacado:true},
    {id:2,nombre:"Azúcar",precio:3500,categoria:"Abarrotes",imagen:"img/productos/producto2.jpg",descripcion:"Azúcar para tus bebidas y recetas.",destacado:true},
    {id:3,nombre:"Frijoles Tío Pelón 1K",precio:1500,categoria:"Abarrotes",imagen:"img/productos/producto3.jpg",descripcion:"Frijoles para acompañar tus comidas.",destacado:true}
];

/* Recuperar el carrito temporal de esta pestaña */
var carrito = [];
try { carrito = JSON.parse(sessionStorage.getItem("carrito")) || []; }
catch (error) { carrito = []; }

function formatoPrecio(precio) {
    return Number(precio).toLocaleString("es-CR");
}

function guardarCarrito() {
    sessionStorage.setItem("carrito", JSON.stringify(carrito));
}

function actualizarIconos() {
    if (window.lucide) window.lucide.createIcons();
}

function actualizarContador() {
    var cantidad = carrito.reduce(function(total, item) {
        return total + item.cantidad;
    }, 0);
    document.querySelectorAll(".contador-carrito").forEach(function(elemento) {
        elemento.textContent = cantidad;
    });
}

/* Carrusel de categorías: cada categoría abre su filtro del catálogo */
function crearCarruselCategorias() {
    var carrusel = document.getElementById("carruselCategorias");
    if (!carrusel) return;

    carrusel.innerHTML = "";
    categorias.forEach(function(categoria) {
        var enlace = document.createElement("a");
        enlace.className = "categoria-item";
        enlace.href = "productos.html?categoria=" + encodeURIComponent(categoria.nombre);
        enlace.innerHTML = `
            <div class="categoria-circulo"><i data-lucide="${categoria.icono}"></i></div>
            <span class="categoria-nombre">${categoria.nombre}</span>`;
        carrusel.appendChild(enlace);
    });
    actualizarIconos();
}

function configurarFlechasCategorias() {
    var carrusel = document.getElementById("carruselCategorias");
    var anterior = document.getElementById("anteriorCategorias");
    var siguiente = document.getElementById("siguienteCategorias");
    if (!carrusel) return;

    if (anterior) anterior.addEventListener("click", function() {
        carrusel.scrollBy({left:-450,behavior:"smooth"});
    });
    if (siguiente) siguiente.addEventListener("click", function() {
        carrusel.scrollBy({left:450,behavior:"smooth"});
    });
}

/* Tarjeta individual de producto */
function crearTarjetaProducto(producto) {
    var tarjeta = document.createElement("article");
    tarjeta.className = "productos-card";
    tarjeta.innerHTML = `
        <div class="imagen-producto">
            <img src="${producto.imagen}" alt="${producto.nombre}">
        </div>
        <div class="informacion-producto">
            <h3>${producto.nombre}</h3>
            <p class="descripcion-producto">${producto.descripcion}</p>
            <p class="precio">₡${formatoPrecio(producto.precio)}</p>
            <button type="button" class="boton-agregar">
                <i data-lucide="shopping-cart"></i> Agregar al carrito
            </button>
        </div>`;

    var imagen = tarjeta.querySelector("img");
    imagen.addEventListener("error", function() {
        imagen.parentElement.innerHTML =
            '<div class="imagen-sin-foto"><i data-lucide="image"></i><span>Imagen pendiente</span></div>';
        actualizarIconos();
    });

    tarjeta.querySelector(".boton-agregar").addEventListener("click", function() {
        agregarCarrito(producto.id);
    });
    return tarjeta;
}

function mostrarProductos(lista, contenedor) {
    if (!contenedor) return;
    contenedor.innerHTML = "";

    if (lista.length === 0) {
        contenedor.innerHTML = '<p class="mensaje-vacio">No hay productos disponibles en esta categoría por el momento.</p>';
        return;
    }

    lista.forEach(function(producto) {
        contenedor.appendChild(crearTarjetaProducto(producto));
    });
    actualizarIconos();
}

/* Productos destacados de la página de inicio */
function mostrarDestacados() {
    var contenedor = document.getElementById("productosDestacados");
    if (!contenedor) return;
    mostrarProductos(productos.filter(function(p) { return p.destacado; }), contenedor);
}

function configurarCarruselProductos() {
    var carrusel = document.getElementById("productosDestacados");
    var anterior = document.getElementById("anteriorProductos");
    var siguiente = document.getElementById("siguienteProductos");
    if (!carrusel) return;

    if (anterior) anterior.addEventListener("click", function() {
        carrusel.scrollBy({left:-300,behavior:"smooth"});
    });
    if (siguiente) siguiente.addEventListener("click", function() {
        carrusel.scrollBy({left:300,behavior:"smooth"});
    });
}

/* Buscador y filtro de categoría de productos.html */
function configurarCatalogo() {
    var contenedor = document.getElementById("catalogoProductos");
    if (!contenedor) return;

    var buscador = document.getElementById("buscador");
    var titulo = document.getElementById("tituloCatalogo");
    var parametros = new URLSearchParams(window.location.search);
    var categoria = parametros.get("categoria");

    if (!categorias.some(function(item) { return item.nombre === categoria; })) {
        categoria = null;
    }

    titulo.textContent = categoria || "Todos los productos";

    function filtrar() {
        var texto = buscador.value.trim().toLowerCase();
        var resultado = productos.filter(function(producto) {
            var coincideCategoria = !categoria || producto.categoria === categoria;
            var coincideTexto = producto.nombre.toLowerCase().includes(texto) ||
                producto.descripcion.toLowerCase().includes(texto);
            return coincideCategoria && coincideTexto;
        });
        mostrarProductos(resultado, contenedor);
    }

    buscador.addEventListener("input", filtrar);
    filtrar();
}

/* Agregar producto al carrito */
function agregarCarrito(id) {
    var producto = productos.find(function(item) { return item.id === id; });
    if (!producto) return;

    var existente = carrito.find(function(item) { return item.id === id; });
    if (existente) existente.cantidad++;
    else carrito.push({id:producto.id,nombre:producto.nombre,precio:producto.precio,cantidad:1});

    guardarCarrito();
    actualizarContador();
    alert("Producto agregado al carrito.");
}

/* Dibujar el carrito y calcular el total */
function mostrarCarrito() {
    var lista = document.getElementById("listaCarrito");
    if (!lista) return;

    lista.innerHTML = "";
    var totalCompra = 0;

    if (carrito.length === 0) {
        lista.innerHTML = `<div class="mensaje-vacio">
            <p>Tu carrito está vacío.</p>
            <a href="productos.html" class="boton boton-principal">Ver productos</a>
        </div>`;
    }

    carrito.forEach(function(producto) {
        var subtotal = producto.precio * producto.cantidad;
        totalCompra += subtotal;

        var elemento = document.createElement("article");
        elemento.className = "producto-carrito";
        elemento.innerHTML = `
            <div class="datos-producto-carrito">
                <h3>${producto.nombre}</h3>
                <p>Precio unitario: ₡${formatoPrecio(producto.precio)}</p>
            </div>
            <div class="subtotal-producto">₡${formatoPrecio(subtotal)}</div>
            <div class="controles-cantidad">
                <button type="button" class="restar" aria-label="Disminuir">−</button>
                <span>${producto.cantidad}</span>
                <button type="button" class="sumar" aria-label="Aumentar">+</button>
                <button type="button" class="boton-quitar">Eliminar</button>
            </div>`;

        elemento.querySelector(".restar").addEventListener("click", function() {
            cambiarCantidad(producto.id,-1);
        });
        elemento.querySelector(".sumar").addEventListener("click", function() {
            cambiarCantidad(producto.id,1);
        });
        elemento.querySelector(".boton-quitar").addEventListener("click", function() {
            eliminarProducto(producto.id);
        });
        lista.appendChild(elemento);
    });

    var total = document.getElementById("totalCarrito");
    if (total) total.textContent = formatoPrecio(totalCompra);
    actualizarIconos();
}

function cambiarCantidad(id, cambio) {
    var producto = carrito.find(function(item) { return item.id === id; });
    if (!producto) return;
    producto.cantidad += cambio;
    if (producto.cantidad <= 0) {
        eliminarProducto(id);
        return;
    }
    guardarCarrito();
    mostrarCarrito();
    actualizarContador();
}

function eliminarProducto(id) {
    carrito = carrito.filter(function(item) { return item.id !== id; });
    guardarCarrito();
    mostrarCarrito();
    actualizarContador();
}

/* Vaciar el carrito con confirmación */
function configurarBotonVaciar() {
    var boton = document.getElementById("vaciarCarrito");
    if (!boton) return;

    boton.addEventListener("click", function() {
        if (carrito.length === 0) {
            alert("El carrito ya está vacío.");
            return;
        }
        if (!confirm("¿Deseas eliminar todos los productos del carrito?")) return;
        carrito = [];
        guardarCarrito();
        mostrarCarrito();
        actualizarContador();
    });
}

/* Preparar el pedido y abrir WhatsApp */
function configurarBotonWhatsApp() {
    var boton = document.getElementById("enviarPedido");
    if (!boton) return;

    boton.addEventListener("click", function() {
        if (carrito.length === 0) {
            alert("Primero debes agregar productos al carrito.");
            return;
        }
        if (!/^506\d{8}$/.test(NUMERO_WHATSAPP)) {
            alert("Configura el número de WhatsApp en js/app.js.");
            return;
        }

        var mensaje = "Hola, deseo realizar el siguiente pedido:\n\n";
        var total = 0;

        carrito.forEach(function(producto) {
            var subtotal = producto.precio * producto.cantidad;
            total += subtotal;
            mensaje += producto.nombre + " x " + producto.cantidad +
                " = ₡" + formatoPrecio(subtotal) + "\n";
        });

        mensaje += "\nTOTAL DEL PEDIDO: ₡" + formatoPrecio(total);
        mensaje += "\n\nQuedo pendiente. Muchas gracias.";

        var url = "https://wa.me/" + NUMERO_WHATSAPP +
            "?text=" + encodeURIComponent(mensaje);
        window.open(url,"_blank");
    });
}

/* Menú desplegable para celular */
function configurarMenuMovil() {
    var boton = document.getElementById("botonMenuMovil");
    var menu = document.getElementById("menuPrincipal");
    if (!boton || !menu) return;

    boton.addEventListener("click", function() {
        var abierto = menu.classList.toggle("abierto");
        boton.setAttribute("aria-expanded", abierto ? "true" : "false");
    });
}

/* INICIAR LAS FUNCIONES */
document.addEventListener("DOMContentLoaded", function() {
    crearCarruselCategorias();
    configurarFlechasCategorias();
    mostrarDestacados();
    configurarCarruselProductos();
    configurarCatalogo();
    mostrarCarrito();
    configurarBotonVaciar();
    configurarBotonWhatsApp();
    actualizarContador();
    configurarMenuMovil();
    actualizarIconos();
});