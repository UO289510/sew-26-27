class Noticias {

    #busqueda;
    #url;
    #apiKey;

    constructor() {
        this.#busqueda = '"Vuelta Ciclista" + "2026" + "Groupama-FDJ United"';
        this.#url = "https://api.thenewsapi.com/v1/news/all";
        this.#apiKey = "AisHTjhAerdyXtnwJ0wHDGDulqPlUs6AWaQ35S5s";
    }

    async buscar() {
        const parametros = new URLSearchParams({
            api_token: this.#apiKey,
            search: this.#busqueda,
            language: "es",
            limit: 3
        });

        try {
            const respuesta = await fetch(this.#url + "?" + parametros.toString());
            const datos = await respuesta.json();
            this.#procesarInformacion(datos);
        } catch (error) {
            console.error("No se han podido obtener las noticias", error);
        }
    }

    #procesarInformacion(datos) {
        const seccion = document.createElement("section");

        const encabezado = document.createElement("h2");
        encabezado.textContent = "Noticias";
        seccion.appendChild(encabezado);

        datos.data.forEach((noticia) => {
            const articulo = document.createElement("article");

            const titular = document.createElement("h3");
            titular.textContent = noticia.title;
            articulo.appendChild(titular);

            const entradilla = document.createElement("p");
            entradilla.textContent = noticia.description || noticia.snippet || "";
            articulo.appendChild(entradilla);

            const parrafoEnlace = document.createElement("p");
            const enlace = document.createElement("a");
            enlace.href = noticia.url;
            enlace.target = "_blank";
            enlace.textContent = "Fuente: " + noticia.source;
            parrafoEnlace.appendChild(enlace);
            articulo.appendChild(parrafoEnlace);

            seccion.appendChild(articulo);
        });

        document.querySelector("main").appendChild(seccion);
    }
}

var noticias = new Noticias();
noticias.buscar();