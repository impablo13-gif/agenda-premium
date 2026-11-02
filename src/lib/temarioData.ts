// GENERADO por scripts/gen-temario.mjs desde MAPA_MAESTRO_A1.md — no editar a mano.
// Fuente oficial: DOG 228, 25-nov-2025 (Resolución de 19-nov-2025).
import type { Bloque, Tema } from '../types'

export const BLOQUES: Bloque[] = [
  {
    "id": "G-I",
    "parte": "general",
    "nombre": "Bloque I"
  },
  {
    "id": "G-II",
    "parte": "general",
    "nombre": "Bloque II"
  },
  {
    "id": "E-I",
    "parte": "especifica",
    "nombre": "Teoría general del derecho y DA general"
  },
  {
    "id": "E-II",
    "parte": "especifica",
    "nombre": "Unión Europea"
  },
  {
    "id": "E-III",
    "parte": "especifica",
    "nombre": "Derecho autonómico general y derecho local"
  },
  {
    "id": "E-IV",
    "parte": "especifica",
    "nombre": "Derecho administrativo especial"
  },
  {
    "id": "E-V",
    "parte": "especifica",
    "nombre": "Presupuestario, tributario, laboral y Seguridad Social"
  }
]

export const TEMAS: Tema[] = [
  {
    "id": "G01",
    "bloque": "G-I",
    "parte": "general",
    "num": "1",
    "titulo": "Constitución española de 27-dic-1978",
    "ej": "T1A",
    "prio": 1,
    "why": "Base de todo el sistema; 20+ conexiones",
    "deps": []
  },
  {
    "id": "G02",
    "bloque": "G-I",
    "parte": "general",
    "num": "2",
    "titulo": "LO 2/1979 del Tribunal Constitucional",
    "ej": "T1A",
    "prio": 3,
    "why": "Ley concreta corta; conecta con E37",
    "deps": [
      "G01"
    ]
  },
  {
    "id": "G03",
    "bloque": "G-I",
    "parte": "general",
    "num": "3",
    "titulo": "LO 3/1981 del Defensor del Pueblo",
    "ej": "T1A",
    "prio": 4,
    "why": "Institución acotada, ley corta",
    "deps": [
      "G01"
    ]
  },
  {
    "id": "G04",
    "bloque": "G-I",
    "parte": "general",
    "num": "4",
    "titulo": "LO 2/1982 del Tribunal de Cuentas",
    "ej": "T1A",
    "prio": 4,
    "why": "Institución acotada; enlace con E63",
    "deps": [
      "G01"
    ]
  },
  {
    "id": "G05",
    "bloque": "G-I",
    "parte": "general",
    "num": "5",
    "titulo": "Ley 50/1997 del Gobierno",
    "ej": "T1A",
    "prio": 2,
    "why": "Enlace 🟢 con E25/E24; base de G07",
    "deps": [
      "G01"
    ]
  },
  {
    "id": "G06",
    "bloque": "G-I",
    "parte": "general",
    "num": "6",
    "titulo": "LO 1/1981 Estatuto de autonomía para Galicia",
    "ej": "T1A",
    "prio": 1,
    "why": "Norma institucional gallega; pilar de E28–E37",
    "deps": [
      "G01"
    ]
  },
  {
    "id": "G07",
    "bloque": "G-I",
    "parte": "general",
    "num": "7",
    "titulo": "Ley 1/1983 reguladora de la Xunta y su Presidencia",
    "ej": "T1A",
    "prio": 2,
    "why": "Ejecutivo gallego; enlaza con G16, E30",
    "deps": [
      "G06"
    ]
  },
  {
    "id": "G08",
    "bloque": "G-I",
    "parte": "general",
    "num": "8",
    "titulo": "Ley 8/1985 de elecciones al Parlamento de Galicia",
    "ej": "T1A",
    "prio": 3,
    "why": "Ley concreta y acotada",
    "deps": [
      "G06"
    ]
  },
  {
    "id": "G09",
    "bloque": "G-I",
    "parte": "general",
    "num": "9",
    "titulo": "Ley 6/1984 del Valedor do Pobo",
    "ej": "T1A",
    "prio": 4,
    "why": "Institución acotada",
    "deps": [
      "G06"
    ]
  },
  {
    "id": "G10",
    "bloque": "G-I",
    "parte": "general",
    "num": "10",
    "titulo": "Ley 3/2014 del Consello Consultivo de Galicia",
    "ej": "T1A",
    "prio": 3,
    "why": "Enlace con G16, E30",
    "deps": [
      "G06"
    ]
  },
  {
    "id": "G11",
    "bloque": "G-I",
    "parte": "general",
    "num": "11",
    "titulo": "Ley 3/1983 de normalización lingüística",
    "ej": "T1A",
    "prio": 3,
    "why": "Ley corta; conecta con Ej.3",
    "deps": [
      "G06"
    ]
  },
  {
    "id": "G12",
    "bloque": "G-I",
    "parte": "general",
    "num": "12",
    "titulo": "Ley 29/1998 jurisdicción contencioso-administrativa",
    "ej": "T1A",
    "prio": 2,
    "why": "Recursos contra la Administración; enlace con G25",
    "deps": [
      "G25"
    ]
  },
  {
    "id": "G13",
    "bloque": "G-I",
    "parte": "general",
    "num": "13",
    "titulo": "LO 8/1980 de financiación de las CCAA",
    "ej": "T1A",
    "prio": 3,
    "why": "Financiación autonómica; enlace con E67–E68",
    "deps": [
      "G01",
      "G06"
    ]
  },
  {
    "id": "G14",
    "bloque": "G-II",
    "parte": "general",
    "num": "14",
    "titulo": "Ley 9/2007 de subvenciones de Galicia",
    "ej": "T1B+P",
    "prio": 1,
    "why": "7,7 preg./tema + enlace 🟢 con E66; ley amplia",
    "deps": [
      "G25"
    ]
  },
  {
    "id": "G15",
    "bloque": "G-II",
    "parte": "general",
    "num": "15",
    "titulo": "Ley 6/2023 del patrimonio de la CA de Galicia",
    "ej": "T1B+P",
    "prio": 2,
    "why": "Alcance limitado; doble tema con E18",
    "deps": [
      "G26"
    ]
  },
  {
    "id": "G16",
    "bloque": "G-II",
    "parte": "general",
    "num": "16",
    "titulo": "Ley 16/2010 organización y funcionamiento de la Administración general y sector público autonómico",
    "ej": "T1B+P",
    "prio": 1,
    "why": "Ley organizativa; conecta con G26 y E27",
    "deps": [
      "G26"
    ]
  },
  {
    "id": "G17",
    "bloque": "G-II",
    "parte": "general",
    "num": "17",
    "titulo": "DLeg 1/1999 TR Ley de régimen financiero y presupuestario de Galicia",
    "ej": "T1B+P",
    "prio": 2,
    "why": "Presupuesto; pieza de E62–E66",
    "deps": [
      "G16"
    ]
  },
  {
    "id": "G18",
    "bloque": "G-II",
    "parte": "general",
    "num": "18",
    "titulo": "RDLeg 5/2015 TR del Estatuto Básico del Empleado Público",
    "ej": "T1B+P",
    "prio": 1,
    "why": "Estatuto del empleado público; Ley grande; núcleo de personal",
    "deps": [
      "G25"
    ]
  },
  {
    "id": "G19",
    "bloque": "G-II",
    "parte": "general",
    "num": "19",
    "titulo": "Ley 2/2015 del empleo público de Galicia",
    "ej": "T1B+P",
    "prio": 1,
    "why": "Desarrollo gallego del EBEP",
    "deps": [
      "G18"
    ]
  },
  {
    "id": "G20",
    "bloque": "G-II",
    "parte": "general",
    "num": "20",
    "titulo": "Ley 53/1984 de incompatibilidades del personal AAPP",
    "ej": "T1B",
    "prio": 2,
    "why": "Ley corta, alto rendimiento por esfuerzo",
    "deps": [
      "G18"
    ]
  },
  {
    "id": "G21",
    "bloque": "G-II",
    "parte": "general",
    "num": "21",
    "titulo": "Ley 7/2023 igualdad efectiva de mujeres y hombres de Galicia",
    "ej": "T1B",
    "prio": 2,
    "why": "Alcance parcial; enlace con E57",
    "deps": []
  },
  {
    "id": "G22",
    "bloque": "G-II",
    "parte": "general",
    "num": "22",
    "titulo": "RDLeg 1/2013 Ley general de derechos de personas con discapacidad",
    "ej": "T1B",
    "prio": 3,
    "why": "Alcance parcial; enlace con E56",
    "deps": []
  },
  {
    "id": "G23",
    "bloque": "G-II",
    "parte": "general",
    "num": "23",
    "titulo": "Ley 1/2016 de transparencia y buen gobierno",
    "ej": "T1B",
    "prio": 2,
    "why": "Enlace 🟢 con E12",
    "deps": [
      "G25"
    ]
  },
  {
    "id": "G24",
    "bloque": "G-II",
    "parte": "general",
    "num": "24",
    "titulo": "Ley 9/2017 de contratos del sector público",
    "ej": "T1B+P",
    "prio": 1,
    "why": "LCSP Libros I y II; muy extensa; doble con E65",
    "deps": [
      "G25",
      "G26"
    ]
  },
  {
    "id": "G25",
    "bloque": "G-II",
    "parte": "general",
    "num": "25",
    "titulo": "Ley 39/2015 procedimiento administrativo común",
    "ej": "T1B+P",
    "prio": 1,
    "why": "Ley 39/2015: procedimiento; la más transversal",
    "deps": [
      "G01"
    ]
  },
  {
    "id": "G26",
    "bloque": "G-II",
    "parte": "general",
    "num": "26",
    "titulo": "Ley 40/2015 régimen jurídico del sector público",
    "ej": "T1B+P",
    "prio": 1,
    "why": "Ley 40/2015: régimen jurídico; muy transversal",
    "deps": [
      "G25"
    ]
  },
  {
    "id": "E01",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "1",
    "titulo": "Fuentes del derecho: teoría general y regulación en el Código civil; jerarquía y competencia",
    "ej": "D-A",
    "prio": 2,
    "why": "Fuentes del derecho: cimiento; también de E06",
    "deps": []
  },
  {
    "id": "E02",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "2",
    "titulo": "El derecho objetivo. Normas jurídicas; interpretación, aplicación y eficacia",
    "ej": "D-A",
    "prio": 3,
    "why": "Normas, interpretación; conceptual",
    "deps": [
      "E01"
    ]
  },
  {
    "id": "E03",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "3",
    "titulo": "El tiempo en el derecho: ámbito temporal; prescripción y caducidad; cómputo; eficacia espacial",
    "ej": "D-A",
    "prio": 3,
    "why": "Tiempo, prescripción y caducidad; útil transversalmente",
    "deps": [
      "E01"
    ]
  },
  {
    "id": "E04",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "4",
    "titulo": "La persona como sujeto de derecho. Personalidad jurídica. Capacidad de obrar. Personas jurídicas",
    "ej": "D-A",
    "prio": 3,
    "why": "Personas físicas y jurídicas; conecta con E27",
    "deps": []
  },
  {
    "id": "E05",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "5",
    "titulo": "El derecho civil gallego. Ley de derecho civil de Galicia. Principales instituciones",
    "ej": "D-A",
    "prio": 4,
    "why": "Civil gallego; aislado",
    "deps": [
      "E04"
    ]
  },
  {
    "id": "E06",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "6",
    "titulo": "Fuentes del derecho administrativo. La ley. Decretos leyes y decretos legislativos",
    "ej": "D-A",
    "prio": 1,
    "why": "Fuentes DA (ley, decretos-leyes): pilar del DA",
    "deps": [
      "E01",
      "G01"
    ]
  },
  {
    "id": "E07",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "7",
    "titulo": "El reglamento: concepto, clases, potestad reglamentaria, reglamentos ilegales",
    "ej": "D-A",
    "prio": 1,
    "why": "Reglamento; potestad; impugnación",
    "deps": [
      "E06"
    ]
  },
  {
    "id": "E08",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "8",
    "titulo": "El ordenamiento jurídico de Galicia: leyes, decretos legislativos, reglamentos; competencias; aplicación del derecho gallego",
    "ej": "D-A",
    "prio": 2,
    "why": "Ordenamiento gallego",
    "deps": [
      "E06",
      "G06"
    ]
  },
  {
    "id": "E09",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "9",
    "titulo": "La relación jurídico-administrativa; Administraciones; el administrado; situaciones jurídicas",
    "ej": "D-A",
    "prio": 1,
    "why": "Relación jurídico-administrativa; base de G25",
    "deps": [
      "E06"
    ]
  },
  {
    "id": "E10",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "10",
    "titulo": "Principio de legalidad; potestades administrativas; reglada/discrecional; desviación de poder; autotutela",
    "ej": "D-A",
    "prio": 1,
    "why": "Legalidad, potestades, discrecionalidad",
    "deps": [
      "E09"
    ]
  },
  {
    "id": "E11",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "11",
    "titulo": "Acceso electrónico a los servicios públicos (normativa gallega): sede, identificación, registros, notificaciones, gestión electrónica",
    "ej": "D-A",
    "prio": 2,
    "why": "Administración electrónica; enlace 🟢 con G25",
    "deps": [
      "G25"
    ]
  },
  {
    "id": "E12",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "12",
    "titulo": "Atención al ciudadano en Galicia. Transparencia en la actividad administrativa",
    "ej": "D-A",
    "prio": 2,
    "why": "Enlace 🟢 con G23",
    "deps": [
      "G23"
    ]
  },
  {
    "id": "E13",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "13",
    "titulo": "Protección de datos personales: principios, derechos, AEPD",
    "ej": "D-A",
    "prio": 2,
    "why": "Protección de datos; materia aislada pero recurrente en la práctica",
    "deps": []
  },
  {
    "id": "E14",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "14",
    "titulo": "Actos administrativos en particular: licencia, autorización, permiso; concesión",
    "ej": "D-A",
    "prio": 3,
    "why": "Licencias, autorizaciones, concesión",
    "deps": [
      "E10"
    ]
  },
  {
    "id": "E15",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "15",
    "titulo": "El servicio público. Formas de gestión directa e indirecta",
    "ej": "D-A",
    "prio": 3,
    "why": "Servicio público; gestión directa/indirecta",
    "deps": [
      "E09",
      "G24"
    ]
  },
  {
    "id": "E16",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "16",
    "titulo": "La expropiación forzosa (procedimiento, urgencia, reversión, Jurado de Expropiación de Galicia)",
    "ej": "D-A",
    "prio": 2,
    "why": "Expropiación: tema clásico y bien delimitado",
    "deps": [
      "E10"
    ]
  },
  {
    "id": "E17",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "17",
    "titulo": "Propiedades administrativas; bienes patrimoniales; dominio público",
    "ej": "D-A",
    "prio": 2,
    "why": "Dominio público/patrimonial",
    "deps": [
      "G15"
    ]
  },
  {
    "id": "E18",
    "bloque": "E-I",
    "parte": "especifica",
    "num": "18",
    "titulo": "El patrimonio de la CA de Galicia: tráfico, utilización, gestión, protección",
    "ej": "D-A",
    "prio": 2,
    "why": "Doble con G15",
    "deps": [
      "G15"
    ]
  },
  {
    "id": "E19",
    "bloque": "E-II",
    "parte": "especifica",
    "num": "19",
    "titulo": "La UE tras Lisboa: TUE y TFUE; cooperaciones reforzadas",
    "ej": "D-A",
    "prio": 3,
    "why": "UE: bloque autónomo",
    "deps": []
  },
  {
    "id": "E20",
    "bloque": "E-II",
    "parte": "especifica",
    "num": "20",
    "titulo": "Organización UE (I): Consejo Europeo, Consejo, Comisión; procedimiento decisorio",
    "ej": "D-A",
    "prio": 3,
    "why": "UE: instituciones",
    "deps": [
      "E19"
    ]
  },
  {
    "id": "E21",
    "bloque": "E-II",
    "parte": "especifica",
    "num": "21",
    "titulo": "Organización UE (II): Parlamento Europeo, TJUE, Tribunal de Cuentas, BCE",
    "ej": "D-A",
    "prio": 3,
    "why": "UE: instituciones",
    "deps": [
      "E19"
    ]
  },
  {
    "id": "E22",
    "bloque": "E-II",
    "parte": "especifica",
    "num": "22",
    "titulo": "El presupuesto comunitario. Fondos estructurales. Cohesión económica y social",
    "ej": "D-A",
    "prio": 4,
    "why": "UE: presupuesto/fondos",
    "deps": [
      "E19"
    ]
  },
  {
    "id": "E23",
    "bloque": "E-II",
    "parte": "especifica",
    "num": "23",
    "titulo": "Fuentes del derecho de la UE; relación con los ordenamientos de los Estados miembros",
    "ej": "D-A",
    "prio": 2,
    "why": "Fuentes UE: análogo a E01",
    "deps": [
      "E19",
      "E01"
    ]
  },
  {
    "id": "E24",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "24",
    "titulo": "La Administración General del Estado: organización, periférica, delegados y subdelegados",
    "ej": "D-A",
    "prio": 3,
    "why": "AGE; enlace con G05",
    "deps": [
      "G01"
    ]
  },
  {
    "id": "E25",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "25",
    "titulo": "El Gobierno: composición, funciones, presidente, ministros; Administración pública: concepto y principios; control de actos políticos",
    "ej": "D-A",
    "prio": 2,
    "why": "Doble con G05",
    "deps": [
      "G05"
    ]
  },
  {
    "id": "E26",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "26",
    "titulo": "El Poder Judicial. CGPJ. Organización judicial. Ministerio Fiscal",
    "ej": "D-A",
    "prio": 3,
    "why": "Poder Judicial",
    "deps": [
      "G01"
    ]
  },
  {
    "id": "E27",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "27",
    "titulo": "La Administración institucional: organismos autónomos, EPE, agencias",
    "ej": "D-A",
    "prio": 2,
    "why": "Administración institucional; enlace con G26 y G16",
    "deps": [
      "G26"
    ]
  },
  {
    "id": "E28",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "28",
    "titulo": "La autonomía política. Vías de acceso. Estatutos: contenido, elaboración y reforma",
    "ej": "D-A",
    "prio": 2,
    "why": "Estatutos: vías y contenido",
    "deps": [
      "G01",
      "G06"
    ]
  },
  {
    "id": "E29",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "29",
    "titulo": "Posición jurídico-constitucional del Estatuto de autonomía",
    "ej": "D-A",
    "prio": 3,
    "why": "Posición del Estatuto",
    "deps": [
      "E28"
    ]
  },
  {
    "id": "E30",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "30",
    "titulo": "Organización política de las CCAA. Instituciones de autogobierno de Galicia. Justicia en Galicia",
    "ej": "D-A",
    "prio": 2,
    "why": "Instituciones gallegas; enlaza G07–G10",
    "deps": [
      "G06"
    ]
  },
  {
    "id": "E31",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "31",
    "titulo": "Interpretación del Estatuto. Reforma, rigidez, garantías",
    "ej": "D-A",
    "prio": 3,
    "why": "Reforma estatutaria",
    "deps": [
      "E28"
    ]
  },
  {
    "id": "E32",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "32",
    "titulo": "Competencias de la Xunta: art. 149 CE, cláusula 149.3, límites",
    "ej": "D-A",
    "prio": 2,
    "why": "Competencias 149 CE; eje",
    "deps": [
      "G01",
      "G06"
    ]
  },
  {
    "id": "E33",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "33",
    "titulo": "Competencias exclusivas y normativas; leyes de la CA; principio de competencia",
    "ej": "D-A",
    "prio": 2,
    "why": "Competencias exclusivas",
    "deps": [
      "E32"
    ]
  },
  {
    "id": "E34",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "34",
    "titulo": "Concurrencia normativa Estado–CA: bases y desarrollo",
    "ej": "D-A",
    "prio": 2,
    "why": "Bases y desarrollo",
    "deps": [
      "E32"
    ]
  },
  {
    "id": "E35",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "35",
    "titulo": "Ejecución autonómica de la legislación del Estado; coordinación",
    "ej": "D-A",
    "prio": 3,
    "why": "Ejecución autonómica",
    "deps": [
      "E34"
    ]
  },
  {
    "id": "E36",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "36",
    "titulo": "Colaboración Estado–CA: conferencias sectoriales, convenios; control de la actividad",
    "ej": "D-A",
    "prio": 3,
    "why": "Colaboración; enlace con G26",
    "deps": [
      "G26"
    ]
  },
  {
    "id": "E37",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "37",
    "titulo": "Conflictos constitucionales entre órganos del Estado, con las CCAA; impugnación de disposiciones",
    "ej": "D-A",
    "prio": 3,
    "why": "Conflictos constitucionales; enlace G02",
    "deps": [
      "G02"
    ]
  },
  {
    "id": "E38",
    "bloque": "E-III",
    "parte": "especifica",
    "num": "38",
    "titulo": "El municipio y la provincia: organización y competencias. Otras entidades locales",
    "ej": "D-A",
    "prio": 2,
    "why": "Municipio y provincia; enlace con E39",
    "deps": [
      "G01"
    ]
  },
  {
    "id": "E39",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "1",
    "titulo": "Organización territorial. Competencias Xunta en régimen local. Legislación gallega",
    "ej": "D-B",
    "prio": 3,
    "why": "Régimen local gallego; enlace con E38",
    "deps": [
      "E38"
    ]
  },
  {
    "id": "E40",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "2",
    "titulo": "Orden y seguridad ciudadana; Policía de Galicia y policías locales; protección civil, emergencias, juegos y apuestas",
    "ej": "D-B",
    "prio": 4,
    "why": "Seguridad, policía, protección civil",
    "deps": []
  },
  {
    "id": "E41",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "3",
    "titulo": "Planificación económica de Galicia. Intervención administrativa en instituciones de crédito",
    "ej": "D-B",
    "prio": 4,
    "why": "Planificación económica, entidades de crédito",
    "deps": []
  },
  {
    "id": "E42",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "4",
    "titulo": "Administración y medio ambiente: EIA, residuos, espacios protegidos, caza y pesca fluvial",
    "ej": "D-B",
    "prio": 3,
    "why": "Medio ambiente; cluster territorial",
    "deps": []
  },
  {
    "id": "E43",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "5",
    "titulo": "Ordenación del territorio. Régimen urbanístico del suelo: clasificación, planes",
    "ej": "D-B",
    "prio": 3,
    "why": "Ordenación del territorio y urbanismo",
    "deps": []
  },
  {
    "id": "E44",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "6",
    "titulo": "Vivienda. IGVS. Normativa autonómica",
    "ej": "D-B",
    "prio": 4,
    "why": "Vivienda",
    "deps": [
      "E43"
    ]
  },
  {
    "id": "E45",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "7",
    "titulo": "Obras públicas, carreteras y transportes",
    "ej": "D-B",
    "prio": 4,
    "why": "Obras, carreteras y transportes",
    "deps": []
  },
  {
    "id": "E46",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "8",
    "titulo": "Aguas terrestres. Dominio público hidráulico",
    "ej": "D-B",
    "prio": 4,
    "why": "Aguas",
    "deps": [
      "E17"
    ]
  },
  {
    "id": "E47",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "9",
    "titulo": "Costas y puertos. Dominio público marítimo-terrestre",
    "ej": "D-B",
    "prio": 4,
    "why": "Costas y puertos",
    "deps": [
      "E17"
    ]
  },
  {
    "id": "E48",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "10",
    "titulo": "Comercio interior. Régimen de la actividad comercial en Galicia",
    "ej": "D-B",
    "prio": 4,
    "why": "Comercio interior",
    "deps": []
  },
  {
    "id": "E49",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "11",
    "titulo": "Consumo. Estatuto gallego del consumidor y usuario",
    "ej": "D-B",
    "prio": 4,
    "why": "Consumo",
    "deps": []
  },
  {
    "id": "E50",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "12",
    "titulo": "I+D+i; sector industrial y energético; minas",
    "ej": "D-B",
    "prio": 4,
    "why": "I+D+i, industria, energía, minas",
    "deps": []
  },
  {
    "id": "E51",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "13",
    "titulo": "Enseñanza: sistema educativo, centros, autonomía universitaria, sistema universitario gallego",
    "ej": "D-B",
    "prio": 3,
    "why": "Enseñanza y universidad",
    "deps": []
  },
  {
    "id": "E52",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "14",
    "titulo": "Sanidad pública; ordenación sanitaria y farmacéutica; SERGAS",
    "ej": "D-B",
    "prio": 3,
    "why": "Sanidad y SERGAS",
    "deps": []
  },
  {
    "id": "E53",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "15",
    "titulo": "Cultura; Consello da Cultura Galega; patrimonio histórico-artístico; archivos, bibliotecas, museos; turismo",
    "ej": "D-B",
    "prio": 3,
    "why": "Cultura y patrimonio; turismo",
    "deps": []
  },
  {
    "id": "E54",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "16",
    "titulo": "Trabajo y empleo; delimitación competencial; cooperativas",
    "ej": "D-B",
    "prio": 4,
    "why": "Trabajo, empleo, cooperativas",
    "deps": []
  },
  {
    "id": "E55",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "17",
    "titulo": "Servicios sociales: infancia, familia, mayores, dependientes",
    "ej": "D-B",
    "prio": 3,
    "why": "Servicios sociales",
    "deps": []
  },
  {
    "id": "E56",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "18",
    "titulo": "Discapacidad: definición OMS; RDLeg 1/2013 (persona con discapacidad y derechos); procedimiento de reconocimiento del grado",
    "ej": "D-B",
    "prio": 2,
    "why": "Doble con G22",
    "deps": [
      "G22"
    ]
  },
  {
    "id": "E57",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "19",
    "titulo": "Políticas de igualdad de género; normativa gallega; violencia de género; LO 1/2004",
    "ej": "D-B",
    "prio": 2,
    "why": "Doble con G21",
    "deps": [
      "G21"
    ]
  },
  {
    "id": "E58",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "20",
    "titulo": "Agricultura y ganadería: estructuras agrarias, concentración parcelaria, desarrollo rural, vías pecuarias",
    "ej": "D-B",
    "prio": 4,
    "why": "Agricultura y ganadería",
    "deps": []
  },
  {
    "id": "E59",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "21",
    "titulo": "Montes: régimen jurídico, gestión, incendios, montes vecinales en mano común",
    "ej": "D-B",
    "prio": 4,
    "why": "Montes",
    "deps": [
      "E17"
    ]
  },
  {
    "id": "E60",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "22",
    "titulo": "Pesca, marisqueo y cultivos marinos; sanciones",
    "ej": "D-B",
    "prio": 4,
    "why": "Pesca y marisqueo",
    "deps": []
  },
  {
    "id": "E61",
    "bloque": "E-IV",
    "parte": "especifica",
    "num": "23",
    "titulo": "Telecomunicaciones, radio y televisión, CRTVG/CSAG; emigración; deportes",
    "ej": "D-B",
    "prio": 4,
    "why": "Telecomunicaciones, emigración, deportes",
    "deps": []
  },
  {
    "id": "E62",
    "bloque": "E-V",
    "parte": "especifica",
    "num": "24",
    "titulo": "Presupuesto de la CA de Galicia: naturaleza, contenido, estructura, elaboración, aprobación",
    "ej": "D-B",
    "prio": 2,
    "why": "Presupuesto: eje del bloque V",
    "deps": [
      "G17"
    ]
  },
  {
    "id": "E63",
    "bloque": "E-V",
    "parte": "especifica",
    "num": "25",
    "titulo": "Intervención General de la CA. Función interventora",
    "ej": "D-B",
    "prio": 2,
    "why": "Intervención",
    "deps": [
      "G17"
    ]
  },
  {
    "id": "E64",
    "bloque": "E-V",
    "parte": "especifica",
    "num": "26",
    "titulo": "Gestión de gastos de personal: retribuciones, devengo, liquidación; clases pasivas",
    "ej": "D-B",
    "prio": 3,
    "why": "Gastos de personal",
    "deps": [
      "G18",
      "G19"
    ]
  },
  {
    "id": "E65",
    "bloque": "E-V",
    "parte": "especifica",
    "num": "27",
    "titulo": "Gestión de gastos contractuales: autorización, compromiso, reconocimiento, pago, control",
    "ej": "D-B",
    "prio": 2,
    "why": "Gasto contractual; doble con G24",
    "deps": [
      "G24",
      "G17"
    ]
  },
  {
    "id": "E66",
    "bloque": "E-V",
    "parte": "especifica",
    "num": "28",
    "titulo": "Gestión de gastos de transferencias. Gestión de subvenciones",
    "ej": "D-B",
    "prio": 2,
    "why": "Subvenciones; doble con G14",
    "deps": [
      "G14",
      "G17"
    ]
  },
  {
    "id": "E67",
    "bloque": "E-V",
    "parte": "especifica",
    "num": "29",
    "titulo": "Sistema tributario español: impuesto, clases, directos e indirectos",
    "ej": "D-B",
    "prio": 3,
    "why": "Sistema tributario",
    "deps": [
      "G13"
    ]
  },
  {
    "id": "E68",
    "bloque": "E-V",
    "parte": "especifica",
    "num": "30",
    "titulo": "Tributos propios de Galicia. Tasas. Precios públicos",
    "ej": "D-B",
    "prio": 3,
    "why": "Tributos propios",
    "deps": [
      "E67"
    ]
  },
  {
    "id": "E69",
    "bloque": "E-V",
    "parte": "especifica",
    "num": "31",
    "titulo": "Seguridad e higiene en el trabajo. Ley de prevención de riesgos laborales",
    "ej": "D-B",
    "prio": 3,
    "why": "PRL",
    "deps": [
      "E70"
    ]
  },
  {
    "id": "E70",
    "bloque": "E-V",
    "parte": "especifica",
    "num": "32",
    "titulo": "Derecho del trabajo: caracteres, fuentes, jerarquía, convenios colectivos",
    "ej": "D-B",
    "prio": 3,
    "why": "Derecho del trabajo",
    "deps": []
  },
  {
    "id": "E71",
    "bloque": "E-V",
    "parte": "especifica",
    "num": "33",
    "titulo": "El contrato de trabajo: concepto, sujetos, forma, contenido",
    "ej": "D-B",
    "prio": 3,
    "why": "Contrato de trabajo",
    "deps": [
      "E70"
    ]
  },
  {
    "id": "E72",
    "bloque": "E-V",
    "parte": "especifica",
    "num": "34",
    "titulo": "Modalidades del contrato; duración",
    "ej": "D-B",
    "prio": 3,
    "why": "Modalidades y duración",
    "deps": [
      "E71"
    ]
  },
  {
    "id": "E73",
    "bloque": "E-V",
    "parte": "especifica",
    "num": "35",
    "titulo": "Modificación, suspensión y extinción del contrato de trabajo",
    "ej": "D-B",
    "prio": 3,
    "why": "Modificación, suspensión, extinción",
    "deps": [
      "E71"
    ]
  },
  {
    "id": "E74",
    "bloque": "E-V",
    "parte": "especifica",
    "num": "36",
    "titulo": "Representación del personal. Órganos de representación",
    "ej": "D-B",
    "prio": 3,
    "why": "Representación del personal",
    "deps": [
      "E70"
    ]
  },
  {
    "id": "E75",
    "bloque": "E-V",
    "parte": "especifica",
    "num": "37",
    "titulo": "Seguridad Social: concepto, principios, sistema, regímenes, gestión",
    "ej": "D-B",
    "prio": 3,
    "why": "Seguridad Social",
    "deps": []
  }
]
