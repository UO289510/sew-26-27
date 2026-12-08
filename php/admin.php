<?php
    //Declarar el uso estricto de tipos
    declare(strict_types=1);
    //Cargar controladorClasificaciones.php
    require_once 'controladorAdmin.php';
    //Crear instancia de la clase ControladorClasificaciones
    $controlador = new ControladorAdmin();
    //Invocar al metodo para obtener el contenido completo que se incorpora a <main> de Clasificaciones
    $contenidoMain = $controlador->obtenerContenidoMain();
?>

<!DOCTYPE HTML>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>LaVuelta2026: Administración</title>
    <meta name="author" content="Daniel López Fernández">
    <meta name="description" content="Vista de administración de la página web">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <!-- COMPROBAR 
          ENLACES -->
    <link rel="icon" href="../multimedia/favicon.ico">
    <link rel="stylesheet" type="text/css" href="../estilo/estilo.css">
    <link rel="stylesheet" type="text/css" href="../estilo/layout.css">

    <script src="../js/buscador.js" defer></script>
    <script src="../js/menu.js" defer></script>
</head>

<body>

<header>
    <h1><a href="../LaVuelta2026/index.html">La Vuelta 2026</a></h1>        
    <button type="button" aria-label="Abrir menu de navegación" aria-expanded="false">≡</button>
    <nav>
        <a href="../index.html" title="Inicio">Inicio</a>
        <a href="../ciclista.html" title="Ciclista">Ciclista</a>
        <a href="../equipo.html" title="Equipo">Equipo</a>
        <a href="../etapa.html" title="Etapa">Etapa</a>
        <a href="../meteorologia.html" title="Meteorologia">Meteorologia</a>
        <a href="../clasificaciones.php" title="Clasificaciones">Clasificaciones</a>
        <a href="../juegos.html" title="Juegos">Juegos</a>
        <a href="../ayuda.html" title="Ayuda">Ayuda</a>
    </nav>
</header>

<nav aria-label="migas">
    <ol>
        <li><a href="../LaVuelta2026/index.html"> Inicio </a></li>
        <li> >> </li>
        <li> Admin </li>
    </ol>
</nav>
<div>
    <search aria-label="Buscador">
        <label for="busqueda"><img src="../multimedia/buscador.png" alt="icono lupa" /></label>
        <input type="search" id="busqueda" aria-label="Buscar" placeholder="Buscar…" />
    </search>
    
    <a href="php/admin.php" title="Admin"><img src="../multimedia/admin.png" alt="icono admin" width="16" height="16">Admin</a>
</div>

<main>
    <!--Muestra el resultado obtenido de la invocación del método obtenerContenidoMain() de la Clase ControladorClasificaciones-->
    <?= $contenidoMain ?>
</main>

<footer>
    <p>Daniel López Fernández</p>
    <address><a href="mailto:UO289510@uniovi.es">UO289510@uniovi.es</a></address>
</footer>

</body>
</html>
