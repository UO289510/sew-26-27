class Formulario {

    #puntuacion;
    #dureza;
    #descripcion;
    #usuario;

    constructor() {
        this.#puntuacion=0;
        this.#dureza = "";
        this.#descripcion = "";
        this.#usuario = "";

        const boton = document.querySelector('button[type="submit"]');
        boton.addEventListener("click", this.#analizar.bind(this));
    }

    #analizar(event) {
        event.preventDefault();
        const form = event.target.closest("form");
        
        this.#usuario = form.querySelector('input[name="nombreParticipante"]').value;
        this.#dureza = form.querySelector('input[name="durezaEtapa"]').value;
        this.#descripcion = form.querySelector('textarea[name="descripcionEtapa"]').value;
    
        if (form.querySelector('input[name="numeroEtapa"]').value === "5") {
            this.#puntuacion++;
        }
        if (form.querySelector('input[name="fechaEtapa"]').value === "2026-08-26") {
            this.#puntuacion++;
        }
        if (form.querySelector('select[name="salidaEtapa"]').value === "Falset") {
            this.#puntuacion++;
        }
        if (form.querySelector('select[name="llegadaEtapa"]').value === "Roquetes") {
            this.#puntuacion++;
        }

        const tipo = form.querySelector('input[name="tipoEtapa"]:checked');
        if (tipo && tipo.id === "tipoMediaMontana") {                                
            this.#puntuacion++;
        }
        
        const hitosCorrectos = {
            hitoPuerto: true,                                                        
            hitoPuertoEspecial: false,
            hitoSprintIntermedio: true,
            hitoSprintBonificado: false,
            hitoNinguno: false
        };
        const hitosOk = Object.entries(hitosCorrectos).every(([nombre, esperado]) =>
            form.querySelector(`input[name="${nombre}"]`).checked === esperado
        );
        if (hitosOk) {
            this.#puntuacion++;
        }

        if (form.querySelector('input[name="longitudEtapa"]').value === "173") {
            this.#puntuacion++;
        }
        if (form.querySelector('input[name="desnivelEtapa"]').value === "1690") {
            this.#puntuacion++;
        }

        this.#calificar();

    }

    #calificar() {
        const anterior = document.querySelector("form + p");
        if(anterior) {
            anterior.remove();
        }

        const parrafo = document.createElement("p");
        parrafo.textContent = this.#usuario + " has obtenido " + this.#puntuacion + " puntos"
                                + " la dureza que has asignado a la etapa es " + this.#dureza 
                                + " y tu descripción " + this.#descripcion;
        
        const form = document.querySelector("form");
        form.insertAdjacentElement("afterend", parrafo);
    }

}

const formulario = new Formulario();