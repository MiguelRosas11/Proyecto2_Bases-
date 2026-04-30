import { useEffect, useState } from 'react';
import { fetchAPI } from '../api/api';

const crearItemVacio = () => ({
  categoria: '',
  productoTexto: '',
  id_producto: '',
  cantidad: 1
});

export default function Ventas() {
  const [productos, setProductos] = useState([]);
  const [items, setItems] = useState([crearItemVacio()]);
  const [mensaje, setMensaje] = useState('');
  const [nit, setNit] = useState('');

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

  const categorias = [...new Set(productos.map((p) => p.categoria))];

  const obtenerProducto = (id) => productos.find((p) => p.id === Number(id));

  const buscarProductoPorTexto = (texto) => {
    return productos.find(
      (p) => `${p.nombre} - Q${p.precio_venta}` === texto
    );
  };

  const actualizarItem = (index, campo, valor) => {
    const copia = [...items];

    if (campo === 'categoria') {
      copia[index] = {
        ...copia[index],
        categoria: valor,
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
        categoria: producto?.categoria || copia[index].categoria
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
    return Number(producto.precio_venta) * Number(item.cantidad || 0);
  };

  const total = items.reduce((acc, item) => acc + calcularSubtotal(item), 0);

  const registrarVenta = async () => {
    try {
      const nitLimpio = nit.trim();

      if (nitLimpio !== '' && nitLimpio.length < 6) {
        setMensaje('El NIT debe tener al menos 6 caracteres.');
        return;
      }

      const productosVenta = items
        .filter((item) => item.id_producto && Number(item.cantidad) > 0)
        .map((item) => ({
          id_producto: Number(item.id_producto),
          cantidad: Number(item.cantidad)
        }));

      if (productosVenta.length === 0) {
        setMensaje('Debes seleccionar al menos un producto.');
        return;
      }

      await fetchAPI('/api/ventas', {
        method: 'POST',
        body: JSON.stringify({
          nit: nitLimpio,
          productos: productosVenta
        })
      });

      setMensaje('Venta registrada correctamente.');
      setItems([crearItemVacio()]);
      setNit('');
      cargarProductos();
    } catch (error) {
      setMensaje(error.message);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Ventas</h1>
        <p>Selecciona productos, cantidades y registra la venta.</p>
      </div>

      <div className="sales-container">
        {items.map((item, index) => {
          const productosFiltrados = item.categoria
            ? productos.filter((p) => p.categoria === item.categoria)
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
                  <label>Categoría</label>
                  <input
                    list={`categorias-${index}`}
                    placeholder="Buscar categoría..."
                    value={item.categoria}
                    onChange={(e) =>
                      actualizarItem(index, 'categoria', e.target.value)
                    }
                  />
                  <datalist id={`categorias-${index}`}>
                    {categorias.map((categoria) => (
                      <option key={categoria} value={categoria} />
                    ))}
                  </datalist>
                </div>

                <div className="form-group product-field">
                  <label>Producto</label>
                  <input
                    list={`productos-${index}`}
                    placeholder="Buscar producto..."
                    value={item.productoTexto}
                    onChange={(e) =>
                      actualizarItem(index, 'productoTexto', e.target.value)
                    }
                  />
                  <datalist id={`productos-${index}`}>
                    {productosFiltrados.map((producto) => (
                      <option
                        key={producto.id}
                        value={`${producto.nombre} - Q${producto.precio_venta}`}
                      />
                    ))}
                  </datalist>
                </div>

                <div className="form-group">
                  <label>Cantidad</label>
                  <input
                    type="number"
                    min="1"
                    max={productoSeleccionado?.stock || 1}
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
                  Stock disponible: {productoSeleccionado.stock}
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
            <span>Total de la venta</span>
            <h2>Q{total.toFixed(2)}</h2>
          </div>

          <div className="nit-sale-box">
            <label>NIT</label>
            <input
              type="text"
              placeholder="Vacío = CF"
              value={nit}
              onChange={(e) => setNit(e.target.value)}
            />
          </div>

          <button className="primary-button" onClick={registrarVenta}>
            Registrar venta
          </button>
        </div>

        {mensaje && <p className="message">{mensaje}</p>}
      </div>
    </div>
  );
}