# javaScript
javaScript projects

commits found in 100daysOfCode folder

## Historical exercises: Forkify and To Do List

These original learning exercises are preserved here. The To Do List and Forkify
module exercise use browser-native JavaScript and dependency-free Node tooling.
With Node 22+: from either directory run `npm ci`, `npm test`,
`npm run build` and `npm run serve` (To Do List) or `npm start` (Forkify).
Local development servers listen only on loopback (PORT defaults to 8080).
The Forkify repository snapshot was an unfinished lesson; its HTML references
recipe art/stylesheets not present in the original checkout. This maintenance
does not invent an API or claim a finished recipe application.

The Meme Creator, Event Registration and Weather Widget retain their historical
UI and now use the current webpack toolchain on Node 24. In each folder,
`npm ci` and `npm run build`; `npm run watch` serves the local development
site on loopback at port 8080. The Event Registration and Weather Widget
`Server` directories have separate `npm ci`, `npm test` and `npm start`
commands. The weather example preserves the historical Dark Sky/Google API
contract; Dark Sky has been retired, so only synthetic offline provider tests
are supported. Use FIELD in the maintained showcase for an actual weather demo.
No historical service is deployed or connected to real credentials.

The Video Call WebRTC exercise uses native peer connections and a same-origin
loopback signaling server instead of the obsolete SimpleWebRTC cloud client.
With Node 24, run `npm ci`, `npm test`, `npm run build`, then `npm start`
in `videoCallWebRTC`; visit http://127.0.0.1:8080 in two browser tabs.
The server is intentionally local-only with no external signaling, STUN,
TURN, or production hosting. Its classroom room creation, joining, peer
video and leave lifecycle are verified using synthetic browser media.
Cross-network calling and real device media are not verified. The current
Relay Room demo remains separate and unchanged.
