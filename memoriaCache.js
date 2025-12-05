/* SISTEMA DE EJEMPLO
Direcciones de 8 bits
Caché de correspondencia directa
4 líneas de caché
Cada línea contiene 2 palabras
Formato de la direccion: Etiqueta - 5 bits | Linea - 2 bits | Palabra - 1 bit
 */

//Definicion de los tamanos
const palabra = 2; //2 palabras
const linea = 4; //4 lineas
const etiqueta = 5; //5 bits

//Simular la cache
let cache = [];

//Inicializando la cache
for(let i=0; i<linea; i++){
    cache.push({
        etiqueta: null, //empieza vacio
        palabra: new Array(palabra).fill(0) //vale cero
    });
}

console.log(cache)

//Converter hexadecimal para una string binaria de 8 bits
function hexadecimalBinario(hex){
    const n = parseInt(hex, 16);
    let binario = n.toString(2);
    while(binario.length < 8){
        binario = "0" + binario;
    }
    return binario;
}

console.log(hexadecimalBinario("F3"))
console.log(hexadecimalBinario("0A"))

// --------------------------------------------------------------------------------------------
//Usando la configuración elegida
const bits_palabra = 1;
const bits_linea = 2;
const bits_etiqueta = 5;

//Converter un hexadecimal en "etiqueta, linea y palabra"
function separandoDireccion(hex){
    const binario = hexadecimalBinario(hex); //lo que ya hemos convertido

    const etiquetaBin = binario.slice(0, bits_etiqueta); //bits de 0 a 4
    const lineaBin = binario.slice(bits_etiqueta, bits_etiqueta + bits_linea); //bits de 5 a 6
    const palabraBin = binario.slice(bits_etiqueta + bits_linea); //ultimo bit

    //Converter binario para decimal
    const etiqueta = parseInt(etiquetaBin, 2);
    const linea = parseInt(lineaBin, 2);
    const palabra = parseInt(palabraBin, 2);

    return{binario, etiquetaBin, lineaBin, palabraBin, etiqueta, linea, palabra};
}

console.log(separandoDireccion("F3"));
console.log(separandoDireccion("0A"));
console.log(separandoDireccion("A7"));

// --------------------------------------------------------------------------------------------
const fs = require("fs");

//Leer el archivo direcciones.txt
const direcciones = fs.readFileSync("direcciones.txt", "utf8")
    .trim()
    .split("\n")
    .map(d => d.trim());

console.log("Direcciones cargadas: ", direcciones);

const ram = fs.readFileSync("ram.bin");

function accederMemoria(hex){
    const info = separandoDireccion(hex);
    const {binario,etiqueta, linea, palabra} = info;

    console.log("\n---------------------------------------------------");
    console.log(`Acceso a la dirección ${hex} (${binario})`);
    console.log(`Etiqueta: ${etiqueta}, Línea: ${linea}, Palabra: ${palabra}`);

    //Línea correspondiente de la caché
    const lineaCache = cache[linea];

    // ----HIT----
    if(lineaCache.etiqueta === etiqueta){
        console.log("HIT de caché");
        console.log("Valor leído:", lineaCache.palabra[palabra]);
        return;
    }

    // ----MISS----
    console.log("MISS de Caché");

    //Dirección en decimal
    const direccion = parseInt(hex, 16);
    const inicioBloque = direccion - (direccion % 2);

    console.log(`Cargando bloque RAM [${inicioBloque}] y RAM [${inicioBloque + 1}]`);

    //Copiar bloque RAM - Cache
    lineaCache.palabra[0] = ram[inicioBloque];
    lineaCache.palabra[1] = ram[inicioBloque + 1];

    lineaCache.etiqueta = etiqueta;

    console.log("Nueva línea de caché: ", lineaCache);
    console.log("Valor leído: ", lineaCache.palabra[palabra]);
}

// -----------------------------------------------------------
// Simular el acceso a la caché para cada dirección
for (const dir of direcciones) {
    accederMemoria(dir);
}

console.log("\nEstado final de la caché:");
console.log(cache);
