/*
   CONFIGURACIÓN DE ESLINT
   Revisa el código en busca de errores: variables que no existen,
   código que nunca se ejecuta, comparaciones sospechosas, etc.

   Ejecutar con:  npm run lint

   Los archivos del juego son scripts normales (no módulos): todo lo
   que se declara arriba del todo en uno se puede usar en los demás.
   Para que ESLint lo sepa, aquí se leen esas declaraciones y se
   pasan como "globales" a los otros archivos. Así ESLint sigue
   avisando si se usa un nombre que no existe en ningún sitio.
*/

const fs = require("fs");
const js = require("@eslint/js");
const globals = require("globals");
const prettier = require("eslint-config-prettier");

const ARCHIVOS_DEL_JUEGO = fs
    .readdirSync(__dirname)
    .filter(nombre => /^domino-.*\.js$/.test(nombre));

// Nombres declarados arriba del todo (sin sangría) en un archivo:
// function x, class x, const x, let x, var x.
function declaracionesDe(archivo) {
    const codigo = fs.readFileSync(archivo, "utf8");
    const declaraciones = {};
    const patron = /^(?:async\s+)?(function|class|const|let|var)\s+([A-Za-z_$][\w$]*)/gm;

    for (const [, tipo, nombre] of codigo.matchAll(patron)) {
        // "let" y "var" se pueden cambiar desde otros archivos.
        declaraciones[nombre] =
            tipo === "let" || tipo === "var" ? "writable" : "readonly";
    }

    return declaraciones;
}

const declaraciones = Object.fromEntries(
    ARCHIVOS_DEL_JUEGO.map(archivo => [archivo, declaracionesDe(archivo)])
);

// Para cada archivo: lo que declaran los demás.
function globalesCompartidas(archivo) {
    return Object.assign(
        {},
        ...ARCHIVOS_DEL_JUEGO.filter(otro => otro !== archivo).map(
            otro => declaraciones[otro]
        )
    );
}

const reglasComunes = {
    // Las declaraciones de arriba del todo se usan desde otros
    // archivos, así que solo se avisa de las que están dentro de
    // funciones y no se usan.
    "no-unused-vars": ["warn", { vars: "local", args: "none", caughtErrors: "none" }],
    eqeqeq: ["error", "always"],
    "no-var": "error",
    "prefer-const": "warn"
};

module.exports = [
    {
        ignores: ["node_modules/**"]
    },

    js.configs.recommended,

    // Un bloque por archivo del juego, con las globales de los demás.
    ...ARCHIVOS_DEL_JUEGO.map(archivo => ({
        files: [archivo],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "script",
            globals: {
                ...globals.browser,
                ...globalesCompartidas(archivo)
            }
        },
        rules: {
            ...reglasComunes,
            // Muchas variables de arriba del todo se cambian desde otro
            // archivo (por ejemplo idRonda++ en domino-controles.js) y
            // ESLint solo ve el archivo actual: pediría "const" por error.
            "prefer-const": "off"
        }
    })),

    {
        files: ["sw.js"],
        languageOptions: {
            sourceType: "script",
            globals: globals.serviceworker
        },
        rules: reglasComunes
    },

    {
        files: ["tests/**/*.js", "eslint.config.js"],
        languageOptions: {
            sourceType: "commonjs",
            globals: globals.node
        },
        rules: reglasComunes
    },

    // Desactiva las reglas de estilo que ya controla Prettier.
    prettier
];
