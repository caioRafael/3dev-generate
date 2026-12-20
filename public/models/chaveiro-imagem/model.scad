/* [Chaveiro de imagem] */
largura = 60; // [30:1:160]
altura_desenho = 40;
espessura = 2.4; // [1.2:0.2:8]
furo = 4; // [2.5:0.5:8]
cor = "blue"; // [red:Vermelho, blue:Azul, green:Verde, yellow:Amarelo, white:Branco]
escala = 1;

// A argola fica acima do desenho e o furo não corta a imagem.
deslocamento = furo / 2 + 1.2;
aba = deslocamento + furo / 2 + 1.4;
centro = altura_desenho / 2;

color(cor)
  difference() {
    translate([0, centro, 0])
      cylinder(h=espessura, d=aba * 2, $fn=48);

    translate([0, centro + deslocamento, -1])
      cylinder(h=espessura + 2, d=furo, $fn=28);
  }

desenho();
