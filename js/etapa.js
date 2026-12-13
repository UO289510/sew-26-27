class Etapa {

    #xml;
    #doc;
    #ultimaSeccion;

    constructor() {
        this.#xml = null;
        $("#archivoXML").on("change", this.cargarArchivo.bind(this));
    }

    cargarArchivo(evento) {
        const archivo = evento.target.files[0];
        if (!archivo) {
            return;
        }
        const lector = new FileReader();
        lector.onload = () => {
            this.#xml = lector.result;
            this.procesarXML();
        };
        lector.readAsText(archivo);
    }

    procesarXML() {
        this.#doc = $($.parseXML(this.#xml));
        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();
        this.limpiarSelector();

        var mapa = new CargadorKML();
        mapa.leerArchivoKML();

    }

    actualizarTitulo() {
        const info = this.#doc.find("infoEtapa");
        const numero = info.children("numero").text();
        const salida = info.children("origen").text();
        const meta = info.children("destino").text();
        const fecha = info.children("fecha").text().split("-").reverse().join("/");
        $("main h2").first().text("Etapa " + numero + ": " + salida + " a " + meta + " (" + fecha + ")");
    }

    generarInformacionGeneral() {
        const info = this.#doc.find("infoEtapa");
        const conUnidad = (nombre) => info.children(nombre).text() + " " + info.children(nombre).attr("unidad");
        const coordenadas = (selector) => {
            const c = this.#doc.find(selector);
            return "latitud " + c.children("latitudGeo").text() +
                ", longitud " + c.children("longitudGeo").text() +
                ", altitud " + c.children("altitud").text() + " m";
        };

        const seccion = document.createElement("section");

        const encabezado = document.createElement("h3");
        encabezado.textContent = "Datos";
        seccion.appendChild(encabezado);

        const datos = [
            "Longitud: " + conUnidad("longitud"),
            "Desnivel: " + conUnidad("desnivel"),
            "Tiempo del ganador: " + info.children("tiempoGanador").text(),
            "Coordenadas de la salida: " + coordenadas("recorrido > salida > coordenadas"),
            "Coordenadas de la meta: " + coordenadas("recorrido > meta > coordenadas")
        ];
        const lista = document.createElement("ul");
        datos.forEach((texto) => {
            const li = document.createElement("li");
            li.textContent = texto;
            lista.appendChild(li);
        });
        seccion.appendChild(lista);

        const referencias = document.createElement("h4");
        referencias.textContent = "Referencias";
        seccion.appendChild(referencias);

        const listaRef = document.createElement("ul");
        this.#doc.find("referencias > referencia").each((i, ref) => {
            const li = document.createElement("li");
            const enlace = document.createElement("a");
            enlace.href = $(ref).attr("url");
            enlace.target = "_blank";
            enlace.textContent = $(ref).text();
            li.appendChild(enlace);
            listaRef.appendChild(li);
        });
        seccion.appendChild(listaRef);

        $("main h2").first().after(seccion);
        this.#ultimaSeccion = $(seccion);
    }

    generarClasificaciones() {
        const seccion = document.createElement("section");

        const encabezado = document.createElement("h3");
        encabezado.textContent = "Clasificaciones";
        seccion.appendChild(encabezado);

        const tipos = [
            ["clasificacionEtapa", "Clasificación de la etapa"],
            ["clasificacionGeneral", "Clasificación general"],
            ["clasificacionEquipos", "Clasificación general por equipos"]
        ];

        tipos.forEach(([etiqueta, titulo]) => {
            const h4 = document.createElement("h4");
            h4.textContent = titulo;
            seccion.appendChild(h4);

            const lista = document.createElement("ol");
            const clasificacion = this.#doc.find(etiqueta);
            ["primero", "segundo", "tercero"].forEach((puesto) => {
                const p = clasificacion.children(puesto);
                const diferencia = p.children("diferencia").text();
                const li = document.createElement("li");
                li.textContent = p.children("nombre").text() + (diferencia ? " (" + diferencia + ")" : "");
                lista.appendChild(li);
            });
            seccion.appendChild(lista);
        });

        this.#ultimaSeccion.after(seccion);
        this.#ultimaSeccion = $(seccion);
    }

    generarMultimedia() {
        const ruta = (r) => r.replace(/^\.\.\//, "");

        const seccion = document.createElement("section");

        const encabezado = document.createElement("h3");
        encabezado.textContent = "Multimedia";
        seccion.appendChild(encabezado);

        this.#doc.find("galeriaFotos > foto").each((i, f) => {
            const img = document.createElement("img");
            img.src = ruta($(f).attr("archivo"));
            img.alt = $(f).attr("descripcion");
            seccion.appendChild(img);
        });

        this.#doc.find("galeriaVideos > video").each((i, v) => {
            const video = document.createElement("video");
            video.src = ruta($(v).attr("archivo"));
            video.controls = true;
            video.setAttribute("aria-label", $(v).attr("descripcion"));
            seccion.appendChild(video);
        });

        this.#doc.find("galeriaAudios > audio").each((i, a) => {
            const audio = document.createElement("audio");
            audio.src = ruta($(a).attr("archivo"));
            audio.controls = true;
            audio.setAttribute("aria-label", $(a).attr("descripcion"));
            seccion.appendChild(audio);
        });

        this.#ultimaSeccion.after(seccion);
        this.#ultimaSeccion = $(seccion);
    }

    generarAltimetria() {
        const seccion = document.createElement("section");

        const encabezado = document.createElement("h3");
        encabezado.textContent = "Altimetría";
        seccion.appendChild(encabezado);

        const img = document.createElement("img");
        img.src = "xml/altimetria.svg";
        img.alt = "Gráfico de altimetría de la etapa";
        seccion.appendChild(img);

        this.#ultimaSeccion.after(seccion);
        this.#ultimaSeccion = $(seccion);
    }

    limpiarSelector() {
        $("label[for='archivoXML']").remove();
        $("#archivoXML").remove();
    }
}

