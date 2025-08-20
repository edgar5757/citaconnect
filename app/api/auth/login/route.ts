import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    const cookieStore = cookies();
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('Error during sign-in:', error.message);
      // Devuelve una respuesta de error si las credenciales son incorrectas
      return NextResponse.json({ error: error.message }, { status: 401 });
    }

    if (!data.user) {
      // Devuelve un error si no hay datos de usuario
      return NextResponse.json({ error: 'No se pudo obtener la sesión de usuario' }, { status: 500 });
    }

    // Inicio de sesión exitoso. No se realiza ninguna llamada a n8n.
    return NextResponse.json({ message: 'Inicio de sesión exitoso', user: data.user }, { status: 200 });

  } catch (err) {
    console.error('Error inesperado:', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
