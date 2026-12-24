/**
 * second-nature · logo/usual.mjs
 *
 * The shapes that turn up when nobody has had an idea yet, drawn so that a new mark can be held against them.
 * `say` is what each has been used for so often that it no longer belongs to anyone.
 */
import { circle, ring, box, poly, ngon, stroke, path, half, union, cut, meet, join, turn, move, round, gap } from '../../assets/logo.js';

const U = [
  ['sparkle', 'a four-point sparkle', 'anything with AI in it', () => cut(box(100, 100, 800, 800), [[100, 100], [900, 100], [900, 900], [100, 900]].map(([x, y]) => circle(x, y, 392)))],
  ['hexagon', 'a hexagon', 'software, blockchain, engineering', () => ngon(500, 500, 450, 6)],
  ['hexagon-ring', 'a hexagon outline', 'software, blockchain, engineering', () => cut(ngon(500, 500, 450, 6), ngon(500, 500, 290, 6))],
  ['cube', 'a cube in three faces', 'data, storage, 3D', () => cut(ngon(500, 500, 450, 6), stroke('M500 500V960M500 500L100 270M500 500L900 270', 46))],
  ['disc', 'a plain disc', 'everything', () => circle(500, 500, 400)],
  ['ring', 'a plain ring', 'everything', () => ring(500, 500, 340, 120)],
  ['open-ring', 'a ring with a gap', 'cycles, community, fintech', () => cut(ring(500, 500, 340, 120), box(500, 400, 500, 200))],
  ['square', 'a plain square', 'everything', () => box(120, 120, 760, 760)],
  ['tile', 'a rounded square', 'any app', () => box(100, 100, 800, 800, 180)],
  ['triangle', 'a plain triangle', 'building, delivery, play', () => ngon(500, 600, 480, 3)],
  ['play', 'a play triangle', 'video, music', () => round(poly([[240, 120], [860, 500], [240, 880]]), 50)],
  ['diamond', 'a square on its point', 'luxury, warning, property', () => ngon(500, 500, 450, 4)],
  ['two-circles', 'two overlapping circles', 'partnership, payments', () => union(circle(350, 500, 270), circle(650, 500, 270))],
  ['two-rings', 'two linked rings', 'partnership, unity', () => union(ring(350, 500, 230, 80), ring(650, 500, 230, 80))],
  ['three-rings', 'three overlapping circles', 'community, strategy', () => union(circle(500, 350, 230), circle(350, 610, 230), circle(650, 610, 230))],
  ['nodes', 'dots joined by lines', 'networks, AI, integration', () => union(circle(500, 220, 110), circle(220, 760, 110), circle(780, 760, 110), stroke('M500 220L220 760L780 760Z', 56))],
  ['share', 'one dot branching to two', 'networks, sharing', () => union(circle(240, 500, 120), circle(760, 220, 120), circle(760, 780, 120), stroke([[760, 220], [240, 500], [760, 780]], 60))],
  ['leaf', 'a leaf', 'anything green, health, food', () => meet(circle(200, 800, 700), circle(800, 200, 700))],
  ['sprout', 'two leaves on a stem', 'growth, sustainability, wellness', () => union(meet(circle(130, 560, 400), circle(490, 200, 400)), move(meet(circle(130, 560, 400), circle(490, 200, 400)), { flip: true, about: [500, 500] }), box(465, 400, 70, 520))],
  ['drop', 'a drop', 'water, oil, blood, skincare', () => join(1, circle(500, 640, 270), poly([[500, 80], [735, 505], [265, 505]]))],
  ['flame', 'a flame', 'energy, dating, food', () => path('M520 60C560 260 800 380 800 640A300 300 0 01200 640C200 500 290 430 330 330C380 380 410 420 420 470C520 380 560 230 520 60Z')],
  ['bulb', 'a light bulb', 'ideas, education, agencies', () => union(circle(500, 390, 290), box(380, 600, 240, 180), box(400, 810, 200, 90, 40))],
  ['shield', 'a shield', 'security, insurance, law', () => path('M500 80L860 200V500C860 720 700 860 500 930C300 860 140 720 140 500V200Z')],
  ['heart', 'a heart', 'care, health, charity', () => path('M500 880C200 660 90 500 90 340A210 210 0 01500 250A210 210 0 01910 340C910 500 800 660 500 880Z')],
  ['pin', 'a map pin', 'places, delivery, travel', () => cut(path('M500 940C360 740 200 580 200 380A300 300 0 01800 380C800 580 640 740 500 940Z'), circle(500, 380, 120))],
  ['bolt', 'a lightning bolt', 'speed, energy, developer tools', () => poly([[580, 60], [200, 560], [460, 560], [400, 940], [800, 410], [530, 410]])],
  ['swoosh', 'a sweeping crescent', 'sport, motion, consulting', () => cut(circle(520, 420, 420), circle(570, 330, 420))],
  ['globe', 'a globe with lines', 'travel, export, the internet', () => cut(circle(500, 500, 430), ring(500, 500, 0, 0), stroke('M70 500H930M500 70V930', 40), ring(140, 500, 480, 40), ring(860, 500, 480, 40))],
  ['house', 'a house', 'property, home services', () => poly([[500, 100], [900, 460], [780, 460], [780, 880], [220, 880], [220, 460], [100, 460]])],
  ['mountain', 'two peaks', 'outdoors, ambition, finance', () => poly([[60, 820], [380, 240], [560, 560], [660, 400], [940, 820]])],
  ['up-arrow', 'an arrow up', 'growth, finance', () => union(poly([[500, 100], [880, 500], [120, 500]]), box(380, 480, 240, 420))],
  ['bars', 'rising bars', 'analytics, finance, marketing', () => union(box(120, 600, 200, 300), box(400, 380, 200, 520), box(680, 120, 200, 780))],
  ['tick', 'a tick', 'approval, tasks', () => stroke([[140, 520], [400, 780], [880, 240]], 140)],
  ['bubble', 'a speech bubble', 'chat, support, social', () => union(box(100, 140, 800, 560, 160), poly([[260, 660], [260, 900], [520, 680]]))],
  ['infinity', 'an infinity loop', 'DevOps, wellness, continuity', () => union(ring(290, 500, 190, 100), ring(710, 500, 190, 100))],
  ['gear', 'a gear', 'settings, industry, automation', () => cut(union(circle(500, 500, 300), turn(box(420, 90, 160, 240, 20), 8)), circle(500, 500, 130))],
  ['star', 'a five-point star', 'quality, sport, rating', () => poly(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 180 : 450, a = (i * Math.PI) / 5 - Math.PI / 2; return [500 + r * Math.cos(a), 520 + r * Math.sin(a)]; }))],
  ['crown', 'a crown', 'premium, royalty', () => poly([[120, 820], [80, 280], [320, 520], [500, 180], [680, 520], [920, 280], [880, 820]])],
  ['cloud', 'a cloud', 'hosting, weather', () => union(circle(330, 580, 190), circle(530, 440, 240), circle(720, 600, 170), box(330, 600, 390, 170))],
  ['eye', 'an eye', 'vision, security, research', () => cut(meet(circle(500, 760, 540), circle(500, 240, 540)), ring(500, 500, 150, 60))],
  ['waves', 'three wavy lines', 'water, sound, wellness', () => union([250, 500, 750].map((y) => stroke(`M80 ${y}C220 ${y - 130} 360 ${y - 130} 500 ${y}S780 ${y + 130} 920 ${y}`, 90)))],
  ['chevrons', 'stacked chevrons', 'progress, logistics', () => union([250, 480, 710].map((y) => stroke([[140, y + 120], [500, y - 120], [860, y + 120]], 100)))],
  ['petals', 'petals round a centre', 'wellness, community, colour', () => union(turn(meet(circle(330, 300, 260), circle(670, 300, 260)), 6))],
  ['pinwheel', 'blades round a centre', 'collaboration, energy', () => union(turn(meet(circle(500, 290, 210), half(500, 500, 270)), 4))],
  ['code', 'angle brackets', 'developer tools', () => union(stroke([[360, 220], [100, 500], [360, 780]], 100), stroke([[640, 220], [900, 500], [640, 780]], 100))],
  ['atom', 'orbits round a dot', 'science, frameworks', () => union(circle(500, 500, 80), [0, 60, 120].map((r) => move(path('M80 500A420 160 0 01920 500A420 160 0 0180 500ZM130 500A370 112 0 00870 500A370 112 0 00130 500Z'), { rotate: r, about: [500, 500] })))],
  ['overlap-squares', 'two offset squares', 'layers, copying, design tools', () => { const a = box(120, 120, 520, 520, 60), b = box(360, 360, 520, 520, 60); return union(gap(a, b, 50), b); }],
];

/** [{ id, name, used, shape() }] */
export const USUAL = Object.freeze(U.map(([id, name, used, shape]) => Object.freeze({ id, name, used, shape })));
