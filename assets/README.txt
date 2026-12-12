THE Brown — photo files
=======================

Each file below is in place. The page loads it and hides the labelled frame.

  photo-01.jpg   Exterior with plants and the sign — homepage hero and Visit Us
  photo-02.jpg   Official THE Brown logo (header and footer)
  photo-03.jpg   Wide interior, bar and stools — Our Story
  photo-04.jpg   Lounge corner with armchair and mural — The Space
  photo-05.jpg   Latte with heart art — Menu: Coffee
  photo-06.jpg   Iced coffee with orange and iced latte — Menu: Beverages
  photo-07.jpg   Sandwich plate with fries and dip — Menu: Food
  photo-08.jpg   Yoghurt bowl with banana, berries and granola — Menu: Desserts & Bakes
  photo-09.jpg   Pesto pasta, wedges and a bake — supporting menu visual

To change a photo, keep the same file name and replace the file. The page
picks up the new image on reload. Do not swap the meaning of a number after
the page is live.

Any further photos: add photo-10.jpg, photo-11.jpg and so on in the same way.


Icons and branding
==================
photo-02.jpg is the only brand mark. Every icon below is made from it. The
logo is not redrawn, recoloured or cropped: it is placed on its own brown
background, which was rebuilt from the edges of the original file.

  favicon.ico                  Browser tab icon (16, 32 and 48 px)
  assets/icons/favicon-16.png  Browser tab icon, small
  assets/icons/favicon-32.png  Browser tab icon
  assets/icons/favicon-48.png  Browser tab icon, large
  assets/icons/apple-touch-icon.png  Home-screen icon on iPhone and iPad (180 px)
  assets/icons/icon-192.png    Installed app icon (192 px)
  assets/icons/icon-512.png    Installed app icon (512 px)
  assets/icons/icon-512-maskable.png  App icon for round and shaped masks
  assets/icons/og-image.jpg    Preview image for WhatsApp, Instagram and other
                               link previews (1200 x 630)
  assets/icons/splash-*.jpg    Start screens on iPhone and iPad

These files come from tools/make-icons.py. To rebuild every icon after
replacing photo-02.jpg, run:

  python3 tools/make-icons.py

That script needs Pillow: pip3 install pillow

No SVG icon exists. The supplied logo is a JPEG, so there is no vector file
to publish, and a traced copy would not be the original mark.
