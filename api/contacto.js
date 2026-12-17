// Guarda en Supabase (tabla leads) a quien completa el formulario de contacto.
// La clave es pública: solo puede llamar a registrar_lead_landing, que agrega un lead y no devuelve datos.
// Las validaciones y el límite de envíos están en esa función.
const RPC = 'https://nyyrbfkozxllqmizaiti.supabase.co/rest/v1/rpc/registrar_lead_landing';
const CLAVE = 'sb_publishable_U4iqqXjqJMf3PsSQBWTGDw_CVl9qQFu';
const CAMPOS = ['nombre', 'correo', 'telefono', 'rubro', 'situacion', 'plan'];

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  let datos;
  try { datos = req.body || {}; } catch { return res.status(400).json({ ok: false }); }
  // Campo trampa: una persona no lo ve, un bot lo completa
  if (datos.sitio) return res.status(200).json({ ok: true });

  try {
    const r = await fetch(RPC, {
      method: 'POST',
      headers: { apikey: CLAVE, 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(CAMPOS.map((c) => [`p_${c}`, String(datos[c] ?? '')]))),
      signal: AbortSignal.timeout(7000),
    });
    const resultado = r.ok ? await r.json() : `HTTP ${r.status}`;
    if (resultado === 'ok') return res.status(200).json({ ok: true });
    console.error('Lead sin guardar:', resultado);
    return res.status(resultado === 'invalido' ? 400 : 502).json({ ok: false });
  } catch (e) {
    console.error('Lead sin guardar:', e.name);
    return res.status(502).json({ ok: false });
  }
};
