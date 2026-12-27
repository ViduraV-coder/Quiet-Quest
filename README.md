# Quiet Quest

A quiet game I made for my cousin, based on [Shy Safari](https://www.shysafari.com/).

It listens to the room through the microphone. While it's calm, characters wander in, meet each other and act out little plays that show how things really work. If it gets too loud they freeze, then run away. When it's quiet again, they creep back.

There's nothing to press or answer. You just keep quiet and watch.

## Scenes

| Scene | Who you'll meet |
|---|---|
| Inside You | blood cells, germs and snot |
| Element Lab | elements that mix and make new things |
| Bug World | bees, beetles and butterflies |
| Cloud Town | rain, wind, snow and rainbows |
| Magic Kitchen | food that pops, melts and fizzes |
| Sound Studio | instruments, echoes and a blue whale |

Each scene has 16 characters to collect, from common to legendary.

## Run it

There's nothing to install or build. It's plain HTML, CSS and JavaScript. Start any local web server in this folder, for example:

```
python -m http.server 3500
```

Then open http://localhost:3500. The microphone only works on `localhost` or an `https` address. You can also play without one.

## Privacy

Sound is measured on your device. It's never recorded or sent anywhere, and there's no tracking. Settings, the collection and who is in each scene are saved in your own browser.

## Credit

The idea and layout come from [Shy Safari](https://www.shysafari.com/) by teacher.dev. Quiet Quest is a separate project with its own name, characters, artwork and code, and isn't connected to them.
