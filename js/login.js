
import {
    buscarUsuario,
    verificarContrasena
} from "./auth.js";

// ========================================
// ELEMENTOS DEL LOGIN
// ========================================

const formulario = document.getElementById("form-login");

const correo = document.getElementById("login-correo");
const password = document.getElementById("login-password");

const boton = document.getElementById("btn-login");
const estado = document.getElementById("login-estado");

// ========================================
// NOTIFICACIONES
// ========================================

function notificar(texto, correcto = true) {

    estado.textContent = texto;

    estado.style.color = correcto
        ? "#23382E"
        : "#9A423A";

    if (typeof Toastify === "function") {
        Toastify({
            text: texto,
            duration: 3000,
            gravity: "top",
            position: "right",
            close: true,
            style: {
                background: correcto
                    ? "#23382E"
                    : "#9A423A",
                color: "#F0E4CB",
                borderRadius: "6px"
            }
        }).showToast();
    }
}

// ========================================
// INICIAR SESIÓN
// ========================================

formulario.addEventListener("submit", async (evento) => {

    evento.preventDefault();

    estado.textContent = "";

    const correoValor = correo.value
        .trim()
        .toLowerCase();

    const passwordValor = password.value;

    // Validar campos vacíos
    if (!correoValor || !passwordValor) {
        notificar("Completa todos los campos.", false);
        return;
    }

    correo.value = correoValor;

    // Validar correo
    if (!correo.validity.valid) {
        notificar(
            "Ingresa un correo electrónico válido.",
            false
        );
        return;
    }

    boton.disabled = true;
    boton.textContent = "Verificando...";

    try {

        // Buscar el correo en IndexedDB
        const usuario = await buscarUsuario(correoValor);

        if (!usuario) {
            notificar(
                "Correo o contraseña incorrectos.",
                false
            );
            return;
        }

        // Verificar la contraseña protegida
        const contraseñaCorrecta =
            await verificarContrasena(
                passwordValor,
                usuario
            );

        if (!contraseñaCorrecta) {
            notificar(
                "Correo o contraseña incorrectos.",
                false
            );
            return;
        }

        // ====================================
        // ACCESO CORRECTO
        // ====================================

        // Guardar únicamente los datos
        // públicos de la sesión de demostración
        const sesion = {
            nombre: usuario.nombre,
            correo: usuario.correo
        };

        sessionStorage.setItem(
            "tintaverso_usuario",
            JSON.stringify(sesion)
        );

        notificar(
            `¡Bienvenido a Tinta & Verso, ${usuario.nombre}!`
        );

        formulario.reset();

        // Redirigir a Inicio
        window.setTimeout(() => {
            window.location.href = "index.html";
        }, 1500);

    } catch (error) {

        console.error("Error al iniciar sesión:", error);

        notificar(
            "No se pudo iniciar sesión. Intenta nuevamente.",
            false
        );

    } finally {

        boton.disabled = false;
        boton.textContent = "Iniciar sesión";

    }
});
