/* [Suporte] */
largura = 60; // [20:1:140]
profundidade = 50; // [20:1:120]
altura = 45; // [15:1:120]
espessura = 4; // [2:1:12]
cor = "green"; // [red:Vermelho, blue:Azul, green:Verde, yellow:Amarelo, white:Branco]

base = min(espessura, profundidade - 1, altura - 1);

color(cor) {
  cube([largura, profundidade, base]);
  cube([largura, base, altura]);
}
