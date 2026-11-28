class Ciudad {

    #nombre;
    #pais;
    #gentilicio;
    #poblacion;
    #centro_lat;
    #centro_long;
    #apiKey;

    constructor(nombre, pais, gentilicio) {
        this.#nombre=nombre;
        this.#pais=pais;
        this.#gentilicio=gentilicio;
        this.#rellenarAtributos();
        this.#apiKey="1e0609232f75b9157771534791675217";
    }

    #rellenarAtributos() {
        this.#poblacion = 2890;
        this.#centro_lat = 41.14619;
        this.#centro_long = 0.82008; 
    }

    getCiudad() {
        return this.#nombre;
    }

    getPais() {
        return this.#pais;
    }

    getInformacionSecundaria() {
        return "<ul> <li> Gentilicio: "+this.#gentilicio+"</il> <li> Población: "+this.#poblacion;
    }

    escribeCoordenadas() {
        let coordenadas = document.createElement("p");
        coordenadas.textContent = "Latitud: "+this.#centro_lat+" - Longitud: "+this.#centro_long;
        document.querySelector("main section:first-of-type").appendChild(coordenadas);
    }    

    getMetereologia() {
        
        var url = "https://api.openweathermap.org/data/2.5/weather?q=Falset&mode=xml&units=metric&lang=es&APPID=" + this.#apiKey;
        $.ajax({
            dataType:"xml",
            url:url,
            method: 'GET',
            success: (datos) => {
                this.#procesarXML(datos);
            }
        });
    }

    #procesarXML(datos) {

        const hora = (iso) => new Date(iso + "Z").toLocaleTimeString("es-ES",
            { hour: "2-digit", minute: "2-digit" });

        const hoy = new Date().toLocaleDateString("es-ES",
            { day: "2-digit", month: "2-digit", year: "numeric" });

        const weatherIcon = $('weather', datos).attr("icon");

        const tempActual = $('temperature', datos).attr("value");
        const tempUnit = $('temperature', datos).attr("unit");
        const sensTermica = $('feels_like', datos).attr("value");
        const sensTermicaUnit = $('feels_like', datos).attr("unit");
        const humidity = $('humidity', datos).attr("value");
        const humidityUnit = $('humidity', datos).attr("unit");
        const atmosPress = $('pressure', datos).attr("value");
        const atmosPressUnit = $('pressure', datos).attr("unit");
        const windSpeed = $('speed', datos).attr("value");
        const windSpeedUnit = $('speed', datos).attr("unit");
        const windDir = $('direction', datos).attr("value");
        const amanecer = hora($('sun', datos).attr("rise"));
        const atardecer = hora($('sun', datos).attr("set"));

        const section = document.createElement("section");

        const encabezado = document.createElement("h3");
        encabezado.textContent = "El tiempo meteorológico hoy (" + hoy + ")";
        section.appendChild(encabezado);

        const icono = document.createElement("img");
        icono.src = "https://openweathermap.org/img/wn/" + weatherIcon + "@2x.png";
        icono.alt = "Icono del tiempo actual";
        section.appendChild(icono);

        const datosLista = [
            "Temperatura: " + tempActual + " " + tempUnit,
            "Sensación térmica: " + sensTermica + " " + sensTermicaUnit,
            "Humedad: " + humidity + " " + humidityUnit,
            "Presión atmosférica: " + atmosPress + " " + atmosPressUnit,
            "Velocidad del viento: " + windSpeed + " " + windSpeedUnit,
            "Dirección del viento: " + windDir + "°",
            "Salida del sol: " + amanecer,
            "Puesta del sol: " + atardecer
        ];

        const lista = document.createElement("ul");
        datosLista.forEach((texto) => {
            const elemento = document.createElement("li");
            elemento.textContent = texto;
            lista.appendChild(elemento);
        });
        section.appendChild(lista);

        document.querySelector("main").appendChild(section);


    }

}   

const ciudad = new Ciudad("Falset", "España", "Falsetense");

let contenido = document.createElement("section");

let titulo = document.createElement("h3");
titulo.textContent = ciudad.getCiudad() + " - " + ciudad.getPais();

contenido.appendChild(titulo);

contenido.insertAdjacentHTML("beforeend", ciudad.getInformacionSecundaria());

document.querySelector("main").appendChild(contenido);

ciudad.escribeCoordenadas();

ciudad.getMetereologia();