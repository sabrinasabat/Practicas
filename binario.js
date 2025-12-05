const fs = require("fs");

const ram = Buffer.alloc(256);

for(let i=0; i<256; i++){
    ram[i]=i;
}

fs.writeFileSync("ram.bin", ram);
console.log("Archivo ram.bin creado con 256 bytes")