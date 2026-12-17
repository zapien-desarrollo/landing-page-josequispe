// Guarda en Supabase (tabla leads) a quien completa el formulario de contacto.
// La clave es pública: solo puede llamar a registrar_lead_landing, que agrega un lead y no devuelve datos.
// Las validaciones y el límite de envíos están en esa función.
const RPC = 'https://nyyrbfkozxllqmizaiti.supabase.co/rest/v1/rpc/registrar_lead_landing';
const CLAVE = 'sb_publishable_U4iqqXjqJMf3PsSQBWTGDw_CVl9qQFu';
const CAMPOS = ['nombre', 'correo', 'telefono', 'rubro', 'situacion', 'plan'];

// Aviso por correo de cada lead (Resend). RESEND_API_KEY y AVISO_EMAIL se cargan en Vercel, nunca acá.
// Si falla, el lead ya está guardado: solo queda en el registro de errores.
const avisar = async (datos) => {
  const { RESEND_API_KEY, AVISO_EMAIL } = process.env;
  if (!RESEND_API_KEY || !AVISO_EMAIL) return;
  const d = Object.fromEntries(CAMPOS.map((c) => [c, String(datos[c]).replace(/\s+/g, ' ').trim()]));
  // WhatsApp necesita el 9 después del 54 en los celulares de Argentina
  const numero = d.telefono.replace(/\D/g, '').replace(/^54(?!9)/, '549');
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Zapien <onboarding@resend.dev>',
        to: [AVISO_EMAIL],
        reply_to: d.correo,
        subject: `Nuevo lead: ${d.nombre} (${d.plan})`,
        text: [
          `${d.nombre} pidió una llamada desde la landing.`,
          '',
          `Teléfono: ${d.telefono}`,
          `WhatsApp: https://wa.me/${numero}`,
          `Correo: ${d.correo}`,
          `Vende: ${d.rubro}`,
          `Cómo vende hoy: ${d.situacion}`,
          `Plan que le interesa: ${d.plan}`,
        ].join('\n'),
      }),
      signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) console.error('Aviso sin enviar: HTTP', r.status);
  } catch (e) {
    console.error('Aviso sin enviar:', e.name);
  }
};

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
      signal: AbortSignal.timeout(5000),
    });
    const resultado = r.ok ? await r.json() : `HTTP ${r.status}`;
    if (resultado === 'ok') {
      await avisar(datos);
      return res.status(200).json({ ok: true });
    }
    console.error('Lead sin guardar:', resultado);
    return res.status(resultado === 'invalido' ? 400 : 502).json({ ok: false });
  } catch (e) {
    console.error('Lead sin guardar:', e.name);
    return res.status(502).json({ ok: false });
  }
};
