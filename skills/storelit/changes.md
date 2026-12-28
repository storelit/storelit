# Changing a project, and templates of your own

Everything a project holds is data. `storelit set <project> <change>` takes only what should change, as JSON, as a file,
or from standard input with `-`. Wrong names are refused, with the right ones listed. All parts are optional:

```json
{
  "name": "Loam",
  "tagline": "Know your soil",
  "brand": { "primary": "#2f6b4a", "accent": "#e9b44c" },
  "logo": "logo.png",
  "remove": ["old.png"],
  "order": ["scan.png", "plants.png"],
  "captures": { "scan.png": { "headline": "Know your soil", "subline": "One photo a week is enough", "device": "samsung-ultra" } },
  "kits": {
    "product-hunt": {
      "template": "orbit",
      "theme": { "ground": "#10142c", "font": "space-grotesk" },
      "use": { "phone": "samsung-ultra" },
      "devices": true,
      "words": { "head.1": "Hello Product Hunt", "sub.2": null },
      "screens": { "gallery/s2/screen": "plants.png" },
      "layers": { "gallery/s1/screen": { "device": "samsung-ultra", "pose": { "yaw": -20, "pitch": 0, "spin": 0 } } },
      "off": ["gallery/s5#0"]
    },
    "mockups": {
      "template": "leaf-shade",
      "look": "sun",
      "formats": ["wide", "square"],
      "screens": { "phone.1": "scan.png" }
    }
  },
  "cinematics": {
    "film": "turntable",
    "look": "dark",
    "theme": { "ground": "#26324a" },
    "use": { "phone": "samsung-ultra" },
    "formats": ["wide", "tall"],
    "screens": { "phone.1": "scan.mp4" },
    "starts": { "phone.1": 2.5 },
    "devices": { "phone": { "device": "samsung-ultra", "body": "#22252b" } }
  }
}
```

## A mockup or film on one device

```
storelit set Loam mockups/samsung-fold/under-leaves '{ "phone": { "fold": 130, "turn": -12 }, "look": "sun" }'
```

With an address, a change is about that preset on that device and no other. **Prefer this for every mockup and film.**
`storelit show Loam <address>` lists what can be changed there, with what it is now and how far it can go, and a link that opens it in the
editor. The change takes the same names:

- Each device by its name (`phone`, `laptop`, `middle`): `screen` (a file name, `null` for none, `"auto"`), `start` (second of a recording), `fold`
  and `body`. In a realistic mockup also where it stands: `turn` and `lean` in degrees, as `show` gives them, and `right` and `near` in
  centimetres from where the preset has it. In a simple one `turn` and `lean`.
- Beside the devices: `look`, `theme`, `screens`, `quality`, `resolution`, `samples`, `formats`, and in films `words`, `font`, `taps`, `fps`. A simple mockup takes
  `theme`, `screens`, `layers` and `off`.
- In a film `show` also lists the `scenes`, with their time and what each screen shows in them. `screens` and `starts` take those names,
  as in `"screens": { "close.phone": "chat.png" }`: see "One scene of a film".
- In a film devices and the camera move along the scenes. `show` lists where everything is under `keys`, and `keys` changes it: see "Movements of a film".
- Presets with several kinds of device, such as a laptop and a phone, are under `sets`: `mockups/sets/white-desk`.

An address never changes which mockup or film the project itself has chosen. Changes without an address, as above, go to that one, on the
device that is in it. Changes from before devices had their own count for every device until the first change on it.

## One scene of a film

```
storelit set Loam cinematics/samsung-ultra/hero '{ "screens": { "close.phone": "chat.mp4" }, "starts": { "close.phone": 2 } }'
```

- `<scene>.<device>` is what a device shows in that scene alone. The other scenes keep theirs.
- `<device>` is what it shows in every scene, and `null` leaves it empty. In a promo film, where each scene is about a capture of its own, name the scene.
- `"auto"` gives a scene back to the film.
- A folding phone that opens in a scene shows both of its screens. A capture goes on the one that it is from;
  `<scene>.phone.outer` and `<scene>.phone.inner` name them.
- A recording chosen for a scene starts with that scene, and runs on where the next one shows it too. `starts` says from which second of it.
- `phone.1` still means that screen in the whole film, and a choice for one scene lies over it. In a promo film the two are the same, and the later choice counts.
- A promo film leaves out the scenes that have no capture. `show` lists them as `leftOut`: give one a capture and it comes in, with its words.

Use this to tell something: another screen after each cut, and none twice.

## Movements of a film

A film has scenes, and in each one the camera and every device goes from a start to an end. `show` gives all of it under `keys`, in the shape in
which `keys` takes it back:

