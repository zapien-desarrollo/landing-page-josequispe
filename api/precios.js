// Precios de los planes según el país de la visita (Vercel lo da en x-vercel-ip-country).
// Solo se mandan los precios del país que corresponde: desde fuera de Argentina, los pesos nunca llegan al navegador.
// dif-mes: lo que se paga de más por mes en Tienda + Clientes frente al mantenimiento de Tienda (mes-clientes - mant).
const PRECIOS = {
  USD: { tienda: 450, clientes: 650, ia: 2500, mant: 29, 'mes-clientes': 49, 'dif-mes': 20, 'mes-ia': 197 },
  ARS: { tienda: 450000, clientes: 650000, ia: 1600000, mant: 29000, 'mes-clientes': 45000, 'dif-mes': 16000, 'mes-ia': 119000 },
};

module.exports = (req, res) => {
  const moneda = req.headers['x-vercel-ip-country'] === 'AR' ? 'ARS' : 'USD';
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Vary', 'X-Vercel-IP-Country');
  res.status(200).json({ moneda, precios: PRECIOS[moneda] });
};
