Put your ISL gesture image dataset here.

Folder structure:
static/isl_images/
  alphabets/
    A.jpg
    B.jpg
    ...
  numbers/
    1.jpg
    2.jpg
  common_words/
    hello.jpg
    thank_you.jpg

The app will try to load:
  /static/isl_images/<category>/<gesture>.jpg

If the exact file does not exist, the UI falls back to a safe placeholder image so there are no broken links.

