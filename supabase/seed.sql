-- Tres textos de ejemplo para ver el blog con contenido. Opcional.
-- Ejecútalo después de schema.sql. Luego se borran desde el editor ("Mis textos").

insert into public.posts (slug, title, description, content, tags, minutes, published, published_at)
values
(
  'por-que-con-tiza',
  'Por qué con tiza',
  'La tiza no promete nada: lo que se escribe con ella se puede borrar. Quizá por eso da menos miedo empezar.',
  $html$<p><em>Este es un texto de ejemplo para ver cómo queda el blog. Se puede borrar desde «Mis textos».</em></p><p>Hay quien escribe con pluma, para que dure. La tiza es otra cosa: mancha los dedos, se parte por la mitad y lo que deja escrito se va con pasar la mano.</p><h2>Lo que se puede borrar</h2><p>Escribir sabiendo que se puede borrar quita mucho peso. No hace falta que la primera frase sea la buena; basta con que sea la primera.</p><blockquote><p>Con tiza se escribe como se habla con alguien de confianza: sin medir cada palabra.</p></blockquote><p>Luego, si algo merece quedarse, ya habrá tiempo de pasarlo a limpio.</p><h2>Lo que mancha</h2><p>La tiza deja rastro en quien la usa. Polvo en las manos, en la ropa, en el borde de la mesa. Con las palabras pasa parecido:</p><ul><li><p>lo que se escribe se queda un poco en quien lo escribe,</p></li><li><p>aunque nadie más llegue a leerlo,</p></li><li><p>aunque se borre al día siguiente.</p></li></ul><h2>Lo que queda</h2><p>De todo lo escrito, casi nada sobrevive. Este cuaderno es para lo poco que sí.</p>$html$,
  array['Escritura'], 1, true, '2026-12-14 10:00:00+01'
),
(
  'una-libreta-en-el-bolsillo',
  'Una libreta en el bolsillo',
  'Las ideas no avisan ni esperan. Llegan a deshora, y conviene tener dónde apuntarlas antes de que se vayan.',
  $html$<p><em>Este es un texto de ejemplo para ver cómo queda el blog. Se puede borrar desde «Mis textos».</em></p><p>Las mejores frases aparecen cuando no hay dónde escribirlas: en la cola de la panadería, a mitad de un paseo, justo antes de dormir.</p><h2>Apuntar deprisa</h2><p>No hace falta apuntarlo bien. Dos palabras bastan para tirar del hilo más tarde.</p><ol><li><p>Una palabra que recuerde de qué iba.</p></li><li><p>Otra que recuerde por qué importaba.</p></li><li><p>La fecha, por si acaso.</p></li></ol><h2>Leer despacio</h2><p>Lo curioso viene después, al repasar la libreta. La mitad de las notas ya <strong>no se entienden</strong>. La otra mitad son el principio de algo.</p>$html$,
  array['Escritura', 'Costumbres'], 1, true, '2026-11-02 10:00:00+01'
),
(
  'empezar-un-cuaderno',
  'Empezar un cuaderno',
  'La primera página siempre se escribe con la mejor letra. Sobre el gusto, y el vértigo, de estrenar algo.',
  $html$<p><em>Este es un texto de ejemplo para ver cómo queda el blog. Se puede borrar desde «Mis textos».</em></p><p>Un cuaderno nuevo impone. La primera página lleva la fecha arriba, el título centrado y una letra cuidada que no volverá a verse en todo el cuaderno.</p><p>Hacia la página diez la letra se relaja, aparecen los tachones y las flechas, algún dibujo en el margen. Es entonces cuando el cuaderno empieza a servir para algo.</p><h2>La mejor letra</h2><p>Esa primera página no es vanidad: es una declaración de intenciones. Dice <em>esta vez sí</em>. Y aunque dure poco, conviene tomársela en serio.</p><h2>Las páginas feas</h2><p>Lo que de verdad importa suele estar en las páginas feas. En las que se nota que alguien pensaba demasiado deprisa para cuidar la caligrafía.</p>$html$,
  array['Costumbres'], 1, true, '2025-09-08 10:00:00+02'
)
on conflict (slug) do nothing;
