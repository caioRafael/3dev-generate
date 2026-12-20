/* [Cubo] */
tamanho_cubo = 10; // [1:1:100]
cor_cubo = "red"; // [red:Vermelho, blue:Azul, green:Verde, yellow:Amarelo, white:Branco]

/* [Esfera] */
raio_esfera = 5; // [1:0.5:40]
cor_esfera = "blue"; // [red:Vermelho, blue:Azul, green:Verde, yellow:Amarelo, white:Branco]
distancia_esfera = 15; // [0:1:80]

color(cor_cubo)
  cube([tamanho_cubo, tamanho_cubo, tamanho_cubo]);

translate([distancia_esfera, 0, 0])
  color(cor_esfera)
    sphere(raio_esfera);
