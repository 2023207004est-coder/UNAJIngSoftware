export const GALERIA_PRODUCTOS: { url: string; nombre: string }[] = [
  { url: 'img/refrigeradora.jpg', nombre: 'Refrigeradora' },
  { url: 'img/televisor.jpg', nombre: 'Televisor' },
  { url: 'img/licuadora.jpg', nombre: 'Licuadora' },
  { url: 'img/microondas.jpg', nombre: 'Microondas' },
  { url: 'img/lavadora.jpg', nombre: 'Lavadora' },
  { url: 'img/ventilador.jpg', nombre: 'Ventilador' },
  { url: 'img/secadora.jpg', nombre: 'Secadora' },
  { url: 'img/horno.jpg', nombre: 'Horno' }
];

const RESPALDO = GALERIA_PRODUCTOS.map((item) => item.url);

export function imagenProducto(producto?: { id?: number; nombre?: string; imagenUrl?: string | null }): string {
  if (producto?.imagenUrl && producto.imagenUrl.trim().length > 0) {
    return producto.imagenUrl.trim();
  }
  const indice = Math.abs(producto?.id ?? producto?.nombre?.length ?? 0) % RESPALDO.length;
  return RESPALDO[indice];
}
