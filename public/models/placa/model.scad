/* [Placa] */
texto = "OLÁ";
largura = 80; // [40:1:160]
altura = 32; // [16:1:80]
espessura = 3; // [1:0.5:8]
relevo = 1.2; // [0.4:0.2:4]
tamanho = 14; // [6:1:36]
cor = "red"; // [red:Vermelho, blue:Azul, green:Verde, yellow:Amarelo, white:Branco]
cor_texto = "white"; // [red:Vermelho, blue:Azul, green:Verde, yellow:Amarelo, white:Branco]

color(cor)
  translate([-largura / 2, -altura / 2, 0])
    cube([largura, altura, espessura]);

if (len(texto) > 0)
  color(cor_texto)
    translate([0, 0, espessura])
      linear_extrude(relevo)
        text(texto, size=tamanho, font="Roboto", halign="center", valign="center");
