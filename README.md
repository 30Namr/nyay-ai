# Nyay AI (MERN)
## Local
1. `cp .env.example .env` aur MongoDB Atlas URI daalein
2. `npm i && npm i --prefix client`
3. `npm run seed` (laws DB mein jayenge)
4. Terminal 1: `npm run dev:server`, Terminal 2: `npm run dev:client`
## Deploy
GitHub pe push karein -> vercel.com pe repo import -> Environment Variables mein MONGODB_URI (aur optional ANTHROPIC_API_KEY) -> Deploy. Atlas Network Access mein 0.0.0.0/0 allow karein.
## Dhyan dein
- Language switch: client/src/App.jsx ke T object mein text, seed.js ke HI map mein laws ka Hindi. Naya law jodte waqt dono bhasha daalein.
- Laws data sample hai, official gazette/indiacode.nic.in se verify karke badhayein.
- Vercel pe files save nahi hoti; abhi sirf file metadata store hota hai. Asli upload ke liye Cloudinary/S3 jodein.
- Login, privacy aur judge dashboard production se pehle zaroori hain.
