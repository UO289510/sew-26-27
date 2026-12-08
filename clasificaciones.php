<?php 
declare(strict_types=1);
require_once '../php/controladorClasificaciones.php';

$controlador = new ControladorClasificaciones();
$contenidoMain = $controlador->obtenerContenidoMain();

?>

<!DOCTYPE HTML>

<html lang="es">
<head>
    <!-- Datos que describen el documento -->
    <meta charset="UTF-8" />
    <title>LaVuelta2026: Clasificaciones</title>

    <meta name="author" content="Daniel López Fernández" />
    <meta name="description" content="Documento Clasificaciones del proyecto LaVuelta2026" />

    <meta name ="viewport" content ="width=device-width, initial-scale=1.0" />

    <!--Enlace a las hojas de estilo-->
    <link rel="stylesheet" type="text/css" href="estilo/estilo.css" />
    <link rel="stylesheet" type="text/css" href="estilo/layout.css" />
    <link rel="icon" href="multimedia/favicon.ico">
    <script src="js/menu.js" defer> </script>
    <script src="js/buscador.js" defer> </script>
</head>

<body>
   <!-- contenido de clasificaciones.html  -->
        <header>
        <h1><a href="index.html">La Vuelta 2026</a></h1>        
        <button type="button" aria-label="Abrir menu de navegación" aria-expanded="false">≡</button>
        <nav>
            <a href="index.html" title="Inicio">Inicio</a>
            <a href="ciclista.html" title="Ciclista">Ciclista</a>
            <a href="equipo.html" title="Equipo">Equipo</a>
            <a href="etapa.html" title="Etapa">Etapa</a>
            <a href="meteorologia.html" title="Meteorologia">Meteorologia</a>
            <a href="clasificaciones.php" aria-current="page" title="Clasificaciones">Clasificaciones</a>
            <a href="juegos.html" title="Juegos">Juegos</a>
            <a href="ayuda.html" title="Ayuda">Ayuda</a>
        </nav>
    
    </header>

    <!-- HERRAMIENTAS -->
    <div>
        <search aria-label="Buscador">
            <label for="busqueda"><img src="multimedia/buscador.png" alt="icono lupa" /></label>
            <input type="search" id="busqueda" aria-label="Buscar" placeholder="Buscar…" />
        </search>
    
        <a href="php/admin.php" title="Admin"><img src="multimedia/admin.png" alt="icono admin" width="16" height="16">Admin</a>
    </div>

    <nav aria-label="migas">
        <ol>
            <li><a href="index.html"> Inicio </a></li>
            <li> >> </li>
            <li> Ayuda </li>
        </ol>
    </nav>
    
    <main>
        <?= $contenidoMain ?>
    </main>

    <footer>
        <p>Daniel López Fernández</p>
        <address><a href="mailto:UO289510@uniovi.es">UO289510@uniovi.es</a></address>
    </footer>

</body>
</html>