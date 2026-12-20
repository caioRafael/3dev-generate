include <BOSL2/std.scad>

/* [Cubo BOSL2] */
tamanho = 30; // [10:1:80]
arredondamento = 4; // [0:0.5:12]
cor = "blue"; // [red:Vermelho, blue:Azul, green:Verde, yellow:Amarelo, white:Branco]

raio = min(arredondamento, tamanho / 2 - 0.1);

color(cor)
  cuboid([tamanho, tamanho, tamanho], rounding=raio);
