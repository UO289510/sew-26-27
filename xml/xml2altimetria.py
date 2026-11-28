import xml.etree.ElementTree as ET

class Svg(object):

    def __init__(self):
        self.svg_width = 1500
        self.svg_height = 590
        self.escala_x = 6.4             # Píxeles por km
        self.escala_y = 0.25            # Píxeles por metro
        self.desplazamiento_x = 200     # X del km 0
        self.y_base = 470               # Base de Y para que el 0 esté en la parte inferior
        self.y_linea = 290              # Y donde terminan por arriba las líneas verticales
        self.datos = []                 # (distancia, altitud) de todos los puntos del perfil
        self.puntos = []                # "x,y" de cada punto ya escalado
        self.hitos = []                 # (distancia, altitud, nombre, tipo) de los puntos señalados
        self.longitud = 0.0
        self.desnivel = 0

    def addPunto(self, distancia, altitud):
        # Calcula la posición X e Y y la añade a la lista de puntos
        x = self.desplazamiento_x + float(distancia) * self.escala_x
        y = self.y_base - (float(altitud) * self.escala_y)
        self.puntos.append(f"{x},{y}")

    def ordenarPuntos(self):
        # Ordena por distancia a la salida y calcula los puntos de la polilínea
        self.datos.sort()
        self.hitos.sort()
        for distancia, altitud in self.datos:
            self.addPunto(distancia, altitud)

    def textoVertical(self, x, y, nombre, altitud, tamano):
        # Texto girado 90º (se lee de abajo a arriba): nombre en negrita y altitud
        texto = f'  <text x="{x}" y="{y}" font-size="{tamano}" transform="rotate(-90 {x} {y})">'
        texto += f'<tspan font-weight="bold">{nombre}</tspan> / {round(altitud)} m</text>\n'
        return texto

    def dibujarEscalaVertical(self):
        # Líneas horizontales cada 200 m con su altitud
        x_ini = self.desplazamiento_x
        x_fin = self.desplazamiento_x + self.longitud * self.escala_x
        contenido = ""
        for altitud in range(0, 601, 200):
            y = self.y_base - altitud * self.escala_y
            contenido += f'  <line x1="{x_ini - 6}" y1="{y}" x2="{x_fin}" y2="{y}" stroke="#cccccc" stroke-width="1"/>\n'
            contenido += f'  <text x="{x_ini - 10}" y="{y + 4}" font-size="12" text-anchor="end" fill="#555555">{altitud}</text>\n'
        return contenido

    def dibujarPerfil(self):
        # Unir los puntos en un string separado por espacios
        puntos_str = ' '.join(self.puntos)

        # Añadir extremos en la línea del mar para cerrar la polilínea
        primer_x, _ = map(float, self.puntos[0].split(","))
        ultimo_x, _ = map(float, self.puntos[-1].split(","))
        puntos_str += f' {ultimo_x},{self.y_base} {primer_x},{self.y_base} {self.puntos[0]}'

        # Dibujar polilínea cerrada con relleno
        contenido = f'  <polyline points="{puntos_str}" stroke="#e5381f" stroke-width="1" fill="#e5381f"/>\n'

        # Línea horizontal del nivel del mar
        contenido += f'  <line x1="{primer_x}" y1="{self.y_base}" x2="{ultimo_x}" y2="{self.y_base}" stroke="black" stroke-width="1"/>\n'
        return contenido

    def dibujarEscalaHorizontal(self):
        # Marcas cada 20 km con su distancia (el km 0 lo escribe la salida)
        contenido = ""
        for km in range(0, int(self.longitud) + 1, 20):
            x = self.desplazamiento_x + km * self.escala_x
            contenido += f'  <line x1="{x}" y1="{self.y_base}" x2="{x}" y2="{self.y_base + 6}" stroke="#555555" stroke-width="1"/>\n'
            if km > 0:
                contenido += f'  <text x="{x}" y="{self.y_base + 20}" font-size="12" text-anchor="middle" fill="#555555">{km}</text>\n'
        return contenido

    def dibujarHitos(self):
        # Línea vertical, kilómetro, nombre y altitud de salida, meta y cada hito
        contenido = ""
        for distancia, altitud, nombre, tipo in self.hitos:
            x = self.desplazamiento_x + distancia * self.escala_x
            km = f"{distancia:g}".replace(".", ",")
            if tipo == "meta":
                km += " km"

            contenido += f'  <line x1="{x}" y1="{self.y_linea}" x2="{x}" y2="{self.y_base + 26}" stroke="black" stroke-width="1"/>\n'
            contenido += f'  <text x="{x}" y="{self.y_base + 42}" font-size="14" font-weight="bold" text-anchor="middle">{km}</text>\n'

            if tipo == "salida":
                contenido += self.textoVertical(x - 42, self.y_base, nombre, altitud, 18)
            elif tipo == "meta":
                contenido += self.textoVertical(x + 34, self.y_base, nombre, altitud, 18)
            else:
                contenido += self.textoVertical(x - 5, self.y_linea - 6, nombre, altitud, 15)
        return contenido

    def dibujarDesnivel(self):
        desnivel = f"{self.desnivel:,}".replace(",", ".")
        x = self.svg_width / 2
        y = self.svg_height - 20
        contenido = f'  <text x="{x}" y="{y}" font-size="22" text-anchor="middle">'
        contenido += f'<tspan font-weight="bold">Desnivel positivo:</tspan> {desnivel} m</text>\n'
        return contenido

    def crear_svg(self):
        # Iniciar el contenido SVG
        svg_content = '<?xml version="1.0" encoding="utf-8"?>'
        svg_content += f'<svg width="{self.svg_width}" height="{self.svg_height}" xmlns="http://www.w3.org/2000/svg" font-family="Arial, Helvetica, sans-serif">\n'
        svg_content += f'  <rect width="{self.svg_width}" height="{self.svg_height}" fill="white"/>\n'

        svg_content += self.dibujarEscalaVertical()
        svg_content += self.dibujarPerfil()
        svg_content += self.dibujarEscalaHorizontal()
        svg_content += self.dibujarHitos()
        svg_content += self.dibujarDesnivel()

        # Cerrar la etiqueta SVG
        svg_content += '</svg>'

        # Guardar el contenido SVG en un archivo
        with open("altimetria.svg", "w", encoding="utf-8") as svg_file:
            svg_file.write(svg_content)

        print("SVG generado correctamente con polilínea cerrada y línea de nivel del mar.")


    def getXPath(self, archivoXML, expresionXPath):
        try:
            arbol = ET.parse(archivoXML)
        except IOError:
            print('No se encuentra el archivo ', archivoXML)
            exit()
        except ET.ParseError:
            print("Error procesando en el archivo XML = ", archivoXML)
            exit()

        raiz = arbol.getroot()

        if ('http' in str(raiz.attrib)):
            cadena = expresionXPath.split('/')
            aux = ""
            count = 0
            for palabra in cadena:
                count += 1
                aux += "{http://www.uniovi.es/etapa}" + palabra
                if count != len(cadena):
                    aux = aux + "/"
            expresionXPath = aux

        # Ahora los datos están en el texto de los elementos, no en atributos
        return raiz.findall(expresionXPath)

    def getDatos(self, punto):
        # punto es un elemento con <coordenadas> y <distanciaSalida>
        altitud = float(punto[0][2].text)
        distancia = float(punto[1].text)
        return distancia, altitud

    def cargarDatos(self):
        # El nombre tiene el formato "Origen. Zona a Destino. Zona"
        nombre = self.getXPath("etapaEsquema.xml", "infoEtapa/nombre")[0].text
        origen, destino = nombre.split(" a ", 1)
        self.longitud = float(self.getXPath("etapaEsquema.xml", "infoEtapa/longitud")[0].text)
        self.desnivel = int(self.getXPath("etapaEsquema.xml", "infoEtapa/desnivel")[0].text)

        coord = self.getXPath("etapaEsquema.xml", "recorrido/salida/coordenadas")[0]
        altitud = float(coord[2].text)
        self.datos.append((0.0, altitud))
        self.hitos.append((0.0, altitud, origen.upper(), "salida"))

        coord = self.getXPath("etapaEsquema.xml", "recorrido/meta/coordenadas")[0]
        altitud = float(coord[2].text)
        self.datos.append((self.longitud, altitud))
        self.hitos.append((self.longitud, altitud, destino.upper(), "meta"))

        for punto in self.getXPath("etapaEsquema.xml", "recorrido/puntosAnonimos/puntoAnonimo"):
            distancia, altitud = self.getDatos(punto)
            self.datos.append((distancia, altitud))

        for punto in self.getXPath("etapaEsquema.xml", "recorrido/hitos/puertoMontana"):
            distancia, altitud = self.getDatos(punto)
            self.datos.append((distancia, altitud))
            self.hitos.append((distancia, altitud, "Puerto de " + punto.get("categoria") + " categoría", "hito"))

        for punto in self.getXPath("etapaEsquema.xml", "recorrido/hitos/sprint"):
            distancia, altitud = self.getDatos(punto)
            self.datos.append((distancia, altitud))
            self.hitos.append((distancia, altitud, "Sprint " + punto.get("tipo"), "hito"))

def main():
    nuevoSvg = Svg()

    nuevoSvg.cargarDatos()
    nuevoSvg.ordenarPuntos()
    nuevoSvg.crear_svg()

    print("Creado el archivo: altimetria.svg")

if __name__ == "__main__":
    main()