```
storelit show Loam cinematics/samsung-ultra/hero --scene close
storelit set Loam cinematics/samsung-ultra/hero '{ "keys": {
  "close.start": { "camera": { "orbit": -30, "zoom": 140 } },
  "close.end": { "camera": { "orbit": 10, "zoom": 80, "ease": "settle" }, "phone": { "turn": 20, "at": 1.5 } }
} }'
```

- `<scene>.start` and `<scene>.end` are the two ends, and `<scene>` alone means both: for something that stands still in it, that is all there is.
  Say only what changes. `null` puts one thing, one end or, as `"keys": null`, the whole film back to how it was.
- **Something that stands still starts to move once you say where it ends.** `null` for that end lets it stand still again.
- The camera: `orbit` in degrees round what it looks at (0 is in front, positive from the right), `height` in degrees above it, `zoom` in percent of the
  picture that it takes up (over 100 is closer than all of it), `roll`. They are those of the wide picture. The square and the tall one change along.
- A device: `turn`, `lean` and `spin` in degrees, `right`, `near` (towards the camera) and `up` in centimetres from its place, `fold` for a folding phone. What
  stands on something keeps its foot there, so it has no `up` and `spin`, and a laptop no `lean`. In the air all of them count.
- `at` is the second of the scene at which a device starts or ends its movement. `ease` is how: `linear` steady, `in` speeds up, `out` slows down, `inOut` both,
  `settle` is there early and drifts on.
- **Where a film goes on without a cut, the end of one scene is the start of the next.** `show` lists it once, as the end. A device stays as it was left until the next cut.
- **Nothing goes through anything.** What does not fit goes as far as there is room, and the answer says what was in the way and where it came to stand.
  `--scene` with `show` says how far each number can go by itself.
- `"seen": { "close.laptop": true }` puts a device into a scene that leaves it out, `false` takes one away, `null` leaves it to the film.

A good film has few movements, and one at a time that matters: the camera comes closer while a phone turns to it, or stands still while a phone opens. Small numbers look
expensive: 10 to 30 degrees in a scene. After a cut start from another side. Look at it with `preview`, and at single moments with `--still`.

## Every part

- `captures` holds the words about a screenshot. They stay with it when files are reordered, or replaced by a newer version. An empty text or
  `null` takes them away.
- `words` are for one kit only and win over the capture's. `""` leaves that text empty, `null` goes back to the capture's.
- `words`, `theme` and `layers` belong to the template chosen in the same change, or else the current one. Words keep
  their place when the template changes. A template without subheadings has no `sub` words.
- `use` puts one device on every screen of its kind (`phone`, `tablet`, `desktop`, `cover`, `inner`) in that kit or film. `layers` and
  `devices` do it one by one. A layer with `"pose": null` is drawn flat, without a device; `check` then says `flat`. `storelit list devices` shows them.
  Usually leave devices alone: each store kit starts with the ones that belong in it and refuses others, launch kits
  follow the platform a capture came from, and mockups and films the device it is for.
- **A screen takes every capture of about its shape**, whatever device it is from. In mockups and films a device shows its own captures first. Without any it shows those of the device of its kind that is closest, and `show` says whose.
  `captures.<file>.device` says which device a capture is from. It is read from the size of the file, or is the usual device of its kind; `null` goes by the size again. `storelit list devices` has the size
  of every screen (`captures`), the shapes it takes (`takes`) and which devices go in the same places (`shares`). A capture of another shape, such as a phone's on a tablet, is refused, and
  `check` says what a device needs.
- **Nothing is stretched.** A capture whose shape is within 5 percent of the screen's fills it, and the rest is trimmed. Otherwise all of it is shown, with bars in the colour of its edge.
  `"captures": { "home.png": { "fit": "fill" } }` fills the screen always, `"whole"` always shows all of it, `null` leaves it to the shape.
- **A mockup or film is made for devices of about the same size**: ordinary phones, tablets, laptops, monitor and iMac, or
  foldables. `storelit list templates mockups` and `storelit list films` say `for` which devices each one is, and its name in an `address`. Spacing, props
  and camera were made for those, so others are refused. To show another one, choose a mockup or film made for it.
- A **folding phone** is one device with two screens and one hinge. There are two shapes. `samsung-fold` and `apple-duo` are short and open wide.
  `samsung-fold-ultra` and `google-pixel-fold` are tall: shut they have the shape of an ordinary phone and show its captures too, open they are nearly
  square. The two shapes do not share captures of the inner screen, and the tall ones have fewer mockups and films. Each screen shows captures of its own shape only. In
  mockups and films `fold` says how far it is open, from 0 (shut) to 180 (flat): up to 90 the outer screen is on, past 90 the inner one. Where a
  picture has several, each has its own `fold`, so one can stand open beside a shut one.
