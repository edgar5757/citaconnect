import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    // Asegúrate de que el frontend envíe userId, email y action
    const { userId, email, action } = body

    if (!userId || !email || !action) {
      return NextResponse.json({ error: "Datos de usuario incompletos (userId, email, o action faltante)" }, { status: 400 })
    }

    // Aquí puedes agregar la lógica para enviar datos a n8n
    console.log(`[CitaConnect] Actividad registrada: ${action} por usuario ${email} con ID ${userId}`)

    // URL de tu webhook de n8n. Asegúrate de que esta sea la URL correcta.
    const n8nWebhookUrl = 'TU_WEBHOOK_N8N_URL'

    // Llamada a n8n para registrar la actividad
    const n8nResponse = await fetch(n8nWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        email,
        action,
        timestamp: new Date().toISOString(),
      }),
    })

    if (!n8nResponse.ok) {
      console.error('Error enviando datos a n8n:', n8nResponse.statusText)
      return NextResponse.json({ error: "Error al enviar datos a n8n" }, { status: n8nResponse.status })
    }

    console.log('Datos enviados a n8n con éxito.')
    return NextResponse.json({
      success: true,
      message: "Datos enviados correctamente",
      email,
    })
  } catch (error) {
    console.error("Error en API n8n:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
