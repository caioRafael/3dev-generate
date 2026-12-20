/* [Caixa] */
largura = 40; // [20:1:120]
profundidade = 30; // [20:1:120]
altura = 20; // [8:1:80]
espessura = 2; // [1:0.5:8]
cor = "red"; // [red:Vermelho, blue:Azul, green:Verde, yellow:Amarelo, white:Branco]

parede = min(espessura, largura / 2 - 0.4, profundidade / 2 - 0.4, altura - 0.4);

color(cor)
  difference() {
    cube([largura, profundidade, altura]);
    translate([parede, parede, parede])
      cube([largura - 2 * parede, profundidade - 2 * parede, altura]);
  }