- Most of these presets have two layouts, one for shut phones and a wider one that is used as soon as one phone is past 90. That goes by itself.
  Colours, light and words go along, and so does where you put a phone: a `turn` of 20 is 20 in both.
- With captures for the outer screen alone a phone opens to 90, and with inner ones alone it shuts to 91. `show` names the missing size under `needs`.
  Without a `fold` the screen that has a capture is on.
- In a store kit it is one screen or the other of a short one, seen from the front. `"fold"` beside `use` opens all of them as far as you say: the outer screen is on from 0 (shut) to 150, the inner one from 40 to
  180 (flat). `"use": { "inner": "samsung-fold" }, "fold": 130` stands them half open. In `layers`
  it is `"fold"` beside `device`. Other devices refuse `fold`. Store kits have pictures for both screens by themselves.
- Without an address, mockups and films for foldables have ids that start with `fold-`, one for each layout: `fold-podium` comes shut,
  `fold-podium-open` comes open. A `fold` in the change leads to the one for that angle.
- Older names of devices still work, such as `android-square` for `samsung-ultra`, and for foldables one for each screen: `android-fold` and `android-fold-open`, `iphone-duo` and
  `iphone-duo-open`. `storelit list devices` has them under `before`.
- `"captures": { "home.png": { "device": "samsung-fold" } }` says so for a foldable whose size was not recognised. `screen`
  (`phone`, `tablet`, `desktop`, `cover` or `inner`) names only the kind of screen, for files that have no device.
- `"devices": false` in a store or launch kit shows only the screenshots, each exactly where it was on its device. The
  template stays the same, so one template makes a pack with devices and one without. Google Play recommends going
  without. Mockups and films have no such switch.
- `theme` has the colours `ground`, `ink`, `accent` and `alt`, and in kits also `font`, `textScale` (1 is usual), `radius`
  (corners of screens, 0 to 0.2) and `shadow` (0 to 1). What each colour paints differs by template: look at a preview.
- A promo film in `cinematics` also takes `words`, `font` and `taps`: see `films.md`.
- `mockups` are of two kinds. A realistic one takes `look`, `theme`, `use`, `formats`, `screens`, `starts` and `devices` as
  `cinematics` does. A simple one takes what the other kits do. Which it is goes by the `template` in the same change, or else
  the current one. `mockups.md` lists both, and says how to turn and move a device of a realistic one with `moved`.
- `screens` takes a file name, `"auto"` to fill it automatically, or `null` to leave it empty.
- A layer can also have `dx`, `dy` (fractions of the picture), `scale`, `rotation`, `hidden`, and for texts, shapes and
  the plate below a logo `color`. The first four come on top of what the template has: a card that leans by -2 is straight with `"rotation": 2`. `check` names
  the layers that people change most. `storelit template show play-store my-loam-shelf` has them all, also the shapes of a `row`. `null` in place
  of a layer undoes all of its changes.
- **The icon of Google Play** is the logo on the ground. A logo that has a ground of its own fills the picture with `"layers": { "icon/icon/logo": { "scale": 1.6 } }`, a little larger than it was. An app that is in the
  store already keeps the icon it has: leave this one out with `off`.
- `*Stars*` in a headline or subline make those words stand out, in the way of the template: `Know your *soil*`.
- Art and pieces have layers too. `"hidden": true` takes one away, `dx`, `dy` and `scale` move and size it.
- `order` names files that come first. The first screenshot fills the first picture, and so on.
- `off` replaces the whole list of pictures that are left out.
- To replace a capture with a newer version, `add` a file with the same name and shape. Every picture and film that
  showed it then shows the new one, with the same words. `add` says "Replaced". If it says "Added", the shape is another one, and both
  files are there: take the old one out with `remove`. A drawing goes by its name alone. Pieces show the old capture until you cut them again.

## Languages and variants

For store and launch kits. Mockups and films show the project as it is and refuse both options.

**Another language** has the tagline and the words of each capture. You translate them: Storelit has no service for it.

```
storelit set Loam --language de-DE '{ "tagline": "Kenne deinen Boden", "captures": { "1-scan.png": { "headline": "Kenne deinen Boden", "subline": "Ein Foto pro Woche genügt" } } }'
storelit add Loam ./captures-de --language de-DE
storelit preview Loam play-store --language de-DE
storelit export Loam play-store --language all
```

