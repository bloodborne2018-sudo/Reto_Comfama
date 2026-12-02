// ==== PDF sencillo sin librerías ====
// Arma un PDF de texto (A4, Helvetica, varias páginas) a partir de una lista de bloques
// y lo descarga. Lo usan la factura, la propuesta con IA y el certificado de póliza.
// Bloque: { texto, tamano, negrita, color: 'marca'|'tenue', derecha, espacio } o { linea: true }.

const ANCHO = 595;
const ALTO = 842;
const MARGEN = 56;
const COLORES = { marca: '0.859 0 0.380 rg', tenue: '0.42 0.42 0.46 rg', tinta: '0.11 0.106 0.12 rg' };
const CP1252 = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '™': 153 };

function escaparPdf(texto) {
  let salida = '';
  for (const ch of String(texto)) {
    let codigo = CP1252[ch] ?? ch.codePointAt(0);
    if (codigo > 255) codigo = 63;
    if (ch === '\\' || ch === '(' || ch === ')') salida += `\\${ch}`;
    else if (codigo < 32 || codigo > 126) salida += `\\${codigo.toString(8).padStart(3, '0')}`;
    else salida += ch;
  }
  return salida;
}

const anchoTexto = (texto, tamano) => String(texto).length * tamano * 0.52;

function partirLineas(texto, tamano, ancho) {
  const maximo = Math.max(10, Math.floor(ancho / (tamano * 0.5)));
  const lineas = [];
  for (const parrafo of String(texto).split('\n')) {
    let actual = '';
    for (const palabra of parrafo.split(' ')) {
      if ((actual + ' ' + palabra).trim().length > maximo) {
        lineas.push(actual);
        actual = palabra;
      } else actual = (actual + ' ' + palabra).trim();
    }
    lineas.push(actual);
  }
  return lineas;
}

export function crearPdf(bloques) {
  const paginas = [[]];
  let y = ALTO - MARGEN;

  for (const b of bloques) {
    if (b.linea) {
      y -= 8;
      paginas.at(-1).push(`0.88 0.87 0.85 RG 0.8 w ${MARGEN} ${y} m ${ANCHO - MARGEN} ${y} l S`);
      y -= 10;
      continue;
    }
    const tamano = b.tamano ?? 11;
    const interlineado = tamano * 1.4;
    const anchoUtil = ANCHO - 2 * MARGEN - (b.derecha ? 130 : 0);
    y -= b.espacio ?? 0;
    for (const [i, linea] of partirLineas(b.texto ?? '', tamano, anchoUtil).entries()) {
      if (y - interlineado < MARGEN) {
        paginas.push([]);
        y = ALTO - MARGEN;
      }
      y -= interlineado;
      const fuente = b.negrita ? 'F2' : 'F1';
      const color = COLORES[b.color] ?? COLORES.tinta;
      paginas.at(-1).push(`BT ${color} /${fuente} ${tamano} Tf ${MARGEN} ${y.toFixed(1)} Td (${escaparPdf(linea)}) Tj ET`);
      if (b.derecha && i === 0) {
        const x = ANCHO - MARGEN - anchoTexto(b.derecha, tamano);
        paginas.at(-1).push(`BT ${COLORES.tinta} /F2 ${tamano} Tf ${x.toFixed(1)} ${y.toFixed(1)} Td (${escaparPdf(b.derecha)}) Tj ET`);
      }
    }
  }

  const objetos = [];
  const agregar = (contenido) => objetos.push(contenido) && objetos.length;
  agregar('<< /Type /Catalog /Pages 2 0 R >>');
  agregar('');
  agregar('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  agregar('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const hijos = paginas.map((ops) => {
    const flujo = ops.join('\n');
    const contenido = agregar(`<< /Length ${flujo.length} >>\nstream\n${flujo}\nendstream`);
    return agregar(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ANCHO} ${ALTO}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contenido} 0 R >>`);
  });
  objetos[1] = `<< /Type /Pages /Kids [${hijos.map((h) => `${h} 0 R`).join(' ')}] /Count ${hijos.length} >>`;

  let pdf = '%PDF-1.4\n';
  const posiciones = objetos.map((obj, i) => {
    const posicion = pdf.length;
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
    return posicion;
  });
  const inicioXref = pdf.length;
  pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n`;
  pdf += posiciones.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('');
  pdf += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${inicioXref}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}

export function descargarArchivo(blob, nombre) {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
// ==== Fin PDF sencillo ====
