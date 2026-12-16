# partywave-ec2# PartyWave

Use Node 24. From the repository root install with `npm ci --prefix client` and `npm ci --prefix server`. Run these in separate terminals.

```sh
npm start --prefix server
npm run dev --prefix client
```

Open http://localhost:5173 and share the same room URL in another tab. The first arrival hosts. Use Change video for an embeddable YouTube link. If autoplay is blocked, click inside the player. Use the avatar to rename yourself or switch rooms. Joining voice shares microphone audio with everyone else in voice.

Run `npm test --prefix client` for the Socket.IO integration test (starts a temporary server on port 3409). Run `npm run build --prefix client` to build the frontend.

## Vercel and EC2

1. Import the repository in Vercel and select client as Root Directory, Vite as framework, npm run build as build command, and dist as output. Keep the production hostname.
2. On an Ubuntu EC2 instance with Node 24, systemd and Caddy installed, point an API domain at the instance's public IP. Allow inbound TCP 80 and 443. Keep 3001 local. Copy server including both package files to /opt/partywave/server. Run `npm ci --omit=dev` there. Ensure the ubuntu service user can read the files and Node is installed at /usr/bin/node or adjust the unit.
3. Replace both example domains below. Save this unit as /etc/systemd/system/partywave.service.

```ini
[Unit]
Description=PartyWave
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/opt/partywave/server
Environment=CLIENT_ORIGIN=https://partywave.example.com
ExecStart=/usr/bin/node index.js
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

4. Add this site block to /etc/caddy/Caddyfile.

```
api.example.com {
    reverse_proxy 127.0.0.1:3001
}
```

5. Run `sudo systemctl daemon-reload`, `sudo systemctl enable --now partywave` and `sudo systemctl reload caddy`. Check https://api.example.com returns PartyWave online.
6. In Vercel set VITE_SERVER_URL to https://api.example.com and redeploy. Use exact HTTPS origins without trailing slashes. Open the production site on two devices and test an invite, playback, chat and microphones.

## Limits

One server process keeps rooms and the last 80 messages in memory. Rooms disappear on restart or when empty. Anyone with the code can join. Keep invites within your group. Rooms cap at 10 because voice uses peer-to-peer mesh. The default STUN configuration may fail across strict networks. VITE_ICE_SERVERS accepts a JSON array of RTCIceServer objects. Use short-lived TURN credentials for restricted networks and avoid putting secrets in Vite variables, which are public.

YouTube loads separately for each viewer. Host time updates correct drift approximately every 1.5 seconds. Ads, buffering, regional restrictions and embedding limits can affect playback.
