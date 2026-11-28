import xml.etree.ElementTree as ET

class Kml(object):

    def __init__(self):
        self.raiz = ET.Element('kml', xmlns="http://www.opengis.net/kml/2.2")
        self.doc = ET.SubElement(self.raiz, 'Document')
        self.coordenadas = ""
        self.salida = ""
        self.meta = ""
        self.puntos = []    # (distancia a la salida, "long,lat,alt") de hitos y puntos anonimos


    def addPunto(self, nombre, longitud, latitud, altitud, modoAltitud, color):
        pm = ET.SubElement(self.doc, 'Placemark')
        ET.SubElement(pm,'name').text = '\n' + nombre + '\n'
        punto = ET.SubElement(pm,'Point')
        ET.SubElement(punto,'altitudeMode').text = '\n' + modoAltitud + '\n'
        ET.SubElement(punto,'coordinates').text = '\n{},{},{}\n'.format(longitud,latitud,altitud)

        estilo = ET.SubElement(pm, 'Style')
        icono = ET.SubElement(estilo, 'IconStyle')
        ET.SubElement(icono, 'color').text = '\n' + color + '\n'


    def addLineString(self, numero, extrude, tesela, listaCoordenadas, modoAltitud, color, ancho):
        ET.SubElement(self.doc,'name').text = '\n' + numero + '\n'
        pm = ET.SubElement(self.doc,'Placemark')
        ls = ET.SubElement(pm, 'LineString')
        ET.SubElement(ls,'extrude').text = '\n' + extrude + '\n'
        ET.SubElement(ls,'tessellation').text = '\n' + tesela + '\n'
        ET.SubElement(ls,'coordinates').text = '\n' + listaCoordenadas + '\n'
        ET.SubElement(ls,'altitudeMode').text = '\n' + modoAltitud + '\n'

        estilo = ET.SubElement(pm, 'Style')
        linea = ET.SubElement(estilo, 'LineStyle')
        ET.SubElement (linea, 'color').text = '\n' + color + '\n'
        ET.SubElement (linea, 'width').text = '\n' + ancho + '\n'

    def escribir(self, nombreArchivoKML):
        arbol = ET.ElementTree(self.raiz)
        arbol.write(nombreArchivoKML, encoding='utf-8', xml_declaration=True)

    def ver(self):
        """
        Muestra el archivo KML. Se utiliza para depurar
        """
        print("\nElemento raiz = ", self.raiz.tag)

        if self.raiz.text != None:
            print("Contenido = "    , self.raiz.text.strip('\n')) #strip() elimina los '\n' del string
        else:
            print("Contenido = "    , self.raiz.text)

        print("Atributos = "    , self.raiz.attrib)

        # Recorrido de los elementos del árbol
        for hijo in self.raiz.findall('.//'): # Expresión XPath
            print("\nElemento = " , hijo.tag)
            if hijo.text != None:
                print("Contenido = ", hijo.text.strip('\n')) #strip() elimina los '\n' del string
            else:
                print("Contenido = ", hijo.text)
            print("Atributos = ", hijo.attrib)

    def getXPath(self,archivoXML, expresionXPath):
        try:
            arbol = ET.parse(archivoXML)
        except IOError:
            print('No se encuentra el archivo ', archivoXML)
            exit()
        except ET.parseError:
            print("Error procesando en el archivo XML = ", archivoXML)
            exit()

        raiz = arbol.getroot()

        if('http' in str(raiz.attrib)):
            cadena = expresionXPath.split('/')
            aux=""
            count=0
            for palabra in cadena:
                count+=1
                aux += "{http://www.uniovi.es/etapa}"+palabra
                if(count!=len(cadena)):
                    aux = aux+"/"
            expresionXPath=aux

        # Ahora los datos están en el texto de los elementos, no en atributos
        return raiz.findall(expresionXPath)

    def getCoordenadas(self, coord):
        # coord es un elemento <coordenadas>: longitudGeo, latitudGeo, altitud
        long = float(coord[0].text)
        lat = float(coord[1].text)
        alt = float(coord[2].text)
        return long, lat, alt

    def cargarSalida(self):
        coord = self.getXPath("etapaEsquema.xml", "recorrido/salida/coordenadas")[0]
        long, lat, alt = self.getCoordenadas(coord)

        self.addPunto("Salida", long, lat, alt, 'absolute', 'ff0000ff')

        self.salida = ""+str(long)+","+str(lat)+","+str(alt)+"\n"

    def cargarMeta(self):
        coord = self.getXPath("etapaEsquema.xml", "recorrido/meta/coordenadas")[0]
        long, lat, alt = self.getCoordenadas(coord)

        self.addPunto("Meta", long, lat, alt, 'absolute', 'ff0000ff')

        self.meta = ""+str(long)+","+str(lat)+","+str(alt)

    def cargarPuntos(self, xpath, nombre, color):
        # Sirve para puntos anonimos, puertos de montaña y sprints:
        # cada uno tiene <coordenadas> y <distanciaSalida>
        for punto in self.getXPath("etapaEsquema.xml", xpath):
            long, lat, alt = self.getCoordenadas(punto[0])
            distancia = float(punto[1].text)

            self.addPunto(nombre, long, lat, alt, 'absolute', color)
            self.puntos.append((distancia, ""+str(long)+","+str(lat)+","+str(alt)+"\n"))

    def ordenarRecorrido(self):
        # Salida, el resto de puntos ordenados por distancia a la salida, y meta
        self.puntos.sort()
        self.coordenadas = self.salida
        for distancia, coord in self.puntos:
            self.coordenadas += coord
        self.coordenadas += self.meta

def main():
    nombreKML = "etapa.kml"

    nuevoKML = Kml()

    # Colores en formato KML aabbggrr
    nuevoKML.cargarSalida()                                                                        # rojo
    nuevoKML.cargarPuntos("recorrido/puntosAnonimos/puntoAnonimo", "Punto anonimo", "ff00ffff")    # amarillo
    nuevoKML.cargarPuntos("recorrido/hitos/puertoMontana", "Puerto de montaña", "ff00ff00")        # verde
    nuevoKML.cargarPuntos("recorrido/hitos/sprint", "Sprint", "ffff0000")                          # azul
    nuevoKML.cargarMeta()                                                                          # rojo

    nuevoKML.ordenarRecorrido()

    nuevoKML.addLineString("Recorrido","1","1",
                            nuevoKML.coordenadas,'absolute',
                            '#ff0000ff', "5")

    nuevoKML.ver()

    nuevoKML.escribir(nombreKML)
    print("Creado el archivo: ", nombreKML)

if __name__ == "__main__":
    main()