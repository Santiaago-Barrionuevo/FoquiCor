// gestionar-inventario.js
// Módulo para gestionar inventario en tiempo real (JS puro, sin librerías)

const productos = [];
const movimientos = [];
let lowStockCallbacks = [];

function crearProducto({id, nombre, stock = 0, minimo = 1}){
  if (productos.find(p => p.id === id)) throw new Error('Producto ya existe');
  const prod = {id, nombre, stock, minimo};
  productos.push(prod);
  movimientos.push({tipo: 'creacion', id, nombre, cantidad: stock, fecha: new Date(), nota: ''});
  _chequearAlerta(prod);
  return prod;
}

function vender(id, cantidad = 1, nota = ''){
  const p = _buscar(id);
  if (cantidad <= 0) throw new Error('Cantidad inválida');
  if (p.stock < cantidad) throw new Error('Stock insuficiente');
  p.stock -= cantidad;
  movimientos.push({tipo: 'salida', id, nombre: p.nombre, cantidad: cantidad, fecha: new Date(), nota});
  _chequearAlerta(p);
  return p.stock;
}

function ingresar(id, cantidad = 1, nota = ''){
  const p = _buscar(id);
  if (cantidad <= 0) throw new Error('Cantidad inválida');
  p.stock += cantidad;
  movimientos.push({tipo: 'entrada', id, nombre: p.nombre, cantidad, fecha: new Date(), nota});
  _chequearAlerta(p);
  return p.stock;
}

function ajustar(id, cantidad = 0, tipo = 'ajuste', nota = ''){
  // cantidad puede ser negativo (pérdida) o positivo (devolución/ajuste)
  const p = _buscar(id);
  if (cantidad === 0) return p.stock;
  p.stock += cantidad;
  movimientos.push({tipo, id, nombre: p.nombre, cantidad, fecha: new Date(), nota});
  _chequearAlerta(p);
  return p.stock;
}

function listarProductos(){
  // devolver copia para evitar mutaciones externas
  return productos.map(p => ({...p}));
}

function obtenerStock(id){
  const p = _buscar(id);
  return p.stock;
}

function obtenerHistorial({id = null, tipo = null, desde = null, hasta = null} = {}){
  return movimientos.filter(m => {
    if (id && m.id !== id) return false;
    if (tipo && m.tipo !== tipo) return false;
    if (desde && m.fecha < new Date(desde)) return false;
    if (hasta && m.fecha > new Date(hasta)) return false;
    return true;
  }).map(m => ({...m}));
}

function onLowStock(callback){
  if (typeof callback !== 'function') throw new Error('callback debe ser una función');
  lowStockCallbacks.push(callback);
}

function configurarMinimo(id, minimo){
  const p = _buscar(id);
  p.minimo = minimo;
  _chequearAlerta(p);
}

// Internas
function _buscar(id){
  const p = productos.find(x => x.id === id);
  if (!p) throw new Error('Producto no encontrado: ' + id);
  return p;
}

function _chequearAlerta(producto){
  if (producto.stock <= producto.minimo){
    lowStockCallbacks.forEach(cb => {
      try{ cb({...producto}); }catch(e){ /* ignorar errores de callbacks */ }
    });
  }
}

module.exports = {
  crearProducto,
  vender,
  ingresar,
  ajustar,
  listarProductos,
  obtenerStock,
  obtenerHistorial,
  onLowStock,
  configurarMinimo
};
