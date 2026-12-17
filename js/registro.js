
import {
    buscarUsuario,
    registrarUsuario
} from "./auth.js";

// ========================================
// ELEMENTOS DEL FORMULARIO
// ========================================

const formulario = document.getElementById("form-registro");

const nombre = document.getElementById("reg-nombre");
const correo = document.getElementById("reg-correo");
const password = document.getElementById("reg-password");
const confirmar = document.getElementById("reg-confirmar");

const boton = document.getElementById("btn-registrar");
const estado = document.getElementById("registro-estado");

// ========================================
// MOSTRAR NOTIFICACIONES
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
// PROCESAR REGISTRO
// ========================================

formulario.addEventListener("submit", async (evento) => {

    evento.preventDefault();

    estado.textContent = "";

    // Limpiar datos
    const nombreValor = nombre.value.trim();
    const correoValor = correo.value.trim().toLowerCase();
    const passwordValor = password.value;
    const confirmarValor = confirmar.value;

    // Comprobar campos
    if (
        !nombreValor ||
        !correoValor ||
        !passwordValor ||
        !confirmarValor
    ) {
        notificar("Completa todos los campos.", false);
        return;
    }

    if (nombreValor.length < 2) {
        notificar("Ingresa un nombre válido.", false);
        return;
    }

    correo.value = correoValor;

    if (!correo.validity.valid) {
        notificar("Ingresa un correo válido.", false);
        return;
    }

    if (passwordValor.length < 8) {
        notificar(
            "La contraseña debe tener al menos 8 caracteres.",
            false
        );
        return;
    }

    if (passwordValor !== confirmarValor) {
        notificar("Las contraseñas no coinciden.", false);
        return;
    }

    // Evitar registros repetidos
    boton.disabled = true;
    boton.textContent = "Registrando...";

    try {

        if (!window.crypto || !crypto.subtle) {
            throw new Error(
                "La protección de contraseñas no está disponible."
            );
        }

        const usuarioExistente = await buscarUsuario(
            correoValor
        );

        if (usuarioExistente) {
            notificar(
                "Este correo electrónico ya está registrado.",
                false
            );
            return;
        }

        // Registrar en IndexedDB
        await registrarUsuario({
            nombre: nombreValor,
            correo: correoValor,
            contrasena: passwordValor
        });

        notificar("¡Cuenta creada correctamente!");

        formulario.reset();

        // Ir al inicio de sesión
        window.setTimeout(() => {
            window.location.href = "login.html";
        }, 1800);

    } catch (error) {

        console.error("Error de registro:", error);

        if (error.name === "ConstraintError") {
            notificar(
                "Este correo electrónico ya está registrado.",
                false
            );
        } else {
            notificar(
                "No se pudo crear la cuenta. Revisa la consola.",
                false
            );
        }

    } finally {
        boton.disabled = false;
        boton.textContent = "Crear cuenta";
    }
});
