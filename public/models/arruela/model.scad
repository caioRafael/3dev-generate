/* [Arruela] */
diametro_externo = 30; // [10:1:80]
diametro_interno = 12; // [2:1:60]
espessura = 3; // [1:0.5:15]
cor = "yellow"; // [red:Vermelho, blue:Azul, green:Verde, yellow:Amarelo, white:Branco]

raio_externo = diametro_externo / 2;
raio_interno = min(diametro_interno / 2, raio_externo - 1);

color(cor)
  difference() {
    cylinder(h = espessura, r = raio_externo, $fn = 64);
    translate([0, 0, -1])
      cylinder(h = espessura + 2, r = raio_interno, $fn = 64);
  }
