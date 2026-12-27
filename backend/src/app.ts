import express from 'express';
import courseRouter from './routes/courseRouter';
import authRouter from './routes/authRouter';
import organizerRouter from './routes/organizerRouter';
import meRouter from './routes/meRouter';
import { Pool } from 'pg';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { getCsrfToken } from "./controllers/csrf/csrfController";
import { verifyCsrfToken } from "./middleware/csrfMiddleware";

const app = express();

app.set("trust proxy",
    process.env.TRUST_PROXY ?? "loopback"
);

//poolはdbに同時に接続する違う接続元のこと
const pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

//pgにexpress-sessionを接続している
const pgSession = connectPgSimple(session);

const sessionStore = new pgSession({
    pool: pgPool,
    createTableIfMissing: true, //dbにsessionがなかったら自動で作ってくれる
});

//sessionとcookieの設定は基本この形。ただsameSiteはクロスサイトによって変更する必要あり。
app.use(
    session({
        store: sessionStore, //接続先を設定したpg + express-sessionにしている。未設定ならメモリに保存される
        secret: process.env.SESSION_SECRET!, //環境変数
        resave: false,
        saveUninitialized: false, 
        cookie: {
            httpOnly: true, //ブラウザからjsでいじれなくする
            maxAge: 1000 * 60 * 60 * 24, //30日
            sameSite: 'lax',
            secure: process.env.NODE_ENV === "production",
        },
    })
);

app.use(express.json());

app.get("/api/csrf-token", getCsrfToken);
app.use("/api", verifyCsrfToken);

app.use('/api/courses', courseRouter);
app.use('/api/auth', authRouter); 
app.use('/api/organizers', organizerRouter);
app.use('/api/me', meRouter);

export default app;