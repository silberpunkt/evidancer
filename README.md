# Evidancer

[![Plate I: Multiply, 12 x 13, seen in the Scope](pictures/plate-i-multiply.png)](https://silberpunkt.github.io/evidancer/)

[Evidancer is a workbench and viewer for simulated optical computing.](https://silberpunkt.github.io/evidancer/)

Its back-end is called Eviscope, an instrument for "all eyes processing, as we imagine them". It does the computational basics in the manner of eyes: cels of 256 by 256, one bit a pixel, and three moves, lay, bend and count. Every case can be checked against ordinary arithmetic, and is.

## A quick way in

1. **Open it,** on the web at [silberpunkt.github.io/evidancer](https://silberpunkt.github.io/evidancer/). Or serve this folder with any local web server and open `index.html`: for example `python -m http.server 8000`, then `http://localhost:8000/`. There is no build and nothing to install; nothing is fetched from anywhere.
2. **Press Autodemo,** at the left of the second bar. In about forty seconds it shows the basics, then two turtles walking one program, then the turtles playing Tic-Tac-Toe.
3. **Open Help › HOWTO.** Every recipe there has a Show Me button that does it, in the room, while you watch.
4. **Open Scope › Plate I.** Click any pane of the stack to lift it out, and watch the count change. Click it again to lay it back.

## Now, what in the Geek was that?

### Computing in the manner of eyes

The idea is User1's, from the first day of the work: "The animal eye does not 'calculate'. It does not have the 'small stones in' ... Rather, it is pre-optimized, spherically optimized, to carry out certain operations by pure topology." And: "1-bit compare ops are cheap. Counts are cheap."

So Evidancer computes with pictures, and only with three moves:

- **Lay.** Cels are laid over one another, each with a weight of -1, 0 or +1. Light is added, never blocked.
- **Bend.** Each pixel is lit where the light laid on it reaches a level, k. It is the one decision, the same for every pixel at once. No ifs.
- **Count.** The lit pixels are counted. A count is exact; a measure is not.

Multiplying 2 by 3, on a cel eight pixels wide:

```
  band a (a = 2)     band b (b = 3)     the light, laid     bent at 2        counted
  ##......           ########           22111111            ##......
  ##......           ########           22111111            ##......
  ##......     +     ########     =     22111111     ->     ##......    ->   6 = 2 x 3
  ##......           ........           11......            ........
  ##......           ........           11......            ........
```

Each operand is written onto its cel as light: a band, a bar, a comb, a spoke. Lay them, bend, count. Divide lays a bar of a over a comb of period b, and counts the ticks that fall within the bar. Clock lays a spoke turned by b over eight rings, and reads the sum's bits off the rings it lights. Adder lays bit-plane cels, so that every pixel adds its own x and y: 65,536 sums in one exposure.

### The receipts

Run Every Case reckons each basic for every pair of operands, and checks it against ordinary arithmetic:

```
  add        65,536 of 65,536 pairs right
  compare    65,536 of 65,536
  multiply   65,536 of 65,536
  divide     65,280 of 65,280   (b from 1 to 255; divide by 0 is refused, and says so)
  clock      65,536 of 65,536
  adder      65,536 of 65,536 sums, in one exposure
  gates      8 of 8, in every pixel (OR, AND, NAND, NOR, NOT, XOR, XNOR, majority)
  slide rule 33,018 of 65,025 after rounding; worst 0.0167%, about three digits
```

The slide rule is there on purpose: it is the measured kind, log lengths laid end to end, and it shows what counting buys. The whole suite takes a few seconds, in a worker, so the page stays free.

### The Scope

![Plate II: Divide, 200 / 13, seen in the Scope](pictures/plate-ii-divide.png)

A plate shows a basic's stack side-on, in parallel projection, like an animation stand or a multiplane camera turned on its side: the lamp at the top, its light falling parallel and straight down; each operand a pane of glass with its light written on it; the light laid; the bend, a thin slab; the exposure; the count. Every caption is tied by a line to what it tells. Click the lamp, a pane or the bend to lift it out, and the plate reckons again by the instrument itself: lift band b from Plate I and the light never reaches 2, so the count is 0. Plate I is Multiply, Plate II is Divide; the other basics will follow. A plate saves as SVG or as a picture, and the saved plate is the plate you see.

### Boxy [^] and Ovey (^), the Box and Circle Turtles

![The turtles playing Tic-Tac-Toe](pictures/turtles-tic-tac-toe.png)

One Logo program, two papers. **Boxy** walks square paper with a compass of 360 points, and every step he takes is a lay and a bend. **Ovey** walks a Penrose carpet with a compass of ten points, a tile at a time, along its ribbons; where no ribbon of her new heading crosses her tile, she walks on until one does, and says how far. Each says how far it ended from home: PFH, pixels from home, for Boxy; TEFH, tile edges from home, for Ovey. Boxy misses only where his compass will not divide; Ovey comes home about two times in three, and when she does not, she is never far off.

Watch Them Play runs a program move by move. The Cue Sheet at the foot takes your own: `REPEAT 5 [FD 40 RT 72] LABEL "HOME?`. Ovey's carpet saves as SVG, for paper, or as a wallpaper.

![Ovey's first carpet, 2 December 2026](pictures/ovey-first-carpet.png)

*Ovey's first carpet, the day she was made, before her tiles faded behind a bright line: the Autodemo's pentagon and octagon, and the instrument's motto.*

Under the Day lamp the turtles' papers turn to paper: every colour negated, then its hue turned on, a little differently for each gel, so that ink stays the colour of its light.

![The turtles on Day's paper, in Flamme](pictures/turtles-day-paper.png)

### How it is made

- **Count, don't measure.**
- **Nothing moves that need not.** Numbers keep their widths, and a redraw keeps the page where the eye left it. "Get out of the way of delight." (User1)
- **No motion on controls.** The only things that move are the turtles, when you ask them to.
- **Show Me, rather than tell me.**
- **The clipboard is yours.** Evidancer never writes to it. Anything you can read, you can select and copy by your own hand.
- **The frame** follows this house's Bureau-Banana workstation: a Titlebar, a Context bar and Tabs, a Middle of Left, Hero and Right, a Foot and a Status Bar that is never silent. Every bar folds by its handle; every column drags to none, or shuts with a click on its seam. Four Dots, at the upper right, clears the room to the Hero.

### What is in the folder

```
  index.html           the frame, the views, the Scope's plates, the turtles' page, Help
  eviscope.core.js     the instrument: cels, lay, bend, count, the basics, the suite
                       (it also runs as a worker, for Run Every Case)
  eviscope.turtles.js  Boxy, Ovey, the Logo reader, and the 5 by 7 type of their labels
  pictures/            Ama's Heroine, and the pictures of this page
```

Seen throughout in Firefox; in Chromium and WebKit on 3 December, before the Scope was built.

## Credits

The idea, the direction and the words: User1, of the house of Hugo's Karawane ([silberpunkt](https://github.com/silberpunkt)). Built with eniamb, a Claude model made by [Anthropic](https://www.anthropic.com/claude), 1 to 5 December 2026. About's picture, "Ama's Heroine", painted by this house. The full credits, with their links, are under Help › Credits.

## License

MIT. See [LICENSE](LICENSE).
