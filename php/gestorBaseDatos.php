<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';



class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    /* Declaración de atributos de la clase */
    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        $this->server = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW";
        $this->database = "lavuelta2026";
    }
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4");
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = __DIR__ . "/scripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }

    /* Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    /* Requiere control de excepciones y finally */
    public function crearBaseDatos(): string
    {
        $conexion = null;
        try {
            $sql = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();
            $conexion->multi_query($sql);
            while($conexion->more_results()) {
                $conexion->next_result();
            }
            return "Base de datos creada correctamente";
        } catch(Exception $e) {
            return "Error al crear la base de datos: " . $e->getMessage();
        } finally {
            $conexion?->close();
        }
    }

    /* Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    /* Requiere control de excepciones y finally */
    public function borrarBaseDatos(): string
    {
        $conexion = null;
        try {
            $sql = $this->leerScriptSQL("borrarBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();
            $conexion->multi_query($sql);
            while($conexion->more_results()) {
                $conexion->next_result();
            }
            return "Base de datos borrada correctamente";
        } catch(Exception $e) {
            return "Error al borrar la base de datos: " . $e->getMessage();
        } finally {
            $conexion?->close();
        }
    }
    
    /* Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    /* Es necesario rereactivar las claves foráneas antes de finalizar el método */ 
    /* Requiere control de excepciones y finally */
    public function inicializarBaseDatos(): string
    {
        $conexion = null;
        try {
            $sql = $this->leerScriptSQL("reinicializarBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();
            $conexion->multi_query($sql);
            while($conexion->more_results()) {
                $conexion->next_result();
            }
            $conexion->query("SET FOREIGN_KEY_CHECKS = 1");
            return "Base de datos reinicializada correctamente";
        } catch(Exception $e) {
            return "Error al reinicializar la base de datos: " . $e->getMessage();
        } finally {
            $conexion?->close();
        }
    }
    
    /* Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    /* Requiere control de excepciones y finally */
    public function cargarCSV(): string
    {
        $conexion = null;
        $consulta = null;    
        $archivo = null;

        try {
            $sql = $this->leerScriptSQL("insertarEtapa.sql");
            $conexion = $this->conectarBaseDatos();
            $consulta = $conexion->prepare($sql);

            $archivo = fopen(__DIR__ . "/etapas.csv", "r");
            if($archivo === false) {
                throw new Exception("No se puede abrir etapas.csv");
            }

            fgetcsv($archivo, null, ";", '"', "\\");

            $total = 0;
            while(($fila = fgetcsv($archivo, null, ";", '"', "\\")) !== false) {
                if($fila === [null]) {
                    continue;
                }
                $consulta->execute([
                    (int) $fila[0],   // etapa
                    $fila[1],         // fecha
                    $fila[2],         // salida
                    $fila[3],         // llegada
                    (float) $fila[4]  
                ]);
                $total++;
            }
            return "Etapas cargadas: " . $total;
        } catch (Exception $e) {
            return "Error al cargar las etapas: " . $e->getMessage();
        } finally {
            if($archivo) {
                fclose($archivo);
            }
            $consulta?->close();
            $conexion?->close();
        }

    }

    /* Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    /* Requiere control de excepciones y finally */
    public function cargarJSON(): string
    {
        $conexion = null;
        $consultaEquipo = null;
        $consultaCorredor = null;
        try {
            $contenido = file_get_contents(__DIR__ . "/../js/lavuelta.json");
            if($contenido === false) {
                throw new Exception("No se puede leer lavuelta.json");
            }
            $datos = json_decode($contenido, true, 512, JSON_THROW_ON_ERROR);

            $conexion = $this->conectarBaseDatos();
            $consultaEquipo = $conexion->prepare($this->leerScriptSQL("insertarEquipo.sql"));
            $consultaCorredor = $conexion->prepare($this->leerScriptSQL("insertarCorredor.sql"));

            $idEquipo = 0;
            $total = 0;
            foreach($datos["equipos"] as $equipo) {
                $idEquipo++;
                $consultaEquipo->execute([$idEquipo, $equipo["codigo_uci"], $equipo["nombre"]]);

                foreach($equipo["corredores"] as $corredor) {
                    $consultaCorredor->execute([
                        $corredor["dorsal"],
                        $corredor["nombre"] . " " . $corredor["apellidos"],
                        $corredor["nacionalidad_codigo"],
                        $idEquipo
                    ]);
                    $total++;
                }
            }
            return "Equipos cargados: " . $idEquipo . ". Corredores cargados: " . $total;
        } catch(Exception $e) {
            return "Error al cargar el JSON: " . $e->getMessage();
        } finally {
            $consultaEquipo?->close();
            $consultaCorredor?->close();
            $conexion?->close();
        }
    }

    /* Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    /* Requiere control de excepciones y finally */
    public function cargarXML(): string
    {
        $conexion = null;
        $consulta = null;
        try {
            $contenido = file_get_contents(__DIR__ . "/abandonos.xml");
            if($contenido === false) {
                throw new Exception("No se puede leer abandonos.xml");
            }
            $xml = new SimpleXMLElement($contenido);

            $conexion = $this->conectarBaseDatos();
            $consulta = $conexion->prepare($this->leerScriptSQL("insertarAbandono.sql"));

            $total = 0;
            foreach($xml->etapa as $etapa) {
                foreach($etapa->abandono as $abandono) {
                    $consulta->execute([
                        (int) $abandono["dorsal"],
                        (int) $etapa["numero"],
                        trim((string) $abandono)
                    ]);
                    $total++;
                }
            }
            return "Abandonos cargados: " . $total;
        } catch(Exception $e) {
            return "Error al cargar el XML: " . $e->getMessage();
        } finally {
            $consulta?->close();
            $conexion?->close();
        }
    }

    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    private function descargarDatosEtapa(int $numEtapa): array
    {
        if($numEtapa === 21) {
            $corredores = [];
            $archivo = null;
            try {
                $archivo = fopen(__DIR__ . "/etapa21.csv", "r");
                if($archivo === false) {
                    throw new Exception("No se puede abrir etapa21.csv");
                }
                fgetcsv($archivo, null, ";", '"', "\\");
                while(($fila = fgetcsv($archivo, null, ";", '"', "\\")) !== false) {
                    if($fila !== [null]) {
                        $corredores[] = new Corredor(...$fila);
                    }
                }
                return $corredores;
            } finally {
                if($archivo) {
                    fclose($archivo);
                }
            }
        }

        $scraper = new ScraperVuelta($this->urlBaseEtapa . $numEtapa);
        return $scraper->procesar();
    }

    /* Vacía las clasificaciones previas y carga desde la etapa 1 hasta la indicada */
    public function obtenerClasificacionEtapas(int $etapa): string
    {
        $conexion = null;
        $consulta = null;
        try {
            set_time_limit(300);
            $conexion = $this->conectarBaseDatos();
            $conexion->query($this->leerScriptSQL("vaciarClasificacionEtapa.sql"));
            $consulta = $conexion->prepare($this->leerScriptSQL("insertarClasificacionEtapa.sql"));

            $total = 0;
            for($num = 1; $num <= $etapa; $num++) {
                foreach($this->descargarDatosEtapa($num) as $corredor) {
                    if((int) $corredor->dorsal === 0) {
                        continue;
                    }
                    $consulta->execute([
                        $num,
                        (int) $corredor->dorsal,
                        (int) $corredor->puesto,
                        $this->tiempoEnSegundos($corredor->tiempo),
                        $this->tiempoEnSegundos($corredor->bonificacion),
                        $this->tiempoEnSegundos($corredor->penalizacion)
                    ]);
                    $total++;
                }
            }
            return "Clasificaciones cargadas hasta la etapa " . $etapa . ": " . $total . " registros";
        } catch(Exception $e) {
            return "Error al obtener las clasificaciones: " . $e->getMessage();
        } finally {
            $consulta?->close();
            $conexion?->close();
        }
    }

    /* TODO: Método que abre una única conexión, detecta cual es la última etapa y devuelve todos los datos de las clasificaciones */
    /* Requiere control de excepciones y finally */
    public function obtenerDatosClasificaciones(): array
    {
        $conexion = null;
        
        $datos = [
            'etapaActual' => 5,
            'infoEtapa'   => [],
            'etapa'       => [],
            'general'     => [],
            'equipos'     => []
        ];


        try {
            $conexion = $this->conectarBaseDatos();

            $datos['infoEtapa'] = $this->obtenerInfoEtapa($conexion, $datos['etapaActual']);
            $datos['etapa'] = $this->obtenerClasificacionEtapaIndividual($conexion, $datos['etapaActual']);
            $datos['general'] = $this->obtenerClasificacionGeneral($conexion, $datos['etapaActual']);
            $datos['equipos'] = $this->obtenerClasificacionEquipos($conexion, $datos['etapaActual']);

        } finally {
            $conexion?->close();
        }
        return $datos;
    }

    /* Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        $consulta = null;
        try {
            $consulta = $conexion->prepare($this->leerScriptSQL("consultarInfoEtapa.sql"));
            $consulta->execute([$etapa]);
            $fila = $consulta->get_result()->fetch_assoc();

            if (!$fila) {
                return "";
            }

            $fecha = (new DateTime($fila["fecha"]))->format("d/m/Y");
            return $fila["salida"] . " > " . $fila["llegada"] . " - " . $fecha;
        } finally {
            $consulta?->close();
        }
    }

    /* Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
        $consulta = null;
        try {
            $consulta = $conexion->prepare($this->leerScriptSQL("consultarClasificacionEtapa.sql"));
            $consulta->execute([$etapa]);
            return $consulta->get_result()->fetch_all(MYSQLI_ASSOC);
        } finally {
            $consulta?->close();
        }
    }

    /* Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        $consulta = null;

        try {
            $consulta = $conexion->prepare($this->leerScriptSQL("consultarClasificacionGeneral.sql"));
            $consulta->execute(array_fill(0, $consulta->param_count, $hastaEtapa));
            $filas = $consulta->get_result()->fetch_all(MYSQLI_ASSOC);

            $clasificacion = [];
            foreach($filas as $indice => $fila) {
                $clasificacion[] = [
                    'posicion' => $indice +1,
                    'dorsal' => $fila['dorsal'],
                    'ciclista' => $fila['ciclista'],
                    'nacionalidad' => $fila['nacionalidad'],
                    'equipo' => $fila['equipo'],
                    'tiempo' => $fila['tiempo_total']
                ];
            }

            return $clasificacion;

        } finally {
            $consulta?->close();
        }
    
    }

    /* Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        $consulta = null;
        try {
            $consulta = $conexion->prepare($this->leerScriptSQL("consultarClasificacionEquipos.sql"));
            $consulta->execute(array_fill(0, $consulta->param_count, $hastaEtapa));
            $filas = $consulta->get_result()->fetch_all(MYSQLI_ASSOC);


            $clasificacion = [];
            $porEtapa=[];

            $tiempos_equipos=[];
            for($i=1; $i<=23;$i++) {
                $tiempos_equipos[$i] = [
                    'codigo' => '',
                    'nombre' => '',
                    'tiempo' => 0
                ];
            }

            foreach($filas as $fila) {
                $clave_primera = $fila['etapa'];
                $clave_segunda = $fila['id_equipo'];
                $porEtapa[$clave_primera][$clave_segunda][] = $fila;
            }
            
            foreach($porEtapa as $equipos) {    
                foreach($equipos as $idEquipo => $corredores) {
                    $tiempos_equipos[$idEquipo]['codigo'] = $corredores[0]['codigo_uci'];
                    $tiempos_equipos[$idEquipo]['nombre'] = $corredores[0]['equipo'];

                    $mejoresTres = array_slice($corredores, 0, 3);
                    $sumaEtapa = 0;
                    foreach ($mejoresTres as $corredor) {
                        $sumaEtapa += (int) $corredor['tiempo_segundos'];
                    }

                    $tiempos_equipos[$idEquipo]['tiempo'] += $sumaEtapa;
                }
            }

            uasort($tiempos_equipos, static function(array $a, array $b): int {
                return $a['tiempo'] <=> $b['tiempo'];
            });

            $posicion = 1;
            foreach($tiempos_equipos as $datosEquipos) {
                $clasificacion[] = [
                    'posicion' => $posicion++,
                    'codigo_uci' => $datosEquipos['codigo'],
                    'equipo' => $datosEquipos['nombre'],
                    'tiempo' => gmdate('H:i:s', $datosEquipos['tiempo'])
                ];
            }

        } finally {
            $consulta?->close();
        }

        return $clasificacion;
    }


    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos