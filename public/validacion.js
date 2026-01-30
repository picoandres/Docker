const form = document.getElementById('formulario') || document.getElementById('formulario-login')
const input_nombre = document.getElementById('input-nombre')
const input_correo = document.getElementById('input-correo')
const input_password = document.getElementById('input-password')
const input_repetir_password = document.getElementById('input-repetir-password')
const mensaje_error = document.getElementById('mensaje-error')

form.addEventListener('submit', async (e) => {
    e.preventDefault()

    const esRegistro = input_nombre !== null
    let errores = []

    if (esRegistro) {
        errores = ErroresRegistro(
            input_nombre.value,
            input_correo.value,
            input_password.value,
            input_repetir_password.value
        )
    } else {
        errores = ErroresLogin(input_correo.value, input_password.value)
    }

    if (errores.length > 0) {
        mensaje_error.innerText = errores.join('. ')
        return
    }

    try {
        const datos = esRegistro
            ? {
                nombre: input_nombre.value,
                correo: input_correo.value,
                password: input_password.value
              }
            : {
                correo: input_correo.value,
                password: input_password.value
              }

        const endpoint = esRegistro ? '/registro' : '/login'

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        })

        if (!response.ok) {
            mensaje_error.innerText = await response.text()
            return
        }

        let usuario = null
        if (!esRegistro) {
          usuario = await response.json()
        } else {
          usuario = {
            nombre: datos.nombre,
            correo: datos.correo
          }
        }

        localStorage.setItem('usuarioLogged', JSON.stringify(usuario))
        window.location.href = 'index.html'

    } catch (error) {
        mensaje_error.innerText = 'Error al conectar con el servidor'
    }
  })

function ErroresRegistro(nombre, correo, password, repetirPassword) {
    let errores = []

    if (!nombre) errores.push('El nombre es obligatorio')
    if (!correo) errores.push('El correo es obligatorio')
    if (!password) errores.push('La contraseña es obligatoria')
    if (password && password.length < 8)
      errores.push('La contraseña debe tener al menos 8 caracteres')
    if (password !== repetirPassword)
      errores.push('Las contraseñas no coinciden')

    return errores
}

function ErroresLogin(correo, password) {
  let errores = []

  if (!correo) errores.push('El correo es obligatorio')
  if (!password) errores.push('La contraseña es obligatoria')

  return errores
}
