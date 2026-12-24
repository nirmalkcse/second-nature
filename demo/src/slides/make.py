# Puts the twelve pictures into page.html and writes ../slides.html. Pictures: node render.mjs, then film.py, then this.
#   python make.py [folder with s01.png … s12.png]     without a folder it uses the .avif files next to it
import sys, base64, io, os
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
S = [  # what is written on the mount · what the picture shows · where to look first with the glass
 ("The boat from Argentia. Fog till noon, as promised.", "A man in a cap leans on the rail of a ferry, looking into thick fog. A lifebuoy hangs beside him.", ".71 .70"),
 ("Eleven houses", "A small harbour seen from the water: painted wooden houses on a bare hill, red fishing sheds on posts, a white church.", ".36 .59"),
 ("Dad’s stage, and the boat", "A man stands outside a red wooden fishing shed on posts over green water. A small white boat lies in front.", ".37 .44"),
 ("Mom’s kitchen, seven in the morning", "Morning sun through a kitchen window on to a table with a blue enamel kettle, cups and a loaf of bread.", ".45 .55"),
 ("Grandfather built it, 1911", "A white two-storey wooden house with a red door behind a picket fence. A woman stands in the doorway.", ".41 .67"),
 ("Hiding from the camera", "Washing on a line above the sea. A woman’s shadow falls on a white sheet.", ".59 .50"),
 ("Took the chimney down. Nobody said much.", "The same house with no chimney, raised on logs. Bricks are stacked beside it and oil drums wait in the grass.", ".43 .72"),
 ("High water, five a.m. Everyone on the one rope.", "At dawn a line of people pull on a rope tied to the house at the edge of the water. A woman stands and watches.", ".73 .60"),
 ("There she goes", "The white house floats on the open bay, low in the water, towed by a small boat with four people in it.", ".80 .70"),
 ("Kitchen window, about a mile out", "The same kitchen table and blue kettle. Outside the window there is now only grey sea, and behind the curtain the edge of a boat.", ".61 .40"),
 ("Where it was", "A rectangle of foundation stones in the grass, a doorstep, and a fence with its gate open. The photographer’s shadow lies across the ground.", ".5 .6"),
 ("Electric light! And the kitchen still gets the morning.", "Evening in a new street: the white house stands beside a yellow one, windows lit, under a power line.", ".375 .64"),
]
START = 9
folder = sys.argv[1] if len(sys.argv) > 1 else None
out = []
for i, (said, alt, look) in enumerate(S, 1):
    f = f"{here}/s{i:02d}.avif"
    if folder: Image.open(f"{folder}/s{i:02d}.png").convert("RGB").resize((1200, 800), Image.LANCZOS).save(f, quality=62, speed=2, subsampling="4:2:0")
    a = np.asarray(Image.open(f).convert("RGB"), float) / 255
    g = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4).mean((0, 1))
    b = base64.b64encode(open(f, "rb").read()).decode()
    out.append(f'<img src="data:image/avif;base64,{b}" width="1200" height="800" alt="{alt}" data-said="{said}" data-look="{look}" data-glow="{g[0]:.3f} {g[1]:.3f} {g[2]:.3f}"{"" if i == START else " hidden"} draggable="false" />')
    print(i, len(b) // 1024, "kB")
page = open(f"{here}/page.html", encoding="utf8").read().replace("%%IMAGES%%", "\n        " + "\n        ".join(out) + "\n      ")
open(f"{here}/../slides.html", "w", encoding="utf8", newline="\n").write(page)
print(len(page) // 1024, "kB")
