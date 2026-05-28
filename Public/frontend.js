// Elementos de la pantalla (DOM)
const webConsole = document.getElementById('web-console');
const selectProductos = document.getElementById('venta-producto-id');
const resSubtotal = document.getElementById('res-subtotal');
const resImpuesto = document.getElementById('res-impuesto');
const resTotal = document.getElementById('res-total');

const API = 'http://localhost:3000';

// Función auxiliar para escribir en nuestra consola web
function logWeb(mensaje) {
  webConsole.innerHTML += `<br>>> ${mensaje}`;
  webConsole.scrollTop = webConsole.scrollHeight;
}

// Funciones de cálculo matemático
function calcularSubtotal(totalVenta) { return totalVenta; }
function calcularImpuesto(subtotal) { return Number((subtotal * 0.21).toFixed(2)); }
function calcularTotal(subtotal, impuesto) { return Number((subtotal + impuesto).toFixed(2)); }

// === CARGAR PRODUCTOS AL INICIAR ===
async function cargarProductos() {
  try {
    const res = await fetch(`${API}/productos`);
    const productos = await res.json();
    selectProductos.innerHTML = '<option value="">-- Elige un producto --</option>';
    productos.forEach(p => {
      const opcion = document.createElement('option');
      opcion.value = p.id;
      opcion.textContent = `${p.nombre} ($${p.precio})`;
      selectProductos.appendChild(opcion);
    });
    logWeb(`✅ ${productos.length} productos cargados desde la base de datos.`);
  } catch (err) {
    logWeb(`❌ Error al cargar productos: ${err.message}`);
  }
}

// === REGISTRAR PRODUCTO ===
async function registrarProducto(id, nombre, precio, stock) {
  if (!id || !nombre) throw new Error("El ID y el nombre son obligatorios.");

  const res = await fetch(`${API}/productos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, nombre, precio, stock })
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al registrar producto');

  logWeb(`[INVENTARIO]: Éxito. Producto '${nombre}' registrado.`);

  const opcion = document.createElement('option');
  opcion.value = id;
  opcion.textContent = `${nombre} ($${precio})`;
  selectProductos.appendChild(opcion);
}

// === REALIZAR VENTA ===
async function realizarVenta(idProducto, cantidad) {
  cantidad = parseInt(cantidad);
  if (isNaN(cantidad) || cantidad <= 0) throw new Error("La cantidad debe ser mayor a cero.");
  if (!idProducto) throw new Error("Seleccioná un producto.");

  // Verificar stock
  const resProducto = await fetch(`${API}/productos`);
  const productos = await resProducto.json();
  const producto = productos.find(p => p.id === idProducto);

  if (!producto) throw new Error("El producto no existe.");
  if (producto.stock < cantidad) throw new Error(`Stock insuficiente. Disponibles: ${producto.stock}`);

  const total = producto.precio * cantidad;

  const res = await fetch(`${API}/ventas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ producto_id: idProducto, cantidad, total })
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al procesar venta');

  logWeb(`💰 [VENTA]: ${producto.nombre} x${cantidad} procesado con éxito.`);
  return { total, productoNombre: producto.nombre };
}

// === EVENTOS DE FORMULARIOS ===

// Guardar Producto
document.getElementById('form-producto').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('prod-id').value;
  const nombre = document.getElementById('prod-nombre').value;
  const precio = document.getElementById('prod-precio').value;
  const stock = document.getElementById('prod-stock').value;

  try {
    await registrarProducto(id, nombre, precio, stock);
    document.getElementById('form-producto').reset();
  } catch (err) {
    logWeb(`❌ Error: ${err.message}`);
  }
});

// Procesar Venta
document.getElementById('form-venta').addEventListener('submit', async (e) => {
  e.preventDefault();
  const idProducto = selectProductos.value;
  const cantidad = document.getElementById('venta-cantidad').value;

  try {
    const ticket = await realizarVenta(idProducto, cantidad);

    const subtotalActual = parseFloat(resSubtotal.textContent) + ticket.total;
    const impuestoActual = calcularImpuesto(subtotalActual);
    const totalActual = calcularTotal(subtotalActual, impuestoActual);

    resSubtotal.textContent = subtotalActual.toFixed(2);
    resImpuesto.textContent = impuestoActual.toFixed(2);
    resTotal.textContent = totalActual.toFixed(2);

    document.getElementById('form-venta').reset();
  } catch (err) {
    logWeb(`❌ Error de Venta: ${err.message}`);
  }
});

// Generar Reporte
document.getElementById('btn-reporte').addEventListener('click', async () => {
  try {
    const resVentas = await fetch(`${API}/ventas`);
    const ventas = await resVentas.json();
    const resProductos = await fetch(`${API}/productos`);
    const productos = await resProductos.json();

    logWeb("📊 --- REPORTE GENERADO ---");
    logWeb(`Total ventas: ${ventas.length}`);
    logWeb(`Total productos: ${productos.length}`);
    console.log("=== VENTAS ===");
    console.table(ventas);
    console.log("=== PRODUCTOS ===");
    console.table(productos);
  } catch (err) {
    logWeb(`❌ Error al generar reporte: ${err.message}`);
  }
});

// === MODO NOCHE ===
function toggleTema() {
  document.body.classList.toggle('light-mode');
  const btn = document.querySelector('.theme-toggle');
  const esModoClaro = document.body.classList.contains('light-mode');
  btn.textContent = esModoClaro ? '🌙 Modo oscuro' : '☀️ Modo claro';
  localStorage.setItem('tema', esModoClaro ? 'light' : 'dark');
}

window.addEventListener('DOMContentLoaded', () => {
  const temaGuardado = localStorage.getItem('tema');
  if (temaGuardado === 'light') {
    document.body.classList.add('light-mode');
    document.querySelector('.theme-toggle').textContent = '🌙 Modo oscuro';
  }
  cargarProductos();
});