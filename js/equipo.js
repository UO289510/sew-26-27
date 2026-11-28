class Ciclista {

    #dorsal;
    #nacionalidad;
    #nombre;
    #apellidos;
    #fecha_nacimiento;

    // Recibe todos los datos del ciclista
    constructor(dorsal, nacionalidad, nombre, apellidos, fecha_nacimiento) {
        this.#dorsal = dorsal;
        this.#nacionalidad = nacionalidad;
        this.#nombre = nombre;
        this.#apellidos = apellidos;
        this.#fecha_nacimiento = fecha_nacimiento;
    }

    // Devuelve el nombre completo del ciclista (Nombre - Apellidos)
    getNombreCompleto() {
        return this.#nombre + " - " + this.#apellidos;
    }

    // Devuelve la dorsal del ciclista
    getDorsal() {
        return this.#dorsal;
    }

    // Devuelve fecha de nacimiento y nacionalidad (fecha, nacionalidad)
    getInformacionAdicional() {
        return this.#fecha_nacimiento+", "+this.#nacionalidad;
    }
}


class Equipo {

    #nombre;
    #codigoUCI;
    #pais;
    #gerente;
    #categoria;
    #direccionWeb;

    #alineacion = [];

    constructor(nombre, codigoUCI, pais) {
        this.#nombre = nombre;
        this.#codigoUCI = codigoUCI;
        this.#pais = pais;
        this.#rellenarAtributos();
    }

    #rellenarAtributos() {
        this.#gerente = "Marc Madiot";
        this.#categoria = "UCI WorldTeam"
        this.#direccionWeb = "https://www.equipecycliste-groupama-fdj.fr/";
    }

    datosBasicos() {
        return this.#nombre+" - "+this.#codigoUCI;
    }

    getPais() {
        return this.#pais;
    }

    getInformacionSecundaria() {
        return "<ul>"
                +"<li>"+this.#gerente+"</li>"
                +"<li>"+this.#categoria+"</li>"
                +"</ul>";
    }

    getPaginaWeb() {
        
        let enlace = document.createElement("a");
        enlace.href="https://www.lavuelta.es/es/equipo/GFC/groupama-fdj-united";
        enlace.textContent = "Ficha Oficial del Equipo";
        document.querySelector("main section:first-of-type").appendChild(enlace);
    }

    // lee los datos del JSON y obtiene los datos de un equipo especifico
    async leerEquipo() {
        const content = await fetch("js/lavuelta.json");
        const datos = await content.json();

        const datosEquipo = datos.equipos.find((equipo) => equipo.codigo_uci === this.#codigoUCI);
        this.alinearCiclistas(datosEquipo);
    }

    // Trata la información leida del JSON y almacena los ciclistas
    alinearCiclistas(equipo) {

        equipo.corredores.forEach(element => {
            
            var dorsal = element.dorsal;
            var nacionalidad = element.nacionalidad;
            var nombre = element.nombre;
            var apellidos = element. apellidos;
            var fecha_nacimiento = element.fecha_nacimiento;

            var ciclista = new Ciclista(dorsal, nacionalidad, nombre, apellidos, fecha_nacimiento);
            this.#alineacion.push(ciclista);
        });

        this.mostrarAlineacion();
    }

    // Incluye la información de los ciclistas en el documento HTML
    mostrarAlineacion() {

        this.#alineacion.forEach(element => {

            const article = document.createElement("article");
            const nombre = document.createElement("h3");
            nombre.textContent = element.getNombreCompleto();
            
            const imagen = document.createElement("img");
            imagen.src = "multimedia/cycling-icon.ico";
            imagen.alt = "ICONO CICLISTA";
            imagen.width="128";
            imagen.height="128";

            const dorsal = document.createElement("p");
            dorsal.textContent = element.getDorsal();

            const datos = document.createElement("p");
            datos.textContent = element.getInformacionAdicional();

            article.appendChild(nombre);
            article.appendChild(imagen);
            article.appendChild(dorsal);
            article.appendChild(datos);

            document.querySelector("main section:nth-of-type(2)").insertAdjacentElement("beforeend", article);
        });

    }

}

const equipo = new Equipo("Groupama-FDJ United", "GFC", "Francia");

let contenido = document.createElement("section");

let titulo = document.createElement("h3");
titulo.textContent = equipo.datosBasicos();

contenido.appendChild(titulo);

contenido.insertAdjacentHTML("beforeend", equipo.getInformacionSecundaria());

document.querySelector("main h2").insertAdjacentElement("afterend", contenido);

equipo.getPaginaWeb();

equipo.leerEquipo();