- The tag is the store's own, such as `de-DE` or `pt-BR`. The language is added with its first words.
- `add --language` takes screenshots of the product in that language, each **with the same file name** as the one it stands for. Without one the
  usual screenshot is shown, so take them if the product is translated.
- Every capture that has words needs them in each language. `set` and `show` name what is missing, and a language that lacks any is not exported.
- `words` of a kit are in the project's own language and are left out in others. Put what has to be translated into `captures`.
- Translate the meaning and keep it short: German and French run longer, so look at each language in the preview. The bundled fonts write European
  languages, Turkish, Vietnamese, Russian and Greek. For any other script `check` says that a font of the computer is used.

**A variant** is another version of the store pictures, for a store's own test or a listing of its own. Make it, then say only what differs:

```
storelit set Loam '{ "variants": { "bold": { "about": "Dark ground instead of a light one" } } }'
storelit set Loam --variant bold '{ "kits": { "play-store": { "theme": { "ground": "#17332a", "ink": "#ffffff" } } } }'
storelit export Loam play-store --variant main,bold --language all
```

- It can change `kits` and the words in `captures`, and has the captures of the project. Try one idea in each, or the test does not say what helped.
- Words that a variant changes need their own translation: `--variant bold --language de-DE`.
- Google Play tests up to 2 variants against the listing, the App Store up to 3. `check --variant bold` prints the store's rule.

`check`, `preview` and `export` take several with commas, or `all`. In `--variant`, `all` is every variant and `main` the project's own pictures; in `--language`,
`all` has the project's own language with it. `null` takes one out: `{ "variants": { "bold": null } }`. Files go to `exports/play-store/de-DE/`,
`exports/play-store/variants/bold/` and `exports/play-store/variants/bold/de-DE/`; the project's own stay in `exports/play-store/`.

## A template of your own

**A look for the product is a design: `design.md`.** It is one short file and gives a template for every kit. Write a single template by hand only for what no design can do, starting
from the one your design gave or one of ours.

`storelit template show product-hunt orbit > mine.json` prints a template. Give it an `id` that starts with `my-`,
change it, and `storelit template save mine.json`. It must have scenes for every picture its kit lists; only pictures of tablets and folding phones on Google Play, and of the iPhone Duo, may be left out. Positions and
sizes are fractions of the picture; `ground`, `ink`, `accent` and `alt` are the theme's colours. `artifacts` holds the scenes of each kind of picture, and a
scene's `layers` are drawn from back to front. Each has an `id`, a `type`, `x`, `y`, `w`, mostly `h`, and `rotation` in degrees:

| `type`   | What it is, and its own fields                                                                                                         |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `screen` | A capture: `slot` (`screen.1`), `frame` (`phone`, `window`, `plain`), `device`, `pose`, `anchor`, `outline`, `cast`. With `"optional": true` the picture is made without it if there is no capture |
| `text`   | `text` is a key: `head.1` and `sub.1` for the words of `screen.1`, `name`, `tagline`. `size` in widths of the picture, `lines`, `weight`, `align`, `valign`, `color`, `upper`, `leading`, `panel`, `mark` (`as`, `color`) for words between stars |
| `art`    | The product's own material: `art` is a file by its name, or `piece.1` for the first card cut from the capture in `screen.1`, `piece.1.2` for the second. `color` paints it, `plate` puts a card behind it, `radius`, `shadow`, `opacity`, `fill` for all of its box, `repeat` (`size`, `gap`, `turn`) for a pattern |
| `shape`  | `shape` (`rect`, `ellipse`, `path` with `d`), `color`, `to` and `angle`, `stroke`, `radius`, `soft`, `opacity`, `pattern`               |
| `set`    | A photographed place: `set`, `from`, `up` and `wide` for the part of it in widths of a phone picture, `flip`, `paint`, and `"part": "front"` once more after the devices, for what stands before them |
| `thing`  | A photographed object: `thing`, `flip`, `paint`                                                                                         |
| `logo`   | `radius`, `plate`, `shadow`                                                                                                            |

A card above its place on the device: `{ "id": "piece", "type": "art", "art": "piece.1", "on": "screen", "x": 0, "y": 0, "w": 1.2, "shadow": true }`. `on` is the `id` of the screen, `w` how many
times its size there, `x` and `y` how far beside it. It is left out while the capture has none. `cast` is the shadow in a set: `storelit list sets` gives the one that fits its light.

Changing colours alone needs no template: that is `theme`. Preview it with `--template my-…`, and keep words
clear of shapes, devices and the edges.

It is kept for all of the user's projects, so give it a name they will recognise, such as `my-tidewise-coast`.
