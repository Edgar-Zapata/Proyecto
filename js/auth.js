
// ========================================
// BASE DE DATOS DE TINTA & VERSO
// ========================================

const NOMBRE_BD = "TintaVersoDB";
const VERSION_BD = 1;
const ALMACEN_USUARIOS = "usuarios";

// Abrir o crear IndexedDB
export function abrirBaseDatos() {
    return new Promise((resolve, reject) => {

        const solicitud = indexedDB.open(
            NOMBRE_BD,
            VERSION_BD
        );

        solicitud.onupgradeneeded = () => {
            const db = solicitud.result;

            if (!db.objectStoreNames.contains(ALMACEN_USUARIOS)) {
                db.createObjectStore(
                    ALMACEN_USUARIOS,
                    { keyPath: "correo" }
                );
            }
        };

        solicitud.onsuccess = () => {
            resolve(solicitud.result);
        };

        solicitud.onerror = () => {
            reject(solicitud.error);
        };
    });
}

// ========================================
// PROTECCIÓN DE CONTRASEÑAS
// ========================================

function convertirAHex(bytes) {
    return Array.from(bytes)
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

function convertirDesdeHex(hex) {
    const bytes = hex.match(/.{2}/g) || [];

    return new Uint8Array(
        bytes.map(byte => parseInt(byte, 16))
    );
}

async function obtenerHash(contrasena, sal) {

    const clave = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(contrasena),
        "PBKDF2",
        false,
        ["deriveBits"]
    );

    const resultado = await crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt: sal,
            iterations: 310000,
            hash: "SHA-256"
        },
        clave,
        256
    );

    return convertirAHex(new Uint8Array(resultado));
}

// ========================================
// BUSCAR USUARIO
// ========================================

export async function buscarUsuario(correo) {

    const db = await abrirBaseDatos();

    return new Promise((resolve, reject) => {

        const transaccion = db.transaction(
            ALMACEN_USUARIOS,
            "readonly"
        );

        const solicitud = transaccion
            .objectStore(ALMACEN_USUARIOS)
            .get(correo.toLowerCase().trim());

        solicitud.onsuccess = () => {
            resolve(solicitud.result || null);
        };

        solicitud.onerror = () => {
            reject(solicitud.error);
        };

        transaccion.oncomplete = () => {
            db.close();
        };

        transaccion.onabort = () => {
            db.close();
            reject(transaccion.error);
        };
    });
}

// ========================================
// REGISTRAR USUARIO
// ========================================

export async function registrarUsuario(datos) {

    const sal = crypto.getRandomValues(
        new Uint8Array(16)
    );

    const hash = await obtenerHash(
        datos.contrasena,
        sal
    );

    const usuario = {
        nombre: datos.nombre,
        correo: datos.correo.toLowerCase().trim(),
        sal: convertirAHex(sal),
        hash: hash,
        fechaRegistro: new Date().toISOString()
    };

    const db = await abrirBaseDatos();

    return new Promise((resolve, reject) => {

        const transaccion = db.transaction(
            ALMACEN_USUARIOS,
            "readwrite"
        );

        transaccion
            .objectStore(ALMACEN_USUARIOS)
            .add(usuario);

        transaccion.oncomplete = () => {
            db.close();
            resolve(usuario);
        };

        transaccion.onabort = () => {
            db.close();
            reject(transaccion.error);
        };
    });
}

// ========================================
// VERIFICAR CONTRASEÑA
// Lo utilizaremos después en Login
// ========================================

export async function verificarContrasena(
    contrasena,
    usuario
) {
    const sal = convertirDesdeHex(usuario.sal);

    const hash = await obtenerHash(
        contrasena,
        sal
    );

    return hash === usuario.hash;
}
