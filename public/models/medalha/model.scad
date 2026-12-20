/* [Medalha] */
texto = "3DEV";
diametro = 50; // [30:1:120]
espessura = 4; // [2:0.5:10]
relevo = 1.2; // [0.4:0.2:4]
tamanho = 10; // [4:1:28]
cor = "yellow"; // [red:Vermelho, blue:Azul, green:Verde, yellow:Amarelo, white:Branco]
cor_texto = "red"; // [red:Vermelho, blue:Azul, green:Verde, yellow:Amarelo, white:Branco]

aba = 7;
furo = 3;

color(cor)
  difference() {
    union() {
      cylinder(h=espessura, d=diametro, $fn=80);
      translate([0, diametro / 2, 0])
        cylinder(h=espessura, d=aba * 2, $fn=40);
    }

    translate([0, diametro / 2 + aba * 0.35, -1])
      cylinder(h=espessura + 2, d=furo, $fn=24);
  }

if (len(texto) > 0)
  color(cor_texto)
    translate([0, 0, espessura])
      linear_extrude(relevo)
        text(texto, size=tamanho, font="Roboto", halign="center", valign="center");
