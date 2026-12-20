/* [Vaso] */
altura = 40; // [10:1:100]
raio = 18; // [8:1:50]
espessura = 2; // [1:0.5:8]
resolucao = 48; // [16:8:96]
cor = "blue"; // [red:Vermelho, blue:Azul, green:Verde, yellow:Amarelo, white:Branco]

parede = min(espessura, raio - 1);
fundo = min(parede, altura - 1);

color(cor)
  difference() {
    cylinder(h = altura, r = raio, $fn = resolucao);
    translate([0, 0, fundo])
      cylinder(h = altura, r = raio - parede, $fn = resolucao);
  }
