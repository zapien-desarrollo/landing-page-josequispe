// Devuelve el país de la visita (código ISO, por ejemplo "AR").
// Vercel lo agrega en cada pedido; la landing lo usa para mostrar precios en pesos en Argentina.
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.status(200).json({ pais: req.headers['x-vercel-ip-country'] || '' });
};
