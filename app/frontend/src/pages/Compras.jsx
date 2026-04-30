import { useEffect, useState } from 'react';
import { fetchAPI } from '../api/api';

const crearItemVacio = () => ({
  proveedor: '',
  productoTexto: '',
  id_producto: '',
  cantidad: 1
});

export default function Compras() {
  const [productos, setProductos] = useState([]);
  const [items, setItems] = useState([crearItemVacio()]);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      const data = await fetchAPI('/api/productos');
      setProductos(data);
    } catch (error) {
      setMensaje(error.message);
    }
  };

  const proveedores = [...new Set(productos.map((p) => p.proveedor))];

  const obtenerProducto = (id) => productos.find((p) => p.id === Number(id));

  const buscarProductoPorTexto = (texto) => {
    return productos.find(
      (p) => `${p.nombre} - Q${p.precio_compra}` === texto
    );
  };

  const actualizarItem = (index, campo, valor) => {
    const copia = [...items];

    if (campo === 'proveedor') {
      copia[index] = {
        ...copia[index],
        proveedor: valor,
        productoTexto: '',
        id_producto: ''
      };
    }

    if (campo === 'productoTexto') {
      const producto = buscarProductoPorTexto(valor);

      copia[index] = {
        ...copia[index],
        productoTexto: valor,
        id_producto: producto?.id || '',
        proveedor: producto?.proveedor || copia[index].proveedor
      };
    }

    if (campo === 'cantidad') {
      copia[index] = {
        ...copia[index],
        cantidad: valor
      };
    }

    setItems(copia);
  };

  const agregarItem = () => {
    setItems([...items, crearItemVacio()]);
  };

  const eliminarItem = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const calcularSubtotal = (item) => {
    const producto = obtenerProducto(item.id_producto);
    if (!producto) return 0;
    return Number(producto.precio_compra) * Number(item.cantidad || 0);
  };

  const total = items.reduce((acc, item) => acc + calcularSubtotal(item), 0);

  const registrarCompra = async () => {
    try {
      const productosCompra = items
        .filter((item) => item.id_producto && Number(item.cantidad) > 0)
        .map((item) => ({
          id_producto: Number(item.id_producto),
          cantidad: Number(item.cantidad)
        }));

      if (productosCompra.length === 0) {
        setMensaje('Debes seleccionar al menos un producto.');
        return;
      }

      const primerProducto = obtenerProducto(productosCompra[0].id_producto);
      const idProveedor = primerProducto?.id_proveedor;

      if (!idProveedor) {
        setMensaje('No se pudo identificar el proveedor de la compra.');
        return;
      }

      const proveedoresDistintos = productosCompra.some((item) => {
        const producto = obtenerProducto(item.id_producto);
        return Number(producto.id_proveedor) !== Number(idProveedor);
      });

      if (proveedoresDistintos) {
        setMensaje('Todos los productos de una compra deben ser del mismo proveedor.');
        return;
      }

      await fetchAPI('/api/compras', {
        method: 'POST',
        body: JSON.stringify({
          id_proveedor: Number(idProveedor),
          productos: productosCompra
        })
      });

      setMensaje('Compra registrada correctamente.');
      setItems([crearItemVacio()]);
      cargarProductos();
    } catch (error) {
      setMensaje(error.message);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Compras</h1>
        <p>Selecciona productos, cantidades y registra la compra.</p>
      </div>

      <div className="sales-container">
        {items.map((item, index) => {
          const productosFiltrados = item.proveedor
            ? productos.filter((p) => p.proveedor === item.proveedor)
            : productos;

          const productoSeleccionado = obtenerProducto(item.id_producto);
          const subtotal = calcularSubtotal(item);

          return (
            <div className="sale-card" key={index}>
              <div className="sale-card-header">
                <h3>Producto {index + 1}</h3>

                {items.length > 1 && (
                  <button
                    className="danger-button"
                    onClick={() => eliminarItem(index)}
                  >
                    Eliminar
                  </button>
                )}
              </div>

              <div className="sale-grid">
                <div className="form-group">
                  <label>Proveedor</label>
                  <input
                    list={`proveedores-${index}`}
                    placeholder="Buscar proveedor..."
                    value={item.proveedor}
                    onChange={(e) =>
                      actualizarItem(index, 'proveedor', e.target.value)
                    }
                  />
                  <datalist id={`proveedores-${index}`}>
                    {proveedores.map((proveedor) => (
                      <option key={proveedor} value={proveedor} />
                    ))}
                  </datalist>
                </div>

                <div className="form-group product-field">
                  <label>Producto</label>
                  <input
                    list={`productos-compra-${index}`}
                    placeholder="Buscar producto..."
                    value={item.productoTexto}
                    onChange={(e) =>
                      actualizarItem(index, 'productoTexto', e.target.value)
                    }
                  />
                  <datalist id={`productos-compra-${index}`}>
                    {productosFiltrados.map((producto) => (
                      <option
                        key={producto.id}
                        value={`${producto.nombre} - Q${producto.precio_compra}`}
                      />
                    ))}
                  </datalist>
                </div>

                <div className="form-group">
                  <label>Cantidad</label>
                  <input
                    type="number"
                    min="1"
                    value={item.cantidad}
                    onChange={(e) =>
                      actualizarItem(index, 'cantidad', e.target.value)
                    }
                  />
                </div>

                <div className="subtotal-box">
                  <span>Subtotal</span>
                  <strong>Q{subtotal.toFixed(2)}</strong>
                </div>
              </div>

              {productoSeleccionado && (
                <p className="stock-info">
                  Proveedor: {productoSeleccionado.proveedor} · Stock actual: {productoSeleccionado.stock}
                </p>
              )}
            </div>
          );
        })}

        <button className="add-card-button" onClick={agregarItem}>
          +
        </button>

        <div className="total-card">
          <div>
            <span>Total de la compra</span>
            <h2>Q{total.toFixed(2)}</h2>
          </div>

          <button className="primary-button" onClick={registrarCompra}>
            Registrar compra
          </button>
        </div>

        {mensaje && <p className="message">{mensaje}</p>}
      </div>
    </div>
  );
}