class CargadorKML {

    #ruta_kml;
    #xml;
    #puntos_kml;
    #salida;

    constructor() {
        this.#ruta_kml = "xml/etapa.kml";
        this.#xml = null;
        this.#puntos_kml = [];
        this.#salida = null;
    }

    async leerArchivoKML() {
        try {
            const respuesta = await fetch(this.#ruta_kml);
            this.#xml = await respuesta.text();
            this.#procesarArchivoKML();
            this.#insertarCapaKML();
        } catch(error) {
            console.errror("No se ha podido leer el archivo KML", error);
        }
    }

    #procesarArchivoKML() {
        const kml = new DOMParser().parseFromString(this.#xml, "application/xml");

        let nodos = kml.querySelectorAll("LineString coordinates");
        if(nodos.length === 0) {
            nodos = kml.querySelectorAll("coordinates");
        }

        this.#puntos_kml = [];

        nodos.forEach((nodo) => {
            nodo.textContent.trim().split(/\s+/).forEach((punto) => {
                const [longitud, latitud] = punto.split(",").map(Number);
                if(!isNaN(latitud) && !isNaN(longitud)) {
                    this.#puntos_kml.push([latitud, longitud]);
                }
            });
        });
        this.#salida = this.#puntos_kml[0];
    }

    #insertarCapaKML() {
        if(!this.#salida) {
            console.warn("El KML no contiene puntos");
            return;
        }

        const encabezado = document.createElement("h3");
        encabezado.textContent = "Mapa dinámico";
        $("main").append(encabezado);
        
        const contenedor = document.createElement("div");
        $("main").append(contenedor);
    
        const mapa = L.map(contenedor).setView(this.#salida,10);

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom:19,
            attribution: "&copy; OpenStreetMap contributors"
        }).addTo(mapa);

        L.marker(this.#salida).addTo(mapa);

        const recorrido = L.polyline(this.#puntos_kml, {color: "red"}).addTo(mapa);
        mapa.fitBounds(recorrido.getBounds());

    }
}

const etapa = new Etapa();