import sys
from PIL import Image, ImageFilter, ImageDraw
SRC, OUT = sys.argv[1], sys.argv[2]

def feather_mask(w, h, f, sides='lrtb'):
    m = Image.new('L', (w, h), 255); d = ImageDraw.Draw(m)
    # fade only on the sides that meet untouched picture
    for i in range(f):
        v = int(255 * (i + 1) / (f + 1))
        if 'l' in sides: d.line([(i, 0), (i, h)], fill=v)
        if 'r' in sides: d.line([(w - 1 - i, 0), (w - 1 - i, h)], fill=v)
    if 't' in sides or 'b' in sides:
        m2 = Image.new('L', (w, h), 255); d2 = ImageDraw.Draw(m2)
        for i in range(f):
            v = int(255 * (i + 1) / (f + 1))
            if 't' in sides: d2.line([(0, i), (w, i)], fill=v)
            if 'b' in sides: d2.line([(0, h - 1 - i), (w, h - 1 - i)], fill=v)
        from PIL import ImageChops
        m = ImageChops.multiply(m, m2)
    return m

# --- shot 1: night office, 4:5 from full height (900x1125), man centred; kill the bright light spot left of him
a = Image.open(f'{SRC}/2.jpg').convert('RGB')
night = a.crop((620, 0, 1520, 1125))
spot = night.crop((200, 290, 280, 410))           # plain dark window above the spot
night.paste(spot, (110, 470), feather_mask(80, 120, 18))
spot2 = night.crop((615, 370, 705, 470))         # dark window above the second light spot
night.paste(spot2, (615, 470), feather_mask(90, 100, 20))
night.save(f'{OUT}/night.jpg', quality=95)

# --- shot 5: feet up, 1200x1500 from the top; remove the painting (top left) and the pole shelf (top right)
b = Image.open(f'{SRC}/3.jpg').convert('RGB').crop((70, 0, 1270, 1500))
band = b.crop((0, 160, 900, 330)).transpose(Image.FLIP_TOP_BOTTOM)   # clean wall under the painting
b.paste(band, (0, 0), feather_mask(900, 170, 24, 'rb'))
band2 = b.crop((0, 150, 900, 300)).transpose(Image.FLIP_TOP_BOTTOM)
b.paste(band2.crop((0, 0, 900, 150)), (0, 0), feather_mask(900, 150, 24, 'rb'))
col = b.crop((560, 0, 880, 460))                                       # clean wall left of the shelf
b.paste(col, (880, 0), feather_mask(320, 460, 30, 'lb'))
b.save(f'{OUT}/day.jpg', quality=95)
print(night.size, b.size)
