# Money time

Find out what a meeting costs. Drag people into the room, set how long it takes, and watch the price go up. Then attach it to the invite, if you like living dangerously.

**[Try it](https://portfolio-2027-coral.vercel.app/demos/meeting-room/index.html)**, on a phone if you have one near.

![Dragging the time to two hours until everyone falls asleep, adding a well paid engineer, and taking them out again](./example.gif)

## Run it

There is nothing to install or build. Serve the folder and open it:

```sh
python3 -m http.server 8030
```

Then go to http://localhost:8030. Opening `index.html` as a file won't work, because browsers don't load modules that way.

## What's in it

- `app.js`: the people, how they move, where they look and when they fall asleep, the price, and the drawer with the note.
- `paint.js`: the background and the cushion everyone sits on, drawn with one WebGL shader.
- `bots.js`: the characters. Each job is an outline that gets blown up like a balloon and lit in 3D, without any library.
- `pay.js`: the pay numbers.
- `style.css`, `iphone.css`: the look, and the phone around it on a computer.

No framework, no trackers, and nothing you do in it is sent anywhere.

## Where the numbers come from

Pay is from the [U.S. Bureau of Labor Statistics](https://www.bls.gov/oes/), Occupational Employment and Wage Statistics, May 2025, for the San Francisco, San Jose and New York areas. Low, medium and high are the 25th, 50th and 75th percentiles. A year is 2,080 working hours. Bonuses, stock and benefits are not in it, so the real cost is higher.

BLS.gov cannot vouch for the data or analyses derived from these data after the data have been retrieved from BLS.gov.

## The first version

This started in 2022 as a form built with Gatsby. It's still here, on the branch [`gatsby-2022`](https://github.com/ogonzal87/money-time/tree/gatsby-2022).

## License

[MIT](./LICENSE). The numbers are set in IBM Plex Mono, which has [its own license](./ibm-plex-mono-LICENSE.txt).
