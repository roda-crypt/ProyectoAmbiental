-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1:3311
-- Tiempo de generación: 11-08-2026 a las 19:24:36
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `calculadoras_ambientales`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `registros`
--

CREATE TABLE `registros` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) DEFAULT NULL,
  `calculadora` varchar(100) DEFAULT NULL,
  `fecha` datetime DEFAULT current_timestamp(),
  `resultado` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `registros`
--

INSERT INTO `registros` (`id`, `nombre`, `calculadora`, `fecha`, `resultado`) VALUES
(1, 'Rocio Ramos', 'Huella de Carbono', '2026-05-31 17:22:23', '1.07'),
(2, 'Elizabeth Diaz', 'Calculadora de Reciclaje', '2026-05-31 17:26:01', '27.60'),
(3, 'Rene Siguenza', 'Huella Hídrica', '2026-05-31 17:26:31', '12468'),
(4, 'Michelle Ramos', 'Huella de Materiales', '2026-05-31 17:27:21', '5.22'),
(5, 'Daniela Ortiz', 'Huella Energética', '2026-05-31 18:40:28', '187.81'),
(6, 'RENE SIGUENZA', 'Huella de Carbono', '2026-06-01 10:07:29', '2.12'),
(7, 'RENE', 'Calculadora de Reciclaje', '2026-06-01 10:08:33', '1746.40'),
(9, 'RENE', 'Huella de Materiales', '2026-06-01 10:12:09', '39.18'),
(10, 'RENE', 'Huella Energética', '2026-06-01 10:13:05', '175.26'),
(11, 'consola', 'Huella de Materiales', '2026-06-01 11:36:32', '5.22'),
(12, 'consola', 'Huella Energética', '2026-06-01 11:38:44', '175.26'),
(13, 'Luis', 'Huella Energética', '2026-06-01 11:43:40', '175.26'),
(14, 'Daniel', 'Huella Energética', '2026-06-01 11:50:26', '175.26'),
(15, 'rodasdsss', 'Huella de Materiales', '2026-06-01 11:52:36', '5.22'),
(16, 'rodasdsss', 'Huella de Materiales', '2026-06-01 11:53:08', '5.98'),
(17, 'Ana', 'Calculadora de Reciclaje', '2026-06-01 15:20:17', '4.92'),
(18, 'Rocio Daniela Ramos', 'Huella Ecológica', '2026-07-21 17:00:22', '2.63'),
(19, 'Daniela Ortiz', 'Huella de Carbono', '2026-07-21 17:31:02', '0.97'),
(20, 'Rocio', 'Huella Hídrica', '2026-08-02 19:35:50', '12468');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `registros`
--
ALTER TABLE `registros`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `registros`
--
ALTER TABLE `registros`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
