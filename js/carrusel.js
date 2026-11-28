class Carrusel {

    #busqueda;
    #actual;
    #maximo;
    #fotos = [];

    constructor() {
        this.#busqueda = "&tags=lavuelta,vueltaespana,lavuelta2026&tagmode=any&format=json";
        this.#actual = 0;
        this.#maximo = 5;
        this.#getFotografias();
    }

    #getFotografias() {
        var flickrAPI = "https://www.flickr.com/services/feeds/photos_public.gne?jsoncallback=?" + this.#busqueda;
        $.ajax({
            dataType: "json",
            url: flickrAPI,
            method: 'GET',
            success: (datos) => {
                this.#procesarJSONFotografias(datos);
            },
            error: function(){
                console.error("Error al consultar la API de Flickr");
            }
        });
    }


    #procesarJSONFotografias(datos) {

        var content = datos.items;

        var total = Math.min(this.#maximo, content.length);
        if (total === 0) {
            console.warn("Flickr no ha devuelto fotografías para esa búsqueda");
            return;
        }

        for(let i=0; i<total; i++){
            this.#fotos[i] = {
                author: content[i].author,
                author_id: content[i].author_id,
                date_taken: content[i].date_taken,
                description: content[i].description,
                link: content[i].link,
                media: content[i].media.m.replace("_m","_z"),
                published: content[i].published,
                tags: content[i].tags,
                title: content[i].title
            };
        }
        this.#mostrarFotografias();
    }

    #mostrarFotografias() {
        var article = document.createElement("article");
        var title = document.createElement("h2");
        title.textContent = "Instantáneas de LaVuelta";
        article.appendChild(title);

        var image = document.createElement("img");
        image.src = this.#fotos[this.#actual].media;
        image.alt = this.#fotos[this.#actual].title;
        article.appendChild(image);

        $("main").append(article);

        setInterval(this.#cambiarFotografia.bind(this), 3000);
    }

    #cambiarFotografia() {
        this.#actual++;
        if(this.#actual >= this.#fotos.length) {
            this.#actual = 0;
        }

        $("main article h2 + img").attr("src", this.#fotos[this.#actual].media);
        $("main article h2 + img").attr("alt", this.#fotos[this.#actual].title);
    }

}

var carrusel = new Carrusel();