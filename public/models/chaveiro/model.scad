/* [Chaveiro] */
texto = "CASA";
largura = 70; // [40:1:140]
altura = 28; // [18:1:50]
espessura = 3; // [1.5:0.5:8]
relevo = 1; // [0.4:0.2:3]
tamanho = 8; // [4:1:18]
furo = 5; // [3:0.5:10]
cor = "blue"; // [red:Vermelho, blue:Azul, green:Verde, yellow:Amarelo, white:Branco]
cor_texto = "white"; // [red:Vermelho, blue:Azul, green:Verde, yellow:Amarelo, white:Branco]

raio = min(altura / 2, 12);
furo_raio = min(furo / 2, raio - 1.5);
centro_texto = (largura + raio) / 2;

module base() {
  hull() {
    translate([raio, altura / 2, 0])
      cylinder(h=espessura, r=raio, $fn=48);
    translate([largura - raio, altura / 2, 0])
      cylinder(h=espessura, r=raio, $fn=48);
  }
}

color(cor)
  difference() {
    base();
    translate([raio, altura / 2, -1])
      cylinder(h=espessura + 2, r=furo_raio, $fn=32);
  }

if (len(texto) > 0)
  color(cor_texto)
    translate([centro_texto, altura / 2, espessura])
      linear_extrude(relevo)
        text(texto, size=tamanho, font="Roboto", halign="center", valign="center");
