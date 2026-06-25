const inputImagen = document.getElementById('inputImagen');
const panelControles = document.getElementById('panelControles');
const seccionResultado = document.getElementById('seccionResultado');
const imgOriginal = document.getElementById('imgOriginal');
const canvas = document.getElementById('canvasResultado');
const ctx = canvas.getContext('2d');

const rangoColores = document.getElementById('rangoColores');
const valorColores = document.getElementById('valorColores');
const rangoTamano = document.getElementById('rangoTamano');
const valorTamano = document.getElementById('valorTamano');
const selectForma = document.getElementById('formaPixel');
const btnConvertir = document.getElementById('btnConvertir');
const btnDescargar = document.getElementById('btnDescargar');

let imagenCargada = null;

rangoColores.addEventListener('input', () => valorColores.textContent = rangoColores.value);
rangoTamano.addEventListener('input', () => valorTamano.textContent = rangoTamano.value);

inputImagen.addEventListener('change', (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;

    const lector = new FileReader();
    lector.onload = (evento) => {
        imagenCargada = new Image();
        imagenCargada.onload = () => {
            imgOriginal.src = evento.target.result;
            panelControles.classList.remove('oculto');
            seccionResultado.classList.remove('oculto');
            convertirAPixelArt();
        };
        imagenCargada.src = evento.target.result;
    };
    lector.readAsDataURL(archivo);
});

btnConvertir.addEventListener('click', convertirAPixelArt);

function convertirAPixelArt() {
    if (!imagenCargada) return;

    const tamanoPixel = parseInt(rangoTamano.value);
    const cantidadColores = parseInt(rangoColores.value);
    const forma = selectForma.value;

    canvas.width = imagenCargada.width;
    canvas.height = imagenCargada.height;

    const tempCanvas = document.createElement('canvas');
    const tctx = tempCanvas.getContext('2d');
    const ancho = Math.floor(imagenCargada.width / tamanoPixel);
    const alto = Math.floor(imagenCargada.height / tamanoPixel);

    tempCanvas.width = ancho;
    tempCanvas.height = alto;
    tctx.drawImage(imagenCargada, 0, 0, ancho, alto);
    const datos = tctx.getImageData(0, 0, ancho, alto);

    const datosProcesados = reducirPaleta(datos.data, cantidadColores);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < alto; y++) {
        for (let x = 0; x < ancho; x++) {
            const idx = (y * ancho + x) * 4;
            const r = datosProcesados[idx];
            const g = datosProcesados[idx + 1];
            const b = datosProcesados[idx + 2];
            const a = datosProcesados[idx + 3];
            if (a < 5) continue;

            const posX = x * tamanoPixel;
            const posY = y * tamanoPixel;
            const radio = tamanoPixel / 2;
            ctx.fillStyle = `rgb(${r},${g},${b})`;

            switch (forma) {
                case 'cuadrado':
                    ctx.fillRect(posX, posY, tamanoPixel, tamanoPixel);
                    break;
                case 'redondo':
                    ctx.beginPath();
                    ctx.arc(posX + radio, posY + radio, radio, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                case 'rombo':
                    ctx.beginPath();
                    ctx.moveTo(posX + radio, posY);
                    ctx.lineTo(posX + tamanoPixel, posY + radio);
                    ctx.lineTo(posX + radio, posY + tamanoPixel);
                    ctx.lineTo(posX, posY + radio);
                    ctx.closePath();
                    ctx.fill();
                    break;
                case 'triangulo':
                    ctx.beginPath();
                    ctx.moveTo(posX + radio, posY);
                    ctx.lineTo(posX + tamanoPixel, posY + tamanoPixel);
                    ctx.lineTo(posX, posY + tamanoPixel);
                    ctx.closePath();
                    ctx.fill();
                    break;
            }
        }
    }
}

function reducirPaleta(datos, numColores) {
    const paso = Math.max(1, Math.floor(256 / Math.cbrt(numColores)));
    const nuevos = new Uint8ClampedArray(datos.length);
    for (let i = 0; i < datos.length; i += 4) {
        nuevos[i] = Math.round(datos[i] / paso) * paso;
        nuevos[i+1] = Math.round(datos[i+1] / paso) * paso;
        nuevos[i+2] = Math.round(datos[i+2] / paso) * paso;
        nuevos[i+3] = datos[i+3];
    }
    return nuevos;
}

btnDescargar.addEventListener('click', () => {
    const enlace = document.createElement('a');
    enlace.download = `pixelart_${Date.now()}.png`;
    enlace.href = canvas.toDataURL('image/png');
    enlace.click();
});